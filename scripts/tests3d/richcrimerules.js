// 🐐 RICH PEOPLE'S CRIMES, pure (features/richcrime/rules.js + data.js), in Node, seconds: the hours a fine is worth, what buying herself out
// costs, Lola's odds; NOTHING HERE PAYS (golden rule 5); every line short enough, in American, and no road without a way out.
module.exports = {
  name: "richcrimerules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), dir = path.join(__dirname, "..", "..", "3d", "js", "features"), imp = f => import(url.pathToFileURL(path.join(dir, f)).href);
    const R = await imp("richcrime/rules.js"), D = await imp("richcrime/data.js");

    // ── 🦺 the vest ──
    const hs = [10, 40, 80, 150, 250, 400].map(f => R.hoursFor(f));
    t.check(`a bigger fine is never fewer hours, 8 to 20 (${hs})`, hs.every((h, i) => h >= 8 && h <= 20 && (!i || h >= hs[i - 1]))); t.check("a longer file is more hours", R.hoursFor(80, 4) > R.hoursFor(80, 0));
    t.check("buying herself out: the whole fine at 0, always less after an hour, never more than the fine", R.buyOut(120, 12, 0) === 120 && [...Array(12)].every((_, i) => R.buyOut(120, 12, i + 1) < R.buyOut(120, 12, i) || i === 11));
    t.check("nobody turning up: nothing, then a letter, then a charge", R.lateness(0) === "" && R.lateness(D.VEST.late) === "late" && R.lateness(D.VEST.skipped) === "skipped");
    // ── 👯 Lola ──
    t.check("Lola is dearer every time", [0, 1, 2, 3].every(n => R.lolaPrice(12, n + 1) > R.lolaPrice(12, n)));
    for (const how of ["nice", "quiet", "me"]) { const c = {}; for (let i = 0; i < 5000; i++) { const f = R.lolaFate(how, i / 5000); c[f] = (c[f] | 0) + 1; } t.check(`told to be "${how}": more than one ending (${JSON.stringify(c)})`, Object.keys(c).length >= 3 && Object.values(c).every(n => n > 200)); }
    const photo = n => { let c = 0; for (let i = 0; i < 5000; i++) if (R.lolaFate("quiet", i / 5000, n) === "photo") c++; return c; }; t.check("the paper is likelier every time", photo(1) > photo(0) && photo(4) > photo(1));
    t.check("a bluff wears out, and never quite to nothing", ["sisters", "fake", "back"].every(w => R.bluffP(w, 0) > R.bluffP(w, 2) && R.bluffP(w, 20) >= D.LOLA.bluff.min && R.bluffP(w, 0) < 0.75));
    for (const f of [40, 90, 160, 300]) { const c = R.costs(f); t.check(`a fine of ${f}: the vest costs nothing, Lola costs coins (${Math.round(c.lola)}) — neither pays`, c.vest === 0 && c.lola > 0); }
    t.check("…she is worth a thought on a big fine, never on a small one, and never twice as good", R.costs(300).lola < 300 && R.costs(60).lola > 60 && R.costs(300, "quiet", 4).lola > R.costs(300).lola * 1.5);

    // ── the words ──
    const lines = [], walk = (o, k) => { if (typeof o === "string") lines.push([k, o]); else if (typeof o === "function") { try { const s = o(9, 9, "x"); (Array.isArray(s) ? s : [s]).forEach(x => typeof x === "string" && lines.push([k, x])); } catch (e) { /* needs more */ } } else if (o && typeof o === "object") for (const q of Object.keys(o)) walk(o[q], k + "." + q); };
    for (const k of Object.keys(D)) walk(D[k], k);
    const long = lines.filter(([, l]) => l.replace(/\*[^*]*\*/g, "").length > 235); t.check(`${lines.length} lines, none of them a speech`, !long.length, long.map(l => l[0]).join());
    t.check("nothing holy, nobody's child, in any of it", !lines.some(([, l]) => /\b(torah|shul|rabbi|rebbe|tefillin|mezuzah|G-d|God|baby|toddler)\b/i.test(l)), lines.filter(([, l]) => /\b(torah|shul|rabbi|rebbe|God|baby)\b/i.test(l)).map(l => l[0]).join());
    const all = require("fs").readdirSync(path.join(dir, "richcrime")).map(f => [f, require("fs").readFileSync(path.join(dir, "richcrime", f), "utf8")]);
    t.check("no file here ever adds a coin on its own (only her own hidden money comes back)", all.every(([f, s]) => !/addCoins\(|\.coins\(/.test(s) && (f === "hidden.js" || !/wallet\.add\(/.test(s))));
  },
};
