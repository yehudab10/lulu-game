// 🏚️ REAL ESTATE'S RENT CURVE, pure (features/realestate/data.js — ci/limits, roadmap 76; golden rule 14 › No hard limits),
// in Node. The old wall ("all her houses ≤ 150 rent a played day") is gone: a tenant is away now and then (RENT.vacancy)
// and her n-th house costs upkeep + property tax keep(n) of its rent. Golden rule 5 by ECONOMICS: each house adds less,
// one more eventually LOSES money, and a typical 1–2 house portfolio earns about what it did under the old cap.
module.exports = {
  name: "realestaterent",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const D = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "realestate", "data.js")).href);
    const R = D.RENT, V = 10000;      // (a typical house: the starter homes are ~7,000, the town's middle ~10–15,000)
    t.check("the first house is free of the bracket; each one after costs more of its own rent, never all of it", D.keep(0) === 0 && D.keep(1) === 0.5 && D.keep(2) === 0.75 && D.keep(30) < 1);
    // the long run: 2,000 played days with a seeded vacancy, for portfolios of 1 … 20 houses of the same value
    let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const perDay = [], old = [];
    for (let k = 1; k <= 20; k++) {
      let sum = 0; seed = 7;
      for (let d = 0; d < 2000; d++) for (let n = 0; n < k; n++) sum += D.netRent(V, n, rnd() < R.vacancy);
      perDay.push(Math.round(sum / 2000)); old.push(Math.min(R.dayCap, k * V * R.share));
    }
    const add = perDay.map((v, i) => v - (i ? perDay[i - 1] : 0));
    t.check(`the curve (houses of ${V}: coins a played day for 1…20 houses): ${perDay.join(", ")} (the old cap: ${old.slice(0, 4).join(", ")}…)`, perDay.length === 20);
    t.check(`…each house adds less: ${add.slice(0, 8).join(", ")} … the 11th ${add[10]}, the 15th ${add[14]}, the 20th ${add[19]}`, add.every((a, i) => i === 0 || a <= add[i - 1] + 1));
    const firstLoss = add.findIndex(a => a < 0) + 1;
    t.check(`…and one more house LOSES money from house #${firstLoss} on`, firstLoss >= 4 && firstLoss <= 8 && add.slice(firstLoss - 1).every(a => a < 0));
    t.check(`a typical portfolio earns about what it did: 1 house ${perDay[0]} (was ${old[0]}), 2 houses ${perDay[1]} (was ${old[1]})`, Math.abs(perDay[0] - old[0]) <= 0.1 * old[0] && Math.abs(perDay[1] - old[1]) <= 0.1 * old[1]);
    t.check(`no faucet: the most any portfolio earns a day is ${Math.max(...perDay)} (≤ ${Math.round(1.2 * R.dayCap)})`, Math.max(...perDay) <= 1.2 * R.dayCap);
  },
};
