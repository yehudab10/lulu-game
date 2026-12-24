// ☂️ NEBECH MUTUAL'S SUMS (features/insure/rules.js, pure; roadmap 112): over a year they always get a little more than they pay, whoever drives; a clean driver pays the least; no payout is more
// than what she lost; and being insured is still cheaper than being caught without. The yearly sums are printed (scripts/money-benchmark.mjs has the same lines).
const path = require("path"), { pathToFileURL } = require("url");
module.exports = {
  name: "insurerules", node: true, fast: true, query: "&enable=world",
  async run(t) {
    const R = await import(pathToFileURL(path.resolve(__dirname, "../../3d/js/features/insure/rules.js"))), avg = f => { const o = {}; for (let s = 1; s <= 200; s++) for (const [k, v] of Object.entries(f(s))) o[k] = (o[k] || 0) + v / 200; for (const k in o) o[k] = Math.round(o[k]); return o; };
    const Y = {}; for (const w of ["clean", "usual", "wild"]) { Y[w] = {}; for (const h of ["insured", "none", "fake"]) { const r = Y[w][h] = avg(s => R.carYear(w, h, { seed: s * 77 + 5, prices: w === "wild" ? [2500, 900] : [0] })); r.costs = h === "insured" ? r.premiums - r.paid + r.loss : r.loss + r.tickets + r.others; } console.log(`      📏 a year, ${w}: ${["insured", "none", "fake"].map(h => `${h} ${Y[w][h].costs}`).join(" · ")} (premiums ${Y[w].insured.premiums}, paid back ${Y[w].insured.paid})`); }
    for (const w in Y) { const q = Y[w].insured; t.check(`${w}: a year of premiums is more than a year of payouts; what the company keeps is at most half of it`, q.premiums > q.paid && q.premiums - q.paid <= q.premiums / 2, JSON.stringify(q)); t.check(`${w}: worth having: cheaper than driving without`, Y[w].insured.costs < Y[w].none.costs, `${Y[w].insured.costs} / ${Y[w].none.costs}`); }
    t.check("clean pays the least", Y.clean.insured.premiums < Y.usual.insured.premiums && Y.usual.insured.premiums < Y.wild.insured.premiums);
    t.check("Berel's card: a careful driver may come out about even, a wild one doesn't beat the policy", Y.clean.fake.costs > Y.clean.insured.costs * 0.8 && Y.wild.fake.costs > Y.wild.insured.costs);
    for (const [k, b, p, cost] of [["home", R.base.home([20000]), 0.35, 240], ["ship", R.base.ship(240000), 0.4, 900], ["ship", R.base.ship(1500000), 0.6, 3000]]) { const r = avg(s => R.thingYear(k, b, p, cost, { seed: s })); console.log(`      📏 a year, ${k} (base ${b}): premiums ${r.premiums}, paid ${r.paid}, lost ${r.loss}`); t.check(`${k}: the same: premiums over payouts, payouts under what she lost`, r.premiums > r.paid && r.paid <= r.loss, JSON.stringify(r)); }
    let ok = true; for (const k of ["dent", "tow", "home", "ship", "er"]) for (let c = 1; c < 5000; c += 37) for (let n = 0; n < 4; n++) if (R.argued(R.covered(k, c), n) > c || R.offer(R.covered(k, c)) > c) ok = false; t.check("no payout is ever more than what she lost", ok);
    // quitting after a bad week doesn't help: the file waits
    { let a = R.learn(0, 900); t.check("the file remembers: the next week costs more, twelve quiet weeks bring it back", R.weekly(14, a) > 150 && (() => { for (let i = 0; i < 24; i++) a = R.learn(a, 0); return R.weekly(14, a) <= 16; })()); }
    const c = [0, 300, 1500, 6000, 38000].map(p => R.base.car([p])); t.check("a cheap car is cheap, every car more is a little more", c[0] <= 15 && c.every((x, i) => !i || x > c[i - 1]) && c[4] < 200 && R.base.car([900, 300]) > R.base.car([900]), c.join());
    t.check("poor: no ticket, nothing for the other driver; else never more than an eighth of what she has", R.ticket(0, 140) === 0 && R.wants(3, 100) === 0 && [150, 400, 900].every(m => R.ticket(5, m) <= m / 8) && R.ticket(9, 1e6) === 100);
    t.check("Berel's card gets riskier with use, safer in a good moment", R.seesFake(0) < R.seesFake(3) && R.seesFake(1, "good") < R.seesFake(1) && R.seesFake(1, "bad") > R.seesFake(1));
  },
};
