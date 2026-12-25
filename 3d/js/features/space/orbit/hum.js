// features/space/orbit/hum.js: 🔊 what the ride sounds like from inside, made on the spot: the fire under the floor, things that rattle, the cut (EVERYTHING off, at once), her breath, buckles, and the quiet music of the window.
// One place, so space/sound.js can take it over.
import { sharedAudio, sharedOut, duckMusic, musicSrc, setMusic } from "../../../audio.js";

let A = null, was = null, mute = 0;
const tier0 = 0.0001;
function make() {
    const a = sharedAudio(), to = sharedOut(); if (!a || !to) return null; const sr = a.sampleRate, n = Math.floor(sr * 2.9), b = a.createBuffer(1, n, sr), d = b.getChannelData(0); let q = 0; for (let i = 0; i < n; i++) { q = (q + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = q * 3.4; } const f = Math.floor(sr * 0.25); for (let i = 0; i < f; i++) { const u = i / f; d[i] = d[i] * u + d[n - f + i] * (1 - u); }
    const w = a.createBuffer(1, n, sr), e = w.getChannelData(0); for (let i = 0; i < n; i++) e[i] = Math.random() * 2 - 1; const out = a.createGain(); out.gain.value = 1; out.connect(to);
    const loop = (buf, type, fr, Q, end) => { const S = a.createBufferSource(), F = a.createBiquadFilter(), G = a.createGain(); S.buffer = buf; S.loop = true; S.loopEnd = end; F.type = type; F.frequency.value = fr; F.Q.value = Q; G.gain.value = 0; S.connect(F).connect(G).connect(out); S.start(); return { S, F, G }; };
    const rat = loop(w, "bandpass", 2300, 5, n / sr), lfo = a.createOscillator(), lg = a.createGain(); lfo.type = "square"; lfo.frequency.value = 23; lg.gain.value = 0; lfo.connect(lg).connect(rat.G.gain); lfo.start();
    return { a, out, noise: w, low: loop(b, "lowpass", 180, 0.8, (n - f) / sr), mid: loop(b, "bandpass", 420, 0.6, (n - f) / sr), air: loop(w, "bandpass", 900, 0.5, n / sr), rat, lg, lfo, pads: [], bus: null };
}
const get = () => A || (A = make());
/** flame 0..1, shake 0..1, air 0..1 (rushing past the glass), room 0..1 (the little fans of the cabin) */
export function fire(flame, shake, air, room = 0) { const S = get(); if (!S || mute) return; const t = S.a.currentTime, g = (o, v, k = 0.08) => o.gain.setTargetAtTime(v, t, k); g(S.low.G, flame * (0.45 + 0.4 * shake)); S.low.F.frequency.setTargetAtTime(110 + 190 * shake, t, 0.2); g(S.mid.G, flame * shake * 0.5); g(S.air.G, air * 0.10 + room * 0.012, 0.2); S.air.F.frequency.setTargetAtTime(room > air ? 260 : 700 + 900 * air, t, 0.3); g(S.rat.G, shake * flame * 0.022); g(S.lg, shake * flame * 0.020); }
/** ✂️ The cut. Everything of ours stops inside a hundredth of a second, and the song that was on with it. Nothing starts until rest() has passed. */
export function cut() { const S = get(); mute = 1; keep(); if (!S) return; const t = S.a.currentTime; for (const o of [S.low, S.mid, S.air, S.rat]) { o.G.gain.cancelScheduledValues(t); o.G.gain.setValueAtTime(o.G.gain.value, t); o.G.gain.linearRampToValueAtTime(0, t + 0.012); } S.lg.gain.cancelScheduledValues(t); S.lg.gain.setValueAtTime(0, t); }
export const silent = () => !!mute; export function hear() { mute = 0; }
/** The car's song goes down for the ride and comes back after it. */
export function keep() { if (was === null) was = musicSrc() || ""; if (musicSrc()) setMusic(null); }
export function soft(k) { duckMusic(k); }
export function give() { if (was) setMusic(was); was = null; duckMusic(0.32); }
function puff(t0, len, f0, f1, vol, Q = 1.1) { const S = get(); if (!S || mute) return; const a = S.a, s = a.createBufferSource(), F = a.createBiquadFilter(), G = a.createGain(); s.buffer = S.noise; s.loop = true; F.type = "bandpass"; F.Q.value = Q; const t = a.currentTime + t0; F.frequency.setValueAtTime(f0, t); F.frequency.linearRampToValueAtTime(f1, t + len); G.gain.setValueAtTime(0, t); G.gain.linearRampToValueAtTime(vol, t + len * 0.45); G.gain.linearRampToValueAtTime(0, t + len); s.connect(F).connect(G).connect(S.out); s.start(t); s.stop(t + len + 0.02); }
/** Her own breath, in and out. */
export const breath = (vol = 0.055) => { puff(0, 1.1, 700, 1500, vol); puff(1.45, 1.5, 1100, 480, vol * 0.8); };
export const whoosh = (vol = 0.05, len = 0.6) => puff(0, len, 300, 1100, vol, 0.7);
function ping(f, at, len, vol, type = "sine", to = null) { const S = get(); if (!S || mute) return; const a = S.a, o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(tier0, t + len); o.connect(g).connect(S.out); o.start(t); o.stop(t + len + 0.02); }
export const buckle = (k = 1) => { puff(0, 0.03, 2600, 2200, 0.16 * k, 2); ping(2100, 0.01, 0.05, 0.06 * k, "square"); ping(310, 0.015, 0.09, 0.12 * k, "triangle"); };
export const zip = (u = 0) => puff(0, 0.07, 1400 + u * 1500, 1700 + u * 1500, 0.035, 3);
export const knock = (vol = 0.2) => { ping(148, 0, 0.5, vol, "sine", 92); ping(420, 0, 0.12, vol * 0.4, "triangle"); ping(655, 0.004, 0.9, vol * 0.10); };
export const thunk = (vol = 0.25) => { ping(92, 0, 0.22, vol, "sine", 48); puff(0, 0.08, 500, 180, vol * 0.6, 0.8); };
export const ding = (vol = 0.1) => { ping(1318, 0, 1.3, vol); ping(2637, 0, 0.7, vol * 0.3); };
export const tick = (hi = false) => ping(hi ? 988 : 740, 0, 0.12, 0.07, "triangle");
export const bell = (vol = 0.05) => { for (let k = 0; k < 14; k++) { ping(1180, k * 0.055, 0.09, vol * 0.6, "sine"); ping(1475, k * 0.055 + 0.027, 0.09, vol * 0.5, "sine"); } };
export const slurp = () => { puff(0, 0.22, 500, 2200, 0.07, 4); ping(240, 0.18, 0.12, 0.08, "sine", 120); };
export const pop = (vol = 0.05) => ping(1500, 0, 0.05, vol, "sine", 700);
// ── the window's music: slow open chords that breathe, and now and then one note of a music box. Never the same twice, never a tune that asks for anything.
const CH = [[98, 146.8, 246.9, 370], [82.4, 164.8, 246.9, 392], [130.8, 196, 293.7, 493.9], [110, 220, 329.6, 493.9], [73.4, 146.8, 293.7, 440], [98, 196, 293.7, 587.3]], BOX = [587.3, 659.3, 740, 880, 987.8, 1174.7, 1318.5]; let nextC = 0, nextB = 0, ci = 0;
export function music(on, t, k = 1) {
    const S = get(); if (!S || mute || !on) { if (!on) nextC = nextB = 0; if (S && S.bus && !on) { S.bus.gain.setTargetAtTime(0, S.a.currentTime, 1.2); } return; } const a = S.a, now = a.currentTime;
    if (!S.bus) { S.bus = a.createGain(); S.bus.gain.value = 0; const d = a.createDelay(1.5), fb = a.createGain(), lp = a.createBiquadFilter(); d.delayTime.value = 0.47; fb.gain.value = 0.46; lp.type = "lowpass"; lp.frequency.value = 1700; S.bus.connect(S.out); S.bus.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(S.out); } S.bus.gain.setTargetAtTime(0.8 * k, now, 1.5);
    if (t >= nextC) { const C = CH[ci++ % CH.length], len = 11; nextC = t + 7.5; C.forEach((f, i) => { for (const de of [-1.3, 1.3]) { const o = a.createOscillator(), g = a.createGain(), F = a.createBiquadFilter(); o.type = i < 2 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = de * (3 + i); F.type = "lowpass"; F.frequency.setValueAtTime(260, now); F.frequency.linearRampToValueAtTime(900, now + 5); F.frequency.linearRampToValueAtTime(260, now + len); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime([0.034, 0.026, 0.019, 0.011][i], now + 3.6 + i * 0.5); g.gain.linearRampToValueAtTime(0, now + len); o.connect(F).connect(g).connect(S.bus); o.start(now); o.stop(now + len + 0.1); } }); }
    if (t >= nextB) { if (nextB) { const f = BOX[Math.floor(Math.random() * BOX.length)], o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.026, now + 0.006); g.gain.exponentialRampToValueAtTime(tier0, now + 2.6); o.connect(g).connect(S.bus); o.start(now); o.stop(now + 2.7); } nextB = t + 1.6 + Math.random() * 3.4; }
}
export function stop() { mute = 0; nextC = nextB = 0; if (!A) return; const S = A; A = null; try { S.out.gain.setTargetAtTime(0, S.a.currentTime, 0.15); } catch (e) { /* gone */ } setTimeout(() => { for (const o of [S.low, S.mid, S.air, S.rat]) { try { o.S.stop(); } catch (e) { /* it never started */ } } try { S.lfo.stop(); } catch (e) { /* the same */ } S.out.disconnect(); if (S.bus) S.bus.disconnect(); }, 900); }
export const live = () => !!A;
