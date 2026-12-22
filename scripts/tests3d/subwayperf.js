// ⏱️ A frame in the car against the walk outside (ci/subway; the plan's bar: no slower, LOW and MEDIUM). In the suite it only checks that
// the windows draw less than the street does; SUBWAY_PERF=1 measures 4 alternated pairs and prints them (scripts/subway-perf.js).
const trip = require("../lib/subway.js"), { frames } = require("../subway-perf.js"), FULL = !!process.env.SUBWAY_PERF;
module.exports = {
  fast: !FULL,
  name: "subwayperf", viewport: { width: 844, height: 390 }, query: "&enable=town,useit,foot,homes,atmos,cars,law,qtrain,interiors,pins,world,life,subway",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.SW_TIER || "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), rows = { street: [], sit: [], stand: [], out: [] }, calls = {};
    if (!await q.midwood()) return;
    for (let i = 0; i < (FULL ? 4 : 1); i++) {
      const [st, dir] = [["KINGS HWY", 1], ["AVENUE J", -1]][i % 2];
      await q.station(st); await t.frames(12);
      if (FULL) rows.street.push(await t.L(frames(14)));
      calls.street = await t.L(`(window.__lulu3d.realFrame(), window.__lulu3d.ctx.renderer.info.render.triangles)`); await t.L(`window.__lulu3d.afterShot()`);
      for (let k = 0; k < 4 && !await g(`ctx.subway.riding`); k++) { await q.train(st, dir); await q.use(); await t.frames(2); }
      if (!await q.car()) return t.check("car", false, await q.err());
      await q.at(0.35); await t.frames(8);
      if (FULL) rows.sit.push(await t.L(frames(14)));
      await t.L(`(window.__lulu3d.realFrame(), window.__lulu3d.afterShot(), true)`); const r = await q.ride(); calls.sit = r.tris; calls.sitCalls = r.calls;
      if (FULL) { await g(`(ctx.subway.debug.stand(ctx.subway.debug.RIDING.rt), true)`); await t.frames(12); rows.stand.push(await t.L(frames(14))); await g(`(ctx.subway.look(true), true)`); await t.frames(3); rows.out.push(await t.L(frames(14))); await g(`(ctx.subway.look(false), true)`); }
      await q.at(0.97); if (!await q.street()) return t.check("off", false, await q.err());
      await t.frames(6);
    }
    if (FULL) console.log("   ms a frame, " + (process.env.SW_TIER || "low") + ": " + JSON.stringify(rows));
    t.check("the windows' town is no more than the street's", calls.sit < calls.street * 1.6, JSON.stringify(calls));
  },
};
