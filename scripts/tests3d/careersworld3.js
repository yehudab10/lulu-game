// 💼 CAREERS OUT IN THE WORLD, part 3 (ci/careers-world): THE SHMOOZE ON THE STREET —
//   • a sandwich board stands out front of the Midwood Shmooze's newsroom (on the walk, beside the door, its faces along
//     the street): the paper's own headline of the day (seeded by the world's date: the same for everyone)
//   • she files a story → the board shows HER story, "by Lulu"; from Columnist the red COLUMN badge
//   • a week later the paper's own headline is back; it's dropped behind her and in another town; it pays nothing
// --shots: the board with the paper's headline and with her column.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react";
module.exports = {
  name: "careersworld3",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const D = `ctx.careers.debug`, NB = `ctx.careers.debug.newsboard`;
    const shots = async name => {
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.shot(`${name}-${w}x${h}`); }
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
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await g(`(${D}.K.quiet = true, true)`);
    if (await g(`ctx.state`) !== "footRun") { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); }
    const led0 = await g(`${D}.ledger().coins`);
    const look = async () => {
      // (the town's camera on foot looks out across the street: she stands between the shop and the board)
      await g(`(() => { const s = ${NB}.spot(), F = ctx.foot.debug.F; F.pos.set(s.x - s.nx * 2.4 - s.ux * 0.6, 0.05, s.z - s.nz * 2.4 - s.uz * 0.6); F.phase = "walk"; F.h = Math.atan2(s.nx, s.nz); F.camYaw = F.h; F.lulu.obj.rotation.y = F.h; return true; })()`);
      await t.frames(30);
    };

    await step("the paper's own headline", async () => {
      if (!await t.until(`!!__lulu3d.ctx.careers.debug.newsboard.spot()`, "the newsroom's front is claimed", 20000)) return;
      const sp = await g(`${NB}.spot()`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${sp.x} + 20, 0.05, ${sp.z}); F.phase = "walk"; return true; })()`);
      const built = await t.until(`!!__lulu3d.ctx.careers.debug.newsboard.NB.obj`, "the board is out", 10000);
      t.check("📰 the Shmooze's board stands out front of the newsroom", built);
      const pg = await g(`${NB}.page()`);
      t.check("📰 …with the paper's headline of the day", (await g(`${NB}.STOCK`)).includes(pg.head) && /Kvetchman/.test(pg.by), JSON.stringify(pg));
      const lane = await g(`(() => { const n = ctx.world.road.nearest(${sp.x}, ${sp.z}, ctx.car.s, {}); return { d: Math.abs(n.d), park: (n.street && n.street.parkLane && n.street.park) || 4.7 }; })()`);
      t.check("📰 …on the walk, not in the street", lane.d > lane.park + 1.0, JSON.stringify(lane));
      await look();
      await shots("board-paper");
    });

    await step("her column", async () => {
      await g(`(() => { ${D}.hire("reporter"); ${D}.S().roles.reporter.rank = 3; ${D}.reporter.file("Bubbe's kugel wins Midwood's heart"); return true; })()`);
      await t.frames(30);
      const pg = await g(`${NB}.page()`);
      t.check("🗞️ she filed a story: the board shows it, by Lulu", /BUBBE'S KUGEL/.test(pg.head) && pg.by === "by Lulu", JSON.stringify(pg));
      t.check("🗞️ …a Columnist's: the COLUMN badge", pg.column === true);
      t.check("🗞️ …and the board was drawn again", await g(`${NB}.NB.key.includes("KUGEL")`));
      await look();
      await shots("board-column");
      await g(`(${D}.K.clock = Date.now() + 8 * 864e5, true)`);
      await t.frames(30);
      t.check("🗓️ a week later the paper's own headline is back", /Kvetchman/.test((await g(`${NB}.page()`)).by));
      await g(`(${D}.K.clock = null, true)`);
    });

    await step("dropped behind her", async () => {
      await g(`(() => { const s = ${NB}.spot(), F = ctx.foot.debug.F; F.pos.set(s.x + 200, 0.05, s.z); return true; })()`);
      await t.frames(40);
      t.check("🚶 far down the street the board is dropped", await g(`!${NB}.NB.obj`));
      t.check("💰 it paid nothing", (await g(`${D}.ledger().coins`)) === led0);
    });
  },
};
