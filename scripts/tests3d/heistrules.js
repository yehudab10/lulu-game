// 🚓 HEIST'S BANK JOB, priced (features/heist/rules.js + data.js — ci/crimepay), run in Node: fast.
//   • a clean getaway is a real score ONCE: ~2–4 honest hours (the bar: earn's DECENT hour, scripts/money-benchmark.mjs)
//   • THE THREE PLAYERS (ci/paywell): careful (cased, a week between, another car, a lawyer) comes out ahead once and in the long
//     run; careless (one a day) about even or behind; reckless (one after another) loses. More stars = more take AND worse odds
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
    // 👤👤👤 THE THREE PLAYERS (robbery/players.js; ci/paywell)
    for (const plan of D.PLANS) {
      const once = R.simulate({ plan: plan.id, careers: 6000, seed: 11 }), H = once.honest;
      const [careful, careless, reckless] = ["careful", "careless", "reckless"].map(who => R.simulate({ plan: plan.id, who, jobs: 20, careers: 2000, seed: 12 }));
      t.check(`🏦 ${plan.id}, played well: once ${once.firstJob.toFixed(0)}, one a week ${careful.per.toFixed(0)} a job — clearly ahead of the ${H} honest coins of its ${once.minutes} minutes; at best ${once.maxClean} clean (≤ 4 honest hours of ${BAR})`, once.maxClean <= 4 * BAR && once.firstJob > 1.5 * H && careful.per > 1.5 * H && careful.per < 3 * BAR);
      t.check(`🤷 ${plan.id}, one a day, nothing prepared: about even or behind (${careless.per.toFixed(0)} a job)`, careless.per < H && careless.per > -2 * H);
      t.check(`📉 ${plan.id}, one after another: LOSES (${reckless.per.toFixed(0)} a job), the later ones worse than the first (${(reckless.perJob.slice(-6).reduce((x, y) => x + y, 0) / 6).toFixed(0)} < ${reckless.perJob[0].toFixed(0)})`, reckless.per < 0 && reckless.perJob[10] < reckless.perJob[0]);
    }
    // 🎯 a SKILLED one who goes again every five minutes (no counter and no timer stops her any more: the world has to)
    for (const plan of D.PLANS) {
      const k = R.simulate({ plan: plan.id, who: "careful", gap: 5 / 1440, jobs: 8, careers: 6000, seed: 21 }).perJob, run = k.map((x, i) => k.slice(0, i + 1).reduce((a, b) => a + b, 0)), top = run.indexOf(Math.max(...run)) + 1;
      t.check(`🎯 ${plan.id}, played well but back to back: ${k.slice(0, 5).map(x => x.toFixed(0)).join(" · ")} — each worse than the one before, below nothing by the fifth; stopping after ${top} is the most she gets (${Math.max(...run).toFixed(0)})`,
        k[1] < k[0] && k[2] < k[1] && k[4] < 0 && k[7] < 0 && Math.max(...run) <= 4 * BAR);
    }
    const day = 86400000, now = 1e12;
    t.check(`🌡️ the banks are hot after a job (${R.heatOf([now], now)}), calm again after a few quiet days (${R.heatOf([now - 4 * day], now)})`, R.heatOf([now], now) === 1 && R.heatOf([now - 4 * day], now) === 0 && R.heatOf([now - day], now) >= D.CHASE.hotAt && R.heatOf([now - 3 * day], now) < D.CHASE.hotAt && R.heatOf([now, now, now, now, now], now) === 3);
    t.check(`❄️ the trail goes cold: of 2,000 on file the court can still trace ${R.traced(2000, 7)} after a week, ${R.traced(2000, 30)} after a month`, R.traced(2000, 0) === 2000 && R.traced(2000, 7) < 1000 && R.traced(2000, 30) < 100);
    const best = Math.max(...D.PLANS.map(p => R.takeOf("midwood", p, 0)));
    t.check(`💰 the best clean take (Midwood, the loud one, every bag): ${best} — 2–4 honest hours`, best >= 2 * BAR && best <= 4 * BAR);
    const q = D.PLANS.find(p => p.id === "quiet"), l = D.PLANS.find(p => p.id === "loud");
    t.check(`★ more stars, more take, worse odds (quiet ${R.takeOf("midwood", q)} at ${D.CHASE.bust[q.stars]} · loud ${R.takeOf("midwood", l)} at ${D.CHASE.bust[l.stars]})`, R.takeOf("midwood", l) > R.takeOf("midwood", q) && D.CHASE.bust[l.stars] > D.CHASE.bust[q.stars]);
    t.check(`⚖️ booked for it: what's on file goes back × ${D.HEIST.restitution} + ${D.HEIST.fine} (it hurts, it doesn't take several jobs' worth: ${R.courtOf(2500)} for a 2,500 take)`, R.courtOf(2500) >= 1000 && R.courtOf(2500) < 2500 && R.courtOf(0) === D.HEIST.fine);
    t.check(`⏱️ her time at the camp is priced at the bar (${R.TIME})`, R.TIME >= BAR / 2);
    t.check("🧮 nothing becomes a sure loss: one quiet heist can still come out ahead (a clean getaway never booked)", R.simulate({ plan: "quiet", careers: 500, seed: 3 }).maxClean > 0);
  },
};
