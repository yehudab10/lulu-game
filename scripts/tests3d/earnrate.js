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
      // (both drivers change lanes around a slow car or a wreck in theirs, as any player would — a lane-holding bot used to
      //  plough into the car ahead, wreck it, and sit pushing the wreck forever: run 46307621685)
      const dodge = (c, want) => { const L = [1.75, 5.25], cs = c.car.s;
        const blocked = d => c.traffic.cars.some(o => Math.abs((o.d || 0) - d) < 2.4 && o.s - cs > -4 && o.s - cs < 38 && (o.hit || (o.speed || 0) < 24));
        if (!blocked(want)) return want;
        const free = L.filter(l => !blocked(l)).sort((a, b) => Math.abs(a - want) - Math.abs(b - want));
        return free.length ? free[0] : want; };
      m.hook("hud", () => {
        const c = __lulu3d.ctx, ap = c.banter.autopilot; if (!ap) return;
        let want = 1.75;
        if (window.__keen) {
          let best = null, bs = 1e9;
          for (const ch of c.world.chunks.values()) for (const k of ch.coins || []) { const ds = k.s - c.car.s; if (!k.taken && ds > 6 && ds < 70 && ds < bs) { bs = ds; best = k; } }
          if (best) want = best.d;
        }
        ap.d = dodge(c, want);
      });
      // (…and both back out when they're wedged: nose-in against a wreck at a slant, the gas down, under 1 m/s for 2 s —
      //  a crawl never shoves a wreck (traffic.js moves one only on an impact) and it stays till she's 40 m past it, so the
      //  bot sat pushing it till the leg timed out (2 of 4 local runs, 2026-12-16). Back up till nothing stopped is in her
      //  path for 14 m (≤ 5 s), then carry on, as a player would.)
      const U = window.__unstick = { slowT: 0, backT: 0, n: 0 };
      m.hook("controls", (ctl, dt) => {
        const c = __lulu3d.ctx, ap = c.banter.autopilot, car = c.car;
        if (!ap) { U.slowT = U.backT = 0; return; }
        if (U.backT > 0) {
          U.backT -= dt;
          const inPath = c.traffic.cars.some(o => Math.abs((o.d || 0) - car.d) < 3 && o.s - car.s > -2 && o.s - car.s < 14 && (o.hit || (o.speed || 0) < 1));
          if (!inPath) U.backT = 0;
          ctl.throttle = 0; ctl.brake = 1; ctl.steer = 0;
          return;
        }
        if (Math.abs(car.vF || 0) < 1 && ctl.throttle > 0) U.slowT += dt; else U.slowT = 0;
        if (U.slowT > 2) { U.slowT = 0; U.backT = 5; U.n++; }
      }, 1);
      return true;
    })`);
    const SPEED = 30;
    const leg = async (keen, metres) => {
      await g(`(ctx.G.invT = 9999, ctx.banter.autopilot = { d: 1.75, speed: ${SPEED} }, window.__keen = ${keen}, window.__road = 0, window.__s0 = ctx.car.s, true)`);
      if (!await t.until(`__lulu3d.ctx.car.s - window.__s0 > ${metres}`, `${keen ? "keen" : "lazy"}: ${metres} m`, 600000))
        // (CI: "keen: 4000 m" timed out at frame 22143 — the local run takes 174 s — so say where she is stuck and what is around her)
        console.log("   DIAG stuck", JSON.stringify(await g(`(() => { const c = ctx.car, near = ctx.traffic.cars.filter(o => Math.abs(o.s - c.s) < 40).map(o => [o.kind || (o.data && o.data.kind), Math.round(o.s - c.s), +o.d.toFixed(1), +(o.speed || 0).toFixed(1), (o.data && o.data.beh) || ""]);
          return { s: Math.round(c.s - window.__s0), d: +c.d.toFixed(2), speed: +c.speed.toFixed(1), state: ctx.state, ap: ctx.banter.autopilot, hearts: ctx.G.hearts, wanted: ctx.law && ctx.law.warrants && ctx.law.warrants.length, near, road: window.__road,
            // (what she is stuck AGAINST: every static collider within 5 m, her heading vs the road's, her last crash)
            cols: Array.from(ctx.world.activeChunks()).flatMap(ch => ch.colliders).filter(k => !k.off && Math.hypot(k.x - c.pos.x, k.z - c.pos.z) < k.r + 5).map(k => [k.kind, +k.r.toFixed(1), +Math.hypot(k.x - c.pos.x, k.z - c.pos.z).toFixed(1)]).slice(0, 8),
            h: +c.h.toFixed(2), vF: +(c.vF || 0).toFixed(1), offroad: c.offroad, onWreck: c.wrecked || c.hit || null }; })()`)));
      return g(`({ coins: window.__road, km: (ctx.car.s - window.__s0) / 1000, backOuts: window.__unstick.n })`);
    };
    const lazy = await leg(false, 4000), keen = await leg(true, 4000);
    const rate = r => ({ perKm: +(r.coins / r.km).toFixed(1), perMin: +(r.coins / r.km * SPEED * 60 / 1000).toFixed(1), perHour: Math.round(r.coins / r.km * SPEED * 3.6) });
    const L = rate(lazy), K = rate(keen);
    t.check(`lazy driver (holds her lane): ${L.perKm} coins/km ≈ ${L.perMin}/min ≈ ${L.perHour}/h of pure driving`, L.perKm >= 0, JSON.stringify(lazy));
    t.check(`keen driver (steers for trails): ${K.perKm} coins/km ≈ ${K.perMin}/min ≈ ${K.perHour}/h of pure driving`, K.perKm > L.perKm, JSON.stringify(keen));
    await g(`(ctx.banter.autopilot = null, window.__keen = false, true)`);
  },
};
