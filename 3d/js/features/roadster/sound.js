// features/roadster/sound.js — 🔊 its own voice: the air out of ten nozzles (a wide hiss with a chest under it), and the rising two-note whine of a motor
// that doesn't know when to stop. One voice, made when it is first heard, gone when she gets out.
import { synth } from "../interiors/fx.js";
let V = null;
/** hiss 0…1 · whine 0…1 (how hard it pulls) · speed 0…1. Every frame she's in it; `null` = she's out. */
export function voice(o) {
    if (!o) { if (!V) return; const v = V, t = v.ac.currentTime; V = null; v.h.gain.setTargetAtTime(0, t, 0.08); v.w.gain.setTargetAtTime(0, t, 0.08); for (const n of v.src) try { n.stop(t + 0.6); } catch (e) { /* stopped with the page's sound */ } return; }
    if (!V) {
        if (o.hiss < 0.01 && o.whine < 0.02) return; const S = synth(); if (!S) return; const { ac, out } = S, n = ac.sampleRate, buf = ac.createBuffer(1, n, n), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2600; f.Q.value = 0.5; const lo = ac.createBiquadFilter(); lo.type = "lowpass"; lo.frequency.value = 170; const h = ac.createGain(), lg = ac.createGain(); h.gain.value = 0; lg.gain.value = 2.6;
        s.connect(f).connect(h); s.connect(lo).connect(lg).connect(h); h.connect(out); const w = ac.createGain(); w.gain.value = 0; w.connect(out); const a = ac.createOscillator(), b = ac.createOscillator(); a.type = "triangle"; b.type = "sine"; const bg = ac.createGain(); bg.gain.value = 0.6; a.connect(w); b.connect(bg).connect(w); s.start(); a.start(); b.start(); V = { ac, f, h, w, a, b, src: [s, a, b] };
    }
    const t = V.ac.currentTime, p = 150 + 640 * o.speed + 90 * o.whine; V.h.gain.setTargetAtTime(0.2 * o.hiss, t, o.hiss > 0 ? 0.03 : 0.1); V.f.frequency.setTargetAtTime(1700 + 1900 * o.hiss, t, 0.05); V.w.gain.setTargetAtTime(0.012 + 0.05 * o.whine, t, 0.08); V.a.frequency.setTargetAtTime(p, t, 0.07); V.b.frequency.setTargetAtTime(p * 1.498, t, 0.07);
}
export const sounding = () => !!V;
