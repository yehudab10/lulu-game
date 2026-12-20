// 💼 CAREERS OUT IN THE WORLD, part 7 (ci/careers-world): CORRUPTION PER ROLE (golden rule 5 › Corruption may pay) —
//   • the numbers live in data.js › BENT (a take is a fifth to a third of an honest shift's pay); the risk grows with every
//     counted take and one falls off every few real days (rules.js › bentRisk)
//   • LONG RUNS (pure): taking every offer loses money; taking now and then comes to a few coins a day at most (an honest
//     day pays hundreds); a single bust costs more than a single take ever pays
//   • ON A CALL: the cop's envelope (the stop's "donation", the family's truck) → paid through the career cap, or I.A.:
//     every counted envelope back + the fine, three strikes = the badge, BRIBERY on file; the nurse's padded bill; the
//     reporter paid to drop a story (no story filed); the clerk's expediting fee is a pick at the window
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react";
module.exports = {
  name: "careersworld7",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, BT = `ctx.careers.debug.bent`;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);

    await step("the long runs (pure)", async () => {
      const sim = await t.L(`Promise.all([import("./js/features/careers/rules.js"), import("./js/features/careers/data.js")]).then(([R, Dt]) => {
        const out = {};
        for (const role of Object.keys(Dt.BENT)) {
          const B = Dt.BENT[role], rnd = R.rng(role.length * 7919 + 13);
          // a) every offer taken: three a day for a year (the job kept, the worst case for a faucet)
          let n = 0, last = 0, net = 0, takes = 0, worst = 0;
          for (let day = 0; day < 365; day++) for (let k = 0; k < 3; k++) {
            const r = R.bentRisk(B, n, last, day); n = r.count; last = day; takes++;
            if (rnd() < r.risk) { const c = R.bentCost(B, n); net -= c; worst = Math.max(worst, c); n = 0; } else net += B.coins;
          }
          // b) now and then: one take every six days, for a year
          let n2 = 0, l2 = 0, net2 = 0;
          for (let day = 0; day < 365; day += 6) { const r = R.bentRisk(B, n2, l2, day); n2 = r.count; l2 = day; if (rnd() < r.risk) { net2 -= R.bentCost(B, n2); n2 = 0; } else net2 += B.coins; }
          // the expected value of a careful take (the first, fresh) vs what a bust costs
          out[role] = { always: Math.round(net / takes * 10) / 10, sometimesPerDay: Math.round(net2 / 365 * 10) / 10, worst, coins: B.coins, bustMin: R.bentCost(B, 1) };
        }
        return out;
      })`);
      const rows = Object.entries(sim);
      t.check("💼 every crooked role has its numbers in data.js (cop, nurse, reporter, clerk)", ["cop", "nurse", "reporter", "clerk"].every(k => sim[k]), JSON.stringify(Object.keys(sim)));
      t.check("📉 taking every offer for a year LOSES money, every role", rows.every(([, r]) => r.always < 0), JSON.stringify(sim));
      t.check("🪙 taking now and then: a few coins a day at most (never an income)", rows.every(([, r]) => r.sometimesPerDay < 8), JSON.stringify(sim));
      t.check("💥 a single bust costs more than a take pays (≥ 2×)", rows.every(([, r]) => r.bustMin >= 2 * r.coins), JSON.stringify(sim));
      t.check("📈 the risk grows with use (pure)", await t.L(`Promise.all([import("./js/features/careers/rules.js"), import("./js/features/careers/data.js")]).then(([R, Dt]) => { const B = Dt.BENT.cop; return R.bentRisk(B, 0, 0, 0).risk < R.bentRisk(B, 3, 0, 0).risk && R.bentRisk(B, 3, 0, 0).risk > R.bentRisk(B, 3, 0, 30).risk; })`));
    });

    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, ${D}.K.force.cert = true, true)`);
    if (await g(`ctx.state`) !== "footRun") { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); }
    const call = async (role, rank, id, stance, pick) => {
      await g(`(() => { ${D}.end("walked"); if (!${C}.has(${JSON.stringify(role)})) ${D}.hire(${JSON.stringify(role)}); const rec = ${D}.S().roles[${JSON.stringify(role)}]; rec.rank = ${rank}; rec.strikes = []; ${D}.ledger().by = {}; ${D}.ledger().coins = 0; return ${D}.start(${JSON.stringify(role)}, 31); })()`);
      await g(`(() => { const s = ${D}.S().shift; s.calls = [{ id: ${JSON.stringify(id)}, pick: 4242${stance ? `, stance: ${JSON.stringify(stance)}` : ""} }, { id: s.calls[0].id === ${JSON.stringify(id)} ? s.calls[1 % s.calls.length].id : s.calls[0].id, pick: 1 }]; s.i = 0; s.res = []; ${D}.K.tgt = null; ${D}.K.force.pick = ${JSON.stringify(pick)}; return true; })()`);
      return g(`${D}.runCall().then(q => q)`);
    };

    await step("🚓 the cop's envelope", async () => {
      await g(`(() => { const s = ${D}.S(); delete s.n.bentCop; delete s.n.bentDCop; ${BT}.BT.force.caught = false; return true; })()`);
      const r0 = await g(`${BT}.riskNow("cop").risk`);
      const q = await call("cop", 2, "stop", "donation", "envelope");
      const a = await g(`({ led: ${D}.ledger().coins, rec: ${BT}.record("cop"), takes: ${BT}.BT.stats.takes })`);
      t.check("✉️ the stop's \"donation\": paid through the career cap (+40)", q === "okay" && a.led === 40 && a.rec.count === 1, JSON.stringify({ q, a }));
      const r1 = await g(`${BT}.riskNow("cop").risk`);
      t.check("📈 …and the next envelope is riskier", r1 > r0, JSON.stringify({ r0, r1 }));
      const q2 = await call("cop", 2, "truck", null, "bent");
      t.check("🚚 looking away for the family: the nephew's envelope, a second take", q2 === "okay" && await g(`${BT}.record("cop").count === 2 && ${D}.ledger().coins === 40`));
      // found out
      await g(`(${BT}.BT.force.caught = true, true)`);
      const lost0 = await g(`${BT}.BT.stats.lost`);
      const q3 = await call("cop", 2, "stop", "donation", "envelope");
      const b = await g(`({ lost: ${BT}.BT.stats.lost, has: ${C}.has("cop"), rec: ${BT}.record("cop"), warrant: JSON.stringify((ctx.law && ctx.law.state && ctx.law.state().warrants) || ctx.law.wanted || "") })`);
      const cost = await t.L(`Promise.all([import("./js/features/careers/rules.js"), import("./js/features/careers/data.js")]).then(([R, Dt]) => R.bentCost(Dt.BENT.cop, 3))`);
      t.check("🕵️ found out: every counted envelope back + the fine (a sink)", b.lost - lost0 === cost, JSON.stringify({ lost0, lost: b.lost, cost }));
      t.check("🕵️ …three strikes: the badge is gone", q3 === "fired" && !b.has, JSON.stringify({ q3, b }));
      t.check("🕵️ …the slate is wiped (the count starts over)", b.rec.count === 0);
      await g(`(${BT}.BT.force.caught = null, ${D}.K.force.pick = null, ${D}.end("walked"), true)`);
    });

    await step("🩺 the padded bill · 📰 the killed story · 🗂️ the expediting fee", async () => {
      await g(`(${BT}.BT.force.caught = false, true)`);
      const q = await call("nurse", 2, "thumb", null, "bent");
      t.check("🧾 the nurse bills for the full work-up: paid through the cap", q === "okay" && await g(`${D}.ledger().coins === ${await g(`ctx.careers.debug.R ? 35 : 35`)} && ${BT}.record("nurse").count === 1`));
      await g(`(${D}.end("walked"), true)`);
      const filed0 = await g(`(ctx.careers.debug.reporter && ctx.careers.debug.reporter.NEWS ? ctx.careers.debug.reporter.NEWS.beat.length : 0)`);
      const q2 = await call("reporter", 2, "scoop", null, "bent");
      const filed1 = await g(`(ctx.careers.debug.reporter && ctx.careers.debug.reporter.NEWS ? ctx.careers.debug.reporter.NEWS.beat.length : 0)`);
      t.check("💵 the reporter takes Mr. Weiss's money: paid, and the story is NOT on her beat", q2 === "okay" && filed1 === filed0 && await g(`${BT}.record("reporter").count === 1`), JSON.stringify({ q2, filed0, filed1 }));
      t.check("🗂️ the clerk's window has the expediting fee as a pick", await g(`${D}.ROLES.clerk.calls.some(c => c.opts.some(o => o.bent)) && !!${D}.ROLES.clerk.bent.caught`));
      t.check("🗣️ every crooked role has a person who finds out", await g(`["cop", "nurse", "reporter", "clerk", "judge"].every(id => ${D}.ROLES[id].bent && ${D}.ROLES[id].bent.who && ${D}.ROLES[id].bent.caught)`));
      await g(`(${BT}.BT.force.caught = null, ${D}.K.force.pick = null, ${D}.end("walked"), true)`);
    });
  },
};
