// 🎥 LOOKPASS2 ITEM 3 (ci/lookpass2-carcam, 2026-12-16) — NO TOP-DOWN CLOSE-UP WHEN THE CAR IS BY A WALL.
// Getting into her car at home (every session's first in-car frame) the chase cam was held in by the hedge / house behind
// the driveway and climbed over it to look straight down: upright the car was cut off. The same at a Lakewood kerb.
//   • in her car at home, and backed up to a wall / in a tight spot: the camera looks at the car from a normal angle
//     (pitch ≤ 45° down), the whole car on screen
//   • moving at speed past walls: never a top-down
//   • (ci/polish6-carcam) pulling off from the open-side swing: the whole car on screen at every 4th frame of the first 2 s
//     — the look comes onto the car while the swing is big (core/camera.js SWING_AIM); LP2C_PICS: pull-8 … pull-32
//   LP2C_VIEW=up|side  LP2C_PICS=before|after → 3d/docs/qa/lookpass2-raw/carcam-<tag>-<view>-<spot>.png
const fs = require("fs"), path = require("path");
const VIEW = process.env.LP2C_VIEW || "up";
const PICS = process.env.LP2C_PICS || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");

module.exports = {
  name: "lookpass2carcam",
  viewport: VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (!PICS) return; fs.mkdirSync(DIR, { recursive: true }); await t.L(`(__lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {}); await t.page.screenshot({ path: path.join(DIR, `carcam-${PICS}-${VIEW}-${name}.png`) }); };
    // the camera on the car: its pitch down at the car, how far, and is the whole car on screen
    const look = () => t.L(`(() => { const L = __lulu3d, c = L.ctx, cam = c.camera, W = innerWidth, H = innerHeight; if (L.realFrame) L.realFrame();
      const V3 = cam.position.constructor, q = c.car.pos, h = c.car.h, fx = Math.sin(h), fz = Math.cos(h), pts = [];
      for (const a of [-2.2, 2.2]) for (const l of [-1, 1]) for (const y of [0, 1.4]) { const v = new V3(q.x + fx * a + fz * l, y, q.z + fz * a - fx * l).project(cam); pts.push({ x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }); }
      const p = cam.position, dx = q.x - p.x, dz = q.z - p.z, dy = 0.8 - p.y, hd = Math.hypot(dx, dz);
      const inside = pts.every(o => o.x > -4 && o.x < W + 4 && o.y > -4 && o.y < H + 4);
      return { pitch: Math.round(Math.atan2(-dy, hd) * 180 / Math.PI), hd: +hd.toFixed(1), y: +p.y.toFixed(1), inside, clipD: +c.cam.carClipD.toFixed(1), speed: +(c.car.speed || 0).toFixed(1), town: c.town.id }; })()`);
    await t.frames(30);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    if (!await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000)) return;
    await g(`(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    const out = {};
    // ── 1. home: into her car in the driveway ──
    if (await g(`__lulu3d.state`) === "footRun") { await g(`ctx.foot.debug.getIn()`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in her car", 30000); }
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.frames(20); out.home0 = await look(); await shot("home-0");
    await t.frames(60); out.home1 = await look(); await shot("home-1");
    // ── 2. she drives off: the lens comes round behind her, never a top-down on the way ──
    const gas = on => t.L(`(() => { const e = document.getElementById("tGas"); if (!e) return 0; const r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent(${on ? '"pointerdown"' : '"pointerup"'}, { bubbles: true, pointerType: "touch", pointerId: 7, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); return 1; })()`);
    out.drive = [];
    // (nose-out in the driveway: GAS takes her down it to the street)
    await gas(true);
    // (ci/polish6-carcam: the first 2 s of the pull-off every 4 frames — the swing unwinding — + a 4-picture strip of it)
    out.dense = [];
    for (let f = 4; f <= 120; f += 4) {
      await t.frames(4); const o = await look(); o.swing = +(await g(`ctx.cam.carSwing || 0`)).toFixed(2); o.f = f; out.dense.push(o);
      if (f % 20 === 0) out.drive.push(o);
      if (f === 8 || f === 16 || f === 24 || f === 32) await shot("pull-" + f);
      if (f === 60) await shot("home-drive");
    }
    await gas(false);
    // ── 3. Lakewood: backed up to a shopfront, stopped; then rolling along the fronts ──
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "lakewood models", 60000);
    await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood", ctx.town.home ? ctx.town.home.exitS + 100 : 4000), speed: 0 })`);
    if (await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "in Lakewood", 60000)) {
      await t.frames(30);
      const fr = await g(`(() => { const F = ctx.town.fronts; const f = F[Math.floor(F.length / 2)]; return { x: f.door.x, z: f.door.z, nx: f.nx, nz: f.nz, ux: f.ux, uz: f.uz }; })()`);      // (its door: just out from its front)
      // backed up to it: 2.4 m out from its door, facing the street
      await g(`(() => { const f = ${JSON.stringify(fr)}; ctx.car.place(f.x + f.nx * 2.4, f.z + f.nz * 2.4, Math.atan2(f.nx, f.nz)); ctx.car.vx = ctx.car.vz = 0; ctx.car.speed = 0; ctx.cam.snap(); return true; })()`);
      await t.frames(60); out.wall = await look(); out.wall.swing = +(await g(`ctx.cam.carSwing || 0`)).toFixed(2); await shot("lkw-wall");
      // rolling along the fronts, 3 m out from the doors, at ~20 mph
      await g(`(() => { const f = ${JSON.stringify(fr)}; ctx.car.place(f.x + f.nx * 3 - f.ux * 20, f.z + f.nz * 3 - f.uz * 20, Math.atan2(f.ux, f.uz)); const v = 9; ctx.car.vx = f.ux * v; ctx.car.vz = f.uz * v; ctx.car.speed = v; ctx.car.vF = v; ctx.cam.snap(); return true; })()`);
      out.roll = [];
      for (let i = 0; i < 4; i++) { await t.frames(8); await g(`(() => { const v = 9; ctx.car.speed = Math.max(ctx.car.speed, v); return true; })()`); out.roll.push(await look()); if (i === 2) await shot("lkw-roll"); }
    }
    console.log("   CARCAM " + JSON.stringify(out));
    t.check("in her car at home: a normal angle on the car (≤ 45° down), the whole car on screen", [out.home0, out.home1].every(o => o.pitch <= 45 && o.inside), JSON.stringify([out.home0, out.home1]));
    t.check("driving off down the driveway: never a top-down (≤ 45°), the car on screen", out.drive.every(o => o.pitch <= 45 && o.inside), JSON.stringify(out.drive));
    // (ci/polish6-carcam: …at every 4th frame of the first 2 s, while the swing unwinds)
    const off = out.dense.filter(o => !o.inside || o.pitch > 45);
    t.check("…every 4th frame of the pull-off (the swing unwinding): the whole car on screen, never a top-down", !off.length, JSON.stringify(off.slice(0, 4).map(o => [o.f, o.speed, o.swing, o.pitch, o.inside])));
    t.check("…and the lens is back behind her once she's moving (swing ≤ 0.35 rad at the end)", Math.abs(out.drive[out.drive.length - 1].swing) <= 0.35, JSON.stringify(out.drive.map(o => [o.speed, o.swing])));
    if (out.wall) t.check("Lakewood, backed up to a shopfront: a normal angle on the car (≤ 45°), whole on screen", out.wall.pitch <= 45 && out.wall.inside, JSON.stringify(out.wall));
    if (out.roll) t.check("Lakewood, rolling along the shopfronts at ~20 mph: never a top-down (≤ 45°)", out.roll.every(o => o.pitch <= 45), JSON.stringify(out.roll));
  },
};
