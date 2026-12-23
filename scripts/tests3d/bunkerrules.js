// 🛖 features/bunker/rules.js + data.js, in node: what a bunker costs, never twice, never below zero; the man in the used one; a broken save; the words' lines that hold.
const path = require("path");
module.exports = {
  name: "bunkerrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const url = require("url"), at = f => import(url.pathToFileURL(path.join(__dirname, "../../3d/js/features/bunker", f)).href), M = Object.assign({}, await at("data.js"), await at("rules.js"));
    const { blank, clean, dig, left, addPart, pfeffer, fixDrip, total, PARTS, PRICE } = M;
    const a = blank(); t.check("no coins, no hole", dig(a, "new", PRICE.hatch - 1) === -1 && !a.own); t.check("a new one is plot 4, dry, empty", dig(a, "new", 1e6) === PRICE.hatch && a.plot === 4 && !a.drip && !a.pf); t.check("one hole a person", dig(a, "used", 1e6) === -1 && a.own === "new");
    t.check("nothing is dug on for less than it costs", addPart(a, "lane", 10) === -1 && !a.parts.length); let n = PRICE.hatch; for (const p of PARTS) { n += addPart(a, p.id, 1e6); t.check(`${p.id}: never sold twice`, addPart(a, p.id, 1e6) === -1); } t.check("everything in it costs what it says", n === total("new") && a.spent === n && !left(a).length, String(n));
    const b = blank(); t.check("no parts without a hole", addPart(b, "scope", 1e6) === -1); dig(b, "used", 1e6); t.check("the used one drips, and somebody's in it", b.plot === 3 && b.drip && b.pf === "in"); t.check("the used one is cheaper even with the pipe fixed and the man paid", PRICE.used + PRICE.drip + PRICE.pfeffer < PRICE.hatch); t.check("found out: the crooked road ends up a little cheaper, never free", PRICE.used + PRICE.real < PRICE.hatch && PRICE.used + PRICE.real > PRICE.hatch * 0.6);
    for (const [how, cost] of [["stays", 0], ["out", 0], ["paid", PRICE.pfeffer], ["real", PRICE.real]]) { const s = clean(JSON.parse(JSON.stringify(b))); t.check(`Mr. Pfeffer: ${how}`, pfeffer(s, how, 1e6) === cost && s.pf !== "in" && pfeffer(s, "out", 1e6) === -1); if (how === "out") t.check("…and the bulb goes with him", !s.bulb); if (how === "real") t.check("…plot four, dry", s.plot === 4 && !s.drip && s.own === "new"); if (cost) { const q = clean(JSON.parse(JSON.stringify(b))); t.check(`…not without the coins (${how})`, pfeffer(q, how, cost - 1) === -1 && q.pf === "in"); } }
    t.check("the drip is fixed once", fixDrip(b, 1e6) === PRICE.drip && fixDrip(b, 1e6) === -1);
    const c = clean({ own: "palace", parts: ["lane", "lane", "moat"], cans: -4, pf: 7, best: NaN, bulb: "yes" }); t.check("a broken save is a small hole, not a crash", c.own === "" && c.parts.join() === "lane" && c.cans === 0 && c.pf === "" && c.best === 0 && c.bulb === true); t.check("…and no save at all is a new one", clean(null).own === "");
    // the lines that hold (the brief): IT is never explained
    const text = JSON.stringify([M.L, M.PARTS, M.SCOPE, M.FILM]); t.check("nobody ever says what IT is", !/\b(war|bomb|attack|terror|nuclear|missile|virus|plague|disease|pandemic|radiation|fallout|army|iran|russia|china|gaza)\b/i.test(text), (text.match(/\b(war|bomb|attack|terror|nuclear|missile|virus|plague|disease|pandemic|radiation|fallout|army)\b/i) || [])[0]);
    const long = []; const walk = v => { if (typeof v === "string") { if (v.length > 190) long.push(v); } else if (v && typeof v === "object") Object.values(v).forEach(walk); }; walk(M.L); t.check("every line fits a bubble or a dialogue", !long.length, long.join(" | "));
  },
};
