// features/yacht/sound.js — 🔊 the horn (every car alarm in Brooklyn answers), wood on wood, water.
import { synth, tone, noise } from "../interiors/fx.js";
/** The ship's horn: three low reeds and a breath, `sec` long. far: 0 (on deck) … 1 (from the boardwalk). */
export function horn(sec = 2.2, far = 0, pitch = 1) {
    const S = synth(); if (!S) return;
    const A = S.ac, t = A.currentTime, g = A.createGain(), f = A.createBiquadFilter(), v = 0.3 * (1 - 0.55 * far);
    f.type = "lowpass"; f.frequency.value = 900 - 450 * far; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.setValueAtTime(v, t + sec - 0.25); g.gain.linearRampToValueAtTime(0, t + sec + 0.15); f.connect(g).connect(S.out);
    for (const [hz, ty, k] of [[73.4, "sawtooth", 0.5], [92.5, "sawtooth", 0.4], [110, "sawtooth", 0.35], [146.8, "triangle", 0.4]]) { const o = A.createOscillator(), q = A.createGain(); o.type = ty; o.frequency.setValueAtTime(hz * pitch * 0.96, t); o.frequency.linearRampToValueAtTime(hz * pitch, t + 0.2); q.gain.value = k; o.connect(q).connect(f); o.start(t); o.stop(t + sec + 0.2); }
}
/** Every car alarm in Brooklyn: seven of them, none agreeing, for `sec` seconds, then one that won't stop. */
export function alarms(sec = 5) {
    const K = [["square", 760, 1010, 0.32], ["square", 620, 620, 0.22], ["sawtooth", 540, 980, 0.5], ["square", 880, 660, 0.26], ["triangle", 1180, 1180, 0.16], ["square", 700, 940, 0.4]];
    K.forEach(([ty, a, b, step], i) => { let t = 0.5 + i * 0.27; const end = i === 4 ? sec + 3.2 : sec - i * 0.3; for (let k = 0; t < end; k++, t += step) tone(k % 2 ? b : a, step * 0.8, ty, 0.012 + (i % 3) * 0.004, k % 2 ? 0 : b, t); });
}
export const creak = () => { tone(95 + Math.random() * 30, 0.5, "sawtooth", 0.02, 70 + Math.random() * 20); };
export const splash = (k = 1) => { noise(0.5 * k, 0.1 * k, 800); tone(150, 0.25, "sine", 0.06 * k, 70); };
export const crunch = (k = 1) => { noise(0.35, 0.16 * k, 420); noise(0.6, 0.08 * k, 1500); tone(70, 0.4, "square", 0.07 * k, 42); tone(180, 0.5, "sawtooth", 0.03 * k, 80, 0.08); };
export const quack = () => { tone(520, 0.09, "sawtooth", 0.05, 380); tone(470, 0.12, "sawtooth", 0.05, 300, 0.11); };
export const bell = () => { tone(880, 1.4, "sine", 0.08); tone(2210, 0.8, "sine", 0.025); tone(1320, 1.0, "sine", 0.03, 0, 0.02); };
export { tone, noise };
