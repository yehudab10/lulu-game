// 🚁 The police helicopter's searchlight (features/law › ensureChopper): its small end is the lamp, its wide end lands on the road (it was the
// other way round), measured where the two ends really are in the world; by night, by day, from her own camera and from the side.
const D = "ctx.law._dbg";
module.exports = {
  name: "searchlight", viewport: process.env.SL_UP ? { width: 390, height: 844 } : { width: 844, height: 390 }, query: "&enable=law,atmos",
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`(L3.startRun({ mode: "cruise", quick: true, s: 5200 }), true)`); await t.until(`__lulu3d.state === "playing"`, "driving", 60000);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ${D}.L.hold = 9999, ${D}.ensureChopper(), true)`);
    await t.until(`!!__lulu3d.${D}.L.chopper`, "the helicopter", 60000); await t.hold(7, 1); await t.frames(120);
    const m = await g(`(() => { const ch = ${D}.L.chopper, c = ch.cone, p = c.geometry.attributes.position, V = c.position.constructor; c.updateMatrixWorld(true); const e = { a: [], b: [] }; for (let i = 0; i < p.count; i++) { const v = new V(p.getX(i), p.getY(i), p.getZ(i)); if (Math.abs(v.y) > 0.49) e[v.y > 0 ? "a" : "b"].push(v.applyMatrix4(c.matrixWorld)); }
      const end = q => { const mid = q.reduce((s, v) => s.add(v), new V()).multiplyScalar(1 / q.length); return { y: mid.y, r: Math.max(...q.map(v => v.distanceTo(mid))), d: mid.distanceTo(ch.g.position) }; }, A = end(e.a), B = end(e.b), up = A.y > B.y ? A : B, low = up === A ? B : A; return { up, low, pool: Math.hypot(ch.pool.position.x - ch.poolX, ch.pool.position.z - ch.poolZ) }; })()`);
    t.check(`the light leaves the helicopter small (${m.up.r.toFixed(1)} m) and lands wide (${m.low.r.toFixed(1)} m)`, m.up.r < 0.5 && m.low.r > 3 && m.up.d < 3 && m.low.y < 1.5, JSON.stringify(m));
    const far = () => g(`(() => { const ch = ${D}.L.chopper, c = ctx.car; return { d: Math.hypot(ch.poolX - c.pos.x, ch.poolZ - c.pos.z), v: c.speed }; })()`), on = []; for (let i = 0; i < 8; i++) { await t.frames(12); on.push(await far()); }
    t.check("driving along steadily she's IN the light, not driving 10 m ahead of it", on.filter(q => q.v > 10 && q.d < 5).length >= 7, JSON.stringify(on.map(q => [+q.d.toFixed(1), +q.v.toFixed(0)])));
    await g(`(ctx.car.speed = ${D}.luluTop ? ${D}.luluTop() * 1.25 : 70, true)`); const out = []; for (let i = 0; i < 25; i++) { await g(`(ctx.car.speed = Math.max(ctx.car.speed, 62), true)`); await t.frames(6); out.push((await far()).d); }
    t.check(`flat out on nitro she still outruns it (${Math.max(...out).toFixed(0)} m)`, Math.max(...out) > 8, JSON.stringify(out.map(x => +x.toFixed(0))));
    await t.shot("night"); await g(`(ctx.atmos.debug.time("noon"), true)`); await t.frames(30); await t.shot("day"); await t.hold(7, 0);
  } };
