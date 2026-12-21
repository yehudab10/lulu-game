// 💹 GELT STREET, landing 5 (features/finance — ci/finance, roadmap 74 D): THE BROKER'S DESK + THE LICENCE.
//   • THE CROOKED SIDE (golden rule 5 › Corruption may pay; the long-run proof is financerules): each play is OFFERED by a
//     person inside a real shift — churn / front-running at the broker's desk, the pump on the floor, the visitor's tip in
//     research, the envelope at the knock, the Ponzi at a redemption, the family's wash in the fund's meeting
//   • not found: "some" coins through careers' cap · found: who found it says so, the clawback, a strike, law's charge on
//     file (INSIDER TRADING / MARKET MANIPULATION / SECURITIES FRAUD / BRIBERY), the floor ban, a subpoena in 📱, page one
//   • Mr. Shmeer loses the file for a price — or he's wearing a wire (BRIBERY on top) · the Ponzi always ends (chained)
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,finance,stocks,corporate,storefronts";
module.exports = {
  name: "finance5",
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

    const reset = async () => g(`(() => { const s = ${D}.S(); for (const k of Object.keys(s.roles)) ${D}.quit(k); s.past = {}; s.shift = null; ${D}.ledger().by = {}; ${D}.ledger().coins = 0; const S = ${FD}.SAVE; S.heat = {}; S.takes = {}; S.caught = []; S.ban = 0; S.ponzi = null; S.n.caughtAt = 0; ${FD}.CR.force = { quiet: true, take: 1 }; return true; })()`);
    const shift = async (role, rank, deskIdx, label, extra = "") => {
      await g(`(() => { if (!${D}.S().roles[${JSON.stringify(role)}]) ${D}.hire(${JSON.stringify(role)}); ${D}.S().roles[${JSON.stringify(role)}].rank = ${rank}; ${D}.S().roles[${JSON.stringify(role)}].strikes = []; ${D}.ledger().by = {}; ${D}.ledger().coins = 0; ${FD}.F.force.desk = ${deskIdx}; ${FD}.F.force.my = 0; ${extra} return true; })()`);
      await drive(`${FD}.desk()`, label);
    };
    const lastCrook = () => g(`${FD}.CR.log[${FD}.CR.log.length - 1] || null`);
    const onFile = name => g(`JSON.stringify((ctx.law && (ctx.law.warrants || ctx.law.wanted)) || []).includes(${JSON.stringify(name)})`);
    await step("the broker's crooked road — not found", async () => {
      await reset();
      await g(`(${FD}.CR.force.roll = 0.99, ${FD}.BK.force.pick = "well", true)`);
      await shift("broker", 2, 0, "a broker's shift with a crooked pick");
      const c = await lastCrook();
      t.check("🤫 churn / front-running was OFFERED inside the shift and taken", !!c && (c.play === "churn" || c.play === "front"), JSON.stringify(c));
      t.check("…not found: paid inside careers' cap (the shift + the take)", c && !c.caught && (await g(`${D}.ledger().coins`)) <= 500 && (await g(`${D}.ledger().coins`)) > 0);
      t.check("🌡️ …and that play's heat went up", (await g(`${FD}.R.heatOn(${FD}.SAVE, ${JSON.stringify(c && c.play)}, ${FD}.R.dayIndex(Date.now()))`)) > 0);
    });
    await step("the pump — found: the floor ban, page one", async () => {
      await reset();
      await g(`(${FD}.CR.force.roll = 0, ${FD}.TR.force.shout = "well", true)`);
      await g(`(ctx.wallet && 0, true)`);
      await shift("trader", 2, 1, "a trader's shift, a pump found");
      const c = await lastCrook();
      t.check("📱 the pump was offered by Hershel's cousin and FOUND (the Shmooze)", !!c && c.play === "pump" && c.caught, JSON.stringify(c));
      t.check("⚖️ MARKET MANIPULATION on file (a hearing)", await onFile("MARKET MANIPULATION"));
      t.check("⛔ banned from the floor (the desk says so next time)", await g(`${FD}.R.banned(${FD}.SAVE, ${FD}.R.dayIndex(Date.now()))`));
      const chat = await g(`${FD}.chat(10)`);
      t.check("🗞️ page one of the Shmooze in the group chat (react's CHAT_EXTRA)", chat.length === 1 && /MOON/.test(chat[0].text), JSON.stringify(chat));
      await g(`(${FD}.TR.force.shout = null, true)`);
      const n0 = await g(`${FD}.TR.stats.orders`);
      await g(`(${FD}.F.force.desk = 1, ${FD}.F.force.my = 0, true)`);
      await drive(`${FD}.desk()`, "the desk while banned", 80);
      t.check("…no floor shift while banned", (await g(`${FD}.TR.stats.orders`)) === n0 && !(await g(`${D}.S().shift`)));
    });
    await step("the crooked way back past the floor ban (Mr. Lichtig)", async () => {
      await reset();
      await g(`(() => { const S = ${FD}.SAVE; S.ban = ${FD}.R.dayIndex(Date.now()) + 7; S.n.lawyer = 0; ${FD}.F.force.quiet = true; ${FD}.F.force.lawyer = true; ${FD}.F.force.lawyerRoll = 0; return true; })()`);
      await shift("trader", 2, 1, "the desk while banned → Mr. Lichtig has a word");
      t.check("💼 the word worked: the ban is lifted (a sink, a gamble)", !(await g(`${FD}.R.banned(${FD}.SAVE, ${FD}.R.dayIndex(Date.now()))`)) && (await g(`${FD}.SAVE.n.lawyer`)) === 1);
      await g(`(() => { const S = ${FD}.SAVE; S.ban = ${FD}.R.dayIndex(Date.now()) + 7; ${FD}.F.force.lawyerRoll = 0.99; return true; })()`);
      const b0 = await g(`${FD}.SAVE.ban`);
      await g(`(${FD}.F.force.desk = 1, ${FD}.F.force.my = 0, true)`);
      await drive(`${FD}.desk()`, "the second word goes wrong");
      t.check("…the wrong brother-in-law: a longer ban + BRIBERY on file", (await g(`${FD}.SAVE.ban`)) > b0 && await onFile("BRIBERY"));
      await g(`(${FD}.F.force.lawyer = null, ${FD}.F.force.lawyerRoll = null, ${FD}.F.force.quiet = false, ${FD}.SAVE.ban = 0, true)`);
    });
    await step("the analyst's tip — found + Mr. Shmeer", async () => {
      await reset();
      await g(`(${FD}.CR.force.roll = 0, ${FD}.CR.force.shmeer = 0, ${FD}.CR.force.shmeerRoll = 0, ${FD}.AN.force.rate = "well", true)`);
      const w0 = await g(`(() => { try { return __lulu3d.save ? 0 : 0; } catch (e) { return 0; } })()`);
      await shift("analyst", 1, 2, "an analyst's shift, a tip taken, Shmeer pays off");
      const c = await lastCrook();
      t.check("📈 'buy before it's out' (the visitor's tip) — found by the Commission", !!c && c.play === "insider" && c.caught, JSON.stringify(c));
      t.check("🕴️ Mr. Shmeer lost the file: NO insider charge this time", !(await onFile("INSIDER TRADING")) && (await g(`${FD}.SAVE.n.shmeer | 0`)) >= 1);
      await reset();
      await g(`(${FD}.CR.force.roll = 0, ${FD}.CR.force.shmeer = 0, ${FD}.CR.force.shmeerRoll = 0.99, ${FD}.AN.force.rate = "well", true)`);
      await shift("analyst", 1, 2, "the tip again, Shmeer wearing a wire");
      t.check("🎙️ …Mr. Shmeer wore a wire: INSIDER TRADING + BRIBERY on file", await onFile("INSIDER TRADING") && await onFile("BRIBERY"));
      await g(`(${FD}.AN.force.rate = null, ${FD}.CR.force.shmeer = null, ${FD}.CR.force.shmeerRoll = null, true)`);
    });
    await step("the envelope at the knock", async () => {
      await reset();
      await g(`(${FD}.CR.force.roll = 0.99, ${FD}.RG.force.pick = "well", ${FD}.RG.force.envelope = true, ${FD}.RG.force.pattern = "insider", true)`);
      await shift("regulator", 1, 4, "an investigator takes the envelope");
      const c = await lastCrook();
      t.check("✉️ the suspect's envelope, taken (not found: paid quietly)", !!c && c.play === "envelope" && !c.caught, JSON.stringify(c));
      await g(`(${FD}.RG.force.pick = null, ${FD}.RG.force.envelope = null, ${FD}.RG.force.pattern = null, true)`);
    });
    await step("the Ponzi: started, then it ends (chained)", async () => {
      await reset();
      await g(`(${FD}.CR.force.roll = 0.99, ${FD}.FUND.force.out = true, ${FD}.FUND.force.ponzi = true, ${FD}.FUND.force.pick = "well", ${FD}.FUND.force.only = "f_investor", true)`);
      await shift("fund", 4, 3, "a redemption paid with new money");
      t.check("🔁 a Ponzi is running (NPC marks)", await g(`!!${FD}.SAVE.ponzi && ${FD}.SAVE.ponzi.n >= 1`), JSON.stringify(await g(`${FD}.SAVE.ponzi`)));
      await g(`(${FD}.FUND.force.ponzi = null, ${FD}.FUND.force.out = null, ${FD}.CR.force.ponziEnd = 0, true)`);
      await shift("fund", 4, 3, "the week the new money runs out", `${D}.ledger().by = {};`);
      t.check("⛓️ it ended: the doors chained, SECURITIES FRAUD on file, she's out of the fund (strike 3)", !(await g(`${FD}.SAVE.ponzi`)) && await onFile("SECURITIES FRAUD") && !(await g(`${D}.S().roles.fund`)));
      await g(`(${FD}.CR.force.ponziEnd = null, ${FD}.FUND.force.pick = null, ${FD}.FUND.force.only = null, true)`);
    });
    await step("the family's wash", async () => {
      await reset();
      const ok = await g(`(() => { const fam = ctx.careers.family; if (!fam) return false; window.__fm = fam.member; fam.member = () => true; window.__rob = ctx.rob; ctx.rob = Object.assign({}, ctx.rob || {}, { hot: 200, wash: () => ({ n: 200, back: 140 }) }); return true; })()`);
      if (ok) {
        await g(`(${FD}.CR.force.roll = 0.99, true)`);
        await g(`(() => { ${D}.hire("fund"); return true; })()`);
        // (the meeting's options end with the wash row: pick it by forcing a choice index through the dialog)
        await g(`(${FD}.FUND.force.pick = null, ${FD}.FUND.force.only = "f_meet", true)`);
        await g(`(() => { ${D}.S().roles.fund.rank = 1; ${D}.ledger().by = {}; ${FD}.F.force.desk = 3; ${FD}.F.force.my = 0; return true; })()`);
        await g(`(window.__cdone = 0, ${FD}.desk().then(() => { window.__cdone = 1; }), true)`);
        for (let i = 0; i < 400 && !(await g(`window.__cdone`)); i++) {
          if (await g(`ctx.dialogOpen`)) { const n = await g(`[...document.querySelectorAll("#dialog .opt, .dlg-opt, [data-opt]")].length`); const wash = await g(`(() => { const b = [...document.querySelectorAll("button, .opt, [data-opt]")].find(x => /family's 'investment'/.test(x.textContent)); if (b) { b.click(); return true; } return false; })()`); if (!wash) await t.tap(0); }
          await t.frames(3);
        }
        t.check("…ran through the fund (the Bureau's roll on the ledger)", await g(`${FD}.CR.log.some(x => x.play === "wash")`));
        await g(`(ctx.careers.family.member = window.__fm, ctx.rob = window.__rob, ${FD}.FUND.force.only = null, true)`);
      } else t.check("(no family in this page: the wash is checked in financerules)", true);
    });
    await step("Shabbos: the desk is shut, nothing offered", async () => {
      await g(`(${FD}.F.force.shut = true, true)`);
      const n0 = await g(`${FD}.CR.log.length`);
      await drive(`${FD}.desk()`, "the desk on Shabbos", 60);
      t.check("🕯️ no shift, no crooked offer on Shabbos", (await g(`${FD}.CR.log.length`)) === n0 && !(await g(`${D}.S().shift`)));
      await g(`(${FD}.F.force.shut = false, true)`);
    });
    await step("the lines", async () => {
      t.check("📄 no sheet left on the screen", await g(`!document.querySelector("#finSheet.on")`));
    });
  },
};
