// 🦹 ROBBERY'S RULES, pure (features/robbery/rules.js + data.js — ci/robbery, roadmap 73), run in Node: fast.
//   • the till follows the world's clock (thin in the morning, fat at closing), a till robbed today holds only what sold since
//   • risk grows with everything the world sees (the place's memory, her name, witnesses, the mayor's patrol) and calms
//   • the ladder: 0–5 from heat + warrants + her record + react's crooked
//   • THE LONG RUN for THREE PLAYERS (ci/paywell; players.js): careful comes out clearly ahead of the honest minutes a job costs
//     her, once and over a long run; careless about even or behind; reckless (back to back, the same place, the same dress) LOSES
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
    const HONEST = BAR / 3;  // POCKET MONEY: the ceiling for a small job's clean take — well under an honest hour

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

    // ── THE LONG RUN: the three players (the same bands as scripts/money-benchmark.mjs › crookedBand) ──
    const EVERY = ["pocket", "con", "mug", "car", "porch", "sneak", "talk", "stickup", "breakin", "fraud", "atm", "envelope", "truck", "cage"], BIG = ["envelope", "truck", "cage"];
    const f0 = x => x.toFixed(0);
    for (const way of EVERY) {
      const T = R.three(way, { seed: 11 }), H = T.honest;
      t.check(`👤 ${way}, played well: ${f0(T.once)} once, ${f0(T.careful)} a job in the long run — ahead of the ${f0(H)} honest coins of its ${T.mins} min; no wage on its own`, T.once > 1.05 * H && T.careful > 1.05 * H && T.careful < 3 * BAR);
      t.check(`🤷 ${way}, careless (a few a day, nothing prepared): about even or behind — ${f0(T.careless)}`, T.careless < 1.15 * H && T.careless > -2 * Math.max(H, 40));
      t.check(`📉 ${way}, reckless (back to back, the same dress): LOSES — ${f0(T.reckless)} a job`, T.reckless < 0);
      if (BIG.includes(way)) t.check(`💼 ${way}: at best ${T.clean} clean — a real score ONCE, 1.8–4 honest hours of ${BAR}`, T.clean >= 1.8 * BAR && T.clean <= 4 * BAR);
      else if (way === "atm") t.check(`🏧 the ATM: a middle job, at best ${T.clean} — about an honest hour`, T.clean > BAR / 2 && T.clean <= 1.2 * BAR);
      else t.check(`🧮 ${way}: a small job, at best ${T.clean} clean < ${f0(HONEST)}`, T.clean < HONEST);
    }
    // what each of her habits is worth, one by one (the same truck, the same careful player without it)
    {
      const P = await import(url.pathToFileURL(path.join(base, "players.js")).href), C = P.PLAYERS.careful, keep = Object.assign({}, C), per = () => R.simulate({ way: "sneak", who: "careful", jobs: 60, careers: 3000, seed: 15 }).per;
      const all = per(), without = {};
      for (const [k, v] of [["cased", false], ["change", false], ["towns", false]]) { C[k] = v; without[k] = per(); Object.assign(C, keep); }
      t.check(`🧠 every habit is worth something (a till): all of them ${all.toFixed(1)} · no look first ${without.cased.toFixed(1)} · the same dress ${without.change.toFixed(1)} · one town ${without.towns.toFixed(1)}`, without.cased < all && without.change <= all && without.towns <= all);
    }
    t.check("🥖 the bakery's money comes in the morning", R.tillNow("bakery", 7, null) < R.tillNow("bakery", 11, null));
    for (const till of ["bakery", "makolet"]) { const a = R.simulate({ way: "sneak", till, who: "careful", jobs: 60, careers: 1500, seed: 21 }), b = R.simulate({ way: "sneak", till, who: "reckless", jobs: 60, careers: 1500, seed: 21 }); t.check(`🧾 the ${till}'s till: careful ${a.per.toFixed(0)} a job, reckless ${b.per.toFixed(0)}`, a.per > 0.6 * a.honest && b.per < 0); }
    // 👗 the clothes, the town, the days (rules.js › recordOf, alertNow)
    const day = 86400000, seen = [{ at: now, look: "pink", town: "midwood" }];
    t.check("👗 a face is remembered in the clothes it had on: changed → a third of it; in the other town → half; gone in ten days", R.recordOf(seen, { now, look: "pink", town: "midwood" }) === 1 && R.recordOf(seen, { now, look: "blue", town: "midwood" }) === D.LOOK.other && R.recordOf(seen, { now, look: "pink", town: "lakewood" }) === D.LOOK.away && R.recordOf(seen, { now: now + 11 * day, look: "pink", town: "midwood" }) === 0);
    t.check("👗 an old save's plain timestamps still count", R.recordOf([now - 1000, now - 2000], { now }) === 2);
    { const a = R.alertAfter(null, true, now, undefined, "pink"); t.check("👗 a place that saw the girl in pink is half as alert for the one in blue", Math.abs(R.alertNow(a, now, undefined, "blue") - D.LOOK.place * R.alertNow(a, now, undefined, "pink")) < 1e-9); }
    t.check(`👀 she looked it over first: ${R.riskOf(0.3, {})} → ${R.riskOf(0.3, { cased: true }).toFixed(2)}`, R.riskOf(0.3, { cased: true }) < R.riskOf(0.3, {}) && R.riskOf(0, { cased: true }) === D.RISK.min);
    { const k = Array.from({ length: 30 }, (_, n) => R.tiredMult("pocket", n)); t.check(`👛 the same small job over and over: a little less each time (${k.slice(4, 10).map(x => x.toFixed(2)).join(", ")}), never nothing, and it comes back (after a day: ${R.tiredNow({ n: 12, at: now - day }, now)})`, k.every((x, i) => x > 0 && (!i || x <= k[i - 1])) && k[0] === 1 && k[8] < 1 && k[8] >= 0.8 * k[7] - 1e-9 && R.tiredNow({ n: 12, at: now - day }, now) === 0); }
    const d1 = R.drawerOf("shopA@midwood", "2026-11-24"), d2 = R.drawerOf("shopA@midwood", "2026-11-24");
    t.check(`🌙 a shop's drawer tonight is the same all night (${d1.drawer} + box ${d1.box}), inside its range`, d1.drawer === d2.drawer && d1.drawer >= D.BREAKIN.drawer[0] && d1.drawer <= D.BREAKIN.drawer[1] && d1.box >= D.BREAKIN.box[0]);
    t.check("💼 the envelope: the world's clock, once a played day at most (the sim can't farm it faster)", R.simulate({ way: "envelope", jobs: 5, gapMin: 2, careers: 10 }).perHour === R.simulate({ way: "envelope", jobs: 5, gapMin: 1440, careers: 10 }).perHour);
    t.check(`🚓 the caught scene: talking and running get harder with her name (talk ${R.caughtChance("talk", 0)} → ${R.caughtChance("talk", 4).toFixed(2)}, run ${R.caughtChance("run", 0)} → ${R.caughtChance("run", 4).toFixed(2)})`, R.caughtChance("talk", 4) < R.caughtChance("talk", 0) && R.caughtChance("run", 4) < R.caughtChance("run", 0) && R.caughtChance("talk", 0) < 0.5);
    t.check("⚖️ the new charges have court lines", [D.ENVELOPE.charge, D.CON.charge, D.MUG.charge, D.CAR.charge].every(k => D.COURT.some(c => c.key === k)));
    // ── L3: the bluff, the glovebox, the parcel ──
    t.check("🥖 when the bluff fails they laugh, run or bonk her — never anything worse", ["man", "woman", "bochur"].every(ty => [0, 0.3, 0.6, 0.99].every(u => ["laugh", "run", "bonk"].includes(R.mugNo(ty, u)))));
    const days = ["2026-11-24", "2026-11-25", "2026-11-26"], doors = Array.from({ length: 400 }, (_, i) => `midwood:${i}:${i * 7 % 13}`);
    const share = doors.filter(d => R.parcelOf(d, days[0]) > 0).length / doors.length;
    t.check(`📦 about ${Math.round(D.PORCH.share * 100)} % of doors have a parcel today (${Math.round(share * 100)} %), the same all day, different tomorrow`, Math.abs(share - D.PORCH.share) < 0.06 && R.parcelOf(doors[3], days[0]) === R.parcelOf(doors[3], days[0]) && doors.some(d => (R.parcelOf(d, days[0]) > 0) !== (R.parcelOf(d, days[1]) > 0)));
    t.check("🍼 the arcade (a children's place) has no till", !Object.values(D.TILL).some(T => /arcade/i.test(T.room)));
    // ── L4: the family (its fence 70 / 80 on the coin, the tribute, the Capo's tip / crew) + a friend's lookout ──
    const BEST = { rate: D.HOT.velvel + 0.2, plan: "crew", lookout: true, caught: "talk" };
    for (const way of ["sneak", "stickup", "breakin", "envelope", "truck", "cage"]) {
      const alone = R.simulate({ way, who: "careful", jobs: 30, careers: 1500, seed: 51 }), help = R.simulate({ way, who: "careful", jobs: 30, careers: 1500, seed: 51, ...BEST }), wild = R.simulate({ way, who: "reckless", jobs: 40, careers: 1500, seed: 52, rate: D.HOT.velvel });
      t.check(`🐟 ${way}: the family's fence, a crew and a friend on lookout help the careful one (${alone.per.toFixed(0)} → ${help.per.toFixed(0)}), never past four honest hours a job; reckless loses all the same (${wild.per.toFixed(0)})`, help.per > alone.per && help.per < 4 * BAR && wild.per < 0);
    }
    { const freel = R.simulate({ way: "sneak", who: "careful", jobs: 60, careers: 2000, seed: 55, tribute: 0.15 }), own = R.simulate({ way: "sneak", who: "careful", jobs: 60, careers: 2000, seed: 55 }); t.check(`🐟 a freelancer on the family's block pays the Don's share: ${freel.per.toFixed(0)} a job instead of ${own.per.toFixed(0)}`, freel.per < own.per && freel.per > 0); }
    const lk0 = R.riskOf(0.3, {}), lk1 = R.riskOf(0.3, { lookout: true });
    t.check(`👀 a friend on lookout lowers the risk (${lk0} → ${lk1.toFixed(2)}), never to nothing`, lk1 < lk0 && R.riskOf(0, { lookout: true }) === D.RISK.min);
    t.check(`🐟 the family's numbers stay theirs (careers' TURF): the Capo's tip × ${D.FAM.tip}, the crew −${D.FAM.crew}; refusals before the nephews: ${D.FAM.refuseMax}`, D.FAM.tip < 1.5 && D.FAM.crew <= 0.15 && D.FAM.refuseMax >= 2);
    t.check(`🔥 hot money washes at a loss (100 → ${R.washed(100)})`, R.washed(100) < 100 && R.washed(100) > 0);

    // ── L5a: the ATM, the armoured truck, the makolet's street till — and no cap on the hot purse ──
    const wk = Array.from({ length: 70 }, (_, i) => 20786 + i), rd = wk.filter(d => R.roundDay("lakewood", d));
    t.check(`📅 the truck's round: ${D.TRUCK.days} days a week a town (${rd.length} in 10 weeks), never Saturday / Sunday`, rd.length === 10 * D.TRUCK.days && rd.every(d => ![0, 6].includes((d + 4) % 7)));
    const d0 = rd[0];
    t.check(`🏧 the ATM: full after the round (${R.atmNow("lakewood", d0, 10)}), drained by evening (${R.atmNow("lakewood", d0, 20)}), robbed → empty until the next round (${R.atmNow("lakewood", d0 + 1, 12, { robbed: d0 })} → ${R.atmNow("lakewood", rd[1], 12, { robbed: d0 })})`, R.atmNow("lakewood", d0, 10) > R.atmNow("lakewood", d0, 20) && R.atmNow("lakewood", d0 + 1, 12, { robbed: d0 }) === 0 && R.atmNow("lakewood", rd[1], 12, { robbed: d0 }) > 0);
    t.check("🚚 a robbed truck never filled the ATM that day", R.atmNow("lakewood", d0, 12, { truckHit: { [d0]: true } }) === 0);
    t.check("🔥 no cap on the hot purse (golden rule 14): a big load washes worse instead", D.HOT.cap == null && R.washed(4000) < 40 * R.washed(100) && D.RISK.heavy > 0);
    t.check("⚖️ the ATM and the truck have court lines", [D.ATM.charge, D.TRUCK.charge].every(k => D.COURT.some(c => c.key === k)));

    // ── L5b: the casino cage (count night), the insurance fraud ──
    {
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
      for (const way of ["envelope", "truck", "cage"]) { const k = cost(way); t.check(`⚖️ ${way}: a bust caught with the take costs ${Math.round(k.bust)} on top of losing it (${Math.round(k.take)} hot = ${Math.round(R.washed(k.take))} clean) — it hurts, it isn't several jobs' worth`, k.bust > 0.4 * R.washed(k.take) && k.bust < 1.6 * R.washed(k.take)); }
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
