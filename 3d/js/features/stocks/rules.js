// features/stocks/rules.js — 📈 the market's maths, PURE (Node test scripts/tests3d/stocksrules.js imports it).
//   THE TAPE: a random walk on the real clock (one step every TAPE.TICK), seeded by (ticker, step), built by the Brownian
//   midpoint construction (Lévy) so any instant costs ~LEVELS hashes: no Math.random, nothing stored, the same tape for
//   everyone. A random walk is a fair game; the −½σ² term makes the PRICE fair too (no drift to ride).
//   HER WORLD: event jumps (move()) on top — permanent for a drop, a declared fade only for a rise — squashed into ±CAP.total.
import { LIST, TAPE, FEES, CAP, HOURS } from "./data.js";

export function h01(s) {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
    return ((h >>> 0) + 0.5) / 4294967296;
}
/** A standard normal from a key (Box–Muller on two hashes). */
export function gauss(key) { return Math.sqrt(-2 * Math.log(h01(key + "|a"))) * Math.cos(2 * Math.PI * h01(key + "|b")); }

const N = 2 ** TAPE.LEVELS;
/** The unit-variance walk W(n) of a seed at step n (0 … N): W(0) = 0, Var W(n) = n. */
export function walk(seed, n) {
    n = Math.max(0, Math.min(N, Math.floor(n)));
    let a = 0, b = N, wa = 0, wb = Math.sqrt(N) * gauss(seed + ":end");
    while (b - a > 1) {
        if (n === a) return wa;
        if (n === b) return wb;
        const m = (a + b) / 2, wm = (wa + wb) / 2 + Math.sqrt((b - a) / 4) * gauss(seed + ":" + m);
        if (n < m) { b = m; wb = wm; } else { a = m; wa = wm; }
    }
    return n === a ? wa : wb;
}
export const stepOf = T => Math.max(0, Math.min(N, Math.floor((T - TAPE.EPOCH) / TAPE.TICK)));
export const rowOf = t => LIST.find(r => r.t === t) || null;
const sig = v => v / Math.sqrt(TAPE.perYear);

/** The shared part of a ticker's log price at step n (the market + its own walk − the ½σ² fairness term). */
export function tapeLog(row, n) {
    const sm = sig(TAPE.mvol) * row.beta, si = sig(row.vol);
    return sm * walk("mkt", n) + si * walk("own:" + row.t, n) - 0.5 * (sm * sm + si * si) * n;
}
/** Shows (a keynote's bow) that have happened by T since the tape's start. */
export const showsBy = (key, T) => Math.max(0, Math.floor((T - TAPE.EPOCH - key.at) / key.every) + 1);
/** A listing's keynote jumps by T: a walk by show number (fair: −½σ² a show). */
export function keyLog(row, T) { if (!row.key) return 0; const m = showsBy(row.key, T), s = row.key.sig; return s * walk("key:" + row.t, m) - 0.5 * s * s * m; }
/** Her world's part at T from her event list [{ at, pct, fade }] (pct = a fraction; a fade in days, rises only). */
export function eventLog(evs, T) {
    let x = 0;
    for (const e of evs || []) {
        if (!(e.at <= T)) continue;
        let j = Math.log(1 + e.pct);
        if (e.fade > 0 && e.pct > 0) j *= Math.max(0, 1 - (T - e.at) / (e.fade * 86400000));
        x += j;
    }
    return CAP.total * Math.tanh(x / CAP.total);
}
const r2 = x => Math.round(x * 100) / 100;
/** THE PRICE (coins, 2 decimals) of a row at T with her events. */
export function priceAt(row, T, evs) { return Math.max(0.05, r2(row.p0 * Math.exp(tapeLog(row, stepOf(T)) + keyLog(row, T) + eventLog(evs, T)))); }
/** The shared market's own index at T (no events: the same number for everyone). */
export function indexAt(T, base = 1000) { const sm = sig(TAPE.mvol), n = stepOf(T); return r2(base * Math.exp(sm * walk("mkt", n) - 0.5 * sm * sm * n)); }

/** What a trade costs: bid / ask around the price, the commission. */
export const askOf = p => r2(p * (1 + FEES.spread));
export const bidOf = p => r2(p * (1 - FEES.spread));
export const feeOf = value => Math.max(FEES.min, Math.ceil(value * FEES.rate));
/** Coins out for a buy of n at price p (rounded for the house), coins in for a sell. */
export function buyCost(p, n) { const v = n * askOf(p), fee = feeOf(v); return { value: v, fee, paid: Math.ceil(v) + fee }; }
export function sellGot(p, n) { const v = n * bidOf(p), fee = feeOf(v); return { value: v, fee, paid: Math.max(0, Math.floor(v) - fee) }; }

/** Clamp a move: one jump ≤ CAP.move, the ticker's day ≤ CAP.day (dayUsed = |jumps| already today), her own deed ≤ CAP.self. */
export function clampMove(pct, dayUsed = 0, self = false) {
    let p = Math.max(-CAP.move, Math.min(CAP.move, +pct || 0));
    if (self && p > 0) p = Math.min(p, CAP.self);
    const room = Math.max(0, CAP.day - dayUsed);
    return Math.sign(p) * Math.min(Math.abs(p), room);
}

/** "0-5 9-17" → is a Date inside the hours (weekday + the hour; Shabbos / Yom Tov is `holy`)? → { open, why } */
export function hoursAt(date, holy = null) {
    if (holy) return { open: false, why: holy };
    const wd = date.getDay(), h = date.getHours() + date.getMinutes() / 60;
    const m = HOURS.match(/^(\d)-(\d) ([\d.]+)-([\d.]+)$/), d0 = +m[1], d1 = +m[2], a = +m[3], b = +m[4];
    if (wd < d0 || wd > d1) return { open: false, why: wd === 6 ? "shabbos" : "sunday" };
    if (h < a || h >= b) return { open: false, why: "night" };
    return { open: true, why: "open" };
}
