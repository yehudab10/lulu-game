// 🌊 THE LATE LULU's small sums and every word of it (features/latelulu/rules.js, data.js, pure; roadmap 112): what coming back costs, how likely he proves it, and the words keep to the lines of DARK.md. The money: latesums.
const path = require("path"), { pathToFileURL } = require("url"), fs = require("fs");
module.exports = {
  name: "laterules", node: true, fast: true, query: "&enable=world",
  async run(t) {
    const dir = path.resolve(__dirname, "../../3d/js/features/latelulu"), I = f => import(pathToFileURL(path.join(dir, f)).href), R = await I("rules.js"), D = await I("data.js");
    t.check("\"I'm alive!\" before anybody paid is a price in coins with a roof on it, and free for a poor girl", R.costs.alive(50) === 0 && R.costs.alive(1000) === 80 && R.costs.alive(1e6) === 600); t.check("giving it back leaves her a thousand", R.costs.give(40000) === 39000 && R.costs.give(500) === 0);
    t.check("coming back with a story: believed when nobody noticed anything, hardly ever when everybody did", R.provesBack(0) < 0.03 && R.provesBack(12) > 0.45 && R.provesBack(100) <= 0.8);
    const words = JSON.stringify(D.L, (k, v) => (typeof v === "function" ? (() => { try { return v(1000, 3, 1); } catch (e) { return v(2, ["A photo."]); } })() + "" : v)) + JSON.stringify([D.WHO, D.AUCTION, D.LAW, D.TOWN], (k, v) => (typeof v === "function" ? v(1000, 3) + "" : v)) + JSON.stringify(D.SPEECH) + JSON.stringify(D.TESTS) + JSON.stringify(D.CHARGE), bad = /funeral|shiva|kaddish|\bgrave|tombstone|coffin|rabbi|\bshul\b|suicid|kill|\bcorpse|\bbody\b|drown|hostage|kidnap|\bnose|empty chair/i.exec(words); t.check("the lines: no word that doesn't belong in it", !bad, bad && bad[0]);
    t.check("enough to say: speeches and tests, both kinds", D.SPEECH.filter(x => !x.if).length >= 8 && D.TESTS.filter(x => x.j).length >= 4 && D.TESTS.filter(x => !x.j).length >= 6);
  },
};
