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
    // words
    const all = JSON.stringify(D, (k, v) => (typeof v === "function" ? String(v) : v)); t.check("no em dash, no real agency", !/—/.test(all) && !/\b(FBI|IRS|DEA|CIA|ATF|ICE|TSA|Secret Service|U\.?S\.? Marshal|Homeland|Interpol)\b/.test(all));
  } };
