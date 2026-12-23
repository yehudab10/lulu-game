// 😈 THE EVIL SCHEMES' ARITHMETIC AND WORDS, pure (features/evil/rules.js + the data; roadmap 98), in Node, seconds.
//   one careful scheme may pay a little, under the honest hour it costs; nobody lives off it; the greedier the surer the end; every line is whole and short
module.exports = {
  name: "evilrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url"), dir = path.join(__dirname, "..", "..", "3d", "js", "features");
    const imp = f => import(url.pathToFileURL(path.join(dir, f)).href);
    const R = await imp("evil/rules.js"), D = await imp("evil/data.js"), T = D.TUNE, X = { cure: (await imp("evil/cure.js")).CURE, holes: (await imp("evil/holes.js")).HOLES, loans: (await imp("evil/loans.js")).LOANS, aunts: (await imp("evil/aunts.js")).AUNTS, geese: (await imp("evil/geese.js")).GEESE, cells: (await imp("evil/cells.js")).CELLS, balloons: (await imp("evil/balloons.js")).BALLOONS, potatoes: (await imp("evil/potatoes.js")).POTATOES, retreat: (await imp("evil/retreat.js")).RETREAT }, SIT = (await imp("evil/loans.js")).SITTERS, G = (await imp("evil/gesheft.js")).GESHEFT;

    // ── the money ──
    const bar = D.BAR.hour, POL = [[1, 30, 0], [1, 90, 0], [2, 45, 0], [2, 60, 0], [2, 60, 1], [2, 75, 1], [3, 30, 0], [3, 45, 1], [4, 25, 0], [5, 14, 0]].map(([greed, beats, turn]) => ({ greed, beats, turn: !!turn }));
    for (const kind of Object.keys(X)) {
      const one = POL.flatMap(p => [true, false].map(sells => R.simulate(Object.assign({ kind, sells, careers: 120 }, p)))), farm = POL.flatMap(p => [true, false].map(sells => R.simulate(Object.assign({ kind, sells, careers: 30, runs: 12 }, p))));
      const best = Math.max(...one.map(o => o.mean)), clean = Math.max(...one.map(o => o.best));
      t.check(`${kind}: one careful scheme, closed in time, may pay (${Math.round(best)}) and never what an honest hour does (${bar})`, best > 0 && best < bar);
      t.check(`${kind}: the best run anybody ever had (${Math.round(clean)}) is under four honest hours`, clean > bar && clean < 4 * bar);
      t.check(`${kind}: one after the other LOSES, however she plays it (the best of ${farm.length} ways: ${Math.round(Math.max(...farm.map(f => f.mean)))} in twelve)`, farm.every(f => f.mean < 0));
    }
    const never = [1, 2, 3, 4, 5].map(greed => R.simulate({ greed, beats: 0, sells: false, careers: 200 }));
    t.check("nobody gets away with never closing", never.every(n => !n.ends.closed && (n.ends.raid || 0) + (n.ends.mob || 0) === 200));
    const life = g => { let n = 0; for (let c = 0; c < 200; c++) { const r = R.blank("cure", "life" + c); r.greed = g; for (; ;) { if (!r.stock) r.stock = T.batch; n++; if (R.beat(r).end) break; } } return n / 200; }, L = [1, 2, 3, 4, 5].map(life);
    t.check(`every notch of the dial ends it sooner (${L.map(n => Math.round(n)).join(" > ")} customers)`, L.every((n, i) => !i || n < L[i - 1]));
    const at = (g, o) => R.takeNow(Object.assign(R.blank("cure", "x"), { greed: g }, o));
    t.check("…and pays more a customer; the second act too", [2, 3, 4, 5].every(g => at(g) > at(g - 1)) && at(2, { turn: 1 }) > at(2));
    t.check("fewer walk in the more have been had, gently, and never nobody", (() => { let p = 1; for (let n = 1; n < 900; n++) { const c = R.crowd(n); if (c > p || c < p * 0.95 || c < T.floor) return false; p = c; } return true; })());
    // ── what she can do about it ──
    const r = R.blank("loans", "y"); Object.assign(r, { anger: 50, heat: 50, gross: 800, till: 100, taken: 700 });
    t.check("money back costs and calms; blaming them costs nothing and doesn't", R.answer(r, "refund") === T.visit.refund && r.anger < 50 && (r.anger = 50, R.answer(r, "blame") === 0) && r.anger > 50);
    t.check("a basket: dearer and more dangerous every time; it may be evidence", (() => { const c = R.giftCost(r), k = R.giftRisk(r), h = r.heat; const good = R.gift(r, 0.99); const h2 = r.heat; const bad = R.gift(r, 0); return good && h2 < h && !bad && r.heat > h2 && R.giftCost(r) > c && R.giftRisk(r) > k; })());
    t.check("giving it all back is always there: the till first, then her pocket", R.sorryCost(r) === Math.round(800 * T.sorry) - 100 && R.sorryCost(R.blank("cure", "z")) === 0);
    t.check("…and only that makes the town forget", R.nameAfter(3, "sorry") < 3 && ["raid", "mob", "closed", "sold"].every(h => R.nameAfter(3, h) > 3));

    // ── the words ──
    const lines = [], add = (id, l) => { if (typeof l === "string") lines.push([id, l]); else if (Array.isArray(l)) l.forEach(x => add(id, x)); else if (l && typeof l === "object") for (const k in l) if (!/^(id|key|colors|pal|plate|icon|emoji|step)$/.test(k)) add(id + "." + k, l[k]); };
    for (const id in X) add(id, X[id]); add("gesheft", G); add("sitters", SIT.map(({ say, spill, end }) => ({ say, spill, end }))); add("court", D.COURT.map(({ cop, lulu, arg, prosecutor, judge }) => ({ cop, lulu, arg, prosecutor, judge })));
    const long = lines.filter(([k, l]) => l.length > (/turn\.ask|scene|ends\.\w+\.text|sold\.ask/.test(k) ? 260 : 175));
    t.check(`${lines.length} lines, none of them a speech`, !long.length, long.map(([k, l]) => `${k} ${l.length}`).join(" | "));
    const whole = Object.entries(X).filter(([, x]) => !(x.signs.length === 5 && x.subs.length === 5 && x.dial.length === 5 && x.visitors.length >= 6 && x.visitors.every(v => v.open && /^npc(Man|Woman)$/.test(v.key)) && ["refund", "sorry", "blame", "sell"].every(k => x.again[k]) && x.tenant && x.detective.a.length === 3 && x.detective.r.length === 3 && x.detective.bad && x.letter.length === 4 && x.song.length === 4 && ["raid", "mob", "sold", "closed", "sorry"].every(h => x.ends[h] && x.ends[h].text && x.ends[h].plate.length === 2)));
    t.check("every scheme is whole: five signs, five notches, six grown-ups who come back, a letter, a song, five ends", !whole.length, whole.map(w => w[0]).join());
    const off = lines.filter(([, l]) => /\b(rabbi|shul|synagogue|torah|mitzvah|tzedakah|god|hashem|kosher|child|children|kid|kids|baby seat|blood|gun|knife|kill|dead)\b/i.test(l));
    t.check("no holy thing, no child, nothing bloody in any of it", !off.length, off.map(([k, l]) => `${k}: ${l}`).join(" | "));
    const FED = await imp("fedprison/rules.js");
    t.check("the court knows every charge; wire fraud is federal, a hole in the road and a goose aren't", Object.values(D.CHARGE).every(c => D.COURT.some(q => q.key === c && q.weight && q.arg)) && FED.isFederal(D.CHARGE.cure) && FED.isFederal(D.CHARGE.loans) && FED.isFederal(D.CHARGE.aunts) && FED.isFederal(D.CHARGE.retreat) && !FED.isFederal(D.CHARGE.cells) && !FED.isFederal(D.CHARGE.holes) && !FED.isFederal(D.CHARGE.geese));
  },
};
