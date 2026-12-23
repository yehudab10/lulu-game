// 🌾 WHAT SHE HAS IN HER HAND AT THE FARM (ci/polish-away, step 15): the handful she paid for is a cone she holds up, emptier as they eat, gone
// when it's empty; the brush is a brush, and it stays at the farm. Behind Yankel's stand the lens comes in instead of standing out in front of it.
module.exports = {
  name: "farmhold", viewport: { width: 390, height: 844 }, query: "&randomCalls=0&enable=town,foot,farm,world,cars,useit",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "a run");
    await g(`(() => { const s = 4620, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = ctx.car.vz = 0; if (ctx.world.prebuild) ctx.world.prebuild(); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.farm.debug.F.spots.length`, "the farm", 60000)) return; await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
    const put = (x, z, h) => g(`(() => { const D = ctx.farm.debug, sp = D.F.spots[0], o = D.local(sp, ${x}, ${z}, {}), q = D.local(sp, ${x} + Math.sin(${h}), ${z} + Math.cos(${h}), {}), F = ctx.foot.debug.F; F.pos.set(o.x, 0, o.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ctx.cam.free.yaw = Math.atan2(q.x - o.x, q.z - o.z); ctx.cam.snap(); return true; })()`);
    const held = () => g(`(() => { const F = ctx.foot.debug.F, p = F.lulu.palmNode(false), o = p && p.children.find(c => /^FarmHold/.test(c.name)); if (!o) return null; o.updateWorldMatrix(true, true); const e = o.matrixWorld.elements; return { name: o.name, up: +(e[5] / Math.hypot(e[4], e[5], e[6])).toFixed(2), y: +(e[13] - F.lulu.obj.position.y).toFixed(2), n: o.children.length, grain: o.children[1] ? +o.children[1].scale.x.toFixed(2) : 0 }; })()`);
    const press = () => t.tap(0);
    await put(-6.6, 9.4, Math.PI); await t.frames(20); t.check("nothing in her hand yet", !(await held()));
    await press(); await t.frames(70);
    const a = await held(); t.check("a coin → a cone of feed, held up and upright", !!a && a.name === "FarmHold_feed" && a.up > 0.97 && a.y > 0.8 && a.y < 1.6, JSON.stringify(a));
    await t.until(`!__lulu3d.ctx.foot.debug.F.lulu.palmNode(false).children.some(c => /^FarmHold/.test(c.name))`, "the cone is empty: gone", 60000);
    await put(29.2, -9.4, Math.PI / 2); await t.frames(20); await press(); await t.frames(20);
    const b = await held(); t.check("the brush is a brush", !!b && b.name === "FarmHold_brush", JSON.stringify(b));
    await put(-16, 9.3, Math.PI); await t.frames(40);
    const c = await g(`(() => { const D = ctx.farm.debug, sp = D.F.spots[0], c = ctx.camera.position, a = D.toLocal(sp, c.x, c.z, {}); return { x: a.x, y: c.y, z: a.z }; })()`);
    let hit = 0; for (let k = 0; k <= 60; k++) { const u = k / 60, x = -16 + (c.x + 16) * u, y = 1.3 + (c.y - 1.3) * u, z = 9.3 + (c.z - 9.3) * u; if (x > -19.8 && x < -12.2 && z > 10.8 && z < 14.2 && y < 4.2) hit++; }
    t.check("behind Yankel's stand: nothing of it between her and the lens", !hit, JSON.stringify([c, hit]));
    await put(-16, 60, Math.PI); await t.frames(20); t.check("the brush stays at the farm", !(await held()));
  },
};
