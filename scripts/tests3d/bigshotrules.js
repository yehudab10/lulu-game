// 🕴️ HER PEOPLE, pure (features/bigshot/rules.js + data.js + beats.js — ci/bigshot, roadmap 99), in Node, seconds.
//   the data is whole · every story gets told, nobody twice in a row while somebody else waits · coins only ever leave · not paid = they go, one a day
module.exports = {
  name: "bigshotrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url"), fs = require("fs"), dir = path.join(__dirname, "..", "..", "3d", "js", "features");
    const imp = f => import(url.pathToFileURL(path.join(dir, "bigshot", f)).href);
    const D = await imp("data.js"), B = await imp("beats.js"), R = await imp("rules.js"), T = D.TUNE, IDS = D.ORDER;

    t.check("four people, each with a look, a wage, an audition, a small thing to ask, a line for a big room and one for a goodbye",
      IDS.length === 4 && IDS.every(id => { const p = D.PEOPLE[id]; return p.look.key && p.wage > 0 && D.TRY[id].a.length === 2 && D.DO[id].label && D.CHAT[id].any.length >= 4 && D.CHAT[id].room && D.UNPAID.grumble[id] && D.GONE.fired[id] && B.HEADLINES[id] && D.HIRE.in[id]; }));
    const bad = B.BEATS.filter(b => !(b.id && (b.who === "*" || D.PEOPLE[b.who]) && (!b.with || D.PEOPLE[b.with]) && b.wave && b.open && b.q && b.a.length === 3 && b.a.every(([l, x]) => l && x.say && x.end) && b.a.some(([, x]) => !x.cost)));
    t.check("every story can be answered for free, three ways", !bad.length, bad.map(b => b.id).join());
    t.check("no answer pays her", B.BEATS.every(b => b.a.every(([, x]) => x.cost == null || x.cost > 0)) && D.UNPAID.a.every(a => !a[2].pay));
    const words = B.BEATS.flatMap(b => [b.wave, b.open, b.q, ...b.a.flatMap(([l, x]) => [l, x.say, x.reply || ""])]).concat(Object.values(D.CHAT).flatMap(c => Object.values(c).flat()));
    t.check("a line fits a bubble", words.every(w => w.length <= 150), words.filter(w => w.length > 150).join(" | "));
    const tales = fs.readFileSync(path.join(dir, "connect/tales.js"), "utf8"), missing = [...new Set(B.BEATS.flatMap(b => b.a.map(([, x]) => x.tale).filter(Boolean)))].filter(k => !new RegExp(`\\b${k}: "`).test(tales));
    t.check("the town can tell every story that has a tale", !missing.length, missing.join());

    // ── a career of theirs ──
    const crew = () => Object.fromEntries(IDS.map(id => [id, R.blank(0)]));
    let c = crew(), last = "", n = 0, twice = 0, said = [];
    for (let b; (b = R.nextBeat(c, last, n)) && n < 60; n++) { said.push(b.id); if (b.who === last) twice++; const X = R.beat(b.id); R.settle(c, b.who, b.id, X.a.reduce((q, a) => ((a[1].mood || 0) > (q.mood || 0) ? a[1] : q), X.a[0][1])); last = b.who; }
    t.check(`treated well, all ${B.BEATS.length - 1} stories are told once each, and nobody goes to the paper`, new Set(said).size === said.length && said.length === B.BEATS.length - 1 && !said.includes("sold"), said.join());
    t.check("…and they take turns", twice === 0, String(twice));
    c = crew(); last = ""; said = [];
    for (let k = 0, b; k < 12 && (b = R.nextBeat(c, last, k)); k++) { said.push(b.id); if (b.id === "sold") { c[b.who].done.push("sold"); c[b.who].mood = 2; continue; } const X = R.beat(b.id); R.settle(c, b.who, b.id, X.a.reduce((q, a) => ((a[1].mood || 0) < (q.mood || 0) ? a[1] : q), X.a[0][1])); last = b.who; }
    t.check("treated badly, somebody eats a danish with a reporter", said.includes("sold"), said.join());
    t.check("one alone: no jealous pair without the other one", (() => { let s = { lemel: R.blank(0) }, l = []; for (let k = 0, b; k < 20 && (b = R.nextBeat(s, "", k)); k++) { l.push(b.id); s.lemel.done.push(b.id); } return !l.includes("closer") && l.length === 3; })());

    // ── money ──
    t.check("he costs three days in advance", IDS.every(id => R.signOn(id) === D.PEOPLE[id].wage * T.sign));
    t.check(`all four: ${R.wages(IDS)} a day, less than an honest hour's work and more than one house brings`, R.wages(IDS) > 200 && R.wages(IDS) < 894);
    t.check("one more man is always one more wage", IDS.every((_, i) => R.wages(IDS.slice(0, i + 1)) > R.wages(IDS.slice(0, i))));
    t.check("paid: nobody grumbles; a week behind: they do; two: they go one a day, the unhappiest first", (() => {
      const s = crew(); s.feitel.mood = 1; if (R.unpaid(s, 0).grumble || R.unpaid(s, 0).leave || !R.unpaid(s, 1).grumble || R.unpaid(s, 1).leave) return false;
      const out = []; for (let k = 0; k < 6; k++) { const u = R.unpaid(s, 2); if (!u.leave) break; out.push(u.leave); delete s[u.leave]; } return out.length === 4 && out[0] === "feitel"; })());
    t.check("the spoons cost her, whoever has them", T.spoons > 0 && D.UNPAID.a.length === 4 && D.UNPAID.a.filter(a => !a[2].cost && !a[2].wages).length === 2);
    t.check("a small room is hers alone, a hall lets two in, a room that isn't public lets nobody", R.roomFor(40) === 0 && R.roomFor(59) === 1 && R.roomFor(200) === 2 && R.roomFor(200, true) === 0);

    // ── suing everybody ──
    const Su = await imp("suit-data.js"), ids = Object.keys(Su.CASES), Q = id => Su.CASES[id].steps.filter(s => s && s.choose), lines = id => Su.CASES[id].steps.flatMap(s => Array.isArray(s) ? [s[1]] : s.choose ? s.choose.options.flatMap(o => [o.label, ...o.then.map(x => x[1])]) : []);
    t.check("four cases: two questions each, three ways to answer, one of them good", ids.length === 4 && ids.every(id => Q(id).length === 2 && Q(id).every(s => s.choose.options.length === 3 && s.choose.options.filter(o => o.good).length === 1)));
    t.check("every case costs her, however well she talks, and each has a ruling, a word from Gimpel, a tale", ids.every(id => Su.CASES[id].pay * (1 - Su.TUNE.late / 100 * 2) >= 30 && Su.RULING[id]("1") && Su.CASES[id].after.gimpel && Su.CASES[id].tale) && Object.values(Su.FEE).every(n => n > 0));
    const long = ids.flatMap(lines).filter(w => w.length > 175); t.check("a line in court fits its box", !long.length, long.join(" | "));
  },
};
