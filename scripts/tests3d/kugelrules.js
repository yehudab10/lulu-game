// 🥧 features/kugel's arithmetic + words, without a picture (node only): it costs, it never pays; every bill reaches zero by coins or by plates; the save cleans itself; and the line the
// story holds to (nobody is locked in, nobody says the word, one neighbor's theory).
module.exports = {
  name: "kugelrules", query: "",
  async run(t) {
    const D = await import("../../3d/js/features/kugel/data.js"), R = await import("../../3d/js/features/kugel/rules.js");
    const S = R.blank(); t.check("a first day", R.below(S).length === 5 && !R.below(S).some(c => c.id === "hersh") && R.dinner(S) === 41 && D.billOf() === 41);
    let n = 0; for (let d = 1; d <= 60; d++) { const a = R.pile(S).more; R.pass(S, d); if (R.pass(S, d)) n++; if (R.pile(S).more < a) n++; } t.check("the pile grows day by day, once a day, and stops at the door", n === 0 && R.pile(S).more === 5 && S.days.length <= 40);
    S.saw = 1; t.check("the man she saw go is down there", R.below(S).some(c => c.id === "hersh"));
    // paying and washing
    t.check("not without the coins", R.settle(S, "vogel", 179) === -1 && !S.out.length); let spent = 0; spent += R.settle(S, "vogel", 999); t.check("one bill, once", spent === 180 && R.settle(S, "vogel", 999) === -1);
    let plates = 0; while (R.owes(S, "krepl") > 0) { const a = R.owes(S, "krepl"), b = R.plate(S, "krepl"); if (!(b < a)) break; plates++; } t.check("plates alone get somebody out", S.out.includes("krepl") && plates === 60 / D.PRICE.plate);
    let half = 0; for (let i = 0; i < 10; i++) R.plate(S, "bluma"); half = R.settle(S, "bluma", 9999); t.check("washed first, then paid: only the rest", half === 240 - 50); t.check("out = out", R.pile(S).of.length === 3);
    // the three ends
    const q = R.blank(); t.check("quiet is free, and so is the table", R.hush(q) && R.dinner(q) === 0 && !R.hush(q)); t.check("…and she can still tell", R.tell(q) && q.end === "told" && q.out.length === D.CREW.length && q.back.length === 5 && !R.tell(q) && R.dinner(q) === D.PRICE.fair);
    const o = R.blank(); t.check("the place costs what he says", R.buy(o, D.PRICE.place - 1) === -1 && R.buy(o, 5000) === D.PRICE.place && R.buy(o, 9999) === -1 && o.end === "own" && !R.tell(o) && R.below(o).length === 0);
    // it never pays: a thousand random players, the purse only goes down
    let up = 0, neg = 0; for (let p = 0; p < 1000; p++) { const s = R.blank(); let purse = 200 + (p * 37) % 6000; for (let k = 0; k < 40; k++) { const a = purse, r = (p * 7 + k * 13) % 7, c = D.CREW[(p + k) % D.CREW.length].id; let c1 = 0; if (r === 0) c1 = Math.max(0, R.settle(s, c, purse)); else if (r === 1) R.plate(s, c); else if (r === 2) { const d = R.dinner(s); if (d <= purse) c1 = d; } else if (r === 3) R.hush(s); else if (r === 4 && k > 20) R.tell(s); else if (r === 5 && k > 30) c1 = Math.max(0, R.buy(s, purse)); purse -= c1; if (purse > a) up++; if (purse < 0) neg++; } } t.check("no road here pays a coin, and nobody goes below zero", up === 0 && neg === 0);
    const bad = R.clean({ met: "x", out: ["vogel", "vogel", "nobody"], left: { krepl: -4, ghost: 5 }, end: "rich", days: 7 }); t.check("a broken save is put right", bad.met === 0 && bad.out.join() === "vogel" && !Object.keys(bad.left).length && bad.end === "" && Array.isArray(bad.days));
    // the words
    const all = []; const walk = (x, at) => { if (typeof x === "string") all.push([at, x]); else if (Array.isArray(x)) x.forEach((y, i) => walk(y, at + "." + i)); else if (x && typeof x === "object") for (const k in x) walk(x[k], at + "." + k); }; walk(D, "D");
    const no = /cannibal|ate (him|her|them)\b|human|flesh|blood|body parts|corpse|dead\b|murder|kill|butcher|kidnap|hostage|prison|crazy|insane|rabbi|shul|mashgiach|\bnose\b/i, hits = all.filter(([, s]) => no.test(s)); t.check("nobody says the word", !hits.length, JSON.stringify(hits.slice(0, 3)));
    // THE LINE (the coordinator, 2026-12-24): people go in and don't come out. So nothing here may look like the other story: read in the words AND in what the models are made of
    const fs = require("fs"), dir = require("path").join(__dirname, "../../3d/js/features/kugel"), code = fs.readdirSync(dir).filter(f => f !== "data.js").map(f => fs.readFileSync(require("path").join(dir, f), "utf8")).join("\n"), never = /\b(hats?|shoes?|boots|coats?|suitcases?|luggage|glasses|bunks?|soaps?|ovens?|smoke|chimneys?|showers?|trains?|gas|ash(es)?|camp|barracks?|uniforms?|stripes?|striped|tattoo|roll ?call|blankets?|teeth|warm wall|on the list|number (one|two|three|four|five|six|seven|\\d+))\b/i;
    const seen = all.filter(([, q]) => never.test(q)); t.check("none of the words that belong to another story", !seen.length, JSON.stringify(seen.slice(0, 4))); const built = (code.match(/"[^"\n]*"/g) || []).filter(q => never.test(q)); t.check("…nor a thing that's built or painted", !built.length, JSON.stringify(built.slice(0, 4))); t.check("everybody down there in their own clothes and their own apron", new Set(D.CREW.map(c => c.look.Top)).size === D.CREW.length && new Set(D.CREW.map(c => c.apron)).size === D.CREW.length);
    const dash = all.filter(([, s]) => /—|\*/.test(s)); t.check("plain punctuation, no stage directions", !dash.length, JSON.stringify(dash.slice(0, 3))); const long = all.filter(([, s]) => s.length > 175); t.check("a line fits its bubble", !long.length, JSON.stringify(long.map(l => l[0])));
    t.check("they say it themselves: nobody is locked in", D.L.truth.some(l => /Who's locked/.test(l)) && /PULL/.test(D.HER.pull));
  },
};
