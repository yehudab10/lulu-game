// 💹 GELT STREET, landing 2 (features/finance — ci/finance, roadmap 74 D): THE BROKER'S DESK + THE LICENCE.
//   • THE TRADER: a floor badge is a price (200, a sink) → hired as a Runner; a shift = three orders on THE TAPE (the real
//     ctx.stocks quote + the shift's own wiggle): shout inside the limit = well, the wrong side = bad, never = missed;
//     paid through careers; the tape never runs ahead of the real one (the wiggle is seeded, the base is today's quote)
//   • THE ANALYST: an audition = one report on a real company (ctx.corp's books on the sheet, one question, BUY / HOLD /
//     SELL): read like the books = hired; a shift of reports; each call kept with the day's price and JUDGED by the real
//     tape at a later shift (right = a service point + the boss's line)
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,finance,stocks,corporate,storefronts";
module.exports = {
  name: "finance2",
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

    const shiftOf = async (role, forceKey, forceObj, val, label) => {
      await g(`(${D}.ledger().by = {}, ${D}.ledger().coins = 0, ${FD}.F.force.desk = ${JSON.stringify(role === "trader" ? 1 : 2)}, ${FD}.F.force.my = 0, ${FD}.${forceObj}.force.${forceKey} = ${JSON.stringify(val)}, true)`);
      await drive(`${FD}.desk()`, label);
      await g(`(${FD}.${forceObj}.force.${forceKey} = null, true)`);
      return await g(`${D}.ledger().coins`);
    };
    await step("the trader's badge", async () => {
      t.check("📣 the trader + 🔍 analyst roles are registered from features/finance", await g(`!!${D}.ROLES.trader && !!${D}.ROLES.analyst && ${D}.SWITCH.trader && ${D}.SWITCH.analyst`));
      t.check("🏷️ the market is ctx.stocks' (tickers with real quotes)", await g(`ctx.stocks && ctx.stocks.tickers().length > 3 && ctx.stocks.quote("ASFALT").price > 0`));
      await g(`(${FD}.F.force.desk = 1, ${FD}.F.force.badge = 1, true)`);
      await drive(`${FD}.desk()`, "buying a floor badge");
      await g(`(${FD}.F.force.badge = null, true)`);
      t.check("🪪 the badge (a price): hired as a Runner", (await g(`${D}.S().roles.trader && ${D}.S().roles.trader.rank`)) === 1);
    });
    await step("a trader's shift — shouted right", async () => {
      const paid = await shiftOf("trader", "shout", "TR", "well", "three orders, well");
      t.check("📈 three orders on the tape, all filled well", await g(`${FD}.TR.log.slice(-3).every(x => x.q === "well") && ${FD}.TR.log.length >= 3`), JSON.stringify(await g(`${FD}.TR.log`)));
      t.check("💰 paid through careers", paid > 0 && paid <= 500, String(paid));
      globalThis.__tw = paid;
    });
    await step("a trader's shift — too early, and missed", async () => {
      const p1 = await shiftOf("trader", "shout", "TR", "bad", "three orders shouted early");
      t.check("😬 shouted on the wrong side: 'bad' on the tape, paid less", await g(`${FD}.TR.log.slice(-3).every(x => x.q === "bad")`) && p1 < globalThis.__tw, String(p1));
      const p2 = await shiftOf("trader", "shout", "TR", "miss", "three orders missed");
      t.check("🕰️ never shouted: missed", await g(`${FD}.TR.log.slice(-3).every(x => x.q === "miss")`), String(p2));
      t.check("📄 the SHOUT button + the sheet are gone", await g(`!document.querySelector("#finShout.on") && !document.querySelector("#finSheet.on")`));
      await t.frames(20); t.check("…and nothing unseen of it goes on eating taps in the middle of the screen", await t.L(`(() => { const e = document.querySelector("#finShout"); if (!e) return true; const r = e.getBoundingClientRect(), q = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !(q && e.contains(q)); })()`));
    });
    await step("the tape rule (pure)", async () => {
      t.check("🔁 the wiggle is seeded (the same seed, the same tape)", await g(`${FD}.R.wiggle(20, 7, 12) === ${FD}.R.wiggle(20, 7, 12)`));
      t.check("…and stays inside its swing around the real quote", await g(`(() => { for (let k = 0; k < 40; k++) { const p = ${FD}.R.wiggle(20, 99, k); if (p < 20 * 0.98 - 0.01 || p > 20 * 1.02 + 0.01) return false; } return true; })()`));
    });
    await step("the analyst's audition", async () => {
      t.check("📚 companies she can cover (ctx.corp books × ctx.stocks tickers)", (await g(`${FD}.covered().length`)) >= 2, JSON.stringify(await g(`${FD}.covered()`)));
      await g(`(${FD}.SAVE.tries = {}, ${FD}.F.force.desk = 2, ${FD}.F.force.audition = "bad", true)`);
      await drive(`${FD}.desk()`, "a report that misreads the books");
      t.check("🔍 misread the books: not hired", !(await g(`${D}.S().roles.analyst`)));
      await g(`(${FD}.SAVE.tries = {}, ${FD}.F.force.desk = 2, ${FD}.F.force.audition = "well", true)`);
      await drive(`${FD}.desk()`, "a report that reads the books");
      t.check("🔍 read like the books: hired (Junior analyst)", (await g(`${D}.S().roles.analyst && ${D}.S().roles.analyst.rank`)) === 1);
      await g(`(${FD}.F.force.audition = null, true)`);
    });
    await step("an analyst's shift + the tape's verdict", async () => {
      // an old call (3 days ago) that the tape proves right: BUY at a price 10 % under today's
      await g(`(() => { const t = "ASFALT", p = ctx.stocks.quote(t).price; ${FD}.SAVE.calls.push({ co: "paving", t, r: "buy", p: Math.round(p * 0.9 * 100) / 100, d: ${FD}.R.dayIndex(Date.now()) - 3, at: Date.now() - 3 * 864e5, done: false, right: false }); return true; })()`);
      const sp0 = await g(`${D}.S().roles.analyst.sp`);
      const paid = await shiftOf("analyst", "rate", "AN", "well", "a shift of reports");
      t.check("📝 reports filed (2–3), each read like the books", await g(`${FD}.AN.log.slice(-2).every(x => x.q === "well")`), JSON.stringify(await g(`${FD}.AN.log`)));
      t.check("💰 paid through careers", paid > 0 && paid <= 500, String(paid));
      t.check("📈 the old BUY was judged RIGHT by the real tape (+1 service point)", await g(`${FD}.SAVE.calls.some(c => c.co === "paving" && c.done && c.right)`) && (await g(`${D}.S().roles.analyst.sp`)) > sp0);
      t.check("🗂️ today's calls are kept with today's price, to be judged later", await g(`${FD}.SAVE.calls.filter(c => !c.done && c.p > 0).length >= 2`));
    });
  },
};
