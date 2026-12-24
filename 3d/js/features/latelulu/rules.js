// features/latelulu/rules.js — 🌊 THE LATE LULU, the sums, pure (node: scripts/tests3d/laterules.js). It is big money, ONCE in a save: no company on earth sells her a second policy.
// How careful she was is one number, `sus` (what people noticed): the witness, a seal in a hat, a crooked mustache, what she said out loud at her own evening. Everything asks that number.
export const TIERS = [{ id: 0, price: 1500, pays: 25000, sus: 0 }, { id: 1, price: 3000, pays: 40000, sus: 1 }, { id: 2, price: 6000, pays: 60000, sus: 2 }];
export const N = {
    swan: 60, night: 30,                                  // the thing with pedals · a night over the pickles, cash
    witness: { raya: 0, murray: 1, calm: 2 },             // she writes down the minute · he tells it, and it grows · he saw it and didn't mind (so who'd know?)
    seal: 3, blurts: 5,                                   // the most a swim, an evening can add
    visit: { base: 0.01, step: 0.056, from: 2.5, miss: 1, max: 0.85 },          // the chance he proves it at the visit: 1 % + 5.6 % for everything noticed past two and a half
    back: { base: 0.02, step: 0.052, from: 2.5, max: 0.8, fee: 0.1, fine: 0.1 },          // …and when she comes back with a story; it costs a finder's fee (for finding her)
    alive: { share: 0.08, min: 40, max: 600, paid: 0.3 }, // "I'm alive!" before the check: the search party's net · after it: 30 % goes back, no questions
    give: 1000,                                           // she brings all of it back: a thousand, for finding herself
    fine: { share: 0.08, max: 3000 },                     // proven before anybody paid anything
    tired: 5,                                             // nights over the pickles after everything's settled: then everybody is doing fine
};
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), whole = n => Math.max(0, Math.round(Number(n) || 0));
export const provesAt = (sus, miss = 0) => cl(N.visit.base + N.visit.step * Math.max(0, sus - N.visit.from) + 0.08 * Math.max(0, miss - 1), 0, N.visit.max);
export const provesBack = sus => cl(N.back.base + N.back.step * Math.max(0, sus - N.back.from), 0, N.back.max);
/** What coming back costs, by how: → coins (never more than she has: the caller) */
export const costs = { story: pays => whole(pays * N.back.fee), caught: pays => whole(pays * (1 + N.back.fine)), alive: (coins, pays, paid) => (paid ? whole(pays * N.alive.paid) : coins < N.alive.min * 2 ? 0 : whole(cl(coins * N.alive.share, N.alive.min, N.alive.max))), give: pays => Math.max(0, pays - N.give), early: coins => whole(Math.min(N.fine.max, coins * N.fine.share)) };
// ── who comes out how (the three players): sus by the time he knocks, and how many of his six she misses
export const PLAYERS = { careful: { sus: [0, 2], miss: [0, 1] }, careless: { sus: [3, 7], miss: [1, 3] }, greedy: { sus: [7, 11], miss: [2, 5] } };
export function play(who, tier, R) {
    const P = PLAYERS[who], T = TIERS[tier], rnd = ([a, b]) => a + Math.floor(R() * (b - a + 1)), sus = T.sus + rnd(P.sus), miss = rnd(P.miss), out = -(T.price + N.swan + 4 * N.night);
    if (R() < provesAt(sus + miss * N.visit.miss, miss)) return out - 1500; if (R() < provesBack(sus + miss)) return out + T.pays - costs.caught(T.pays); return out + T.pays - costs.story(T.pays);
}
