// 🐢 EARN'S SLOW HOURS, pure (features/earn/data.js — ci/limits, roadmap 76; golden rule 14 › No hard limits either), run
// in Node: no browser work, fast. The day's earn jobs no longer STOP at a count — past the full-pay ones each pays × THIN
// (the back room, the small boxes, short hops). Golden rule 5 by ECONOMICS: a whole day of grinding one kind of job
// stays under (free + 1) full ones, the 2×free-th pays almost nothing, and an hour of grinding past the free ones earns
// less than an honest mixed hour.
module.exports = {
  name: "earnlimits",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const D = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "earn", "data.js")).href);
    t.check("THIN is the gentle slope: past the free ones 0.8, 0.64, … down to a floor, never nothing", D.THIN === 0.8 && D.thin(0, 3) === 1 && D.thin(2, 3) === 1 && D.thin(3, 3) === 0.8 && Math.abs(D.thin(4, 3) - 0.64) < 1e-9 && D.thin(99, 3) === D.SLOPE.floor && D.SLOPE.floor > 0);
    // [name, free, top pay, the fastest a job of it takes (s), floor]
    const JOBS = [["shift", D.SHIFT.perDay, D.SHIFT.pay[1], 90], ["delivery", D.DELIVERY.perDay, D.DELIVERY.pay[1], 120], ["ride", D.TOWN_RIDE.perDay, D.TOWN_RIDE.pay[1], 60],
      ["lost", D.LOST.perDay, D.LOST.pay[1], 60], ["crew", D.CREW.perDay, D.CREW.pay[1], 20, D.CREW.floor]];
    const oldThin = (n, free) => (n < free ? 1 : Math.pow(0.5, n - free + 1));
    for (const [nm, free, top, secs, fl] of JOBS) {
      const pays = [], tots = [], olds = []; let tot = 0, old = 0;
      for (let n = 0; n < 200; n++) { const m = D.thin(n, free, fl), p = Math.max(1, Math.round(top * m)); pays.push({ m, p }); tot += p; tots.push(tot); old += Math.round(top * oldThin(n, free)); olds.push(old); }
      const per = Math.floor(3600 / secs);
      t.check(`${nm}: n jobs in one real day — 10: ${tots[9]} (was ${olds[9]}) · 50: ${tots[49]} (was ${olds[49]}) · 200: ${tots[199]} (was ${olds[199]}); every job pays ≥ 1, total(n+1) > total(n)`, pays.every(x => x.p >= 1) && tots.every((x, i) => !i || x > tots[i - 1]));
      t.check(`${nm}: no cliff — each job keeps ≥ 80 % of the one before until the floor (${pays.slice(free - 1, free + 6).map(x => x.p).join(", ")} … ${pays[199].p})`, pays.every((x, i) => !i || x.m >= 0.8 * pays[i - 1].m - 1e-12 || x.m === (fl || D.SLOPE.floor)));
      const floorHr = pays[199].p * per;
      t.check(`${nm}: no faucet — an hour at the floor pays ${floorHr} at the fastest (${per} an hour; ≤ 250: no better than an ordinary honest hour)`, floorHr <= 250);
    }
    // crime's small kinds (features/crime/data.js › dayCurve): full to the cap, then the gentle slope (a unit = the cap) —
    // 100 sprees in a day: the total never falls, each unit keeps ≥ 80 % of the last, the floor is crumbs (a few coins an hour)
    const CR = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "crime", "data.js")).href);
    for (const [nm, cap, each, secs] of [["jaywalk", CR.PAY.jaywalk.perDay, CR.PAY.jaywalk.each, 8], ["park", CR.PAY.park.perDay, CR.PAY.park.maxStop / 2, 20], ["porch", CR.PAY.porch.perDay, CR.PAY.porch.back, 90], ["air", CR.PAY.air.perDay, CR.PAY.air.sale, 30], ["ia", CR.PAY.iaPerDay, CR.PAY.ia, 90]]) {
      let w = 0; const tots = [], steps = [];
      for (let i = 0; i < 100; i++) { const a = CR.dayCurve(w, cap), b = CR.dayCurve(w + each, cap); steps.push(b - a); tots.push(Math.round(b)); w += each; }
      const floorHr = Math.round(steps[99] * 3600 / secs);
      t.check(`crime › ${nm}: 100 in one day pay ${tots[99]} (full ${cap}, then gently less) — total never falls, each ≥ 80 % of the last until the floor, the floor ≈ ${floorHr} an hour`,
        tots.every((x, i) => !i || x >= tots[i - 1]) && steps.every((x, i) => !i || x >= 0.8 * steps[i - 1] - 1e-9 || x <= each * 0.031) && steps[99] > 0 && floorHr <= 250);
      const n15 = Math.round(900 / secs), quarter = Math.round(CR.dayCurve(n15 * each, cap));
      t.check(`crime › ${nm}: a quarter of an hour of nothing else pays ${quarter} (≤ 250: small crime never becomes a wage)`, quarter <= 250);
    }
    t.check("a shift's second at the same place pays 0.8 (the back room): thin(1, perPlace) — the thinner of back room / slow hours, never both", D.thin(1, D.SHIFT.perPlace) === 0.8);
  },
};
