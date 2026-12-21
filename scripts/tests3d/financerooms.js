// 💹 GELT STREET's desks in ci/wallst's rooms (features/finance — ci/finance): with Gelt Street on, the broker / trader /
// analyst desk stands in Nickel & Dime Brokerage (beside Mendy's own desk, never on it), the fund's desk on Chutzpah Capital's
// floor, the investigator's desk in the Fairness Commission; each desk lists only its own jobs; a shift runs there. With the
// street off (finance1 … finance4) every job is at the stand-in desk in the bank lobby. Pictures with --shots.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,finance,stocks,corporate,storefronts,wallst,manhattan";
module.exports = {
  name: "financerooms",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 2000, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), FD = `ctx.finance.debug`, D = `ctx.careers.debug`, room = `window.__interiors.room`;
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.quiet = true, ${FD}.F.force.shut = false, ${FD}.F.force.hour = 11, ${FD}.STG.fast = true, true)`);
    if (!t.check("🏛️ Gelt Street is on in this page (ctx.wallst)", await g(`!!(ctx.wallst && ctx.wallst.on)`))) return;
    const drive = async (expr, label, max = 500) => {
      await g(`(window.__cdone = 0, Promise.resolve(${expr}).then(() => { window.__cdone = 1; }, e => { window.__cdone = 2; window.__cerr = String(e && e.stack || e); }), true)`);
      for (let i = 0; i < max && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      const d = await g(`window.__cdone`);
      t.check(`${label}: finished`, d === 1, d === 2 ? await g(`window.__cerr`) : "still running");
    };
    const into = async key => {
      if (await g(`__lulu3d.state === "interior"`)) { await g(`(${room}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out", 20000); await t.frames(10); }
      await g(`(() => { const id = ctx.wallst.room(${JSON.stringify(key)}); ctx.interiors[id].enter({ exit: () => {}, from: "foot" }); return true; })()`);
      return t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === __lulu3d.ctx.wallst.room(${JSON.stringify(key)})`, `inside ${key}`, 60000);
    };
    // 🚪 a picture from each room's door (the desk's sign reads from there) — and an upright phone's too
    const fromDoor = async (label, up) => {
      if (up) { await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10); }
      await g(`(() => { const S = ${room}.data.finS, L = ${room}.lulu.obj, x = S.door.x, z = S.door.z + 0.8; L.position.set(x, 0, z); L.rotation.y = Math.atan2(S.desk.x - x, S.desk.z - z); return true; })()`);
      await t.frames(50); await t.shot(label);
      if (up) { await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10); }
    };
    await step("the brokerage", async () => {
      if (!await into("broker")) return;
      await t.frames(30);
      t.check("💼 Nickel & Dime: ONE finance desk, its own spot (not Mendy's)", await g(`${room}.hots.filter(h => h.id === "finDesk").length === 1 && ${room}.data.finAt.key === "broker"`));
      t.check("…its jobs: broker, trader, analyst", await g(`JSON.stringify(${room}.data.finAt.jobs) === JSON.stringify(["broker","trader","analyst"])`));
      t.check("📈 the bank lobby has no finance desk while the street is on", await g(`ctx.finance.deskAt("bank") === null && ctx.finance.deskRoom("broker") === ctx.wallst.room("broker")`));
      await t.shot("broker");
      t.check("🪧 the desk has a sign that faces the door", await g(`!!${room}.data.finSign`));
      await fromDoor("broker-door");
      await g(`(() => { ${D}.hire("broker"); ${D}.ledger().by = {}; ${D}.ledger().coins = 0; return true; })()`);
      await g(`(${FD}.F.force.desk = 0, ${FD}.F.force.my = 0, ${FD}.BK.force.pick = "well", true)`);
      await drive(`${FD}.desk()`, "a broker's shift in the brokerage");
      await g(`(${FD}.BK.force.pick = null, true)`);
      t.check("🧾 three clients served here, paid", (await g(`${D}.ledger().coins`)) > 0);
    });
    await step("the fund's floor", async () => {
      if (!await into("fundFloor")) return;
      await t.frames(30);
      t.check("🏦 Chutzpah Capital's floor: the fund's desk (fund only)", await g(`${room}.data.finAt && ${room}.data.finAt.key === "fundFloor" && ${room}.hots.some(h => h.id === "finDesk")`));
      await t.shot("fund");
      await fromDoor("fund-door"); await fromDoor("fund-door-up", true);
    });
    await step("📞 Shtick & Sons — ci/wallst's own boiler room", async () => {
      if (!(await g(`!!ctx.wallst.room("boiler")`))) { t.check("(the boiler room isn't on ci/wallst yet — skipped)", true); return; }
      if (!await into("boiler")) return;
      await t.frames(30);
      t.check("📞 a ✋ 'Grab a phone' at a free desk (ours, through addDesk)", await g(`${room}.hots.some(h => h.id === "finBoilerPhone")`), JSON.stringify(await g(`${room}.hots.map(h => h.id)`)));
      await t.shot("boiler");
      await g(`(() => { ${D}.S().shift = null; if (!${D}.S().roles.broker) ${D}.hire("broker"); ${D}.ledger().by = {}; ${D}.ledger().coins = 0; ${D}.ledger().w = 0; ${FD}.F.force.boilerAsk = 0; ${FD}.BL.force = { quiet: true, chant: 0, pill: false, party: false, pass: false, pitch: "well" }; return true; })()`);
      const s0 = await g(`${FD}.BL.stats.shifts`);
      await drive(`${FD}.boilerDesk()`, "a shift on Shtick & Sons' phones");
      t.check("…the same boiler shift ran in the room, paid by careers", (await g(`${FD}.BL.stats.shifts`)) === s0 + 1 && (await g(`${D}.ledger().coins`)) > 0 && !(await g(`${D}.S().shift`)));
      await g(`(${FD}.F.force.boilerAsk = null, ${FD}.BL.force = {}, true)`);
    });
    await step("the Fairness Commission", async () => {
      if (!await into("regulator")) return;
      await t.frames(30);
      t.check("🕵️ the Commission: the investigator's desk, Inspector Gittel", await g(`${room}.data.finAt && ${room}.data.finAt.key === "regulator" && ${room}.hots.some(h => h.id === "finDesk") && (!${room}.byId.finHost || /Gittel/.test(${room}.byId.finHost.name))`));
      await t.shot("regulator");
      await fromDoor("regulator-door");
    });
  },
};
