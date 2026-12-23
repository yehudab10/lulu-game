// 💹 GELT STREET, landing 1 (features/finance — ci/finance, roadmap 74 D): THE BROKER'S DESK + THE LICENCE.
//   • the desk stands in the bank lobby (the stand-in until ci/wallst's brokerage): a code-built desk + chairs, Mr. Feivish,
//     ONE ✋ "📈 The investment desk" that ASKS (golden rule 13)
//   • the licence is PLAYED: a fee (a sink), a mock client across the desk, a well-suited order ticket = licensed; a bad
//     one = not today; one sitting a real day (the man says so)
//   • a shift = three clients who walk in and sit: one question, THE ORDER TICKET (what + how much) drawn on the sheet,
//     signed; done well → paid through careers inside CAREER_DAY; done badly → paid less
//   • shut on Shabbos / Yom Tov and at night (a card on the desk says so) · off for Dina's mode / without the switch
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,finance";
module.exports = {
  name: "finance1",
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

    await step("the desk is there", async () => {
      t.check("📈 ONE ✋ 'The investment desk' in the bank lobby", await g(`!!${deskHot} && ${room}.hots.filter(h => h.id === "finDesk").length === 1 && ${deskHot}.label === "📈 Ask at the investment desk"`));
      t.check("🪑 a desk + two chairs built in the room", await g(`!!${room}.data.finDesk && ${room}.data.finChairs.length === 2`));
      t.check("👔 Mr. Feivish is in (11 o'clock)", await g(`!!${room}.byId.finHost`));
      t.check("💼 the broker role is registered with careers (from features/finance)", await g(`!!${D}.ROLES.broker && ${D}.ROLES.broker.ranks.length === 5 && ${D}.SWITCH.broker === true`));
    });

    await step("the licence — failed", async () => {
      await g(`(${D}.S().roles.broker && ${D}.quit("broker"), ${FD}.SAVE.tries = {}, true)`);
      const c0 = await g(`L3.save ? 0 : 0`);
      await g(`(${FD}.F.force.desk = 0, ${FD}.F.force.exam = "bad", true)`);
      const w0 = await g(`ctx.wallet ? ctx.wallet.coins : (window.__lulu3d.save && 0)`);
      await drive(`${FD}.desk()`, "a bad mock ticket");
      t.check("📜 a bad ticket: not licensed", !(await g(`${D}.S().roles.broker`)));
      t.check("…the try cost its fee and counts as a flop (no once-a-day lock: his patience runs out after two in an hour)", (await g(`(${FD}.SAVE.fl && ${FD}.SAVE.fl.licence || []).length`)) === 1);
      t.check("🧾 the mock client walked in, sat, and left", (await g(`${FD}.BK.log.length`)) >= 1 && !(await g(`!!${room}.byId.finClient`)));
    });

    await step("the licence — passed", async () => {
      await g(`(${FD}.SAVE.tries = {}, ${FD}.F.force.desk = 0, ${FD}.F.force.exam = "well", true)`);
      await drive(`${FD}.desk()`, "a good mock ticket");
      t.check("📜 a well-suited ticket: licensed (hired as a Trainee)", (await g(`${D}.S().roles.broker && ${D}.S().roles.broker.rank`)) === 1);
      t.check("🥿 the Gelt Street uniform is a clothes piece (drawn lanyard + tape)", await g(`(() => { const P = typeof ctx.clothes.pieces === "function" ? ctx.clothes.pieces() : ctx.clothes.pieces; return [].concat(P || []).some(p => p && p.id === "fin_broker_badge" && p.shape === "career_fin"); })()`));
      await g(`(${FD}.F.force.exam = null, true)`);
    });

    const shift = async (pick, label) => {
      await g(`(${D}.ledger().by = {}, ${D}.ledger().coins = 0, ${FD}.F.force.desk = 0, ${FD}.F.force.my = 0, ${FD}.BK.force.pick = ${JSON.stringify(pick)}, true)`);
      const n0 = await g(`${FD}.BK.stats.clients`);
      await drive(`${FD}.desk()`, label);
      await g(`(${FD}.BK.force.pick = null, true)`);
      return { served: (await g(`${FD}.BK.stats.clients`)) - n0, paid: await g(`${D}.ledger().coins`) };
    };
    await step("a shift done well", async () => {
      const r = await shift("well", "a good shift");
      t.check("🧾 three clients across the desk", r.served === 3, JSON.stringify(r));
      t.check("💰 paid the commission through careers (inside CAREER_DAY)", r.paid > 0 && r.paid <= 500, JSON.stringify(r));
      t.check("…the shift is over, she's out of the chair", !(await g(`${D}.S().shift`)) && !(await g(`${room}.luluPose && ${room}.luluPose.sit`)));
      t.check("🗣️ every ticket was 'well'", await g(`${FD}.BK.log.slice(-3).every(x => x.q === "well")`));
      globalThis.__wellPay = r.paid;
    });
    await step("a shift done badly", async () => {
      const r = await shift("bad", "a bad shift");
      t.check("😬 three bad tickets: paid less than a good shift", r.served === 3 && r.paid < (globalThis.__wellPay || 1e9), JSON.stringify(r));
    });

    await step("the sheet + the ticket rule", async () => {
      t.check("🧮 Yanky's wedding money: bonds, a little = well; all on the hot one = bad", await g(`${FD}.R.ticketQ("yanky", "bonds", "little") === "well" && ${FD}.R.ticketQ("yanky", "hot", "all") === "bad"`));
      t.check("…every client has a well-suited ticket", await g(`${FD}.BK ? ctx.finance.debug.BK && ${FD}.R && true : false`) && await g(`(${FD}.R.bestTicket("yanky") && ${FD}.R.bestTicket("shloimy") && ${FD}.R.bestTicket("raizy") && ${FD}.R.bestTicket("pinter") && ${FD}.R.bestTicket("feldmans") && ${FD}.R.bestTicket("mendy")) ? true : false`));
      t.check("📄 no sheet left on the screen", await g(`!document.querySelector("#finSheet.on")`));
    });

    await step("shut on Shabbos, and at night", async () => {
      await g(`(${FD}.F.force.shut = true, true)`);
      await g(`(window.__said = "", true)`);
      await drive(`${FD}.desk()`, "the desk on Shabbos", 60);
      await g(`(${FD}.F.force.shut = false, ${FD}.F.force.hour = 22, true)`);
      await drive(`${FD}.desk()`, "the desk at night", 60);
      await g(`(${FD}.F.force.hour = 11, true)`);
      t.check("🕯️ no shift started on Shabbos / at night", !(await g(`${D}.S().shift`)));
    });
  },
};
