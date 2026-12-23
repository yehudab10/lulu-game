// 🥂 THE GALA, pure (features/gala/rules.js + data.js, ci/gala), in Node, seconds: a quiet evening always exists · the chart decides how the
// night goes · family never fights · it only ever costs · what's remembered comes back · the words are short and keep the lines.
module.exports = {
  name: "galarules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), fs = require("fs"), dir = path.join(__dirname, "..", "..", "3d", "js", "features"), imp = f => import(url.pathToFileURL(path.join(dir, f)).href);
    const R = await imp("gala/rules.js"), D = await imp("gala/data.js"), known = k => D.CAST[k] || k === "@1" || k === "@2";

    // ── 3,000 evenings ──
    let noQuiet = 0, wrongQuiet = 0, few = 0, dup = 0, min = 99, max = 0; const kinds = {}, fam = [];
    for (let s = 1; s <= 3000; s++) {
      const E = R.evening(s, { regrets: s % 6 }), at = R.solve(E.ids, E.feuds); if (E.ids.length !== 12 || new Set(E.ids).size !== 12 || !E.ids.includes("ima")) dup++; if (E.regrets.some(r => E.ids.includes(r))) dup++;
      if (!at) { noQuiet++; continue; } const J = R.judge(E.ids, at, E.feuds, E.likes); if (R.verdict(J).kind !== "boring") wrongQuiet++; min = Math.min(min, E.feuds.length); max = Math.max(max, E.feuds.length); if (E.feuds.length < 3) few++;
      const r = R.dice(s * 7), seat = [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3].map(x => [x, r()]).sort((a, b) => a[1] - b[1]).map(a => a[0]), J2 = R.judge(E.ids, seat, E.feuds, E.likes), V = R.verdict(J2); kinds[V.kind] = (kinds[V.kind] || 0) + 1;
      if (V.spark && [V.spark.a, V.spark.b].some(k => D.CAST[k] && D.CAST[k].fam)) fam.push(s); if (R.brawlers(E.ids, seat, J2, V).some(k => D.CAST[k] && D.CAST[k].fam)) fam.push(-s);
    }
    t.check("twelve different people, Ima always, nobody both came and sent regrets", !dup, String(dup)); t.check("a quiet evening always exists, and it is boring", !noQuiet && !wrongQuiet, noQuiet + "/" + wrongQuiet); t.check(`there is something to solve (${min}–${max} quarrels)`, few < 30 && max >= 8, String(few));
    t.check("seated without thinking it usually ends in cake", (kinds.spat + kinds.brawl) / 3000 > 0.5 && kinds.boring / 3000 < 0.15, JSON.stringify(kinds)); t.check("family is never in the fight", !fam.length, fam.slice(0, 5).join());

    // ── her words can stop one fight, not two ──
    const f = (a, b, x) => ({ a, b, t: x, say: ["", ""] }), one = { bad: [f("ostrow", "zalman", 0)], grumps: [], good: [], faces: [] }, two = { bad: [f("ostrow", "zalman", 0), f("gelt", "shtark", 1)], grumps: [], good: [], faces: [] };
    t.check("a kind speech ends one quarrel, never two", R.verdict(one).kind === "spat" && R.verdict(one, { them: 2 }).kind === "brink" && R.verdict(two, { them: 3 }).kind === "brawl");
    // ── what's remembered ──
    const k = R.pair("ostrow", "zalman"), b1 = R.remember(R.verdict(one, { them: 2 }), [], 0, R.dice(1)), b2 = R.remember(R.verdict(one), ["ostrow", "zalman"], 2, R.dice(1)), b0 = R.remember(R.verdict(one), ["ostrow", "zalman"], 0, R.dice(1)); t.check("made up, or pulled out of it: it's over. Left in it: it isn't", b1[k] === -1 && b2[k] === -1 && b0[k] == null);
    const ids = ["ostrow", "zalman", "sol", "gelt"], m0 = R.relations(ids), m1 = R.relations(ids, { [k]: -1, [R.pair("sol", "gelt")]: 1 }); t.check("the next chart knows it", m0.feuds.some(x => R.pair(x.a, x.b) === k) && !m1.feuds.some(x => R.pair(x.a, x.b) === k) && m1.likes.some(x => R.pair(x.a, x.b) === k) && m1.feuds.some(x => R.pair(x.a, x.b) === R.pair("sol", "gelt")));

    // ── money: a sink, more than she thought, up to about 200,000 ──
    const all = []; for (const h of D.HALLS) for (const o of D.FOODS) for (const b of D.BANDS) for (const i of D.ICES) all.push({ hall: h.id, food: o.id, band: b.id, ice: i.id }); let bad = 0, top = 0, low = 1e9, most = 0; for (const p of all) for (let s = 1; s < 40; s++) for (const kind of ["boring", "spat", "brawl"]) { const b = R.bill(p, kind, s), n = R.raised(s, { cause: 3 }, 20); if (b.total <= R.quote(p) || b.rows.reduce((q, r) => q + r[1], 0) !== b.due || b.rows.some(r => !(r[1] >= 0))) bad++; if (n >= b.total) bad++; top = Math.max(top, b.total); low = Math.min(low, b.total); most = Math.max(most, n); }
    t.check(`always more than what was said, never a coin to her; ${low}–${top}, raises ≤ ${most}`, !bad && top > 195000 && top < 230000 && low < 2200 && most < 75, String(bad)); 
    // the auction: banging at the first silence beats waiting, and none of it is ever hers
    let sum = 0, slow = 0; const N = 6000; for (let s = 1; s <= N; s++) for (const wait of [0, 1]) { const r = R.dice(s * 3 + wait); let a = 0; for (const l of R.lots(s)) { const st = R.newLot(); for (let b = 0; b < 14; b++) { R.beat(st, r); if (!wait && st.quiet && st.bid && st.n > 1) break; } a += st.bid; if (!l.say || !l.got) bad++; } if (wait) slow += a; else sum += a + R.raised(s, { me: 2, cause: 1 }); }
    t.check("about forty for the cause, with the auction", Math.abs(sum / N - 40) < 4, String(sum / N)); t.check("he who waits is told they were only scratching", slow / N < sum / N - 24, String(slow / N)); const st = R.newLot(), r7 = R.dice(7); t.check("she can stare two people into it, not three; and bid herself", R.stare(st, r7) && R.stare(st, r7) && !R.stare(st, r7) && R.herBid(st) === st.bid && st.mine); const b0b = R.bill(all[0], "boring", 3, 0).due, b3 = R.bill(all[0], "boring", 3, 3); t.check("flowers that left in a coat are on the bill", b3.due > b0b && /coat/.test(b3.rows.at(-1)[0]));
    t.check("too soon after the last one, more of them can't come", R.regretsFor(0) > R.regretsFor(2) && R.regretsFor(2) > R.regretsFor(9) && R.regretsFor(99) === 1);

    // ── the words ──
    const lines = []; const walk = (o, p) => { if (typeof o === "string") lines.push([p, o]); else if (typeof o === "function") lines.push([p, o(200000, 100000)].map(String)); else if (o && typeof o === "object") for (const q in o) walk(o[q], p + "." + q); }; walk(D, "");
    t.check(`${lines.length} lines, none a speech`, !lines.some(([, s]) => s.length > 175), lines.filter(([, s]) => s.length > 175).map(l => l[0]).join()); const nope = /\b(bless|pray|torah|rabbi|god|orphan|hospital|cancer|poor (people|child)|starv)/i; t.check("nothing holy, nobody in need", !lines.some(([, s]) => nope.test(s)), lines.filter(([, s]) => nope.test(s)).map(l => l.join(": ")).join(" | "));
    t.check("every quarrel and every friendship is between people who can come, with its words", D.FEUDS.every(x => known(x[0]) && known(x[1]) && x[2] && x[3] && x[4]) && D.LIKES.every(x => known(x[0]) && known(x[1]) && x[2])); t.check("nobody is asked to sit at a table that isn't there", Object.values(D.CAST).every(c => !c.not || D.TABLES.some(x => x.id === c.not[0])));
  },
};
