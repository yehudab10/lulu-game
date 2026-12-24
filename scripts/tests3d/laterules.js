// 🌊 THE LATE LULU's sums (features/latelulu/rules.js, pure; roadmap 112): once in a save, big, a gamble by how careful she was: a careful player keeps most of it, a careless one comes out ahead less often, a greedy
// one with the whole town looking at her loses on average; "I'm alive!" costs coins, never more than she has room for; and the words keep to the lines of DARK.md.
const path = require("path"), { pathToFileURL } = require("url"), fs = require("fs");
module.exports = {
  name: "laterules", node: true, fast: true, query: "&enable=world",
  async run(t) {
    const dir = path.resolve(__dirname, "../../3d/js/features/latelulu"), I = f => import(pathToFileURL(path.join(dir, f)).href), R = await I("rules.js"), D = await I("data.js");
    let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, T = {};
    for (const w of ["careful", "careless", "greedy"]) for (const tier of [0, 1, 2]) { let sum = 0, win = 0; for (let i = 0; i < 6000; i++) { const v = R.play(w, tier, rnd); sum += v; if (v > 0) win++; } T[w + tier] = [Math.round(sum / 6000), +(win / 6000).toFixed(2)]; }
    console.log(`      📏 one life policy, the mean and how often she keeps it: ${Object.entries(T).map(([k, v]) => `${k} ${v[0]} (${v[1]})`).join(" · ")}`);
    t.check("careful keeps most of it: over six tenths of the policy on average, about four times in five or more", [0, 1, 2].every(k => T["careful" + k][0] > R.TIERS[k].pays * 0.62 && T["careful" + k][1] > 0.78), JSON.stringify(T));
    t.check("careless: less, and less often; greedy: caught more often than not", [0, 1, 2].every(k => T["careless" + k][0] < T["careful" + k][0] && T["greedy" + k][1] < T["careless" + k][1]) && T.greedy2[1] < 0.35);
    t.check("…and greedy loses on average, at every size", [0, 1, 2].every(k => T["greedy" + k][0] < 0), JSON.stringify(T));
    t.check("within what was agreed: 25,000 to 60,000", R.TIERS[0].pays === 25000 && R.TIERS[2].pays === 60000);
    t.check("\"I'm alive!\" is a price in coins with a roof on it, and free for a poor girl", R.costs.alive(50, 0, false) === 0 && R.costs.alive(1000, 0, false) === 80 && R.costs.alive(1e6, 0, false) === 600 && R.costs.alive(1e6, 40000, true) === 12000);
    t.check("giving it back leaves her a thousand; coming back with a story costs a tenth; caught costs all of it and a tenth", R.costs.give(40000) === 39000 && R.costs.story(40000) === 4000 && R.costs.caught(40000) === 44000);
    const words = JSON.stringify(D.L, (k, v) => (typeof v === "function" ? v(1000) + "" : v)) + JSON.stringify(D.SPEECH) + JSON.stringify(D.TESTS) + JSON.stringify(D.CHARGE), bad = /funeral|shiva|kaddish|\bgrave|tombstone|coffin|rabbi|\bshul\b|suicid|kill|\bcorpse|\bbody\b|drown|hostage|kidnap/i.exec(words); t.check("the lines: no word that doesn't belong in it", !bad, bad && bad[0]);
    t.check("enough to say: speeches and tests, both kinds", D.SPEECH.filter(x => !x.if).length >= 8 && D.TESTS.filter(x => x.j).length >= 4 && D.TESTS.filter(x => !x.j).length >= 6);
  },
};
