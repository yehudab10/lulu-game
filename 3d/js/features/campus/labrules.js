// features/campus/labrules.js — 🔬 THE LAB + THE LEAK, pure (ci/kumquat landing 3; golden rules 14 + 5 › Corruption may pay).
//
// Next year's phone sits under a cloth in the lab wing. She may get in (a badge she has, a borrowed one, slipping in behind
// an engineer), lift the cloth, pocket the prototype and sell it to Moti from Kvetchgadget in the visitor lot after dark.
// THE LEAK IS A GAMBLE, NEVER A FAUCET (rule 5 › Corruption may pay): ONE prototype a real week (the lab gets a new one each
// week); Moti pays less every time (`decay`: the blogs stop believing her) while the chance it's traced back grows
// (`riskStep`); a trace costs `clawback` × what he paid + `fine` (levied from what she has, never below 0) + a warrant +
// the Bureau's attention. The first sale's expected value is a little above zero; from the second on it is below — test
// `campuslab` runs 2,000 players leaking every week for a year and checks the mean total is not an income.
/** THE BAR (ci/crimepay): earn's DECENT honest hour, measured by scripts/money-benchmark.mjs (moneybench keeps it within 10 %). */
export const BAR = { hour: 950 };
export const LEAK = {
    base: 2400,         // Moti's first offer — a real score ONCE: ~2.5 honest hours (earn's DECENT hour ≈ 950, scripts/money-benchmark.mjs; ci/crimepay)
    decay: 0.85,        // each sale after pays × decay (a gentle slope — golden rule 14 › More never makes less: no halving cliff)…
    floor: 400,         // …never under this (the blogs always pay SOMETHING for a leak; the risk is what grows)
    risk0: 0.2,         // the chance the first sale is traced back to her
    riskStep: 0.2,      // + this for every sale before
    riskMax: 0.9,
    clawback: 2,        // a trace takes back clawback × the payout …
    fine: 3000,         // … plus this fine (sized to the sale: ci/crimepay — a trace hurts as much as before, relative to the pay)
    caughtRisk: 0.35,   // the chance an engineer in the lab sees her pocket it (then it goes straight back, + a warrant)
    slipRisk: 0.3,      // slipping in behind an engineer: the chance she's asked for her badge at the door
    borrowRisk: 0.3,    // pocketing the badge in the Pith: the chance Shiri sees
};
/** The real week (Sunday-based) of a date: a prototype a week. */
export function weekKey(d) { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); t.setDate(t.getDate() - t.getDay()); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; }
/** A sane save: { took: weekKey | null (the week she pocketed one), has: bool (in her pocket now), sold: n, traced: n, badge: dayKey | null } */
export function sane(s) {
    s = s && typeof s === "object" ? s : {};
    return { took: typeof s.took === "string" ? s.took : null, has: !!s.has, sold: Math.max(0, s.sold | 0), traced: Math.max(0, s.traced | 0), badge: typeof s.badge === "string" ? s.badge : null, pend: s.pend && typeof s.pend === "object" ? { at: +s.pend.at || 0, cost: Math.max(0, s.pend.cost | 0) } : null };
}
/** Is the prototype under the cloth this week (she hasn't taken this week's)? */
export const onPlinth = (s, week) => s.took !== week && !s.has;
/** What Moti offers for sale n (0-based) and the chance it's traced. */
export function offer(n) {
    return { pay: Math.max(LEAK.floor, Math.round(LEAK.base * Math.pow(LEAK.decay, n))), risk: Math.min(LEAK.riskMax, LEAK.risk0 + LEAK.riskStep * n) };
}
/** The cost of a trace on a sale that paid `pay`. */
export const traceCost = pay => Math.round(pay * LEAK.clawback + LEAK.fine);
/** Sell what's in her pocket (r: a 0…1 roll). → { ok, pay, traced, cost } and the save moves on. */
export function sell(s, r) {
    if (!s.has) return { ok: false, why: "none" };
    const o = offer(s.sold);
    s.has = false; s.sold++;
    const traced = r < o.risk;
    if (traced) s.traced++;
    return { ok: true, pay: o.pay, traced, cost: traced ? traceCost(o.pay) : 0, risk: o.risk };
}
/** The expected value of the next sale (for the tests + the plan). */
export function ev(n) { const o = offer(n); return o.pay - o.risk * traceCost(o.pay); }
/** Pocket it (r: the roll that says if an engineer saw). → { ok, seen } */
export function pocket(s, week, r) {
    if (!onPlinth(s, week)) return { ok: false, why: s.has ? "has" : "gone" };
    const seen = r < LEAK.caughtRisk;
    if (seen) return { ok: true, seen: true };
    s.took = week; s.has = true;
    return { ok: true, seen: false };
}
