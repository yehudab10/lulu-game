// 💼 CAREERS OUT IN THE WORLD, part 11 (ci/careers-world): 🚗 THE GREY SEDAN (careers/sedan.js) —
//   • after she QUITS the Shpilkis family (or TALKED in court) a grey sedan turns up now and then, parked ACROSS the street
//     from her on foot in a town: the two nephews in the front seats, the Shmooze held up with two eye holes
//   • it does nothing: ✋ Knock on the window → one line (a talker gets a colder one), it pulls out and is gone
//   • never for a member / someone never in, never on Shabbos, at most twice a real day; nothing moves her coins or heat
// --shots: the sedan across the street, her on the near pavement.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersworld11",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, SD = `ctx.careers.debug.sedan`;
    const shots = async name => {
      if (!SHOTS) return;
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(16); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(${D}.SWITCH.mafia = true, true)`);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000); }
    const T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
    // her on the pavement by the precinct (a straight block), facing across the street
    await g(`(() => { const sp = ctx.civic.spot("precinct"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 2.5, 0.05, sp.z + sp.nz * 2.5); F.phase = "walk"; return true; })()`);
    await t.frames(20);
    const show = async () => { await g(`(${SD}.SD.force.now = true, ${SD}.SD.tick = 0, true)`); return t.until(`!!__lulu3d.ctx.careers.debug.sedan.SD.car`, "the grey sedan turns up", 15000); };

    await step("gates", async () => {
      t.check("never in the family: nobody's watching (why = null)", await g(`${SD}.why()`) === null && !await g(`${SD}.due()`));
      await g(`(${D}.hire("mafia"), true)`);
      t.check("a member: no sedan either", await g(`${SD}.why()`) === null);
      await g(`(${D}.quit("mafia"), true)`);
      t.check("she QUIT the family: why = quit, it may turn up", await g(`${SD}.why()`) === "quit" && await g(`${SD}.due()`));
      await g(`(${D}.K.force.shabbos = true, true)`);
      t.check("…never on Shabbos", !await g(`${SD}.due()`));
      await g(`(${D}.K.force.shabbos = false, true)`);
    });

    await step("across", async () => {
      const c0 = await g(`L3.wallet.coins`);
      if (!await show()) return;
      await t.frames(30);
      const r = await g(`(() => { const c = ${SD}.SD.car, p = ctx.foot.pos, rd = ctx.world.road, a = rd.nearest(p.x, p.z, ctx.car.s, {}), b = rd.nearest(c.x, c.z, ctx.car.s, {});
        return { mine: +a.d.toFixed(1), its: +b.d.toFixed(1), d: +Math.hypot(c.x - p.x, c.z - p.z).toFixed(1), crew: c.crew.length, paper: !!c.obj.getObjectByName("SedanPaper"), why: c.why }; })()`);
      t.check(`the grey sedan is parked ACROSS the street from her (her side ${r.mine}, its ${r.its}, ${r.d} m), two nephews + the paper up`, Math.sign(r.mine) !== Math.sign(r.its) && Math.abs(r.its) > 2.5 && r.d < 30 && r.crew === 2 && r.paper && r.why === "quit", JSON.stringify(r));
      // turned to look at it
      await g(`(() => { const c = ${SD}.SD.car, F = ctx.foot.debug.F; F.h = F.camYaw = Math.atan2(c.x - F.pos.x, c.z - F.pos.z); return true; })()`);
      await t.frames(30);
      await shots("careers-world-sedan");
      // ✋ at the window: a line, then it pulls out and is gone
      // (in the street by the driver's window — the side toward where she stood — facing the car: the camera behind her)
      await g(`(() => { const c = ${SD}.SD.car, F = ctx.foot.debug.F, dx = F.pos.x - c.x, dz = F.pos.z - c.z, n = Math.hypot(dx, dz) || 1; F.pos.set(c.x + dx / n * 2.4, 0.05, c.z + dz / n * 2.4); F.h = F.camYaw = Math.atan2(-dx, -dz); return true; })()`);
      await t.frames(10);
      t.check("✋ Knock on the window, at the car", await g(`!!${SD}.spot.pos() && /Knock on the window/.test(${SD}.spot.label())`));
      await g(`(${SD}.spot.act(), true)`);
      await t.frames(10);
      const said = await g(`${SD}.SD.car && ${SD}.SD.car.said`);
      t.check(`…one line from the nephews (${said})`, typeof said === "string" && said.length > 20 && await g(`${SD}.LINES.quit.includes(${JSON.stringify(said)})`));
      if (SHOTS) { await t.frames(10); await shots("careers-world-sedan-window"); }
      await t.until(`!__lulu3d.ctx.careers.debug.sedan.SD.car`, "it pulls out and is gone", 20000);
      t.check("…and drives off; her coins untouched, no heat", await g(`L3.wallet.coins`) === c0 && !await g(`!!(ctx.law && ctx.law.chasing)`));
    });

    await step("talked + the day's count", async () => {
      await g(`(${D}.S().n.famTalked = 1, true)`);
      t.check("she TALKED: why = talked", await g(`${SD}.why()`) === "talked");
      await g(`(${SD}.SD.lastAt = null, true)`);
      if (!await show()) return;
      t.check("a talker's sedan carries the colder lines", await g(`${SD}.SD.car.why`) === "talked");
      await g(`(${SD}.drop(), ${SD}.SD.lastAt = null, true)`);
      t.check(`twice today already: not a third time (${await g(`${D}.S().n.famSedanN`)})`, !await g(`${SD}.due()`) && await g(`${D}.S().n.famSedanN`) === 2);
      await g(`(${D}.K.clock += 86400000, true)`);
      t.check("…tomorrow it may again", await g(`${SD}.due()`));
    });
  },
};
