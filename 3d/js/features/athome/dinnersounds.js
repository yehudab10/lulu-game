// features/athome/dinnersounds.js — WHAT ONE HEARS AT 3.6 (dinner.js): she does something, and one hears it go away from her through the room, softer and softer, for as long as it takes.
import { tone, noise } from "./sound.js";
/** one of them, i-th of n on the way to the far wall: v how loud, w when */
const ONE = {
    cloth: (v, w, i) => noise(0.07, 0.10 * v, 1500 + 300 * (i % 3), w), clink: (v, w, i) => tone(1900 + 170 * (i * 5 % 7), 0.09, "triangle", 0.055 * v, 0, w), wood: (v, w, i) => { noise(0.05, 0.13 * v, 420, w); tone(120 + 9 * (i % 5), 0.08, "sine", 0.10 * v, 80, w); }, puff: (v, w, i) => tone(300 + 40 * (i % 5), 0.07, "sine", 0.06 * v, 520, w),
    talk: (v, w, i) => { for (let k = 0; k < 4; k++) tone(170 + (i * 53) % 170, 0.09, "triangle", 0.035 * v, 160 + (k * 47) % 120, w + k * 0.12); }, choo: (v, w, i) => { noise(0.13, 0.16 * v, 1700 - 90 * (i % 4), w); tone(420 + 60 * (i % 4), 0.12, "sawtooth", 0.02 * v, 180, w); }, sigh: (v, w, i) => { noise(0.7, 0.025 * v, 700, w); tone(330 + 25 * (i % 5), 0.8, "sine", 0.030 * v, 180, w); }, tap: (v, w, i) => { noise(0.02, 0.10 * v, 2200, w); tone(820 + 50 * (i % 6), 0.05, "square", 0.018 * v, 0, w); }, pluck: (v, w, i) => tone([392, 440, 523, 587][i % 4], 0.35, "sawtooth", 0.014 * v, 0, w),
};
const WHAT = { comb: "cloth", baton: "clink", phone: "talk", toss: "puff", ding: "clink", listens: "talk", hat: "puff", lift: "cloth", dance: "tap", clink: "clink", violin: "pluck", egg: "puff", calls: "talk", cobbler: "tap", noseR: "cloth", noseL: "cloth", sneeze: "choo", yawn: "sigh", dessert: "clink" };
let off = 0;
export function does(l, was, how, cross) {
    let k = WHAT[l.does], late = 0; if (l.at !== was.at) k = "wood"; else if (l.nap !== was.nap && l.nap) k = "cloth"; else if (l.ear !== was.ear || l.nose !== was.nose) k = "clink"; else if (l.does === was.does) k = "cloth"; if (l.does === "stare" || !k) return; if (l.does === "sneeze") late = 0.72; const f = ONE[k], n = 15; f(1.2, late, 0); if (how === "up") return; if (how === "first") { f(0.8, 0.95, 1); f(0.8, 1.75, 2); for (let i = 0; i < 16; i++) f(0.6 - 0.02 * i, 2.5 + i * 0.19, i + 3); [98, 147].forEach((q, i) => tone(q, 0.5, "sawtooth", 0.05, 0, 6.3 + i * 0.22)); return; } for (let i = 1; i <= n; i++) f(0.85 * (1 - i / n * 0.72), late + i / n * cross + 0.05 * (i * 7 % 3), i);
}
// the band: a waltz everybody knows (1866), one note a beat, so whoever beats plays it
const C = 262, S = { b: -1, c: 0, d: 2, e: 4, f: 5, g: 7, a: 9 }, TUNE = "c c e g g - G G - E E - c c e g g - G G - F F - b b d a a - A A - F F - b b d a a - A A - E E - c c e g C - X X - G G - c c e g C - X X - A A - d d f a a - - f# e C - - e e d a g - c - c c - -".split(" "), hz = q => { if (q === "-") return 0; const l = q[0], u = l === "X" ? 24 : l === l.toUpperCase() ? 12 : 0, n = l === "X" ? 0 : S[l.toLowerCase()]; return C * 2 ** ((n + u + (q[1] === "#" ? 1 : 0)) / 12); };
export function beat(n) { const i = (n - 1) % TUNE.length, f = hz(TUNE[i]); if (f) { tone(f, 0.34, "triangle", 0.13); tone(f * 2, 0.22, "sine", 0.03); } if (i % 3 === 1) tone([131, 98, 147, 110][Math.floor(i / 6) % 4] / 2 * 2, 0.26, "sawtooth", 0.045); else for (const q of [330, 392]) tone(q, 0.09, "square", 0.012); }
export function gust(cross) { for (let i = 0; i < 9; i++) noise(0.35, 0.02 + 0.02 * i, 500 + 60 * i, i / 9 * cross); }
export const falls = () => { noise(0.04, 0.08, 900); tone(500, 0.3, "sine", 0.05, 160, 0.05); noise(0.07, 0.16, 500, 0.45); tone(150, 0.10, "sine", 0.14, 70, 0.45); }, bump = () => { tone(110, 0.12, "sine", 0.22, 60); noise(0.03, 0.06, 1800, 0.05); }, gives = () => { [392, 494, 587].forEach((f, i) => tone(f, 0.5, "triangle", 0.05, 0, 1.2 + i * 0.12)); }, bye = () => { for (let i = 0; i < 26; i++) ONE.wood(0.4, i * 0.09, i); };
export const hush = on => { off = on ? 1 : 0; }, silence = () => { };
let next = 0;
/** the room: two hundred spoons, far voices; and when they're gone, a clock */
export function tick(t, dt, quiet, C_) { if (quiet > 0.6 || C_.phase === "stare") { const k = Math.floor(t); if (k !== next) { next = k; tone(k % 2 ? 1250 : 1050, 0.03, "square", 0.05, 700); noise(0.012, 0.10, 3200); } return; } if (Math.random() < dt * 7) tone(2100 + Math.random() * 900, 0.05, "triangle", 0.008); if (Math.random() < dt * 5) { const f = 130 + Math.random() * 160; tone(f, 0.12, "triangle", 0.010, f * 0.9); } }
void off;
