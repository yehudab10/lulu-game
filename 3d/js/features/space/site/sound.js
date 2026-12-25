// features/space/site/sound.js: 🔊 the rumble. One low sea of noise, a crackle on top of it, both only as loud as she is near, and LATE: sound walks 340 m a second, light doesn't.
import { sharedAudio, sharedOut } from "../../../audio.js";

let A = null;
function make() {
    const a = sharedAudio(), to = sharedOut(); if (!a || !to) return null; const sr = a.sampleRate, n = Math.floor(sr * 3.7), b = a.createBuffer(1, n, sr), d = b.getChannelData(0); let q = 0; for (let i = 0; i < n; i++) { q = (q + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = q * 3.4; } const fx = Math.floor(sr * 0.3); for (let i = 0; i < fx; i++) { const u = i / fx; d[i] = d[i] * u + d[n - fx + i] * (1 - u); }
    const c = a.createBuffer(1, n, sr), e = c.getChannelData(0); let k = 0, s = 1; for (let i = 0; i < n; i++) { if (Math.random() < 34 / sr) { k = 0.35 + Math.random() * 0.65; s = Math.random() < 0.5 ? -1 : 1; } k *= 0.9984; e[i] = k * (Math.random() * 1.4 - 0.2) * s; }      // (little cracks, a few dozen a second: what makes it sound big)
    const loop = (buf, type, f, Q, len) => { const S = a.createBufferSource(), F = a.createBiquadFilter(), G = a.createGain(); S.buffer = buf; S.loop = true; S.loopEnd = len; F.type = type; F.frequency.value = f; F.Q.value = Q; G.gain.value = 0; S.connect(F).connect(G).connect(to); S.start(); return { S, F, G }; };
    return { a, low: loop(b, "lowpass", 120, 0.7, (n - fx) / sr), crack: loop(c, "bandpass", 900, 0.5, n / sr) };
}
/** k 0..1 how loud it is where she stands, D metres away (far = only the bottom of it is left), day by day, frame by frame. 0 for a while = put away. */
let quiet = 0;
export function rumbleAt(k, D, dt) {
    if (k < 0.004) { if (A) { quiet += dt; A.low.G.gain.setTargetAtTime(0, A.a.currentTime, 0.4); A.crack.G.gain.setTargetAtTime(0, A.a.currentTime, 0.3); if (quiet > 3) stop(); } return; }
    quiet = 0; if (!A) A = make(); if (!A) return; const t = A.a.currentTime, near = Math.exp(-D / 420); A.low.F.frequency.setTargetAtTime(70 + 260 * near, t, 0.2); A.low.G.gain.setTargetAtTime(Math.min(0.85, k * 0.85), t, 0.12); A.crack.F.frequency.setTargetAtTime(420 + 900 * near, t, 0.2); A.crack.G.gain.setTargetAtTime(k * (0.08 + 0.42 * near), t, 0.08);
}
export function stop() { if (!A) return; for (const q of [A.low, A.crack]) { try { q.S.stop(); } catch (e) { /* it never started */ } q.G.disconnect(); } A = null; quiet = 0; }
/** The pad's bell: brass, two partials, a long tail. */
export function bell(vol = 0.2) { const a = sharedAudio(), to = sharedOut(); if (!a || !to || vol < 0.004) return; const t = a.currentTime; for (const [f, v, d] of [[523, 1, 3.4], [1319, 0.5, 2.1], [1880, 0.25, 1.1], [2790, 0.12, 0.6]]) { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + 0.1); } }
export const playing = () => !!A;
