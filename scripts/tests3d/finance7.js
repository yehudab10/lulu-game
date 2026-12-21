// 💹 GELT STREET, landing 7 (features/finance — ci/finance, roadmap 77 B): 📞 THE BOILER ROOM — a broker's shift on Mr. Shtick's
//   phones: the speech, the chant, ⚡ Tuvia's can (ctx.buzz's made-up Shvitz — her choice), three cold calls to NPC marks
//   (the honest line that fits, the push, the script's lie), the brass bell, the board, the bonus envelope (through careers'
//   day), the dinner (a sink); the lie = the crooked play `boiler` (found: Tuvia's wire, SECURITIES FRAUD on file).
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,buzz,finance,stocks,manhattan,corporate,storefronts";
module.exports = {
  name: "finance7",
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

    const reset = async () => g(`(() => { const s = ${D}.S(); for (const k of Object.keys(s.roles)) ${D}.quit(k); s.past = {}; s.shift = null; ${D}.ledger().by = {}; ${D}.ledger().coins = 0; ${D}.ledger().w = 0; const S = ${FD}.SAVE; S.heat = {}; S.takes = {}; S.caught = []; S.ban = 0; ${FD}.CR.force = { quiet: true }; ${FD}.BL.force = { quiet: true, chant: 0, pill: false, party: false }; return true; })()`);
    const phones = async (label, extra = "") => {
      await g(`(() => { if (!${D}.S().roles.broker) ${D}.hire("broker"); ${D}.S().roles.broker.strikes = []; ${D}.ledger().by = {}; ${D}.ledger().coins = 0; ${D}.ledger().w = 0; ${FD}.F.force.desk = 0; ${FD}.F.force.my = 2; ${extra} return true; })()`);
      await drive(`${FD}.desk()`, label);
    };
    const onFile = name => g(`JSON.stringify((ctx.law && (ctx.law.warrants || ctx.law.wanted)) || []).includes(${JSON.stringify(name)})`);
    await step("an honest morning on the phones", async () => {
      await reset();
      const s0 = await g(`JSON.stringify(${FD}.BL.stats)`);
      await phones("the phones, the honest line that fits each mark", `${FD}.BL.force.pitch = "well";`);
      const st = await g(`${FD}.BL.stats`), was = JSON.parse(s0);
      t.check("📞 a boiler shift ran: three cold calls to NPC marks", st.shifts === was.shifts + 1 && st.calls - was.calls === 3, JSON.stringify(st));
      t.check("🔔 every fitting line was a sale (the bell)", st.sales - was.sales === 3);
      t.check("💰 paid by careers inside its day", (await g(`${D}.ledger().coins`)) > 0 && !(await g(`${D}.S().shift`)));
      t.check("🧒 the marks are grown-up NPCs (never a player, never a child)", await g(`${FD}.BL.log.slice(-3).every(x => ["grossbard","velvel","pomerantz","ungar","nephew","lefkowitz"].includes(x.m))`));
    });
    await step("a picture of the phones (--shots)", async () => {
      await reset();
      await g(`(() => { if (!${D}.S().roles.broker) ${D}.hire("broker"); ${D}.ledger().by = {}; ${D}.ledger().coins = 0; ${D}.ledger().w = 0; ${FD}.F.force.desk = 0; ${FD}.F.force.my = 2; ${FD}.BL.force = { chant: 0, pill: false, party: false }; ${FD}.desk(); return true; })()`);
      for (let i = 0; i < 300 && !(await g(`!!(${FD}.BL.cur && ${FD}.BL.cur.i >= 1 && ctx.dialogOpen)`)); i++) { if (await g(`ctx.dialogOpen && !(${FD}.BL.cur && ${FD}.BL.cur.i >= 1)`)) await t.tap(0); await t.frames(3); }
      await t.frames(20); await t.shot("phones");
      t.check("🔔 the brass bell stands on her desk during the shift", await g(`!!${room}.data.finBell`));
      await g(`(${FD}.BL.force = { quiet: true, chant: 0, pill: false, party: false, pitch: "well" }, true)`);
      for (let i = 0; i < 300 && (await g(`!!${D}.S().shift`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      t.check("…and it's gone after", !(await g(`${room}.data.finBell`)));
    });
    await step("the push to the wrong mark", async () => {
      await reset();
      const s0 = await g(`${FD}.BL.stats.sales`);
      await phones("the push to everyone", `${FD}.BL.force.pitch = "push";`);
      const qs = await g(`${FD}.BL.log.slice(-3).map(x => x.q)`);
      t.check("🔥 the push hangs up a careful mark (not every call sells)", qs.length === 3 && qs.some(q => q !== "well") , JSON.stringify(qs));
    });
    await step("the script's lie — found", async () => {
      await reset();
      await g(`(${FD}.CR.force.roll = 0, ${FD}.CR.force.shmeer = 1, true)`);
      await phones("the lie, found", `${FD}.BL.force.pitch = "lie";`);
      const c = await g(`${FD}.CR.log[${FD}.CR.log.length - 1] || null`);
      t.check("🤥 the lie is the crooked play `boiler` — found (Tuvia's wire)", !!c && c.play === "boiler" && c.caught, JSON.stringify(c));
      t.check("⚖️ SECURITIES FRAUD on file", await onFile("SECURITIES FRAUD"));
      t.check("…the shift stops at the call it was found on", (await g(`${FD}.BL.log.slice(-1)[0].pick`)) === "lie" && !(await g(`${D}.S().shift`)));
    });
    await step("the lie — not found: some coins, the heat", async () => {
      await reset();
      await g(`(${FD}.CR.force.roll = 0.99, true)`);
      await phones("the lie, not found", `${FD}.BL.force.pitch = "lie";`);
      t.check("🌡️ the boiler play's heat went up", (await g(`${FD}.R.heatOn(${FD}.SAVE, "boiler", ${FD}.R.dayIndex(Date.now()))`)) > 0);
      t.check("…paid through careers' cap", (await g(`${D}.ledger().coins`)) > 0);
    });
    await step("Tuvia's can + the dinner", async () => {
      await reset();
      const p0 = await g(`${FD}.BL.stats.pills`), n0 = await g(`${FD}.BL.stats.parties`);
      await phones("the phones with a can + the dinner", `${FD}.BL.force.pitch = "well"; ${FD}.BL.force.pill = true; ${FD}.BL.force.party = true;`);
      const buzzOn = await g(`!!(ctx.buzz && ctx.buzz.live && ctx.buzz.live())`);
      t.check("⚡ the can was ctx.buzz's made-up Shvitz (her choice; buzz's own effect + crash)", !buzzOn || ((await g(`${FD}.BL.stats.pills`)) === p0 + 1 && await g(`ctx.buzz.has ? !!ctx.buzz.has("shvitz") : true`)), String(buzzOn));
      t.check("🥩 the dinner that costs a week's pay (a sink) after a good day", (await g(`${FD}.BL.stats.parties`)) === n0 + 1);
    });
    await step("ci/tunnel's Easy-Peasy pass", async () => {
      const has = await g(`!!(ctx.manhattan && ctx.manhattan.pass && typeof ctx.manhattan.pass.give === "function")`);
      if (!t.check("🛣️ ctx.manhattan.pass is in this page", has)) return;
      await reset();
      await g(`(ctx.manhattan.pass.take(), true)`);
      await phones("the phones, Tuvia's cousin's pass", `${FD}.BL.force.pitch = "well"; ${FD}.BL.force.pass = true;`);
      t.check("…Tuvia's cousin's pass: a BORROWED one (the toll decides when it goes wrong)", (await g(`ctx.manhattan.pass.has`)) === "borrowed");
      await g(`(ctx.manhattan.pass.take(), ${FD}.SAVE.n.firmPass = 0, ${FD}.F.force.quiet = true, true)`);
      await g(`(() => { if (!${D}.S().roles.broker) ${D}.hire("broker"); ${D}.S().roles.broker.rank = 3; ${FD}.F.force.desk = 0; ${FD}.F.force.my = 3; return true; })()`);
      await drive(`${FD}.desk()`, "the desk at rank 3");
      t.check("…Mr. Feivish gives a rank-3 broker the firm's OWN pass (it still bills by mail), once", (await g(`ctx.manhattan.pass.has`)) === "own" && (await g(`${FD}.SAVE.n.firmPass`)) === 1);
      await g(`(ctx.manhattan.pass.take(), ${FD}.F.force.quiet = false, true)`);
    });
    await step("the bonus envelope", async () => {
      // (the board for a seed where she tops it: the rivals' sales are seeded — find one)
      const seed = await g(`(() => { for (let s = 1; s < 5000; s++) if (${FD}.R.board(s, 3).hers) return s; return 0; })()`);
      t.check("🏆 some days she tops the board with an honest morning", seed > 0);
      const b0 = await g(`${FD}.BL.stats.bonus`);
      await reset();
      await g(`(${FD}.BL.force.seed = ${seed}, true)`);
      await phones("an honest morning on a winning board", `${FD}.BL.force.pitch = "well";`);
      t.check("✉️ the bonus envelope paid through careers' day", (await g(`${FD}.BL.stats.bonus`)) > b0, String(await g(`${FD}.BL.stats.bonus`)));
    });
  },
};
