// 🔔 THE INTERFACE'S SOUND LANGUAGE (ci/uisound) — one small named set, synthesised like the rest of audio.js.
//
//   ui("move")  ui("pick")  ui("back")  ui("open")  ui("close")  ui("tick", { k })  ui("coin")  ui("chaching")
//   ui("spend") ui("nope")  ui("reward") ui("msg")  ui("toast")  ui("prompt")  ui("sign")  ui("plaque")
//   ui("hurt")  ui("heal")  ui("doorIn") ui("doorOut") ui("shutter") ui("ping") ui("start") ui("pickup") ui("next")
//
// The voice: a soft MALLET (a sine + a quiet 4th partial that dies fast — marimba-ish), never a bare square, in
// C major pentatonic (C D E G A: nothing in it can clash with the songs), a 4–6 ms attack from 0 and a tail that
// lands on 0 (no click at either end), ±~20 cents of pitch wander so repeats don't machine-gun.
// Menu moves walk UP the scale while they come quickly (a held D-pad plays a little run) and start over after a pause.
//
// Rules it keeps: silent before the first gesture (no AudioContext is ever made here), in a hidden tab, while an ad
// holds the sound and with Sound off (audio.js › uiOut → null: no node is created) · every name has its own minimum
// gap + ALL of them share a cap on voices sounding at once (100 calls in a frame = one sound) · the bus sits under the
// sfx level, so UI is always quieter than the horn · never throws.
//
// The same builders render offline (renderUi(ac, dest, name)) — the test + scripts/uisfx-table.js measure each sound's
// peak / pitch / length / ends from that (3d/docs/next/ci-uisound.md has the table).
import { uiOut, setUiHook, sfxEngineStart } from "../audio.js";
import { on, ctx } from "./ctx.js";
import { SKINS } from "../car.js";

// C major pentatonic, C5 up two octaves
const P = [523.25, 587.33, 659.26, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];
const MAX_VOICES = 6;          // UI sounds sounding at once (each is 1–4 nodes; a few seconds of menu mashing stays ≤ this)

/** Per-sound: gap (ms between two of the same), and the builder (S = synth helpers on one context). */
const GAP = { move: 38, tick: 42, next: 60, toast: 250, prompt: 1500, coin: 70, spend: 160, nope: 220, msg: 600, sign: 900,
    plaque: 900, hurt: 250, heal: 250, doorIn: 500, doorOut: 500, shutter: 150, ping: 250, start: 800, reward: 400, chaching: 250,
    pick: 60, back: 60, type: 30, open: 180, close: 180, pickup: 120 };
const DEF_GAP = 60;

let run = 0, runAt = -1e9;           // the menu-move run (index into P)
const B = {
    move(S, o) {
        const now = S.wall;
        run = now - runAt < 420 ? (run + 1) % 5 : 0; runAt = now;
        S.mallet(P[2 + run], 0.075, 0.055);
    },
    pick(S) { S.mallet(P[2], 0.07, 0.07); S.mallet(P[4], 0.12, 0.075, 0.045); },
    back(S) { S.mallet(P[4], 0.06, 0.055); S.mallet(P[2], 0.1, 0.05, 0.04); run = 0; },
    next(S) { S.mallet(P[3], 0.06, 0.04); },
    open(S) { S.air(500, 2200, 0.16, 0.035); S.mallet(P[0], 0.1, 0.05, 0.02); S.mallet(P[3], 0.14, 0.06, 0.07); },
    close(S) { S.air(2000, 450, 0.15, 0.03); S.mallet(P[3], 0.08, 0.05); S.mallet(P[0], 0.12, 0.045, 0.05); },
    tick(S, o) { const k = Math.max(0, Math.min(1, o.k || 0)); S.mallet(P[5 + Math.round(k * 4)], 0.04, 0.035); },
    coin(S) { S.bell(P[7], 0.08, 0.05); S.bell(P[9], 0.18, 0.055, 0.06); },
    chaching(S) {
        S.air(5000, 7000, 0.06, 0.04, 2.5);                        // the drawer
        S.bell(P[5], 0.12, 0.05, 0.02); S.bell(P[7], 0.14, 0.05, 0.07); S.bell(P[8], 0.16, 0.05, 0.12); S.bell(P[10], 0.22, 0.05, 0.17);
    },
    spend(S) { S.air(1800, 900, 0.07, 0.025, 1.5); S.mallet(P[3], 0.07, 0.05); S.mallet(P[1], 0.12, 0.045, 0.06); },
    nope(S) { S.mallet(293.66, 0.09, 0.06, 0, 0.94); S.mallet(277.18, 0.13, 0.055, 0.1, 0.94); },
    reward(S) { [0, 2, 3, 5].forEach((i, n) => S.bell(P[i], n === 3 ? 0.2 : 0.1, 0.05, n * 0.06)); },
    msg(S) { S.bell(P[4], 0.12, 0.05); S.bell(P[7], 0.2, 0.05, 0.11); },
    toast(S) { S.mallet(P[4], 0.06, 0.03, 0, 1.12); },
    prompt(S) { S.mallet(P[7], 0.045, 0.022); },
    sign(S) { S.air(400, 1400, 0.22, 0.03); S.mallet(P[3] / 2, 0.14, 0.05, 0.06); },
    plaque(S) { S.knock(320, 0.05); S.knock(300, 0.04, 0.09); S.bell(P[5], 0.2, 0.035, 0.16); },
    hurt(S) { S.air(2600, 900, 0.05, 0.03, 2); S.mallet(P[2], 0.09, 0.06); S.mallet(P[0] * 0.75, 0.16, 0.06, 0.07); },
    heal(S) { S.bell(P[0], 0.07, 0.045); S.bell(P[2], 0.07, 0.045, 0.05); S.bell(P[5], 0.14, 0.045, 0.1); },
    doorIn(S) { S.knock(2400, 0.035, 0, 2.5); S.thump(120, 0.13, 0.1, 0.03); S.air(300, 900, 0.22, 0.02, 0.8, 0.05); },
    doorOut(S) { S.knock(2600, 0.035, 0, 2.5); S.air(900, 2400, 0.2, 0.025, 0.8, 0.02); S.thump(110, 0.12, 0.08, 0.12); },
    shutter(S) { S.knock(4200, 0.06, 0, 3); S.knock(2800, 0.05, 0.06, 3); S.mallet(P[8], 0.05, 0.02, 0.01); },
    ping(S) { S.bell(P[7], 0.22, 0.045); S.bell(P[9], 0.22, 0.03, 0.08); },
    start(S) { S.air(400, 3200, 0.3, 0.035); [0, 3, 5, 7].forEach((i, n) => S.bell(P[i], n === 3 ? 0.22 : 0.1, 0.05, n * 0.06)); },
    type(S) { S.mallet(P[6 + ((Math.random() * 4) | 0)], 0.035, 0.02); },      // a key on a text field (a name, a code)
    pickup(S) { S.air(1200, 2600, 0.08, 0.025, 1.4); S.mallet(P[3], 0.06, 0.05); S.mallet(P[5], 0.1, 0.055, 0.05); },
};
export const UI_SOUNDS = Object.freeze(Object.keys(B));

// ── the synth: helpers on one (context, destination, start time) ──
const NOISE = new WeakMap();
function noiseOf(ac) {
    let b = NOISE.get(ac);
    if (!b) {
        const n = Math.floor(ac.sampleRate * 0.5);
        b = ac.createBuffer(1, n, ac.sampleRate);
        const d = b.getChannelData(0);
        let s = 12345;                      // seeded: the same "air" every time (and in the offline render)
        for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = s / 0x3fffffff - 1; }
        NOISE.set(ac, b);
    }
    return b;
}
const wander = () => Math.pow(2, (Math.random() - 0.5) * 0.034);       // ±~17 cents
/** An envelope gain: 0 → v in `atk`, exponential fall to ~0 by `dur`, then a straight line to exactly 0. */
function env(ac, t, v, dur, atk = 0.005) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + atk);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0004, v * 0.004), t + atk + dur);
    g.gain.linearRampToValueAtTime(0, t + atk + dur + 0.012);
    return g;
}
function synth(ac, out, t0, det, wall) {
    let end = t0;
    const mark = e => { if (e > end) end = e; };
    const S = {
        wall,
        get end() { return end; },
        /** A soft mallet note: sine `f` (× wobble), its quiet 4th partial dying in a third of the time. */
        mallet(f, dur, v, at = 0, slide = 0) {
            const t = t0 + at; f *= det();
            const o = ac.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(f, t);
            if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
            const g = env(ac, t, v, dur);
            o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.03);
            const o2 = ac.createOscillator(); o2.type = "sine"; o2.frequency.setValueAtTime(f * 4, t);
            const g2 = env(ac, t, v * 0.18, dur * 0.3, 0.003);
            o2.connect(g2).connect(out); o2.start(t); o2.stop(t + dur * 0.3 + 0.03);
            mark(t + dur + 0.03);
        },
        /** A small bell: sine + an inharmonic 2.76× partial (glassy, never harsh) with a longer ring. */
        bell(f, dur, v, at = 0) {
            const t = t0 + at; f *= det();
            for (const [m, k, d] of [[1, 1, 1], [2.76, 0.22, 0.45], [2, 0.12, 0.7]]) {
                const o = ac.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(f * m, t);
                const g = env(ac, t, v * k, dur * d, 0.004);
                o.connect(g).connect(out); o.start(t); o.stop(t + dur * d + 0.03);
            }
            mark(t + dur + 0.03);
        },
        /** Air: band-passed noise swept f1 → f2 (a swish / a page / a drawer). */
        air(f1, f2, dur, v, q = 0.9, at = 0) {
            const t = t0 + at;
            const s = ac.createBufferSource(); s.buffer = noiseOf(ac);
            const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q;
            bp.frequency.setValueAtTime(f1, t); bp.frequency.exponentialRampToValueAtTime(f2, t + dur);
            const g = env(ac, t, v, dur, Math.min(0.03, dur * 0.3));
            s.connect(bp).connect(g).connect(out); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.05);
            mark(t + dur + 0.05);
        },
        /** A knock / latch / click: a very short band-passed noise tick. */
        knock(f, v, at = 0, q = 1.6) {
            const t = t0 + at, dur = 0.04;
            const s = ac.createBufferSource(); s.buffer = noiseOf(ac);
            const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q; bp.frequency.value = f;
            const g = env(ac, t, v, dur, 0.006);            // (a 6 ms ramp: crisp, but never a click — test uisound)
            s.connect(bp).connect(g).connect(out); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.05);
            mark(t + dur + 0.05);
        },
        /** A soft low thump (a door's weight). */
        thump(f, dur, v, at = 0) {
            const t = t0 + at;
            const o = ac.createOscillator(); o.type = "sine";
            o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + dur);
            const g = env(ac, t, v, dur, 0.006);
            o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.03);
            mark(t + dur + 0.03);
        },
    };
    return S;
}

// ── live ──
// the wallet's sounds stay out of the casino (its slots / tables / chips have their own win + bet sounds: no doubling)
const WALLET = new Set(["coin", "chaching", "spend", "tick"]);
const walletQuiet = () => { try { return !!(ctx.casino && ctx.casino.inside); } catch (e) { return false; } };
export const uiStats = { calls: 0, played: 0, dropped: 0, silent: 0, byName: {}, last: null };
const lastAt = {};
const ends = [];          // when each sounding UI voice ends (context time)
/** Play a named UI sound. Never throws; returns true if it sounded. */
export function ui(name, o = {}) {
    uiStats.calls++;
    const b = B[name];
    if (!b) return false;
    if (WALLET.has(name) && walletQuiet()) { uiStats.silent++; return false; }
    uiStats.byName[name] = (uiStats.byName[name] || 0) + 1;
    uiStats.last = name;
    try {
        const out = uiOut();
        if (!out) { uiStats.silent++; return false; }
        const wall = performance.now();
        if (wall - (lastAt[name] || -1e9) < (GAP[name] || DEF_GAP)) { uiStats.dropped++; return false; }
        const now = out.ctx.currentTime;
        for (let i = ends.length - 1; i >= 0; i--) if (ends[i] <= now) ends.splice(i, 1);
        if (ends.length >= MAX_VOICES) { uiStats.dropped++; return false; }
        lastAt[name] = wall;
        const S = synth(out.ctx, out.bus, now + 0.005, wander, wall);
        b(S, o);
        ends.push(S.end);
        uiStats.played++;
        return true;
    } catch (e) { return false; }
}
/** Tests: voices sounding now. */
export function uiVoices() { return ends.length; }
/** Tests: forget the gaps (so a test can fire each sound once in a row). */
export function uiReset() { for (const k in lastAt) delete lastAt[k]; ends.length = 0; run = 0; runAt = -1e9; }

/** Offline: build `name` into (an OfflineAudioContext, a destination node) at t = 0.01 without wander → its end time. */
export function renderUi(ac, dest, name, o = {}) {
    const S = synth(ac, dest, 0.01, () => 1, 0);
    runAt = -1e9;
    B[name](S, o);
    return S.end;
}

setUiHook(ui);

// the few moments that have one event for the whole game (instead of a line in each feature)
const live = () => !ctx.skipping;
on("phone:text", e => { if (e && !e.quiet && live()) ui("msg"); });          // a text that lands in the inbox
on("pins:ping", () => { if (live()) ui("ping"); });                          // 📍 a place pinned on the map
on("houseitems:add", () => { if (live()) ui("pickup"); });                   // something into her bag
// typing in the game's own text fields (her username, a friend's name / code): a tiny key tick per character
if (typeof document !== "undefined") document.addEventListener("input", e => {
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA") && t.closest && t.closest("#hud, #screen, .card, .lp, #phone, body")) ui("type");
}, true);
// her car starting as she sits down (an EV — a Tushla — plays a soft power-on instead of a starter)
export const S2 = { starts: 0, evStarts: 0 };
on("foot:seated", e => {
    if (!live() || !uiOut()) return;
    let ev = false;
    try { const k = ctx.car && ctx.car.skinKey; ev = !!(k && SKINS[k] && SKINS[k].ev); } catch (err) { ev = false; }
    if (ev) { S2.evStarts++; ui("open"); } else { S2.starts++; try { sfxEngineStart(!!(e && e.hurry)); } catch (err) { /* no audio */ } }
});
