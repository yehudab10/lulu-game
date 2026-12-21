// 💹 GELT STREET, landing 4 (features/finance — ci/finance, roadmap 74 D): THE BROKER'S DESK + THE LICENCE.
//   • THE REGULATOR (the Office of No Funny Business — a parody office of our own): the exam is one played case (a fee, one a
//     real day): find the funny line on the tape, then the knock → a Clerk
//   • a shift = two or three NPC cases on real tickers (insider / pump / churn / front-running / clean), the case file on the
//     sheet, the knock (subpoena / a warning / wrong door); paid by the worse of the two through careers
//   • every case is an NPC's — no player's name is ever on a tape
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,finance,stocks,corporate,storefronts";
module.exports = {
  name: "finance4",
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

    await step("the Office's exam", async () => {
      t.check("🕵️ the regulator role is registered from features/finance", await g(`!!${D}.ROLES.regulator && ${D}.SWITCH.regulator`));
      await g(`(${FD}.SAVE.tries = {}, ${FD}.F.force.desk = 4, ${FD}.F.force.reg = "bad", true)`);
      await drive(`${FD}.desk()`, "an exam case missed");
      t.check("🔎 missed the funny business: not hired", !(await g(`${D}.S().roles.regulator`)));
      await g(`(${FD}.SAVE.tries = {}, ${FD}.F.force.desk = 4, ${FD}.F.force.reg = "well", true)`);
      await drive(`${FD}.desk()`, "an exam case found");
      t.check("🔎 found it + the right knock: a Clerk at the Office", (await g(`${D}.S().roles.regulator && ${D}.S().roles.regulator.rank`)) === 1);
      await g(`(${FD}.F.force.reg = null, true)`);
    });
    const regShift = async (pick, label) => {
      await g(`(${D}.ledger().by = {}, ${D}.ledger().coins = 0, ${FD}.F.force.desk = 4, ${FD}.F.force.my = 0, ${FD}.RG.force.pick = ${JSON.stringify(pick)}, true)`);
      await drive(`${FD}.desk()`, label);
      await g(`(${FD}.RG.force.pick = null, true)`);
      return await g(`${D}.ledger().coins`);
    };
    await step("a shift of cases, well", async () => {
      const paid = await regShift("well", "cases found");
      t.check("📂 every case found / cleared, the right knock", await g(`${FD}.RG.log.slice(-2).every(x => x.q === "well")`), JSON.stringify(await g(`${FD}.RG.log`)));
      t.check("💰 paid through careers", paid > 0 && paid <= 500, String(paid));
      globalThis.__rw = paid;
    });
    await step("a shift of cases, badly", async () => {
      const paid = await regShift("bad", "cases missed");
      t.check("😬 missed + the wrong door: paid less", await g(`${FD}.RG.log.slice(-2).every(x => x.q === "bad")`) && paid < globalThis.__rw, String(paid));
    });
    await step("the cases are NPCs' (pure)", async () => {
      t.check("🧑‍⚖️ 500 cases: all five patterns, a suspect from the NPC list, never a player", await g(`(() => { const L = [{ t: "ASFALT", short: "F", price: 17 }], seen = {}; for (let s = 1; s < 500; s++) { const c = ${FD}.R.buildCase(s, L); seen[c.pattern] = 1; if (c.k >= 0 && !/Pinny|Bracha|Zalman|Chaya|Yossel/.test(c.rows[c.k].who)) return false; } return Object.keys(seen).length === 5; })()`));
      t.check("📄 no sheet left on the screen", await g(`!document.querySelector("#finSheet.on")`));
    });
  },
};
