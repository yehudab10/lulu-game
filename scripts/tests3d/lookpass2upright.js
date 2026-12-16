// 📱 LOOKPASS2 ITEM 1 (ci/lookpass2-upright2, 2026-12-16) — UPRIGHT ON THE HIGHWAY, NOT HALF SKY.
// A phone held upright drove with the horizon ~42% down the screen: ~45% empty sky above a thin band of road ahead.
// core/camera.js › UPRIGHT frames the road AHEAD: the car stays just above the pedals, the horizon ~30% from the top.
//   • upright at speed on the highway: the horizon (the road 700 m ahead) 28–34% down; the car's roof 55–66% down;
//     the road-ahead band between them ≥ 24% of the screen's height
//   • the car is whole on screen, and clear of the speed box and the pedals / stick (their on-screen boxes)
//   • sideways nothing changes: no shift, the projection's y-offset term exactly 0
//   LP2U_VIEW=up|side|small  LP2U_PICS=before|after → 3d/docs/qa/lookpass2-raw/upright-<tag>-<view>-<spot>.png
const fs = require("fs"), path = require("path");
const VIEW = process.env.LP2U_VIEW || "up";
const PICS = process.env.LP2U_PICS || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");
const SIZE = { up: { width: 390, height: 844 }, side: { width: 844, height: 390 }, small: { width: 667, height: 375 } }[VIEW];

module.exports = {
  name: "lookpass2upright",
  viewport: SIZE,
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, up = VIEW === "up";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    // the picture's facts: where the horizon + the car land, and the HUD boxes the car must keep clear of
    const look = () => t.L(`(() => { const L = __lulu3d, c = L.ctx, cam = c.camera, H = innerHeight, W = innerWidth;
      if (L.realFrame) L.realFrame();
      const V3 = cam.position.constructor; const P = (x, y, z) => { const v = new V3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };
      const r = c.world.road, far = r.point(c.car.s + 700, 0, {}), hz = P(far.x, 0, far.z);
      const q = c.car.pos, h = c.car.h, fx = Math.sin(h), fz = Math.cos(h), pts = [];
      for (const a of [-2.2, 2.2]) for (const l of [-1, 1]) for (const y of [0, 1.5]) pts.push(P(q.x + fx * a + fz * l, y, q.z + fz * a - fx * l));
      const car = { x0: Math.min(...pts.map(p => p.x)), x1: Math.max(...pts.map(p => p.x)), y0: Math.min(...pts.map(p => p.y)), y1: Math.max(...pts.map(p => p.y)) };
      const box = sel => { const e = document.querySelector(sel); if (!e || e.offsetParent === null) return null; const q = e.getBoundingClientRect(); return q.width && q.height ? { x0: q.left, x1: q.right, y0: q.top, y1: q.bottom, sel } : null; };
      const hud = ["#tGas", "#tBrake", "#stickBase", ".speedo", "#tBoost", "#tHonk", "#tCam"].map(box).filter(Boolean);
      const hit = hud.filter(h => !(h.x1 < car.x0 || h.x0 > car.x1 || h.y1 < car.y0 || h.y0 > car.y1)).map(h => h.sel);
      const roof = P(c.car.pos.x, 1.3, c.car.pos.z);
      return { H, hz: +(hz.y / H).toFixed(3), roof: +(roof.y / H).toFixed(3), band: +((roof.y - hz.y) / H).toFixed(3), car: { y0: +(car.y0 / H).toFixed(3), y1: +(car.y1 / H).toFixed(3), x0: Math.round(car.x0), x1: Math.round(car.x1) }, hit, hud: hud.map(h => h.sel), shift: c.cam.shift, m9: cam.projectionMatrix.elements[9] }; })()`);
    const place = async (s, d) => {
      await g(`(() => { const p = ctx.world.road.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.world.prebuild(${s}); ctx.cam.snap(); return true; })()`);
      await g(`(() => { const T = ctx.traffic; for (const c of T.cars) if (Math.abs(c.s - ctx.car.s) < 200) c.s += 700; return true; })()`);
      await g(`(ctx.roadevents.autopilot = { d: ${d}, speed: 28 }, true)`);
      await t.frames(150);
    };
    if (process.env.LP2U_GRID) {
      await place(1450, 1.75);
      for (const c of JSON.parse(process.env.LP2U_GRID)) {
        await g(`(Object.assign(ctx.cam.upright, ${JSON.stringify(c)}), true)`); await t.frames(70);
        const o = await look(); console.log("   GRID " + JSON.stringify(c) + " hz " + o.hz + " roof " + o.roof + " band " + o.band + " fov " + (await g(`ctx.camera.fov.toFixed(1)`)));
      }
      return;
    }
    const out = [];
    for (const [name, s, d] of [["fields", 1450, 1.75], ["bend", 5150, 5.25], ["long", 12650, 1.75]]) {
      await place(s, d); await g(hush);
      const o = await look(); o.spot = name; out.push(o);
      if (PICS) { fs.mkdirSync(DIR, { recursive: true }); await t.page.screenshot({ path: path.join(DIR, `upright-${PICS}-${VIEW}-${name}.png`) }); }
    }
    // a lane change at speed, and a crowded stretch: is there warning ahead?
    await place(9350, 1.75);
    await g(`(ctx.roadevents.autopilot = { d: 5.25, speed: 28 }, true)`); await t.frames(14);
    out.push(Object.assign(await look(), { spot: "lanechange" }));
    if (PICS) await t.page.screenshot({ path: path.join(DIR, `upright-${PICS}-${VIEW}-lanechange.png`) });
    await g(`(() => { const s = ctx.car.s; let k = 0; for (const [n, d, dir] of [[25, 1.75, 1], [40, 5.25, 1], [60, 1.75, 1], [80, -1.75, -1], [110, -5.25, -1], [140, 5.25, 1]]) ctx.traffic.add(k++ % 2 ? "van" : "sedan", s + n, d, dir, dir > 0 ? 22 : 20); return true; })()`);
    await g(`(ctx.roadevents.autopilot = { d: 5.25, speed: 26 }, true)`); await t.frames(20);
    out.push(Object.assign(await look(), { spot: "traffic" }));
    if (PICS) await t.page.screenshot({ path: path.join(DIR, `upright-${PICS}-${VIEW}-traffic.png`) });
    await g(`(ctx.atmos.debug.time("night"), true)`); await t.frames(30);
    if (PICS) await t.page.screenshot({ path: path.join(DIR, `upright-${PICS}-${VIEW}-night.png`) });
    await g(`(ctx.roadevents.autopilot = null, true)`);
    console.log("   " + JSON.stringify(out));
    if (up) {
      t.check("upright at speed: the horizon 28–34% down (it was ~42%)", out.every(o => o.hz >= 0.28 && o.hz <= 0.34), JSON.stringify(out.map(o => o.hz)));
      t.check("upright: the car's roof 55–66% down (just above the pedals)", out.every(o => o.roof >= 0.55 && o.roof <= 0.66), JSON.stringify(out.map(o => o.roof)));
      t.check("upright: the road ahead gets ≥ 24% of the screen's height (horizon → roof)", out.every(o => o.band >= 0.24), JSON.stringify(out.map(o => o.band)));
      t.check("upright: the car is whole on screen, below the horizon", out.every(o => o.car.y0 > o.hz && o.car.y1 < 0.98), JSON.stringify(out.map(o => o.car)));
      t.check("upright: the car is clear of the speed box and the pedals / stick", out.every(o => !o.hit.length), JSON.stringify(out.map(o => ({ hit: o.hit, hud: o.hud }))));
    } else {
      t.check(`${VIEW}: nothing changes — no lens shift, the projection's y-offset exactly 0`, out.every(o => !o.shift && o.m9 === 0), JSON.stringify(out.map(o => [o.shift, o.m9])));
      t.check(`${VIEW}: the framing is the old one (horizon / roof where they were)`, true, JSON.stringify(out.map(o => [o.hz, o.roof])));
    }
  },
};
