// 🚪 WHO COMES TO HER DOOR, pure (features/connect/guests.js): run in Node, fast. Every chapter can be reached and answered, nobody comes
// two evenings running for the same reason, lines are whole and short, nothing pays coins.
const path = require("path"), url = require("url"), fs = require("fs");
const FEAT = path.join(__dirname, "..", "..", "3d", "js", "features");
module.exports = {
  name: "guestrules",
  async run(t) {
    const G = await import(url.pathToFileURL(path.join(FEAT, "connect/guests.js")).href);
    const bad = (label, l) => t.check(label, !l.length, l.slice(0, 4).join(" | "));
    const base = (o = {}) => Object.assign({ has: s => !!(o.up || []).includes(s), any: !!(o.up || []).length, meals: 0, nights: 1, owed: 0, call: null, role: "", warm: 0, flag: id => !!(o.flags || []).includes(id), tale: () => null, missed: false }, o);
    const call = { name: "Swallowed a domino", place: "the Kleins'", q: "well", role: "nurse" };
    const cs = [base(), base({ meals: 3, up: ["couch", "bed"], flags: ["promised", "crayon"], nights: 9, owed: 40, call, role: "nurse", warm: 3, marked: true }), base({ call: Object.assign({}, call, { q: "bad", place: "near the Grosses'" }), warm: -1, missed: true })];
    const w = (x, c) => (typeof x === "function" ? x(c) : x), lines = [], odd = [];
    for (const g of G.GUESTS) for (const ch of g.chapters) for (const c of cs) {
      if (g.id === "call" && !c.call) continue;
      lines.push(ch.knock, w(ch.look, c), w(ch.say, c), ...ch.opts.flatMap(o => [w(o.a, c), o.r, o.poor || "x"]));
      if (ch.opts.filter(o => !o.if || o.if(c)).length < 2) odd.push(g.id + ": fewer than two answers");
      for (const o of ch.opts) { if (o.fx.meal && !o.if) odd.push(g.id + ": a meal she may not have"); if (Object.keys(o.fx).some(k => /coin|money/.test(k))) odd.push(g.id + ": pays"); }
    }
    bad(`${lines.length} lines, whole and ≤ 175 characters`, lines.filter(l => !l || /undefined|NaN|\[object|\bnull\b/.test(l) || l.length > 175));
    bad("always two answers at least, no meal out of an empty fridge, nothing pays coins", odd);
    t.check("a door's name → a person's", G.singular("the Kleins'") === "Klein" && G.singular("near the Grosses'") === "Gross" && G.singular("the Friedmans'") === "Friedman" && G.singular("the Fishes'") === "Fish");
    const src = fs.readFileSync(path.join(FEAT, "connect/tales.js"), "utf8");
    bad("every tale a visitor leaves behind is told", G.GUESTS.flatMap(g => g.chapters.flatMap(ch => ch.opts.map(o => o.fx.tale))).filter(x => x && !src.includes(`e("${x}"`)));

    // ── forty evenings ──
    const st = {}, seen = []; let up = [];
    for (let eve = 1; eve <= 40; eve++) {
      if (eve === 6) up = ["couch", "bed"];
      const v = G.whoComes(st, eve, base({ nights: eve, up, role: "nurse", owed: eve % 9 === 0 ? 40 : 0, call: eve === 3 ? call : null, flags: st.fayge && st.fayge.n ? ["crayon"] : [] }));
      if (!v) { seen.push("-"); continue; }
      const r = st[v.g.id] || (st[v.g.id] = { n: 0 }); r.at = eve; if (!v.g.again) r.n = v.i + 1; seen.push(v.g.id + v.i);
    }
    t.check("the first evening is next door with a cake", seen[0] === "neighbor0", seen.join(" "));
    t.check("yesterday's call comes before anybody else", seen[2] === "call0");
    t.check("never the same person two evenings running", seen.every((x, i) => x === "-" || !i || x.replace(/\d/, "") !== seen[i - 1].replace(/\d/, "")));
    bad("every story is told to its end", G.GUESTS.filter(g => !g.again && (st[g.id] || {}).n !== g.chapters.length).map(g => g.id));
    t.check("…each chapter once; after that it's quiet, until she has work or tax", new Set(seen.filter(x => x !== "-" && !/call|clerk/.test(x))).size === seen.filter(x => x !== "-" && !/call|clerk/.test(x)).length);
  },
};
