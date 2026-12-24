// features/latelulu/rules.js — 🌊 THE LATE LULU, the small sums, pure: what things on the way cost, who saw it, the visit, coming back. The money itself (what she's worth, the policy, who collects, the auction, again)
// is sums.js. How careful she was is one number, `sus` (what people noticed): the witness, a seal in a hat, a crooked mustache, what she said out loud at her own evening. Everything asks that number.
export const N = {
    swan: 60, night: 30,                                  // the thing with pedals · a night over the pickles, cash
    witness: { raya: 0, murray: 1, calm: 2 },             // she writes down the minute · he tells it, and it grows · he saw it and didn't mind (so who'd know?)
    seal: 3, blurts: 5,                                   // the most a swim, an evening can add
    visit: { miss: 1 },                                   // …and each wrong move while he stands there (the chance he proves it: sums.js › proves)
    back: { base: 0.02, step: 0.052, from: 2.5, max: 0.8 },          // …and when she comes back with a story
    alive: { share: 0.08, min: 40, max: 600 }, // "I'm alive!" before the check: the search party's net
    give: 1000,                                           // she brings all of it back: a thousand, for finding herself
    tired: 5,                                             // nights over the pickles after everything's settled: then everybody is doing fine
};
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), whole = n => Math.max(0, Math.round(Number(n) || 0));
export const provesBack = sus => cl(N.back.base + N.back.step * Math.max(0, sus - N.back.from), 0, N.back.max);
/** What coming back costs, by how: → coins (never more than she has: the caller) */
export const costs = { alive: coins => (coins < N.alive.min * 2 ? 0 : whole(cl(coins * N.alive.share, N.alive.min, N.alive.max))), give: pays => Math.max(0, pays - N.give) };
