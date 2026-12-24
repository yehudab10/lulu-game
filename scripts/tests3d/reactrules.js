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

    t.check("the switch is ON in the source (since 2026-12-07: the coordinator looked, then switched it on)", D.SWITCH.on === true);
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
    t.check("Mrs. Birnbaum saw her kindness: generous to HER", R.level("generous", "feldman", {}, deeds, CAST) >= 2);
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
    // (ci/freedom, golden rule 14: a Nobody may pull rank and lean on people — she just does worse; "say what you think" is a drink's)
    t.check(`sober, nobody: ${sober.join(" · ")} (rank + threaten offered to anyone, no "say what you think")`, sober.includes("kind") && sober.includes("lie") && sober.includes("bribe") && sober.includes("threaten") && sober.includes("rank") && !sober.includes("truth"));
    t.check("…and a Nobody pulling rank is laughed off, even by the greedy mayor (a Macher's works)", !ST.resolve("rank", CAST.mayor, P({ rung: 0 })).ok && ST.resolve("rank", CAST.mayor, P({ rung: 5 })).ok && ST.MARKS.rank.no.wild > 0);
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
    t.check("natures decide: an envelope works on greedy Sal, never on strict Mr. Stempler", ST.resolve("bribe", CAST.sal, P()).ok && !ST.resolve("bribe", CAST.teitelbaum, P({ lv: { crooked: 3 } })).ok);
    t.check("a threat bounces off tough Mr. Pincus even when she's feared; soft Ezzy folds", !ST.resolve("threaten", CAST.pincus, P({ lv: { feared: 3 } })).ok && ST.resolve("threaten", CAST.yanky, P({ lv: { feared: 2 } })).ok);
    t.check("a lie fools soft Lipa, not nosy Mrs. Fruchter; caught once → harder with that person", ST.resolve("lie", CAST.chaim, P()).ok && !ST.resolve("lie", CAST.gold, P()).ok && !ST.resolve("lie", CAST.chaim, P({ liar: true })).ok);
    t.check("pulling rank needs real standing (rung 3 fails with proud Sal, rung 5 works with the greedy mayor)", !ST.resolve("rank", CAST.sal, P({ rung: 3 })).ok && ST.resolve("rank", CAST.mayor, P({ rung: 5 })).ok);
    t.check("trust pays: a lie lands with someone who trusts her", !ST.resolve("lie", CAST.pomerantz, P()).ok && ST.resolve("lie", CAST.pomerantz, P({ lv: { trusted: 3 } })).ok);
    t.check("every stance leaves a mark for both outcomes (the crooked way closes doors)", ST.ORDER.every(s => ST.MARKS[s] && ST.MARKS[s].ok && ST.MARKS[s].no) && ST.MARKS.bribe.ok.crooked > 0);

    // ── the situations ──
    const all = SI.ROWS;
    const rows = all.filter(r => !SI.RECURRING.includes(r.id));          // (the chains; the recurring social rows are below)
    const first = rows.filter(r => r.chain !== "match");
    t.check(`landing 1's content: ${first.length} situations (14–18) in ${new Set(first.map(r => r.chain)).size} chains (5–6)`, first.length >= 14 && first.length <= 18 && new Set(first.map(r => r.chain)).size >= 5 && new Set(first.map(r => r.chain)).size <= 6);
    const uniq = new Set(rows.map(r => r.id));
    t.check("every row: an id, a chain, a who in the cast, a channel, when(), a hook, an ask, 2–4 choices", uniq.size === rows.length && rows.every(r => {
      const F = R.view({ lv: () => 0, state: "sober", S: { chose: {}, flags: {} }, day: 0 });
      const who = R.val(r.who, F);
      return r.chain && SI.CHAINS[r.chain] && r.thread && (CAST[who] || typeof r.who === "function") && /^(street|text|room:\w+)$/.test(r.where) && typeof r.when === "function"
        && (r.hook) && (r.ask) && r.choices.length >= 2 && r.choices.length <= 5;
    }));
    const moneyWords = /"(pay|paid|reward|coins|give|earn|win)"\s*:\s*[1-9]/;
    t.check("GOLDEN RULE 5: no situation PAYS coins — choices only cost (a sink)", all.every(r => r.choices.every(c => {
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
    t.check("drunk on foot: Lipa's ask can come (18+ on)", R.eligible(rows, envOf({ F: Fd })).some(r => r.id === "friendDrive"));
    t.check("…ctx.adult off: no 18+ row at all", !R.eligible(rows, envOf({ F: Fd, adult: false, chan: { street: true, room: "bar", text: true } })).some(r => r.adult));

    // ═══ LANDINGS 4–6 ═══
    const SO = await imp("social.js"), FV = await imp("favours.js"), SE = await imp("secrets.js"), SOC = await imp("situations/social.js");
    const cids = Object.keys(CAST);
    t.check(`a cast that knows each other: ${cids.length} people (30–40), every relation points at someone real`, cids.length >= 30 && cids.length <= 40
      && cids.every(a => Object.entries(CAST[a].rel || {}).every(([b, k]) => CAST[b] && ["family", "friend", "feud", "debt"].includes(k))));
    t.check("every person has a group, a nature (known traits) and where to find them", cids.every(a => D.GROUPS[CAST[a].group] && (CAST[a].nature || []).every(n => ["soft", "proud", "greedy", "strict", "nosy", "tough"].includes(n)) && CAST[a].at));
    t.check("where they are by the hour (the bartender's at the bar in the evening, home asleep by day)", /bar/.test(C.whereAt("sol", 20)) && /asleep/.test(C.whereAt("sol", 10)));
    const G = SO.graph(CAST);
    t.check("relations read both ways (Birnbaum ⇄ Grossman: a feud)", G.feldman.grossman === "feud" && G.grossman.feldman === "feud");
    // ── witnesses + gossip ──
    const dw = { k: "wallet:keep", m: { crooked: 2 }, w: ["yanky"], g: "street", d: 0 };
    const k0 = SO.knowers(dw, CAST, G, 0), k1 = SO.knowers(dw, CAST, G, 1), k3 = SO.knowers(dw, CAST, G, 3);
    t.check(`day 0: Ezzy saw it, and his family hears at once (${[...k0.keys()].join(", ")})`, k0.has("yanky") && k0.has("gold") && !k0.has("teitelbaum"));
    t.check(`day 1: Mrs. Fruchter's friend Mr. Stempler has heard (${[...k1.keys()].length} know)`, k1.has("teitelbaum") && k1.get("teitelbaum").from === "gold");
    t.check(`day 3: it reached City Hall's mayor through Mr. Stempler, never more than ${SO.HOPS} tellers away (${[...k3.keys()].join(", ")})`, k3.has("mayor") && [...k3.values()].every(v => v.hop <= SO.HOPS));
    const kd = R.level("crooked", "hall", {}, SO.known([dw], CAST, G, 0), CAST), kd3 = R.level("crooked", "hall", {}, SO.known([dw], CAST, G, 3), CAST);
    t.check(`City Hall's opinion follows the story: crooked ${kd} on the day → ${kd3} once it got there`, kd === 0 && kd3 >= 1);
    const tough = { k: "x", m: { wild: 2 }, w: ["pincus"], g: "street", d: 0 };
    t.check("a TOUGH witness keeps it to himself (Mr. Pincus tells nobody — not even his friend Grossman)", SO.knowers(tough, CAST, G, 9).size === 1);
    t.check("what nobody saw is a SECRET: it counts nowhere and travels nowhere", SO.knowers({ k: "x", m: { crooked: 3 }, w: [], d: 0 }, CAST, G, 9).size === 0
      && R.level("crooked", "street", {}, SO.known([{ k: "x", m: { crooked: 3 }, w: [], g: "street", d: 0, s: true }], CAST, G, 9), CAST) === 0);
    const hushed = Object.assign({}, dw, { h: ["yanky"] });
    t.check("a HUSHED witness doesn't pass it on (Ezzy kept quiet: only Ezzy knows)", SO.knowers(hushed, CAST, G, 9).size === 1);
    const loud = { k: "x", m: { wild: 1 }, w: ["kvetchman"], g: "street", d: 0, loud: true };
    t.check("LOUD (a refused hush): the whole of the teller's group knows the next day", cids.filter(i => CAST[i].group === "street").every(i => SO.knowers(loud, CAST, G, 1).has(i)));
    const G2 = SO.graph(CAST, { "feldman|grossman": "" });
    t.check("her changes to the map stick: peace on the corner removes the feud", !G2.feldman.grossman && G.feldman.grossman === "feud");
    // ── the group chat ──
    const chat = SO.chat([dw], CAST, G, 3, D.TELL, D.VOICE);
    t.check(`the group chat: the story in each teller's voice (${chat.length} posts, e.g. "${chat[0] && chat[0].text}")`, chat.length >= 2 && chat.every(m => /Lulu kept a wallet she found/.test(m.text)) && new Set(chat.map(m => m.text)).size >= 2);
    t.check("…only from people who were TOLD (a witness doesn't post), never more than its cap", chat.every(m => m.who !== "yanky") && chat.length <= SO.CHAT.max);
    t.check("every nature has a voice; every TELL line is about what SHE did", ["soft", "proud", "greedy", "strict", "nosy", "tough"].every(n => D.VOICE[n] && D.VOICE[n].includes("{what}")));
    t.check("the paper's line: the biggest thing she did that week that anyone knows", SO.biggest([dw, { k: "y", m: { generous: 1 }, w: ["feldman"], d: 0 }], CAST, G, 1) === dw && !SO.biggest([{ k: "z", m: { wild: 3 }, w: [], d: 0, s: true }], CAST, G, 1));
    // ── hush: someone who'd talk saw her ──
    const hs = SO.hushable([{ k: "copAsks:pay", m: { crooked: 2 }, w: ["knish"], d: 0 }], CAST, G, 1);
    t.check(`one greedy witness to a crooked deed "wants something" (${hs && hs.who})`, hs && hs.who === "knish");
    t.check("…not a tough one, not a kind deed, not once hushed, not days later", !SO.hushable([tough], CAST, G, 0) && !SO.hushable([{ k: "g", m: { generous: 2 }, w: ["knish"], d: 0 }], CAST, G, 0)
      && !SO.hushable([Object.assign({}, dw, { h: ["yanky"] })], CAST, G, 0) && !SO.hushable([{ k: "copAsks:pay", m: { crooked: 2 }, w: ["knish"], d: 0 }], CAST, G, 9));
    // ── secrets ──
    t.check(`${Object.keys(SE.SECRETS).length} secrets about the cast: each about / from / wants is a real person, the one who wants it isn't the subject`, Object.values(SE.SECRETS).every(s => CAST[s.about] && CAST[s.from] && CAST[s.wants] && s.wants !== s.about && s.line)
      && SE.ORDER.every(id => SE.SECRETS[id]) && SE.ORDER.length === Object.keys(SE.SECRETS).length);
    t.check("nothing holy, nothing sexual, nobody's health in a secret", !/\b(shul|daven|pray|torah|kiddush|mitzvah|sex|naked|cancer|sick|pregnan)/i.test(JSON.stringify(SE.SECRETS)));
    // ── the corner ──
    t.check("every corner argument is between two people who really feud", SOC.ARGUE.every(A => G[A.a] && G[A.a][A.b] === "feud"));
    // ── 🤝 FAVOURS: golden rule 5 + one-shot + cooldown ──
    const favs = Object.entries(FV.FAVOURS).flatMap(([w, L]) => L.map(f => Object.assign({ who: w }, f)));
    t.check(`${favs.length} favours from ${Object.keys(FV.FAVOURS).length} people, each one of the wired kinds (${FV.KINDS.join(" · ")})`, favs.length >= 12 && favs.every(f => CAST[f.who] && FV.KINDS.includes(f.do) && f.cd >= 1));
    t.check("GOLDEN RULE 5: no favour pays coins (no coin field; a waive is capped and only lowers a charge she'd pay)", favs.every(f => !("coins" in f) && !("pay" in f) && !("reward" in f) && (f.do !== "waive" || (f.max > 0 && f.max <= 120)) && (f.do !== "open" || f.pct <= 0.1)));
    t.check("…and a call-in only ever COSTS her (≥ 0)", Object.values(FV.CALLIN).every(c => (c.cost | 0) >= 0 && c.ask && c.yes));
    const FS = { owe: {}, used: {}, cold: {} };
    t.check("nobody owes her → nothing to ask", FV.askable("feldman", FS, 0, true).length === 0);
    FV.owe(FS, "feldman", 1, D.FAVOUR.owe);
    t.check("Mrs. Birnbaum owes her one → a kugel or an alibi", FV.askable("feldman", FS, 0, true).map(f => f.id).join() === "kugel,alibi");
    const sp = FV.spend("feldman", "kugel", FS, 0, true);
    t.check("ONE-SHOT: asking spends the debt (nothing more to ask)", sp && sp.id === "kugel" && !FS.owe.feldman && FV.askable("feldman", FS, 0, true).length === 0 && FV.spend("feldman", "kugel", FS, 0, true) === null);
    FV.owe(FS, "feldman", 1, D.FAVOUR.owe);
    t.check("COOLDOWN: owed again the same day, the kugel waits its days (the alibi is still there)", !FV.askable("feldman", FS, 0, true).some(f => f.id === "kugel") && FV.askable("feldman", FS, 0, true).some(f => f.id === "alibi")
      && FV.askable("feldman", FS, 2, true).some(f => f.id === "kugel"));
    t.check(`capped both ways (±${D.FAVOUR.owe}): ten good turns are still ${D.FAVOUR.owe} favours`, (() => { const X = { owe: {} }; for (let i = 0; i < 10; i++) FV.owe(X, "sol", 1, D.FAVOUR.owe); for (let i = 0; i < 10; i++) FV.owe(X, "knish", -1, D.FAVOUR.owe); return X.owe.sol === D.FAVOUR.owe && X.owe.knish === -D.FAVOUR.owe; })());
    FS.cold.feldman = 7;
    t.check("saying no to a call-in closes their favours for a while", FV.askable("feldman", FS, 3, true).length === 0 && FV.askable("feldman", FS, 7, true).length > 0);
    t.check("18+ favours need ctx.adult (Sol's round, the door)", FV.askable("sol", { owe: { sol: 1 } }, 0, false).length === 0 && FV.askable("sol", { owe: { sol: 1 } }, 0, true).length === 1);
    const L2 = FV.ledger({ owe: { sol: 2, knish: -1 } });
    t.check("the ledger: who owes her, whom she owes", L2.theyOwe[0][0] === "sol" && L2.theyOwe[0][1] === 2 && L2.sheOwes[0][0] === "knish");
    // ── the social rows ──
    const soc = all.filter(r => SI.RECURRING.includes(r.id));
    t.check(`the recurring rows (${soc.map(r => r.id).join(", ")}): "Not now" is the runner's; each has 2–4 choices and nobody to be about = never offered`, soc.length === 4 && soc.every(r => r.choices.length >= 2 && r.choices.length <= 4 && r.once === false && r.cooldown >= 60)
      && soc.every(r => { const F0 = R.view({ lv: () => 0, state: "sober", S: { chose: {}, flags: {} }, day: 0 }); Object.assign(F0, { hush: () => null, secret: () => null, callIn: () => "", argue: () => null }); return !r.when(F0); }));

    // ── 🪪 the name audit: the game's own people under their own names (known.js; read from their features' data) ──
    {
      const fs = require("fs");
      const feat = path.join(base, "..");
      const KN = await imp("known.js");
      const bad = [];
      for (const id in KN.KNOWN) {
        const k = KN.KNOWN[id].get(), c = CAST[id];
        if (!c) { bad.push(id + ": not in the cast"); continue; }
        if (KN.bare(k.name) !== c.name) bad.push(`${id}: "${c.name}" ≠ ${KN.KNOWN[id].src} "${k.name}"`);
        if (k.at && k.at !== c.at) bad.push(`${id}: at "${c.at}" ≠ "${k.at}"`);
      }
      for (const id in KN.TEXT) {
        const T = KN.TEXT[id], src = fs.readFileSync(path.join(feat, T.file + ".js"), "utf8");
        if (!CAST[id] || CAST[id].name !== T.name) bad.push(`${id}: "${CAST[id] && CAST[id].name}" ≠ "${T.name}"`);
        if (!src.includes(`name: "${T.name}"`)) bad.push(`${id}: ${T.file} no longer says name: "${T.name}"`);
      }
      t.check(`every cast member the game already has resolves to that feature's record and the names are equal${bad.length ? " — " + bad.join(" · ") : ""}`, bad.length === 0);
      const must = ["sol", "schlomo", "pomerantz", "ostrow", "mayor", "teitelbaum", "lefkowitz", "sal", "moti", "rubin", "tuvia", "teller", "sheldon", "lenny", "shmerel", "ima", "gabbai", "rebbetzin", "eimBayit", "drFeh", "ruchie"];
      const rows = KN.audit(), miss = must.filter(id => (rows.find(r => r.id === id) || {}).src === "new");
      t.check(`the roles the game already has are all mapped to a source (${rows.filter(r => r.src !== "new").length} of ${rows.length}; missing: ${miss.join(", ") || "none"})`, miss.length === 0);
      // (features/bigidea's people ARE these people: its `cast` is one of these ids, under the same name)
      const BP = await import(require("url").pathToFileURL(path.join(feat, "bigidea", "people.js")).href), twins = Object.values(BP.INTERESTS).filter(x => x.cast && (rows.find(r => r.id === x.cast) || { src: "" }).src.startsWith("new"));
      t.check(`the big idea's people are the same people, under the same names (${twins.map(x => x.name).join(", ")})`, twins.length > 0 && twins.every(x => rows.find(r => r.id === x.cast).name === x.name), twins.filter(x => rows.find(r => r.id === x.cast).name !== x.name).map(x => x.cast + " " + x.name).join());
      // the invented ones: no first name (or "Title Surname") one of the game's people already uses
      const all = [];
      (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== "react" && f.name !== "bigidea") walk(q); } else if (f.name.endsWith(".js")) all.push(fs.readFileSync(q, "utf8")); } })(feat);
      const text = all.join("\n"), clash = [];
      for (const r of rows.filter(r => r.src === "new" || r.src.startsWith("new"))) {
        const n = r.name;
        if (/^The /.test(n)) continue;                    // a role ("The officer"), not a name
        const first = /^(Mr\.|Mrs\.|Officer|Yenta) /.test(n) ? n : n.split(" ")[0];
        const re = new RegExp(`name: "${first.replace(/[.]/g, "\\.")}\\b`);
        // (somebody who says `cast: "<this id>"` beside her name IS this person, as the big idea's people are: Mrs. Birnbaum next door, in the bunker)
        const same = new RegExp(`cast: "${r.id}", name: "${first.replace(/[.]/g, "\\.")}\\b`, "g");
        if (re.test(text.replace(same, ""))) clash.push(`${r.id} "${n}"`);
      }
      t.check(`no invented name is one the game already gives someone (${rows.filter(r => r.src.startsWith("new")).map(r => r.name).join(", ")})${clash.length ? " — clash: " + clash.join(", ") : ""}`, clash.length === 0);
      // the old names are gone from every line react says
      const said = fs.readdirSync(base).concat(fs.readdirSync(path.join(base, "situations")).map(f => "situations/" + f)).filter(f => f.endsWith(".js") && f !== "known.js")
        .map(f => fs.readFileSync(path.join(base, f), "utf8")).join("\n");
      const old = ["Moti", "Lenny", "Teitelbaum", "Lefkowitz", "Mrs. Rubin", "Mrs. Gold", "Yanky", "Malka", "Yossi", "Chaim", "Dr. Feh", "Pizza Shmizza", "Mrs. Feldman"].filter(w => new RegExp(`\\b${w.replace(".", "\\.")}\\b`).test(said));
      t.check(`no line react says still uses an old name (${old.join(", ") || "none left"})`, old.length === 0);
    }
  },
};
