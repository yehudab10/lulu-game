// 🕴️ The case file on paper (ci/feds; pure, plays no page): what crossing weighs, the clock, cooling off, old saves, and the money: over the line never beats the road.
const path = require("path"), U = p => "file://" + path.join(__dirname, "../../3d/js/features", p);
module.exports = {
  name: "fedsrules", query: "&enable=world", async run(t) {
    const R = await import(U("feds/rules.js")), D = await import(U("feds/data.js")), H = await import(U("heist/rules.js")), HD = await import(U("heist/data.js")), T = R.RT, mid = () => 0.5;
    const w = o => R.weigh(o);
    t.check("an honest drive over the line weighs nothing", w({}).w === 0 && !w({}).serious);
    t.check("a petty chase is a joke, five of them in a row are a habit", w({ stars: 1 }).w < 1 && !w({ stars: 2 }).serious && (() => { const b = R.blank(); let e = ""; for (let i = 0; i < 6; i++) e = R.add(b, { k: "chase", what: "SPEEDING" }, w({ stars: 2 }).w, mid); return b.stage === 1 && e === "open"; })());
    t.check("three stars alone don't open a file; a federal charge at three does", (() => { const a = R.blank(), b = R.blank(); R.add(a, { k: "chase" }, w({ stars: 3 }).w, mid); R.add(b, { k: "chase" }, w({ stars: 3, federal: true }).w, mid); return a.stage === 0 && b.stage === 1; })());
    // the whole road, nothing answered
    const b = R.blank(); R.add(b, { k: "chase", what: "BANK HEIST", from: "NY", to: "NJ", loot: 2790 }, 3.5, mid); const seen = []; let first = 0;
    for (let i = 0; i < 4000 && seen[seen.length - 1] !== "plan"; i++) { const e = R.roll(b, 1, {}, mid); if (e === "sign") { if (!first) first = b.t; R.signed(b, mid); seen.push(e); } else if (e === "visit") { seen.push(e); R.refused(b, mid); } else if (e) seen.push(e); }
    t.check(`nothing for the first ${Math.round(first)} played seconds, then: ${seen.join(", ")}`, first >= T.first[0] && seen.join() === "sign,sign,tail,visit,plan", seen.join());
    t.check(`the plan comes about ${Math.round(b.t / 60)} played minutes after the line`, b.t > 600 && b.t < 1500, String(b.t));
    t.check("three boxes she got out of, and they give up", R.escaped(b) === "rest" && b.stage === 2 && R.escaped(b) === "rest" && R.escaped(b) === "tired" && b.stage === 0 && !b.facts.length);
    const c = R.blank(); R.add(c, { k: "chase", what: "X" }, 3.2, mid); let cold = 0; for (let i = 0; i < 5000 && !cold; i++) { const e = R.roll(c, 1, {}, mid); if (e === "sign") c.next = c.t + 100; if (e === "cold") cold = c.t; } t.check(`nothing new for ${Math.round(cold / 60)} played minutes closes a thin file by itself`, cold > T.quiet && cold < 1500, String(cold));
    const q = R.blank(); R.add(q, { k: "chase" }, 4, mid); R.roll(q, 9999, { quiet: true }, mid); t.check("nothing moves while it may not", q.t === 0 && q.stage === 1);
    // old and broken saves
    t.check("a broken file is a quiet one", [null, "junk", { stage: 9, sure: "x" }, { stage: 3, facts: [] }, { stage: 2, sure: 1e9, facts: [7, null] }].every(x => { const s = R.sane(x); return s.stage === 0 && Number.isFinite(s.sure) && Array.isArray(s.facts); }));
    const s2 = R.sane({ stage: 4, sure: 99, facts: [{ k: "chase", what: "A", loot: -5 }] }); t.check("a real one keeps its place, inside its limits", s2.stage === 4 && s2.sure === T.max && s2.facts[0].loot === 0);
    // money
    const p = R.blank(); R.add(p, { k: "chase", loot: 2790 }, 3.5, mid); t.check(`giving it back: ${R.price(p, true)} when she walks up herself, ${R.price(p)} when they had to, never more than she has`, R.price(p, true) < R.price(p) && R.price(p) > 0.5 * 2790 && R.price(p, false, 80) === 80);
    t.check("somebody else did it: harder when they are sure, easier when she looks different", R.blameP({ sure: 8 }, false) < R.blameP({ sure: 3 }, false) && R.blameP({ sure: 3 }, true) > R.blameP({ sure: 3 }, false) && R.blameP({ sure: 10 }, false) > 0);
    const again = { careful: 0, careless: 0.05, reckless: 0.12 }, J = { take: H.takeOf("midwood", { stars: 3, mul: 1 }), bust: (who, j) => Math.min(0.9, H.bustOf(3, who) * 0.5 + again[who] * Math.min(3, j)), booked: H.courtOf(0), camp: H.TIME };
    const L = {}, X = {}; for (const who of ["careful", "careless", "reckless"]) { L[who] = Math.round(R.simulate(J, who)); X[who] = Math.round(H.simulate({ who, jobs: 6 }).per); }
    t.check(`a bank job over the line: careful ${L.careful}, careless ${L.careless}, reckless ${L.reckless} (by the road ${X.careful} / ${X.careless} / ${X.reckless})`, L.careful > 200 && L.careful < X.careful && Math.abs(L.careless) < 250 && L.reckless < 0, JSON.stringify([L, X]));
    // the marshals and the table
    const m = R.blankM(); let ev = ""; for (let i = 0; i < 1600 && ev !== "skipped"; i++) ev = R.rollM(m, 1, { warrants: 1 }, mid); t.check("papers lie on file for 25 played minutes before a marshal is asked", ev === "skipped" && m.t > 1400); R.rollM(m, 100, { warrants: 1 }, mid); t.check("she squares it with the court: he goes home", m.stage === 2 && R.rollM(m, 1, { warrants: 0 }, mid) === "clean" && !m.stage);
    const h = R.blankM(); for (const k of ["a", "a", "b", "a"]) R.habit(h, k); R.hunt(h, "escaped", mid); h.stage = 2; h.next = 0; t.check("he goes where she goes", R.favorites(h, () => true)[0] === "a" && R.there(h, "a", false, () => 0.7) && !R.there(h, "zz", false, () => 0.7)); t.check("four slips and his doctor stops him", [1, 2, 3, 4].map(() => R.slipped(h)).join() === ",,,tired");
    const a = R.blankA(); R.coins(a, "crook", 300, mid); for (let i = 0; i < 2500; i++) R.rollA(a, 1); R.coins(a, "crook", 700, mid); t.check("a little now and then is never asked about", a.stage === 0 && a.items.length === 1);
    const b2 = R.blankA(); R.coins(b2, "crook", 640, mid); R.coins(b2, "wash", 500, mid); t.check(`the table: right ${R.bill(b2, ["right", "right"])}, honest ${R.bill(b2, ["none", "none"])}, wrong ${R.bill(b2, ["wrong", "wrong"])} of 1,140`, R.bill(b2, ["right", "right"]) < R.bill(b2, ["none", "none"]) && R.bill(b2, ["none", "none"]) < R.bill(b2, ["wrong", "wrong"]) && R.bill(b2, ["wrong", "wrong"]) < 1140 / 2);
    let bad = 0; const rnd = (z => () => (z = (z * 16807) % 2147483647) / 2147483647)(9); for (let i = 0; i < 4000; i++) { const n = 40 + Math.floor(rnd() * 3000), x = R.papers(n, 5, 8, rnd), ok = x.papers.filter(p => p.day === x.day && p.n === x.n); if (ok.length !== 1 || !ok[0].ok || new Set(x.papers.map(p => p.shop)).size !== 3) bad++; } t.check("exactly one paper agrees, always (4,000 lines)", bad === 0, String(bad)); t.check("the sum is said in words", R.words(1240) === "one thousand two hundred and forty" && R.words(604) === "six hundred and four" && R.words(1007) === "one thousand and seven", R.words(1240));
    t.check("broken saves of theirs are quiet ones", R.saneM({ stage: 2 }).stage === 0 && R.saneA({ stage: 2, items: "x" }).stage === 0 && R.saneA(null).items.length === 0);
    // words
    const all = JSON.stringify(D, (k, v) => (typeof v === "function" ? String(v) : v)); t.check("no em dash, no real agency", !/—/.test(all) && !/\b(FBI|IRS|DEA|CIA|ATF|ICE|TSA|Secret Service|U\.?S\.? Marshal|Homeland|Interpol)\b/.test(all));
  } };
