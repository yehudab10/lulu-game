// features/ilstreet/rules.js — 🧆 the falafel war's arithmetic, PURE (no page, no three.js): an order and how well it was made,
// what a shift pays, what the side business risks, a day at her own stand — and the three players (golden rule 5: careful play
// ahead, careless about even, greedy loses). The game calls these; scripts/money-benchmark.mjs and the rules test call them too.
import { TUBS, SHIFT, SIDE, OWN, LEAD } from "./data.js";
import { thin } from "../earn/data.js";

const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const take = (R, a) => a.splice(Math.floor(R() * a.length), 1)[0];

/** The k-th customer's order: { balls, want: [tub…], no: tub | null } — one thing at first, four by the end of the line. */
export function makeOrder(k, R = Math.random) {
    const left = TUBS.slice(), n = Math.min(4, 1 + Math.floor((k + 1) / 2) + (R() < 0.35 ? 1 : 0)), want = [];
    for (let i = 0; i < n; i++) want.push(take(R, left));
    want.sort((a, b) => TUBS.indexOf(a) - TUBS.indexOf(b));
    return { balls: k > 1 && R() < 0.3 ? 4 : 3, want, no: k > 0 && R() < 0.55 ? take(R, left) : null };
}
/** How right it is, 0 … 1. got = { balls, tops: { tub: spoons } }. The one thing he said NOT to put in is half the pita. */
export function scoreOrder(o, got) {
    const tops = got.tops || {}, hit = o.want.filter(t => tops[t]).length / Math.max(1, o.want.length);
    const extra = Object.keys(tops).filter(t => tops[t] && !o.want.includes(t) && t !== o.no).length;
    return cl(0.3 * Math.min(1, (got.balls || 0) / o.balls) + 0.7 * hit - 0.18 * extra - (o.no && tops[o.no] ? 0.5 : 0), 0, 1);
}
/** Coins for one customer (quick 0 … 1); below SHIFT.back he hands it back and it comes out of her pay. */
export function custPay(s, quick) {
    if (s < SHIFT.back) return -SHIFT.redo;
    return SHIFT.wage + Math.round(SHIFT.tip * (s - SHIFT.back) / (1 - SHIFT.back) * (0.4 + 0.6 * cl(quick, 0, 1)));
}
/** A whole shift: list = [{ s, quick }]; n = how many she worked today before it. Never below 0. */
export function shiftPay(list, n = 0) {
    let c = 0;
    for (const q of list) c += custPay(q.s, q.quick);
    if (list.length >= SHIFT.line && list.every(q => q.s > 0.97)) c += SHIFT.clean;
    return Math.max(0, Math.round(c * thin(n, SHIFT.free)));
}
/** The chance a side errand comes out, at this much heat. */
export const foundChance = heat => cl(SIDE.found[0] + SIDE.found[1] * Math.max(0, heat), 0, 0.9);
/** Found out: what he wants back — all she made on the side since it last blew over (never more than she has). */
export const clawback = (dirty, coins) => Math.max(0, Math.min(Math.round(dirty), coins | 0));

/** How many come to her own stand at this price (n = her shifts today; the good tahini brings one more). */
export function ownCrowd(price, n = 0, recipe = false) {
    return Math.max(1, Math.min(OWN.cap, Math.round((OWN.base + (recipe ? OWN.recipe : 0) - (price - OWN.fair) * OWN.slope) * thin(n, SHIFT.free))));
}
/** A shift at her own stand: { price, stock (portions she bought), list: [{ s, quick }] (who came), paper: "real" | null, seen: the inspector came }. */
export function ownTake({ price, stock, list, fine = 0 }) {
    let c = -stock * OWN.cost - OWN.rent - fine, sold = 0, lost = 0;
    for (const q of list) {
        if (sold + lost >= stock) break;
        if (q.s < SHIFT.back) { lost++; continue; }          // (a pita handed back is a portion gone)
        sold++; c += price + Math.round(OWN.tip * (q.s - SHIFT.back) / (1 - SHIFT.back) * (0.4 + 0.6 * cl(q.quick, 0, 1)) * (price > OWN.fair + 2 ? 0 : 1));
    }
    return { coins: Math.round(c), sold, lost, left: Math.max(0, stock - sold - lost) };
}
/** Who's winning after a shift at `side` (+1 Prosper, −1 Rafi) that went `q` 0 … 1. */
export const moveLead = (lead, side, by) => cl(lead + side * by, -LEAD.max, LEAD.max);

// ── 👤👤👤 the three players ──
function rng(s) { return () => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0; let t = s ^ (s >>> 13); t = Math.imul(t, 3266489917); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }; }
const HAND = {          // (how well the hands do: the balls caught, a topping remembered, a thing thrown in that he didn't ask for, how fast)
    careful: { ball: 0.95, top: 0.96, extra: 0.02, quick: 0.8, shout: 0.8 },
    careless: { ball: 0.7, top: 0.72, extra: 0.16, quick: 0.55, shout: 0.35 },
    greedy: { ball: 0.7, top: 0.72, extra: 0.16, quick: 0.9, shout: 0.5 },
};
function serve(who, k, R) {
    const h = HAND[who], o = makeOrder(k, R), got = { balls: 0, tops: {} };
    for (let i = 0; i < o.balls; i++) if (R() < h.ball) got.balls++;
    for (const t of TUBS) if (o.want.includes(t) ? R() < h.top : R() < h.extra) got.tops[t] = 1;
    return { s: scoreOrder(o, got), quick: h.quick };
}
/** Coins of one honest shift, the n-th of her day, on average. */
export function honestShift(who, n = 0, runs = 3000, seed = 11) {
    const R = rng(seed); let c = 0;
    for (let i = 0; i < runs; i++) c += shiftPay(Array.from({ length: SHIFT.line + (R() < HAND[who].shout ? 1 : 0) + (R() < HAND[who].shout ? 1 : 0) }, (_, k) => serve(who, k, R)), n);
    return c / runs;
}
/** An hour of honest shifts (the h-th of the day). */
export function honestHour(who, h = 0) {
    const per = 60 / SHIFT.mins; let c = 0;
    for (let i = 0; i < Math.round(per); i++) c += honestShift(who, Math.round(h * per) + i, 700, 5 + i);
    return c;
}
/** THE SIDE BUSINESS over a long run: careful = one errand, then honest shifts till nobody looks at her; careless = one after
 *  every shift, both brothers told, whenever; greedy = every night, everything, the signs too. → { perJob: net coins an errand
 *  (what it paid, less what coming out cost: the coins back, the flowers, the minutes), out: how often it came out }. */
export function sideRun(who, bar = 894, jobs = 4000, seed = 3) {
    const R = rng(seed); let heat = 0, dirty = 0, net = 0, out = 0;
    const job = (pay, h) => {
        net += pay; dirty += pay;
        if (R() < foundChance(heat)) { out++; net -= dirty + SIDE.sorry + SIDE.mendMins * bar / 60; dirty = 0; heat = 0; } else heat += h;
    };
    const calm = k => { heat = Math.max(0, heat - SIDE.cool * k); if (heat === 0) dirty = 0; };
    for (let i = 0; i < jobs; i++) {
        if (who === "careful") { job(SIDE.spy, SIDE.heat.spy); calm(2); }
        else if (who === "careless") { job(SIDE.spy + SIDE.twice, SIDE.heat.twice); calm(1); }
        else { job(SIDE.spy + SIDE.twice, SIDE.heat.twice); job(SIDE.swap, SIDE.heat.swap); }
    }
    return { perJob: net / (who === "greedy" ? jobs * 2 : jobs), out: out / jobs };
}
/** HER OWN STAND, a shift on average: careful = the fair price and as much as she'll sell · careless = whatever's in the van ·
 *  greedy = the tourist price and twenty portions. */
export function ownRun(who, { n = 0, paper = true, recipe = false } = {}, runs = 3000, seed = 17) {
    const R = rng(seed), P = { careful: [13, 9], careless: [13, 14], greedy: [20, 20] }[who]; let c = 0;
    for (let i = 0; i < runs; i++) {
        const list = Array.from({ length: ownCrowd(P[0], n, recipe) }, (_, k) => serve(who, k, R));
        c += ownTake({ price: P[0], stock: P[1], list, fine: !paper && R() < OWN.inspector ? OWN.fine : 0 }).coins;
    }
    return c / runs;
}
