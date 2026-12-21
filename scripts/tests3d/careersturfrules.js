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
  },
};
