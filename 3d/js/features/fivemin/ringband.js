// features/fivemin/ringband.js — A PLAIN BEAT TO DANCE TO, until the real band is there (band.js, by whoever makes the sounds): the same calls, a drum and the tune out of a few tones. One beat is 0.45 s.
import { tone, noise } from "../interiors/fx.js";
import { A, B, notes, hz, BEAT } from "./tune.js";
export { BEAT };
const SONG = [A, A, B, B].flatMap((L, i) => notes(L).map(([t, m, l]) => [t + i * 32, m, l])), LEN = 128;
export function plain() {
    let t = -0.2, n = 0, on = false, done = 1e9, hush = [0, 0], men = 0, last = -1;
    return {
        start(at = -0.2) { t = at; on = true; last = -1; }, hands(k) { n = k; }, beat: () => t / BEAT, next: k => { const b = t / BEAT; return (Math.ceil((b + 1e-4) / k) * k - b) * BEAT; }, at() { }, away() { }, men(k) { men = k; }, verse: true,
        lift() { const b = t / BEAT, a = Math.ceil(b / 4) * 4; hush = [a, a + 4]; return { in: (a + 4 - b) * BEAT }; }, finish() { const b = Math.ceil(t / BEAT / 16) * 16; done = b; return { in: b * BEAT - t, last: b * BEAT - t }; }, stop() { on = false; },
        update(dt) {
            t += dt; if (!on) return; const h = Math.floor(t / BEAT * 2); if (h === last || h < 0) return; last = h; const b = h / 2; if (b >= done) { if (b < done + 0.5) for (const m of [50, 57, 62, 66]) tone(hz(m), 1.6, "triangle", 0.08); on = false; return; } const w = b % LEN, quiet = b >= hush[0] && b < hush[1];
            if (h % 2 === 0) noise(0.05, 0.05 + Math.min(0.05, n * 0.0003), 2400); if (quiet) return; if (h % 2 === 0) tone(h % 8 === 0 ? 72 : 98, 0.16, "sine", n >= 50 ? 0.30 : 0.12, 44); else if (n >= 5) tone(hz(50 + (h % 4 === 1 ? 7 : 4)), 0.09, "triangle", 0.035);
            for (const [q, m, l] of SONG) if (q >= w && q < w + 0.5) { const s = Math.min(0.5, l * BEAT * 0.9), v = 0.035; tone(hz(m), s, "triangle", v, 0, (q - w) * BEAT); if (n >= 100) tone(hz(m - 12), s, "sawtooth", v * 0.6, 0, (q - w) * BEAT); if (n >= 200) tone(hz(m + 12), s, "triangle", v * 0.5, 0, (q - w) * BEAT); if (men > 0.05) tone(hz(m - 24), s, "sawtooth", v * men, 0, (q - w) * BEAT); }
        },
    };
}
