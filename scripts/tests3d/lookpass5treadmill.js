// 🧱 LOOKPASS5 #5 (ci/lookpass5-treadmill) — NO TREADMILL. On foot, pushing the stick straight into something solid (the
// side of her parked car, head on) she stops walking: her legs come to a stand instead of stepping on the spot at full
// rate (main: the Walk weight stayed 1 and the cycle kept turning while she didn't move an inch — features/foot passed
// the STICK's speed to the animation, not how far she really went). Walking free she still walks; sliding ALONG a wall
// she still walks at the speed she slides.
module.exports = {
  name: "lookpass5treadmill",
  query: "&enable=foot",
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    await g(`(ctx.law.hold(9999), ctx.traffic.config.enabled = false, true)`);
    if (!await g(`ctx.foot.active`)) await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk" && __lulu3d.ctx.foot.debug.F.car && __lulu3d.ctx.foot.debug.F.car.stub`, "on foot beside her car", 30000)) return;
    await t.frames(20);
    // her car broadside: stand 1.9 m off its left side, facing it; "up" on the stick = straight at it
    const face = (side) => g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub, rx = Math.cos(c.h), rz = -Math.sin(c.h);
      F.pos.set(c.x + rx * 1.9 * ${side}, 0.05, c.z + rz * 1.9 * ${side}); F.vel.set(0, 0, 0); F.parked = []; F.peds = [];
      const y = Math.atan2(c.x - F.pos.x, c.z - F.pos.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = y; F.camFree = true; if (ctx.cam.free) ctx.cam.free.yaw = y; window.__yaw = y; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    const probe = () => g(`(() => { const F = ctx.foot.debug.F, L = F.lulu; return { x: F.pos.x, z: F.pos.z, walk: +(L.w ? L.w.walk + L.w.run : 0).toFixed(2), cyc: L.cyc != null ? L.cyc : L.phase }; })()`);
    await t.L(`import("./js/core/ctx.js").then(m => { m.hook("prerender", () => { if (window.__yaw != null && m.ctx.cam.free) m.ctx.cam.free.yaw = window.__yaw; }, 999); })`);
    await face(1);
    await t.frames(10);
    await t.stick(0, -0.6);
    await t.frames(45);                     // (she reaches the car and keeps pushing)
    const a = await probe();
    await t.frames(30);
    const b = await probe();
    await t.stick(0, 0);
    const moved = Math.hypot(b.x - a.x, b.z - a.z);
    let dc = Math.abs(b.cyc - a.cyc); if (dc > 0.5 && dc < 1) dc = 1 - dc;
    console.log("   · pushing", JSON.stringify({ moved: +moved.toFixed(3), walk: b.walk, cycleTurned: +dc.toFixed(3) }));
    t.check(`pushing into her car she doesn't move (${moved.toFixed(2)} m in 1 s)`, moved < 0.15);
    t.check(`…and her legs stop: walk weight ${b.walk} ≤ 0.15 (main: 0.78 at 60 % stick — a treadmill)`, b.walk <= 0.15);
    // free: she walks
    await g(`(() => { const F = ctx.foot.debug.F, r = ctx.world.road, p = r.point(F.s + 40, 0, {}); F.pos.set(p.x, 0.05, p.z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = p.h; window.__yaw = p.h; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    await t.stick(0, -0.6); await t.frames(30);
    const c = await probe(); await t.frames(15); const d = await probe();
    await t.stick(0, 0);
    t.check(`walking free she walks (walk weight ${d.walk}, ${(Math.hypot(d.x - c.x, d.z - c.z) * 2).toFixed(1)} m/s)`, d.walk > 0.5 && Math.hypot(d.x - c.x, d.z - c.z) > 0.5);
  },
};
