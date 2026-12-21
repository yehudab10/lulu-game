// features/trade/rules.js — 🧳 THE SUITCASE TRADE, THE MATHS (pure: no imports, no DOM — test traderules runs it in Node).
// Every number comes in from data.js; nothing here is a cap: depth, memory, fees that double, duty, risk.

/** A flood fades by half every `half` played days. */
export const cool = (g, days, half) => (g > 0 ? g * Math.pow(0.5, Math.max(0, days) / Math.max(0.1, half)) : 0);
/** What a buyer pays for the NEXT unit: the first one's worth × the calendar × e^(−what they already took / depth). */
//   MORE NEVER MAKES LESS (golden rule 14): each next unit keeps e^(−1/depth) of the last (depth ≥ 7 → ~87–93 %), down to a
//   FLOOR (`floor` × the first one's worth, set in data.js above what the good costs at the source + duty) — selling one
//   more never lowers her total.
export const unitPrice = (base, g, depth, mul = 1, floor = 0.5) => Math.max(1, Math.round(base * mul * Math.max(floor, Math.exp(-Math.max(0, g) / Math.max(0.1, depth)))));
/** What the wholesaler asks for the NEXT carton today: his price climbs as she clears his stock (supply). */
export const buyPrice = (good, g) => Math.max(1, Math.round(good.buy * Math.exp(Math.max(0, g) / Math.max(0.1, good.supply))));
/** The check-in fee for her k-th trade bag on a leg (k = 0 for the first): it doubles each time — the price says no. */
export const bagFee = (B, k) => Math.round(B.fee * Math.pow(B.grow, Math.max(0, k)));
export const fees = (B, n) => { let s = 0; for (let k = 0; k < n; k++) s += bagFee(B, k); return s; };
/** How many bags a load of `kg` takes. */
export const bagsFor = (B, kg) => Math.max(0, Math.ceil(kg / B.kg - 1e-9));
/** Duty at the red lane: on what she PAID, over the allowance. */
export const duty = (C, paid) => Math.max(0, Math.round((Math.max(0, paid) - C.allowance) * C.rate));
/** The calendar's multiplier for a good (features/seasons' day ids). */
export function seasonMul(SEASONS, id, ids = []) {
    let m = 1;
    for (const s of SEASONS) if (s.when.some(w => ids.includes(w)) && s.mul[id]) m *= s.mul[id];
    return m;
}
/** The green lane (slice 3): the chance an officer stops her. heat = the trick again, cooled. */
export const greenStop = (G, { bags = 1, file = false, heat = 0 } = {}) => Math.min(0.9, G.base + G.perBag * Math.max(0, bags - 1) + (file ? G.file : 0) + G.heat * (1 - Math.exp(-Math.max(0, heat) / (G.heatK || 3))));
/** Caught in the green lane: everything seized + a fine; federal past a size. */
export const caught = (G, paid) => ({ fine: Math.round(Math.max(0, paid) * G.fine), federal: paid > G.federal });
/** Has a unit gone off? (dates) */
export const spoiled = (good, boughtDay, today) => !!(good.spoil && today - boughtDay >= good.spoil);

/** A buyer's flood record → the price list for selling n of a good now. */
export function sellRun(base, g, depth, mul, n, floor = 0.5) {
    const out = [];
    for (let i = 0; i < n; i++) out.push(unitPrice(base, g + i, depth, mul, floor));
    return out;
}

/** Make a saved record safe. */
export function heal(S) {
    if (!S || typeof S !== "object") S = {};
    S.v = 1;
    S.bags = Math.max(0, S.bags | 0);
    if (!Array.isArray(S.carry)) S.carry = [];
    if (!Array.isArray(S.home)) S.home = [];
    if (!["", "il", "desk", "hold", "arrive", "held"].includes(S.where)) S.where = "";
    if (!S.carry.length && S.where !== "held") S.where = S.where === "il" ? "il" : "";
    if (S.where === "held" && !S.carry.length) S.where = "";
    if (!S.buyers || typeof S.buyers !== "object") S.buyers = {};
    if (!S.stall || typeof S.stall !== "object") S.stall = {};
    S.played = Math.max(0, S.played | 0);
    S.heat = Math.max(0, +S.heat || 0); S.heatAt = S.heatAt | 0;
    S.held = Math.max(0, S.held | 0); S.heldAt = S.heldAt | 0;
    S.made = +S.made || 0; S.spent = +S.spent || 0;
    if (!["", "out", "back"].includes(S.dir)) S.dir = "";
    if (!Array.isArray(S.orders)) S.orders = [];
    S.orders = S.orders.filter(o => o && Number.isFinite(o.k) && o.left > 0).map(o => ({ k: o.k | 0, left: o.left | 0, due: o.due | 0 }));
    S.nextOrder = Math.max(0, S.nextOrder | 0);
    for (const a of [S.carry, S.home]) for (let i = a.length - 1; i >= 0; i--) { const u = a[i]; if (!u || typeof u.g !== "string") a.splice(i, 1); else { u.paid = Math.max(0, u.paid | 0); u.day = u.day | 0; } }
    return S;
}
export const fresh = () => heal({});
/** A record's flood for (key, id) cooled to today → number. */
export function glut(rec, id, today, half) { const r = rec[id]; return r ? cool(r.g, today - (r.at | 0), half) : 0; }
/** Add n to a flood record (cooled first). */
export function bump(rec, id, n, today, half) { rec[id] = { g: glut(rec, id, today, half) + n, at: today }; return rec[id].g; }
export const kg = (GOODS, units) => units.reduce((s, u) => s + ((GOODS[u.g] && GOODS[u.g].kg) || 0), 0);
export const paid = units => units.reduce((s, u) => s + (u.paid | 0), 0);
