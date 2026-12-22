// What the Times Square-ish tests share: into Manhattan, on foot at (x, z) of the town's metres, the sky, the ball's clock.
module.exports = t => {
  const g = t.game, q = {
    Q: "&enable=town,foot,homes,atmos,cars,manhattan,wallst,interiors,pins,world,timessq",
    save: tier => ({ save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: tier || "medium" }, f: { meta: { tutorialDone: true } } } }),
    sky: (w, rain = 0) => g(`(ctx.atmos.debug.weather("${rain ? "rain" : "clear"}", ${rain}, true), ctx.atmos.debug.time("${w}"), ctx.atmos.debug.freeze(true), true)`),
    /** A run, Manhattan, in the car at (x, z) heading h. */
    async there(x = -78.25, z = 222, h = 0) {
      if (await g(`L3.state !== "playing" && L3.state !== "footRun"`)) await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await q.sky("noon"); await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.tutorial = false, window.__go = null, ctx.manhattan.debug.go({ x: ${x}, z: ${z}, h: ${h} }, 0).then(v => window.__go = !!v), true)`);
      return t.until(`window.__go === true`, "in Manhattan", 120000);
    },
    async foot(x, z, h = 0) {
      await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
      if (!await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000)) return false;
      if (x != null) await q.put(x, z, h); return true;
    },
    put: (x, z, h = 0) => g(`(() => { const o = ctx.manhattan.origin, F = ctx.foot.debug.F; F.pos.x = o.x + (${x}); F.pos.z = o.z + (${z}); if (F.vel) F.vel.set(0, 0, 0); F.h = ${h}; F.yaw = ${h}; F.lulu.obj.position.set(F.pos.x, 0, F.pos.z); ctx.cam.snap(); return true; })()`),
    /** The ball's clock: s seconds from midnight in New York as `year` ends (− = before). */
    clock: (s, year = 2026) => t.L(`import("./js/features/timessq/drop.js").then(m => __lulu3d.ctx.timessq.debug.ball.at(m.dropOf(${year}).at + ${s} * 1000))`),
    err: () => g(`ctx.timessq.debug.err()`),
  };
  return q;
};
