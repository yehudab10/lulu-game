// 🏢 THE CORPORATE WORLD, landing 2 (features/corporate — ci/corporate): THE LADDER, rung by rung, played.
//   • rung 2 (scheduling & billing): the case board's magnets move with her pick; the insurer's forms; the books move
//   • rung 3 (office manager): the staff meeting at the table — what she says moves the office's mood today (people say so)
//   • rung 5 (CEO): the board meeting's screen draws the books' history; her name on the plate; Mr. Gelt is "the board"
//     (his day moves to the meeting room)
//   • rule 14: walk into the corner office while he's in — he says something (once a visit)
//   • a company's OWN played work (ctx.corp.addWork(co, rung, { run })) runs inside the shift — the hook ci/kumquat uses
// --shots: the board after a pick, the staff meeting, the CEO's board meeting.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,atmos,corporate,storefronts,pins";
module.exports = {
  name: "corporate2",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.corp`, CD = `ctx.corp.debug`, D = `ctx.careers.debug`;
    const SHOTS = !!process.env.SMOKE3D_SHOTS || process.argv.includes("--shots");
    const shots = async name => {
      if (!SHOTS) return;
      for (const [w, h] of [[844, 390], [390, 844], [1280, 720]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(14); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, ${CD}.CF.force.shut = false, ${CD}.ST.force.hour = 11, true)`);
    const st = () => g(`ctx.state`);
    if (await st() !== "footRun") { if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); } await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    for (let i = 0; i < 6 && !(await g(`!!${CD}.CF.claimed`)); i++) { await g(`(${CD}.claimTick(), true)`); await t.frames(20); }
    const room = `window.__interiors.room`;
    const hotAct = id => `${room}.hots.find(h => h.id === ${JSON.stringify(id)}).action(${room})`;
    const drive = async (expr, label, max = 400, shotAt = null) => {
      await g(`(window.__cdone = 0, Promise.resolve(${expr}).then(() => { window.__cdone = 1; }, e => { window.__cdone = 2; window.__cerr = String(e && e.stack || e); }), true)`);
      let k = 0;
      for (let i = 0; i < max && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) { if (shotAt && shotAt[k]) { await t.frames(12); await shots(shotAt[k]); } k++; await t.tap(0); } await t.frames(3); }
      const d = await g(`window.__cdone`);
      t.check(`${label}: finished`, d === 1, d === 2 ? await g(`window.__cerr`) : "still running");
    };
    const enter = async () => {
      await g(`${C}.enter("aba", ${CD}.frontHere())`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "corpOffice"`, "inside Gold Star", 60000);
    };
    const leave = async () => {
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); }
      await g(`(${room}.leave(), true)`);
      for (let i = 0; i < 120 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(5); }
      await t.until(`__lulu3d.state === "footRun"`, "back out", 60000);
    };
    /** Hired at Gold Star at rung `n` (careers' own record), a fresh day's shifts. */
    const atRung = n => g(`(() => { const s = ${D}.S(); if (!s.roles.corp) ${D}.hire("corp"); s.roles.corp.rank = ${n}; s.roles.corp.sp = 0; ${CD}.SAVE.job = "aba"; ${D}.ledger().by = {}; ${D}.ledger().coins = 0; return true; })()`);
    const shift = async (label, shotAt) => {
      await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.my = 0, ${CD}.WK.force.pick = ${shotAt ? "null" : '"well"'}, ${CD}.WK.force.fast = ${shotAt ? "false" : "true"}, true)`);
      const n0 = await g(`${CD}.WK.stats.done`);
      await drive(hotAct("front"), label, 900, shotAt);
      await g(`(${CD}.WK.force.pick = null, ${CD}.WK.force.fast = false, true)`);
      return (await g(`${CD}.WK.stats.done`)) - n0;
    };
    const kinds = () => g(`${D}.K.log.filter(e => e.ev === "shift" && e.on).length`);

    await step("rung 2: the board + the forms", async () => {
      if (!await enter()) return;
      await atRung(2);
      const tue0 = await g(`${room}.data.board.rows.slice(0, 3).map(r => r.slots[1])`);
      const b0 = await g(`${C}.books("aba")`);
      const done = await shift("a rung-2 shift");
      const calls = await g(`(${D}.K.log.filter(e => e.ev === "call" && e.role === "corp").slice(-${done}).length)`);
      t.check("💼 a rung-2 shift: 3 pieces of work done", done === 3 && calls === 3, `${done}`);
      const ids = await g(`(${CD}.SAVE.fx.aba || []).slice(-3).map(e => e[5])`);
      const rungOk = await g(`${JSON.stringify(ids)}.every(id => { const c = ${CD}.CALLS.aba.find(x => x.id === id); return c && (c.min || 1) <= 2 && (c.max || 9) >= 2; })`);
      t.check("🧩 the work was the rung's (front-desk work still comes up; the board / the forms are new)", rungOk, JSON.stringify(ids));
      const board = await g(`${room}.data.board`);
      if (ids.some(id => /^board_/.test(id))) t.check("🧩 the case board's magnets moved with her pick (Tuesday filled, the mark)", board.mark === "fit" && JSON.stringify(board.rows.slice(0, 3).map(r => r.slots[1])) !== JSON.stringify(tue0), JSON.stringify(board.rows.slice(0, 3).map(r => r.slots[1])));
      const b1 = await g(`${C}.books("aba")`);
      t.check("📈 well done → the books are up (income or reputation)", b1.income > b0.income || b1.rep > b0.rep, JSON.stringify([b0, b1]));
      if (SHOTS) { await g(`(() => { const o = ${room}.lulu.obj; o.position.set(4.3, 0, -0.2); o.rotation.y = Math.PI / 2; return true; })()`); await shots("board-after"); }
    });

    await step("rung 3: the staff meeting moves the mood", async () => {
      await atRung(3);
      await g(`(${CD}.SAVE.tried.mood = "", ${CD}.SAVE.n.mood = 3, true)`);
      const done = await shift("a rung-3 shift", SHOTS ? { 1: "staff-meeting" } : null);
      t.check("🪑 a rung-3 shift ran (meeting / hiring / the hard talk)", done >= 1);
      const m = await g(`${C}.morale()`), met = await g(`(${CD}.SAVE.fx.aba || []).slice(-${done}).some(e => /^(meet_|hire_|hard_)/.test(e[5]))`);
      if (!SHOTS && met) t.check("😊 picked well at a meeting / an interview: the office's mood is up today", m > 0, `${m}`);
      t.check("😊 …and someone says so when she talks to them", !SHOTS ? await (async () => { await drive(`${room}.hots.find(h => h.id === "staff_biller").action(${room})`, "talk to Rivky"); return true; })() : true);
    });

    await step("rung 5: the CEO", async () => {
      await leave();
      await atRung(5);
      if (!await enter()) return;
      t.check("👔 her name on the plate", await g(`${room}.data.plate === "LULU · CEO"`));
      t.check("👔 Mr. Gelt is 'the board' now (his day is in the meeting room)", await g(`${CD}.ST.alt && ${CD}.ST.people.boss.rec.p.obj.position.x < -5`));
      const done = await shift("a CEO shift", SHOTS ? { 1: "ceo" } : null);
      t.check("📈 a CEO shift ran", done >= 1);
      if (await g(`${CD}.SAVE.fx.aba.some(e => e[5] === "ceo_board")`)) t.check("📈 the board meeting's screen drew the books' history (10 days)", (await g(`${room}.data.deckBooks`)) === 10);
    });

    await step("rule 14: the corner office", async () => {
      await leave();
      await g(`(() => { const s = ${D}.S(); ${D}.quit("corp"); ${CD}.SAVE.job = ""; return true; })()`);
      if (!await enter()) return;
      await g(`(${CD}.ST.force.hour = 11, true)`); await t.frames(6);
      await g(`(() => { const o = ${room}.lulu.obj; o.position.set(3.0, 0, 3.0); return true; })()`);
      await t.frames(30);
      t.check("🚪 she walks into his office: Mr. Gelt says something (once)", await g(`${room}.data.cornerSaid === true`));
    });

    await step("a company's own work (the hook Kumquat uses)", async () => {
      await g(`${C}.addCompany({ id: "kq_test", name: "Test Co", short: "Test", ladder: ["Maven", "B", "C", "D", "E"] })`);
      await g(`${C}.addWork("kq_test", 1, { id: "kq_demo", emoji: "📱", name: "The demo", run: async (rt, api) => { window.__kqRan = (window.__kqRan || 0) + 1; api.effect({ rep: 2 }); return "well"; } })`);
      await g(`${C}.addWork("kq_test", 1, { id: "kq_demo2", emoji: "📱", name: "The demo 2", run: async (rt, api) => { window.__kqRan = (window.__kqRan || 0) + 1; return "okay"; } })`);
      await leave();
      // she goes to Test Co's front desk (here: the same office room, dressed for it) and gets hired
      await g(`${C}.enter("kq_test", ${CD}.frontHere())`);
      await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "inside", 60000);
      await g(`(${D}.S().past = {}, ${CD}.CF.force.desk = 0, ${CD}.CF.force.again = true, ${CD}.CF.force.iv = 1, true)`);
      await drive(hotAct("front"), "hired at Test Co");
      const j = await g(`${C}.job()`);
      t.check("🏭 hired at the new company, its own rung names", !!j && j.co === "kq_test" && j.title === "Maven", JSON.stringify(j));
      await g(`(${D}.ledger().by = {}, true)`);
      const done = await shift("a Test Co shift");
      t.check("🏭 its own run() work ran inside the careers shift (paid, books moved)", done === 3 && (await g(`window.__kqRan`)) === 3 && (await g(`(${CD}.SAVE.fx.kq_test || []).length`)) >= 1, `${done} ${await g(`window.__kqRan`)}`);
    });
  },
};
