// features/timessq/sfx.js — the square's own sounds: a crowd's roar, the count, the horns and the bell at midnight, the hum of too many people.
// A tiny synth on its own context (as features/town/sfx.js); quiet while skipping, in tests or with Sound off.
import { ctx } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
let ac = null, out = null, buf = null, bed = null;
function audio() {
    if (save3d.sound === false || ctx.skipping || ctx.TEST) return null;
    if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !ctx.timessq || !ctx.timessq.in(60)) return null; try { ac = new AC(); } catch (e) { return null; } out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state === "suspended") ac.resume().catch(() => {});
    return ac.state === "running" ? ac : null;
}
function noise(dur, vol, f0, f1, q = 0.7, at = 0, attack = 0.25) { const a = audio(); if (!a) return; const t = a.currentTime + at, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; s.loop = true; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.linearRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.05); }
function tone(f, dur, vol, type = "sawtooth", at = 0, lp = 1400) { const a = audio(); if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), b = a.createBiquadFilter(), g = a.createGain(); o.type = type; o.frequency.value = f; b.type = "lowpass"; b.frequency.value = lp; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(b); b.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05); }
export const sfx = {
    roar(v = 0.5) { noise(3.2, 0.34 * v, 700, 1250, 0.6, 0, 0.7); noise(2.8, 0.22 * v, 1500, 2100, 1.1, 0.1, 0.5); },
    /** A crowd saying one number: many voices a little apart. */
    count(n) { for (let i = 0; i < 7; i++) tone(118 + i * 19 + (i % 2) * 7, 0.34, 0.035, "sawtooth", i * 0.012, 900 + i * 60); noise(0.36, 0.16, 520, 760, 1.4, 0, 0.03); if (n <= 3) tone(196, 0.5, 0.06, "triangle"); },
    /** A car horn: three of them, none polite. */
    horn(k = 0, v = 1) { const f = [392, 330, 466][k % 3], n = [1, 2, 3][k % 3]; for (let i = 0; i < n; i++) for (const m of [1, 1.26]) tone(f * m, n > 1 ? 0.16 : 0.55, 0.05 * v, "square", i * 0.22, 1700); },
    whistle(v = 1) { for (let i = 0; i < 2; i++) { tone(2350, 0.28, 0.05 * v, "triangle", i * 0.36, 6000); noise(0.28, 0.05 * v, 2300, 2500, 9, i * 0.36, 0.02); } },
    /** The cowboy's guitar: one slow strum of chord k. */
    strum(k = 0, v = 1) { const C = [[196, 247, 294, 392], [262, 330, 392, 523], [294, 370, 440, 587], [165, 247, 330, 392]][k % 4]; C.forEach((f, i) => tone(f * (1 + (i % 2 ? 0.004 : -0.003)), 1.1, 0.045 * v, "triangle", i * 0.045, 2600)); },
    shutter() { noise(0.05, 0.3, 3200, 2600, 1.2, 0, 0.003); noise(0.06, 0.22, 2300, 1800, 1.2, 0.07, 0.003); },
    coin() { tone(988, 0.09, 0.05, "square", 0, 4000); tone(1319, 0.22, 0.05, "square", 0.08, 4000); },
    tick(n) { tone(n ? 660 : 990, n ? 0.08 : 0.3, 0.06, "square", 0, 4000); },
    midnight() { this.roar(1.2); for (let i = 0; i < 4; i++) tone([392, 523, 659, 784][i], 1.6, 0.07, "triangle", i * 0.07, 3000); for (let i = 0; i < 6; i++) tone(233 + (i % 3) * 29, 0.7, 0.04, "square", 0.3 + i * 0.31, 1100); for (let i = 0; i < 5; i++) noise(0.7, 0.2, 260, 90, 0.8, 0.8 + i * 0.75, 0.01); },
    /** The hum of the square, by how full it is and how near she is (0 = off). */
    hum(k) { const a = k > 0.01 || bed ? audio() : null; if (!a) return; if (!bed) { const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; s.loop = true; b.type = "bandpass"; b.frequency.value = 480; b.Q.value = 0.5; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(out); s.start(); bed = { s, g }; } bed.g.gain.setTargetAtTime(0.075 * k, a.currentTime, 0.6); if (k <= 0.01) { const x = bed; bed = null; x.s.stop(a.currentTime + 3); } },
};
