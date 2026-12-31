// All sound is synthesized with WebAudio (engine, wind, tires, horn, coins,
// crashes) except the music, which reuses the 2D game's driving track.
// Positional sounds (sirens, passing cars, horns, the train…) go through
// `spatial` (./spatial.js) on this same AudioContext; the music can be muffled
// (`setMusicMuffle`: a lowpass through a MediaElementSource — Lulu on foot).
import { spatial, initSpatial } from "./spatial.js";
export { spatial };

let ctx = null, master = null, sfxBus = null, uiBus = null, limiter = null, shareBus = null;
let lastCoinAt = -1e9;
/** The UI bus level: its loudest sound peaks ~6 dB under the horn (scripts/uisfx-table.js renders through it). */
export const UI_LEVEL = 1.8;
let engine = null, wind = null, screech = null, hornNodes = null;
let music = null, musicOn = true, muted = false;
let noiseBuf = null;
let echo = null;
/** The world's sounds bounce (a road tunnel — features/landmarks): 0 = off, ~0.4 = a long tiled tube. Nothing is made until it's first used. */
export function setEcho(k = 0) {
    if (!ctx || (!echo && !(k > 0))) return;
    if (!echo) {
        const send = ctx.createGain(), d = ctx.createDelay(0.5), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
        send.gain.value = 0; d.delayTime.value = 0.115; fb.gain.value = 0.46; lp.type = "lowpass"; lp.frequency.value = 2100;
        sfxBus.connect(send); send.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(master);
        echo = { send };
    }
    echo.send.gain.setTargetAtTime(Math.max(0, Math.min(0.6, k)), ctx.currentTime, 0.12);
    echo.k = k;
}
export const echoNow = () => (echo ? echo.k || 0 : 0);

export const audio = {
    get ready() { return !!ctx && ctx.state === "running"; },
    get started() { return !!ctx; },
    get musicOn() { return musicOn; },
};

function makeNoise() {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
}

function noiseSource() {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    return s;
}

/** Call from a user gesture (click / key / touch). Safe to call repeatedly. */
export function unlockAudio() {
    if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = window.__lulu3dAC || new AC();          // (made by her tap on the loading screen's ▶ PLAY: index.html)
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.9 * vDuck;
        // a gentle safety limiter on everything WebAudio plays (ci/uisound): above −6 dBFS it squeezes 4:1 with a soft
        // knee — a crash on top of a horn on top of a siren never clips; normal play never reaches it
        try {
            limiter = ctx.createDynamicsCompressor();
            limiter.threshold.value = -6; limiter.knee.value = 6; limiter.ratio.value = 4;
            limiter.attack.value = 0.003; limiter.release.value = 0.25;
            master.connect(limiter); limiter.connect(ctx.destination);
        } catch (e) { limiter = null; master.connect(ctx.destination); }
        sfxBus = ctx.createGain();
        sfxBus.gain.value = 0.8;
        sfxBus.connect(master);
        uiBus = ctx.createGain();                  // the interface's sounds (core/uisfx.js): under the sfx level + Sound off
        uiBus.gain.value = UI_LEVEL;
        uiBus.connect(sfxBus);
        shareBus = ctx.createGain();               // the features' own little synths (sharedOut below): at the level they had by themselves
        shareBus.gain.value = 1 / 0.9;
        shareBus.connect(master);
        const up = ctx.resume.bind(ctx); ctx.resume = () => (held ? Promise.resolve() : up());      // (a feature may wake it up, but never under an ad)
        noiseBuf = makeNoise();
        buildEngine();
        buildWind();
        buildScreech();
        initSpatial(ctx, master);
        // (a "running" from before the hold can come in after it, and the other way round: once more, then. Nobody else puts the sound to rest)
        ctx.addEventListener("statechange", () => { if (held) { if (ctx.state === "running") rest(); } else if (ctx.state === "suspended") wake(); });
        if (held) rest();
    }
    // "suspended" (autoplay policy) or iOS's "interrupted" (a call, an ad, the app backgrounded)
    if (ctx.state !== "running") wake();
    probeVolume();
    sync();
}

/**
 * ONE AudioContext for the whole game (ci/polish-engine, 2026-12-23). 23 features had each opened their own: a sound thread
 * apiece (battery), no safety limiter over them all together, deaf to an ad's hold, and an iPhone lets a page have only a
 * few: the ones opened later stayed silent. A feature with a synth of its own takes these two:
 *   sharedAudio() → the context, or null (nobody has tapped yet: nothing could sound) · sharedOut() → where its own gain goes
 */
export function sharedAudio() { return ctx; }
export function sharedOut() { return shareBus; }

function buildEngine() {
    const out = ctx.createGain();
    out.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    lp.Q.value = 2;
    const o1 = ctx.createOscillator(); o1.type = "sawtooth";
    const o2 = ctx.createOscillator(); o2.type = "square";
    const o3 = ctx.createOscillator(); o3.type = "sine";
    const g2 = ctx.createGain(); g2.gain.value = 0.35;
    const g3 = ctx.createGain(); g3.gain.value = 0.6;
    o1.connect(lp); o2.connect(g2).connect(lp); o3.connect(g3).connect(out);
    lp.connect(out);
    out.connect(sfxBus);
    o1.start(); o2.start(); o3.start();
    engine = { out, lp, o1, o2, o3 };
}

function buildWind() {
    const src = noiseSource();
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = 500; bp.Q.value = 0.6;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(bp).connect(g).connect(sfxBus);
    src.start();
    wind = { g, bp };
}

function buildScreech() {
    const src = noiseSource();
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = 2400; bp.Q.value = 8;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(bp).connect(g).connect(sfxBus);
    src.start();
    screech = { g, bp };
}

/** Every car has its own voice (ci/polish-road): pitch × (a bus growls low, a fast one sings), rasp = how bright it opens up
 *  under the gas, ev = no engine at all — a motor's whine that climbs with the speed. Set when the car under her changes. */
const VOICE = { pitch: 1, rasp: 1, ev: false };
export function setEngineVoice(v = {}) { VOICE.pitch = v.pitch || 1; VOICE.rasp = v.rasp || 1; VOICE.ev = !!v.ev; }
export const engineVoice = () => Object.assign({}, VOICE);
/** The voice of a car from its handling: stats { top, acc, ev } + its weight (car.mass — a bus 5). */
export function voiceFor(st = {}, mass = 1, borrowed = false) {
    if (st.ev && !borrowed) return { pitch: 1, rasp: 1, ev: true };
    if (mass > 1.6) return { pitch: Math.max(0.55, 0.95 - mass * 0.08), rasp: 0.7, ev: false };
    return { pitch: 1 + ((st.top || 1) - 1) * 0.55, rasp: 1 + ((st.acc || 1) - 1) * 1.1, ev: false };
}

// a 6-speed box: up at UP[g], back down only GAP below it (it used to flick between two gears at the edge of each), and
// a moment off the gas on every change — the shift you hear
const UP = [0, 9, 17, 25, 34, 44, 60], GAP = 2.5, SHIFT_S = 0.16;
export const newBox = () => ({ g: 1, shift: 0, rpm: 0.2, load: 0 });
/** One step of the gearbox: speed (m/s), throttle 0..1 → B.g, B.rpm 0..1, B.load 0..1 (what the engine is pulling). */
export function stepBox(B, v, throttle, dt) {
    if (!Number.isFinite(B.rpm + B.load + B.shift)) Object.assign(B, newBox());
    const was = B.g;
    while (B.g < UP.length - 1 && v > UP[B.g]) B.g++;
    while (B.g > 1 && v < UP[B.g - 1] - GAP) B.g--;
    if (B.g !== was) B.shift = SHIFT_S;
    B.shift = Math.max(0, B.shift - dt);
    const lo = UP[B.g - 1], hi = UP[B.g];
    const want = 0.18 + Math.max(0, Math.min(1.05, (v - lo) / (hi - lo))) * 0.62 + throttle * (v < 2 ? 0.45 : 0.1) + (B.shift > 0 ? -0.05 : 0);
    B.rpm += (want - B.rpm) * Math.min(1, dt * 11);                              // (the revs take a moment: they fall and climb)
    const load = B.shift > 0 ? 0.1 : throttle;
    B.load += (load - B.load) * Math.min(1, dt * (load < B.load ? 14 : 8));
    return B;
}
const BOX = newBox();
let boxAt = 0;

/**
 * Per-frame engine/ambience update.
 * speed m/s, throttle 0..1, slip 0..1 (tire squeal), rough 0..1 (off-road rumble)
 */
export function updateEngine(speed, throttle, slip, rough, boosting, active) {
    if (!ctx) return;
    const t = ctx.currentTime;
    // (one bad number, for one frame, stayed in the gearbox: from then on this threw in every frame, and every screen that quiets the engine
    //  as it opens — the phone, the pause menu, climbing out — fell over with it, long after the rescue had put the car right)
    const fin = x => (Number.isFinite(x) ? x : 0);
    speed = fin(speed); throttle = fin(throttle); slip = fin(slip); rough = fin(+rough);
    const v = Math.abs(speed), k = Math.min(v / 40, 1);
    stepBox(BOX, v, throttle, Math.min(0.1, Math.max(0, t - boxAt))); boxAt = t;
    const { rpm, load, g } = BOX;
    let f, vol, open;
    if (VOICE.ev) {      // a motor: next to nothing standing still, one clean climbing note, no gears
        f = 60 + v * 13 + throttle * 14;
        vol = active ? Math.min(1, v / 5) * (0.03 + throttle * 0.04 + k * 0.03) : 0;
        open = 700 + v * 40;
    } else {
        f = (38 + rpm * 120 + g * 6 + (boosting ? 18 : 0)) * VOICE.pitch * (v < 0.6 && throttle < 0.05 ? 1 + 0.018 * Math.sin(t * 9) : 1);      // (idling: a little uneven)
        vol = active ? 0.062 + load * 0.085 + k * 0.035 : 0;
        open = 420 + (load * 1500 + rpm * 600) * VOICE.rasp;                     // (off the gas it closes up: you hear her lift)
    }
    engine.o1.frequency.setTargetAtTime(f, t, 0.03);
    engine.o2.frequency.setTargetAtTime(VOICE.ev ? f * 1.5 : f * 0.5, t, 0.03);
    engine.o3.frequency.setTargetAtTime(VOICE.ev ? f : f * 0.25, t, 0.03);
    engine.lp.frequency.setTargetAtTime(open, t, 0.05);
    engine.out.gain.setTargetAtTime(vol, t, 0.05);
    wind.g.gain.setTargetAtTime(active ? Math.min(0.16, (v / 45) ** 2 * 0.16) + rough * 0.12 : 0, t, 0.15);
    wind.bp.frequency.setTargetAtTime(rough > 0 ? 180 : 380 + v * 12, t, 0.2);
    screech.g.gain.setTargetAtTime(active ? Math.min(0.12, slip * 0.14) : 0, t, 0.05);
}

function blip(freq, dur, type = "sine", vol = 0.25, when = 0, slideTo = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(sfxBus);
    o.start(t);
    o.stop(t + dur + 0.02);
}

export function sfxCoin(combo = 0) {
    lastCoinAt = performance.now();
    const base = 988 * Math.pow(1.059, Math.min(combo, 12));
    blip(base, 0.09, "square", 0.08);
    blip(base * 1.335, 0.16, "square", 0.08, 0.07);
}

export function sfxCloseCall(n) {
    blip(520 + n * 60, 0.12, "triangle", 0.18, 0, 900 + n * 80);
}

export function sfxBoost() {
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = noiseSource();
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    src.connect(bp).connect(g).connect(sfxBus);
    src.start(t); src.stop(t + 1);
}

/** A crash sounds as hard as it was (ci/soundsync): a tap is a short dull knock, a real one opens up, rings on longer, and only then is there glass. */
export function sfxCrash(power = 1) {
    if (!ctx) return;
    const t = ctx.currentTime, p = Math.max(0.15, Math.min(1.2, power)), long = 0.3 + 0.38 * p, v = 0.92 + Math.random() * 0.16;
    const src = noiseSource();
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(900 + 2100 * Math.min(1, p) * v, t);
    lp.frequency.exponentialRampToValueAtTime(200, t + long * 0.85);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.6 * p, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    src.connect(lp).connect(g).connect(sfxBus);
    src.start(t, Math.random() * 1.2); src.stop(t + long + 0.05);
    blip(90 * v, 0.2 + 0.15 * p, "sine", 0.5 * p, 0, 40);
    if (p > 0.35) noiseHit(620 * v, 0.12 + 0.1 * p, 0.16 * p, 0.035, 300, 3);          // (the panel giving)
    const glass = p > 0.55 ? Math.round(p * 5) : 0;
    for (let i = 0; i < glass; i++) blip(2400 + Math.random() * 2400, 0.08, "triangle", 0.05, 0.05 + i * 0.045 + Math.random() * 0.02);
}

/** A LOUD muffler backfiring as she lifts off (features/carcare): a short low crack + a thump (vol 0..1). */
export function sfxPop(vol = 1) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = noiseSource();
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(900 + Math.random() * 500, t);
    bp.frequency.exponentialRampToValueAtTime(160, t + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32 * vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    src.connect(bp).connect(g).connect(sfxBus);
    src.start(t); src.stop(t + 0.13);
    blip(70 + Math.random() * 20, 0.09, "sine", 0.22 * vol, 0, 38);
}

/** A short burst of filtered noise (the foley below): band-pass `f` (→ `f2` over the sound), `dur` s, `vol`, `when` s from now. */
function noiseHit(f, dur, vol, when = 0, f2 = 0, q = 1.2) {
    if (!ctx || !noiseBuf) return;
    const t = ctx.currentTime + when;
    const src = noiseSource();
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(f, t);
    if (f2) bp.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(sfxBus);
    src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.02);
}
/**
 * 🎬 A line's *stage direction* heard instead of written (core/showit.js): one small synthesized foley per family —
 * click · clink · thud · crunch · snore · squeak · splash · slurp · beep · whoosh · honk · burp · pop · bark.
 * `when` = seconds from now. Silent until the audio is unlocked; an unknown family is a soft pop.
 */
export function sfxFoley(kind, when = 0) {
    if (!ctx || muted) return;
    const w = when;
    switch (kind) {
        case "click": noiseHit(3800, 0.025, 0.22, w, 0, 2); blip(1800, 0.02, "square", 0.05, w); noiseHit(2600, 0.02, 0.14, w + 0.06, 0, 2); break;
        case "clink": blip(2637, 0.28, "triangle", 0.09, w); blip(3520, 0.2, "sine", 0.06, w + 0.012); blip(2960, 0.22, "triangle", 0.05, w + 0.09); break;
        case "thud": blip(110, 0.2, "sine", 0.32, w, 48); noiseHit(420, 0.09, 0.18, w, 150, 0.8); break;
        case "crunch": for (let i = 0; i < 5; i++) noiseHit(1400 + Math.random() * 1600, 0.04, 0.12, w + i * 0.035 + Math.random() * 0.01, 0, 1.5); break;
        case "snore": noiseHit(220, 0.7, 0.16, w, 380, 2.5); blip(70, 0.7, "sawtooth", 0.05, w, 90); noiseHit(900, 0.5, 0.05, w + 0.85, 500, 1); break;
        case "squeak": blip(1500, 0.16, "square", 0.05, w, 2300); blip(2100, 0.12, "triangle", 0.06, w + 0.1, 1500); break;
        case "splash": noiseHit(1800, 0.45, 0.22, w, 500, 0.7); for (let i = 0; i < 4; i++) blip(700 + Math.random() * 900, 0.07, "sine", 0.05, w + 0.08 + i * 0.06, 1600); break;
        case "slurp": noiseHit(600, 0.35, 0.12, w, 2200, 3); blip(300, 0.3, "sine", 0.05, w, 900); break;
        case "beep": blip(1320, 0.14, "square", 0.06, w); blip(1320, 0.14, "square", 0.05, w + 0.2); break;
        case "whoosh": noiseHit(500, 0.38, 0.18, w, 3200, 0.9); break;
        case "honk": blip(392, 0.22, "sawtooth", 0.07, w); blip(494, 0.22, "square", 0.04, w); break;
        case "burp": blip(130, 0.24, "sawtooth", 0.08, w, 85); noiseHit(300, 0.2, 0.08, w, 200, 1.5); break;
        case "bark": blip(520, 0.09, "sawtooth", 0.08, w, 300); noiseHit(900, 0.08, 0.1, w, 500, 1.4); blip(500, 0.09, "sawtooth", 0.07, w + 0.16, 290); break;
        default: blip(620, 0.08, "triangle", 0.1, w, 1100); noiseHit(2000, 0.04, 0.08, w, 0, 1.5);
    }
}

/** A car door (ci/cardoors): "open" = the latch clicking free + a little hinge creak · "shut" = the thunk + the latch
 *  catching. vol 0–1 (the caller fades it with distance). */
export function sfxCarDoor(kind = "shut", vol = 1) {
    if (!ctx || vol <= 0.02) return;
    const t = ctx.currentTime;
    const tick = (at, f, v, d) => {
        const src = noiseSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
        bp.type = "bandpass"; bp.Q.value = 2.2; bp.frequency.setValueAtTime(f, t + at);
        g.gain.setValueAtTime(0.0001, t + at);
        g.gain.exponentialRampToValueAtTime(v * vol, t + at + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + at + d);
        src.connect(bp).connect(g).connect(sfxBus);
        src.start(t + at); src.stop(t + at + d + 0.02);
    };
    if (kind === "open") {
        tick(0, 2600, 0.16, 0.035);                        // the latch
        blip(520, 0.16, "triangle", 0.035 * vol, 0.03, 610);   // the hinge
    } else {
        blip(95, 0.16, "sine", 0.34 * vol, 0, 48);         // the thunk (the door's weight)
        tick(0, 420, 0.30, 0.09);                          // the panel
        tick(0.012, 2200, 0.12, 0.03);                     // the latch catching
    }
}

/** The engine starting as she sits down (ci/uisound — on `foot:seated`): the starter whirring a few turns, then the
 *  engine catching with a low thump + a short rev. quick = a hurried hop in (one turn). EVs don't use this. */
export function sfxEngineStart(quick = false) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + 0.05, turns = quick ? 1 : 3, per = 0.11;
    const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(52, t);
    o.frequency.linearRampToValueAtTime(70, t + turns * per);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520; lp.Q.value = 1.5;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t);
    for (let i = 0; i < turns; i++) {                   // each crank turn swells + dips (the compression strokes)
        g.gain.linearRampToValueAtTime(0.11, t + i * per + per * 0.35);
        g.gain.linearRampToValueAtTime(0.035, t + i * per + per * 0.95);
    }
    g.gain.linearRampToValueAtTime(0, t + turns * per + 0.04);
    o.connect(lp).connect(g).connect(sfxBus); o.start(t); o.stop(t + turns * per + 0.08);
    const c = t + turns * per;                          // it catches
    blip(80, 0.22, "sine", 0.24, c - ctx.currentTime, 46);
    const r = ctx.createOscillator(); r.type = "sawtooth"; r.frequency.setValueAtTime(60, c);
    r.frequency.exponentialRampToValueAtTime(115, c + 0.18); r.frequency.exponentialRampToValueAtTime(58, c + 0.55);
    const rl = ctx.createBiquadFilter(); rl.type = "lowpass"; rl.frequency.value = 700;
    const rg = ctx.createGain(); rg.gain.setValueAtTime(0, c);
    rg.gain.linearRampToValueAtTime(0.09, c + 0.05); rg.gain.exponentialRampToValueAtTime(0.0008, c + 0.6); rg.gain.linearRampToValueAtTime(0, c + 0.62);
    r.connect(rl).connect(rg).connect(sfxBus); r.start(c); r.stop(c + 0.65);
}

/** A bump: p 0…1 = how hard (a nudge … nearly a crash); not said = the middling one. */
export function sfxBump(p = 0.5) {
    p = Math.max(0, Math.min(1, +p || 0)); const v = 0.93 + Math.random() * 0.14;
    blip(74 * v, 0.13 + p * 0.1, "sine", 0.2 + p * 0.2, 0, 40);
    noiseHit((300 + 500 * p) * v, 0.05 + 0.05 * p, 0.05 + 0.12 * p, 0, 180, 0.9);
}

/** On foot: a springy little "hup" (a jump; `h` 0–1 = how high she's going). */
export function sfxJump(h = 1) {
    blip(300 + h * 80, 0.16, "triangle", 0.12, 0, 620 + h * 160);
}
/** On foot: feet hitting the ground (p 0–1: a hop … a drop off a car roof). */
export function sfxLand(p = 0.4) {
    if (!ctx) return;
    blip(120, 0.09 + p * 0.08, "sine", 0.12 + p * 0.22, 0, 55);
    const t = ctx.currentTime;
    const src = noiseSource();
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 500 + p * 500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.05 + p * 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12 + p * 0.1);
    src.connect(lp).connect(g).connect(sfxBus);
    src.start(t); src.stop(t + 0.3);
}

export function sfxHorn(on) {
    if (!ctx) return;
    const t = ctx.currentTime;
    if (on && !hornNodes) {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.02);
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800;
        const a = ctx.createOscillator(); a.type = "square"; a.frequency.value = 415;
        const b = ctx.createOscillator(); b.type = "square"; b.frequency.value = 523;
        a.connect(lp); b.connect(lp); lp.connect(g).connect(sfxBus);
        a.start(); b.start();
        hornNodes = { g, a, b };
    } else if (!on && hornNodes) {
        const h = hornNodes;
        hornNodes = null;
        h.g.gain.setTargetAtTime(0, t, 0.03);
        h.a.stop(t + 0.2); h.b.stop(t + 0.2);
    }
}

export function sfxSiren(dur = 1.6) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = "triangle";
    const g = ctx.createGain(); g.gain.value = 0.12;
    for (let i = 0; i < dur / 0.4; i++) {
        o.frequency.setValueAtTime(i % 2 ? 960 : 720, t + i * 0.4);
    }
    g.gain.setValueAtTime(0.12, t + dur - 0.1);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(sfxBus);
    o.start(t); o.stop(t + dur);
}

export function sfxFanfare() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((n, i) => blip(n, i === notes.length - 1 ? 0.6 : 0.16, "square", 0.09, i * 0.13));
}

// The old menu blips (two bare squares) now speak the interface's sound language (core/uisfx.js registers itself here):
// every one of their ~100 callers gets the soft, rate-limited, in-key move / pick without being touched.
let uiHook = null;
/** core/uisfx.js: (name) => void — the named UI sound set. */
export function setUiHook(fn) { uiHook = fn; }
export function sfxSelect() { if (uiHook) uiHook("pick"); else blip(660, 0.06, "square", 0.06); }
export function sfxMove() { if (uiHook) uiHook("move"); else blip(440, 0.04, "square", 0.04); }
/** core/uisfx.js: the live context + the UI bus, or null before the first gesture / while muted / in a hidden tab. */
export function uiOut() {
    if (!ctx || !uiBus || muted || held || ctx.state !== "running") return null;
    if (typeof document !== "undefined" && document.hidden) return null;
    return { ctx, bus: uiBus };
}
/** ms since the last gameplay coin chime (sfxCoin) — the HUD's coin count doesn't chime on top of one. */
export function coinChimeAgo() { return performance.now() - lastCoinAt; }
/** Tests / the mix pass: is the master limiter in the chain? */
export function limiterOn() { return !!limiter; }
export function isMuted() { return muted; }

// ── music ────────────────────────────────────────────────────────────
// ONE SONG AT A TIME, ONE OWNER (ci/music-overlap). `music` is what the game WANTS (setMusic only writes that down);
// `heard` is the one <audio> we have started, and only sync() / change() / begin() below start or stop anything:
//   • a change of track: the old song goes down (OUT), then the new one comes up (IN). They never sound together. (It was a
//     0.7 s crossfade: two songs in two keys at every car and shop door, and while a room was being built the page stood
//     still in the middle of it, so both went on for as long as that took.)
//   • whatever is wanted when the old one has gone is what starts: car → street → shop in one breath, or the game's
//     pick with the 📻 station right behind it, is one change, not three songs that each get a syllable out
//   • a song that starts although nobody wants it any more is stopped at once (track() listens): play() comes through
//     late on a phone, and iOS itself starts a song again after a call, an ad or a while in the background
//   • an iPhone won't let a page set a song's volume (an iPad will): there a change is a clean cut
// Each track keeps its own <audio> element, so it picks up where it left off instead of starting over.
const MUSIC_VOL = 0.32, OUT = 0.2, IN = 0.35, SETTLE = 60;       // (s, s, ms: how long a wish must hold where nothing can be faded)
const tracks = new Map();                  // src → <audio>
let heard = null, lvl = 0, from = 0;       // the song we started, its level, the level it started going down from
let musicVol = MUSIC_VOL, timer = null, last = 0, since = 0, canFade = null, probing = false;
// What we last set is `lvl`. NEVER read el.volume back: on an iPhone a page can't set it, and a set reads back for one task and is 1 again after.
function setLvl(v) { lvl = v; if (heard) try { heard.volume = Math.max(0, Math.min(1, mSources.has(heard) ? v : v * vDuck)); } catch (e) { /* read-only volume */ } }
/** Friends are talking (features/voice): the whole game steps back a little under them. k 1 = as ever … 0.5. (A song that runs through the game's own chain is
 *  already under the master: not twice. On an iPhone a song that doesn't can't be turned down at all: only the sounds step back there.) */
let vDuck = 1;
export function duckVoice(k = 1) {
    k = Math.max(0.3, Math.min(1, +k || 1));
    if (k === vDuck) return;
    vDuck = k;
    if (master && !muted) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0.9 * k, ctx.currentTime, 0.06); }
    if (heard) setLvl(lvl);
}
export const voiceDuck = () => vDuck;
/** Once: can this browser set an element's volume at all? (Asked a moment after the set: see `lvl`.) Until we know, no fades. */
function probeVolume() {
    if (canFade != null || probing) return;
    probing = true;
    try {
        const p = new Audio();
        p.volume = 0.5;
        setTimeout(() => { try { canFade = Math.abs(p.volume - 0.5) < 0.01; } catch (e) { canFade = false; } }, 150);
    } catch (e) { canFade = false; }
}
/** May music sound at all right now? (switched on, she has tapped once, no ad, the page isn't in the background) */
const may = () => musicOn && !!ctx && !held && !(typeof document !== "undefined" && document.hidden);
const wish = () => (may() ? music : null);
/** How loud the song that's on should be (on foot on an iPad / iPhone it is a little further off instead of muffled: see plainMusic). */
const goal = () => musicVol * (muffle > 0.001 && plainMusic() ? 1 - 0.45 * muffle : 1);
const quiet = el => { try { el.pause(); } catch (e) { /* gone */ } };
/** A song began to sound: by our play(), late or not, or by the phone's own idea. Not the one that's wanted → stopped. */
function check(el) { if (el !== heard || !may()) quiet(el); }
function play(el) {
    el.muted = muted;
    let p = null; try { p = el.play(); } catch (e) { return; }
    if (p && p.then) p.then(() => check(el), () => { /* not allowed yet (her next tap asks again) or stopped before it began */ });
}
function tick(on) { if (on === !!timer) return; if (on) { last = performance.now(); timer = setInterval(change, 40); } else { clearInterval(timer); timer = null; } }
/** Everything stops, now. */
function hush() { tick(false); const el = heard; heard = null; lvl = 0; if (el) quiet(el); for (const t of tracks.values()) if (t !== el && !t.paused) quiet(t); }
/** The wanted song starts (or none does). `at` = the level it begins at. */
function begin(at) {
    if (askRadio && !asking) { asking = true; try { askRadio(); } catch (e) { console.error("[audio] radio", e); } asking = false; }      // (the 📻's last word: features/hustle/radio.js)
    const el = wish(), old = heard;
    heard = null;
    if (old && old !== el) quiet(old);                 // (always, also when it says it's paused: iOS remembers whom to start again)
    for (const t of tracks.values()) if (t !== el && !t.paused) quiet(t);
    if (!el) return hush();
    heard = el; setLvl(at == null ? goal() : at); play(el);
}
/** One step of a change, by the clock (a slow device's timer comes late: the change is over when it should be, never later). */
function change() {
    const t = performance.now(), dt = Math.max(0.01, (t - last) / 1000), el = wish(), fades = canFade === true && !muted;
    last = t;
    if (!may()) return hush();
    if (heard !== el) {
        if (heard && fades && !heard.paused && lvl > 0.004) { setLvl(Math.max(0, lvl - from * dt / OUT)); if (lvl > 0.004) return; }
        else if (t - since < SETTLE) return;
        begin(fades ? 0 : null);
    }
    const g = goal(); from = g;
    if (heard && fades && lvl < g) { setLvl(Math.min(g, lvl + g * Math.min(0.12, dt) / IN)); if (lvl < g) return; }
    else if (heard) setLvl(g);
    from = lvl; tick(false);
}
/** Something other than the wish has changed (a tap, sound on / off, an ad, the app in the background and back). */
function sync() {
    if (!may()) return hush();
    if (heard && heard === music) { if (heard.paused && !heard.ended) play(heard); }
    else if (music && !timer) begin();
}
/** opts: { loop (true), cut (false: no fade, right away — a game that is played on the beat) } — features/broadway's songs play once and are put on the beat (musicAt / musicSeek). */
export function setMusic(src, { loop = true, cut = false } = {}) {
    if (music && music.dataset.src === src) return;
    probeVolume();
    if (!src) { music = null; hush(); return; }
    let el = tracks.get(src);
    if (!el) el = track(src, false);
    if (el.loop !== loop) el.loop = loop;
    if (heard === music || !timer) { from = lvl; since = performance.now(); }          // (a change begins: this is where the old song starts going down)
    music = el; musicVol = MUSIC_VOL;
    if (!may()) return hush();
    if (cut) { tick(false); begin(); } else if (!timer) tick(true);
}
/** features/hustle/radio.js: asked right before a song starts — a station she picked may want another one. */
let askRadio = null, asking = false;
export function onSong(fn) { askRadio = fn; }
/** Tests: ask again whether volume can be set (after a test swaps in a browser that can't). */
export function debugReprobe() { canFade = null; probing = false; plain = null; probeVolume(); }
/** Tests: every music element that is sounding right now ([{src, vol}]), whether this browser can fade, and whether a change is going on. */
export function musicPlaying() { return { canFade, fading: timer ? 1 : 0, playing: [...tracks.values()].filter(t => !t.paused).map(t => ({ src: t.dataset.src, vol: +(t === heard ? lvl : MUSIC_VOL).toFixed(3) })) }; }

/** The music track the game wants now (its url as passed to setMusic) or null. */
export function musicSrc() { return music ? music.dataset.src : null; }
/** Seconds until the track that's playing reaches its end (it loops), or null while its length isn't known yet.
 *  The 📻 radio uses it to play a song to its end and then start the next one (features/hustle/radio.js). */
export function musicLeft() {
    if (!music) return null;
    const d = music.duration;
    return isFinite(d) && d > 0 ? Math.max(0, d - music.currentTime) : null;
}
/** Have a track ready before it's wanted (loads it, plays nothing). */
export function preloadMusic(src) { if (!tracks.has(src)) track(src, true); }
// (from another site — the app's copy asks lulu.boats for the theater's songs —: asked for openly, or the muffle's WebAudio chain hears silence)
function track(src, load) {
    const el = new Audio(); if (/^https?:/.test(src)) el.crossOrigin = "anonymous"; if (load) el.preload = "auto"; el.src = src; el.dataset.src = src; el.loop = true;
    for (const e of ["play", "playing"]) el.addEventListener(e, () => check(el));
    tracks.set(src, el); return el;
}
/** Where the playing track is (s; null: nothing, or it isn't sounding) · put it at s. */
export const musicAt = () => (music && music === heard && !music.paused && music.readyState > 1 ? music.currentTime : null);
export function musicSeek(s) { if (music) { try { music.currentTime = Math.max(0, s); } catch (e) { /* not loaded yet: the next look puts it right */ } } }
/** Start the wanted track from its beginning (the radio's next song starts at the top, not where it was left). */
export function restartMusic() { if (music) { try { music.currentTime = 0; } catch (e) { /* not seekable yet: it starts at 0 anyway */ } } }

/** Music on / off to match the save (⚙️ 🎵 Music OFF came back ON after a reload — nothing read it back; ci/sweep-phone). */
export function setMusicOn(on) { if (!!on !== musicOn) toggleMusic(); return musicOn; }

export function toggleMusic() { musicOn = !musicOn; sync(); return musicOn; }

/** An ad is on screen: every sound stops where it is (the music element pauses, the AudioContext — engine, sfx,
 *  positional voices — is suspended); holdAll(false) picks it all up again. What the game asks for meanwhile (another
 *  song, a tap on the ad that also reaches the page) waits for that. (features/native/ads.js) */
let held = null;
// ASK, whatever ctx.state says: it only changes once the phone has done it. An iPad still says "running" right after suspend() (a short
// hold let go of then never woke the sound again), and "suspended" while it wakes up (an ad right then didn't hold it). The phone does
// what it is asked in order, so the last word counts. (An ad's own sound can also have made iOS "interrupt" it, before or after our hold.)
const rest = () => { if (ctx && ctx.state !== "closed") ctx.suspend().catch(() => {}); };
const wake = () => { if (ctx && ctx.state !== "closed") ctx.resume().catch(() => {}); };
export function holdAll(on) {
    if (on) {
        if (held) return;
        held = {};
        hush();
        rest();
    } else {
        if (!held) return;
        held = null;
        wake();
        sync();
    }
}
/** Tests: is the sound held (by an ad)? */
export function audioHeld() { return !!held; }
// the page goes into the background: the song waits (Safari played it on under another app), and goes on when she's back
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (!ctx) return; if (!document.hidden && ctx.state !== "running") wake(); sync(); });

/** Music dips a little under a dialogue line (core/dialog.js) — only from the normal level (a pause / the phone's own
 *  deeper duck, a crossfade, a new track are left alone), and back up only if nothing else moved it meanwhile. */
const DLG_DUCK = 0.22;
let dlgDucked = false, dlgUp = 0;
export function duckDialog(on) {
    clearTimeout(dlgUp);
    if (on) { if (!dlgDucked && musicVol === MUSIC_VOL) { dlgDucked = true; duckMusic(DLG_DUCK); } }
    // (back up a moment later: a conversation's next line opens right after this one closes — no pumping between lines)
    else if (dlgDucked) dlgUp = setTimeout(() => { dlgDucked = false; if (musicVol === DLG_DUCK) duckMusic(MUSIC_VOL); }, 450);
}
export function duckMusic(v) {
    musicVol = v;
    if (heard && !timer) { setLvl(goal()); from = lvl; }        // (in the middle of a change the new song simply comes up to the new level)
}

// ── muffled music (on foot the car radio is "out there") ────────────────
// Routed through WebAudio only once a muffle is first asked for (the element plays
// directly until then); each <audio> element gets its MediaElementSource once.
// NOT on Apple's browsers (iPhone, iPad, Safari). There the song would go through a small buffer that the phone's player
// fills and the page's sound thread empties, each by its own clock: whenever one of the two stops (a call, an ad, the app
// in the background, another sample rate over Bluetooth, a busy moment while a room is built) the page reads holes or old
// bits, heard as crackling in the song; and on an iPhone, where the volume can't be set, the song came into the mix at full
// level and pumped the limiter. Its own player is never disturbed by the game. On foot it is turned down a little instead.
let muffle = 0, mChain = null, plain = null;
const mSources = new WeakMap();
function plainMusic() {
    if (plain == null) { const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : ""; plain = /iP(hone|ad|od)/.test(ua) || (/AppleWebKit/.test(ua) && /Mac OS X/.test(ua) && !/Chrom(e|ium)\//.test(ua)); }
    return plain;
}
/** 0 = clear … 1 = heavily muffled (lowpass ~450 Hz). Cheap to call every frame. */
export function setMusicMuffle(amount = 0) {
    amount = Math.max(0, Math.min(1, amount || 0));
    if (!ctx) { muffle = amount; return; }
    if (plainMusic() || canFade === false) { if (Math.abs(amount - muffle) >= 0.002) { muffle = amount; if (heard && canFade === true && !timer) tick(true); } return; }
    if (canFade == null) return;      // (a moment later we know; asked every frame)
    if (amount > 0.001 && music && ctx.state === "running" && (!mChain || mChain.el !== music)) routeMusic();
    if (!mChain || Math.abs(amount - muffle) < 0.002) { muffle = amount; return; }
    muffle = amount;
    mChain.lp.frequency.setTargetAtTime(20000 * Math.pow(450 / 20000, amount), ctx.currentTime, 0.12);
}
function routeMusic() {
    try {
        if (!mChain) {
            const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 20000; lp.Q.value = 0.7;
            lp.connect(master);
            mChain = { lp, el: null, src: null };
        }
        // (each element is routed ONCE and stays connected: tracks are kept, and one that's fading out still plays)
        let src = mSources.get(music);
        if (!src) { src = ctx.createMediaElementSource(music); mSources.set(music, src); src.connect(mChain.lp); }
        mChain.src = src; mChain.el = music;
        mChain.lp.frequency.setValueAtTime(20000 * Math.pow(450 / 20000, muffle), ctx.currentTime);
    } catch (e) { console.warn("[audio] muffle", e); }
}
/** Debug / tests: the music chain's state. */
export function musicMuffleInfo() {
    return { muffle, routed: !!(mChain && mChain.el && mChain.el === music), target: Math.round(20000 * Math.pow(450 / 20000, muffle)) };
}

export function setMuted(m) {
    muted = m;
    if (master) { master.gain.cancelScheduledValues(0); master.gain.value = m ? 0 : 0.9 * vDuck; }
    for (const el of tracks.values()) el.muted = m;
}
