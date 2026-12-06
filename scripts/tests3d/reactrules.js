// 🌍 THE WORLD REACTS — the pure rules (features/react/rules.js + stances.js + situations/, ci/react, roadmap 61), in Node.
//   • the facts come from counters the game keeps + deeds; a person knows only what they SAW; a group what its people saw
//   • the picker: one thing at a time, the cooldown after "not now", channels, 18+ rows off without ctx.adult, deterministic
//   • stances: the same facts → the same outcome, every time (nothing to re-roll by reloading); drunk → the careful ones go
//   • every chain can reach each of its ends; every row has a first beat → a consequence ≥ 1 played day later
//   • GOLDEN RULE 5: no situation pays coins (only costs — a sink), and the end states' offers are things
module.exports = {
  name: "reactrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "react");
    const imp = f => import(url.pathToFileURL(path.join(base, f)).href);
    const R = await imp("rules.js"), ST = await imp("stances.js"), D = await imp("data.js"), C = await imp("cast.js"), SI = await imp("situations/index.js");
    const CAST = C.CAST;

    t.check("the switch lands OFF in the source (the coordinator switches it on)", D.SWITCH.on === false);
    t.check("≤ 6 facts", D.FACTS.length >= 4 && D.FACTS.length <= 6);

    // ── facts from counters ──
    const none = R.facts("*", {}, [], CAST);
    t.check("a brand-new player: every fact at 0", D.FACTS.every(f => none[f] === 0));
    const brib = { uwBribes: 3 };
    t.check(`three envelopes at stops → crooked at the precinct (${R.level("crooked", "law", brib, [], CAST)}) more than on the block (${R.level("crooked", "street", brib, [], CAST)})`,
      R.level("crooked", "law", brib, [], CAST) >= 2 && R.level("crooked", "law", brib, [], CAST) > R.level("crooked", "street", brib, [], CAST));
    t.check("paid camera tickets → trusted at the precinct", R.level("trusted", "law", { camPaid: 8 }, [], CAST) >= 2);
    t.check("notoriety (memory) → feared everywhere", R.level("feared", "street", { notoriety: 3 }, [], CAST) >= 2 && R.level("feared", "hall", { notoriety: 3 }, [], CAST) >= 2);
    t.check("levels cap at 3", R.level("crooked", "law", { uwBribes: 999 }, [], CAST) === 3);

    // ── deeds: who SAW it ──
    const deeds = [{ k: "x", m: { generous: 3 }, w: ["feldman"], g: "street", d: 0 }];
    t.check("Mrs. Feldman saw her kindness: generous to HER", R.level("generous", "feldman", {}, deeds, CAST) >= 2);
    t.check("…Officer Knish didn't see it (a person knows only what they saw)", R.level("generous", "knish", {}, deeds, CAST) === 0);
    t.check("…the block knows it (one of theirs saw)", R.level("generous", "street", {}, deeds, CAST) >= 2);
    t.check("…the precinct doesn't", R.level("generous", "law", {}, deeds, CAST) === 0);
    t.check("a negative deed can't push a fact below 0", R.level("trusted", "*", {}, [{ k: "y", m: { trusted: -9 }, w: [], g: "street" }], CAST) === 0);
    t.check("how a group sees her: the strongest fact at level ≥ 2", R.strongest({ generous: 3, crooked: 2, wild: 0, feared: 0, trusted: 0 }) === "generous" && R.strongest({ generous: 1 }) === "");
    t.check("every group × fact has a line for 📱 › Who knows you", Object.keys(D.GROUPS).every(g => D.FACTS.every(f => D.SEEN[g] && D.SEEN[g][f])));

    // ── the cast: records with relations (landing 4's gossip walks them) ──
    const ids = Object.keys(CAST);
    t.check(`${ids.length} people, each a record (group · nature · relations to people who exist)`, ids.every(id => {
      const p = CAST[id]; return p.name && D.GROUPS[p.group] && Array.isArray(p.nature) && p.nature.every(n => ST.SCORE.kind.nature[n] != null || ["nosy", "strict", "soft", "proud", "greedy", "tough"].includes(n))
        && Object.keys(p.rel || {}).every(o => CAST[o] && ["family", "friend", "feud", "debt"].includes(p.rel[o]));
    }));

    // ── stances ──
    const P = (o = {}) => Object.assign({ state: "sober", rung: 0, coins: 500 }, o, { lv: f => (o.lv && o.lv[f]) | 0 });
    const sober = ST.stances(CAST.sal, P(), { bribe: 20 });
    t.check(`sober, nobody: ${sober.join(" · ")} (no threaten, no rank, no "say what you think")`, sober.includes("kind") && sober.includes("lie") && sober.includes("bribe") && !sober.includes("threaten") && !sober.includes("rank") && !sober.includes("truth"));
    const drunk = ST.stances(CAST.sal, P({ state: "drunk", rung: 4, lv: { feared: 2 } }), { bribe: 20 });
    t.check(`drunk, a Macher, feared: ${drunk.join(" · ")} — the careful ones are missing`, !drunk.includes("kind") && !drunk.includes("lie") && !drunk.includes("bribe") && drunk.includes("truth") && drunk.includes("rank") && drunk.includes("threaten"));
    t.check("tipsy: \"say what you really think\" is there, the careful ones too", (s => s.includes("truth") && s.includes("kind"))(ST.stances(CAST.sol, P({ state: "tipsy" }))));
    t.check("no envelope without the coins for it", !ST.stances(CAST.sal, P({ coins: 5 }), { bribe: 20 }).includes("bribe"));
    let same = true;
    for (const id of Object.keys(CAST)) for (const s of ST.ORDER) for (let k = 0; k < 5; k++) {
      const p = P({ state: k % 2 ? "drunk" : "tipsy", rung: k, lv: { trusted: k % 4, crooked: (k + 1) % 4, feared: k % 3, wild: k % 2 } });
      if (JSON.stringify(ST.resolve(s, CAST[id], p)) !== JSON.stringify(ST.resolve(s, CAST[id], p))) same = false;
    }
    t.check("a stance's outcome is the same every time for the same facts (no dice to re-roll)", same);
    t.check("natures decide: an envelope works on greedy Sal, never on strict Mrs. Teitelbaum", ST.resolve("bribe", CAST.sal, P()).ok && !ST.resolve("bribe", CAST.teitelbaum, P({ lv: { crooked: 3 } })).ok);
    t.check("a threat bounces off tough Mr. Pincus even when she's feared; soft Yanky folds", !ST.resolve("threaten", CAST.pincus, P({ lv: { feared: 3 } })).ok && ST.resolve("threaten", CAST.yanky, P({ lv: { feared: 2 } })).ok);
    t.check("a lie fools soft Chaim, not nosy Mrs. Gold; caught once → harder with that person", ST.resolve("lie", CAST.chaim, P()).ok && !ST.resolve("lie", CAST.gold, P()).ok && !ST.resolve("lie", CAST.chaim, P({ liar: true })).ok);
    t.check("pulling rank needs real standing (rung 3 fails with proud Sal, rung 5 works with the greedy mayor)", !ST.resolve("rank", CAST.sal, P({ rung: 3 })).ok && ST.resolve("rank", CAST.mayor, P({ rung: 5 })).ok);
    t.check("trust pays: a lie lands with someone who trusts her", !ST.resolve("lie", CAST.pomerantz, P()).ok && ST.resolve("lie", CAST.pomerantz, P({ lv: { trusted: 3 } })).ok);
    t.check("every stance leaves a mark for both outcomes (the crooked way closes doors)", ST.ORDER.every(s => ST.MARKS[s] && ST.MARKS[s].ok && ST.MARKS[s].no) && ST.MARKS.bribe.ok.crooked > 0);

    // ── the situations ──
    const rows = SI.ROWS;
    t.check(`${rows.length} situations (14–18) in ${Object.keys(SI.CHAINS).length} chains (5–6)`, rows.length >= 14 && rows.length <= 18 && Object.keys(SI.CHAINS).length >= 5 && Object.keys(SI.CHAINS).length <= 6);
    const uniq = new Set(rows.map(r => r.id));
    t.check("every row: an id, a chain, a who in the cast, a channel, when(), a hook, an ask, 2–4 choices", uniq.size === rows.length && rows.every(r => {
      const F = R.view({ lv: () => 0, state: "sober", S: { chose: {}, flags: {} }, day: 0 });
      const who = R.val(r.who, F);
      return r.chain && SI.CHAINS[r.chain] && r.thread && (CAST[who] || typeof r.who === "function") && /^(street|text|room:\w+)$/.test(r.where) && typeof r.when === "function"
        && (r.hook) && (r.ask) && r.choices.length >= 2 && r.choices.length <= 5;
    }));
    const moneyWords = /"(pay|paid|reward|coins|give|earn|win)"\s*:\s*[1-9]/;
    t.check("GOLDEN RULE 5: no situation PAYS coins — choices only cost (a sink)", rows.every(r => r.choices.every(c => {
      const parts = [c, c.ok || {}, c.no || {}];
      return parts.every(b => !(b.pay > 0) && !(b.coins > 0) && !(b.reward > 0) && !(b.cost < 0)) && !moneyWords.test(JSON.stringify(c));
    })));
    t.check("an 18+ row is marked adult (the drinks chain)", rows.filter(r => r.chain === "drinks").every(r => r.adult));
    t.check("nothing holy is a prop or a reward (no shul / prayer / Torah / kiddush words in a situation)", !/\b(shul|daven|pray|torah|kiddush|tefill|siddur|mitzvah)/i.test(JSON.stringify(rows.map(r => [r.hook, r.ask, r.choices]))));
    for (const ch of Object.keys(SI.CHAINS)) {
      const want = Object.entries(SI.CHAINS[ch].threads).flatMap(([th, e]) => e.map(x => th + ":" + x)).sort();
      const got = R.explore(rows, ch).sort();
      t.check(`chain "${ch}": every end is reachable (${want.length}: ${want.join(", ")})`, JSON.stringify(got) === JSON.stringify(want), `got ${got.join(", ")}`);
    }
    // each thread: a first beat with no `since`, and a later beat that waits ≥ 1 played day
    for (const ch of Object.keys(SI.CHAINS)) for (const th of Object.keys(SI.CHAINS[ch].threads)) {
      const R0 = rows.filter(r => r.thread === th);
      const first = R0[0], later = R0.slice(1);
      const F0 = { chose: {}, flags: {} };
      const mk = (S, day) => R.view({ lv: () => 3, state: "drunk", rung: 5, coins: 9999, power: true, plaques: 1, town: "midwood", day, adult: true, S });
      const fake = { chose: {}, flags: {} };
      fake.chose[first.id] = { c: "x", o: "", d: 5 };
      for (const k of ["solNight", "chaimHome", "mayor", "pincus", "knish", "rent", "wallet", "kid"]) fake.flags[k] = undefined;
      const early = later.every(r => !r.when(mk(fake, 5)));
      t.check(`thread "${th}": the consequence waits ≥ 1 played day after "${first.id}"`, later.length >= 1 && early);
    }

    // ── the picker ──
    const S = { seen: {}, done: {} };
    const F = R.view({ lv: () => 0, state: "sober", rung: 0, coins: 500, town: "midwood", day: 0, adult: true, S: { chose: {}, flags: {} } });
    const envOf = (o = {}) => Object.assign({ F, now: 1e12, S, chan: { street: true, room: null, text: true }, adult: true, town: "midwood" }, o);
    const firsts = new Set(Object.values(SI.CHAINS).flatMap(c => Object.keys(c.threads)).map(th => rows.find(r => r.thread === th).id));
    const Fbig = R.view({ lv: () => 3, state: "drunk", rung: 5, coins: 9999, town: "midwood", day: 9, adult: true, power: true, plaques: 1, S: { chose: {}, flags: {} } });
    const fresh0 = R.eligible(rows, envOf({ F: Fbig, chan: { street: true, room: "bar", text: true } }));
    t.check(`a new player is only ever offered a FIRST beat (${fresh0.map(r => r.id).join(", ")})`, fresh0.length > 0 && fresh0.every(r => firsts.has(r.id)));
    const a = R.pick(rows, envOf()), b = R.pick(rows, envOf());
    t.check(`the pick is deterministic (${a && a.id} = ${b && b.id})`, a && b && a.id === b.id);
    S.seen[a.id] = 1e12;
    const c2 = R.pick(rows, envOf({ now: 1e12 + 60000 }));
    t.check(`"not now" → that one rests for its cooldown (${a.id} not offered a minute later; ${c2 && c2.id} instead)`, !c2 || c2.id !== a.id);
    const back = R.eligible(rows, envOf({ now: 1e12 + (a.cooldown || D.TUNE.cooldown) * 60000 + 1 })).some(r => r.id === a.id);
    t.check("…and may come back after it, never before (no nagging)", back);
    S.done[a.id] = 1;
    t.check("a chosen row is done (once)", !R.eligible(rows, envOf({ now: 2e12 })).some(r => r.id === a.id));
    t.check("no street channel, no text → nothing on the street or the phone", R.eligible(rows, envOf({ chan: { street: false, room: null, text: false } })).length === 0);
    const Fd = R.view({ lv: () => 0, state: "drunk", rung: 0, coins: 500, town: "midwood", day: 0, adult: true, S: { chose: {}, flags: {} } });
    t.check("drunk on foot: Chaim's ask can come (18+ on)", R.eligible(rows, envOf({ F: Fd })).some(r => r.id === "friendDrive"));
    t.check("…ctx.adult off: no 18+ row at all", !R.eligible(rows, envOf({ F: Fd, adult: false, chan: { street: true, room: "bar", text: true } })).some(r => r.adult));
  },
};
