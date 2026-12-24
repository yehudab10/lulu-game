// features/bigjobs/music.js — 🎹 the piano's own tune: whoever moves it, it plays the next note. A slow waltz made for this game, 48 notes; how
// much the road took out of it (tune 1 … 0) is how far from the note it lands.
import { tone } from "../interiors/fx.js";

//            la, la-la  …  in steps from D4; null: a breath
export const TUNE = [0, 7, 7, 3, 7, 7, 2, 5, 9, 7, 3, null, 0, 7, 7, 3, 10, 9, 7, 5, 2, 3, null, null, 12, 10, 9, 10, 7, 3, 9, 7, 5, 7, 2, null, 8, 7, 5, 3, 2, 0, -1, 2, 7, 0, null, null];
const BASS = [-12, -5, -10, -12];
const f = n => 293.66 * Math.pow(2, n / 12);
/** Note i of it. tune: 1 = as Grandma left it. vol ~0.1. slow: seconds it rings. */
export function note(i, tune = 1, vol = 0.1, ring = 0.7, up = 0) {
    const k = ((i % TUNE.length) + TUNE.length) % TUNE.length, n = TUNE[k]; if (n == null) return;
    const off = (1 - tune) * (Math.sin(k * 12.9898) * 1.9) + up, hz = f(n + off);
    tone(hz, ring, "triangle", vol); tone(hz * 2, ring * 0.5, "sine", vol * 0.28); if (tune < 0.85) tone(hz * (1.012 + (1 - tune) * 0.03), ring * 0.8, "triangle", vol * 0.5);
    if (k % 3 === 0) tone(f(BASS[(k / 12) | 0] + off * 0.6), ring * 1.3, "sine", vol * 0.9);
}
/** The long road: twice through, then it rests a while, then the same in another key. Beat i → { i: the note, up: the key } | null: resting. */
export const REST = 26, KEYS = [0, -4, 3, -7, 1];
export function verse(i) { const L = TUNE.length * 2 + REST, k = i % L; return k >= TUNE.length * 2 ? null : { i: k, up: KEYS[((i / L) | 0) % KEYS.length] }; }
/** Everything at once: it hit something. */
export function crash(tune = 1, vol = 0.09) { for (const n of [-12, -11, 1, 4, 6, 11]) tone(f(n + (1 - tune)), 0.9 + Math.random() * 0.5, "triangle", vol * 0.6, 0, Math.random() * 0.06); tone(58, 0.35, "sine", vol * 2.2, 40); }
/** The whole of it, in time. → seconds it takes */
export function play(tune = 1, n = 24, beat = 0.34, vol = 0.1) { for (let i = 0; i < n; i++) setTimeout(() => note(i, tune, vol, 0.8), i * beat * 1000); return n * beat; }
