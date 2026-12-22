// 📸 THE SUBWAY, photographed + looked at (ci/subway). SW_SHOTS=1 writes 3d/docs/qa/subway-<name>-<side|upright>.jpg (SW_UPRIGHT=1: a phone
// held upright; SW_ONLY=<regex> just those; SW_TIER=low|medium|high).
const path = require("path");
const SHOTS = !!process.env.SW_SHOTS, UP = !!process.env.SW_UPRIGHT, ONLY = process.env.SW_ONLY ? new RegExp(process.env.SW_ONLY) : null, OUT = process.env.SW_DIR || path.join(__dirname, "..", "..", "3d", "docs", "qa");
const trip = require("../lib/subway.js");
module.exports = {
  name: "subwaylook", viewport: UP ? { width: 390, height: 844 } : { width: 960, height: 540 }, deviceScaleFactor: +process.env.SW_DSF || (SHOTS ? 2 : 1),
  query: "&enable=town,useit,foot,homes,atmos,cars,interiors,pins,world,qtrain,manhattan,subway",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.SW_TIER || "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t);
    const snap = async (name, n = 6) => { if (ONLY && !ONLY.test(name)) return; await t.frames(n); if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 84, path: path.join(OUT, `subway-${name}-${UP ? "upright" : "side"}.jpg`) }); };
    if (!await q.midwood()) return;
    for (const when of ["noon", "night"]) {
      if (ONLY && !["ride", "stand", "out", "stop"].some(k => ONLY.test(`${k}-${when}`))) continue;
      const [st, dir] = when === "noon" ? ["KINGS HWY", 1] : ["AVENUE J", -1];
      await q.time(when); await q.station(st);
      if (!t.check("a Q to get on", await q.train(st, dir) >= 0)) return;
      const used = await q.use(); if (!await q.car()) return t.check("car", false, JSON.stringify([await q.err(), await q.ride(), await g(`({ st: ctx.state, r: ctx.interiors.subwayCar.ready(), ph: ctx.foot.phase, on: ctx.subway.on, last: ctx.subway.debug.RIDING.last, used: "${used}", own: String(ctx.useit.debug.station.TRAIN.act).slice(0, 60), rs: !!ctx.useit.debug.station.ST.riding })`)]));
      await t.frames(30); await snap(`stop-${when}`, 10);
      await q.at(0.32); await snap(`ride-${when}`, 6);
      await g(`(ctx.subway.look(true), true)`); await snap(`out-${when}`, 6); await g(`(ctx.subway.look(false), true)`);
      await g(`(ctx.subway.debug.stand(ctx.subway.debug.RIDING.rt), true)`); await snap(`stand-${when}`, 12);
      await q.at(0.97); if (!await q.street()) return t.check("off", false, await q.err());
      await t.frames(10);
    }
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
