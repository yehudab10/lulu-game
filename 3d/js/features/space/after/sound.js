// features/space/after/sound.js: 🔊 what it all sounds like, from the pad to the grass, made on the spot. Silence is the point: the engines are felt through the seat, then EVERYTHING stops, and the first ten seconds of
// space have next to nothing in them. No siren, nothing that sounds like war. Through the game's one sound engine (audio.js › sharedAudio, sharedOut), so Sound off, an ad and the limiter hold for it too.
//
// Two calls a frame, whoever is on:   outside(dt, o) the place, for whoever stands near it (site/)   ·   ride(dt, o) the ride, from inside (orbit/), o = from(r) or by hand
//   outside { L: how loud the fire is where she stands 0..1, dist (m), y (how high it is, m), t (seconds since liftoff), near (m, for the pumps), indoors: true behind mission control's glass, off }
//   ride    { place: "lift" | "cabin" | "station" | "out" | "field", T, flame, shake, air, high 0..1 (up the tower), vac 0..1 (the air is gone), burn 0..1, cloths 0..1 (the tablecloths are open), y }
// One-shots, by the names orbit/hum.js had: buckle zip knock thunk ding tick bell slurp pop whoosh breath · cut() hear() silent() · keep() soft() give() music() · stop() live() ; new: touch(k) through a glove, turn(k) a bolt felt in the
// hands, snap(k) a tablecloth catching the air, arm(D) the arm swings away, sigh(D) "not today": the steam lets go, over(D) it lies down on its side, legs(D) the booster stands
import { sharedAudio, sharedOut, duckMusic, musicSrc, setMusic } from "../../../audio.js";
import { T as AT } from "../path.js";

const E = 0.0001, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
/** How loud each bed may get (gain at its fullest). One place to turn. */
export const LEVEL = { low: 0.74, mid: 0.30, air: 0.085, rattle: 0.020, seat: 0.30, fans: 0.016, relay: 0.020, wind: 0.055, pumps: 0.050, bubble: 0.030, roar: 0.59, hiss: 0.060, cloth: 0.075, creak: 0.030, birds: 0.020, crack: 0.42, venting: 0.024 };
let A = null, O = null, was = null, mute = 0, buf = null, pad = null;          // (pad: the one line all of the pad's one-shots go through)

// ── the stuff it's made of ──
/** Three noises, made once: brown (the deep one), white, and cracks (a few dozen a second: what makes a fire sound big). Each ends the way it begins. The deep one always comes out equally strong, its tops rounded: no fire is louder than another by luck. */
function noises(a) {
    if (buf && buf.sr === a.sampleRate) return buf; const sr = a.sampleRate, n = Math.floor(sr * 3.7), fx = Math.floor(sr * 0.3), make = f => { const b = a.createBuffer(1, n, sr), d = b.getChannelData(0); f(d); for (let i = 0; i < fx; i++) { const u = i / fx; d[i] = d[i] * Math.sqrt(u) + d[n - fx + i] * Math.sqrt(1 - u); } return b; };
    buf = { sr, len: (n - fx) / sr, brown: make(d => { let q = 0; for (let i = 0; i < n; i++) { q = (q + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = q; } let m = 0; for (let i = 0; i < n; i++) m += d[i] * d[i]; const g = 0.2 / Math.sqrt(m / n); for (let i = 0; i < n; i++) d[i] = 0.62 * Math.tanh(d[i] * g / 0.62); }), white: make(d => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }), cracks: make(d => { let k = 0, s = 1; for (let i = 0; i < n; i++) { if (Math.random() < 34 / sr) { k = 0.35 + Math.random() * 0.65; s = Math.random() < 0.5 ? -1 : 1; } k *= Math.pow(0.9984, 44100 / sr); d[i] = k * (Math.random() * 1.4 - 0.2) * s; } }) }; return buf;
}
/** A rig: beds on one road to the ear. bed(noise, filter, Hz, Q) → { S, F, G }. */
function rig() {
    const a = sharedAudio(), to = sharedOut(); if (!a || !to) return null; const N = noises(a), out = a.createGain(), body = a.createBiquadFilter(); body.type = "lowpass"; body.frequency.value = 20000; body.Q.value = 0.5; out.connect(body).connect(to); const all = [];
    const loop = (b, type, f, Q, dest = out) => { const S = a.createBufferSource(), F = a.createBiquadFilter(), G = a.createGain(); S.buffer = b; S.loop = true; S.loopEnd = N.len; F.type = type; F.frequency.value = f; F.Q.value = Q; G.gain.value = 0; S.connect(F).connect(G).connect(dest); S.start(0, Math.random() * 2); all.push(S); return { S, F, G }; };
    const lfo = (f, dest, k = 0, type = "sine") => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.value = k; o.connect(g).connect(dest); o.start(); all.push(o); return { o, g }; };
    const tone = (f, type = "sine") => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.value = 0; o.connect(g).connect(out); o.start(); all.push(o); return { o, g }; };
    return { a, out, body, N, loop, lfo, tone, end(sec = 0.15) { try { out.gain.cancelScheduledValues(a.currentTime); out.gain.setTargetAtTime(0, a.currentTime, sec); } catch (e) { /* gone */ } setTimeout(() => { for (const s of all) try { s.stop(); } catch (e) { /* it never started */ } out.disconnect(); body.disconnect(); }, sec * 6000); } };
}
const set = (p, v, k = 0.12) => { const S = p; if (S.__v === v) return; S.__v = v; try { S.setTargetAtTime(v, now, k); } catch (e) { /* gone */ } }; let now = 0;

// ── the ride, from inside ──
function make() {
    const R = rig(); if (!R) return null; const N = R.N, low = R.loop(N.brown, "lowpass", 120, 0.8), rat = R.loop(N.white, "bandpass", 2300, 5);
    const S = Object.assign(R, { low, mid: R.loop(N.brown, "bandpass", 420, 0.6), air: R.loop(N.white, "bandpass", 900, 0.5), rat, ratK: R.lfo(23, rat.G.gain, 0, "square"), beat: R.lfo(9.5, low.G.gain, 0), seat: R.tone(38), fans: R.loop(N.white, "bandpass", 260, 0.7), hum: R.tone(118), wind: R.loop(N.white, "bandpass", 420, 0.8), p1: R.tone(98), p2: R.tone(147.3), cloth: R.loop(N.white, "bandpass", 330, 0.9), t: 0, next: {}, bus: null }); S.gust = R.lfo(0.13, S.wind.F.frequency, 120); S.flap = R.lfo(3.1, S.cloth.G.gain, 0, "triangle"); S.slow = R.lfo(0.21, S.p2.g.gain, 0); return S;
}
const get = () => A || (A = make());
/** What the ride is like now, read off orbit/ride.js's own record. */
export function from(r) {
    const p = r.pr || {}, re = r.re, at = r.at, place = r.phase === "field" ? "field" : r.phase === "touch" ? "field" : at === "out" ? "out" : at ? "station" : r.inside || r.seated ? "cabin" : "lift";
    return { place, T: r.T, flame: re ? 0 : p.flame || 0, shake: re ? re.shake || 0 : p.shake || 0, air: re ? re.air || 0 : r.T > 0 ? sm((r.T - 8) / 14) * sm((47 - r.T) / 20) : 0, high: place === "lift" ? clamp((r.t || 0) / (r.liftT || 18)) : 1, vac: r.vac || 0, burn: re && r.phase === "burn" ? re.flame || 0 : 0, cloths: r.phase === "fall" ? sm(((r.t || 0) - 2.6) / 0.8) : 0, quiet: r.phase === "hush" || r.phase === "drift" || r.phase === "window" || r.phase === "dock" ? r.phase : "" };
}
/** Every frame of the ride. */
export function ride(dt, o) {
    const S = get(); if (!S) return; now = S.a.currentTime; S.t += dt; const L = LEVEL, T = o.T, up1 = T >= AT.wake && T < AT.cut && !o.burn && o.place === "cabin", f = up1 ? o.flame : 0, sh = o.shake || 0, vac = o.vac || 0; if (mute) return; S.since = (S.since || 0) + dt;
    // the engines: mostly the seat, then the floor, a little of the air going by; higher up there is no air to carry it, only the floor is left
    const thin = sm((T - 34) / 20), roar = o.burn || 0, fall = o.cloths || 0, inside = o.place === "cabin";
    set(S.low.G.gain, f * (0.46 + 0.4 * sh) * L.low * (1 - 0.35 * thin) + roar * L.roar * (0.5 + 0.5 * sh) + (inside && o.air && !up1 ? 0.10 * o.air : 0), roar && roar < 0.25 ? 0.9 : 0.10); set(S.low.F.frequency, roar ? 60 + 330 * roar : 95 + 190 * sh * (1 - 0.5 * thin), 0.25); set(S.beat.g.gain, (f * 0.10 + roar * 0.14) * (0.4 + sh), 0.2); set(S.beat.o.frequency, roar ? 6.5 : 9.5, 0.5);
    set(S.seat.g.gain, (f * (0.5 + 0.5 * sh) + 0.7 * roar) * L.seat, 0.15); set(S.seat.o.frequency, 34 + 10 * sh + 6 * Math.sin(S.t * 1.7), 0.3); set(S.mid.G.gain, (f * sh * (1 - 0.7 * thin) + roar * sh * 1.15) * L.mid, 0.1); set(S.mid.F.frequency, roar ? 260 + 300 * roar : 420, 0.4);
    set(S.air.G.gain, clamp(o.air || 0) * (roar ? L.hiss : L.air) * (fall ? 0.4 : 1), 0.25); set(S.air.F.frequency, 650 + 950 * clamp(o.air || 0), 0.3); set(S.rat.G.gain, sh * Math.max(f, roar) * L.rattle, 0.08); set(S.ratK.g.gain, sh * Math.max(f, roar) * L.rattle * 0.9, 0.08);
    // the room by itself: little fans, a relay now and then. After the cut they come up so slowly that nobody hears them begin
    const wake = o.quiet === "hush" || o.quiet === "drift" ? sm((S.since - 4) / 16) * 0.75 : 1, still = (inside ? 1 : 0) * (1 - Math.max(f, roar) * 0.8) * wake * (1 - vac);
    set(S.fans.G.gain, still * L.fans, 0.8); set(S.hum.g.gain, still * L.fans * 0.16, 0.8);
    // Far Rockaway: two pumps a fifth apart that never quite agree, something that bubbles
    const st = o.place === "station" ? 1 - vac : 0; set(S.p1.g.gain, st * L.pumps * 0.30, 0.7); set(S.p2.g.gain, st * L.pumps * 0.18, 0.7); set(S.slow.g.gain, st * L.pumps * 0.09, 0.7); if (st) { set(S.fans.G.gain, st * L.fans * 0.9, 0.7); }
    // outside there is no outside to hear: what is left comes up through the suit
    set(S.body.frequency, o.place === "out" ? 420 : vac > 0.02 ? mix(9000, 420, sm(vac * 1.3)) : 20000, 0.25);
    // the lift, the way down under the cloths, the field
    const lift = o.place === "lift" ? 1 : 0, grass = o.place === "field" ? 1 : 0; set(S.wind.G.gain, (lift * (0.25 + 0.75 * (o.high || 0)) + 0.9 * fall + 0.36 * grass) * L.wind, 0.6); set(S.wind.F.frequency, lift ? 300 + 260 * (o.high || 0) : grass ? 380 : 520, 0.8); set(S.gust.g.gain, grass || lift ? 140 : 60, 0.8);
    set(S.cloth.G.gain, (fall * 0.55 + 0.10 * grass) * L.cloth, 0.2); set(S.flap.g.gain, (fall * 0.5 + 0.10 * grass) * L.cloth, 0.2); set(S.flap.o.frequency, grass ? 0.9 : 3.1, 0.8);
    const every = (id, a, b, fn, on) => { if (!on) { S.next[id] = 0; return; } if (!S.next[id]) S.next[id] = S.t + rnd(a, b) * 0.6; else if (S.t > S.next[id]) { S.next[id] = S.t + rnd(a, b); fn(); } };
    every("relay", 3.5, 9, () => { ping(rnd(1500, 2100), 0, 0.03, L.relay, "square"); ping(rnd(240, 300), 0.004, 0.05, L.relay * 1.2, "triangle"); }, inside && T < AT.wake); every("cool", 2.6, 6.5, () => ping(rnd(2100, 3900), 0, rnd(0.02, 0.05), L.relay * rnd(0.35, 0.8), "triangle"), inside && T > AT.cut && !roar && !fall && !o.air && S.since > 5);
    every("bubble", 5, 13, () => { for (let i = 0, n = 2 + (Math.random() * 3 | 0); i < n; i++) ping(rnd(280, 420), i * rnd(0.09, 0.14), 0.07, L.bubble, "sine", rnd(560, 760)); }, st > 0.5); every("creak", 2.4, 5, () => ping(rnd(170, 230), 0, rnd(0.18, 0.4), L.creak, "sawtooth", rnd(190, 260), 700), fall > 0.5); every("cable", 1.1, 1.3, () => { thud(120, 0.05, 0.05); }, lift && o.high > 0.02 && o.high < 0.98); every("birds", 1.6, 5, bird, grass);
}
/** One bird, somewhere to one side: two to five notes that slide. */
function bird() { const S = get(); if (!S || mute) return; const a = S.a, p = a.createStereoPanner ? a.createStereoPanner() : null, g0 = a.createGain(), n = 2 + (Math.random() * 4 | 0), f = rnd(2300, 3900), v = LEVEL.birds * rnd(0.35, 1), up2 = Math.random() < 0.5 ? 1.22 : 0.84, gap = rnd(0.09, 0.17); if (p) { p.pan.value = rnd(-0.8, 0.8); g0.connect(p).connect(S.out); } else g0.connect(S.out); for (let i = 0; i < n; i++) { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * gap + rnd(0, 0.02), q = f * rnd(0.96, 1.05); o.frequency.setValueAtTime(q, t); o.frequency.exponentialRampToValueAtTime(q * up2, t + gap * 0.7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(E, t + gap * 0.85); o.connect(g).connect(g0); o.start(t); o.stop(t + gap); } setTimeout(() => { g0.disconnect(); if (p) p.disconnect(); }, (n * gap + 0.4) * 1000); }

/** ✂️ The cut. Everything stops inside a hundredth of a second, the song too. Nothing makes a sound until hear(). What still rings down at the pad (the bell has a long tail) is let go for good:
 *  the engine stands still in the silence, so a tail that was only turned down would ring on after her first breath. */
export function cut() {
    mute = 1; if (pad) { const q = pad, t = q.a.currentTime, p = q.g.gain; pad = null; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + 0.02); setTimeout(() => q.g.disconnect(), 60); } if (O) { const q = O; O = null; oq = 0; q.end(0.008); }
    const S = get(); keep(); if (!S) return; const t = S.a.currentTime, g = S.out.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 0.012); for (const b of [S.low, S.mid, S.air, S.rat, S.fans, S.wind, S.cloth]) { b.G.gain.cancelScheduledValues(t); b.G.gain.setTargetAtTime(0, t + 0.02, 0.01); b.G.gain.__v = 0; } for (const b of [S.seat, S.hum, S.p1, S.p2, S.ratK, S.beat, S.flap, S.slow]) { b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(0, t + 0.02, 0.01); b.g.gain.__v = 0; } }
export const silent = () => !!mute;
export function hear() { mute = 0; if (!A) return; A.since = 0; const g = A.out.gain, t = A.a.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(1, t + 0.4); }
/** The car's song goes away for the ride and comes back after it. */
export function keep() { if (was === null) was = musicSrc() || ""; if (musicSrc()) setMusic(null); }
export function soft(k) { duckMusic(k); }
export function give() { if (was) setMusic(was); was = null; duckMusic(0.32); }

// ── things ──
function puff(at, len, f0, f1, vol, Q = 1.1) { const S = get(); if (!S || mute) return; const a = S.a, s = a.createBufferSource(), F = a.createBiquadFilter(), G = a.createGain(), t = a.currentTime + at; s.buffer = S.N.white; s.loop = true; F.type = "bandpass"; F.Q.value = Q; F.frequency.setValueAtTime(f0, t); F.frequency.linearRampToValueAtTime(f1, t + len); G.gain.setValueAtTime(0, t); G.gain.linearRampToValueAtTime(vol, t + len * 0.45); G.gain.linearRampToValueAtTime(0, t + len); s.connect(F).connect(G).connect(S.out); s.start(t, Math.random() * 2); s.stop(t + len + 0.02); }
function ping(f, at, len, vol, type = "sine", to = null, lp = 0) { const S = get(); if (!S || mute) return; const a = S.a, o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(E, t + len); if (lp) { const F = a.createBiquadFilter(); F.type = "lowpass"; F.frequency.value = lp; o.connect(F).connect(g); } else o.connect(g); g.connect(S.out); o.start(t); o.stop(t + len + 0.02); }
const thud = (f, len, vol) => ping(f, 0, len, vol, "sine", f * 0.5);
/** Her own breath, in and out: a little cloth in it, no voice. */
export const breath = (vol = 0.055) => { puff(0, 1.1, 620, 1350, vol, 1.4); puff(0.06, 0.9, 2600, 3300, vol * 0.18, 0.8); puff(1.45, 1.5, 1000, 430, vol * 0.8, 1.2); };
export const whoosh = (vol = 0.05, len = 0.6) => puff(0, len, 300, 1100, vol, 0.7);
export const buckle = (k = 1) => { puff(0, 0.03, 2600, 2200, 0.16 * k, 2); ping(2100, 0.01, 0.05, 0.06 * k, "square"); ping(310, 0.015, 0.09, 0.12 * k, "triangle"); };
export const zip = (u = 0) => puff(0, 0.07, 1400 + u * 1500, 1700 + u * 1500, 0.035, 3);
export const knock = (vol = 0.2) => { ping(148, 0, 0.5, vol, "sine", 92); ping(420, 0, 0.12, vol * 0.4, "triangle"); ping(655, 0.004, 0.9, vol * 0.10); };
export const thunk = (vol = 0.25) => { ping(92, 0, 0.22, vol, "sine", 48); puff(0, 0.08, 500, 180, vol * 0.6, 0.8); };
export const ding = (vol = 0.1) => { ping(1318, 0, 1.3, vol); ping(2637, 0, 0.7, vol * 0.3); };
export const tick = (hi = false) => ping(hi ? 988 : 740, 0, 0.12, 0.07, "triangle");
export const bell = (vol = 0.05) => { for (let k = 0; k < 14; k++) { ping(1180, k * 0.055, 0.09, vol * 0.6); ping(1475, k * 0.055 + 0.027, 0.09, vol * 0.5); } };
export const slurp = () => { puff(0, 0.22, 500, 2200, 0.07, 4); ping(240, 0.18, 0.12, 0.08, "sine", 120); };
export const pop = (vol = 0.05) => ping(1500, 0, 0.05, vol, "sine", 700);
/** A hand on something, through the glove, up her own arm: no air in it. k 0..1 */
export const touch = (k = 0.5) => { ping(mix(74, 58, k), 0, 0.16, 0.10 + 0.22 * k, "sine", 40); ping(210, 0.003, 0.05, 0.05 * k, "triangle"); };
/** One notch of a bolt, in the bones of the hand. k = how tight */
export const turn = (k = 0.5) => { ping(mix(120, 176, k), 0, 0.045, 0.16, "triangle", 90); ping(66, 0, 0.07, 0.10 + 0.10 * k); };
/** A tablecloth catches the air. */
export const snap = (k = 1) => { puff(0, 0.10, 900, 260, 0.26 * k, 0.7); puff(0.07, 0.5, 420, 180, 0.10 * k, 0.8); ping(70, 0.01, 0.3, 0.28 * k, "sine", 42); };

// ── the window's music: slow open chords that breathe, now and then one note of a music box. Never the same twice, never a tune that asks for anything ──
const CH = [[98, 146.8, 246.9, 370], [82.4, 164.8, 246.9, 392], [130.8, 196, 293.7, 493.9], [110, 220, 329.6, 493.9], [73.4, 146.8, 293.7, 440], [98, 196, 293.7, 587.3]], BOX = [587.3, 659.3, 740, 880, 987.8, 1174.7, 1318.5]; let nextC = 0, nextB = 0, ci = 0;
export function music(on, t, k = 1) {
    if (!on) { nextC = nextB = 0; if (A && A.bus) A.bus.gain.setTargetAtTime(0, A.a.currentTime, 1.2); return; } const S = get(); if (!S || mute) return; const a = S.a, n = a.currentTime;
    if (!S.bus) { S.bus = a.createGain(); S.bus.gain.value = 0; const d = a.createDelay(1.5), fb = a.createGain(), lp = a.createBiquadFilter(); d.delayTime.value = 0.47; fb.gain.value = 0.46; lp.type = "lowpass"; lp.frequency.value = 1700; S.bus.connect(S.out); S.bus.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(S.out); S.loopK = fb; } S.bus.gain.setTargetAtTime(0.6 * k, n, 1.5);
    if (t >= nextC) { const C = CH[ci++ % CH.length], len = 11; nextC = t + 7.5; C.forEach((f, i) => { for (const de of [-1.3, 1.3]) { const o = a.createOscillator(), g = a.createGain(), F = a.createBiquadFilter(); o.type = i < 2 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = de * (3 + i); F.type = "lowpass"; F.frequency.setValueAtTime(260, n); F.frequency.linearRampToValueAtTime(900, n + 5); F.frequency.linearRampToValueAtTime(260, n + len); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime([0.034, 0.026, 0.019, 0.011][i], n + 3.6 + i * 0.5); g.gain.linearRampToValueAtTime(0, n + len); o.connect(F).connect(g).connect(S.bus); o.start(n); o.stop(n + len + 0.1); } }); }
    if (t >= nextB) { if (nextB) { const f = BOX[Math.floor(Math.random() * BOX.length)], o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(0.026, n + 0.006); g.gain.exponentialRampToValueAtTime(E, n + 2.6); o.connect(g).connect(S.bus); o.start(n); o.stop(n + 2.7); } nextB = t + 1.6 + Math.random() * 3.4; }
}
/** The ride is over. */
export function stop() { mute = 0; nextC = nextB = 0; if (!A) return; const S = A; A = null; if (S.loopK) S.loopK.gain.value = 0; if (S.bus) setTimeout(() => S.bus.disconnect(), 1000); S.end(0.15); }
export const live = () => !!A;

// ── the place, from the fence, the road, a roof in Midwood ──
let ducked = false, oq = 0;
/** Every frame near the site. Late the way sound is late (the caller's L is already that); behind glass only the bottom of it comes through. */
export function outside(dt, o = {}) {
    if (mute) return;
    const L = clamp(o.L || 0), idle = o.near != null && o.near < 120 && !o.off ? 1 - o.near / 120 : 0; if (o.off || (L < 0.004 && idle <= 0)) { if (ducked) { ducked = false; duckMusic(0.32); } if (O) { now = O.a.currentTime; for (const b of [O.low, O.mid, O.crack, O.vent]) set(b.G.gain, 0, 0.35); set(O.beat.g.gain, 0, 0.3); set(O.pump.g.gain, 0, 0.4); if ((oq += dt) > 3) hush(); } return; }
    oq = 0; if (!O) { const R = rig(); if (!R) return; const low = R.loop(R.N.brown, "lowpass", 120, 0.7); O = Object.assign(R, { low, beat: R.lfo(8.3, low.G.gain, 0), mid: R.loop(R.N.brown, "bandpass", 300, 0.6), crack: R.loop(R.N.cracks, "bandpass", 900, 0.5), vent: R.loop(R.N.white, "highpass", 2600, 0.4), pump: R.tone(58, "triangle"), t: 0 }); O.breathe = O.lfo(0.17, O.vent.G.gain, 0); } const S = O, G = LEVEL; now = S.a.currentTime; S.t += dt;
    const D = o.dist || 0, near = Math.exp(-D / 420), high = Math.exp(-(o.y || 0) / 1500), glass = o.indoors ? 1 : 0; set(S.body.frequency, glass ? 210 : 20000, 0.3);
    set(S.low.G.gain, Math.min(G.low, L * G.low) * (glass ? 0.8 : 1), 0.12); set(S.low.F.frequency, 70 + 260 * near, 0.2); set(S.beat.g.gain, L * 0.12 * (0.4 + near), 0.2); set(S.mid.G.gain, L * 0.22 * near, 0.12); set(S.crack.G.gain, L * (0.08 + G.crack * near) * (0.35 + 0.65 * high) * (glass ? 0.2 : 1), 0.08); set(S.crack.F.frequency, 420 + 900 * near * (0.5 + 0.5 * high), 0.2);
    // it stands there and breathes: pumps, a little steam
    const w = idle * idle * (1 - clamp(L * 3)); set(S.vent.G.gain, w * G.venting * 0.6, 0.5); set(S.breathe.g.gain, w * G.venting * 0.4, 0.5); set(S.pump.g.gain, w * G.pumps * 0.35, 0.5);
    if (L > 0.12 && !ducked && !o.riding) { ducked = true; duckMusic(0.10); } else if (L < 0.05 && ducked) { ducked = false; duckMusic(0.32); }
}
export function hush() { if (ducked) { ducked = false; duckMusic(0.32); } if (!O) return; const S = O; O = null; oq = 0; S.end(0.2); }
export const playing = () => !!O;
/** Something at the pad, D metres away: quieter with every step, and late. All of it on one line, which the cut lets go of; not a sound of it in the silence. */
function there(D, k, fn) { const a = sharedAudio(), out = sharedOut(), v = k / (1 + (D / 60) ** 1.4); if (!a || !out || v < 0.004 || mute) return; if (!pad || pad.a !== a) { pad = { a, g: a.createGain() }; pad.g.connect(out); } const to = pad.g; const t = a.currentTime + D / 340, N = noises(a), g = a.createGain(); g.gain.value = v; g.connect(to); const nz = (at, len, type, f0, f1, vol, Q = 0.8, peak = 0.2) => { const s = a.createBufferSource(), F = a.createBiquadFilter(), G = a.createGain(), q = t + at; s.buffer = N.white; s.loop = true; F.type = type; F.Q.value = Q; F.frequency.setValueAtTime(f0, q); F.frequency.exponentialRampToValueAtTime(f1, q + len); G.gain.setValueAtTime(0, q); G.gain.linearRampToValueAtTime(vol, q + len * peak); G.gain.linearRampToValueAtTime(0, q + len); s.connect(F).connect(G).connect(g); s.start(q, Math.random() * 2); s.stop(q + len + 0.05); }, tn = (at, len, f0, f1, vol, type = "sine") => { const o = a.createOscillator(), G = a.createGain(), q = t + at; o.type = type; o.frequency.setValueAtTime(f0, q); o.frequency.exponentialRampToValueAtTime(f1, q + len); G.gain.setValueAtTime(0, q); G.gain.linearRampToValueAtTime(vol, q + Math.min(0.02, len * 0.2)); G.gain.exponentialRampToValueAtTime(E, q + len); o.connect(G).connect(g); o.start(q); o.stop(q + len + 0.05); }; fn(nz, tn); setTimeout(() => g.disconnect(), 9000 + D * 3); }
/** The pad's bell: brass, a long tail. */
export const padBell = (vol = 0.2, D = 0) => there(D, 1, (nz, tn) => { for (const [f, v, d] of [[523, 1, 3.4], [1319, 0.5, 2.1], [1880, 0.25, 1.1], [2790, 0.12, 0.6]]) tn(0, d, f, f * 0.999, vol * 0.7 * v); });
/** The arm swings away: a motor that means well, and a clunk. */
export const arm = (D = 0) => there(D, 1, (nz, tn) => { tn(0, 2.6, 74, 92, 0.10, "sawtooth"); nz(0, 2.6, "bandpass", 700, 900, 0.03, 3, 0.4); tn(2.55, 0.3, 96, 46, 0.32); nz(2.55, 0.1, "bandpass", 700, 200, 0.16); });
/** Not today: the steam lets go, a long breath out. */
export const sigh = (D = 0) => there(D, 1, (nz, tn) => { nz(0, 4.6, "highpass", 3200, 900, 0.11, 0.5, 0.08); nz(0.2, 3.6, "bandpass", 900, 260, 0.10, 0.8, 0.15); tn(0.1, 2.2, 88, 52, 0.12); });
/** The booster stands: four feet, one after the other. */
export const legs = (D = 0) => there(D, 1, (nz, tn) => { for (const [i, at] of [0, 0.07, 0.19, 0.24].entries()) { tn(at, 0.4, 84 - i * 6, 40, 0.24); nz(at, 0.12, "bandpass", 420, 160, 0.10); } nz(0.4, 2.2, "highpass", 2800, 1200, 0.05, 0.5, 0.1); });
/** It lies down on its side: a long creak that thinks it over, a soft whump, one hubcap that goes on. */
export const over = (D = 0) => there(D, 1, (nz, tn) => { tn(0, 1.3, 210, 150, 0.05, "sawtooth"); tn(1.2, 1.5, 160, 250, 0.06, "sawtooth"); tn(2.85, 0.7, 68, 30, 0.55); nz(2.85, 0.9, "lowpass", 700, 120, 0.42, 0.6, 0.06); for (let i = 0; i < 9; i++) tn(3.5 + 1.9 * (1 - Math.pow(0.78, i)), 0.10, 840 + 30 * (i % 2), 800, 0.05 * Math.pow(0.86, i), "triangle"); });
