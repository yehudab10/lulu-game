// features/coneypark/rules.js — the two games, pure (tests in Node / the page): the same throw → the same result, no chance.
import { RINGS, SKEE } from "./data.js";
/** THE HERRING DASH: a ball up the lane. aim −1..1, p 0..1 → { pts 0–3, x (across), u (how far up, 0..1) }. The far hole is
 *  small and just short of the back wall: too hard bounces off it and dribbles into the near one. */
export function roll(aim, p) {
    const x = aim * 0.62, u = Math.min(1, p * 1.02), a = Math.abs(x);
    if (u > 0.9) return { pts: a < 0.2 ? 1 : 0, x, u: 1, wall: true };
    if (u > 0.76) return { pts: a < 0.13 ? 3 : a < 0.24 ? 1 : 0, x, u };
    if (u > 0.55) return { pts: a < 0.2 ? 2 : a < 0.3 ? 1 : 0, x, u };
    if (u > 0.36) return { pts: a < 0.26 ? 1 : 0, x, u };
    return { pts: 0, x, u, back: true };
}
/** The race's clock: one every lobby + race + rest seconds, the same for everybody at the counter. */
export const ROUND = SKEE.lobby + SKEE.race + SKEE.rest;
export function round(now) { const n = Math.floor(now / ROUND), t = now - n * ROUND; return { n, phase: t < SKEE.lobby ? "lobby" : t < SKEE.lobby + SKEE.race ? "race" : "rest", t: t < SKEE.lobby ? SKEE.lobby - t : t - SKEE.lobby, left: t < SKEE.lobby + SKEE.race ? SKEE.lobby + SKEE.race - t : 0 }; }
const h01 = (a, b) => { let h = Math.imul(a ^ 0x2545F491, 0x9E3779B1) ^ Math.imul(b + 0x6C8E9CF5, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0xC2B2AE3D); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
/** A regular's score `t` seconds into race n (seeded: the same on every screen). */
export function rival(n, k, t) { const rate = SKEE.rivals[k].rate * (0.8 + 0.4 * h01(n, k)); return Math.max(0, Math.min(SKEE.goal, Math.floor(Math.max(0, t - 1.5) * rate + 0.6 * Math.sin(t * 0.9 + k * 2)))); }

/** BAGEL TOSS: the breeze for bagel i of game g (−0.22..0.22 of an aim; the ribbon shows it), the gold bottle, the throw. */
export const wind = (g, i) => (h01(g, i + 50) - 0.5) * 0.44;
export const goldAt = (g, i) => Math.floor(h01(g, i + 90) * RINGS.cols * RINGS.rows);
export const ROWS_P = [0.3, 0.47, 0.64, 0.81];
export function toss(aim, p, w = 0, gold = -1) {
    const col = (Math.max(-1, Math.min(1, aim)) + w) * (RINGS.cols - 1) / 2 / 0.9 + (RINGS.cols - 1) / 2, row = (p - ROWS_P[0]) / (ROWS_P[1] - ROWS_P[0]);
    const c = Math.round(col), r = Math.round(row), ok = c >= 0 && c < RINGS.cols && r >= 0 && r < RINGS.rows && Math.abs(col - c) < 0.27 && Math.abs(row - r) < 0.3;
    return { col, row, hit: ok ? r * RINGS.cols + c : -1, pts: !ok ? 0 : r * RINGS.cols + c === gold ? RINGS.gold : RINGS.pts[r] };
}
