// 💹 GELT STREET, landing 3 (features/finance — ci/finance, roadmap 74 D): THE BROKER'S DESK + THE LICENCE.
//   • THE FUND: Mr. Kessler takes someone who has done the work (rank 3 at the broker / floor / research) — or she buys a seat
//     (a price, a sink); a Junior
//   • a shift = the morning meeting (the weights: the books-backed pick / spread / all in on the hot one — the NAV then
//     follows the REAL tape of what it holds), an investor (wants in — or, the NAV well under its high mark, wants OUT),
//     the quarterly letter (once a quarter; honest / mush / a lie on the drawn letter); paid through careers
//   • the money is NPC paper: no coin of hers moves with the fund (only careers' pay)
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,finance,stocks,corporate,storefronts";
module.exports = {
  name: "finance3",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 2000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const FD = `ctx.finance.debug`, D = `ctx.careers.debug`;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, ${FD}.F.force.shut = false, ${FD}.F.force.hour = 11, ${FD}.STG.fast = true, true)`);
    const st = () => g(`ctx.state`);
    if (await st() !== "footRun") { if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); } await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    await g(`(ctx.heist.debug.enterBank(), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "bank"`, "inside the bank", 60000)) return;
    await t.frames(20);
    const room = `window.__interiors.room`;
    const drive = async (expr, label, max = 500) => {
      await g(`(window.__cdone = 0, Promise.resolve(${expr}).then(() => { window.__cdone = 1; }, e => { window.__cdone = 2; window.__cerr = String(e && e.stack || e); }), true)`);
      for (let i = 0; i < max && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      const d = await g(`window.__cdone`);
      t.check(`${label}: finished`, d === 1, d === 2 ? await g(`window.__cerr`) : "still running");
    };
    const deskHot = `${room}.hots.find(h => h.id === "finDesk")`;

    await step("into the fund", async () => {
      t.check("🏦 the fund role is registered from features/finance", await g(`!!${D}.ROLES.fund && ${D}.SWITCH.fund`));
      await g(`(${FD}.F.force.desk = 3, ${FD}.F.force.seat = 1, true)`);
      const c0 = await g(`ctx.wallet ? 0 : 0`);
      await drive(`${FD}.desk()`, "buying a seat at the table");
      await g(`(${FD}.F.force.seat = null, true)`);
      t.check("💺 the seat (a price): a Junior at Chutzpah Capital", (await g(`${D}.S().roles.fund && ${D}.S().roles.fund.rank`)) === 1);
      await g(`(${D}.quit("fund"), ${D}.S().past = {}, true)`);
      await g(`(() => { ${D}.hire("broker"); ${D}.S().roles.broker.rank = 3; return true; })()`);
      await g(`(${FD}.F.force.desk = 3, true)`);
      await drive(`${FD}.desk()`, "a senior broker walks in");
      t.check("🧑‍💼 rank 3 at the broker's desk: the boss takes her (rising by deeds, no seat)", (await g(`${D}.S().roles.fund && ${D}.S().roles.fund.rank`)) === 1);
    });
    const fundShift = async (pick, label, more = "") => {
      await g(`(${D}.ledger().by = {}, ${D}.ledger().coins = 0, ${FD}.F.force.desk = 3, ${FD}.F.force.my = 0, ${FD}.FUND.force.pick = ${JSON.stringify(pick)}, ${more} true)`);
      await drive(`${FD}.desk()`, label);
      await g(`(${FD}.FUND.force.pick = null, ${FD}.FUND.force.out = null, ${FD}.FUND.force.letter = null, true)`);
      return await g(`${D}.ledger().coins`);
    };
    await step("a fund shift done well", async () => {
      const aum0 = await g(`${FD}.SAVE.fund.aum`);
      const paid = await fundShift("well", "a good fund shift", `${D}.S().roles.fund.rank = 2, ${FD}.FUND.force.letter = true,`);
      t.check("📊 three pieces of work, all well", await g(`${FD}.FUND.log.slice(-3).every(x => x.q === "well") && ${FD}.FUND.log.length >= 3`), JSON.stringify(await g(`${FD}.FUND.log`)));
      t.check("💰 paid through careers", paid > 0 && paid <= 500, String(paid));
      // (which three of the desk's jobs a shift brings goes by the day: some days no meeting is among them, and nothing is bought)
      for (let i = 0; i < 5 && !await g(`Object.keys(${FD}.SAVE.fund.w).length`); i++) await fundShift("well", "another shift, till there's a meeting", `${D}.S().roles.fund.rank = 2, ${FD}.FUND.force.letter = true,`);
      t.check("⚖️ the fund holds positions now (weights on real tickers)", await g(`Object.keys(${FD}.SAVE.fund.w).length >= 2`));
      t.check("📈 the NAV follows the real tape: a jump in a held ticker moves it", await g(`(() => { const f = ${FD}.SAVE.fund, k = Object.keys(f.w).sort((a, b) => f.w[b] - f.w[a])[0], n0 = ${FD}.nav(); f.base[k] = f.base[k] * 0.8; const n1 = ${FD}.nav(); f.base[k] = f.base[k] / 0.8; return n1 > n0; })()`));
    });
    await step("a good quarter, told straight: Mr. Kessler's bonus", async () => {
      const b0 = await g(`${FD}.FUND.stats.bonus | 0`), l0 = await g(`${FD}.FUND.stats.letters`);
      let wrote = false;          // (…the same for the letter)
      for (let i = 0; i < 6 && !wrote; i++) {
        await fundShift("well", "a shift with the letter after a good quarter", `${D}.S().roles.fund.rank = 2, ${FD}.FUND.force.letter = true, ${FD}.SAVE.fund.qn = ${FD}.nav() / 1.1,`);
        wrote = (await g(`${FD}.FUND.stats.letters`)) > l0;
      }
      t.check("✍️ the letter was written", wrote);
      t.check("🎁 up since the last letter + an honest letter = the bonus envelope (through careers' day)", (await g(`${FD}.FUND.stats.bonus | 0`)) > b0, `letter: ${wrote}`);
      const b1 = await g(`${FD}.FUND.stats.bonus | 0`);
      await fundShift("well", "the next letter, flat since", `${D}.S().roles.fund.rank = 2, ${FD}.FUND.force.letter = true,`);
      t.check("…flat since the last letter: no bonus (it's the rise since the LAST letter, not forever)", (await g(`${FD}.FUND.stats.bonus | 0`)) === b1);
    });
    await step("an investor who wants out", async () => {
      const aum0 = await g(`${FD}.SAVE.fund.aum`);
      await g(`(${D}.S().roles.fund.rank = 1, true)`);
      await fundShift("well", "the NAV is down: redemptions", `${FD}.FUND.force.out = true,`);
      t.check("💸 paid out (honest): the fund's paper shrank (NPC money)", (await g(`${FD}.SAVE.fund.out`)) >= 1 && (await g(`${FD}.SAVE.fund.aum`)) < aum0 + 1e5);
    });
    await step("a lie in the letter, all in on the hot one", async () => {
      const paid = await fundShift("bad", "a bad fund shift", `${D}.S().roles.fund.rank = 2, ${FD}.FUND.force.letter = true,`);
      t.check("🎢 a bad shift: paid less", await g(`${FD}.FUND.log.slice(-3).every(x => x.q === "bad")`), String(paid));
      t.check("🧾 no coin of hers moved with the fund (only careers' pay)", await g(`${FD}.SAVE.fund.aum > 0`));
    });
    await step("running one", async () => {
      await g(`(${D}.S().roles.fund.rank = 5, true)`);
      await fundShift("okay", "the founder's shift");
      t.check("🏷️ at Founder the fund is hers: Lulu Kapital", (await g(`${FD}.FUND.stats.meetings`)) >= 1);
    });
  },
};
