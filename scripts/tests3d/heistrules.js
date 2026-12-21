// 🚓 HEIST'S BANK JOB, priced (features/heist/rules.js + data.js — ci/crimepay), run in Node: fast.
//   • a clean getaway is a real score ONCE: ~2–4 honest hours (the bar: earn's DECENT hour, scripts/money-benchmark.mjs)
//   • one careful heist's EV is positive but under the honest hour it costs her (the chase's odds by ★, a lost bag, the
//     warrant on file — booked for it later, the court takes the take back + a fine, and the camp's time)
//   • farming it LOSES (every take stays on file until she's booked for it); more stars = more take AND worse odds
module.exports = {
  name: "heistrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "heist");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const BAR = D.BAR.hour;
    for (const plan of D.PLANS) {
      const once = R.simulate({ plan: plan.id, careers: 6000, seed: 11 });
      const farm = R.simulate({ plan: plan.id, jobs: 30, careers: 2000, seed: 12 });
      t.check(`🏦 ${plan.id} ONCE: at best ${once.maxClean} clean (≤ 4 honest hours of ${BAR}), EV ${once.firstJob.toFixed(0)} > 0 but under an honest hour`, once.maxClean <= 4 * BAR && once.firstJob > 0 && once.firstJob < BAR);
      t.check(`📉 ${plan.id}: 30 heists LOSE (${farm.mean.toFixed(0)}) — every take stays on file until she's booked for it`, farm.mean < 0);
      const late = farm.perJob.slice(-10).reduce((a, b) => a + b, 0) / 10;
      t.check(`📉 ${plan.id}: the later heists of a farm are worse than the first (${late.toFixed(0)} < ${farm.perJob[0].toFixed(0)})`, late < farm.perJob[0]);
    }
    const best = Math.max(...D.PLANS.map(p => R.takeOf("midwood", p, 0)));
    t.check(`💰 the best clean take (Midwood, the loud one, every bag): ${best} — 2–4 honest hours`, best >= 2 * BAR && best <= 4 * BAR);
    const q = D.PLANS.find(p => p.id === "quiet"), l = D.PLANS.find(p => p.id === "loud");
    t.check(`★ more stars, more take, worse odds (quiet ${R.takeOf("midwood", q)} at ${D.CHASE.bust[q.stars]} · loud ${R.takeOf("midwood", l)} at ${D.CHASE.bust[l.stars]})`, R.takeOf("midwood", l) > R.takeOf("midwood", q) && D.CHASE.bust[l.stars] > D.CHASE.bust[q.stars]);
    t.check(`⚖️ booked for it: what's on file goes back × ${D.HEIST.restitution} + ${D.HEIST.fine} (a bust hurts in proportion: ${R.courtOf(2500)} for a 2,500 take)`, R.courtOf(2500) >= 2500 && R.courtOf(0) === D.HEIST.fine);
    t.check(`⏱️ her time at the camp is priced at the bar (${R.TIME})`, R.TIME >= BAR / 2);
    t.check("🧮 nothing becomes a sure loss: one quiet heist can still come out ahead (a clean getaway never booked)", R.simulate({ plan: "quiet", careers: 500, seed: 3 }).maxClean > 0);
  },
};
