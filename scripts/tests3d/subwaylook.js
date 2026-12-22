// 📸 THE SUBWAY, photographed + looked at (ci/subway). SW_SHOTS=1 writes 3d/docs/qa/subway-<name>-<side|upright>.jpg (SW_UPRIGHT=1: a phone
// held upright; SW_ONLY=<regex> just those; SW_TIER=low|medium|high).
const path = require("path");
const SHOTS = !!process.env.SW_SHOTS, UP = !!process.env.SW_UPRIGHT, ONLY = process.env.SW_ONLY ? new RegExp(process.env.SW_ONLY) : null, OUT = process.env.SW_DIR || path.join(__dirname, "..", "..", "3d", "docs", "qa");
const trip = require("../lib/subway.js");
module.exports = {
  name: "subwaylook", viewport: UP ? { width: 390, height: 844 } : { width: 960, height: 540 }, deviceScaleFactor: +process.env.SW_DSF || (SHOTS ? 2 : 1),
  query: "&enable=town,useit,foot,homes,atmos,cars,interiors,pins,world,qtrain,manhattan,timessq,adspend,subway",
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
    for (const when of ["day", "night"]) {
      const list = ["hall", "line", "fans", "back", "plat", "train"].map(k => `${k}-${when}`).filter(n => !ONLY || ONLY.test(n)); if (!list.length) continue;
      const D = `__lulu3d.ctx.subway.debug`, st = when === "day" ? "KINGS HWY" : "AVENUE J", at = (x, z, h) => g(`(() => { const o = ctx.subway.debug.station.HERE.rt.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${h}; ctx.cam.free.yaw = ${h}; return true; })()`);
      await q.time(when === "day" ? "noon" : "night"); await g(`(ctx.subway.debug.station.DBG.cop = "${when === "day" ? "post" : "pillar"}", true)`); await q.gap(st); await q.station(st); await t.frames(6); await q.use();
      if (!await t.until(`${D}.station.HERE.rt && ${D}.station.HERE.rt.ready && __lulu3d.state === "interior"`, "in the hall", 60000)) return t.check("hall", false, await q.err());
      await t.frames(50); await snap(`hall-${when}`); await at(-0.6, 1.6, Math.PI); await t.frames(30); await snap(`line-${when}`); await at(1.6, 1.5, 2.6); await t.frames(40); await snap(`fans-${when}`); await at(0.6, -3, 0.2); await t.frames(30); await snap(`back-${when}`);
      await g(`(ctx.subway.debug.station.HERE.rt.data.in = true, ctx.subway.debug.station.up(ctx.subway.debug.station.HERE.rt, ${when === "day" ? 1 : 0}), true)`);
      if (!await t.until(`${D}.UP.rt && ${D}.UP.rt.ready`, "up on the platform", 40000)) return t.check("platform", false, await q.err());
      await t.frames(30); await snap(`plat-${when}`); await q.train(st, when === "day" ? 1 : -1); await t.frames(16); await snap(`train-${when}`);
      await g(`(ctx.subway.debug.UP.rt.askLeave(), true)`); await t.until(`${D}.station.HERE.rt && ${D}.station.HERE.rt.ready`, "down again", 30000); await g(`(ctx.subway.debug.station.HERE.rt.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000);
    }
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
