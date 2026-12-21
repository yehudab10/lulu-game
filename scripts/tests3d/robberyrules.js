// 🦹 ROBBERY'S RULES, pure (features/robbery/rules.js + data.js — ci/robbery, roadmap 73), run in Node: fast.
//   • the till follows the world's clock (thin in the morning, fat at closing), a till robbed today holds only what sold since
//   • risk grows with everything the world sees (the place's memory, her name, witnesses, the mayor's patrol) and calms
//   • the ladder: 0–5 from heat + warrants + her record + react's crooked
//   • THE LONG RUN (golden rule 5 › Corruption may pay): one careful job may pay — a small one pocket money, a big one a real
//     score ONCE (2–4 honest hours clean) whose EV stays under the honest hour it costs her; farming LOSES (ci/crimepay)
//   • the hard lines in the data: never a kid as a mark, no guns, nothing holy in the words
module.exports = {
  name: "robberyrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "robbery");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const BAR = D.BAR.hour;  // earn's DECENT honest hour, measured by scripts/money-benchmark.mjs (moneybench keeps BAR.hour within 10 %)
    const HONEST = BAR / 6;  // POCKET MONEY: the ceiling for a small job's take — well under an honest hour

    // ── the till and the clock ──
    const t9 = R.tillNow("pizza", 9, null), t13 = R.tillNow("pizza", 13, null), t23 = R.tillNow("pizza", 23, null);
    t.check(`🍕 the till grows through the day: 9 am ${t9} < 1 pm ${t13} < 11 pm ${t23}`, t9 < t13 && t13 < t23);
    t.check(`…a morning till is the float only (${t9} = ${D.TILL.pizza.float})`, t9 === D.TILL.pizza.float);
    const now = Date.UTC(2026, 11, 20, 20), robbed = { at: now - 10 * 60000, day: R.dayKey(now) };
    const after = R.tillNow("pizza", 23, robbed, now);
    t.check(`💸 robbed 10 min ago: only what sold since (${after} ≪ ${t23})`, after < t23 / 3);
    t.check("…yesterday's job doesn't empty today's till", R.tillNow("pizza", 23, { at: now - 86400000, day: "2000-1-1" }, now) === t23);

    // ── risk ──
    const fresh = R.riskOf(0.2, {}), known = R.riskOf(0.2, { status: 3 }), watched = R.riskOf(0.2, { alert: 0.37 }), crowd = R.riskOf(0.2, { witnesses: 5 });
    t.check(`🎲 risk grows: fresh ${fresh} < her name ${known.toFixed(2)} · the place ${watched.toFixed(2)} · witnesses ${crowd.toFixed(2)}`, fresh < known && fresh < watched && fresh < crowd);
    t.check("👮 the mayor's patrol lever moves it both ways", R.riskOf(0.3, { patrol: 1.3 }) > R.riskOf(0.3, {}) && R.riskOf(0.3, { patrol: 0.7 }) < R.riskOf(0.3, {}));
    t.check("…never a sure thing either way", R.riskOf(-5, {}) === D.RISK.min && R.riskOf(5, {}) === D.RISK.max && D.RISK.min > 0 && D.RISK.max < 1);
    const a1 = R.alertAfter(null, false, now), a2 = R.alertAfter(a1, true, now);
    t.check(`🧠 the place remembers: a job → ${a1.alert}, seen → ${a2.alert.toFixed(2)}`, a2.alert > a1.alert && a1.alert > 0);
    t.check("…and calms down over real days", R.alertNow(a2, now + 3 * 86400000) < a2.alert);

    // ── the ladder ──
    t.check("🪜 clean = 0", R.statusOf({}) === 0);
    t.check("🪜 a warrant → up a rung; a record of seen jobs → up more", R.statusOf({ warrants: 1 }) === 1 && R.statusOf({ warrants: 1, seen: 3 }) === 3);
    t.check("🪜 the top is 5 (public enemy)", R.statusOf({ heat: 100, warrants: 3, seen: 9, crooked: 3 }) === 5 && D.STATUS.names[5] === "public enemy");

    // ── THE LONG RUN ──
    const ways = ["sneak", "talk", "stickup", "pocket"];
    for (const way of ways) {
      const once = R.simulate({ way, jobs: 1, gapMin: 1440, careers: 4000, seed: 11 });
      const farm = R.simulate({ way, jobs: 60, gapMin: 10, careers: 2000, seed: 12 });
      const fast = R.simulate({ way, jobs: 60, gapMin: 2, careers: 2000, seed: 13 });
      const daily = R.simulate({ way, jobs: 60, gapMin: 1440, careers: 2000, seed: 14 });
      t.check(`🎲 ${way}: the first careful job may pay a little (EV ${once.firstJob.toFixed(1)} ≥ −1, pocket money)`, once.firstJob >= -1 && once.firstJob < HONEST / 4);
      t.check(`📉 ${way}: farming (a job every 10 min, 60 jobs) LOSES — ${farm.mean.toFixed(0)} coins (${farm.perHour.toFixed(0)}/h)`, farm.mean < 0 && farm.perHour < 0);
      t.check(`📉 ${way}: faster farming (every 2 min) loses too — ${fast.mean.toFixed(0)}`, fast.mean < 0);
      t.check(`📉 ${way}: the same tills every day for 60 days lose in the long run — ${daily.mean.toFixed(0)}`, daily.mean < 0);
      t.check(`🧮 ${way}: a small job — no single clean take beats pocket money (max ${farm.maxClean} < ${HONEST.toFixed(0)}, the bar ${BAR})`, farm.maxClean < HONEST);
      const late = farm.perJob.slice(-20).reduce((a, b) => a + b, 0) / 20;
      t.check(`📉 ${way}: the later jobs of a farm are worse than the first (${late.toFixed(1)} < ${farm.perJob[0].toFixed(1)})`, late < farm.perJob[0]);
    }
    // ── L2: the bakery, the dropped-wallet bit, the after-hours drawer, the fat envelope, the caught scene ──
    const bfarm = R.simulate({ way: "sneak", till: "bakery", hour: 11, jobs: 60, gapMin: 10, careers: 2000, seed: 21 });
    t.check(`🥖 the bakery's till: farming loses too (${bfarm.mean.toFixed(0)}), its money comes in the morning`, bfarm.mean < 0 && R.tillNow("bakery", 7, null) < R.tillNow("bakery", 11, null));
    for (const caught of ["quiet", "talk", "run"]) {
      for (const way of ["con", "breakin", "envelope", "sneak", "pocket"]) {
        const farm = R.simulate({ way, jobs: 60, gapMin: 10, careers: 2000, seed: 22, caught });
        const daily = R.simulate({ way, jobs: 60, gapMin: 1440, careers: 2000, seed: 23, caught });
        t.check(`📉 ${way} (caught: ${caught}): farming loses (${farm.mean.toFixed(0)}), every day for 60 days loses (${daily.mean.toFixed(0)})`, farm.mean < 0 && daily.mean < 0);
      }
    }
    const con1 = R.simulate({ way: "con", jobs: 1, gapMin: 1440, careers: 4000, seed: 24 });
    t.check(`👛 the dropped-wallet bit, once: a little (EV ${con1.firstJob.toFixed(1)}), max ${con1.maxClean} — far under an honest hour`, con1.firstJob >= -1 && con1.maxClean < HONEST / 4);
    const bi1 = R.simulate({ way: "breakin", jobs: 1, gapMin: 1440, careers: 4000, seed: 25, door: false }), bi2 = R.simulate({ way: "breakin", jobs: 1, gapMin: 1440, careers: 4000, seed: 25 });
    t.check(`🌙 after hours: when the back door's alarm sleeps the drawer pays a little (${bi1.firstJob.toFixed(1)}); counting the door's alarm it's a bad bet (${bi2.firstJob.toFixed(1)})`, bi1.firstJob >= -1 && bi1.firstJob < HONEST / 4 && bi2.firstJob < bi1.firstJob);
    const d1 = R.drawerOf("shopA@midwood", "2026-11-24"), d2 = R.drawerOf("shopA@midwood", "2026-11-24");
    t.check(`🌙 a shop's drawer tonight is the same all night (${d1.drawer} + box ${d1.box}), inside its range`, d1.drawer === d2.drawer && d1.drawer >= D.BREAKIN.drawer[0] && d1.drawer <= D.BREAKIN.drawer[1] && d1.box >= D.BREAKIN.box[0]);
    const env1 = R.simulate({ way: "envelope", jobs: 1, gapMin: 1440, careers: 4000, seed: 26 });
    const envW = R.simulate({ way: "envelope", jobs: 30, gapMin: 7 * 1440, careers: 2000, seed: 27, caught: "talk" });
    t.check(`💼 the fat envelope ONCE: a BIG job — at best ${env1.maxClean} clean (2–4 honest hours of ${BAR}), EV ${env1.firstJob.toFixed(0)} > 0 but under the honest hour it costs her`, env1.firstJob > 0 && env1.firstJob < BAR && env1.maxClean >= 2 * BAR && env1.maxClean <= 4 * BAR);
    t.check(`💼 …once a WEEK for 30 weeks nets less than an honest hour a week (${(envW.mean / 30).toFixed(0)} a week)`, envW.mean / 30 < BAR);
    t.check("💼 …the world's clock: once a played day at most (the sim can't farm it faster)", R.simulate({ way: "envelope", jobs: 5, gapMin: 2, careers: 10 }).perHour === R.simulate({ way: "envelope", jobs: 5, gapMin: 1440, careers: 10 }).perHour);
    t.check(`🚓 the caught scene: talking and running get harder with her name (talk ${R.caughtChance("talk", 0)} → ${R.caughtChance("talk", 4).toFixed(2)}, run ${R.caughtChance("run", 0)} → ${R.caughtChance("run", 4).toFixed(2)})`, R.caughtChance("talk", 4) < R.caughtChance("talk", 0) && R.caughtChance("run", 4) < R.caughtChance("run", 0) && R.caughtChance("talk", 0) < 0.5);
    t.check("⚖️ the new charges have court lines", [D.ENVELOPE.charge, D.CON.charge, D.MUG.charge, D.CAR.charge].every(k => D.COURT.some(c => c.key === k)));
    // ── L3: the bluff, the glovebox, the parcel ──
    for (const caught of ["quiet", "talk", "run"]) for (const way of ["mug", "car", "porch"]) {
      const farm = R.simulate({ way, jobs: 60, gapMin: 10, careers: 2000, seed: 31, caught }), daily = R.simulate({ way, jobs: 60, gapMin: 1440, careers: 2000, seed: 32, caught });
      t.check(`📉 ${way} (caught: ${caught}): farming loses (${farm.mean.toFixed(0)}), every day for 60 days loses (${daily.mean.toFixed(0)}); no take near an honest hour (${farm.maxClean})`, farm.mean < 0 && daily.mean < 0 && farm.maxClean < HONEST / 4);
    }
    for (const way of ["car", "porch"]) { const once = R.simulate({ way, jobs: 1, gapMin: 1440, careers: 4000, seed: 33 }); t.check(`🎲 ${way}, once: a little at most (EV ${once.firstJob.toFixed(1)})`, once.firstJob >= -1.5 && once.firstJob < HONEST / 10); }
    const mug1 = R.simulate({ way: "mug", jobs: 1, gapMin: 1440, careers: 4000, seed: 34 });
    t.check(`🥖 the bluff is a BAD bet even once (EV ${mug1.firstJob.toFixed(1)}): face to face, they call it in half the time`, mug1.firstJob < 0 && mug1.firstJob > -30);
    t.check("🥖 when the bluff fails they laugh, run or bonk her — never anything worse", ["man", "woman", "bochur"].every(ty => [0, 0.3, 0.6, 0.99].every(u => ["laugh", "run", "bonk"].includes(R.mugNo(ty, u)))));
    const days = ["2026-11-24", "2026-11-25", "2026-11-26"], doors = Array.from({ length: 400 }, (_, i) => `midwood:${i}:${i * 7 % 13}`);
    const share = doors.filter(d => R.parcelOf(d, days[0]) > 0).length / doors.length;
    t.check(`📦 about ${Math.round(D.PORCH.share * 100)} % of doors have a parcel today (${Math.round(share * 100)} %), the same all day, different tomorrow`, Math.abs(share - D.PORCH.share) < 0.06 && R.parcelOf(doors[3], days[0]) === R.parcelOf(doors[3], days[0]) && doors.some(d => (R.parcelOf(d, days[0]) > 0) !== (R.parcelOf(d, days[1]) > 0)));
    t.check("🍼 the arcade (a children's place) has no till", !Object.values(D.TILL).some(T => /arcade/i.test(T.room)));
    // ── L4: the family (its fence 70 / 80 on the coin, the tribute, the Capo's tip / crew) + a friend's lookout ──
    const BEST = { rate: D.HOT.velvel + 0.2, plan: "crew", lookout: true, caught: "talk" };
    for (const way of ["sneak", "stickup", "pocket", "con", "mug", "car", "porch", "breakin", "envelope"]) {
      const farm = R.simulate({ way, jobs: 60, gapMin: 10, careers: 2000, seed: 51, ...BEST }), daily = R.simulate({ way, jobs: 60, gapMin: 1440, careers: 2000, seed: 52, ...BEST });
      const tip = R.simulate({ way, jobs: 60, gapMin: 1440, careers: 2000, seed: 53, ...BEST, plan: "tip" });
      t.check(`🐟 ${way}, everything on her side (a member's fence, the Capo's crew, a friend on lookout, talking her way out): farming loses (${farm.mean.toFixed(0)}), every day loses (${daily.mean.toFixed(0)}), the daily tip too (${tip.mean.toFixed(0)})`, farm.mean < 0 && daily.mean < 0 && tip.mean < 0);
    }
    const envBest = R.simulate({ way: "envelope", jobs: 1, gapMin: 1440, careers: 4000, seed: 54, ...BEST });
    t.check(`💼 the envelope once with everything on her side (a member's fence, the crew, a friend's lookout — their hours too): EV ${envBest.firstJob.toFixed(0)} under two honest hours, at best ${envBest.maxClean} ≤ 4.5`, envBest.firstJob < 2 * BAR && envBest.maxClean <= 4.5 * BAR);
    const freel = R.simulate({ way: "sneak", jobs: 60, gapMin: 1440, careers: 2000, seed: 55, tribute: 0.15, rate: 0.7 });
    t.check(`🐟 a freelancer on the family's block pays the Don's share and still loses in the long run (${freel.mean.toFixed(0)})`, freel.mean < 0);
    const lk0 = R.riskOf(0.3, {}), lk1 = R.riskOf(0.3, { lookout: true });
    t.check(`👀 a friend on lookout lowers the risk (${lk0} → ${lk1.toFixed(2)}), never to nothing`, lk1 < lk0 && R.riskOf(0, { lookout: true }) === D.RISK.min);
    t.check(`🐟 the family's numbers stay theirs (careers' TURF): the Capo's tip × ${D.FAM.tip}, the crew −${D.FAM.crew}; refusals before the nephews: ${D.FAM.refuseMax}`, D.FAM.tip < 1.5 && D.FAM.crew <= 0.15 && D.FAM.refuseMax >= 2);
    t.check(`🔥 hot money washes at a loss (100 → ${R.washed(100)})`, R.washed(100) < 100 && R.washed(100) > 0);

    // ── L5a: the ATM, the armoured truck, the makolet's street till — and no cap on the hot purse ──
    for (const way of ["atm", "truck"]) {
      const once = R.simulate({ way, jobs: 1, gapMin: 1440, careers: 4000, seed: 61 });
      const daily = R.simulate({ way, jobs: 60, gapMin: 1440, careers: 2000, seed: 62 });
      const farm = R.simulate({ way, jobs: 60, gapMin: 10, careers: 2000, seed: 63 });
      const best = R.simulate({ way, jobs: 60, gapMin: 1440, careers: 2000, seed: 64, ...BEST });
      const weekly = R.simulate({ way, jobs: 30, gapMin: 7 * 1440, careers: 2000, seed: 65, caught: "talk" });
      if (way === "atm") t.check(`🏧 the ATM ONCE: a middle job may pay (EV ${once.firstJob.toFixed(0)} > 0), at best ${once.maxClean} clean — about an honest hour (${BAR}), no more`, once.firstJob > 0 && once.firstJob < BAR / 2 && once.maxClean <= BAR);
      else t.check(`🚚 the truck ONCE: a big job — at best ${once.maxClean} clean (2–4 honest hours), EV ${once.firstJob.toFixed(0)} > 0 but under the honest hour it costs her`, once.firstJob > 0 && once.firstJob < BAR && once.maxClean >= 2 * BAR && once.maxClean <= 4 * BAR);
      t.check(`📉 ${way}: every round day for 60 rounds LOSES (${daily.mean.toFixed(0)}); trying to farm it loses (${farm.mean.toFixed(0)}); with everything on her side too (${best.mean.toFixed(0)})`, daily.mean < 0 && farm.mean < 0 && best.mean < 0);
      t.check(`📉 ${way}: once a week for 30 weeks nets less than an honest hour a week (${(weekly.mean / 30).toFixed(0)})`, weekly.mean / 30 < BAR);
    }
    const mk = R.simulate({ way: "sneak", till: "makolet", hour: 19, jobs: 60, gapMin: 10, careers: 2000, seed: 66 });
    t.check(`🛒 the makolet's till: farming loses (${mk.mean.toFixed(0)}), no take near an honest hour (${mk.maxClean})`, mk.mean < 0 && mk.maxClean < HONEST / 2);
    const wk = Array.from({ length: 70 }, (_, i) => 20786 + i), rd = wk.filter(d => R.roundDay("lakewood", d));
    t.check(`📅 the truck's round: ${D.TRUCK.days} days a week a town (${rd.length} in 10 weeks), never Saturday / Sunday`, rd.length === 10 * D.TRUCK.days && rd.every(d => ![0, 6].includes((d + 4) % 7)));
    const d0 = rd[0];
    t.check(`🏧 the ATM: full after the round (${R.atmNow("lakewood", d0, 10)}), drained by evening (${R.atmNow("lakewood", d0, 20)}), robbed → empty until the next round (${R.atmNow("lakewood", d0 + 1, 12, { robbed: d0 })} → ${R.atmNow("lakewood", rd[1], 12, { robbed: d0 })})`, R.atmNow("lakewood", d0, 10) > R.atmNow("lakewood", d0, 20) && R.atmNow("lakewood", d0 + 1, 12, { robbed: d0 }) === 0 && R.atmNow("lakewood", rd[1], 12, { robbed: d0 }) > 0);
    t.check("🚚 a robbed truck never filled the ATM that day", R.atmNow("lakewood", d0, 12, { truckHit: { [d0]: true } }) === 0);
    t.check("🔥 no cap on the hot purse (golden rule 14): a big load washes worse instead", D.HOT.cap == null && R.washed(400) < 4 * R.washed(100) && D.RISK.heavy > 0);
    t.check("⚖️ the ATM and the truck have court lines", [D.ATM.charge, D.TRUCK.charge].every(k => D.COURT.some(c => c.key === k)));

    // ── L5b: the casino cage (count night), the insurance fraud ──
    {
      const once = R.simulate({ way: "cage", jobs: 1, gapMin: 1440, careers: 4000, seed: 71 }), every = R.simulate({ way: "cage", jobs: 30, gapMin: 1440, careers: 2000, seed: 72 }), best = R.simulate({ way: "cage", jobs: 30, gapMin: 1440, careers: 2000, seed: 73, ...BEST });
      t.check(`🎰 the cage ONCE (count night): the top job — at best ${once.maxClean} clean (2–4 honest hours), EV ${once.firstJob.toFixed(0)} > 0 but under the honest hour it costs her`, once.firstJob > 0 && once.firstJob < BAR && once.maxClean >= 2 * BAR && once.maxClean <= 4 * BAR);
      t.check(`📉 🎰 every count night for 30 weeks LOSES (${every.mean.toFixed(0)}), with everything on her side too (${best.mean.toFixed(0)}) — the casino keeps her photo`, every.mean < 0 && best.mean < 0);
      const fr1 = R.simulate({ way: "fraud", jobs: 1, gapMin: 1440, careers: 4000, seed: 74 }), frD = R.simulate({ way: "fraud", jobs: 60, gapMin: 1440, careers: 2000, seed: 75, ...BEST }), frW = R.simulate({ way: "fraud", jobs: 30, gapMin: 7 * 1440, careers: 2000, seed: 76 });
      t.check(`☂️ the insurance fraud once: a little (EV ${fr1.firstJob.toFixed(0)}, at most ${fr1.maxClean}); every day LOSES (${frD.mean.toFixed(0)}); every week loses (${frW.mean.toFixed(0)}) — the adjuster remembers`, fr1.firstJob > 0 && fr1.maxClean < HONEST && frD.mean < 0 && frW.mean < 0);
      const nights = Array.from({ length: 70 }, (_, i) => 20786 + i).filter(d => R.countNight(d));
      t.check(`📅 count night: one a week (${nights.length} in 10), Mon–Thu nights only`, nights.length === 10 && nights.every(d => [1, 2, 3, 4].includes((d + 4) % 7)));
      t.check("⚖️ the cage, the chips and the fraud have court lines", [D.CAGE.charge, D.CAGE.chips.charge, D.CLAIM.charge].every(k => D.COURT.some(c => c.key === k)));
      t.check(`🎰 chips wash near Velvel's on average (${D.CAGE.chips.rate} × ${1 - D.CAGE.chips.eye} = ${(D.CAGE.chips.rate * (1 - D.CAGE.chips.eye)).toFixed(2)} vs ${D.HOT.velvel})`, D.CAGE.chips.rate * (1 - D.CAGE.chips.eye) <= D.HOT.velvel + 0.01);
    }

    // ── L5c: the blotter, the cop's cases, the rings ──
    t.check("📰 the blotter has a headline for every big job + a fallback", ["truck", "atm", "cage", "envelope", "stickup", "any"].every(k => (D.BLOTTER.heads[k] || []).length >= 2));
    t.check("👮 the cop's cases: a till (from Probie), the money truck (Detective, rank 4); every option says something", D.CASES.till.min === 1 && D.CASES.truck.min === 4 && Object.values(D.CASES).every(c => c.opts.length === 3 && c.opts.every(o => o.t && o.say && ["well", "okay", "bad"].includes(o.q))));
    t.check(`🔦 a ring robs back with a little on top (× ${D.RINGS.extra}), later (${D.RINGS.after} s on foot in its town) — never a counter`, D.RINGS.extra > 1 && D.RINGS.after >= 60);
    t.check("🧮 no hard limits: no per-day caps in robbery's numbers", !/perDay|maxPerDay|dailyCap|\bcap:/.test(JSON.stringify(D)));

    // ── ci/crimepay: a bust hurts in proportion to the job (the clawback + the court's fine for a big one + her time) ──
    {
      const cost = way => { const c = { envelope: D.ENVELOPE, truck: D.TRUCK, cage: D.CAGE }[way], take = way === "truck" ? (D.TRUCK.bag[0] + D.TRUCK.bag[1]) / 2 : way === "cage" ? (D.CAGE.fat[0] + D.CAGE.fat[1]) / 2 : (D.ENVELOPE.take[0] + D.ENVELOPE.take[1]) / 2;
        return { take, bust: D.HOT.restitution * take + R.fineOf(c.charge, 0) + (R.isFederal(c.charge) ? D.BAR.hour * D.BAR.camp : R.JAIL_COST) }; };
      for (const way of ["envelope", "truck", "cage"]) { const k = cost(way); t.check(`⚖️ ${way}: a bust caught with the take costs ${Math.round(k.bust)} on top of losing it (${Math.round(k.take)} hot) — at least the take again`, k.bust >= k.take); }
      t.check(`⚖️ the court's fine for a big job: the truck ${R.bigFine([D.TRUCK.charge])}, the cage ${R.bigFine([D.CAGE.charge])}; a till nothing extra (${R.bigFine(["THEFT FROM A TILL"])})`, R.bigFine([D.TRUCK.charge]) > 0 && R.bigFine([D.CAGE.charge]) > 0 && R.bigFine(["THEFT FROM A TILL"]) === 0);
      t.check(`⏱️ her time is priced at the bar: an arrest ${R.JAIL_COST}, the camp ${Math.round(D.BAR.hour * D.BAR.camp)} (the truck and the cage are federal: ${R.isFederal(D.TRUCK.charge)}, ${R.isFederal(D.CAGE.charge)})`, R.JAIL_COST >= 40 && R.isFederal(D.TRUCK.charge) && R.isFederal(D.CAGE.charge) && !R.isFederal(D.ENVELOPE.charge));
      const F = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "fedprison", "data.js")).href);
      t.check(`🏛️ robbery's federal charges are on fedprison's list (${D.BAR.federal.join(", ")})`, D.BAR.federal.every(k => F.FEDERAL.keys.some(f => f.includes(k) || k.includes(f))));
      t.check("🧮 a small job's bust has no court's fine on top (pocket money stays pocket money)", [D.POCKET.charge, D.CON.charge, D.PORCH.charge, D.CAR.charge].every(c => R.bigFine([c]) === 0));
    }

    // ── the lines ──
    const marks = Object.keys(D.POCKET.take);
    t.check(`🚸 never a kid, a stroller, a dog walker, the mail carrier as a mark (${marks.join(", ")})`, !marks.some(m => /kid|scooter|stroller|dog|mail|pair/.test(m)));
    t.check("🚸 the crowd's kids are never markable", !R.markable({ kind: "walker", type: "kid", look: "kid" }) && !R.markable({ kind: "walker", type: "scooter", look: "kid" }) && !R.markable({ kind: "walker", type: "stroller", look: "woman" }) && !R.markable({ kind: "porch", type: "man", look: "man" }) && R.markable({ kind: "walker", type: "man", look: "man" }));
    const words = [D.LINES, D.COURT, D.WAYS, D.BREAKIN, D.CAUGHT, D.ENVELOPE, D.CON, D.MUG, D.CAR, D.PORCH, D.FAM, D.LOOKOUT, D.ATM, D.TRUCK, D.CAGE, D.CLAIM, D.BANKAGAIN, D.BLOTTER, D.CASES, D.RINGS, Object.values(D.TILL).map(T => T.lines || {})].map(x => JSON.stringify(x)).join(" ");
    t.check("🔫 no guns, knives, blood in any line", !/\b(gun|pistol|rifle|knife|knives|stab|shoot|shot|blood|bleed)\b/i.test(words));
    t.check("🕍 nothing holy in a line (no shul, tzedakah, pushke, sefer, tefillin)", !/\b(shul|tzedakah|pushke|sefer|tefillin|mezuzah|siddur)\b/i.test(words));
    // (her own refusal — "Not in front of the kid." — is the one place a child is named: it's the rule itself)
    const noRefusal = words.split(JSON.stringify(D.LINES.notKid)).join("");
    t.check("🍼 no child in a line (but her refusal)", !/\b(kid|child|baby|toddler)\b/i.test(noRefusal) && D.LINES.notKid.every(l => /kid|little one/.test(l)));
    t.check("every way has a charge with its court lines", Object.values(D.WAYS).every(w => D.COURT.some(c => c.key === w.charge)) && D.COURT.some(c => c.key === D.POCKET.charge));
    t.check("…every court row: cop, her, the defence, the prosecutor, the judge", D.COURT.every(c => c.cop.length && c.lulu.length && c.arg && c.prosecutor.length && c.judge.length && c.weight >= 2));
  },
};
