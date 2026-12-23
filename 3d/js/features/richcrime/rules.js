// features/richcrime/rules.js — 🐐 the maths, PURE (no DOM, no ctx): Node runs it in scripts/tests3d/richcrimerules.js.
import { VEST, LOLA } from "./data.js";

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** A small stable hash → [0, 1). */
export function h01(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; }

/** The hours a fine of `fine` coins is worth, with `priors` convictions on file. */
export const hoursFor = (fine, priors = 0) => clamp(Math.round(VEST.hours[0] + Math.max(0, fine) * VEST.perCoin + Math.min(4, Math.max(0, priors - 1)) * VEST.prior), VEST.hours[0], VEST.hours[1]);
/** What buying herself out costs now: the part of the fine she hasn't worked off. */
export const buyOut = (fine, hours, done) => Math.max(1, Math.ceil(fine * (1 - clamp(done / Math.max(1, hours), 0, 1))));
/** What a played day does to a service nobody turned up for: "" | "late" | "skipped" (`idle` = played days since she last did an hour). */
export const lateness = idle => (idle >= VEST.skipped ? "skipped" : idle >= VEST.late ? "late" : "");

/** Lola's price for `hours`, the `n`th time (0 = the first). */
export const lolaPrice = (hours, n = 0) => Math.round((LOLA.price + hours * LOLA.perHour) * Math.pow(LOLA.again, Math.max(0, n)) / 5) * 5;
/** What comes of her: u in [0, 1) → ok | star | signs | photo | truth. The paper is likelier every time. */
export function lolaFate(how, u, n = 0) {
    const F = Object.assign({}, LOLA.fates[how] || LOLA.fates.me); F.photo = Math.min(0.75, (F.photo || 0) + LOLA.photoGrow * Math.max(0, n));
    const all = Object.values(F).reduce((a, b) => a + b, 0); let v = u * all;
    for (const k of Object.keys(F)) { v -= F[k]; if (v < 0) return k; }
    return "ok";
}
/** Does what she says work, when there are two of them? */
export const bluffP = (what, n = 0) => Math.max(LOLA.bluff.min, (LOLA.bluff[what] || 0) - LOLA.bluff.less * Math.max(0, n));
export const tabOf = u => Math.round((LOLA.tab[0] + u * (LOLA.tab[1] - LOLA.tab[0])) / 5) * 5;
/** What a fine of n coins costs by each road, on average (for the sim): the fine · the vest (nothing but her time) · Lola. */
export function costs(fine, how = "quiet", n = 0, courtFine = 60) {
    const h = hoursFor(fine), N = 4000; let sum = 0;
    for (let i = 0; i < N; i++) { const f = lolaFate(how, (i + 0.5) / N, n); sum += f === "signs" ? tabOf((i * 7 % N) / N) : f === "photo" || f === "truth" ? courtFine : 0; }
    return { fine, vest: 0, lola: lolaPrice(h, n) + sum / N };
}
