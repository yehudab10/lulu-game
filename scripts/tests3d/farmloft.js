// 🐑 UNDER THE HAYLOFT (ci/polish-away): on a phone held upright the lens hung in the loft's planks: the whole picture brown. It stays under the loft while she does.
module.exports = {
  name: "farmloft", viewport: { width: 390, height: 844 }, query: "&randomCalls=0&enable=town,foot,farm,world,cars",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "a run");
    await g(`(() => { const s = 4620, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = ctx.car.vz = 0; if (ctx.world.prebuild) ctx.world.prebuild(); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.farm.debug.F.spots.length`, "the farm", 60000)) return; await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
    for (const [z, look] of [[-21, -30], [-17, -30], [-21, 0]]) {
      const r = await g(`(() => { const D = ctx.farm.debug, sp = D.F.spots[0], o = D.local(sp, 0, ${z}, {}), q = D.local(sp, 0, ${look}, {}), F = ctx.foot.debug.F; F.pos.set(o.x, 0, o.z); F.lulu.obj.position.copy(F.pos); ctx.cam.free.yaw = Math.atan2(q.x - o.x, q.z - o.z); return true; })()`); void r; await t.frames(70);
      const c = await g(`(() => { const D = ctx.farm.debug, sp = D.F.spots[0], c = ctx.camera.position, F = ctx.foot.debug.F, a = D.toLocal(sp, c.x, c.z, {}), b = D.toLocal(sp, F.pos.x, F.pos.z, {}); return { y: c.y, z: a.z, her: b.z, d: Math.hypot(a.x - b.x, a.z - b.z) }; })()`);
      // (the straight line from her head to the lens: where it is under the loft (z < -13) it must be lower than the planks, 3.3 m)
      let hit = 0; for (let k = 0; k <= 40; k++) { const u = k / 40, y = 1.4 + (c.y - 1.4) * u, zz = c.her + (c.z - c.her) * u; if (zz < -13 && zz > -24 && y > 3.3) hit++; }
      t.check(`z ${z}, facing ${look < z ? "in" : "out"}: nothing but air between the lens and her`, !hit && c.d > 1, JSON.stringify([c, hit]));
    }
  },
};
