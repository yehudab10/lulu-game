// 📐 THE BIG IDEA, every sentence (features/bigidea/ideas.js — roadmap 88, ci/bigidea), pure Node:
//   • the data: every row whole, every tag somebody cares about, nothing off limits in the words
//   • EVERY legal sentence (tens of thousands): it's a sentence, it has a price, somebody for AND somebody against with a real
//     line each, it can be started and played to its end: nothing throws, every fight ends, never past a few days
//   • the same idea in the same world gives the same answer; a saved / sent idea survives, a nonsense one is refused
//   • compromise really wins them; leaning on people makes it worse when it doesn't work
//   • GOLDEN RULE 5: nothing pays her before she's paid; a shop pays back slowly, on HER coins only; more never makes less
//   • the town's numbers stay in −100 … 100 with everything standing, and drift home when it's gone
module.exports = {
  name: "bigidearules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const I = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "bigidea", "ideas.js")).href);
    const B = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "bigidea", "blocks.js")).href);

    // ── the data ──
    const cares = new Set(Object.values(I.INTERESTS).flatMap(x => Object.keys(x.want)));
    const used = new Set([...Object.values(I.WHAT).flatMap(w => Object.keys(w.tags)), ...Object.values(I.DO).flatMap(d => Object.keys(d.adds)), ...Object.values(I.HOW).flatMap(h => Object.keys(h.adds))]);
    t.check(`every tag in use is known and somebody cares about it (${used.size})`, [...used].every(x => B.TAGS[x] && cares.has(x)), [...used].filter(x => !B.TAGS[x] || !cares.has(x)).join());
    t.check("every push is one of the town's numbers", Object.values(I.WHAT).every(w => Object.keys(w.push).every(n => I.NUMBERS[n])));
    t.check("every interest's own line belongs to somebody", Object.values(I.WHAT).every(w => Object.keys(w.say || {}).every(k => I.INTERESTS[k])));
    t.check("everybody fights in a way that exists", Object.values(I.INTERESTS).every(x => x.fight.length && x.fight.every(f => I.FIGHTS[f])));
    const text = JSON.stringify([I.DO, I.WHAT, I.WHERE, I.HOW, I.INTERESTS, I.FIGHTS, I.RISKS, I.RIPPLES]);
    t.check("nothing holy (no shul, sefer, tefillin, davening, Torah, rabbi)", !/\b(shul|sefer|tefillin|daven|torah|siddur|mezuzah|rabbi|rebbe|synagogue)\w*/i.test(text));
    t.check("no guns, nobody hurt, nothing sexual, no real politics", !/\b(gun|pistol|rifle|bullet|kill|blood|sexy?|naked|democrat|republican|president|senat|governor)\w*\b/i.test(text));

    // ── every sentence ──
    let n = 0, bad = [], odd = new Set(), longest = 0, fell = 0, stood = 0, done = 0, faucet = [], heads = 0;
    const ends = { cost: 0 };
    for (const base of I.every()) {
      const town = I.WHERE[base.where].town, r = I.roll(base.seed, "opts"), idea = Object.assign({}, base, { opts: {} });
      if (I.canTue(idea) && r < 0.3) idea.opts.tue = 1;
      if (I.canSize(idea)) idea.opts.size = Math.floor(r * 3);
      if (I.needsWorks(idea) && r > 0.6) idea.opts.permit = r > 0.8 ? "none" : "bent";
      const world = { mayor: n % 3 === 0 ? town : "", rung: n % 6, fame: n % 4, fear: (n >> 2) % 4, nums: { trust: (n % 41) - 20 } };
      n++;
      try {
        const why = I.check(idea); if (why) { bad.push(["check " + why, idea]); continue; }
        const s = I.sentence(idea, world);
        if (!/^I'm going to [a-z].*[a-z0-9]\.$/.test(s) || /undefined|null|NaN|\{|\}|  |\b(\w+) \1\b(?<!that that)/.test(s)) odd.add(s);
        const p = I.price(idea, world);
        if (![p.hers, p.town, p.keep.hers, p.keep.town, p.beats, p.till, p.brings].every(x => Number.isInteger(x) && x >= 0) || p.beats < 1 || p.beats > 14) bad.push(["price", idea]);
        if (!(p.hers + p.town > 0)) faucet.push(s);
        if (I.isBusiness(idea) && I.tillOf(p.hers, 0) * 200 > p.hers) faucet.push(s);
        const v = I.answer(idea, world, 1);
        if (!v.for.length || !v.against.length) bad.push(["nobody", idea]);
        for (const x of v.for.concat(v.against)) if (typeof x.say !== "string" || /[{}@]/.test(x.say) || x.say.length < 12 || !/[.!?*)"]$/.test(x.say) || !x.name) bad.push(["line " + x.who + " " + x.tag + " " + x.say, idea]);
        if (v.against.some(x => !x.how)) bad.push(["how", idea]);
        let run = I.start(idea, world, 10), b = 10;
        while (run.st === "on" && b < 60) { const q = I.step(run, world, ++b); if (q.till || q.brings) faucet.push(s); for (const e of q.events) if (!e.text || /\{|undefined/.test(e.text)) bad.push(["event", idea]); run = q.run; }
        longest = Math.max(longest, b - 10);
        if (run.st === "on" || run.fights.some(f => f.left)) bad.push(["never ends", idea]);
        if (run.st === "fell") fell++; else if (run.st === "done") done++; else stood++;
      } catch (e) { bad.push([String(e && e.message), idea]); }
      if (n % 2000 === 0) await new Promise(r => setTimeout(r));
    }
    t.check(`EVERY sentence (${n}): a price, a voice for and against, played to its end, nothing throws`, n > 15000 && !bad.length, JSON.stringify(bad.slice(0, 3)));
    t.check("every one of them reads as a sentence", odd.size === 0, [...odd].slice(0, 4).join(" / "));
    t.check(`every fight ends: the longest took ${longest} mornings and evenings (${stood} stand, ${done} happened, ${fell} fell)`, longest <= 18 && fell > n * 0.1 && stood + done > n * 0.25);
    t.check("nothing is free and nothing pays before it stands, nor faster than two hundred beats (fifty hours of play)", !faucet.length, faucet.slice(0, 3).join(" / "));

    // ── the same everywhere; a note from outside ──
    const w0 = { rung: 2 }, i0 = I.surprise("same");
    t.check("same idea, same world → same answer", JSON.stringify(I.answer(i0, w0)) === JSON.stringify(I.answer(JSON.parse(JSON.stringify(i0)), w0)));
    let ok = 0; for (let k = 0; k < 500; k++) { const i = I.surprise("c" + k), c = I.clean(JSON.parse(JSON.stringify(i))); if (c && JSON.stringify(c) === JSON.stringify(i)) ok++; }
    t.check("an idea goes through a save and comes back itself (500)", ok === 500, String(ok));
    const junk = [null, 7, "x", {}, { do: "freeze", what: "statue", where: "midwood", how: "own" }, { do: "__proto__", what: "rents", where: "midwood", how: "own" }, { do: "constructor", what: "toString", where: "midwood", how: "own" }];
    t.check("nonsense is refused, never a crash (freeze a statue)", junk.every(j => I.clean(j) === null));
    const wild = I.clean({ do: "ban", what: "horns", where: "mw_j", how: "own", seed: "??", opts: { size: 9, tue: 1, evil: { a: 1 }, name: "x".repeat(500), move: "spin" } });
    t.check("…a wild one is trimmed; features/works' own opts survive", wild && !wild.opts.size && !wild.opts.evil && !wild.opts.name && wild.opts.move === "spin");
    let puts = 0; for (let k = 0; k < 400; k++) { let i = I.surprise("p" + k, { works: false }); for (const slot of ["do", "what", "where", "how"]) { const L = I.choices(slot, i, { works: false }); i = I.put(i, slot, L[Math.floor(I.roll(k, slot) * L.length)], { works: false }); if (I.check(i) || I.needsWorks(i)) puts++; } }
    t.check("any card in any slot leaves a real sentence (1,600 taps)", puts === 0, String(puts));

    // ── children and Ima: never paid off, never leaned on (golden rule 14) ──
    const F = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "bigidea", "feel.js")).href);
    const RE = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "realestate", "data.js")).href);
    const N = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "bigidea", "notice.js")).href);
    const W1 = { rung: 5, fear: 3 }; let kidsSeen = 0, kidBad = 0;
    for (const i of I.every()) if (i.how === "own") for (const who of ["kids", "ima"]) { const run = Object.assign(I.start(i, W1, 0), { fights: [{ who, name: "x", k: "speech", at: 1, left: 2, push: 3, on: 1 }] }); kidsSeen++; if (I.acts(run, who, W1).some(a => a.id === "lean" || a.id === "pay") || I.act(run, who, "lean", W1, 0).ok || I.act(run, who, "pay", W1, 0).ok) kidBad++; }
    t.check(`no idea at all lets her pay off or lean on the kids or Ima, not even past the menu (${kidsSeen})`, kidsSeen > 4000 && kidBad === 0);
    const evil = I.cleanRow({ id: "x", i: ["freeze", "rents", "midwood", "own", 5, {}], w: [0, 0, 0, 3, 0], b: 5, a: [[1, "kids", "lean"], [1, "ima", "pay"], [1, "kids", "talk"], [99, "tenants", "lean"], [1, "nobody", "talk"]], c: [[2, 1e9, -4]] });
    t.check("…nor in a row from another machine; its numbers are clamped", evil.a.length === 2 && evil.a[0][2] === "talk" && evil.a[1][0] === 5 && evil.c[0][1] === 999 && evil.c[0][2] === 0, JSON.stringify(evil));

    // ── one row, the same outcome everywhere ──
    let agree = 0, moved = 0;
    for (let k = 0; k < 300; k++) {
      const i = I.surprise("row" + k), w = I.packWorld(i, { mayor: k % 3 ? "" : I.WHERE[i.where].town, rung: k % 6, fame: k % 4, fear: k % 3 }), row = { id: "r" + k, i: [i.do, i.what, i.where, i.how, i.seed, i.opts], w, b: 0, a: [], c: k % 2 ? [[1, 3, 0], [2, 0, 5]] : [] };
      const W = I.worldFor(row); let run = I.start(i, W, 0, row.id);
      for (let b = 1; b < 30 && run.st === "on"; b++) { run = I.rowBeat(run, { a: [], c: row.c }, W, b).run; row.b = b; const f = run.st === "on" && run.fights.find(x => x.on && x.left); if (f) { const a = I.acts(run, f.who, W)[k % 2 ? 0 : 1] || I.acts(run, f.who, W)[0]; row.a.push([b, f.who, a.id, 0]); run = I.act(run, f.who, a.id, W).run; } }
      const far = I.replay(JSON.parse(JSON.stringify(row))); if (far.st === run.st && far.up === run.up && JSON.stringify(far.idea) === JSON.stringify(run.idea)) agree++;
    }
    for (let k = 0; k < 60; k++) if (I.tilt(k, 0) < I.tilt(k + 1, 0) || k > 8) moved++;
    t.check(`another machine works out the same end from the row alone (${agree}/300)`, agree === 300);
    t.check("more people for it always help, a little less each; a crowd of friends can't own it", moved === 60 && I.tilt(500, 0) <= 18 && I.tilt(3, 3) === 0);

    const sr = s => I.cleanRow({ id: "b", i: ["build", "coaster", "coney:extra", "own", 5, { move: "drop" }], w: [0, 0, 0, 0, 0], t: 100, s });
    t.check("a building's row keeps rush + opening times when they're sane, and features/works' own opts", sr([0, 200]).s[1] === 200 && !sr([50, 0]).s && !sr(["x", 0]).s && !sr(null).s && sr(null).i[5].move === "drop");
    const only = { can: i => !I.needsWorks(i) || (i.do === "build" && I.WHAT[i.what].kind === "ride" && I.WHERE[i.where].kind === "lot") }; let off = 0;
    for (let k = 0; k < 600; k++) for (const o of [only, Object.assign({ where: "coney:extra" }, only), { works: false, where: "coney:extra" }]) { const i = I.surprise("can" + k, o); if (I.check(i) || (o.can ? !o.can(i) : I.needsWorks(i))) off++; }
    t.check("only what can really be built is ever offered", off === 0, String(off));

    // ── the odds ──
    const mk = (d, w, p, h, opts = {}) => ({ v: 1, seed: 1, do: d, what: w, where: p, how: h, opts });
    const EX = [["a tower with no permit", mk("build", "tower", "coney:extra", "nerve", { permit: "none" })], ["a new Coney ride", mk("build", "spinner", "coney:extra", "own")], ["a grocery on the town's money", mk("fund", "grocery", "mw_j", "town")], ["freezing the rents", mk("freeze", "rents", "midwood", "order")]];
    const WHO = { nobody: {}, rich: { rung: 4 }, mayor: { mayor: 1, rung: 2 }, famous: { fame: 3, rung: 1 }, feared: { fear: 3, rung: 1 } }; let hard = true; const table = [];
    for (const [name, i] of EX) { const row = []; for (const k in WHO) { const w = Object.assign({}, WHO[k]); if (w.mayor) w.mayor = I.WHERE[i.where].town; let l = 0, f = 0; for (let q = 1; q <= 10; q++) { const j = Object.assign({}, i, { seed: q }); l += I.odds(j, w, 10) / 10; f += I.oddsFought(j, w, 10) / 10; } if (f < 0.25 || f < l) hard = false; row.push(`${k} ${Math.round(l * 100)}→${Math.round(f * 100)}`); } table.push(`${name}: ${row.join(", ")}`); }
    t.check(`the owner's four, left alone → fought for: ${table.join(" · ")}`, hard);
    const by = [0, 1, 2, 3, 4, 5].map(() => [0, 0, 0]); let certain = 0;
    for (const i of I.every()) if (I.roll(i.seed, "od") < 0.05) { const z = I.size(i, {}), l = I.odds(i, {}, 12), f = I.oddsFought(i, {}, 12); by[z][0]++; by[z][1] += l; by[z][2] += f; if (l <= 0 || l >= 1 || f <= 0 || f >= 1) certain++; }
    const avg = by.slice(1).map(x => [x[1] / x[0], x[2] / x[0]]);
    t.check(`bigger ideas need her: sizes 1–5 left alone → fought for ${avg.map(x => x.map(y => Math.round(y * 100)).join("→")).join(", ")}; never 0, never 100`, certain === 0 && avg[4][0] < 0.3 && avg[2][0] < avg[0][0] && avg.every(x => x[1] > x[0]));

    let early = 0; const cst = { left: 0, fought: 0 };
    for (let q = 1; q <= 150; q++) { const j = mk("build", "coaster", "coney:extra", "own"); j.seed = q; let r = I.start(j, {}, 0, "c" + q); for (let b = 1; b < 40 && r.st === "on"; b++) r = I.step(r, {}, b).run; if (r.st === "fell") { if (r.b < I.TUNE.grace) early++; } else cst.left++; if (I.play(j, {}, "c" + q, 1).st === "stands") cst.fought++; }
    t.check(`a coaster she paid for never falls before she's heard of a fight; left alone ${Math.round(cst.left / 1.5)} %, fought for ${Math.round(cst.fought / 1.5)} %`, early === 0 && cst.left >= 15 && cst.left < 60 && cst.fought > 75);
    const hrs = i => I.TUNE.grace * I.paceOf(i) / 3600;
    t.check(`before a big thing can fall she has hours of play (a coaster ${hrs(mk("build", "coaster", "coney:extra", "own")).toFixed(1)}, free rents ${hrs(mk("free", "rents", "midwood", "own")).toFixed(1)}); a small one is settled in minutes`, hrs(mk("build", "coaster", "coney:extra", "own")) >= 1.5 && hrs(mk("free", "rents", "midwood", "own")) >= 1.5 && hrs(mk("ban", "horns", "mw_j", "own")) <= 0.25);

    // ── who notices ──
    const st = (i, more) => Object.assign(I.start(i, {}, 0, "n1"), { b: 3, age: 0 }, more), here = { town: "midwood", street: "Avenue J" }, there = { town: "midwood", street: "Ocean Pkwy" };
    const small = st(mk("rename", "phonebooth", "mw_j", "own")), town = st(mk("free", "rents", "midwood", "own"));
    t.check("a small thing stays on its block; a huge one is talked about in every town", I.size(small.idea) === 1 && N.knows(small, {}, here) && !N.knows(small, {}, there) && I.size(town.idea) === 5 && N.knows(town, {}, there) && N.knows(town, {}, { town: "lakewood" }));
    const words = (r, at, n = 40) => { const s = new Set(); for (let k = 0; k < n; k++) { const p = N.person(r, {}, at, k); if (p) s.add(p.say); } return s; }, sd = new Set(); for (let k = 0; k < 20; k++) { const p = N.person(town, {}, here, k); if (p) sd.add(p.side); }
    t.check("two people on one corner disagree; it's put another way each time", sd.has(1) && sd.has(-1) && words(town, here).size >= 6, [...words(town, here)].slice(0, 3).join(" / "));
    t.check("shock → argument → used to it → always here → missed", ["shock", "argument", "used", "always", "gone"].join() === [N.phase(st(town.idea, { b: 1 })), N.phase(town), N.phase(st(town.idea, { st: "stands" })), N.phase(st(town.idea, { st: "stands", age: 20 })), N.phase(st(town.idea, { st: "over" }))].join() && N.phase(st(town.idea, { st: "over", age: 9 })) === "");
    const T = N.topic(town, {}); t.check("a big one brings a picket line, the same on a friend's screen; a small one doesn't", !!T && JSON.stringify(N.topicFrom(T.id)) === JSON.stringify(T) && !N.topic(small, {}), JSON.stringify(T));
    let nb = 0; for (const i of I.every()) if (i.how === "own") for (const [b, s, age] of [[1, "on", 0], [3, "stands", 1], [3, "over", 1]]) { const r = Object.assign({ id: "z", idea: i, b0: 0, fights: [] }, { b, st: s, age }), p = N.person(r, {}, { town: I.WHERE[i.where].town }, i.seed % 7); if (p && (/[{}@]|undefined|null/.test(p.say) || !/[.!?"]$/.test(p.say))) nb++; }
    t.check("whatever it is, what the street says is a real line", nb === 0, String(nb));

    // ── answering a fight ──
    let half = 0, halfOk = 0, lean = 0;
    for (let k = 0; k < 600; k++) {
      const i = I.surprise("f" + k), w = { rung: k % 6 }, run = I.start(i, w, 0);
      for (const f of run.fights) {
        const A = I.acts(run, f.who, w);
        if (A.some(a => a.p <= 0 || a.p > 1 || a.cost < 0)) bad.push(["act", i]);
        if (A.some(a => a.id === "change")) { half++; const c = I.change(i, f.who, w); const vs = I.voices(c[0], w).find(v => v.who === f.who); if (!I.check(c[0]) && (!vs || vs.score > -I.TUNE.care || vs.score > I.voices(i, w).find(v => v.who === f.who).score * 0.6) && JSON.stringify(c[0]) !== JSON.stringify(i)) halfOk++; }
        const L = I.act(run, f.who, "lean", w, 0.999), g = L.run.fights.find(x => x.who === f.who);
        if (!L.ok && g && g.push > f.push && g.left > f.left) lean++;
        const Tk = I.act(run, f.who, "talk", w, 0); if (!Tk.ok || Tk.run.fights.find(x => x.who === f.who).left || run.fights.find(x => x.who === f.who).left === 0) bad.push(["talk", i]);
      }
    }
    t.check(`meeting them halfway wins them every time it's offered (${halfOk}/${half})`, half > 300 && halfOk === half);
    t.check("leaning on somebody who won't be leaned on makes it worse", lean > 500 && !bad.length, JSON.stringify(bad.slice(0, 2)));

    // ── golden rule 5 + more never makes less ──
    let total = 0, prev = 0, gentle = true;
    for (let k = 0; k < 60; k++) { const one = I.tillOf(2400, k) ; total += one; if (total < prev || (k && one > I.tillOf(2400, k - 1)) || (k && k < 20 && one < I.tillOf(2400, k - 1) * 0.85)) gentle = false; prev = total; }
    t.check(`a shop more never earns her less, and each adds a little less (60 shops: ${Math.round(total)} a beat for ${60 * 2400} coins)`, gentle && total > 0);
    const free = I.price({ v: 1, seed: 1, do: "open", what: "grocery", where: "mw_j", how: "favour", opts: {} }, {}), own = I.price({ v: 1, seed: 1, do: "open", what: "grocery", where: "mw_j", how: "own", opts: {} }, {});
    t.check("somebody else's money never buys HER a bigger till (the till is a rate on what she put in)", I.tillOf(free.hers, 0) / free.hers <= I.tillOf(own.hers, 0) / own.hers + 0.0002);
    t.check("a tax fills the town's purse, never hers", I.price({ v: 1, seed: 1, do: "tax", what: "pigeons", where: "midwood", how: "order", opts: {} }, { mayor: "midwood" }).till === 0);

    // ── the town ──
    let nums = {}, out = false; const said = new Set(), runs = [];
    for (let k = 0; k < 400; k++) { const i = I.surprise("t" + k); if (I.WHERE[i.where].town === "midwood" && !I.DO[i.do].once) runs.push({ st: "stands", idea: i }); }
    for (let b = 0; b < 200; b++) { const d = I.drift(nums, runs.slice(0, b), {}); nums = d.nums; d.said.forEach(x => said.add(x.id)); if (Object.values(nums).some(x => !isFinite(x) || Math.abs(x) > 100)) out = true; }
    t.check(`${runs.length} ideas standing in one town: the numbers stay sane, second effects come by themselves (${[...said].join(", ")})`, !out && said.size >= 2);
    for (let b = 0; b < 120; b++) nums = I.drift(nums, [], {}).nums;
    t.check("…and when it's all gone the town drifts home", Object.values(nums).every(x => Math.abs(x) < 1), JSON.stringify(nums));
    let g = {}; const groc = ["mw_j", "mw_m", "mw_kings"].map(where => ({ st: "stands", idea: { v: 1, seed: 1, do: "fund", what: "grocery", where, how: "town", opts: { size: 2 } } })); const g2 = new Set();
    for (let b = 0; b < 60; b++) { const d = I.drift(g, groc, { mayor: "midwood" }); g = d.nums; d.said.forEach(x => g2.add(x.id)); }
    t.check(`three big groceries on the town's money: food gets cheap, then the rents go up by themselves (food ${g.food}, rents ${g.rents})`, g.food < -15 && g.rents > 0 && g2.has("cheapfood"));

    // ── the town feels it (feel.js) ──
    const law = (d, w, opts = {}) => ({ st: "stands", idea: { v: 1, seed: 1, do: d, what: w, where: "midwood", how: "own", opts } });
    let band = 0; const LAWS = ["free", "cut", "freeze", "raise"];
    for (const k in F.KEYS) for (let n = -100; n <= 100; n += 5) for (const d of ["", ...LAWS]) for (const w of F.KEYS[k].laws) { const f = F.price(k, d ? [law(d, w)] : [], { rents: n, food: n }, "midwood", 1); if (!(f.x === 0 || (f.x >= 0.75 && f.x <= 1.2)) || (f.do && (!F.TAG[f.do] || !F.why(k, f, 0)))) band++; }
    t.check("every price, rent, fare and meter stays in its small band, each with a tag and a reason said out loud", band === 0, String(band));
    t.check("a law beats the market; a law in Midwood is not one in Lakewood; Tuesdays only on a Tuesday", F.price("rent", [law("freeze", "rents")], { rents: 90 }, "midwood", 1).x === 0.9 && F.price("rent", [law("freeze", "rents")], {}, "lakewood", 1).x === 1 && F.price("fare", [law("free", "rides", { tue: 1 })], {}, "midwood", 1).x === 1 && F.price("fare", [law("free", "rides", { tue: 1 })], {}, "midwood", 2).x === 0);
    let sgn = 0; const sn = new Set();
    for (const i of I.every()) if (i.how === "own") for (const st2 of ["on", "stands"]) { const L = F.signOf({ st: st2, idea: i }, "Midwood"); if (I.WHAT[i.what].kind === "rumour" ? L : !L || L.length !== 2 || L.some(x => !x || /undefined|\{/.test(x))) sgn++; else if (L) sn.add(L[0]); }
    t.check(`every idea's board says something (${sn.size} different ones); a rumour has none`, sgn === 0 && sn.size > 200, String(sgn));
    // landlords: a law about rents moves the whole day's figure, so one more house still always adds; raising them is no faucet
    const day = (houses, f, leave) => { let s = 0; for (let n = 0; n < houses; n++) s += 10000 * RE.RENT.share * f * (1 - RE.RENT.vacancy - leave - RE.keep(n)); return s; };
    let adds = true; for (const [f, l] of [[1, 0], [0.9, 0], [0.75, 0], [0, 0], [1.15, 0.05]]) for (let n = 1; n < 60; n++) if (day(n + 1, f, l) < day(n, f, l) - 1e-9) adds = false;
    const more = day(10, 1.15, 0.05) - day(10, 1, 0), P = I.price(law("raise", "rents").idea, {});
    t.check(`one more house always adds, whatever the law; raising the rents brings a landlord with ten houses ${Math.round(more)} a day more and costs her ${P.hers} + ${P.keep.hers} every quarter of an hour`, adds && more < 40 && P.hers > more * 2);
    t.check("the vote: a happy town helps, an angry one hurts, never more than two people's worth", F.record({ trust: 100, fun: 100 }).endorse === 2 && F.record({ rents: 100, food: 100 }).against === 2 && F.record({}).endorse === 0 && F.record({}).against === 0);
    // court: the defence that answers what they said is the one that works
    let dq = 0; for (let k = 0; k < 400; k++) { const i = I.surprise("ct" + k), r = I.start(i, {}, 0, "ct" + k); for (const f of r.fights) { const D = I.defences(r, f.who, {}), v = I.voices(i, {}).find(x => x.who === f.who); if (D.length !== 3 || D.filter(d => d.add > 0).length !== 1 || D.find(d => d.add > 0).tag !== v.tag || JSON.stringify(D) !== JSON.stringify(I.defences(r, f.who, {}))) dq++; } }
    t.check("three defences, exactly one answers what they're afraid of, the same on every machine", dq === 0, String(dq));
    // signing for a mayor she isn't: harder, not hopeless
    const fo = (h, w) => { let s = 0; for (let q = 1; q <= 14; q++) { const j = mk("freeze", "rents", "midwood", h); j.seed = q * 7919; s += I.oddsFought(j, w, 16); } return s / 14; }, forged = fo("order", {}), real = fo("order", { mayor: "midwood" });
    t.check(`a nobody signs for the mayor and fights for it: ${Math.round(forged * 100)} % (the mayor herself ${Math.round(real * 100)} %)`, forged > 0.4 && forged < 0.8 && real > forged);

    // ── building against somebody's idea ──
    let rv = 0, rvBad = [], none = 0; const weird = new Set();
    for (const i of I.every()) if (i.how === "own") for (const by of ["player", "landlords", "kids"]) {
      const r = Object.assign(I.start(i, {}, 0, "o1abcdef"), { by }), L = I.rivals(r, {}, { can: x => x.do === "build" }); if (!L.length) { if (I.WHAT[i.what].kind !== "rumour") none++; continue; }
      for (const x of L) { rv++; const q = I.start(x, {}, 0, "i1abcdef"), s = I.sentence(x, {}), P = I.price(x, {}), f = q.fights[0];
        if (I.check(x) || x.opts.vs !== "o1abcdef" || I.INTERESTS[x.opts.vb].spare || !f || f.who !== x.opts.vb || q.fights.filter(y => y.who === f.who).length !== 1 || P.hers <= 0 || I.WHERE[x.where].town !== I.WHERE[i.where].town || (x.do === i.do && x.what === i.what) || JSON.stringify(I.clean(JSON.parse(JSON.stringify(x)))) !== JSON.stringify(x)) rvBad.push(s); if (!/ and just to annoy [A-Z]/.test(s)) weird.add(s); }
    }
    t.check(`something can go up against every idea (${rv}): a real sentence in the same town, at a price, and whoever loves theirs fights back; never a child`, rv > 2000 && !none && !rvBad.length && !weird.size, [none, ...rvBad.slice(0, 2), ...[...weird].slice(0, 2)].join(" / "));
    t.check("a made-up opponent is dropped (a child, nobody, a strange id)", [["kids", "o1abcdef"], ["nobody", "o1abcdef"], ["landlords", "x'; DROP"], ["__proto__", "o1abcdef"]].every(([vb, vs]) => { const c = I.clean({ do: "put", what: "garden", where: "mw_j", how: "own", seed: 3, opts: { vs, vb } }); return c && !c.opts.vs && !c.opts.vb; }));
    const riv = n => Array.from({ length: n }, (_, k) => ({ st: "stands", idea: mk("put", ["garden", "stand", "quiet"][k % 3], "mw_j", "own") })); let slope = true; for (let n = 1; n < 12; n++) { const a = I.duel(riv(n)) - I.duel(riv(n - 1)); if (a <= 0 || (n > 1 && a > I.duel(riv(n - 1)))) slope = false; }
    t.check("more against it always takes a little more, never less", slope && I.duel([]) === 0);

    // ── no permit ──
    let pOk = 0, pN = 0, legal = 0, taken = 0, nights = 0, badP = 0; const permitted = { none: 0, bent: 0 };
    for (let k = 0; k < 600; k++) {
      const kind = k % 2 ? "none" : "bent", i = I.clean({ do: "build", what: ["coaster", "spinner", "park", "pickleshop"][k % 4], where: "coney:extra", how: "own", seed: k + 1, opts: { permit: kind } }), row = { id: "p" + k, i: [i.do, i.what, i.where, i.how, i.seed, i.opts], w: [0, k % 6, k % 4, 0, 0], b: 0, a: [], c: [] }, W = I.worldFor(row);
      let run = I.start(i, W, 0, row.id), seen = false;
      for (let b = 1; b < 40 && run.st === "on"; b++) { run = I.rowBeat(run, { a: [], c: [] }, W, b).run; row.b = b; const P = I.paperOf(run); if (P) { seen = true; const id = ["late", "night", "talk", "pay"][(k >> 2) % 4], A = I.acts(run, P.who, W).find(a => a.id === id); if (A) { run = I.act(run, P.who, id, W).run; row.a.push([b, P.who, id, 0]); if (id === "night" && I.paperOf(run) && I.paperOf(run).night) nights++; if (id === "late") { legal++; if (run.idea.opts.permit || I.paperOf(run) || A.cost < 60) badP++; } } } }
      if (seen) permitted[kind]++; if (run.seized) { taken++; if (run.st !== "fell") badP++; } pN++;
      const far = I.replay(JSON.parse(JSON.stringify(row))); if (far.st === run.st && far.up === run.up && far.seized === run.seized && JSON.stringify([far.idea, I.paperOf(far)]) === JSON.stringify([run.idea, I.paperOf(run)])) pOk++;
    }
    t.check(`no permit: the red paper always comes, a cousin's permit gets by sometimes; bought late it's legal; the town keeps a few (${JSON.stringify(permitted)}, ${legal} bought, ${nights} nights, ${taken} taken)`, permitted.none === 300 && permitted.bent > 120 && permitted.bent < 290 && legal > 50 && nights > 20 && taken > 5 && !badP);
    t.check(`another screen has the same paper on the same fence at the same time (${pOk}/${pN})`, pOk === pN);
    const pr = o => I.price(mk("build", "coaster", "coney:extra", "own", o), {}).hers; t.check("cheaper without, dearer when it's bought late", pr({ permit: "none" }) < pr({}) && pr({ permit: "none" }) * (1 + I.TUNE.noPermit.late) > pr({}));
    t.check("nothing is halfway about a permit (it costs what it costs)", [1, 2, 3, 4, 5, 6].every(s => { const r = I.step(I.start(mk("build", "coaster", "coney:extra", "own", { permit: "none" }), {}, 0, "h" + s), {}, 1).run; return r.fights.every(f => I.change(r.idea, f.who, {}).every(x => x.opts.permit === "none" || !I.needsWorks(x))); }));

    // ── two behind one idea ──
    let mOk = 0, wonA = 0, wonB = 0, mBad = 0; const M = 400;
    for (let k = 0; k < M; k++) {
      const i = I.surprise("mate" + k), row = { id: "m" + k, i: [i.do, i.what, i.where, i.how, i.seed, i.opts], w: [0, k % 6, k % 4, 0, 0], b: 0, a: [], c: [], p: [], j: 1, m: "Perl" }, W = I.worldFor(row), end = r => r.st === "stands" || r.st === "done";
      let one = I.start(i, W, 0, row.id), two = one; for (let b = 1; b < 30 && one.st === "on"; b++) one = I.rowBeat(one, { a: [], c: [] }, W, b).run;
      for (let b = 1; b < 30 && two.st === "on"; b++) { two = I.rowBeat(two, row, W, b).run; row.b = b; const f = two.st === "on" && two.fights.find(x => x.on && x.left > 1 && !I.INTERESTS[x.who].spare); if (f && k % 3) row.p.push([b + 1, f.who, "talk", 0]); }
      if (end(one)) wonA++; if (end(two)) wonB++; if (end(one) && !end(two)) mBad++;
      const far = I.replay(JSON.parse(JSON.stringify(row))); if (far.st === two.st && far.up === two.up) mOk++;
    }
    t.check(`a partner helps and never hurts: ${wonA} of ${M} alone, ${wonB} with her; the same on every screen (${mOk})`, wonB > wonA && mBad === 0 && mOk === M);
    const mr = I.cleanRow({ id: "x", i: ["freeze", "rents", "midwood", "own", 5, {}], w: [0, 0, 0, 3, 0], b: 5, a: [], c: [], p: [[1, "kids", "lean"], [1, "tenants", "change"], [2, "tenants", "talk"], [9, "tenants", "talk"]], m: "y".repeat(99), j: -4 });
    t.check("…what a partner may say is checked in a row from anywhere: no child leaned on, not the sentence, not the future", mr.p.length === 1 && mr.p[0][2] === "talk" && mr.m.length === 24 && mr.j === 0, JSON.stringify(mr));
    let sh = 0; for (const i of I.every()) if (i.how === "own" && I.isBusiness(i)) { const s = I.shareOf(i, {}); if (s < I.TUNE.mate.least || s > Math.max(40, I.price(i, {}).hers * 0.26) || I.tillOf(s, 0) * 200 > s) sh++; } t.check("her part costs real coins and comes back no faster than anybody's", sh === 0, String(sh));
  },
};
