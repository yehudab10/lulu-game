// features/trade/rules.js — 🧳 THE SUITCASE TRADE, THE MATHS (pure: no imports, no DOM — test traderules runs it in Node).
// Every number comes in from data.js; nothing here is a cap: depth, memory, fees that double, duty, risk.

/** A flood fades by half every `half` played days. */
export const cool = (g, days, half) => (g > 0 ? g * Math.pow(0.5, Math.max(0, days) / Math.max(0.1, half)) : 0);
/** What a buyer pays for the NEXT unit: the calendar × (floor + (the first one's worth − floor) · e^(−what they already took /
 *  depth)). A flooded buyer still pays the FLOOR (coins: the jobber's price — he sells it on), so one more unit never pays
 *  nothing: more never makes less (golden rule 14). */
export const unitPrice = (base, g, depth, mul = 1, floor = 0) => { const f = Math.min(base, Math.max(0, floor)); return Math.max(1, Math.round(mul * (f + (base - f) * Math.exp(-Math.max(0, g) / Math.max(0.1, depth))))); };
/** The jobber's floor for a good (coins): the wholesaler's dearest (his first price × cap) + the duty on that side (`rate`)
 *  + `J.kg` a kilo — one more carton never loses, and a kilo at the floor earns about J.kg: never a bag's fee or a jet's fuel. */
export const floorOf = (J, good, rate = 0, cap = 1) => (good ? Math.round((good.buy || 0) * cap * (1 + rate) + (J && J.kg || 0) * (good.kg || 0)) : 0);
/** What the wholesaler asks for the NEXT carton today: his price climbs as she clears his stock (supply). */
//   It climbs toward `cap` × his first price (the dearest the next carton gets — his cousin's warehouse always has more), so
//   the jobber's floor (his dearest + the duty + JOBBER.kg a kilo) always clears it: the next carton never loses.
export const buyPrice = (good, g, cap = 1.05) => Math.max(1, Math.round(good.buy * (1 + (cap - 1) * (1 - Math.exp(-Math.max(0, g) / Math.max(0.1, good.supply))))));
/** The check-in fee for her k-th trade bag on a leg (k = 0 for the first): each one a little dearer than the one before
 *  (fee + step·k — a gentle slope, never a wall: more bags never make less). */
export const bagFee = (B, k) => Math.round(B.fee + (B.step || 0) * Math.max(0, k));
export const fees = (B, n) => { let s = 0; for (let k = 0; k < n; k++) s += bagFee(B, k); return s; };
/** How many bags a load of `kg` takes. */
export const bagsFor = (B, kg) => Math.max(0, Math.ceil(kg / B.kg - 1e-9));
/** Duty at the red lane: on what she PAID, over the allowance. */
export const duty = (C, paid) => Math.max(0, Math.round((Math.max(0, paid) - C.allowance) * C.rate));
/** A good's duty rate on a side: a luxury (a dish, a vase, a sneaker) pays `lux`, the rest `rate`. */
export const rateOf = (C, good) => (good && good.lux && C.lux != null ? C.lux : C.rate);
/** Duty on a load (units { g, paid }): each at its own rate, the allowance off at the plain rate. */
export const dutyOn = (C, GOODS, units) => Math.max(0, Math.round(units.reduce((s, u) => s + (u.paid | 0) * rateOf(C, GOODS[u.g]), 0) - C.allowance * C.rate));
/** The calendar's multiplier for a good (features/seasons' day ids). */
export function seasonMul(SEASONS, id, ids = []) {
    let m = 1;
    for (const s of SEASONS) if (s.when.some(w => ids.includes(w)) && s.mul[id]) m *= s.mul[id];
    return m;
}
/** The green lane (slice 3): the chance an officer stops her. bags = the load in Shlepper-loads (a jet's hold counts its kilos
 *  the same way); heat = Officer Plotz's interest (+1 a walk, cooling by half every GREEN.fade played days); way: "lane"
 *  (walk the green lane) · "box" (the mislabeled box at the red desk) · "broker" (Shimmy's guy) · "jet" (her own stand). */
export const greenStop = (G, { bags = 1, file = false, heat = 0, way = "lane" } = {}) => {
    const p = G.base + G.perBag * Math.max(0, bags - 1) + (file ? G.file : 0) + G.heat * (1 - Math.exp(-Math.max(0, heat) / (G.heatK || 3)));
    const m = way === "lane" ? 1 : ((G.ways && G.ways[way] && G.ways[way].mul) || 1);
    return Math.min(0.9, Math.max(0, p * m));
};
/** Caught: THAT load seized (into the cage) + a fine in proportion to what she paid for it; past `federal` the federal charge. */
export const caught = (G, paid, way = "") => {
    const W = (G.ways && G.ways[way]) || {}, fed = !!W.federal || paid > G.federal;
    return { fine: Math.round(Math.max(0, paid) * G.fine * (W.fine || 1)), federal: fed, charge: fed ? G.fedCharge : G.charge };
};
/** Officer Plotz's interest now (cooled by played days). */
export const heatNow = (G, h, at, today) => cool(h, today - (at | 0), G.fade);
/** Has a unit gone off? (dates) */
export const spoiled = (good, boughtDay, today) => !!(good.spoil && today - boughtDay >= good.spoil);

/** A buyer's flood record → the price list for selling n of a good now. */
export function sellRun(base, g, depth, mul, n, floor = 0) {
    const out = [];
    for (let i = 0; i < n; i++) out.push(unitPrice(base, g + i, depth, mul, floor));
    return out;
}

/** Make a saved record safe. */
export function heal(S) {
    if (!S || typeof S !== "object") S = {};
    S.v = 1;
    S.bags = Math.max(0, S.bags | 0);
    S.manifest = !!S.manifest;
    if (!Array.isArray(S.carry)) S.carry = [];
    if (!Array.isArray(S.home)) S.home = [];
    if (!["", "il", "desk", "hold", "arrive", "held"].includes(S.where)) S.where = "";
    if (!S.carry.length && S.where !== "held") S.where = S.where === "il" ? "il" : "";
    if (S.where === "held" && !S.carry.length) S.where = "";
    if (!S.buyers || typeof S.buyers !== "object") S.buyers = {};
    if (!S.stall || typeof S.stall !== "object") S.stall = {};
    S.played = Math.max(0, S.played | 0);
    S.heat = Math.max(0, +S.heat || 0); S.heatAt = S.heatAt | 0;
    S.held = Math.max(0, S.held | 0); S.heldAt = S.heldAt | 0; S.legs = Math.max(0, S.legs | 0);
    S.heatIl = Math.max(0, +S.heatIl || 0); S.heatIlAt = S.heatIlAt | 0; S.owe = Math.max(0, S.owe | 0); S.box = !!S.box; S.jet = !!S.jet;
    if (!S.farm || typeof S.farm !== "object") S.farm = {};
    if (!Array.isArray(S.farm.crates)) S.farm.crates = [];
    S.farm.crates = S.farm.crates.filter(u => u && typeof u.g === "string").map(u => ({ g: u.g, paid: Math.max(0, u.paid | 0), day: u.day | 0 }));
    if (S.farm.so && typeof S.farm.so === "object") { const o = S.farm.so; o.n = Math.max(1, o.n | 0); o.left = Math.max(0, o.left | 0); o.streak = Math.max(0, o.streak | 0); o.need = Math.max(1, o.need | 0); o.skip = !!o.skip; } else delete S.farm.so;
    S.made = +S.made || 0; S.spent = +S.spent || 0;
    if (!["", "out", "back"].includes(S.dir)) S.dir = "";
    if (!Array.isArray(S.orders)) S.orders = [];
    S.orders = S.orders.filter(o => o && Number.isFinite(o.k) && o.left > 0).map(o => ({ k: o.k | 0, left: o.left | 0, due: o.due | 0 }));
    S.nextOrder = Math.max(0, S.nextOrder | 0);
    for (const a of [S.carry, S.home]) for (let i = a.length - 1; i >= 0; i--) { const u = a[i]; if (!u || typeof u.g !== "string") a.splice(i, 1); else { u.paid = Math.max(0, u.paid | 0); u.day = u.day | 0; } }
    return S;
}
export const fresh = () => heal({});
/** A buyer's APPETITE after a flood: e^(−flood/depth) is the share of the price over the floor he still pays; what's MISSING
 *  of it refills by half every `half` played days — so a big flood is forgotten as fast as a small one (it never poisons the
 *  weeks after: more never makes less), and in one visit he never pays more than ≈ depth units' worth over the floor. */
export function refill(g, days, half, depth) {
    if (!(g > 0)) return 0;
    const d = Math.max(0.1, depth), a = 1 - (1 - Math.exp(-g / d)) * Math.pow(0.5, Math.max(0, days) / Math.max(0.1, half));
    return a >= 1 ? 0 : -d * Math.log(Math.max(1e-12, a));
}
/** A record's flood for (key, id) cooled to today → number (`depth` given: a buyer's appetite refilling; else halving). */
export function glut(rec, id, today, half, depth = 0) { const r = rec[id]; return r ? (depth ? refill(r.g, today - (+r.at || 0), half, depth) : cool(r.g, today - (+r.at || 0), half)) : 0; }
/** His truck comes while she flies: every flood in a record (the wholesaler's) × keep. */
export function restock(rec, keep, today, half) { for (const id of Object.keys(rec)) rec[id] = { g: glut(rec, id, today, half) * keep, at: today }; return rec; }
/** Add n to a flood record (cooled first). */
export function bump(rec, id, n, today, half, depth = 0) { rec[id] = { g: glut(rec, id, today, half, depth) + n, at: today }; return rec[id].g; }
export const kg = (GOODS, units) => units.reduce((s, u) => s + ((GOODS[u.g] && GOODS[u.g].kg) || 0), 0);
export const paid = units => units.reduce((s, u) => s + (u.paid | 0), 0);
