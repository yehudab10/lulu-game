// 🕴️ THE BLOCKS' RULES, pure (features/careers/turf.js — roadmap 64 stage 6, plan §12 + §19.3) + the long-run sim
// (scripts/family-sim.mjs), in Node: fast.
//   • golden rule 5 › Corruption may pay: every strategy's coins per played minute (busts, fines, clawbacks counted) are at or
//     below an honest round's; the greedy collector does worse than the patient one; a bust takes back every counted take
//   • golden rule 14 › More never makes less: one more block never lowers the gross a cycle; each step adds a little less
//     (≥ 85 % of the last), never nothing — and no hard limits: a thin envelope, never a refusal by a counter
//   • the people: patience refills over real days, heat cools, the Bureau's case cools slowly; a sit-down needs 2 of 3
//   • the gates are people's lines (Associate, a Farfel block, ours already) — no level wall; cartoon lines + nothing holy
module.exports = {
  name: "careersturfrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url"), fs = require("fs");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "careers");
    const T = await import(url.pathToFileURL(path.join(base, "turf.js")).href);
    const SIM = await import(url.pathToFileURL(path.join(__dirname, "..", "family-sim.mjs")).href);
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const DAY = T.DAY, t0 = Date.UTC(2027, 0, 4, 15);

    // ════ the sim (golden rule 5) ════
    const rows = [];
    for (const rank of [2, 3, 4, 5]) for (const [k, s] of Object.entries(SIM.STRATEGIES)) {
      const r = SIM.simulate(Object.assign({ rank, seed: 11 + rank }, s));
      const honest = rank >= 5 ? SIM.HONEST.don : rank >= 3 ? SIM.HONEST.capo : SIM.HONEST.soldier;
      rows.push({ rank, k, perMin: r.perMin, honest: +honest.toFixed(1), busts: r.busts, coins: r.coins });
    }
    t.check(`every strategy pays less a played minute than an honest round (busts counted) — ${JSON.stringify(rows.map(r => `${r.k}@${r.rank}:${r.perMin}/${r.honest}`))}`, rows.every(r => r.perMin <= r.honest));
    t.check("the greedy collector (every block, three times a day) loses money over a year", rows.filter(r => r.k === "greedy").every(r => r.coins < 0));
    t.check("…and does worse a minute than the patient one", [2, 3, 4, 5].every(rk => rows.find(r => r.k === "greedy" && r.rank === rk).perMin < rows.find(r => r.k === "patient" && r.rank === rk).perMin));
    { const avg = [2, 3, 4, 5].map(rank => [1, 2, 3, 4, 5, 6].reduce((a, sd) => a + SIM.simulate(Object.assign({ rank, seed: sd * 101 }, SIM.STRATEGIES.patient)).coins, 0) / 6);
      t.check(`the patient one comes out ahead on average (corruption may pay — a gamble, not a sure loss): ${avg.map(Math.round).join(" · ")}`, avg.every(x => x > 0)); }
    t.check("busts happen to everyone who collects (the risk is real)", rows.every(r => r.busts > 0));
    // ════ more never makes less ════
    {
      const g = [1, 2, 3, 4, 5, 6].map(n => SIM.grossCycle(n)), steps = g.map((x, i) => (i ? x - g[i - 1] : x));
      t.check(`one more block never lowers the gross a cycle (${g.join(" · ")})`, g.every((x, i) => !i || x > g[i - 1]));
      t.check(`each block adds a little less, never nothing, a gentle slope ≥ 85 % (${steps.join(" · ")})`, steps.every((d, i) => d > 0 && (!i || d >= steps[i - 1] * 0.85 - 1)));
    }
    // ════ the people ════
    {
      const S = T.cleanTurf(null);
      for (const id of ["j13", "m"]) { const r = T.rec(S, "midwood", id); r.mind = true; }
      const e0 = T.envelope(S, "j13", 2);
      const a = T.take(S, "j13", 2, t0, 0.99), b = T.take(S, "j13", 2, t0 + 60000, 0.99);
      t.check(`patience: an envelope taken again soon is thinner, never a refusal (${a.coins} → ${b.coins})`, a.coins === e0 && b.coins < a.coins && b.coins >= 1);
      const c = T.take(S, "j13", 2, t0 + 120000, 0.99), d = T.take(S, "j13", 2, t0 + 180000, 0.99);
      t.check("patience never drops below its floor (no wall)", d.coins >= Math.round(T.TURF.base * T.TURF.patience.min * 0.99) && c.coins >= d.coins);
      T.settle(S, S.b.j13, t0 + 4 * DAY);
      t.check("…and refills over real days", S.b.j13.pat === 1);
      t.check("heat cools (−1 every 2 real days)", S.b.j13.heat <= 2);
      const caseBefore = S.caseN;
      T.settle(S, null, t0 + 30 * DAY);
      t.check("the Bureau's case cools slowly (−1 a real week)", S.caseN < caseBefore && S.caseN >= caseBefore - 5);
      // a bust takes back every counted take on that block + the fine, and she's off it
      const S2 = T.cleanTurf(null); T.rec(S2, "midwood", "j13").mind = true;
      let took = 0; for (let k = 0; k < 3; k++) took += T.take(S2, "j13", 3, t0 + k * DAY, 0.999).coins;
      const bust = T.take(S2, "j13", 3, t0 + 3 * DAY, 0);
      t.check(`a bust: every counted take back (${bust.bust && bust.bust.back} of ${took}) + the fine, off the block`, bust.bust && bust.bust.back === took && bust.bust.fine === T.TURF.fine && !S2.b.j13.mind);
      t.check("the risk grows with heat and with the case, to a cap", T.riskOf({ caseN: 0 }, { heat: 0 }) < T.riskOf({ caseN: 10 }, { heat: 5 }) && T.riskOf({ caseN: 99 }, { heat: 99 }) === T.TURF.risk.cap);
    }
    // ════ who may do what (people's lines, not walls) ════
    {
      const S = T.cleanTurf(null);
      t.check("an Associate gets no block (Aunt Frumie says so)", T.canMind(S, "midwood", "j13", 1) === "associate");
      t.check("a Soldier may mind a Shpilkis block", T.canMind(S, "midwood", "j13", 2) === "");
      t.check("…not a Farfel one (that takes a sit-down)", T.canMind(S, "midwood", "kh", 2) === "farfel");
      t.check("a sit-down is a Capo's", T.canSitDown(S, "midwood", "kh", 2) === "soldier" && T.canSitDown(S, "midwood", "kh", 3) === "");
      t.check("2 of 3 good answers take the block", T.sitDownWon([true, false, true]) && !T.sitDownWon([true, false, false]));
      const w = T.sitDown(S, "midwood", "kh", true, t0);
      t.check("a won sit-down: the block is the family's and hers to mind", w.won && T.ownerOf(S, "midwood", "kh") === "shp" && S.b.kh.mind);
      T.sitDown(S, "midwood", "e15", false, t0);
      t.check("a lost one: the Farfels keep it and her blocks warm up", T.ownerOf(S, "midwood", "e15") === "far" && S.b.kh.heat >= T.TURF.sitdown.annoyed);
      t.check("the sit-down's rounds are seeded (the same seed, the same table)", JSON.stringify(T.sitDownRounds(42)) === JSON.stringify(T.sitDownRounds(42)) && T.sitDownRounds(42).length === 3);
    }
    // ════ the save ════
    t.check("a broken turf save is a fresh one", T.cleanTurf({ v: 2 }).caseN === 0 && Object.keys(T.cleanTurf("x").b).length === 0);
    t.check("careers' clean keeps her turf", R.clean({ v: 1, turf: { v: 1, b: { j13: { own: "shp", mind: true, heat: 3 } }, caseN: 4 } }).turf.b.j13.mind === true);
    // ════ the content lines ════
    const src = fs.readFileSync(path.join(base, "turf.js"), "utf8") + fs.readFileSync(path.join(base, "blocks.js"), "utf8");
    t.check("cartoon only: no weapons, nobody shot", !/\b(gun|pistol|shoot|shot him|knife|blood|kill)\b/i.test(src));
    t.check("nothing holy on any block", !/\b(shul|synagogue|seforim|sefer|torah|mezuzah|tefillin|tallis|yeshiva)\b/i.test(JSON.stringify(T.BLOCKS)));
    t.check("the family's name is picked, never typed", !/<input|prompt\(/.test(src));

    // ════ slice 5 — friends in the family + opt-in turf between players (famfriends.js, pure) ════
    {
      const FF = await import(url.pathToFileURL(path.join(base, "famfriends.js")).href);
      const t1 = new Date(2027, 0, 4, 12).getTime();
      const A = "fidAAAA1", Bf = "fidBBBB2";
      // the bar
      for (const [k, s] of Object.entries(SIM.STRATEGIES)) {
        const ph = SIM.perHour(SIM.simulate(Object.assign({ rank: 5, seed: 31 }, s)));
        if (k === "greedy") t.check(`greedy at the Don's rank loses (${ph}/h)`, ph < 0);
        else t.check(`${k} at the Don's rank stays pocket money below the measured honest bar (${ph}/h < ${SIM.BAR})`, ph < SIM.BAR);
        const wt = SIM.withTurf(s, 1, 31);
        t.check(`…turf with a friend's family adds standing, never coins (${k}: ${wt.perHour}/h, a sit-down pays ${wt.sitdownCoins})`, wt.sitdownCoins === 0 && wt.perHour < SIM.BAR);
      }
      const g = [1, 2, 3, 4, 5, 6].map(n => SIM.grossCycle(n, 5));
      t.check(`more never makes less at the Don's rank too (${g.join(" · ")}): each block adds a little less, never nothing`, g.every((v, i) => i === 0 || (v > g[i - 1] && v - g[i - 1] <= g[i - 1] - (g[i - 2] || 0) + 1e-9)));
      // the record
      const F0 = FF.cleanFam(null);
      t.check("a fresh save: no family, turf off", F0.don === "" && F0.name === -1 && !F0.turf && F0.members.length === 0);
      t.check("a broken save = a fresh one; junk ids / names dropped", JSON.stringify(FF.cleanFam({ v: 1, don: "<b>", name: 99, members: ["x", 5], rival: { "BAD KEY": A, kh: "<x>" } })) === JSON.stringify(F0));
      // naming: picked, never typed
      const D = FF.nameFamily(FF.cleanFam(null), 3);
      t.check(`a Don names her family from the list (${FF.nameOf(D)})`, FF.isDon(D) && FF.nameOf(D) === FF.FF.names[3]);
      t.check("…a typed name can't get in (only an index into the list)", FF.nameOf(FF.nameFamily(FF.cleanFam(null), "the Bad Words")) === "" && FF.cleanFam({ v: 1, don: "me", name: "x" }).name === -1);
      t.check("every picked name is cartoon food (nothing holy, nothing violent)", FF.FF.names.every(n => !/\b(shul|torah|yeshiva|gun|kill|blood)\b/i.test(n)));
      // inviting: friends only, both say yes
      const p = { fid: A, friend: true, blocked: false, inFamily: false };
      t.check("a Don may ask a friend in", FF.inviteWhy(D, 5, p) === "");
      t.check("…never a stranger, never a blocked player, never one in another family", FF.inviteWhy(D, 5, Object.assign({}, p, { friend: false })) === "friend" && FF.inviteWhy(D, 5, Object.assign({}, p, { blocked: true })) === "blocked" && FF.inviteWhy(D, 5, Object.assign({}, p, { inFamily: true })) === "taken");
      t.check("…only a Don, and only once she's named it", FF.inviteWhy(FF.cleanFam(null), 3, p) === "rank" && FF.inviteWhy(FF.cleanFam(null), 5, p) === "name");
      const her = FF.accept(FF.cleanFam(null), Bf, 3, false);
      t.check("no yes from her → nothing in her save", her.don === "");
      FF.accept(her, Bf, 3, true); FF.addMember(D, A);
      t.check("her yes → both saves keep it (hers: the Don; the Don's: her)", her.don === Bf && FF.nameOf(her) === FF.FF.names[3] && D.members.includes(A) && FF.size(D) === 2);
      const full = FF.nameFamily(FF.cleanFam(null), 1); for (let i = 0; i < 9; i++) FF.addMember(full, "fidMEMB" + i);
      t.check(`the table seats ${FF.FF.max} (a person says it — "on the herring?")`, FF.size(full) === FF.FF.max && FF.inviteWhy(full, 5, { fid: "fidZZZZ9", friend: true }) === "full");
      t.check("leaving is free, any time, either side", FF.leave(her).don === "" && FF.leave(D, A).members.length === 0);
      // turf: both Dons, 10 minutes, never mid-sit-down
      const T1 = FF.nameFamily(FF.cleanFam(null), 2);
      FF.turfChoose(T1, true, t1);
      t.check("turf waits 10 minutes before it counts", FF.turfNow(T1, t1 + 9 * 60000, false) === false && FF.turfNow(T1, t1 + 10 * 60000, true) === false && FF.turfNow(T1, t1 + 10 * 60000, false) === true);
      const me = { don: true, turf: true }, them = { fid: A, don: true, turf: true, friend: true, blocked: false };
      t.check("a sit-down: two Dons, both turf on, friends", FF.contestWhy(me, them, T1, t1) === "");
      t.check("…never with turf off on EITHER side, a non-Don, a stranger, a blocked player", FF.contestWhy(me, Object.assign({}, them, { turf: false }), T1, t1) === "turf" && FF.contestWhy({ don: true, turf: false }, them, T1, t1) === "turf"
        && FF.contestWhy(me, Object.assign({}, them, { don: false }), T1, t1) === "don" && FF.contestWhy(me, Object.assign({}, them, { friend: false }), T1, t1) === "friend" && FF.contestWhy(me, Object.assign({}, them, { blocked: true }), T1, t1) === "blocked");
      // the result: the same on both devices, standing only
      t.check("the result is the same on both devices (2 vs 1 → won / lost; equal → tie)", FF.contestResult(2, 1) === "won" && FF.contestResult(1, 2) === "lost" && FF.contestResult(3, 3) === "tie" && FF.contestResult(99, -4) === "won");
      const W = FF.contestApply(T1, "kh", A, "won", t1), Lf = FF.nameFamily(FF.cleanFam(null), 4), Lo = FF.contestApply(Lf, "kh", Bf, "lost", t1);
      t.check("a win = standing (service points), NEVER coins; a loss = the block in the winner's colour on HER map, nothing taken", W.sp === FF.FF.standing && W.coins === 0 && Lo.sp === 0 && Lo.coins === 0 && Lf.rival.kh === Bf);
      t.check("the same Don again the same real day: \"We JUST ate.\" (a person says no — protects the other player)", FF.contestWhy(me, them, T1, t1 + 3600000) === "ate" && FF.contestWhy(me, them, T1, t1 + 86400000) === "");
      t.check("…and winning it back clears the rival's colour", FF.contestApply(Lf, "kh", Bf, "won", t1 + 86400000).sp === 1 && !Lf.rival.kh);
      t.check("nothing ever moves between two players' wallets", FF.coinsBetweenPlayers() === 0);
      t.check("places: never in Dina's mode / abroad / Shabbos / a home / a lobby / offline", ["dina", "abroad", "shabbos", "home", "lobby", "offline"].every(w => FF.placeWhy({ dina: w === "dina", region: w === "abroad" ? "il" : "us", shabbos: w === "shabbos", home: w === "home", lobby: w === "lobby", online: w !== "offline", group: w !== "offline" }) === w) && FF.placeWhy({ region: "us", online: true, group: true }) === "");
      t.check("the turf save carries the family (turf.js › cleanTurf)", T.cleanTurf({ v: 1, b: {}, fam: { v: 1, don: "me", name: 2 } }).fam.name === 2 && T.cleanTurf(null).fam.don === "");
      const fsrc = fs.readFileSync(path.join(base, "famfriends.js"), "utf8") + fs.readFileSync(path.join(base, "famnet.js"), "utf8");
      t.check("famnet never touches a wallet or an item (no addCoins / wallet / payCareer / inventory)", !/addCoins|wallet|payCareer|spend\(|inventory|items\./.test(fs.readFileSync(path.join(base, "famnet.js"), "utf8")));
      t.check("slice 5: cartoon only, picked text only", !/\b(gun|pistol|shoot|knife|blood|kill)\b/i.test(fsrc) && !/<input|prompt\(/.test(fsrc));
    }

    // ════ block names (the coordinator, 2026-12-21: never an empty storefront's sign; unique; findable) ════
    {
      const taken = new Set(T.BLOCKS.midwood.map(b => b.name.toLowerCase()));
      const a = T.blockName(["Coming Soon", "For Lease", "Avenue M Market"], "the Avenue M", taken); taken.add(a.toLowerCase());
      const b = T.blockName(["Coming Soon", "Avenue M Market", "Teitel's Kugel"], "East 15th", taken); taken.add(b.toLowerCase());
      const c = T.blockName(["Closed", "For Lease"], "Coney Island Avenue", taken);
      t.check(`a block is named by its first OPEN shop, unique in the town; none open → its avenue (${[a, b, c].join(" · ")})`, a === "the Avenue M Market block" && b === "the Teitel's Kugel block" && c === "Coney Island Avenue");
      t.check("no block's name is ever a vacancy sign", ["Coming Soon", "For Lease", "Closed", "For Rent", "Vacant"].every(n => T.VACANT.test(n)) && !T.VACANT.test("Avenue M Market"));
      t.check("Shmerel's lines name the block she's sitting down over (no fixed street)", T.SITDOWN.every(r => !/Kings Highway/.test(r.q)) && T.SITDOWN.some(r => r.q.includes("{block}")));
    }
  },
};
