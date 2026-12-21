// 💹 GELT STREET's pictures (features/finance — ci/finance): the broker's desk in the bank lobby with a client across it and
// the order ticket on the sheet, on a sideways and an upright phone (→ smoke-shots/3d-financepics-*.png with --shots; the
// looked-at ones are copied to 3d/docs/qa/finance-*.png). Skipped unless FIN_PICS=1 (pictures, not checks).
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,finance,stocks,corporate,storefronts";
module.exports = {
  name: "financepics",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 2000, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!process.env.FIN_PICS) { t.check("pictures skipped (FIN_PICS=1 to take them)", true); return; }
    const g = c => t.game(c), FD = `ctx.finance.debug`, D = `ctx.careers.debug`, room = `window.__interiors.room`;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 30000);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.quiet = true, ${FD}.F.force.shut = false, ${FD}.F.force.hour = 11, ${FD}.STG.fast = true, true)`);
    if (await g(`ctx.state`) !== "footRun") { await g(`(L3.setState("playing"), true)`); await t.frames(4); await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    // (the clock-in line fades before a picture of the sheet: a picture of the sheet, not of the toast over it)
    const quiet = async () => { for (let i = 0; i < 160 && (await g(`!!document.querySelector(".toast")`)); i++) await t.frames(4); await t.frames(10); };
    for (const [w, h, side] of [[844, 390, "wide"], [390, 844, "up"]]) {
      await t.page.setViewportSize({ width: w, height: h });
      await g(`(ctx.heist.debug.enterBank(), true)`);
      await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "bank"`, "inside the bank", 60000);
      await t.frames(30);
      if (!(await g(`${D}.S().roles.broker`))) await g(`${D}.hire("broker")`);
      await g(`(${D}.ledger().by = {}, ${D}.ledger().coins = 0, ${FD}.F.force.desk = 0, ${FD}.F.force.my = 0, true)`);
      // 🚪 from the door: the desk's sign reads across the room (the host faces the room)
      await g(`(() => { const S = ${room}.data.finS, L = ${room}.lulu.obj, x = S.door.x + 1.2, z = S.door.z; L.position.set(x, 0, z); L.rotation.y = Math.atan2(S.desk.x - x, S.desk.z - z); return true; })()`);
      await t.frames(50); await t.shot(`door-${side}`);
      // walk her up to the desk first: the room as she sees it
      await g(`(() => { const S = ${room}.data.finS; ${room}.lulu.obj.position.set(S.desk.x - 1.6, 0, S.desk.z - 1.4); return true; })()`);
      await t.frames(40); await t.shot(`desk-${side}`);
      await g(`(${FD}.desk(), true)`);
      // the client's hello → the question → the answer → WHAT (the sheet shows what she heard)
      for (let i = 0; i < 200 && !(await g(`!!(${FD}.BK.cur && ${FD}.BK.cur.t.heard)`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(4); }
      await t.frames(30); await t.shot(`answer-${side}`);
      for (let i = 0; i < 60 && !(await g(`!!(${FD}.BK.cur && ${FD}.BK.cur.t.what)`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(4); }
      await t.frames(30); await t.shot(`ticket-${side}`);
      await g(`(${FD}.BK.force.pick = "well", true)`);
      for (let i = 0; i < 400 && (await g(`!!${D}.S().shift`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await g(`(${FD}.BK.force.pick = null, true)`);
      // 📣 the trader's tape
      if (!(await g(`${D}.S().roles.trader`))) await g(`${D}.hire("trader")`);
      await g(`(${D}.ledger().by = {}, ${FD}.F.force.desk = 1, ${FD}.F.force.my = 0, ${FD}.desk(), true)`);
      for (let i = 0; i < 300 && !(await g(`!!(${FD}.TR.cur && ${FD}.TR.cur.trace && ${FD}.TR.cur.trace.length > 9)`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await t.shot(`tape-${side}`);
      await g(`(${FD}.TR.force.shout = "well", true)`);
      for (let i = 0; i < 400 && (await g(`!!${D}.S().shift`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await g(`(${FD}.TR.force.shout = null, true)`);
      // 🔍 the analyst's books
      if (!(await g(`${D}.S().roles.analyst`))) await g(`${D}.hire("analyst")`);
      await g(`(${D}.ledger().by = {}, ${FD}.F.force.desk = 2, ${FD}.F.force.my = 0, ${FD}.desk(), true)`);
      for (let i = 0; i < 300 && !(await g(`!!(${FD}.AN.cur && ${FD}.AN.cur.heard)`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await t.frames(20); await t.shot(`books-${side}`);
      await g(`(${FD}.AN.force.rate = "well", true)`);
      for (let i = 0; i < 400 && (await g(`!!${D}.S().shift`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await g(`(${FD}.AN.force.rate = null, true)`);
      // 🏦 the fund's meeting + 🕵️ a case file (only on the first pass: pictures of both shapes are enough)
      if (!(await g(`${D}.S().roles.fund`))) await g(`(${D}.S().roles.broker && ${D}.quit("broker"), ${D}.hire("fund"))`);
      await g(`(${D}.ledger().by = {}, ${FD}.F.force.desk = 3, ${FD}.F.force.my = 0, ${FD}.desk(), true)`);
      for (let i = 0; i < 300 && !(await g(`!!document.querySelector("#finSheet.on") && ctx.dialogOpen`)); i++) await t.frames(3);
      await quiet(); await t.shot(`fund-${side}`);
      await g(`(${FD}.FUND.force.pick = "well", true)`);
      for (let i = 0; i < 400 && (await g(`!!${D}.S().shift`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await g(`(${FD}.FUND.force.pick = null, true)`);
      if (!(await g(`${D}.S().roles.regulator`))) await g(`(${D}.S().roles.trader && ${D}.quit("trader"), ${D}.hire("regulator"))`);
      await g(`(${D}.ledger().by = {}, ${FD}.F.force.desk = 4, ${FD}.F.force.my = 0, ${FD}.desk(), true)`);
      for (let i = 0; i < 300 && !(await g(`!!document.querySelector("#finSheet.on") && ctx.dialogOpen`)); i++) await t.frames(3);
      await quiet(); await t.shot(`case-${side}`);
      await g(`(${FD}.RG.force.pick = "well", true)`);
      for (let i = 0; i < 400 && (await g(`!!${D}.S().shift`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await g(`(${FD}.RG.force.pick = null, true)`);
      await g(`(${room}.leave && ${room}.leave(), true)`);
      await t.until(`__lulu3d.state !== "interior"`, "out", 20000);
      await t.frames(20);
    }
    t.check("pictures taken", true);
  },
};
