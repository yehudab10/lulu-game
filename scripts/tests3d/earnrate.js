// 💰 THE BASELINE (ci/earn, stage 1): how many ROAD coins an hour of driving really pays — the core loop every earning
// estimate starts from. Two drivers on the real highway (traffic on, no crashes ending the run):
//   • lazy: holds her lane (ctx.banter.autopilot) — takes only the coins that happen to be in it
//   • keen: steers for the next coin trail ahead (a good player)
// Reports coins per km and per minute at 30 m/s (~67 mph). Measures; asserts only that the numbers are sane.
module.exports = {
  name: "earnrate",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world",
  save2d: { totalCoins: 1000 },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruising", 60000)) return;
    // count road coins (the 'coin' event's why) + a keen bot that re-aims the autopilot at the nearest trail ahead
    await t.L(`import("./js/core/ctx.js").then(m => {
      window.__road = 0; window.__keen = false;
      m.on("coin", e => { if (e && e.why === "road") window.__road += e.n; });
      m.hook("hud", () => {
        const c = __lulu3d.ctx, ap = c.banter.autopilot; if (!ap || !window.__keen) return;
        let best = null, bs = 1e9;
        for (const ch of c.world.chunks.values()) for (const k of ch.coins || []) { const ds = k.s - c.car.s; if (!k.taken && ds > 6 && ds < 70 && ds < bs) { bs = ds; best = k; } }
        if (best) ap.d = best.d;
      });
      return true;
    })`);
    const SPEED = 30;
    const leg = async (keen, metres) => {
      await g(`(ctx.G.invT = 9999, ctx.banter.autopilot = { d: 1.75, speed: ${SPEED} }, window.__keen = ${keen}, window.__road = 0, window.__s0 = ctx.car.s, true)`);
      await t.until(`__lulu3d.ctx.car.s - window.__s0 > ${metres}`, `${keen ? "keen" : "lazy"}: ${metres} m`, 600000);
      return g(`({ coins: window.__road, km: (ctx.car.s - window.__s0) / 1000 })`);
    };
    const lazy = await leg(false, 4000), keen = await leg(true, 4000);
    const rate = r => ({ perKm: +(r.coins / r.km).toFixed(1), perMin: +(r.coins / r.km * SPEED * 60 / 1000).toFixed(1), perHour: Math.round(r.coins / r.km * SPEED * 3.6) });
    const L = rate(lazy), K = rate(keen);
    t.check(`lazy driver (holds her lane): ${L.perKm} coins/km ≈ ${L.perMin}/min ≈ ${L.perHour}/h of pure driving`, L.perKm >= 0, JSON.stringify(lazy));
    t.check(`keen driver (steers for trails): ${K.perKm} coins/km ≈ ${K.perMin}/min ≈ ${K.perHour}/h of pure driving`, K.perKm > L.perKm, JSON.stringify(keen));
    await g(`(ctx.banter.autopilot = null, window.__keen = false, true)`);
  },
};
