// 🏚️ REAL ESTATE'S RENT CURVE, pure (features/realestate/data.js — ci/limits, roadmap 76; golden rule 14 › No hard limits +
// › More never makes less), in Node. The old wall ("all her houses ≤ 150 rent a played day") is gone: a tenant is away now
// and then (RENT.vacancy) and her n-th house costs upkeep + property tax keep(n) of its rent. MORE NEVER MAKES LESS (the
// owner 2026-12-21, on "a sixth house loses"): each house adds a little less than the one before (≥ 80 %) and always adds
// (a floor). Golden rule 5 by what more COSTS: a house's price (10,000 a house here) pays back slower and slower.
module.exports = {
  name: "realestaterent",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const D = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "realestate", "data.js")).href);
    const R = D.RENT, V = 10000;      // (a typical house: the starter homes are ~7,000, the town's middle ~10–15,000)
    t.check("the first house is free of the bracket; each one after costs more of its own rent, never all of what it brings", D.keep(0) === 0 && D.keep(1) > 0 && D.keep(2) > D.keep(1) && D.keep(50) < 1 - R.vacancy && D.netShare(50) >= (1 - R.vacancy) * R.floor - 1e-9);
    // the long run: 2,000 played days with a seeded vacancy, for portfolios of 1 … 50 houses of the same value
    let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const perDay = [], old = [], exact = [];
    for (let k = 1; k <= 50; k++) {
      let sum = 0; seed = 7;
      for (let d = 0; d < 2000; d++) for (let n = 0; n < k; n++) sum += D.netRent(V, n, rnd() < R.vacancy);
      perDay.push(Math.round(sum / 2000)); old.push(Math.min(R.dayCap, k * V * R.share));
      exact.push((exact[k - 2] || 0) + V * R.share * D.netShare(k - 1));
    }
    const add = exact.map((v, i) => v - (i ? exact[i - 1] : 0));
    t.check(`the curve (houses of ${V}: coins a played day for 1…20 houses): ${perDay.slice(0, 20).join(", ")} … 50 houses ${perDay[49]} (before this landing: 95, 140, 159, 167, 168, 165 … — a 6th house LOST money)`, perDay.length === 50);
    t.check(`MORE NEVER MAKES LESS: each house adds (${add.slice(0, 12).map(a => a.toFixed(1)).join(", ")} … the 50th ${add[49].toFixed(1)}) — total(n+1) > total(n) for n = 1…50`, add.every(a => a > 0) && exact.every((v, i) => !i || v > exact[i - 1]) && perDay.every((v, i) => !i || v >= perDay[i - 1] - 1));
    t.check("…and gently: no house adds less than ~80 % of the one before it (until the floor, then the same)", add.every((a, i) => !i || a >= 0.8 * add[i - 1] - 1e-9));
    t.check(`a typical portfolio earns about what it did: 1 house ${perDay[0]} (was ${old[0]}), 2 houses ${perDay[1]} (was 140)`, Math.abs(perDay[0] - old[0]) <= 0.1 * old[0] && perDay[1] >= 140 && perDay[1] <= 1.3 * old[1]);
    // no faucet: what more COSTS — the n-th house's price is paid back in V / its net rent played days (a slower and slower payback)
    const payback = n => Math.round(V / (V * R.share * D.netShare(n)));
    t.check(`no faucet: the 1st house pays its price back in ${payback(0)} played days, the 5th in ${payback(4)}, the 10th in ${payback(9)}, the 20th in ${payback(19)} — a landlord of 10 (the relay's count) nets ${perDay[9]} a played day on ${10 * V} of houses`, payback(9) >= 400 && perDay[9] <= 3 * R.dayCap);
  },
};
