// 🏢 THE CORPORATE WORLD, more connections (features/corporate — ci/corporate; the coordinator's list, 2026-12-20):
//   • the office is a SHARED room (together/rooms.js › SHARED.corpOffice: one copy per company)
//   • two players' work meets on the case board through the room's existing cast field: her rows are board codes
//     (cbt = her families, cbm = her Tuesday), a friend's castOf records them (draws nothing) and his board shows her name
//   • the glass rooms' panes + frames are off while she talks at the table (the talk camera looked through a frame)
//   • player shops are the companies' CLIENTS (read only): the rent roll lists them, a shopkeeper's call names her shop
//   • the Shpilkis family as a "partner": Benny's herring-tin offer (another line when she's in the family) — a crooked
//     pick on the one risk ledger (RACKETEERING (CARTOON) when found)
//   • ci/secrets' trail can END in an office: ctx.corp.addFind → a ✋ there while its `when` says so (at night), `seen` by
//     the cleaner; officeDoor(co) for the trail's notes
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,atmos,corporate,storefronts,pins,react";
module.exports = {
  name: "corporate5",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.corp`, CD = `ctx.corp.debug`, D = `ctx.careers.debug`;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, ${CD}.CF.force.shut = false, ${CD}.ST.force.hour = 11, true)`);
    const st = () => g(`ctx.state`);
    if (await st() !== "footRun") { if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); } await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    for (let i = 0; i < 6 && !((await g(`!!${CD}.CF.claimed`)) && (await g(`!!${CD}.CF.claimed2`))); i++) { await g(`(${CD}.claimTick(), ${CD}.claimTower(), true)`); await t.frames(20); }
    const room = `window.__interiors.room`;
    const hotAct = id => `${room}.hots.find(h => h.id === ${JSON.stringify(id)}).action(${room})`;
    const drive = async (expr, label, max = 400) => {
      await g(`(window.__cdone = 0, Promise.resolve(${expr}).then(() => { window.__cdone = 1; }, e => { window.__cdone = 2; window.__cerr = String(e && e.stack || e); }), true)`);
      for (let i = 0; i < max && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      const d = await g(`window.__cdone`);
      t.check(`${label}: finished`, d === 1, d === 2 ? await g(`window.__cerr`) : "still running");
    };
    const leave = async () => {
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); }
      await g(`(${room}.leave(), true)`);
      for (let i = 0; i < 120 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(5); }
      await t.until(`__lulu3d.state === "footRun"`, "back out", 60000);
    };
    // a trail's find (as ci/secrets would register it) — at night, in Shtark Holdings' corner office
    await g(`(window.__found = null, ${C}.addFind({ id: "test_ledger", co: "shtark", spot: "file", label: "✋ The drawer under the desk", when: x => x.night, run: async (rt, x) => { window.__found = x; } }), true)`);

    await step("the shared board (two players, one office)", async () => {
      await g(`${C}.enter("aba", ${CD}.frontHere())`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "corpOffice"`, "inside Gold Star", 60000)) return;
      t.check("👥 the office is a shared room (one copy per company)", await g(`(() => { return typeof ${room}.def.shareCast === "function" && typeof ${room}.def.castOf === "function"; })()`));
      await g(`(${D}.hire("bt"), true)`);
      const rows = await g(`${room}.def.shareCast(${room})`);
      t.check("📡 a technician sends her families as a board code (no person, nothing drawn)", rows.length === 1 && /^cbt:\d+:/.test(rows[0][0]) && rows[0][0].length <= 24, JSON.stringify(rows));
      // a friend's rows arrive: castOf records them and draws nothing
      const drawn = await g(`${room}.def.castOf("cbt:3:Rivka")`);
      await g(`${room}.def.castOf("cbm:fit")`);
      t.check("📡 a friend's codes are recorded, nothing is drawn", drawn === null && (await g(`${CD}.share.friendFacts().length`)) === 2);
      const b = await g(`${CD}.share.mergeBoard({ rows: [0, 1, 2, 3, 4].map(i => ({ fam: "F" + i, slots: ["", "", "", "", ""], hers: false })), mark: "" })`);
      t.check("🧩 her name on HIS board: the friend's families carry her name, her Tuesday is his", b.rows[0].slots.includes("RIVKA") && b.rows[1].slots.includes("RIVKA") && !b.rows[2].slots.includes("RIVKA") && b.rows[0].slots[1] === "CHANI" && b.mark === "fit", JSON.stringify(b.rows.map(r => r.slots)));
      await t.frames(80);
      t.check("🧩 …and the wall board itself redraws with it", await g(`JSON.stringify(${room}.data.board.rows).includes("RIVKA")`));
      await t.frames(300);
      t.check("⏱️ the friend leaves (no rows for 4 s): gone", (await g(`${CD}.share.friendFacts().length`)) === 0);
    });

    await step("the glass at a table talk", async () => {
      await g(`(() => { const s = ${D}.S(); s.past = {}; if (!s.roles.corp) ${D}.hire("corp"); s.roles.corp.rank = 3; ${CD}.SAVE.job = "aba"; ${D}.ledger().by = {}; ${CD}.CALLS.aba_keep = ${CD}.CALLS.aba; ${CD}.CALLS.aba = ${CD}.CALLS.aba_keep.filter(c => c.id === "meet_staff"); return true; })()`);
      await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.my = 0, ${CD}.WK.force.pick = null, ${CD}.WK.force.fast = true, true)`);
      await g(`(window.__cdone = 0, Promise.resolve(${hotAct("front")}).then(() => { window.__cdone = 1; }), true)`);
      let hid = false;
      for (let i = 0; i < 200 && !hid; i++) { await t.frames(3); hid = await g(`${CD}.WK.beat === "meeting" && ctx.dialogOpen && ${room}.data.glass.every(m => !m.visible)`); }
      t.check("🪟 at the meeting table: the glass rooms' panes + frames are off", hid);
      for (let i = 0; i < 300 && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      t.check("🪟 …and back after", await g(`${room}.data.glass.length > 10 && ${room}.data.glass.every(m => m.visible)`));
      await g(`(${CD}.CALLS.aba = ${CD}.CALLS.aba_keep, ${CD}.WK.force.fast = false, true)`);
      await leave();
    });

    await step("player shops as clients + the family's offer", async () => {
      await g(`(window.__mine0 = ctx.playershops && ctx.playershops.mine, ctx.playershops && (ctx.playershops.mine = () => [{ id: "shop:x", town: "midwood", kind: "bakery", name: "Lulu's Babka Bar" }]), true)`);
      await g(`(${CD}.CF.force.floor = 1, ${CD}.pickFloor(${CD}.towerHere()), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.data.co === "shtark"`, "up to Shtark", 60000)) return;
      t.check("🏪 the rent roll lists her shop as a tenant (read only)", await g(`${room}.data.board.rows.some(r => r.fam === "Lulu's Babka Bar" && r.hers)`), JSON.stringify(await g(`${room}.data.board.rows.map(r => r.fam)`)));
      t.check("📞 a shopkeeper's call names her shop", /Babka Bar — yes, YOUR shop/.test(await g(`${CD}.CALLS.shtark.find(c => c.id === "sh_tenant_shop").ask()`)));
      const plain = await g(`${CD}.CALLS.shtark.find(c => c.id === "sh_partner").ask()`);
      await g(`(${D}.K.force.uwJobs = 99, true)`);
      const fam = await g(`(() => { const F = ctx.careers.family && ctx.careers.family.partner; if (ctx.careers.family) ctx.careers.family.partner = () => ({ member: true, talked: false }); else ctx.careers.family = { partner: () => ({ member: true, talked: false }) }; const a = ${CD}.CALLS.shtark.find(c => c.id === "sh_partner").ask(); ctx.careers.family.partner = () => ({ member: true, talked: true }); window.__talked = ${CD}.CALLS.shtark.find(c => c.id === "sh_partner").ask(); if (F) ctx.careers.family.partner = F; return a; })()`);
      t.check("🐟 the family's offer: another line when she's in the family", /^Cousin!/.test(fam) && !/^Cousin!/.test(plain));
      t.check("🐟 …and none of that if she talked in court", /Lunch is over/.test(await g(`window.__talked`)));
      t.check("🐟 …a crooked pick on the risk ledger (paper; RACKETEERING when found)", await g(`${CD}.CALLS.shtark.find(c => c.id === "sh_partner").opts.some(o => o.crook === "launder")`));
      await g(`(ctx.playershops && (ctx.playershops.mine = window.__mine0), true)`);
    });

    await step("a trail ends in an office (ci/secrets' hook)", async () => {
      t.check("🔦 by day the drawer isn't there to find", !(await g(`${room}.hots.find(h => h.id === "find_test_ledger").enabled()`)));
      await g(`(${CD}.ST.force.hour = 22, true)`); await t.frames(6);
      t.check("🔦 at night it is", await g(`${room}.hots.find(h => h.id === "find_test_ledger").enabled()`));
      await drive(hotAct("find_test_ledger"), "look in the drawer");
      const x = await g(`window.__found`);
      t.check("🔦 the trail's run() gets { co, night, seen }", !!x && x.co === "shtark" && x.night === true && typeof x.seen === "boolean", JSON.stringify(x));
      t.check("🚪 officeDoor(co) gives the trail the building's street door", !!(await g(`${C}.officeDoor("shtark")`)) && !!(await g(`${C}.officeDoor("aba")`)));
      await g(`(${CD}.ST.force.hour = 11, true)`);
      await leave();
    });
  },
};
