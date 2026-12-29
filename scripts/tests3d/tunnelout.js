// 🚇 OUT OF THE CAR HARD AGAINST THE TUNNEL'S WALL (features/foot › start): LOW has no door to swing, she hops over the car's side toward the roadside, 1.8 m, and landed inside the
// tiles once. Both tubes, both sides, all the way from her seat to her first steps: never past the wall (9.2 m from the middle).
module.exports = { name: "tunnelout", query: "&enable=town,foot,cardoors,manhattan,unstuck&manhattan=1", save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } }, async run(t) {
  const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run")) return; await t.frames(10);
  await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
  await t.L(`import("./js/core/ctx.js").then(m => { window.__px = []; m.hook("hud", () => { const F = m.ctx.foot && m.ctx.foot.debug.F; if (F && window.__loc) __px.push(+__loc(F.lulu.obj.position).toFixed(2)); }); })`);
  for (const id of ["a", "b"]) for (const lat of [-8.6, -7.6, 7.6, 8.6]) {
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(3); }
    await g(`(() => { const F = ctx.manhattan.debug.copyNear("${id}", ctx.manhattan.mouths.${id}.lap).F, a = F.P(60, ${lat}, {}), b = F.P(63, ${lat}, {}), h = Math.atan2(b.x - a.x, b.z - a.z), car = ctx.car; car.place(a.x, a.z, h); car.vx = car.vz = car.vF = 0; const n = ctx.world.road.nearest(a.x, a.z, F.sOf(0), {}); car.s = n.s; car.d = n.d;
      window.__loc = p => { let best = 9e9, l = 0; for (let t = 40; t <= 80; t += 0.5) { const m = F.P(t, 0, {}), w = F.P(t, 1, {}), d = Math.hypot(p.x - m.x, p.z - m.z); if (d < best) { best = d; l = (p.x - m.x) * (w.x - m.x) + (p.z - m.z) * (w.z - m.z); } } return l; }; return true; })()`);
    await t.frames(30); await t.L(`(window.__px = [], true)`); await g(`ctx.foot.start("droveOff")`); await t.frames(40);
    const P = await t.L(`window.__px`), far = Math.max(...P.map(Math.abs)); t.check(`tube ${id}, her car ${lat} m from the middle: she gets out on the road's side of the wall`, P.length > 10 && far < 9.2, `farthest ${far}`);
  }
} };
