// features/campus/labrules.js — 🔬 THE LAB + THE LEAK, pure (ci/kumquat landing 3; golden rules 14 + 5 › Corruption may pay).
//
// Next year's phone sits under a cloth in the lab wing. She may get in (a badge she has, a borrowed one, slipping in behind
// an engineer), lift the cloth, pocket the prototype and sell it to Moti from Kvetchgadget in the visitor lot after dark.
// THE LEAK IS A GAMBLE, NEVER A FAUCET (rule 5 › Corruption may pay): ONE prototype a real week (the lab gets a new one each
// week); Moti pays less every time (`decay`: the blogs stop believing her) while the chance it's traced back grows
// (`riskStep`); a trace costs `clawback` × what he paid + `fine` (levied from what she has, never below 0) + a warrant +
// the Bureau's attention. ci/paywell (the owner 2026-12-23: "too strict"): it cools when she lies low — one sale less on
// everybody's mind every `rest` days (Moti's readers believe her again, the Bureau looks elsewhere). One every couple of months is
// clearly worth her evening; one every week LOSES — test `campuslab` runs both for a year, 2,000 players each.
/** THE BAR (ci/crimepay): earn's DECENT honest hour, measured by scripts/money-benchmark.mjs (moneybench keeps it within 10 %). */
export const BAR = { hour: 900 };
export const LEAK = {
    base: 2400,         // Moti's first offer — a real score ONCE: ~2.5 honest hours (earn's DECENT hour ≈ 950, scripts/money-benchmark.mjs; ci/crimepay)
    decay: 0.85,        // each sale after pays × decay (a gentle slope — golden rule 14 › More never makes less: no halving cliff)…
    floor: 400,         // …never under this (the blogs always pay SOMETHING for a leak; the risk is what grows)
    risk0: 0.2,         // the chance the first sale is traced back to her
    riskStep: 0.2,      // + this for every sale before
    riskMax: 0.9,
    rest: 28,           // real days of lying low that take one sale off everybody's mind (hotOf)
    clawback: 1,        // a trace takes back clawback × the payout …
    fine: 1500,         // … plus this fine (it hurts; it isn't several sales' worth)
    caughtRisk: 0.35,   // the chance an engineer in the lab sees her pocket it (then it goes straight back, + a warrant)
    slipRisk: 0.3,      // slipping in behind an engineer: the chance she's asked for her badge at the door
    borrowRisk: 0.3,    // pocketing the badge in the Pith: the chance Shiri sees
};
/** The real week (Sunday-based) of a date: a prototype a week. */
export function weekKey(d) { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); t.setDate(t.getDate() - t.getDay()); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; }
/** A sane save: { took: weekKey | null (the week she pocketed one), has: bool (in her pocket now), sold: n, traced: n, badge: dayKey | null } */
export function sane(s) {
    s = s && typeof s === "object" ? s : {};
    return { took: typeof s.took === "string" ? s.took : null, has: !!s.has, sold: Math.max(0, s.sold | 0), traced: Math.max(0, s.traced | 0), hot: Math.max(0, Number.isFinite(+s.hot) ? +s.hot : s.sold | 0), at: +s.at || 0, badge: typeof s.badge === "string" ? s.badge : null, pend: s.pend && typeof s.pend === "object" ? { at: +s.pend.at || 0, cost: Math.max(0, s.pend.cost | 0) } : null };
}
/** Is the prototype under the cloth this week (she hasn't taken this week's)? */
export const onPlinth = (s, week) => s.took !== week && !s.has;
/** What Moti offers for sale n (0-based) and the chance it's traced. */
export function offer(n) {
    return { pay: Math.max(LEAK.floor, Math.round(LEAK.base * Math.pow(LEAK.decay, n))), risk: Math.min(LEAK.riskMax, LEAK.risk0 + LEAK.riskStep * n) };
}
/** How many sales are still on everybody's mind (each fades in LEAK.rest real days). */
export const hotOf = (s, now = Date.now()) => Math.max(0, (s.hot || 0) - (s.at ? Math.max(0, now - s.at) / 86400000 / LEAK.rest : 0));
/** The cost of a trace on a sale that paid `pay`. */
export const traceCost = pay => Math.round(pay * LEAK.clawback + LEAK.fine);
/** Sell what's in her pocket (r: a 0…1 roll). → { ok, pay, traced, cost } and the save moves on. */
export function sell(s, r, now = Date.now()) {
    if (!s.has) return { ok: false, why: "none" };
    const h = hotOf(s, now), o = offer(h);
    s.has = false; s.sold++; s.hot = h + 1; s.at = now;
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
/** The long run (campuslab, the benchmark): `sales` prototypes, one every `gapDays`, `players` players (the weeks she can't pocket it
 *  — an engineer saw — are just weeks) → net coins a sale. */
export function simulate({ sales = 12, gapDays = 56, players = 2000, rng = Math.random } = {}) {
    let tot = 0;
    for (let p = 0; p < players; p++) { const s = sane(null); let now = 1e12; for (let i = 0; i < sales; i++) { now += gapDays * 86400000; s.has = true; const x = sell(s, rng(), now); tot += x.pay - x.cost; } }
    return tot / players / sales;
}
