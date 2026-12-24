// 💼 THE BIG JOBS, pure (features/bigjobs/rules.js + data.js, ci/bigjobs), in Node, seconds: what a job pays for how it went · who needs her and when ·
// the three players over a long run, against an honest hour · the crooked shortcuts never beat doing it · the words keep the lines.
module.exports = {
  name: "bigjobsrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), imp = f => import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", f)).href);
    const R = await imp("bigjobs/rules.js"), D = await imp("bigjobs/data.js"), die = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
    const HONEST = 894 / 60;                        // coins an ordinary honest minute makes (scripts/money-benchmark.mjs)

    // ── the pay ──
    let up = true; for (let q = 0; q < 1; q += 0.01) if (R.payOf(q + 0.01) < R.payOf(q)) up = false; t.check("better is never less, and trying is never a loss", up && R.payOf(0) > 0 && R.payOf(-3) === R.payOf(0) && R.payOf(9) === R.payOf(1), [0, 0.3, 0.7, 0.88, 1].map(R.payOf).join());
    t.check("about 1,200 for decent, 2,000 to 2,600 for excellent, a little for a flop", R.payOf(0.7) === 1200 && R.payOf(0.88) >= 2000 && R.payOf(1) === 2600 && R.payOf(0.2) < 360);

    // ── who needs her ──
    t.check("nobody on the first evening; the second day, or after forty minutes", !R.firstDue(0, 5) && R.firstDue(1, 5) && R.firstDue(0, 41)); const done = []; for (let i = 0; i < 12; i++) done.push(R.nextJob(done)); t.check("all four once before any comes again, never the same twice running", new Set(done.slice(0, 4)).size === 4 && done.every((d, i) => !i || d !== done[i - 1]), done.join());
    const gaps = R.GRADES.map(g => [R.gapAfter(g, 0), R.gapAfter(g, 0.999)]); t.check("about one a played week; sooner after one people talk about", gaps.every(([a, b]) => a >= 5 && b <= 9) && gaps[3][1] < gaps[0][0] + 1, JSON.stringify(gaps)); t.check("the next telling each time round", R.editionOf("piano", ["piano", "pages"], 2) === 1 && R.editionOf("piano", ["piano", "piano"], 2) === 0);

    // ── the players: 20,000 played days each ──
    const Y = {}; for (const k of ["careful", "decent", "careless", "lazy"]) Y[k] = R.simYear(k, 20000, die(11)); const say = k => `${k} ${Math.round(Y[k].perJob)} a job in ${Y[k].minsPerJob.toFixed(0)} min, one every ${(20000 / Y[k].jobs).toFixed(1)} days`;
    t.check("careful is well ahead: " + say("careful"), Y.careful.perJob > 2000 && Y.careful.perJob < 2600 && Y.careful.perJob > 5 * HONEST * Y.careful.minsPerJob); t.check("decent: " + say("decent"), Y.decent.perJob > 1050 && Y.decent.perJob < 1550); t.check("careless is still a little ahead: " + say("careless"), Y.careless.perJob > HONEST * Y.careless.minsPerJob && Y.careless.perJob < 0.65 * Y.decent.perJob); t.check("lazy makes little: " + say("lazy"), Y.lazy.perJob < 420 && Y.lazy.perJob < 0.3 * Y.decent.perJob);
    // (an hour a day of the best mixed player, 3,498 an hour with ci/paywell in: what a careful week of this adds, the minutes it takes given up)
    const BEST = 3498, add = Y.careful.perDay - Y.careful.mins / 20000 * BEST / 60; t.check(`the best player's hour goes up by 4 to 15 % at an hour a day (${(add / BEST * 100).toFixed(1)} %), less at four`, add / BEST > 0.04 && add / BEST < 0.15 && add / 4 / BEST < 0.05);
    for (const id of R.ORDER) { const m = k => { const r = die(5); let s = 0; for (let i = 0; i < 1500; i++) s += R.payOf(R.playOnce(id, k, r)); return s / 1500; }, [a, b, c, d] = ["careful", "decent", "careless", "lazy"].map(m); t.check(`${id}: ${[a, b, c, d].map(Math.round).join(" / ")}`, a > 1900 && a > b && b > c && c > d && b > 950 && d < 700); }

    // ── the crooked shortcuts, against a decent honest go ──
    const C = R.CROOKED, fair = R.payOf(0.72), swap = (1 - C.piano.p) * R.payOf(C.piano.q) - C.piano.cost; t.check(`the other piano: ${Math.round(swap)} on average, against ${fair}`, swap < fair * 0.5 && swap > 0); const truck = (1 - C.wedding.p) * 90 - C.wedding.p * C.wedding.fine; t.check(`the caterer's truck saves some driving, and costs ${Math.round(-truck)} on average with it`, truck < 40); const one = 11, kz = C.teachers; const with10 = R.payOf(R.teachersQ({ home: 10, all: one, lost: 1 })), with11 = R.payOf(R.teachersQ({ home: 11, all: one, lost: 1 })), bad = R.payOf(R.teachersQ({ home: 10, all: one, lost: 1 }) - 0.12); t.check("a hired Mrs. Katz is a real gamble", Math.abs((1 - kz.p) * with11 + kz.p * bad - kz.cost - with10) < 260, [with10, with11, bad].join());
    t.check("the road takes more from a piano nobody tied down", R.knock(12, 0) > 2 * R.knock(12, 4) && R.knock(200, 0) < 0.4);

    // ── the words ──
    const lines = [], walk = (o, p) => { if (typeof o === "string") lines.push([p, o]); else if (typeof o === "function") { try { lines.push([p, String(o(2, 3))]); } catch (e) { /* a picture */ } } else if (o && typeof o === "object") for (const q in o) walk(o[q], p + "." + q); }; walk(D, ""); const long = lines.filter(([, s]) => s.length > 235).map(l => l[0]); t.check(`${lines.length} lines, none a speech`, !long.length, long.join()); const nope = /\b(god|bless|pray|torah|rabbi|mezuzah|kill|gun|sexy|colour|favour|neighbour)\b/i; t.check("nothing holy, American English", !lines.some(([, s]) => nope.test(s)), lines.filter(([, s]) => nope.test(s)).map(l => l[1]).join(" | "));
    t.check("eleven teachers, each with a place, a clue and two ways to talk to her", D.TEACHERS.length === 11 && D.TEACHERS.every(x => x.at.length === 2 && x.lead && x.call && x.opts.length === 2 && x.yes && x.sulk && (x.tempt === "none" || D.TEMPTS[x.tempt]))); t.check("nine chapters in each book, each with a first and a last line", D.BOOKS.length === D.JOBS.pages.asks.length && D.BOOKS.every(b => b.length === 9 && new Set(b.map(c => c[0])).size === 9 && b.every(c => c[0] && c[1])));
    t.check("everybody who asks has a call, a story and a second telling", R.ORDER.every(id => D.JOBS[id] && D.JOBS[id].asks.length >= 2 && D.JOBS[id].asks.every(a => a.who && a.call && a.pitch && a.more) && D.L.later[id] && D.L.laterText[id] && D.L.gone[id] && D.L.drop.said[id]));
  },
};
