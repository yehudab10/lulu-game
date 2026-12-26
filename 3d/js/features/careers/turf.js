// features/careers/turf.js — 🕴️ THE BLOCKS, the PURE half (roadmap 64 stage 6; plan §12 + §19.3). No ctx, no clock of its
// own: Node tests it (scripts/tests3d/careersturfrules.js) and the long-run sim (scripts/family-sim.mjs) plays it.
//
// Midwood's shopping streets are cut into named BLOCKS. Each "belongs" to the Shpilkis family, to the rival FARFEL crew
// (Lakewood's cartoon outfit in mustard tracksuits, Shmerel Farfel at the top) or to nobody. In the family:
//   Soldier+  MINDS a Shpilkis block: the shopkeepers there are offered "insurance" by her, at the door (a person, his
//             patience, react's facts decide). Every envelope is a GAMBLE (golden rule 5 › Corruption may pay): the block's
//             HEAT grows with each take and so does the Bureau of Beeps' CASE across all her blocks; one day the shopkeeper
//             wears a wire → every counted take on that block back + a fine + RACKETEERING (CARTOON) on her sheet (a federal
//             charge: fedprison/data.js › FEDERAL) — never below 0 (the wallet's floor is the live half's).
//   Capo+     calls a SIT-DOWN over a Farfel block: a kugel for the table (a price, a sink) and three picked answers against
//             Shmerel; two good ones and the block is the family's (and hers to mind). Lose and the Farfels are annoyed.
//   Don       names her family (checkText — the live half) and holds the books.
// No hard limits (golden rule 14): what limits her is the shopkeeper's PATIENCE (an envelope taken again soon is thinner;
// it refills over real days), the heat, the case, and the cap every career shares. MORE NEVER MAKES LESS: the k-th block she
// minds yields SLOPE^k of the first (each adds a little less, never nothing) — the RISK is what grows.
// Cartoon only: no weapons, nobody hurt, the threats are about pastry; no child, nothing holy on any block.

import { cleanFam } from "./famfriends.js";
export const DAY = 86400000;
export const TURF = {
    base: 44,                       // a full envelope from a patient shopkeeper, at Soldier
    rankMul: [0, 0, 1, 1.12, 1.22, 1.3],   // by family rank (1 Associate minds nothing; 2 Soldier … 5 Don)
    slope: 0.92,                    // the k-th minded block yields slope^k of the first (more never makes less)
    patience: { take: 0.34, min: 0.3, refillDay: 0.3 },   // each take costs this much patience; it never drops below min; +refill a real day
    heat: { take: 1, decayDays: 2 },                      // a block's heat: +1 a take, −1 every 2 real days
    case: { take: 1, bust: 5, decayDays: 7 },             // the Bureau's case: +1 a take, +5 a bust, −1 every 7 real days
    risk: { base: 0.035, heat: 0.014, case: 0.005, cap: 0.4 },   // the chance THIS take is the wire
    fine: 60,                       // a bust: the fine on top of every counted take on that block
    sitdown: { kugel: 30, rounds: 3, pass: 2, annoyed: 2 },     // a sit-down: the kugel (a sink), 3 picked answers, 2 to win; a loss = +2 heat on every block she minds
    crews: { shp: { name: "Shpilkis", boss: "Don Zalman", color: "#4A148C" }, far: { name: "Farfel", boss: "Shmerel Farfel", color: "#C9A227" } },
};
/** The blocks, by town (each: a name, who owns it at the start, its shopkeepers — the jokes are on the pastry). Placed by the
 *  live half on the town's own storefronts, in order (the same for every player). */
export const BLOCKS = {
    midwood: [
        { id: "j13", name: "Avenue J & East 13th", own: "shp", shops: [["Mr. Teitel", "the kugel shop"], ["Feivel", "the shoe repair"]] },
        { id: "kh", name: "the Kings Highway corner", own: "far", shops: [["Mrs. Rotstein", "the bagel bakery"], ["Hershy", "the phone-case stand"]] },
        { id: "op", name: "the Ocean Parkway walk", own: "", shops: [["Zalmen", "the hat brush shop"], ["Mrs. Fink", "the button store"]] },
        { id: "e15", name: "East 15th", own: "far", shops: [["Yossel", "the rugelach counter"], ["Chaim Ber", "the umbrella fixer"]] },
        { id: "m", name: "Avenue M", own: "shp", shops: [["Mrs. Gelb", "the wig-box store"], ["Moishy", "the pickle barrels"]] },
        { id: "ci", name: "Coney Island Avenue", own: "far", shops: [["Big Beryl", "the tire place"], ["Suri", "the stationery store"]] },
    ],
};
/** An empty storefront's sign is never a block's name (two read the same, and none can be found): the live half skips these. */
export const VACANT = /coming soon|for lease|for rent|to let|closed|vacant|available|for sale|space/i;
/** A block's name from its storefronts' names (in order), unique within `taken` (a Set of names already used): the first OPEN
 *  shop whose block-name isn't taken → "the <Shop> block"; else the data's own name (its avenue / corner). */
export function blockName(shopNames, fallback, taken) {
    for (const n of shopNames || []) {
        if (!n || VACANT.test(n)) continue;
        const nm = `the ${n} block`;
        if (!taken || !taken.has(nm.toLowerCase())) return nm;
    }
    return fallback;
}
export const blockById = (town, id) => (BLOCKS[town] || []).find(b => b.id === id) || null;

/** Her turf state, made safe (f.careers.turf). */
export function cleanTurf(raw) {
    const T = { v: 1, b: {}, caseN: 0, caseAt: 0, name: "", sd: 0, fam: cleanFam(null) };
    if (!raw || typeof raw !== "object" || raw.v !== 1) return T;
    T.fam = cleanFam(raw.fam);          // (slice 5: friends in the family + opt-in turf — famfriends.js)
    const num = (x, d = 0) => (typeof x === "number" && isFinite(x) ? x : d);
    for (const [id, r] of Object.entries(raw.b || {})) {
        if (!/^[a-z0-9]{1,6}$/.test(id) || !r || typeof r !== "object") continue;
        T.b[id] = { own: ["shp", "far", ""].includes(r.own) ? r.own : "", mind: !!r.mind, heat: Math.max(0, Math.min(99, num(r.heat))), heatAt: num(r.heatAt),
            pat: Math.max(0, Math.min(1, num(r.pat, 1))), patAt: num(r.patAt), takes: Math.max(0, Math.min(999, num(r.takes) | 0)), took: Math.max(0, num(r.took)) };
    }
    T.caseN = Math.max(0, Math.min(99, num(raw.caseN))); T.caseAt = num(raw.caseAt);
    T.name = typeof raw.name === "string" ? raw.name.slice(0, 24) : "";
    T.sd = Math.max(0, num(raw.sd) | 0);
    return T;
}
/** A block's record (its start owner from the data), created on first look. */
export function rec(T, town, id) {
    if (!T.b[id]) { const b = blockById(town, id); T.b[id] = { own: b ? b.own : "", mind: false, heat: 0, heatAt: 0, pat: 1, patAt: 0, takes: 0, took: 0 }; }
    return T.b[id];
}
/** Bring a block's heat / patience and the case up to `now` (decay + refill by whole real days). Mutates. */
export function settle(T, r, now) {
    // (the phone's clock was put back: what lies ahead starts to cool from now, not from that day)
    if (r) { if (r.heatAt > now) r.heatAt = now; if (r.patAt > now) r.patAt = now; }
    if (T.caseAt > now) T.caseAt = now;
    if (r) {
        if (r.heat > 0 && r.heatAt) { const d = Math.floor((now - r.heatAt) / (TURF.heat.decayDays * DAY)); if (d > 0) { r.heat = Math.max(0, r.heat - d); r.heatAt += d * TURF.heat.decayDays * DAY; } }
        if (r.pat < 1 && r.patAt) { const d = (now - r.patAt) / DAY; if (d > 0) { r.pat = Math.min(1, r.pat + d * TURF.patience.refillDay); r.patAt = now; } }
        if (!r.heat) { r.takes = 0; r.took = 0; }       // (cooled right down: nothing counted is left for a wire to find)
    }
    if (T.caseN > 0 && T.caseAt) { const d = Math.floor((now - T.caseAt) / (TURF.case.decayDays * DAY)); if (d > 0) { T.caseN = Math.max(0, T.caseN - d); T.caseAt += d * TURF.case.decayDays * DAY; } }
    return T;
}
/** The blocks she minds, in the order she took them (for the slope). */
export const minded = T => Object.keys(T.b).filter(id => T.b[id].mind && T.b[id].own === "shp");
/** May she mind / sit down / collect? → "" | the reason (each said by a PERSON in the live half — rule 14). */
export function canMind(T, town, id, famRank) {
    const r = T.b[id] || { own: (blockById(town, id) || {}).own || "" };
    if (famRank < 2) return "associate";
    if (r.own !== "shp") return r.own === "far" ? "farfel" : "nobody";
    if (r.mind) return "already";
    return "";
}
export function canSitDown(T, town, id, famRank) {
    const r = T.b[id] || { own: (blockById(town, id) || {}).own || "" };
    if (famRank < 3) return "soldier";
    if (r.own === "shp") return "ours";
    return "";
}
/** The envelope on a take now (before the risk): base × rank × patience × slope^k. → whole coins ≥ 1 */
export function envelope(T, id, famRank) {
    const r = T.b[id]; if (!r) return 0;
    const k = Math.max(0, minded(T).indexOf(id));
    return Math.max(1, Math.round(TURF.base * (TURF.rankMul[famRank] || 1) * Math.max(TURF.patience.min, r.pat) * Math.pow(TURF.slope, k)));
}
/** The chance THIS take is the wire (heat on the block + the Bureau's case). */
export const riskOf = (T, r) => Math.min(TURF.risk.cap, TURF.risk.base + TURF.risk.heat * r.heat + TURF.risk.case * T.caseN);
/** A take at a block's door. roll ∈ [0, 1) decides the wire. → { ok, coins (paid now) | bust: { back (every counted take), fine } }.
 *  Mutates T (heat, patience, the case, the count). The live half pays / takes through the wallet (never below 0). */
export function take(T, id, famRank, now, roll) {
    const r = T.b[id];
    if (!r || !r.mind || r.own !== "shp") return { ok: false, why: "notMine" };
    settle(T, r, now);
    const coins = envelope(T, id, famRank), risk = riskOf(T, r);
    r.heat += TURF.heat.take; if (!r.heatAt) r.heatAt = now;
    r.pat = Math.max(TURF.patience.min, r.pat - TURF.patience.take); r.patAt = now;
    T.caseN = Math.min(99, T.caseN + TURF.case.take); if (!T.caseAt) T.caseAt = now;
    if (roll < risk) {
        const back = r.took;
        r.takes = 0; r.took = 0; r.mind = false;                      // (busted: she's off that block; the family takes it back for now)
        T.caseN = Math.min(99, T.caseN + TURF.case.bust);
        return { ok: true, bust: { back, fine: TURF.fine }, risk, coins: 0 };
    }
    r.takes++; r.took += coins;
    return { ok: true, coins, risk };
}
/** A sit-down's three answers (indices into the seeded rounds' good answer): picks = [bool, bool, bool] → won? */
export const sitDownWon = picks => (picks || []).filter(Boolean).length >= TURF.sitdown.pass;
/** The outcome of a sit-down over block id. Mutates T. */
export function sitDown(T, town, id, won, now) {
    const r = rec(T, town, id);
    T.sd++;
    if (won) { r.own = "shp"; r.mind = true; r.heat = 0; r.pat = 1; r.takes = 0; r.took = 0; return { won: true }; }
    for (const m of minded(T)) { const x = T.b[m]; settle(T, x, now); x.heat += TURF.sitdown.annoyed; if (!x.heatAt) x.heatAt = now; }
    return { won: false };
}
/** Whose block is (town, id) now (her save first, the data after). */
export const ownerOf = (T, town, id) => (T.b[id] ? T.b[id].own : (blockById(town, id) || {}).own || "");

// ── the sit-down's lines (picked; the right one is seeded per round) ──
export const SITDOWN = [
    { q: "Shmerel Farfel pushes a plate across. \"Our kugel. Try it.\" You:", a: [["🥄 \"Delicious. Ours is better.\"", 1], ["🙅 \"I'm not hungry\"", 0], ["🗑️ Feed it to the pigeons", 0]] },
    { q: "\"{block}'s been Farfel since my grandfather sold buttons there.\" You:", a: [["🧾 \"Your grandfather sold buttons on Avenue M. We have the receipts.\"", 1], ["😭 \"That's so sad\"", 0], ["📣 \"Says who?!\"", 0]] },
    { q: "Shmerel taps the table. \"What do I get?\"", a: [["🐟 \"A herring a week. Aunt Frumie's recipe.\"", 1], ["💰 \"Nothing\"", 0], ["🤷 \"A hug?\"", 0]] },
    { q: "His nephew cracks his knuckles. Loudly. You:", a: [["🧶 Hand him Aunt Frumie's spare scarf. He's touched.", 1], ["😨 Flinch", 0], ["👊 Crack yours back. One of them pops wrong.", 0]] },
    { q: "\"You know who you're talking to?\"", a: [["🙂 \"Shmerel. Your mother says hi.\"", 1], ["😶 \"No…?\"", 0], ["🏃 Leave", 0]] },
    { q: "\"The Farfels don't blink.\" He blinks. You:", a: [["😐 Say nothing. Let it sit.", 1], ["👀 \"You just blinked\"", 0], ["😂 Laugh", 0]] },
];
/** Three rounds for a sit-down, seeded (the same seed, the same table). */
export function sitDownRounds(seed) {
    let a = (seed >>> 0) || 7;
    const rnd = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    const pool = SITDOWN.slice(), out = [];
    while (out.length < TURF.sitdown.rounds && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    return out;
}
