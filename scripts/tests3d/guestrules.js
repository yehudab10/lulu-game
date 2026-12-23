// 🚪 WHO COMES TO HER DOOR, pure (features/connect/guests.js): run in Node, fast. Every chapter can be reached and answered, nobody comes
// two evenings running for the same reason, lines are whole and short, nothing pays coins.
const path = require("path"), url = require("url"), fs = require("fs");
const FEAT = path.join(__dirname, "..", "..", "3d", "js", "features");
module.exports = {
  name: "guestrules",
  async run(t) {
    const G = await import(url.pathToFileURL(path.join(FEAT, "connect/guests.js")).href);
    const bad = (label, l) => t.check(label, !l.length, l.slice(0, 4).join(" | "));
    const base = (o = {}) => Object.assign({ has: s => !!(o.up || []).includes(s), any: !!(o.up || []).length, meals: 0, nights: 1, owed: 0, call: null, role: "", warm: 0, flag: id => !!(o.flags || []).includes(id), tale: () => null, met: () => true, law: null, wanted: null, behind: null, pet: null, town: "midwood", shop: null, news: null, eve: o.nights || 1, missed: false }, o);
    const call = { name: "Swallowed a domino", place: "the Kleins'", q: "well", role: "nurse" };
    const late = { nights: 21, eve: 21, meals: 2, law: { n: 1, hot: false, clean: 9 }, shop: { name: "Lulu's kugel shop", empty: true, all: ["Lulu's kugel shop"] }, news: { you: "stopped a robbery at the bank", her: "stopped a robbery at the bank" } };
    const cs = [base(), base({ meals: 3, up: ["couch", "bed"], flags: ["promised", "crayon"], nights: 9, owed: 40, call, role: "nurse", warm: 3, marked: true }), base({ call: Object.assign({}, call, { q: "bad", place: "near the Grosses'" }), warm: -1, missed: true }), base(late), base(Object.assign({}, late, { flags: ["noPlate", "party", "stock", "crayon"], up: ["couch"], marked: true, meals: 0, law: { n: 6, hot: true, clean: 0 }, shop: { name: "Lulu's kugel shop", empty: false, all: ["Lulu's kugel shop"] } })),
      base(Object.assign({}, late, { town: "lakewood", up: ["couch", "bed"], wanted: { n: 90, what: "Shoplifting a herring" }, behind: { n: 527, label: "the car" }, pet: { name: "Knish" }, shop: { name: "Lulu's kugel shop", empty: false, all: ["Lulu's kugel shop", "Lulu's handy things"] } }))];
    const w = (x, c) => (typeof x === "function" ? x(c) : x), lines = [], odd = [];
    for (const g of G.GUESTS) for (const ch of g.chapters) for (const c of cs) {
      if ((g.id === "call" && !c.call) || (/knish|quiet/.test(g.id) && !c.law) || (g.id === "customer" && !(c.shop && (!/all\[1\]/.test(ch.say) || c.shop.all.length > 1))) || (g.id === "knish" && /wanted/.test(ch.when) !== !!c.wanted) || (g.id === "mendy" && !c.behind) || (g.id === "petlady" && !c.pet) || (g.id === "news" && !c.news)) continue;
      lines.push(w(ch.knock, c), w(ch.look, c), w(ch.say, c), ...ch.opts.flatMap(o => [w(o.a, c), w(o.r, c), o.poor || "x"]));
      if (ch.opts.filter(o => !o.if || o.if(c)).length < 2) odd.push(g.id + ": fewer than two answers");
      for (const o of ch.opts) { if (o.fx.meal && !o.if) odd.push(g.id + ": a meal she may not have"); if (Object.keys(o.fx).some(k => /coin|money/.test(k))) odd.push(g.id + ": pays"); }
    }
    bad(`${lines.length} lines, whole and ≤ 175 characters`, lines.filter(l => !l || /undefined|NaN|\[object|\bnull\b/.test(l) || l.length > 175));
    bad("always two answers at least, no meal out of an empty fridge, nothing pays coins", odd);
    t.check("a door's name → a person's", G.singular("the Kleins'") === "Klein" && G.singular("near the Grosses'") === "Gross" && G.singular("the Friedmans'") === "Friedman" && G.singular("the Fishes'") === "Fish");
    const src = fs.readFileSync(path.join(FEAT, "connect/tales.js"), "utf8");
    bad("every tale a visitor leaves behind is told", G.GUESTS.flatMap(g => g.chapters.flatMap(ch => ch.opts.map(o => o.fx.tale))).filter(x => x && !src.includes(`e("${x}"`)));

    bad("everybody at the housewarming has a line, by what was between them", G.PARTY.filter(p => !G.guestById(p.id) || cs.some(c => { const l = p.say(c); return !l || l.length > 130; })).map(p => p.id));
    bad("a morning-after for everybody who comes", G.GUESTS.map(g => g.id).concat("missed").filter(id => !G.MORNING[id]));

    // ── forty evenings of somebody who does things: her answers' flags are kept, she gets arrested twice, her shop runs dry, the town talks ──
    {
      const st = {}, seen = [], F = new Set(); let law = null, heard = 0;
      for (let eve = 1; eve <= 40; eve++) {
        if (eve === 16 || eve === 30) law = { n: ((law && law.n) | 0) + 1, eve };
        const news = Math.floor(eve / 5) > heard ? { you: "won big", her: "won big" } : null;
        const v = G.whoComes(st, eve, base({ nights: eve, eve, up: eve > 5 ? ["couch", "bed"] : [], role: "nurse", flags: [...F], news, shop: eve > 10 ? { name: "x", all: ["x"], empty: eve % 12 > 5 } : null, law: law && { n: law.n, hot: !law.told && eve - law.eve < 2, clean: law.clean ? 0 : eve - law.eve } }));
        if (!v) { seen.push("-"); continue; }
        const r = st[v.g.id] || (st[v.g.id] = { n: 0 }), fx = v.ch.opts[0].fx; r.at = eve; if (!v.g.again) r.n = v.i + 1; seen.push(v.g.id + v.i);
        if (fx.flag) F.add(fx.flag); if (fx.unflag) F.delete(fx.unflag); if (fx.mark) F.add("crayon"); if (v.g.id === "knish") law.told = 1; if (fx.clean) law.clean = 1; if (fx.heard) heard = Math.floor(eve / 5);
      }
      const late = seen.slice(14), quiet = Math.max(...late.join(" ").split(/[a-z]\w*/).map(x => (x.match(/-/g) || []).length));
      t.check("the housewarming comes, once, after her mother let it slip", seen.filter(x => x === "party0").length === 1 && seen.indexOf("party0") > seen.indexOf("neighbor3") && seen.indexOf("neighbor3") >= 0, seen.join(" "));
      t.check("the third to sixth week: somebody comes at least every fourth evening or so", quiet <= 4 && late.filter(x => x !== "-").length >= 10, `${late.filter(x => x !== "-").length} of ${late.length}, longest quiet ${quiet}`);
      t.check("the precinct: her shoelaces, then the week nothing happened", seen.includes("knish1") && seen.includes("quiet0") && seen.indexOf("knish1") < seen.indexOf("quiet0"));
      t.check("a customer who found it empty comes back when it's full", seen.includes("customer2") && seen.indexOf("customer1") > seen.indexOf("customer2"));
    }

    // ── what her life looks like by the third week (part 11): a warrant, a payment that didn't come, a pet, a second store ──
    {
      const rich = { nights: 20, eve: 20, meals: 2, law: { n: 2, hot: true, clean: 0 }, pet: { name: "Knish" }, wanted: { n: 90, what: "Shoplifting" }, behind: { n: 527, label: "the car" } };
      const v = G.whoComes({}, 20, base(rich)), poor = G.whoComes({ knish: { n: 0, at: 19 } }, 20, base(rich));
      t.check("wanted: it's Knish with the paper, before her shoelaces, and he can be paid, fed or lied to", v.g.id === "knish" && v.i === 0 && v.ch.opts.length === 3 && v.ch.opts[0].fx.pay === "fine" && !!v.ch.opts[0].poor);
      t.check("behind at the bank: Mendy, in person", poor.g.id === "mendy" && poor.ch.opts[0].fx.pay === "loan" && !!poor.ch.opts[0].poor);
      const st = { neighbor: { n: 4, at: 2 }, ima: { n: 3, at: 2 }, dina: { n: 2, at: 2 }, fayge: { n: 3, at: 2 }, party: { n: 1, at: 14 } };
      t.check("a pet: Mr. Pressburger comes about it", G.whoComes(st, 20, base({ nights: 20, eve: 20, pet: { name: "Knish" }, flags: ["party"] })).g.id === "petlady");
      const L = base({ town: "lakewood", nights: 9, has: () => true }), M = base({ nights: 9, has: () => true }), all = c => G.GUESTS.filter(g => /ima|dina|fayge/.test(g.id)).flatMap(g => g.chapters.flatMap(ch => [w(ch.knock, c), w(ch.look, c), w(ch.say, c), ...ch.opts.flatMap(o => [w(o.a, c), w(o.r, c)])])).join(" | ");
      t.check("in Lakewood nobody walks home to Midwood, and Fayge isn't nine minutes away", !/walk you home|long street|We're nine minutes/.test(all(L)) && /walk you home/.test(all(M)) && /nine minutes away/.test(all(M)));
    }

    // ── forty evenings ──
    const st = {}, seen = []; let up = [], party = false;
    for (let eve = 1; eve <= 40; eve++) {
      if (eve === 6) up = ["couch", "bed"];
      const v = G.whoComes(st, eve, base({ nights: eve, up, role: "nurse", owed: eve % 9 === 0 ? 40 : 0, call: eve === 3 ? call : null, flags: (st.fayge && st.fayge.n ? ["crayon"] : []).concat(party ? ["party"] : []) }));
      if (!v) { seen.push("-"); continue; }
      const r = st[v.g.id] || (st[v.g.id] = { n: 0 }); r.at = eve; if (v.g.id === "neighbor" && v.i === 3) party = true; if (!v.g.again) r.n = v.i + 1; seen.push(v.g.id + v.i);
    }
    t.check("the first evening is next door with a cake", seen[0] === "neighbor0", seen.join(" "));
    t.check("yesterday's call comes before anybody else", seen[2] === "call0");
    t.check("never the same person two evenings running", seen.every((x, i) => x === "-" || !i || x.replace(/\d/, "") !== seen[i - 1].replace(/\d/, "")));
    bad("every story is told to its end", G.GUESTS.filter(g => !g.again && (st[g.id] || {}).n !== g.chapters.length).map(g => g.id));
    t.check("…each chapter once; after that it's quiet, until she has work or tax", new Set(seen.filter(x => x !== "-" && !/call|clerk|knish|customer|quiet|news/.test(x))).size === seen.filter(x => x !== "-" && !/call|clerk|knish|customer|quiet|news/.test(x)).length);
  },
};
