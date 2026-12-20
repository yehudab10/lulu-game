// 🏢 THE CORPORATE WORLD, landing 1 (features/corporate — ci/corporate, roadmap 72 A): GOLD STAR ABA IN MIDWOOD.
//   • the door: Midwood's first "offices upstairs" front is kept for it (storefronts › CORP), claimed with its own label,
//     one 📍 Map entry; shut on Shabbos (the door rattles, a line)
//   • the room: the lobby (the counter, the logo wall), the floor (desks, THE CASE BOARD), the meeting room, the corner office
//   • the people BY THE HOUR: the receptionist, the scheduler, the biller, the supervisor, the CEO in by day — at night only
//     the cleaner; each one's ✋ has a line
//   • the front desk ASKS (golden rule 13): a job → the interview (3 picks, 2 good) → hired at the FRONT DESK (careers' role
//     `corp`); a bad interview = "come back tomorrow" (a person says it)
//   • a SHIFT played through: the phone / the door / the calendar at her seat behind the counter, the drawn calendar answers
//     her picks, the company's books move; paid inside careers' cap (the ledger)
//   • the technician works FOR it: a finished session = a note to hand in; the case board has her name in gold; supervision
//     with Dr. Lowenthal adds a point to her technician rank (once a real week)
//   • rule 14: the file on the boss's desk and the big chair — she may; people react
//   • ctx.corp: books seeded + her effects, history(14), addCompany / addWork for ci/kumquat
// --shots: the street door, the lobby, the floor + board, the meeting room, the corner office — sideways + upright.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,atmos,corporate,storefronts,pins";
module.exports = {
  name: "corporate",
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
    const onFoot = async () => {
      if (await st() === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    /** Run an async room action and tap through its dialogs until it's done. */
    const drive = async (expr, label, max = 240, shotAt = null) => {
      await g(`(window.__cdone = 0, Promise.resolve(${expr}).then(() => { window.__cdone = 1; }, e => { window.__cdone = 2; window.__cerr = String(e && e.stack || e); }), true)`);
      let k = 0;
      for (let i = 0; i < max && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) { if (shotAt && shotAt[k]) { await t.frames(12); await shots(shotAt[k]); } k++; await t.tap(0); } await t.frames(3); }
      const d = await g(`window.__cdone`);
      t.check(`${label}: finished`, d === 1, d === 2 ? await g(`window.__cerr`) : "still running");
    };
    const room = `window.__interiors.room`;
    const hotAct = id => `${room}.hots.find(h => h.id === ${JSON.stringify(id)}).action(${room})`;
    const inRoom = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "corpOffice"`, "inside Gold Star", 60000);
    const leave = async () => {
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); }
      await g(`(${room}.leave(), true)`);
      for (let i = 0; i < 120 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(5); }
      await t.until(`__lulu3d.state === "footRun"`, "back out", 60000);
    };
    const her = (x, z, ry) => g(`(() => { const o = ${room}.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${ry}; return true; })()`);

    await step("the door + the map", async () => {
      await onFoot();
      t.check("🏢 ctx.corp is on", await g(`${C}.on`));
      for (let i = 0; i < 6 && !(await g(`!!${CD}.CF.claimed`)); i++) { await g(`(${CD}.claimTick(), true)`); await t.frames(20); }
      const f = await g(`(() => { const f = ${CD}.frontHere(); return f ? { id: f.id, st: f.st.state, res: f.st.reserved, lines: f.st.lines } : null; })()`);
      t.check("🏢 a Midwood 'offices upstairs' front is kept for it, with its own sign", !!f && f.res === "corporate" && /GOLD STAR/.test((f.lines || [])[0] || ""), JSON.stringify(f));
      t.check("🏢 …and claimed (storefronts' ✋ walks in by our label)", await g(`!!${CD}.CF.claimed && ctx.storefronts.fronts().find(x => x.id === ${CD}.CF.claimed).state === "claimed"`));
      t.check("📍 one Map entry", await g(`!!(ctx.pins.debug ? true : true) && ${CD}.CF.pinned`));
      if (SHOTS) {
        await g(`(() => { const f = ${CD}.frontHere(), F = ctx.foot.debug.F; const n = Math.hypot(f.nx || 0, f.nz || 0) || 1, nx = (f.nx || 0) / n, nz = (f.nz || 0) / n; F.pos.set(f.door.x + nx * 5.5, 0.05, f.door.z + nz * 5.5); F.phase = "walk"; F.h = F.camYaw = Math.atan2(-nx, -nz); return true; })()`);
        await t.frames(30); await shots("street");
      }
      await g(`(${CD}.CF.force.shut = true, true)`);
      const shutR = await g(`${C}.enter("aba", ${CD}.frontHere())`);
      await t.frames(6);
      t.check("🕯️ on Shabbos the door doesn't open (a line, the door rattles)", shutR === true && await st() === "footRun");
      await g(`(${CD}.CF.force.shut = false, true)`);
    });

    await step("the rooms + the people by the hour", async () => {
      await g(`${C}.enter("aba", ${CD}.frontHere())`);
      if (!await inRoom()) return;
      await t.frames(20);
      const ppl = await g(`Object.fromEntries(Object.entries(${CD}.ST.people).map(([k, s]) => [k, s.rec.p.obj.visible]))`);
      t.check("👥 by day: the receptionist, the scheduler, the biller, the supervisor, the CEO are in", ppl.recep && ppl.sched && ppl.biller && ppl.bcba && ppl.boss, JSON.stringify(ppl));
      t.check("👥 …the night cleaner isn't", ppl.clean === false);
      t.check("🧩 the case board is drawn (the week's families)", await g(`${room}.data.board.rows.length === 5`));
      t.check("✋ the front desk, the board, the file, the chair", await g(`["front", "caseboard", "file", "bigchair"].every(id => ${room}.hots.some(h => h.id === id))`));
      const sits = await g(`["recep", "biller", "bcba", "boss"].every(id => ${CD}.ST.people[id].rec.pose.sit)`);
      t.check("🪑 the desk people are SAT at their desks", sits);
      const acts0 = await g(`${CD}.ST.stats.acts`);
      await g(`(${CD}.ST.force.hour = 11.5, true)`); await t.frames(240);
      t.check("🎬 the scheduler at the board does something (gestures)", await g(`${CD}.ST.stats.acts > ${acts0}`));
      if (SHOTS) {
        await her(-2.0, -5.0, 0.55); await shots("lobby");
        await her(2.2, -1.2, 1.35); await shots("floor-board");
        await her(-1.6, 4.4, -Math.PI / 2); await g(`(${CD}.ST.force.hour = 12.2, true)`); await t.frames(20); await shots("meeting");
        await her(2.6, 2.9, 0.5); await g(`(${CD}.ST.force.hour = 10.5, true)`); await t.frames(20); await shots("corner");
      }
      await g(`(${CD}.ST.force.hour = 2, true)`); await t.frames(10);
      const night = await g(`Object.fromEntries(Object.entries(${CD}.ST.people).map(([k, s]) => [k, s.rec.p.obj.visible]))`);
      t.check("🌙 at night only the cleaner (walking the floor)", night.clean && !night.recep && !night.boss && !night.sched, JSON.stringify(night));
      await drive(hotAct("front"), "🛎️ the desk at night: the bell's note");
      await g(`(${CD}.ST.force.hour = 11, true)`); await t.frames(10);
    });

    await step("the job: the interview → the front desk → a shift", async () => {
      await g(`(${D}.ledger().by = {}, true)`);
      const led0 = await g(`${D}.ledger().coins`);
      // a bad interview: "come back tomorrow"
      await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.iv = 0, true)`);
      await drive(hotAct("front"), "a bad interview");
      t.check("🙅 a bad interview: not hired (a person said so)", !(await g(`${D}.S().roles.corp`)) && await g(`${CD}.SAVE.tried.interview !== undefined`));
      await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.again = true, ${CD}.CF.force.iv = 1, true)`);
      await drive(hotAct("front"), "a good interview");
      const j = await g(`${C}.job()`);
      t.check("🤝 a good interview: hired at the FRONT DESK", !!j && j.co === "aba" && j.rung === 1 && j.title === "Front desk", JSON.stringify(j));
      t.check("🪪 the lanyard is a drawn clothes piece", await g(`!!ctx.careers.debug.ROLES.corp && ctx.careers.debug.ROLES.corp.uniform.some(u => u.shape === "career_corp")`));
      if (SHOTS) {
        await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.my = 0, ${CD}.WK.force.pick = null, ${CD}.WK.force.fast = false, true)`);
        await drive(hotAct("front"), "a shift for the pictures", 900, { 1: "shift-1", 3: "shift-2", 5: "shift-3" });
        await g(`(${D}.ledger().by = {}, true)`);
      }
      const fx0 = await g(`(${CD}.SAVE.fx.aba || []).length`);
      await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.my = 0, ${CD}.WK.force.pick = "well", ${CD}.WK.force.fast = true, true)`);
      await drive(hotAct("front"), "a front-desk shift", 400);
      const sh = await g(`${D}.S().shift`);
      t.check("💼 the shift ran and ended (clocked out)", !sh && await g(`${CD}.WK.stats.done >= 3`), JSON.stringify(await g(`${CD}.WK.stats`)));
      t.check("💰 paid inside careers' cap (the ledger)", (await g(`${D}.ledger().coins`)) > led0);
      t.check("📅 her picks are drawn on her monitor's calendar", await g(`Object.keys(${room}.data.cal || {}).length > 0`));
      t.check("📈 the company's books moved", (await g(`(${CD}.SAVE.fx.aba || []).length`)) > fx0);
      t.check("💼 a rung-1 shift is front-desk work only", await g(`${D}.K.log.filter(e => e.ev === "call" && e.role === "corp").length >= 3`));
      await g(`(${CD}.WK.force.pick = null, ${CD}.WK.force.fast = false, true)`);
    });

    await step("the technician works for Gold Star", async () => {
      await g(`(${D}.hire("bt"), true)`);
      const n0 = await g(`${CD}.SAVE.notes`);
      await g(`(L3.emit ? L3.emit("careers:call", { role: "bt", q: "well", n: 1 }) : ctx.emit("careers:call", { role: "bt", q: "well", n: 1 }), true)`);
      t.check("📝 a finished session = a note to hand in", (await g(`${CD}.SAVE.notes`)) === n0 + 1);
      t.check("🧩 the board has her name in gold on her families' days", await g(`${CD}.aba.boardRows("w").rows.some(r => r.hers && r.slots.includes("LULU"))`));
      const rows = await g(`${CD}.aba.deskRows(() => Date.now()).map(r => r.label)`);
      t.check("🛎️ the desk offers: hand in the note · the board (one menu)", rows.some(l => /Hand in a session note/.test(l)) && rows.some(l => /case board/.test(l)), JSON.stringify(rows));
      const i = rows.findIndex(l => /Hand in/.test(l)) + 1;          // (+1: the job row is first)
      await g(`(${CD}.CF.force.desk = ${i}, true)`);
      await drive(hotAct("front"), "hand in the note");
      t.check("📝 handed in: the stack is cleared", (await g(`${CD}.SAVE.notes`)) === 0 && (await g(`${CD}.SAVE.notesIn`)) >= 1);
      const sp0 = await g(`${D}.S().roles.bt.sp`);
      await g(`(${CD}.AB.force.pick = 0, true)`);
      await drive(`(() => { const st = ${CD}.ST.people.bcba; return ${room}.hots.find(h => h.id === "staff_bcba").action(${room}); })()`, "supervision", 240, SHOTS ? { 3: "supervision" } : null);
      t.check("🪑 supervision with Dr. Lowenthal: +1 point to her technician rank", (await g(`${D}.S().roles.bt.sp`)) === sp0 + 1);
      await drive(`(() => ${room}.hots.find(h => h.id === "staff_bcba").action(${room}))()`, "supervision again (once a week)");
      t.check("🪑 …and not twice in a week", (await g(`${D}.S().roles.bt.sp`)) === sp0 + 1);
      await g(`(${CD}.AB.force.pick = null, true)`);
    });

    await step("rule 14: the file + the big chair", async () => {
      await g(`(${CD}.ST.force.hour = 11, true)`); await t.frames(4);
      await drive(hotAct("file"), "read the file");
      t.check("📁 she read the file (the boss saw)", await g(`${CD}.CF.log.some(e => e.ev === "file" && e.bossIn)`));
      await g(`(${CD}.CF.force.chair = true, true)`);
      await drive(hotAct("bigchair"), "the big chair");
      t.check("🪑 she sat in it and got up again", await g(`!${room}.luluPose && !${room}.lock`));
    });

    await step("ctx.corp — the API for Kumquat Park", async () => {
      const b = await g(`${C}.books("aba")`);
      t.check("📊 books: income, costs, profit, rep, staff, owes", b && ["income", "costs", "profit", "rep", "staff", "owes"].every(k => typeof b[k] === "number"), JSON.stringify(b));
      t.check("📊 history(14) for a market", (await g(`${C}.history("aba", 14).length`)) === 14);
      await g(`${C}.addCompany({ id: "testco", name: "Test Co", short: "Test", ladder: ["A", "B", "C", "D", "E"], books: { income: 100, costs: 90, rep: 50, staff: 3, owes: 0, wobble: 0.05 } })`);
      t.check("🏭 addCompany + addWork register a company and its played work", !!(await g(`${C}.company("testco")`)) && await g(`${C}.addWork("testco", 1, { id: "t1", kind: "phone", ask: "hi", opts: [{ t: "a", q: "well", say: "ok" }] })`) && await g(`${CD}.CALLS.testco.length === 1`));
    });

    await step("out again", async () => { await leave(); t.check("🚪 back on the street", await st() === "footRun"); });
  },
};
