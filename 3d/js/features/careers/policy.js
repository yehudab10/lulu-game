// features/careers/policy.js — 🏛️ THE MAYOR GOVERNS (roadmap 64 › the mayor governs; the owner 2026-12-20: "as mayor a player
// should have some rules over policy. Maybe they can construct or fix things faster or slower"). PURE: the game AND the
// relay (server/civic.mjs) import it, so a town's policy is the same numbers everywhere.
//
// A LEVER is one of the town's own knobs, as a multiplier inside a BAND (a floor and a ceiling: one mayor cannot ruin a
// town). The owning feature reads it with ONE line through `ctx.policy.of(town, key)` (careers/govern.js serves it); with
// no mayor (or careers off) every lever is 1 — the game exactly as before.
// THE BUDGET is 100 split three ways (roads · safety · services), each inside its band; it moves the levers it pays for
// (`derived`): more on roads = crews fix faster and the permit line gets longer; more on safety = more patrol + cameras.
// Her direct levers (fines, tax, meters) sit on top, each in its band.
export const LEVERS = {
    tax: { name: "Property tax", band: [0.8, 1.2], step: 0.1, unit: "×", hint: "More for the town. Less for the voters' patience." },
    meters: { name: "Parking meter fines", band: [0, 1.5], step: 0.25, unit: "×", hint: "0 = free parking. The meter maids will sulk." },
    cameraFine: { name: "Speed camera fines", band: [0.5, 1.5], step: 0.25, unit: "×", hint: "The school zones stay. Only the fine moves." },
    roads: { name: "Road crews", band: [0.6, 1.6], derived: true, hint: "How fast potholes and works get fixed." },
    patrol: { name: "Police patrol", band: [0.7, 1.3], derived: true, hint: "How many cruisers are out." },
    permits: { name: "Permit windows", band: [0.6, 1.5], derived: true, hint: "How fast the line at Permits moves." },
};
export const BUDGET = { parts: ["roads", "safety", "services"], band: [15, 60], total: 100, def: { roads: 34, safety: 33, services: 33 } };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (x, d) => (typeof x === "number" && isFinite(x) ? x : d);
const round = (x, s) => Math.round(x / s) * s;

/** A budget made safe: each part in its band, the three adding up to 100 (a client that lies gets a legal split). */
export function cleanBudget(b) {
    const o = b && typeof b === "object" ? b : {};
    const v = BUDGET.parts.map(k => clamp(Math.round(num(o[k], BUDGET.def[k])), BUDGET.band[0], BUDGET.band[1]));
    let over = v.reduce((a, x) => a + x, 0) - BUDGET.total;
    for (let pass = 0; pass < 6 && over !== 0; pass++) for (let i = 0; i < v.length && over !== 0; i++) {
        const room = over > 0 ? v[i] - BUDGET.band[0] : BUDGET.band[1] - v[i];
        const d = Math.sign(over) * Math.min(Math.abs(over), room);
        v[i] -= d; over -= d;
    }
    const out = {}; BUDGET.parts.forEach((k, i) => { out[k] = v[i]; });
    return out;
}
/** The direct levers made safe (each in its band, on its step). */
export function cleanLevers(l) {
    const o = l && typeof l === "object" ? l : {}, out = {};
    for (const [k, L] of Object.entries(LEVERS)) if (!L.derived) out[k] = clamp(round(num(o[k], 1), L.step), L.band[0], L.band[1]);
    return out;
}
/** A town's policy → every lever's multiplier: the direct ones + those the budget pays for. 33 / 33 / 33 = all 1. */
export function derived(policy) {
    const p = policy && typeof policy === "object" ? policy : {};
    const B = cleanBudget(p.budget), L = cleanLevers(p.levers), d = k => (B[k] - BUDGET.def[k]) / 100;
    const out = Object.assign({}, L);
    out.roads = clamp(1 + d("roads") * 2.2 - Math.max(0, d("services")) * 0.2, ...LEVERS.roads.band);
    out.patrol = clamp(1 + d("safety") * 1.1, ...LEVERS.patrol.band);
    out.permits = clamp(1 + d("services") * 2.0 - Math.max(0, d("roads")) * 0.8, ...LEVERS.permits.band);
    for (const k of Object.keys(out)) out[k] = Math.round(out[k] * 100) / 100;
    return out;
}
/** The neutral policy (no mayor, or a town whose mayor never touched anything). */
export const NEUTRAL = Object.freeze(derived({}));
/** How the town FEELS about a policy (residents answer: the protest topic, a minus at the next election). → { mood −3…+3, gripe } */
export function mood(policy) {
    const v = derived(policy);
    const g = [];
    if (v.tax > 1.05) g.push("tax");
    if (v.meters > 1.1) g.push("meters");
    if (v.cameraFine > 1.1) g.push("cameras");
    if (v.roads < 0.85) g.push("roads");
    if (v.permits < 0.85) g.push("permits");
    let m = 0;
    m -= (v.tax - 1) * 10 + Math.max(0, v.meters - 1) * 3 + Math.max(0, v.cameraFine - 1) * 2;
    m += (1 - Math.min(1, v.meters)) * 1.5 + (v.roads - 1) * 2 + (v.permits - 1) * 1.5;
    return { mood: Math.max(-3, Math.min(3, Math.round(m * 10) / 10)), gripe: g[0] || "" };
}
