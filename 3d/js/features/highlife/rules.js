// features/highlife/rules.js — 💸 the high life's maths, PURE (no DOM, no ctx): Node runs it in highliferules.js.
// Every money path is a GAMBLE drawn when she hands the coins over (u1, u2 in [0, 1) — stored, a reload never re-rolls).
import { FUND, WORD, CASE, UPKEEP, ABOARD } from "./data.js";

const clamp01 = x => Math.max(0, Math.min(0.95, x));
/** Heat after `days` played days of fading (−1 every `fade`), never below 0. */
export const cool = (heat, days, fade) => Math.max(0, (Number(heat) || 0) - Math.floor(Math.max(0, days) / fade));

/** A small stable hash → [0, 1) (seeds who's aboard a flight). */
export function h01(s) {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
/** Who asked for a lift on this flight: "" | "fund" | "council" | "family". */
export function aboard(seed) {
    if (h01(seed + ":any") >= ABOARD.chance) return "";
    let u = h01(seed + ":who"), tot = ABOARD.who.reduce((n, w) => n + w[1], 0);
    for (const [id, w] of ABOARD.who) { u -= w / tot; if (u < 0) return id; }
    return ABOARD.who[ABOARD.who.length - 1][0];
}

// ── 💼 the fund ──
/** p(the Commission reads the side pocket) at this heat. */
export const sideP = heat => clamp01(FUND.side.p0 + FUND.side.dp * Math.max(0, heat || 0));
/** A stake's fate (drawn NOW): { r, back, caught, fine }. stake ≥ 0 (the fee is already off: `stake` is what's IN).
 *  u1 picks the kind of quarter, u2 where in it, u3 the Commission (side only). */
export function fundFate(stake, u1, u2, side = false, heat = 0, u3 = 1) {
    stake = Math.max(0, Math.round(stake) || 0);
    let r;
    if (u1 < FUND.fold.p) r = FUND.fold.r;
    else if (u1 < FUND.fold.p + FUND.bad.p) r = FUND.bad.r;
    else r = FUND.mid + (u2 - 0.5) * 2 * FUND.spread + (side ? FUND.side.edge : 0);
    // depth: money past the fund's room earns half of a gain (a loss hits it in full)
    const inRoom = Math.min(stake, FUND.room), past = stake - inRoom;
    let gain = inRoom * r + past * (r > 0 ? r / 2 : r);
    if (side && u3 < sideP(heat)) {
        const fine = Math.round(stake * FUND.side.fine);
        return { r, back: Math.max(0, Math.round(stake + Math.min(0, gain))), caught: true, fine };
    }
    return { r, back: Math.max(0, Math.round(stake + gain)), caught: false, fine: 0 };
}
/** What she pays to put `n` in (the fee comes off what goes IN). → { inFund, fee } */
export function fundIn(n) { const fee = Math.round(n * FUND.fee); return { inFund: n - fee, fee }; }

// ── 🏛️ the quiet word ──
export const wordP = heat => clamp01(WORD.p0 + WORD.dp * Math.max(0, heat || 0));
/** → { found, pay, fine } (the envelope is already gone) */
export function wordFate(u, heat = 0) {
    return u < wordP(heat) ? { found: true, pay: 0, fine: WORD.fine } : { found: false, pay: WORD.pay, fine: 0 };
}

// ── 🧳 the case ──
export const caseP = heat => clamp01(CASE.p0 + CASE.dp * Math.max(0, heat || 0));
export function caseFate(u, heat = 0) {
    return u < caseP(heat) ? { found: true, pay: 0, fine: CASE.fine } : { found: false, pay: CASE.pay, fine: 0 };
}

// ── 🧾 the bills ──
/** A week's statement: { sum, lines: [[label, n]] } from what she keeps. k: { jet: bool, legs: n } */
export function statement(k = {}) {
    const lines = [];
    if (k.jet) lines.push(["The crew", UPKEEP.crew]);
    if (k.legs > 0) lines.push([`Fuel · ${k.legs} leg${k.legs === 1 ? "" : "s"}`, k.legs * UPKEEP.fuel]);
    for (const x of k.extra || []) if (x && x[1] > 0) lines.push(x);
    return { sum: lines.reduce((n, l) => n + l[1], 0), lines };
}
/** After a statement: covered → behind 0; not → behind+1 and what people do. → { behind, walk, repo } */
export function behindAfter(behind, covered) {
    const b = covered ? 0 : (behind | 0) + 1;
    return { behind: b, walk: b >= UPKEEP.crewWalks, repo: b >= UPKEEP.repo };
}
