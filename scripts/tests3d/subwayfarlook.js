// 📸 THE STATIONS PAST MIDWOOD, photographed + looked at (ci/subway): Broadway, Times Square-ish, Coney Island — the hall, the line, the
// platform, the train in it. SW_SHOTS=1 writes 3d/docs/qa/subway-<name>-<side|upright>.jpg (SW_UPRIGHT=1, SW_ONLY=<regex>, SW_TIER, SW_DIR).
const path = require("path");
const SHOTS = !!process.env.SW_SHOTS, UP = !!process.env.SW_UPRIGHT, ONLY = process.env.SW_ONLY ? new RegExp(process.env.SW_ONLY) : null, OUT = process.env.SW_DIR || path.join(__dirname, "..", "..", "3d", "docs", "qa");
const trip = require("../lib/subway.js");
module.exports = {
  name: "subwayfarlook", viewport: UP ? { width: 390, height: 844 } : { width: 960, height: 540 }, deviceScaleFactor: +process.env.SW_DSF || (SHOTS ? 2 : 1),
  query: "&enable=town,useit,foot,homes,atmos,cars,interiors,pins,world,qtrain,manhattan,timessq,adspend,stocks,coney,subway",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.SW_TIER || "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), D = `__lulu3d.ctx.subway.debug`;
    const snap = async (name, n = 6) => { if (ONLY && !ONLY.test(name)) return; await t.frames(n); if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 84, path: path.join(OUT, `subway-${name}-${UP ? "upright" : "side"}.jpg`) }); };
    if (!await q.midwood()) return;
    for (const [id, line, short] of [["manhattan", "qtrain", "gelt"], ["timessq", "qtrain", "lights"], ["coney", "coney", "shore"]]) {
      const want = ["hall", "line", "street", "plat", "train", "far"].map(k => `${k}-${short}`).filter(n => !ONLY || ONLY.test(n)); if (!want.length) continue;
      if (!await q.far(id, line)) return;
      await q.time(short === "shore" ? "noon" : "night"); await g(`(ctx.subway.debug.station.DBG.cop = "post", true)`);
      await g(`(ctx.subway.far.enter("${id}"), true)`); if (!await q.hall()) return t.check("hall " + id, false, await q.err());
      const at = (x, z, h) => g(`(() => { const o = ctx.subway.debug.station.HERE.rt.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${h}; ctx.cam.free.yaw = ${h}; return true; })()`);
      await t.frames(50); await snap(`hall-${short}`); await at(1.0, 1.5, 2.75); await t.frames(40); await snap(`line-${short}`); await at(0.6, -3, 0.2); await t.frames(30); await snap(`street-${short}`);
      await g(`(ctx.subway.debug.station.HERE.rt.data.in = true, ctx.subway.debug.station.up(ctx.subway.debug.station.HERE.rt, 0), true)`);
      if (!await q.track()) return t.check("platform " + id, false, await q.err());
      await q.farTrain(id, -1, 8); await t.frames(20); await snap(`plat-${short}`, 4);
      const spin = h => g(`(() => { const o = ctx.subway.debug.TRACK.rt.lulu.obj; o.rotation.y = ${h}; ctx.cam.free.yaw = ${h}; return true; })()`);
      await spin(-1.75); await t.frames(30); await snap(`far-${short}`); await spin(Math.PI); await q.farTrain(id, -1); await t.frames(24); await snap(`train-${short}`);
      await g(`(ctx.subway.debug.TRACK.rt.askLeave(), true)`); if (!await q.hall("back in the hall")) return; await g(`(ctx.subway.debug.station.HERE.rt.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(20);
      t.check(`${id}: seen`, true);
    }
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
