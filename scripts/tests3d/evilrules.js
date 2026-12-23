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
    // (the owner, 2026-12-23: money jobs that lose on average "are too strict". Three players over twelve schemes in a row:)
    const bar = D.BAR.hour, W = Object.fromEntries(Object.entries(R.PLAYERS).map(([k, p]) => [k, R.simulate(Object.assign({}, p, { runs: 12, careers: 200 }))])), n = k => Math.round(W[k].per);
    const cost = bar * 20 / 60;      // (her own hands in one scheme: four crates / holes / couches, the till, whoever comes back: about 20 minutes)
    t.check(`the careful one comes out clearly ahead: ${n("careful")} a scheme, more than the ~${Math.round(cost)} her 20 minutes would have made honestly, less than an honest hour (${bar})`, W.careful.per > cost * 1.5 && W.careful.per < bar);
    t.check(`the careless one about even: ${n("careless")} a scheme`, Math.abs(W.careless.per) < 120);
    t.check(`the greedy one loses: ${n("greedy")} a scheme`, W.greedy.per < -300);
    t.check(`a bust hurts, and never eats what two careful schemes made (${Math.round(W.careless.bust)} · ${Math.round(W.greedy.bust)})`, [W.careless, W.greedy].every(w => w.bust > 300 && w.bust < 2 * W.careful.per));
    t.check("…it is still a gamble: even the careful one is caught now and then", W.careful.ends.raid > 0);
    const care = o => R.simulate(Object.assign({}, R.PLAYERS.careful, { runs: 12, careers: 120 }, o)).per;
    t.check("each part of being careful is worth something: paying people back, other kinds, lying low, closing in time", [{ refund: 0 }, { kinds: ["cure"] }, { gap: 0 }, { beats: 0, wary: 9, sells: false }].every(o => care(o) < W.careful.per - 50));
    t.check(`three at once make more than one, but not three times as much (${Math.round(3 * care({ others: 2 }))} against ${n("careful")})`, 3 * care({ others: 2 }) > W.careful.per && 3 * care({ others: 2 }) < 3 * W.careful.per);
    for (const kind of Object.keys(X)) { const one = [[1, 90, 0], [2, 60, 0], [2, 60, 1], [3, 30, 0], [4, 25, 0]].map(([greed, beats, turn]) => R.simulate({ kind, greed, beats, turn: !!turn, careers: 120 })); t.check(`${kind}: one scheme pays under an honest hour (${Math.round(Math.max(...one.map(o => o.mean)))}), the luckiest under four`, one.every(o => o.mean > 0 && o.mean < bar && o.best < 4 * bar)); }
    t.check("no hands, no money: an untouched shop runs dry", (() => { const r = R.blank("cure", "idle"); r.stock = 4; for (let i = 0; i < 200; i++) R.beat(r); return r.beats === 200 && r.gross < 200; })());
    const never = [1, 2, 3, 4, 5].map(greed => R.simulate({ greed, beats: 0, sells: false, careers: 200 }));
    t.check("nobody gets away with never closing", never.every(n => !n.ends.closed && (n.ends.raid || 0) + (n.ends.mob || 0) === 200));
    const life = g => { let n = 0; for (let c = 0; c < 200; c++) { const r = R.blank("cure", "life" + c); r.greed = g; for (; ;) { if (!r.stock) r.stock = T.batch; n++; if (R.beat(r).end) break; } } return n / 200; }, L = [1, 2, 3, 4, 5].map(life);
    t.check(`every notch of the dial ends it sooner (${L.map(n => Math.round(n)).join(" > ")} customers)`, L.every((n, i) => !i || n < L[i - 1]));
    const at = (g, o) => R.takeNow(Object.assign(R.blank("cure", "x"), { greed: g }, o));
    t.check("…and pays more a customer; the second act too", [2, 3, 4, 5].every(g => at(g) > at(g - 1)) && at(2, { turn: 1 }) > at(2));
    t.check("fewer walk in the more have been had, gently, and never nobody", (() => { let p = 1; for (let n = 1; n < 900; n++) { const c = R.crowd(n); if (c > p || c < p * 0.95 || c < T.floor) return false; p = c; } return true; })());
    // ── what she can do about it ──
    const r = R.blank("loans", "y"); Object.assign(r, { anger: 50, heat: 50, gross: 800, till: 100, taken: 700 });
    t.check("money back costs, calms, and keeps it out of the file; blaming them costs nothing and does neither", R.answer(r, "refund") === T.visit.refund && r.anger < 50 && r.heat < 50 && (r.anger = r.heat = 50, R.answer(r, "blame") === 0) && r.anger > 50 && r.heat > 50);
    t.check("a basket: dearer and more dangerous every time; it may be evidence", (() => { const c = R.giftCost(r), k = R.giftRisk(r), h = r.heat; const good = R.gift(r, 0.99); const h2 = r.heat; const bad = R.gift(r, 0); return good && h2 < h && !bad && r.heat > h2 && R.giftCost(r) > c && R.giftRisk(r) > k; })());
    t.check("giving it all back is always there: the till first, then her pocket", R.sorryCost(r) === Math.round(800 * T.sorry) - 100 && R.sorryCost(R.blank("cure", "z")) === 0);
    const N = (id, how, paid) => R.nameAfter({ name: 2, kinds: { cure: 2 } }, id, how, paid);
    t.check("…and only that makes the town forget at once", N("cure", "sorry").kinds.cure === 0 && N("cure", "sorry").name < 2 && ["raid", "mob", "closed", "sold"].every(h => N("cure", h).name > 2 && N("cure", h).kinds.cure > 2));
    t.check("…it knows her for THAT kind; another kind is another crowd; paying people back and lying low help", R.known(N("cure", "raid"), "cure") > R.known(N("cure", "raid"), "holes") && R.known(N("cure", "raid", 1), "cure") < R.known(N("cure", "raid"), "cure") && R.known(R.lieLow({ name: 1, kinds: { cure: 1 } }, 3), "cure") === 0);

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
