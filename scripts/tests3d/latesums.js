// 🌊 THE LATE LULU AS A SYSTEM, the money (features/latelulu/sums.js, pure): five sizes of player × the first, second, third, fourth time × careful / careless / greedy, thousands of times each; and every way
// round it: borrowed worth, a loan taken the day before, everything hidden, the same way twice, a friend who buys it all back, insure + get it back.
const path = require("path"), { pathToFileURL } = require("url");
module.exports = {
  name: "latesums", node: true, fast: true, query: "",
  async run(t) {
    const R = await import(pathToFileURL(path.resolve(__dirname, "../../3d/js/features/latelulu/sums.js")).href), Z = Object.keys(R.SIZES), T = {};
    for (const z of Z) for (const y of Object.keys(R.STYLES)) T[z + y] = [0, 1, 2, 3].map(n => R.many(z, y, n));
    for (const z of Z) console.log(`      📏 ${z} (worth ${R.SIZES[z].worth.toLocaleString("en-US")}, policy ${R.face(R.SIZES[z].worth).toLocaleString("en-US")}): ${Object.keys(R.STYLES).map(y => `${y} ${T[z + y].map(m => `${m.mean} (${m.caught})`).join(", ")}`).join(" · ")}`);
    const w = z => R.SIZES[z].worth, first = z => T[z + "careful"][0].mean;
    t.check("the policy follows what she's worth: about 40,000 for an ordinary Lulu, 300,000 and more for a big one the way she can go, a million and more for the biggest; next to nothing for somebody with nothing", R.face(20000) >= 38000 && R.face(20000) <= 55000 && R.pays(R.face(700000), "ship") >= 300000 && R.pays(R.face(5000000), "ship") >= 1000000 && R.face(300) < 1500 && R.face(0) === 0);
    let up = true, slope = true; for (let v = 100, a = 0, s = Infinity; v < 5e7; v *= 1.5) { const f = R.face(v); if (f < a) up = false; const q = f / v; if (v > 6000 && q > s * 1.03) slope = false; s = q; a = f; } t.check("a slope with no top number, always a little less for the next coin", up && slope);
    t.check("careful, the first time: the great score, at every size", Z.every(z => first(z) > Math.max(900, w(z) * 0.03)), Z.map(first).join());
    t.check("careful, the second time: about even (a small part of the first)", Z.every(z => Math.abs(T[z + "careful"][1].mean) < first(z) * 0.35), Z.map(z => T[z + "careful"][1].mean).join());
    t.check("the fourth time: an expensive hobby, for everybody", Z.every(z => Object.keys(R.STYLES).every(y => T[z + y][3].mean <= 0)), Z.map(z => T[z + "careful"][3].mean).join());
    t.check("careless: less than half of careful the first time, behind when it is big; greedy loses at every size, every time", Z.every(z => T[z + "careless"][0].mean < first(z) * 0.5 && T[z + "greedy"].every(m => m.mean < 0)) && T.bigcareless[0].mean < first("big") * 0.1 && T.biggestcareless[0].mean < 0, Z.map(z => T[z + "greedy"][0].mean).join());
    t.check("every next time is worth less than the one before", Z.every(z => [1, 2, 3].every(n => T[z + "careful"][n].mean < T[z + "careful"][n - 1].mean)));
    // ── a fine row of worths: the more valuable she is, the more the first time is worth to her, with no top ──
    const row = []; for (let v = 1000; v <= 5.2e7; v *= 1.13) row.push(Math.round(v)); const C = [0, 1, 2, 3].map(n => row.map(v => R.many(v, "careful", n, {}, 5000).mean)), G = [0, 1].map(n => row.map(v => R.many(v, "greedy", n, {}, 2500).mean)), at5 = C[0][row.findIndex(v => v >= 5e6)];
    console.log(`      📏 careful, the first time: ${row.map((v, i) => [v, i]).filter(q => q[1] % 12 === 0).map(([v, i]) => `${v.toLocaleString("en-US")} → ${C[0][i].toLocaleString("en-US")}`).join(" · ")}`);
    const dip = row.filter((v, i) => i && C[0][i] < C[0][i - 1]); t.check(`${row.length} worths from 1,000 to 50 million: a richer Lulu never comes out with less`, !dip.length, dip.join()); t.check("half a million and more at 5 million", at5 >= 500000, String(at5));
    t.check("the second time about even at every one of them (within an eighth of the first), the third nothing or behind, the fourth behind", row.every((v, i) => Math.abs(C[1][i]) < C[0][i] * 0.13 && C[2][i] < C[0][i] * 0.03 && C[3][i] < 0), JSON.stringify(row.map((v, i) => [v, C[1][i], C[2][i], C[3][i]]).filter((q, i) => Math.abs(q[1]) >= C[0][i] * 0.13 || q[2] >= C[0][i] * 0.03 || q[3] >= 0))); t.check("greedy loses at every one of them, both times", G.every(g => g.every(v => v < 0)));
    // ── round it ──
    t.check("worth borrowed for an afternoon counts for nothing: the lowest of seven played days", R.steady([500, 510, 520, 530, 540, 550, 900000]) === 500 && R.steady([]) === 0);
    const loan = R.split(45000, "glick", { fresh: 20000 }), none = R.split(45000, "glick"); t.check("a loan taken just before and gone with: she's behind by it", loan.hers + 20000 < none.hers, `${loan.hers + 20000} / ${none.hers}`); t.check("old debts are paid out of it first, never below 0", R.split(1000, "lou", { debts: 5000 }).hers === 0 && R.split(45000, "lou", { debts: 5000 }).hers === 40000);
    const hide = z => R.many(z, "careful", 0, { hid: 0.9, sold: 0 }); t.check("everything hidden: caught far more often than not, and behind", Z.every(z => hide(z).caught > 0.5 && hide(z).mean < first(z)), Z.map(z => JSON.stringify(hide(z))).join());
    t.check("the same way or the same witness again: he has the page open already", R.proves(R.start({ f: 5000, n: 1, used: 1 })) >= 0.9);
    t.check("every way and everybody who collects has a price", Object.keys(R.WAYS).every(k => R.WAYS[k].x >= 1) && R.WAYS.ship.x > R.WAYS.car.x && R.WAYS.car.x > R.WAYS.swan.x && R.carX(150) < 1.3 && R.carX(2500) === 2 && R.carX(1e6) === 2 && Object.values(R.WHO).every(q => q.cut > 0 || q.sus > 0));
    // (a friend with coins of her own buys her things back for her at the auction: together they paid the room's price for what one of them had, and half of it never comes back)
    let worst = -1e9; for (let i = 0; i <= 10; i++) { const v = 10000, price = R.last(v, i / 10), home = R.split(price * R.N.auction.estate, "lou").hers; worst = Math.max(worst, home - price); } t.check("a friend who buys it all back: the two of them are behind on every lot", worst < 0, String(worst));
    t.check("a lot opens under what anybody would give, and nobody gives much more than it's worth", [1, 300, 5000, 90000].every(v => R.opens(v) <= R.last(v, 0) && R.last(v, 1) <= v * 1.06 + 1));
    t.check("proven costs more than it did to try, back with a story costs a tenth", R.fine(45000) > R.premium(45000) && R.fee(45000) === 4500);
  },
};
