// 🧆 THE FALAFEL WAR, pure (features/ilstreet/rules.js + data.js + lines.js), in Node, seconds: what an order is worth · a good
// hour there is about a good hour at home · careful ahead, careless about even, greedy loses (golden rule 5) · more never makes
// less · the words: nobody's a joke about Jews or money, every branch has something to say.
module.exports = {
  name: "ilfalafelrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), imp = f => import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", f)).href);
    const R = await imp("ilstreet/rules.js"), D = await imp("ilstreet/data.js"), L = await imp("ilstreet/lines.js"), B = await import(url.pathToFileURL(path.join(__dirname, "..", "money-benchmark.mjs")).href);
    const o = { balls: 3, want: ["tahini", "pickle"], no: "harissa" };
    t.check("a perfect pita is 1, nothing in it is under the line he hands it back at", R.scoreOrder(o, { balls: 3, tops: { tahini: 1, pickle: 1 } }) === 1 && R.scoreOrder(o, { balls: 3, tops: {} }) < D.SHIFT.back);
    t.check("the one thing he said NO to ruins it; an extra only dents it", R.scoreOrder(o, { balls: 3, tops: { tahini: 1, pickle: 1, harissa: 1 } }) <= 0.5 && R.scoreOrder(o, { balls: 3, tops: { tahini: 1, pickle: 1, chips: 1 } }) > 0.75);
    t.check("a dropped ball isn't the end of the world", R.scoreOrder(o, { balls: 2, tops: { tahini: 1, pickle: 1 } }) > 0.89);
    let bad = 0; for (let i = 0; i < 4000; i++) { const q = R.makeOrder(i % 9); if (!q.want.length || q.want.length > 4 || new Set(q.want).size !== q.want.length || (q.no && q.want.includes(q.no)) || q.balls < 3 || q.balls > 4) bad++; } t.check("4,000 orders: every one can be made, nobody asks for what he says no to", bad === 0, String(bad));
    // ── the honest shift ──
    const bar = (await B.bench()).bar, h = { c: R.honestHour("careful"), l: R.honestHour("careless") };
    t.check(`a careful hour of shifts ${Math.round(h.c)} is about a good hour at home (${bar}: 0.9 … 1.4 of it)`, h.c > 0.9 * bar && h.c < 1.4 * bar); t.check(`a careless one ${Math.round(h.l)} earns under two thirds of a careful one`, h.l < h.c * 0.66 && h.l > 0);
    t.check(`the street fills up: the second hour ${Math.round(R.honestHour("careful", 1))} is thin, never nothing`, R.honestHour("careful", 1) < h.c / 2 && R.honestHour("careful", 1) > 0);
    let tot = 0, less = 0; for (let n = 0; n < 40; n++) { const p = R.honestShift("careful", n, 400); if (p < 0) less++; tot += p; } t.check("one more shift never makes less", less === 0 && tot > 0);
    // ── the side business ──
    const S = Object.fromEntries(["careful", "careless", "greedy"].map(w => [w, R.sideRun(w, bar)])); t.check(`secrets, a job on average: careful ${S.careful.perJob.toFixed(0)}, careless ${S.careless.perJob.toFixed(0)}, greedy ${S.greedy.perJob.toFixed(0)}`, S.careful.perJob > 20 && S.careless.perJob < 25 && S.careless.perJob > -80 && S.greedy.perJob < 0);
    t.check(`it comes out ${(S.careful.out * 100).toFixed(0)} % of the time for her, ${(S.greedy.out * 100).toFixed(0)} % for the greedy`, S.careful.out < 0.1 && S.greedy.out > 0.4); t.check("he never takes more than she has", R.clawback(500, 120) === 120 && R.clawback(80, 500) === 80 && R.clawback(80, 0) === 0);
    // ── her own stand ──
    const W = Object.fromEntries(["careful", "careless", "greedy"].map(w => [w, R.ownRun(w)])); t.check(`her own stand, a shift: careful ${W.careful.toFixed(0)}, careless ${W.careless.toFixed(0)}, greedy ${W.greedy.toFixed(0)}`, W.careful > R.honestShift("careful") && W.careless < W.careful / 2 && W.greedy < 0);
    t.check("without the paper it's a worse idea, not an impossible one", R.ownRun("careful", { paper: false }) < W.careful && R.ownRun("careful", { paper: false }) > 0); t.check("a dearer pita, fewer people", D.OWN.prices.every((p, i, a) => !i || R.ownCrowd(p) <= R.ownCrowd(a[i - 1])));
    // ── the words ──
    const all = []; const walk = x => { if (typeof x === "string") all.push(x); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === "object") Object.values(x).forEach(walk); }; walk(L);
    t.check(`${all.length} lines; both brothers have a word for everything`, all.length > 220 && ["open", "miss", "all", "good", "bad"].every(k => ["s", "r", "o"].every(w => L.WORK[w][k].length)) && [L.MEET, L.TALE, L.SWAP.offer, L.SPY.offer, L.SPY.report, L.SPY.twice, L.FOUND.one, L.FOUND.banned, L.OWN.sell, L.PEACEFUL].every(q => q.s && q.r)); const off = all.filter(s => /\b(cheap|stingy|greedy|jew|arab|army|border|kill)\b/i.test(s)); t.check("nothing in them that shouldn't be there", !off.length, off.join(" | "));
    t.check("the last line anybody says about the salt is their mother's", L.PEACE[0][0] === "m" && L.PEACE[L.PEACE.length - 1][0] === "m" && L.PEACE.some(p => p[0] === "m" && /MORE SALT/.test(p[1])));
  },
};
