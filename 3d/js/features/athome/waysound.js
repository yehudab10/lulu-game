// features/athome/waysound.js — CLICK, CLICK, CLICK, CLICK (season 2, chapter 3: 3.4). Computed, not recorded: something small and hard that touches something small and hard, a few overtones, gone within hundredths of a second. It's the same click as the buttons' on the card table (3.3): click(q, …) there.
//   const S = clicks()   S.train(moves, late, pan(m))  a whole row at once, on the clock of the sound itself, so it's exact however slowly the picture runs   S.one(q, vol, pan, late)   S.cough(pan)   S.stop()
import { io } from "../fivemin/sound.js";
const B = new WeakMap();
/** modes: [Hz, how loud, seconds until it's a third] · snap: the first two thousandths · body: something low under it */
const WHAT = {
    click: { modes: [[1480, 0.55, 0.012], [2630, 0.40, 0.008], [4170, 0.22, 0.005], [6100, 0.10, 0.003]], snap: 0.5, secs: 0.09 },
    tock: { modes: [[188, 0.95, 0.055], [317, 0.55, 0.040], [742, 0.42, 0.022], [1480, 0.34, 0.013], [2630, 0.18, 0.008]], snap: 0.55, secs: 0.34 },
    cough: { modes: [[92, 0.5, 0.05], [131, 0.4, 0.04]], snap: 0, secs: 0.24, breath: [0.055, 900] },
};
function make(ac, name) {
    const M = B.get(ac) || (B.set(ac, new Map()), B.get(ac)); if (M.has(name)) return M.get(name); const W = WHAT[name], R = ac.sampleRate, n = Math.ceil(W.secs * R), b = ac.createBuffer(1, n, R), d = b.getChannelData(0); let low = 0, top = 0;
    for (let i = 0; i < n; i++) { const t = i / R; let s = 0; for (const [f, a, q] of W.modes) s += a * Math.exp(-t / q) * Math.sin(2 * Math.PI * f * t); const w = Math.random() * 2 - 1; if (W.snap) s += W.snap * w * Math.exp(-t / 0.0011); if (W.breath) { low += (w - low) * Math.min(1, W.breath[1] * 6.28 / R); s += 2.6 * low * Math.sin(Math.PI * Math.min(1, t / W.breath[0])) * Math.exp(-t / W.breath[0]) + 1.3 * low * (t > 0.1 ? Math.exp(-(t - 0.1) / 0.03) : 0); } d[i] = s * Math.min(1, t / 0.0004) * Math.min(1, (W.secs - t) / 0.01); top = Math.max(top, Math.abs(d[i])); }
    for (let i = 0; i < n; i++) d[i] /= top; M.set(name, b); return b;
}
export function clicks() {
    let bus = null, ac = null, L = new Set(); const play = (name, { vol = 0.5, rate = 1, pan = 0, late = 0 }) => { const s = io.get(); if (!s) return; if (ac !== s.ac) { ac = s.ac; bus = ac.createGain(); bus.gain.value = 1; bus.connect(s.out); } const q = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); q.buffer = make(ac, name); q.playbackRate.value = rate; g.gain.value = vol; p.pan.value = Math.max(-1, Math.min(1, pan)); q.connect(g).connect(p).connect(bus); q.start(ac.currentTime + Math.max(0, late)); L.add(q); q.onended = () => { L.delete(q); p.disconnect(); }; if (io.log) io.log.push([ac.currentTime + late, "way-" + name, vol, late, rate, pan]); };
    return {
        play,
        /** each a little higher and a little louder than the one before; the last one deep. near(m): 0 far … 1 right here */
        train(M, late = 0, pan = () => 0, near = () => 1) { const n = M.moves.length; M.moves.forEach((m, k) => { const u = n > 1 ? k / (n - 1) : 1, a = near(m), t = late + m.t1; if (m.last) { play("tock", { vol: 0.95, pan: pan(m) * 0.6, late: t }); play("click", { vol: 0.30, rate: 0.8, pan: pan(m) * 0.6, late: t }); } else play("click", { vol: (0.20 + 0.34 * u) * (0.45 + 0.55 * a), rate: 2 ** ((-3 + 8 * u) / 12) * (1 + 0.012 * Math.sin(k * 12.9)), pan: pan(m), late: t }); }); },
        cough(pan = 0, vol = 0.55) { play("cough", { vol, pan, rate: 0.95 + Math.random() * 0.12 }); },
        stop() { for (const q of L) try { q.stop(); } catch (e) { /* over */ } L.clear(); if (bus) bus.disconnect(); bus = null; ac = null; },
    };
}
