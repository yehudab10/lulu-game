// features/athome/towsound.js — WHAT THE COLUMN SOUNDS LIKE: every surface its own, a note for every roof, the hooks. First sounds, made here; recordings come later.
import { tone, noise } from "../interiors/fx.js";
const hz = (n, base = 196) => base * 2 ** (n / 12);
/** the tune of nothing in particular; what each thing under her feet says when she comes down on it: [Hz, how long, how loud, the click's Hz] */
const TUNE = [0, 4, 7, 9, 7, 4, 2, 5, 9, 11, 9, 5, 4, 7, 12, 11, 9, 7, 5, 2], SAYS = { tail: [236, 0.10, 0.20, 1500], glass: [620, 0.06, 0.09, 3600], roof: [172, 0.16, 0.26, 1000], hood: [204, 0.13, 0.22, 1300], cab: [92, 0.24, 0.34, 480], bonnet: [118, 0.18, 0.26, 700], seat: [84, 0.12, 0.22, 260], road: [70, 0.10, 0.2, 380] }, SIZE = { sedan: 1.12, wagon: 1, suv: 0.82, minivan: 0.72 };
export const SND = {
    under(p, T, a = 1, when = 0) { const q = SAYS[p] || SAYS.roof, k = T && T.U && T.kind === "car" ? SIZE[T.U.id] * (T.U.what === "hers" ? 1.5 : 1) : 1; tone(q[0] * k, q[1], "sine", q[2] * a, q[0] * k * 0.55, when); tone(q[0] * k * 2.7, q[1] * 0.5, "triangle", q[2] * a * 0.3, 0, when); noise(0.035, q[2] * a * 0.5, q[3], when); },
    step(p, T) { const q = SAYS[p] || SAYS.roof, k = T && T.U && T.kind === "car" ? SIZE[T.U.id] : 1; tone(q[0] * k * 1.1, 0.045, "triangle", 0.055, q[0] * k * 0.8); noise(0.025, 0.035, q[3] * 1.3); },
    note(n, own, streak) { tone(hz(TUNE[n % 20]), 0.42, "triangle", own ? 0.16 : 0.045); if (own) tone(hz(TUNE[n % 20], 392), 0.28, "sine", 0.05); if (streak >= 3) tone(hz(TUNE[(n + 2) % 20], 98), 0.30, "triangle", 0.09, 0, 0.0); if (streak >= 6) { tone(hz(TUNE[n % 20], 784), 0.10, "square", 0.022, 0, 0.30); tone(hz(TUNE[(n + 1) % 20], 784), 0.10, "square", 0.018, 0, 0.44); } },
    jump: () => { tone(300, 0.12, "triangle", 0.07, 640); noise(0.07, 0.045, 1600); }, hop: () => noise(0.05, 0.03, 1200), side: () => { tone(360, 0.14, "triangle", 0.06, 540); noise(0.12, 0.06, 1100); },
    soft: () => { tone(150, 0.26, "sine", 0.26, 60); noise(0.18, 0.16, 240); noise(0.10, 0.05, 900, 0.10); }, up: () => { tone(120, 0.30, "sine", 0.2, 460); tone(240, 0.18, "triangle", 0.05, 800, 0.04); }, boing: () => { tone(130, 0.50, "sine", 0.30, 520); tone(196, 0.36, "triangle", 0.10, 780, 0.03); noise(0.10, 0.07, 500); },
    leaves: () => { noise(0.22, 0.11, 3000); noise(0.12, 0.06, 1900, 0.08); }, flap: () => { noise(0.07, 0.10, 520); }, there: () => [0, 4, 7, 12].forEach((n, i) => tone(hz(n), 0.8 - i * 0.05, "triangle", 0.13, 0, i * 0.11)),
};
/** Forty hooks, at one moment */
export function clack() { tone(74, 0.5, "sine", 0.4, 40); tone(410, 0.09, "square", 0.05, 180); noise(0.06, 0.4, 2100); noise(0.3, 0.16, 420, 0.02); tone(1180, 0.35, "sine", 0.03, 1100, 0.01); }
