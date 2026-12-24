// 🐐 KUGEL ACRES — the pure rules of her pen (features/farm/rules.js + data.js, ci/farm), in Node.
//   • the save mends itself (unknown kinds, the caps, silly numbers)
//   • her animals grow over REAL days; only grown hens lay; one day's eggs wait, they never pile up or spoil
//   • NO WALL, ONLY HENS (golden rule 5 by economics, ci/limits): full price up to PEN.dayCap a day, then half price; a day
//     pays ≤ dayCap + a basket at half — and a week never more than the eggs that existed (the basket + what hens laid)
//   • Shabbos / Yom Tov: nothing to collect, the stand is shut, nothing is lost
//   • the petting zoo is a sink: feed costs ≥ 1, nothing else in the data pays
//   • the wire form of her pen: a few characters, round-trips, never trusts the sender
module.exports = {
  name: "farmrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "farm");
    const imp = f => import(url.pathToFileURL(path.join(base, f)).href);
    const R = await imp("rules.js"), D = await imp("data.js"), P = D.PEN;

    t.check("ON for the web AND in the iPhone app in the source (SWITCH.app true since 2026-12-13, the owner's word)", D.SWITCH.on === true && D.SWITCH.app === true);
    t.check("every kind has a price > 0, real days to grow, a cap", Object.values(P.kinds).every(K => K.price > 0 && K.growDays >= 1 && K.max >= 1 && K.max <= P.max));
    t.check("every kind has enough picked names for its cap, no doubles", Object.keys(P.kinds).every(k => P.names[k].length >= P.kinds[k].max && new Set(P.names[k]).size === P.names[k].length));
    t.check("the cap is small: ≤ 80 coins a real day (≈ the four minutes it takes), and a full pen can't even reach it by much", P.dayCap > 0 && P.dayCap <= 80 && P.kinds.chick.max * P.kinds.chick.eggs * P.eggPrice <= P.dayCap);
    t.check("a chick pays itself back in ≥ 2.5 real days", P.kinds.chick.price / (P.kinds.chick.eggs * P.eggPrice) >= 2.5);
    t.check("the petting zoo is a sink: feed costs ≥ 1 coin; no pay / reward field in the zoo's numbers", D.ZOO.feedPrice >= 1 && !/\b(pay|reward|coins|sell)\b/.test(Object.keys(D.ZOO).join(" ")));

    // ── the save mends itself ──
    const bad = R.mend({ list: [{ k: "dragon" }, { k: "chick", n: 99, d: -5 }, { k: "kid" }, { k: "kid" }, { k: "chick" }, { k: "chick" }, { k: "chick" }, { k: "chick" }], basket: 1e9, sold: { d: 3, c: 1e9 }, tot: "x" });
    t.check("mend: unknown kinds go, one goat kid at most, the pen's cap holds", bad.list.length === P.max && bad.list.filter(a => a.k === "kid").length === 1 && !bad.list.some(a => a.k === "dragon"));
    t.check("mend: numbers back in range", bad.basket === P.basket && bad.sold.c === P.dayCap + P.basket * P.eggPrice && bad.tot.eggs === 0 && bad.list[0].n < P.names.chick.length && bad.list[0].d === 0);
    t.check("mend: nonsense → a blank pen", R.mend(null).list.length === 0 && R.mend("x").basket === 0);

    // ── getting animals ──
    const S = R.blank(), D0 = 20000;
    t.check("unknown kind refused; too few coins → poor, with the price", R.canAdd(S, "cow").why === "unknown" && R.canAdd(S, "chick", 5).why === "poor" && R.canAdd(S, "chick", 5).price === P.kinds.chick.price);
    const c1 = R.add(S, "chick", D0), c2 = R.add(S, "chick", D0), k1 = R.add(S, "kid", D0);
    t.check("each gets its own picked name", R.nameOf(c1) !== R.nameOf(c2) && P.names.kid.includes(R.nameOf(k1)));
    t.check("a second goat kid is refused (one at most)", R.canAdd(S, "kid", 1e6).why === "kind" && R.add(S, "kid", D0) === null);
    R.add(S, "chick", D0, "store");
    t.check(`the pen holds ${P.max}; the next is refused`, S.list.length === P.max && R.canAdd(S, "chick", 1e6).why === "full" && R.add(S, "chick", D0) === null);
    t.check("a chick from the pet store is marked", S.list[3].from === "store");

    // ── growing over real days ──
    t.check("day 0: chicks, no eggs", R.stage(c1, D0).kind === "chick" && R.waiting(S, D0) === 0 && R.hens(S, D0).length === 0);
    t.check("the day before grown: still a chick", R.stage(c1, D0 + P.kinds.chick.growDays - 1).kind === "chick" && R.stage(c1, D0 + P.kinds.chick.growDays - 1).left === 1);
    const D1 = D0 + P.kinds.chick.growDays;
    t.check("grown: hens — and the goat kid takes longer", R.stage(c1, D1).kind === "hen" && R.stage(k1, D1).kind === "kid" && R.stage(k1, D0 + P.kinds.kid.growDays).kind === "goat");
    t.check("a clock set BACK never un-grows into negative days", R.stage(c1, D0 - 9).days === 0);

    // ── eggs ──
    t.check("three hens → three eggs waiting", R.waiting(S, D1) === 3);
    t.check("collect: into the basket, the nests are empty for today", R.collect(S, D1) === 3 && S.basket === 3 && R.waiting(S, D1) === 0 && R.collect(S, D1) === 0);
    t.check("skipped days don't pile up: after a week away, one day's eggs", R.waiting(S, D1 + 7) === 3);
    const q = R.quote(S, D1);
    t.check("the stand's quote: eggs × the price", q.eggs === 3 && q.coins === 3 * P.eggPrice);
    const s1 = R.sell(S, D1);
    t.check("sell: paid, the basket is empty, today's total is kept", s1.coins === 3 * P.eggPrice && S.basket === 0 && R.soldToday(S, D1) === s1.coins && R.sell(S, D1).coins === 0);

    // ── Shabbos / Yom Tov ──
    const rest = d => d === D1 + 1;
    t.check("a rest day: nothing to collect, the stand is shut", R.waiting(S, D1 + 1, rest) === 0 && R.collect(S, D1 + 1, rest) === 0 && R.quote(S, D1 + 1, rest).why === "rest" && R.sell(S, D1 + 1, rest).coins === 0);
    t.check("…and nothing is lost: the day after, the eggs are there", R.waiting(S, D1 + 2, rest) === 3);

    // ── THE HARD DAILY CAP: brute force ──
    let worst = 0, weekWorst = 0, neg = false, basketOver = false, eggsOver = false;
    let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let run = 0; run < 300; run++) {
        const T = R.blank(); let day = 30000, week = 0, laid = 0;
        // (the most generous start: a full pen of grown hens, a full basket carried in)
        for (let i = 0; i < P.max; i++) R.add(T, "chick", day - 50);
        T.basket = P.basket;
        for (let d = 0; d < 7; d++, day++) {
            let today = 0;
            for (let step = 0; step < 40; step++) {
                const r = rnd();
                if (r < 0.4) laid += R.collect(T, day);
                else if (r < 0.8) { const s = R.sell(T, day); today += s.coins; if (s.coins < 0) neg = true; }
                else if (r < 0.9) R.add(T, rnd() < 0.5 ? "chick" : "kid", day);
                else R.mend(T);
                if (T.basket > P.basket) basketOver = true;
            }
            worst = Math.max(worst, today); week += today;
        }
        weekWorst = Math.max(weekWorst, week); if (week > (P.basket + laid) * P.eggPrice) eggsOver = true;
    }
    const dayTop = P.dayCap + R.overCoins(0, P.basket * 8);
    t.check(`NO WALL: 300 random weeks, never more than ${P.dayCap} + eight baskets past the room (${dayTop}) in a day (worst ${worst})`, worst <= dayTop, `worst day ${worst}`);
    { const pr = Array.from({ length: 30 }, (_, k) => R.overPrice(k));
      t.check(`MORE NEVER MAKES LESS: past the room each egg fetches ${pr.slice(0, 6).map(p => p.toFixed(2)).join(", ")} … ${pr[29]} — ≥ 80 % of the one before, never under ${P.halfPrice}`, pr.every((p, i) => p >= P.halfPrice && (!i || p >= 0.8 * pr[i - 1] - 1e-9))); }
    t.check(`…a week never pays more than the eggs that existed (worst ${weekWorst}): the hens are the limit, not a counter`, !eggsOver && weekWorst <= (P.basket + 7 * P.max * P.kinds.chick.eggs) * P.eggPrice);
    { const Q = R.blank(); Q.basket = P.basket; const s = R.sell(Q, 5); t.check(`a full basket in one go: ${s.eggs} eggs for ${s.coins} (${P.dayCap / P.eggPrice} at full, ${s.half} past the room, gently cheaper) — nothing left behind`, s.eggs === P.basket && s.coins === P.dayCap + R.overCoins(0, P.basket - P.dayCap / P.eggPrice) && Q.basket === 0); }
    t.check("never a negative sale, the basket never over its size", !neg && !basketOver);
    const E = R.blank(); E.basket = 0;
    t.check("no hens, an empty basket: the stand pays nothing", R.sell(E, 1).coins === 0 && R.quote(E, 1).why === "empty");
    const L = R.blank(); for (let i = 0; i < P.max; i++) R.add(L, "chick", 0);
    let month = 0; for (let d = 100; d < 130; d++) { R.collect(L, d); month += R.sell(L, d).coins; }
    t.check("a perfect month (every day, a full pen of hens): exactly hens × eggs × the price × 30", month === P.max * P.kinds.chick.eggs * P.eggPrice * 30 && month <= 30 * P.dayCap, `month ${month}`);

    // ── visits (Yankel's "where have you been") ──
    const V = R.blank();
    t.check("the first visit ever, then the same day, then four days on", R.visit(V, 500) === -1 && R.visit(V, 500) === 0 && R.visit(V, 504) === 4 && V.visits === 2);

    // ── the wire ──
    const w = R.toWire(S, D1);
    t.check("her pen in ≤ 8 characters, round-trips", w.length <= 8 && R.fromWire(w).length === S.list.length && R.fromWire(w)[0].kind === "hen" && R.fromWire(w).some(a => a.kind === "kid"), w);
    t.check("fromWire never trusts the sender (junk, too many, two goats, a long string)", R.fromWire("zz9!!").length === 0 && R.fromWire("h0h1h2h3h4h5h6").length <= P.max && R.fromWire("g0g1k2").length === 1 && R.fromWire("h9".repeat(500)).length <= P.max && R.fromWire(null).length === 0);

    // ── her pen on the relay (there when she isn't) ──
    const row = R.toRow(S);
    t.check("her pen as one row: kind, picked-name index, the day — no free text, the relay's own shape", R.ROW_RE.test(row) && row.length <= 47 && row.split(",").length === S.list.length, row);
    const back = R.fromRow(row, D1);
    t.check("…and back: the same animals, by name, grown by the VIEWER's day", back.length === S.list.length && back.every((a, i) => a.name === R.nameOf(S.list[i]) && a.kind === R.stage(S.list[i], D1).kind), JSON.stringify(back));
    t.check("a chick is a chick today and a hen three real days on", R.fromRow("c0.5000", 5000)[0].kind === "chick" && R.fromRow("c0.5000", 5000 + P.kinds.chick.growDays)[0].kind === "hen" && R.fromRow("k0.5000", 5000 + P.kinds.kid.growDays)[0].kind === "goat");
    t.check("fromRow never trusts the relay: junk, free text, five animals, two goats, a day in the future, a name off the list",
      R.fromRow("hello", 9000).length === 0 && R.fromRow("c0.5000,<b>", 9000).length === 0 && R.fromRow("c0.5000,c1.5000,c2.5000,c3.5000,c4.5000", 9000).length === 0
      && R.fromRow("k0.5000,k1.5000", 9000).length === P.kinds.kid.max && R.fromRow("c0.9999", 9000)[0].d === 9000 && typeof R.fromRow("c9.5000", 9000)[0].name === "string" && R.fromRow(null, 9000).length === 0 && R.fromRow({}, 9000).length === 0);
    const many = Array.from({ length: 12 }, (_, i) => ({ u: "player" + i, w: "c" + (i % 5) + ".5000" }));
    t.check("THE CAP K: twelve rows → six pens; three on a weak phone", R.pickPens(many, 9000).length === 6 && R.pickPens(many, 9000, { max: 3 }).length === 3);
    t.check("pickPens: never her own name, never one who is here live, never the same player twice, never an empty or junk row or a name that isn't one",
      R.pickPens([{ u: "Lulu", w: "c0.5000" }, { u: "miri", w: "c0.5000" }, { u: "Miri", w: "c1.5000" }, { u: "<img>", w: "c0.5000" }, { u: "ok_name", w: "" }, { u: "fine", w: "zz" }, null, 7, { u: "Dov", w: "k0.5000" }], 9000, { skip: ["lulu"] }).map(p => p.u).join() === "miri,Dov"
      && R.pickPens("no", 9000).length === 0 && R.pickPens(null, 9000).length === 0);
    t.check("an empty pen is the empty row (the relay forgets her)", R.toRow(R.blank()) === "");
  },
};
