// features/chopper/sound.js — 🔊 the blades: filtered noise chopped eleven times a second, with an engine's hum under it. One voice, off when it isn't flying.
import { synth } from "../interiors/fx.js";
let V = null;
/** level 0…1, speed 0…1 (how fast the blades go round). Call it every frame; 0 lets it fade and go. */
export function chop(level, speed = 1) {
    if (!V) {
        if (level <= 0.01) return; const S = synth(); if (!S) return; const { ac, out } = S;
        const n = ac.sampleRate, buf = ac.createBuffer(1, n, n), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { b = b * 0.94 + (Math.random() * 2 - 1) * 0.06; d[i] = b * 4; }
        const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 700; const g = ac.createGain(); g.gain.value = 0;
        const am = ac.createGain(); am.gain.value = 0.5; const lfo = ac.createOscillator(); lfo.type = "sawtooth"; const depth = ac.createGain(); depth.gain.value = -0.5; lfo.connect(depth).connect(am.gain);
        const hum = ac.createOscillator(); hum.type = "triangle"; const hg = ac.createGain(); hg.gain.value = 0.05; hum.connect(hg).connect(g);
        s.connect(f).connect(am).connect(g).connect(out); s.start(); lfo.start(); hum.start(); V = { ac, s, lfo, hum, g, f };
    }
    const t = V.ac.currentTime; V.g.gain.setTargetAtTime(level * 0.42, t, 0.15); V.lfo.frequency.setTargetAtTime(2 + speed * 9, t, 0.1); V.hum.frequency.setTargetAtTime(38 + speed * 44, t, 0.2); V.f.frequency.setTargetAtTime(300 + speed * 620, t, 0.2);
    if (level <= 0) { const v = V; V = null; v.g.gain.setTargetAtTime(0, t, 0.12); for (const o of [v.s, v.lfo, v.hum]) try { o.stop(t + 0.8); } catch (e) { /* it was stopped with the page's sound */ } }
}
export const chopping = () => !!V;
