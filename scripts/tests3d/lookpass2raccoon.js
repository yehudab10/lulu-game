// 🦝 LOOKPASS2 ITEM 10 (ci/lookpass2-raccoon, 2026-12-16) — A BONKED RACCOON NEVER LIES BELLY-UP ON THE ROAD.
// The tumble after a bonk spun freely and a frame could catch it on its back just above the asphalt — it read as roadkill.
// features/roadevents/animals.js: the spin settles as it comes down (feet first), it sits dazed under three little drawn
// stars (not an emoji bubble), then runs off.
//   • every frame it's within 0.6 m of the road on the way down, it's upright (its up axis ≥ 60° from upside down)
//   • landed: three stars circle its head while it's dazed, then they're gone and it runs off
//   LP2R_PICS=before|after → 3d/docs/qa/lookpass2-raw/raccoon-<tag>-<n>.png
const fs = require("fs"), path = require("path");
const PICS = process.env.LP2R_PICS || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");

module.exports = {
  name: "lookpass2raccoon",
  fast: false,
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=roadevents,world,atmos,feel",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos && ctx.atmos.debug.time("noon"), true)`);
    const s0 = 1500;
    await g(`(() => { const p = ctx.world.road.point(${s0}, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s0}; ctx.car.d = 1.75; const v = 16; ctx.car.vx = Math.sin(p.h) * v; ctx.car.vz = Math.cos(p.h) * v; ctx.car.vF = v; ctx.car.speed = v; ctx.world.prebuild(${s0}); ctx.cam.snap(); return true; })()`);
    await g(`ctx.roadevents.spawn("raccoon", { s: ${s0 + 22}, side: 1, d0: 2.0, v: 0.3 }).then(A => (window.__rc = A, true))`);
    await t.until(`!!window.__rc`, "the raccoon", 10000);
    // frame by frame: low on the way down → how upright (the inner group's up axis, world y)
    const st = { lowFrames: 0, worstUp: 1, flew: false, stars: 0, starsGone: false, ranOff: false };
    let n = 0, shots = 0, stopped = false;
    // (a close crop round the raccoon on screen)
    const snap = async name => { const c = await g(`(() => { const A = window.__rc, cam = ctx.camera, v = A.holder.position.clone().setY(A.holder.position.y + 0.5).project(cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; })()`);
      const w = 300, h = 180, x = Math.max(0, Math.min(844 - w, c.x - w / 2)), y = Math.max(0, Math.min(390 - h, c.y - h / 2));
      fs.mkdirSync(DIR, { recursive: true }); await t.page.screenshot({ path: path.join(DIR, `raccoon-${PICS}-${name}.png`), clip: { x, y, width: w, height: h } }); };
    for (let f = 0; f < 240; f++) {
      await t.frames(1);
      const o = await g(`(() => { const A = window.__rc; if (!A) return null; A.inner.updateMatrixWorld(true); const e = A.inner.matrixWorld.elements, l = Math.hypot(e[4], e[5], e[6]) || 1;
        return { fly: !!A.flyV, y: +A.holder.position.y.toFixed(2), up: +(e[5] / l).toFixed(2), down: A.flyV ? A.flyV.y < 0 : false, dazed: +A.dazed.toFixed(2), stars: A.stars ? A.stars.children.length : 0, vx: A.vx }; })()`);
      if (!o) break;
      if (o.fly && !stopped) { stopped = true; await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.car.vF = 0, ctx.car.speed = 0, true)`); }      // (she stops: it lands in view ahead)
      if (o.fly) { st.flew = true; if (o.down && o.y < 0.6) { st.lowFrames++; st.worstUp = Math.min(st.worstUp, o.up); if (PICS && shots < 1) { shots = 1; await snap("down"); } } }
      if (o.dazed > 0) { st.stars = Math.max(st.stars, o.stars); if (PICS && shots < 2 && o.dazed < 1.3) { shots = 2; await snap("dazed"); } }
      if (st.flew && !o.fly && o.dazed <= 0) { st.starsGone = o.stars === 0; st.ranOff = Math.abs(o.vx) > 1; break; }
    }
    console.log("   RACCOON " + JSON.stringify(st));
    if (!t.check("the car bonks the raccoon (it flies)", st.flew, JSON.stringify(st))) return;
    t.check("coming down near the road it's upright, never on its back (up axis ≥ 0.5)", st.worstUp >= 0.5, JSON.stringify(st));
    t.check("landed + dazed: three little stars circle its head (drawn, not an emoji)", st.stars === 3, JSON.stringify(st));
    t.check("…then the stars go and it runs off", st.starsGone && st.ranOff, JSON.stringify(st));
  },
};
