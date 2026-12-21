// 🔔 going public — the PURE rules (roadmap 77 A, ci/ipo; plan 3d/docs/next/ci-ipo.md). Used by the relay
// (server/stocks.mjs) AND the game AND the year-long sim (scripts/tests3d/iporules.js), so they cannot drift.
// No Math.random, no clock: everything is a function of its arguments (the Commission's look is seeded by ticker + day).
import { IPO, DAY, WEEK } from "./data.js";
import * as SR from "../stocks/rules.js";

const r2 = x => Math.round(x * 100) / 100;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** The auditor's clean margin over a window: Σ margin − related-party sales − any one buyer above 20 %.
 *  days: [{ m, rp }] · custs: [{ pid, m }] (summed per buyer over the same window). */
export function cleanMargin(days, custs = []) {
    let m = 0, rp = 0;
    for (const d of days) { m += Number(d.m) || 0; rp += Number(d.rp) || 0; }
    const base = Math.max(0, m - rp);
    let over = 0;
    for (const c of custs) over += Math.max(0, (Number(c.m) || 0) - IPO.oneBuyer * base);
    return { raw: Math.round(m), rp: Math.round(rp), conc: Math.round(over), M: Math.max(0, Math.round(base - over)) };
}
/** The multiple of a month's clean margin a shop of this age is worth. */
export const multOf = ageDays => r2(IPO.multBase + Math.min(IPO.multMax, Math.max(0, ageDays) / IPO.multAge));
/** The roadshow: three pitches ("modest" | "honest" | "hype") + a rumour → demand d (the relay computes it, never the client). */
export function demand(pitches, rumour = false) {
    const ps = (Array.isArray(pitches) ? pitches : []).slice(0, 3).map(p => IPO.pitch[p] != null ? IPO.pitch[p] : IPO.pitch.honest);
    while (ps.length < 3) ps.push(IPO.pitch.honest);
    return r2(ps.reduce((a, b) => a + b, 0) / 3 + (rumour ? IPO.rumourD : 0));
}
/** The offering. M = the clean margin, age in days, f = what she sells, cook = 0 | 1 | 2.
 *  → { V, p, d, gross, uw, fund, esc, mult, Mrep } — esc = what goes into the escrow for her (released weekly). */
export function offering({ M, age, f, pitches, cook = 0, rumour = false }) {
    const mult = multOf(age), d = demand(pitches, rumour), Mrep = Math.round(M * (IPO.cook[cook] || 1));
    const V = mult * Mrep, p = r2(V / IPO.shares * d);
    const gross = Math.floor(f * IPO.shares * p), uw = Math.ceil(gross * IPO.uw), fund = Math.ceil(gross * IPO.fund);
    return { V: Math.round(V), p, d, mult, Mrep, gross, uw, fund, esc: Math.max(0, gross - uw - fund) };
}
/** Money the funds owe her (the offering's escrow, or her stake sold after the lock-up): a quarter at once, the rest a STREAM
 *  over W = 26 × d × cook weeks. → { now, stream: { left, per, M0 } } */
export function escrow(amount, mult, d, cookF, M0) {
    const now = Math.floor(amount * IPO.bell), rest = amount - now, W = Math.max(1, Math.round(IPO.streamWeeks * d * (cookF || 1)));
    return { now, W, stream: { left: rest, per: rest / W, M0: Math.max(1, M0) } };
}
/** One week of a stream: what is paid (scaled by the shop's real margin now ÷ at listing, never above 1) and what is left
 *  (the full week's part is gone either way — the funds hold back what the shop didn't earn). */
export function streamWeek(s, Mreal) {
    if (!s || s.left <= 0) return { pay: 0, left: 0 };
    const part = Math.min(s.left, s.per), pay = Math.floor(part * Math.max(0, Math.min(1, Mreal / s.M0)));
    return { pay, left: Math.max(0, s.left - part) };
}

/** A results week: the fundamentals F and the pitch premium π after this week's (reported) M against the bar. */
export function results(L, Mrep) {
    const F = r2(L.mult * Mrep / IPO.shares * (L.bx || 1));
    let pi = L.pi;
    if (Mrep >= L.bar) pi = 1 + (pi - 1) * IPO.bar.hit;
    else pi = Math.max(IPO.bar.floor, 1 + (pi - 1) * IPO.bar.miss - IPO.bar.missDrop);
    return { F, pi: r2(pi) };
}

/** The shared fair tape for a player listing (stage 1's walk, its own seed): a ratio, 1 at the listing's moment. */
const tapeRow = t => ({ t: "P:" + t, p0: 1000, beta: 0.8, vol: 0.3 });
export function tapeRatio(t, at, T) { const row = tapeRow(t); return SR.priceAt(row, T, []) / SR.priceAt(row, at, []); }
/** Everyone's order flow, kept on TWO sides (ci/stocks' trap: with one number a whale sells into his own climb): buys
 *  push the ASK (the next buyer pays more), sells push the BID down (the next seller gets less); each fades (half-life
 *  IMPACT.half). → { a, b } coins of pressure at T. */
export function flowAt(L, T) { return { a: SR.pressure({ x: L.fa || 0, at: L.fat || T }, T), b: SR.pressure({ x: L.fb || 0, at: L.fbt || T }, T) }; }
/** What the board shows: the middle of the two sides, squashed into ±flowCap. */
export function flowMult(f, D = IPO.depth) { return clamp(Math.sqrt(SR.impact(f.a || 0, D) / SR.impact(f.b || 0, D)), 1 - IPO.flowCap, 1 + IPO.flowCap); }
/** A listing's depth: half its float's value at the offering (a bigger company has more offers near the price), ≥ IPO.depth. */
export const depthOf = L => Math.max(IPO.depth, Math.round(L.depth || 0));
/** Fading jumps (a pump, a raised dividend): [{ at, pct, days }] → a multiplier at T. */
export function fadeMult(evs, T) {
    let m = 1;
    for (const e of evs || []) { const age = (T - e.at) / DAY; if (age < 0 || age >= e.days) continue; m *= 1 + e.pct * (1 - age / e.days); }
    return m;
}
/** The core price before the order flow: F × π × tape × fading jumps. */
export function core(L, T) { return !L || !(L.F > 0) ? 0.05 : Math.max(0.05, L.F * L.pi * tapeRatio(L.t, L.at, T) * clamp(fadeMult(L.fades, T), IPO.fadeBand[0], IPO.fadeBand[1])); }
/** How much a move still moves people: each repeat of the same move within believeDays counts half the last. */
export function believed(L, kind, T) {
    const c = L.mk && L.mk[kind];        // (a per-kind count + its last time: every repeat inside believeDays of the last one counts — no list to push out)
    if (c) return Math.pow(IPO.believe, T - c.at < IPO.believeDays * DAY ? c.n : 0);
    const n = (L.mv || []).filter(e => e.k === kind && T - e.at < IPO.believeDays * DAY).length; return Math.pow(IPO.believe, n);
}
/** Record one more move of a kind (the count resets only after believeDays with none of that kind). */
export function noteMove(L, kind, T) {
    L.mk = L.mk || {};
    const c = L.mk[kind];
    L.mk[kind] = c && T - c.at < IPO.believeDays * DAY ? { n: c.n + 1, at: T } : { n: 1, at: T };
    L.lastMv = T;
}
/** The crooked acts on HER tape — the only things a case can be made of (an honest owner never gets one). */
export const crooked = L => !!(L && (L.cook0 || L.rumour || L.bd || L.pumps || L.hideSeen || L.wash || L.consult));
/** THE PRICE — one for every player: the core × the order flow's middle (rules.js › quote). */
export function quote(L, T) { return Math.max(0.05, r2(core(L, T) * flowMult(flowAt(L, T), depthOf(L)))); }
/** What a holder gets OUT at (a delisting's buy-out, a case's truth): the core, pushed only by the SELL side — never by the
 *  buying that someone did himself (ci/stocks' whale trap). */
export function exitPrice(L, T) { const f = flowAt(L, T); return Math.max(0.05, r2(core(L, T) / SR.impact(f.b || 0, depthOf(L)))); }
/** An order against the float: stage 1's fill (fee + spread + depth) from the core, continuing THAT side's pressure. */
export function fillOrder(L, T, side, n) { const f = flowAt(L, T); return SR.fill("P:" + L.t, core(L, T), side, n, side === "buy" ? f.a : f.b, 0, depthOf(L)); }

/** THE COMMISSION — heat fades 10 % a real day; each day it looks once: p = 1 − e^(−heat/k), seeded by ticker + day. */
export const fadeHeat = (heat, days) => heat * Math.pow(IPO.heat.fade, Math.max(0, days));
export const lookOdds = heat => 1 - Math.exp(-Math.max(0, heat) / IPO.heat.k);
export const looks = (t, day, heat) => SR.h01("fc:" + t + ":" + day) < lookOdds(heat);

/** RESTITUTION — the pool pays each real holder back to what they paid (unrealized + realized losses), FIRST; the Fund
 *  tops up the rest (a real holder is never short); then the fine from what's left; what she still owes is a debt.
 *  holders: [{ pid, n, cost, lost }] · price = the price after the truth (a holder could sell at its bid). */
export function restitution(holders, price, pool, fundBal, gross) {
    const pay = [];
    let need = 0;
    for (const h of holders) {
        const worth = h.n > 0 ? SR.sellGot(price, h.n).paid : 0;     // (what the house's buy-out at the bid, after the fee, pays her)
        const loss = Math.max(0, Math.round((h.cost || 0) - worth)) + Math.max(0, Math.round(h.lost || 0));
        if (loss > 0) { pay.push({ pid: h.pid, coins: loss }); need += loss; }
    }
    const fromPool = Math.min(pool, need), fromFund = need - fromPool;
    const left = pool - fromPool, fine = Math.ceil(gross * IPO.fine), fined = Math.min(left, fine);
    return { pay, need, fromPool, fromFund, fund: fundBal - fromFund, fine, fined, owe: fine - fined, left: left - fined };
}

/** The dividend on one real sale: the payout of the float's share of its margin (her own part + the rest stay in her till). */
export const divCut = (margin, floatShares) => Math.max(0, Math.floor(Math.max(0, margin) * IPO.payout * floatShares / IPO.shares));

export const weekOf = (L, T) => Math.max(0, Math.floor((T - L.at) / WEEK));
export const dayOf = T => Math.floor(T / DAY);
export { DAY, WEEK };
