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
        for (const x of v.for.concat(v.against)) if (typeof x.say !== "string" || x.say.length < 12 || !/[.!?*)"]$/.test(x.say) || !x.name) bad.push(["line " + x.who + " " + x.tag + " " + x.say, idea]);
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

    // ── answering a fight ──
    let half = 0, halfOk = 0, lean = 0;
    for (let k = 0; k < 600; k++) {
      const i = I.surprise("f" + k), w = { rung: k % 6 }, run = I.start(i, w, 0);
      for (const f of run.fights) {
        const A = I.acts(run, f.who, w);
        if (A.some(a => a.p <= 0 || a.p > 1 || a.cost < 0)) bad.push(["act", i]);
        if (A.some(a => a.id === "change")) { half++; const c = I.change(i, f.who, w); const vs = I.voices(c[0], w).find(v => v.who === f.who); if (!I.check(c[0]) && (!vs || vs.score > -I.TUNE.care || vs.score > I.voices(i, w).find(v => v.who === f.who).score * 0.6) && JSON.stringify(c[0]) !== JSON.stringify(i)) halfOk++; }
        const L = I.act(run, f.who, "lean", w, 0.999), g = L.run.fights.find(x => x.who === f.who);
        if (!L.ok && g.push > f.push && g.left > f.left) lean++;
        const T = I.act(run, f.who, "talk", w, 0); if (!T.ok || T.run.fights.find(x => x.who === f.who).left || run.fights.find(x => x.who === f.who).left === 0) bad.push(["talk", i]);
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
  },
};
