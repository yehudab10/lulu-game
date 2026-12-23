// 🌍 LIMITS FROM THE WORLD, pure (ci/limits, roadmap 76 — golden rule 14 › No hard limits either; the owner 2026-12-21:
// "world limited naturally rather than hard limits"), run in Node: no browser work, fast. Landing 5's conversions — each
// day / week wall became a world mechanic, and golden rule 5 is proven by ECONOMICS here:
//   • homes' safes (4 / 1,000 a day → the town notices: each safe a little thinner — the gentle slope, golden rule 14 › More never makes less)
//   • careers' graft (Mendel once a day → each repeat today hotter) — a worse and worse gamble, never a sure wipe-out
//   • heist's walking foils / the snatcher's bonus / a stranger's catches (a day's count, then 0 → the hat thins gently: 0.8, 0.64 … a floor)
//   • power: the mayor's weekly favour (→ a doubling donation, a pure sink) + the captain's two (→ odds halving)
// A grinder's endless day stays near the old cap's order of size; an honest day (inside the old cap) is unchanged.
module.exports = {
  name: "limitsrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const imp = p => import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", ...p.split("/"))).href);
    let seed = 12345; const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;

    // ── 🔐 safes ──
    const SD = await imp("homes/safes-data.js");
    {
      let raw = 0, tot = 0, honest = 0; const takes = [], tots = [];
      for (let n = 0; n < 200; n++) { const r = SD.takeOf(SD.SAFE.cash.max, n, raw); raw = r.raw; tot += r.take; takes.push(r.take); tots.push(tot); if (n < SD.SAFE.dayCap) honest += r.take; }
      t.check(`safes: n fat safes (${SD.SAFE.cash.max}) in one real day — 5: ${tots[4]} · 10: ${tots[9]} · 50: ${tots[49]} · 200: ${tots[199]} (the old curve: 1,227 for 200, a wall at 1,250) — ${takes.slice(0, 12).join(", ")}…`, tots.length === 200);
      t.check("safes: MORE NEVER MAKES LESS — every safe pays (≥ 1), total(n+1) > total(n), each ≥ ~80 % of the one before until the floor", takes.every(x => x >= 1) && takes.every((x, i) => !i || x >= 0.8 * takes[i - 1] - 1 || x <= Math.ceil(SD.SAFE.cash.max * SD.NOTICED.floor) + 1));
      const floorHr = takes[199] * 30;
      t.check(`safes: no faucet — the floor is ${takes[199]} a safe ≈ ${floorHr} a played hour at a safe every 2 minutes (≤ 250: no better than an honest hour)`, floorHr <= 250);
      let r2 = 0, smallDay = 0; for (let n = 0; n < 3; n++) { const r = SD.takeOf(200, n, r2); r2 = r.raw; smallDay += r.take; }
      t.check(`safes: an honest day (3 safes of 200) is untouched: ${smallDay}`, smallDay === 600);
      t.check(`safes: the 5th safe of a day holds a little less (the town noticed): ${SD.takeOf(160, 4, 0).take} of 160`, SD.takeOf(160, 4, 0).take === 128 && SD.takeOf(160, 4, 0).thin);
      t.check("safes: the thin take is SAID (the Shomrim's line)", SD.NOTICED.line.length >= 2 && SD.NOTICED.line.every(l => /bank|hiding|block|Shomrim/i.test(l)));
    }

    // ── 🕴️ careers' graft ──
    const G = await imp("careers/graft.js");
    {
      const runs = [1, 2, 3, 5, 10].map(pd => { let net = 0, taken = 0, ahead = 0; for (let i = 0; i < 3000; i++) { const r = G.simulateDays(7, pd, rng); net += r.net; taken += r.taken; ahead += r.net > 0 ? 1 : 0; } return { pd, net: Math.round(net / 3000), taken: Math.round(taken / 3000), ahead: +(ahead / 3000).toFixed(2) }; });
      // (ci/limits: before, a second take a day wiped out the first — a sure loss. ci/careers part 5 (the crimepay sizing, the
      //  coordinator's ask): found = the traceable part back + the auditor's fine, so FARMING it loses on average — but it stays
      //  a GAMBLE: a real share of weeks still come out ahead at every pace, never a sure wipe-out.)
      t.check(`graft: a week of N takes EVERY day — a gamble whose odds worsen with use: one a day is a coin toss (most weeks ahead), more loses on average (${JSON.stringify(runs)})`,
        runs.every(r => r.net < r.taken) && runs[0].ahead >= 0.3 && runs.slice(1).every(r => r.net < 0) && runs.every((r, i) => i === 0 || r.net <= runs[i - 1].net + 15));
      t.check(`graft: the clawback reaches only what's still traceable — a cold day keeps ${G.cold(100)} of 100 on the ledger`, G.cold(100) === Math.floor(100 * (1 - G.HEAT.trail)) && G.cold(100) < 100 && G.cold(0) === 0);
      t.check("graft: a repeat today is hotter than the first (× (1 + ¼ n))", G.take(0, "permit", 1).heat > G.take(0, "permit", 0).heat * 1.2 && G.take(0, "permit", 0).heat === G.take(0, "permit").heat);
    }

    // ── 🦸 heist's thank-yous ──
    const HD = await imp("heist/data.js");
    for (const [nm, free, top] of [["walking foil", HD.TUNE.robbery.footDay, HD.PAY.foil[1] + HD.PAY.foilClean + HD.PAY.tackle], ["snatcher's bonus", HD.PAY.snatchBonusDay, HD.PAY.snatchBonus], ["a stranger's catch (pot 180 × ⅔)", 3, 120]]) {
      let tot = 0, old = 0; const each = [], tots = [];
      for (let n = 0; n < 200; n++) { const p = Math.max(1, Math.round(top * HD.thinOf(n, free))); each.push(p); tot += p; tots.push(tot); old += Math.round(top * (n < free ? 1 : Math.pow(0.5, n - free + 1))); }
      t.check(`heist › ${nm}: 200 in one real day → ${tot} (was ${old}): ${each.slice(0, free + 5).join(", ")} … ${each[199]} — every one adds, each ≥ ~80 % of the one before until the floor`,
        each.every(x => x >= 1) && tots.every((x, i) => !i || x > tots[i - 1]) && each.every((x, i) => !i || x >= 0.8 * each[i - 1] - 1 || x <= Math.ceil(top * 0.03) + 1));
    }
    t.check("heist: a person says why the thank-you is thin", HD.THIN_LINE.length >= 2 && /AGAIN|again|thin|hat/i.test(HD.THIN_LINE.join(" ")));

    // ── 🎩 power ──
    const PR = await imp("power/rules.js"), PD = await imp("power/data.js");
    {
      const F = PD.FAVOURS, WEEK = F.week, t0 = 1e12;
      let L = [], paid = 0; const prices = [];
      for (let i = 0; i < 6; i++) { const p = PR.againPrice(L, t0 + i * 1000, F.mayorPerWeek); prices.push(p); paid += p; L = PR.mark(L, t0 + i * 1000); }
      t.check(`power › the mayor: favours in one week cost ${prices.join(", ")} — each extra a sink bigger than the ≤ ${F.ticketMax} ticket it can lose`, prices[0] === 0 && prices.slice(1).every(p => p > F.ticketMax) && prices[2] === 2 * prices[1]);
      t.check("power › the mayor: a week later the first is free again", PR.againPrice(L, t0 + WEEK + 6000, F.mayorPerWeek) === 0);
      let C = []; const odds = [];
      for (let i = 0; i < 5; i++) { odds.push(PR.againOdds(C, t0 + i * 1000, F.captainPerWeek)); C = PR.mark(C, t0 + i * 1000); }
      t.check(`power › the captain: odds of a warning in one week ${odds.join(", ")} (two sure, then halving)`, odds[0] === 1 && odds[1] === 1 && odds[2] === 0.5 && odds[3] === 0.25);
      // the captain never pays coins — his warnings in a week of 100 petty strikes, expected: 2 + ½ + ¼ + … < 3
      let ev = 0; C = []; for (let i = 0; i < 100; i++) { const o = PR.againOdds(C, t0 + i, F.captainPerWeek); ev += o; C = PR.mark(C, t0 + i); }
      t.check(`power › the captain: 100 petty strikes in a week → ${ev.toFixed(2)} warnings expected (≤ 3: he counts every strike he sees)`, ev <= 3.0001);
      t.check(`power › the driver: no rung gate — a stranger pays ×${PD.DRIVER.stranger}`, PD.DRIVER.stranger >= 1.5 && /double/.test(PD.DRIVER_LINES.pitchStranger));
    }
  },
};
