// 💎 KARATNIK'S SUMS (features/jewels/rules.js), pure: every road through the shop, straight or crooked, a thousand lives long: a sink (golden rule 5); the lines and the pieces keep the house's rules.
module.exports = {
  name: "jewelsrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), base = path.join(__dirname, "..", "..", "3d", "js", "features", "jewels"), load = f => import(url.pathToFileURL(path.join(base, f)).href), R = await load("rules.js"), D = await load("data.js"), L = await load("lines.js");
    let s = 7; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, price = 10000, avg = p => { let a = 0; for (let i = 0; i < 1500; i++) a += R.life(p, price, rnd, 10); return a / 1500 / 10 / price; };
    for (const p of R.PLANS) { const a = avg(p); t.check(`${p.id}${p.haggle ? ", bargaining" : ""}${p.theft ? `, stolen ${p.theft * 100} % of weeks` : ""}: a piece costs her ${(-a * 100).toFixed(1)} % of its price on average (a sink)`, a < -0.03, a.toFixed(3)); }
    t.check("a loan she runs from is worse than selling", R.loanOf(price) < R.sellFor(price)); t.check("Nebech Mutual pays less than a new one costs, even bargained", R.paysOut(price) < price * R.N.less.yes); t.check("a loose clasp costs less to fix than it takes off the price", D.PIECES.every(p => p.price < 400 || R.repairOf(p.price) < R.sellFor(p.price) - R.sellFor(p.price, { loose: true })));
    t.check("a loan: open six days, late two, then his", R.loanAt(6) === "open" && R.loanAt(8) === "late" && R.loanAt(9) === "his"); t.check("passing glass off gets harder each time", R.passP(0) > R.passP(1) && R.passP(1) > R.passP(2)); t.check("engraving goes by the letter", R.engraveOf("LULU") === 92 && R.engraveOf("A B") === R.engraveOf("AB"));
    const all = JSON.stringify([D.PIECES, D.L, L.B, L.NOTICE, L.THIEF || {}, L.CROOK || {}]).toLowerCase(), names = D.PIECES.map(p => p.name); t.check("25 pieces or more, all different, dear to dearest", names.length >= 25 && new Set(names).size === names.length && Math.max(...D.PIECES.map(p => p.price)) / Math.min(...D.PIECES.map(p => p.price)) > 100, names.length);
    t.check("nothing holy is a piece or a gag, no real brand", !/magen|star of david|menorah|torah|tefillin|mezuz|chai\b|tallis|kiddush cup|rolex|cartier|tiffany|patek|bulgari|harry winston|\bgun\b/.test(all)); t.check("every price said aloud is a real one", D.PIECES.every(p => Number.isInteger(p.price) && p.price % 10 === 0));
  },
};
