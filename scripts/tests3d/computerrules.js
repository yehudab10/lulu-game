// 💻 features/computer/rules.js, pure (roadmap 93 b): the computers she can own. The free one does everything and can't be sold; a better one only ever adds; a broken save
// holds; and THE MONEY: thousands of random days of buying and selling back, with the deepest discount the game can stack, never end with more coins than they began with.
module.exports = {
  name: "computerrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), R = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "computer", "rules.js")).href), M = R.MODELS, J = JSON.stringify;
    t.check("the free one is hers, does everything, and there is only one free one", R.blank().own.join() === "l14" && M[0].price === 0 && M.filter(m => !m.price).length === 1 && M[0].room >= 12);
    t.check("a better one never does less than the free one", M.every(m => m.room >= M[0].room && m.tabs >= M[0].tabs && m.walls >= M[0].walls && m.big >= M[0].big));
    t.check("the dearer one that stands on a desk adds more", (() => { const d = M.filter(m => m.where === "desk").sort((a, b) => a.price - b.price); return d.every((m, i) => !i || (m.room > d[i - 1].room && m.tabs > d[i - 1].tabs && m.big > d[i - 1].big)); })());
    t.check("nobody is promised a quicker anything", !/fast|quick|speed/i.test(J(M)));
    for (const [n, s] of [["nothing", null], ["a list", []], ["nonsense", { own: "x", desk: 7, tabs: { a: 1 }, wall: "zz" }], ["things that don't exist", { own: ["zzz", "__proto__"], desk: "zzz", tabs: ["../x", "my.3"], wall: 99 }], ["the one in her bag on the desk", { own: ["togo"], desk: "togo" }]]) { const o = R.sane(s); t.check(`a save with ${n}: it holds`, o.own.includes("l14") && o.own.every(id => R.BY_ID[id]) && R.BY_ID[o.desk].where === "desk" && o.wall < R.walls(o.own) && o.tabs.every(x => /^my\.\d+$/.test(x)), J(o)); }
    const s = R.blank(); R.take(s, "togo"); t.check("one for the bag leaves the desk alone", s.desk === "l14" && R.carries(s.own)); R.take(s, "l16"); R.take(s, "kugel"); t.check("a desk one goes on the desk", s.desk === "kugel" && R.room(s.own) === 24);
    t.check("a second of the same: no", R.whyNot(s, "kugel") === "owned" && R.whyNot(s, "nope") === "unknown"); t.check("sold: the next best stands there", R.sell(s, "kugel") === 560 && s.desk === "l16" && R.sell(s, "kugel") === 0); t.check("the first can't be sold", R.sell(s, "l14") === 0 && s.own.includes("l14"));
    // the money: 😎 Charm 10 %, and a regulars' price on top of it far past anything the game gives (35 %)
    let worst = -1e9, x = 12345; const rnd = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let g = 0; g < 3000; g++) { const q = R.blank(); let c = 5000; for (let i = 0; i < 60; i++) { const m = M[Math.floor(rnd() * M.length)]; if (rnd() < 0.5) { if (!R.whyNot(q, m.id)) { const p = Math.round(m.price * 0.9 * 0.65); if (c >= p) { c -= p; R.take(q, m.id); } } } else c += R.sell(q, m.id); } for (const id of q.own.slice()) c += R.sell(q, id); worst = Math.max(worst, c - 5000); }
    t.check("3,000 players who do nothing but buy and sell, 45 % off everything: nobody ends a coin richer", worst <= 0, String(worst));
  },
};
