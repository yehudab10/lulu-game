// 🚓 the station's arithmetic, in Node (features/iltrouble/rules.js + data.js): who reads the judge wins, who shouts loses; nobody honest ever sees the airport; the words keep the lines.
module.exports = {
  name: "iltroublerules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), b = path.join(__dirname, "..", "..", "3d", "js", "features", "iltrouble"), imp = f => import(url.pathToFileURL(path.join(b, f)).href), R = await imp("rules.js"), D = await imp("data.js"), T = D.TUNE;
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const [w, k] of [["selling Row A of a free beach", "beach"], ["falafel with no paper", "stand"], ["an extra floor", "building"], ["a potato stamp", "paper"], ["parking a scooter on the tram", "road"], ["ran into six people", "bump"], ["stealing a recipe", "spy"], ["being herself", "any"]]) t.check(`"${w}" → ${k}`, R.kindOf(w) === k);
    t.check("a caller's own kind wins", R.kindOf("a chair", "spy") === "spy"); t.check("fines stay talkable", R.fineOf() === T.fine.cost && R.fineOf(5) === T.fine.min && R.fineOf(99999) === T.fine.max && R.fineOf("x") === T.fine.cost);
    const g = R.simulate("good", 6000, rnd), p = R.simulate("plain", 6000, rnd), l = R.simulate("loud", 6000, rnd), f = x => `${(x.free * 100).toFixed(0)}/${(x.half * 100).toFixed(0)}/${(x.full * 100).toFixed(0)}`;
    t.check(`she who listens wins (${f(g)}), a guess sometimes (${f(p)}), shouting loses (${f(l)})`, g.free > 0.85 && p.free > 0.02 && p.free < 0.25 && l.full > 0.75);
    const M = D.MOODS; t.check("every mood has something it loves and something it hates (or shrugs at)", Object.values(M).every(m => Math.max(...D.STYLES.map(k => m.like[k])) === 2 && Math.min(...D.STYLES.map(k => m.like[k])) <= 0));
    const ids = new Set(); let ok = true; for (const L of Object.values(D.POINTS)) for (const q of L) { if (ids.has(q.id) || !D.STYLES.includes(q.weak) || !D.STYLES.every(k => q.a[k])) ok = false; ids.add(q.id); } t.check(`${ids.size} points, each with four answers and a hole in it`, ok);
    const a = R.pointsFor("beach", [], rnd), bb = R.pointsFor("beach", a.map(q => q.id), rnd); t.check("next time she makes other points where she can", bb.filter(q => a.some(z => z.id === q.id)).length <= 1 && new Set(a.map(q => q.id)).size === 3);
    t.check("the same song twice is worth less", R.score({ mood: "bored", style: "cheek", used: ["cheek"] }).n < R.score({ mood: "bored", style: "cheek" }).n && R.score({ mood: "bored", style: "cheek", worn: ["cheek"] }).n < 2);
    // ── the airport ──
    const run = (acts, gapH) => { let w = 0, wt = 0, now = 1, top = 0; for (let i = 0; i < 40; i++) { for (const y of acts) { w = R.wearyAdd(w, wt, now, y); wt = now; top = Math.max(top, w); } now += gapH * 3600e3; } return R.stageOf(top); };
    t.check("caught twice an hour and always made good: never the plane", run(["caught", "scrubbed"], 0.5) < 3); t.check("caught over and over, paying up: only a regular who hurries", run(["caught", "free"], 1) < 3); t.check("walking out on them again and again: the airline", run(["caught", "slipped"], 0.5) === 3); t.check("…and it fades", R.stageOf(R.wearyNow(9, 1, 1 + 72 * 3600e3)) === 0);
    // ── the cake ──
    t.check("the cake gets tighter, never impossible", [0, 1, 3, 9, 50].every((n, i, A) => { const q = R.cakeBeats(n), z = i ? R.cakeBeats(A[i - 1]) : q; return q.sing <= z.sing && q.sing >= 1.7 && q.warn >= 0.45; }));
    // ── the words ──
    const all = JSON.stringify(D); t.check("no weapon, no war, no politics, nothing holy, nobody arrested by a soldier", !/\b(gun|rifle|weapon|bomb|terror|border|war|army|gaza|palestin|arab|minister|knesset|kotel|torah|siddur|prayer)\b/i.test(all));
    t.check("the people on the bench: a name, a hello, something true to say, and what it does to her", D.BENCH.length >= 5 && D.BENCH.every(q => q.name && q.hi.length && q.got && q.fact && q.hit)); t.check("whoever signs has something to ask, three times", D.FRIENDS.every(q => q.asks.length >= 3 && q.comes.length && q.again.length)); t.check("the switch is on", D.SWITCH.on === true);
  },
};
