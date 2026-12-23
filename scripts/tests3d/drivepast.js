// 🛣️ PAST THE TUNNELS TO MANHATTAN (features/manhattan/swap.js — ci/polish-connect): the lap's two tunnel mouths trade the highway for
// the city once she is deep in the tube. They asked how far ALONG the road she was, never whether she was in the tube: everybody who
// drove by on the highway, to JFK, to Lakewood, was put out on Manhattan's river. Driving by is driving by, both ways, at both mouths.
module.exports = {
  name: "drivepast",
  query: "&enable=world,manhattan,town",
  save2d: { totalCoins: 300, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await t.L(`import("./js/core/ctx.js").then(m => { window.__go = null; m.hook("controls", ctl => {
      const G = window.__go, C = m.ctx, c = C.car; if (!G) return;
      const p = C.world.road.point(c.s + G.dir * Math.max(9, c.vF * 0.9), G.d, {}), e = m.wrapAngle(Math.atan2(p.x - c.pos.x, p.z - c.pos.z) - c.h);
      Object.assign(ctl, { steer: Math.max(-1, Math.min(1, -e * 2)), throttle: c.vF < G.v ? 0.9 : 0, brake: 0, handbrake: false }); }); return true; })`);
    const M = await t.L(`import("./js/features/manhattan/data.js").then(m => Object.values(m.MOUTHS).map(q => ({ id: q.id, name: q.name, dir: q.dir, at: q.lap + q.dir * (m.MOUTH.tube.u0 + m.MOUTH.tube.swapT + 15) })))`);
    for (const q of M) {
      const s0 = 16000 + q.at - q.dir * 330, d = q.dir * 1.75;
      await g(`(() => { const s = ${s0}, p = ctx.world.road.point(s, ${d}, {}); ctx.G.invT = 999; ctx.traffic.cars.length = 0; ctx.car.place(p.x, p.z, p.h + ${q.dir < 0 ? "Math.PI" : "0"}); ctx.car.s = s; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
      t.check(`${q.name}: the city stands ready behind it`, await t.until(`(__lulu3d.ctx.town.prebuildFar("manhattan", 8), !!(__lulu3d.ctx.town.far() && __lulu3d.ctx.town.far().ready))`, "Manhattan prebuilt", 60000));
      await t.L(`(window.__go = { d: ${d}, v: 24, dir: ${q.dir} }, true)`);
      const past = q.dir > 0 ? `__lulu3d.ctx.car.s > ${16000 + q.at + 60}` : `__lulu3d.ctx.car.s < ${16000 + q.at - 60}`;
      await t.until(`__lulu3d.ctx.town.active || (${past})`, "driven by", 60000);
      const e = await g(`({ town: ctx.town.active ? ctx.town.id : "", s: Math.round(ctx.car.s), d: +ctx.car.d.toFixed(1) })`);
      t.check(`…driving by ${q.dir > 0 ? "up" : "down"} the highway she stays on it`, !e.town && Math.abs(e.d) < 9, JSON.stringify(e));
      await t.L(`(window.__go = null, true)`);
      if (e.town) { await g(`(ctx.town.leave("warp"), true)`); await t.frames(20); }
    }
  },
};
