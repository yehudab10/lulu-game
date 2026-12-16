// 🔎 lookpass3 — THE ROOM CAMERA (ci/lookpass3-roomcam), a phone upright + sideways:
//   (2) a house's first frame looks INTO the room from its normal distance (it sat 0.9 m behind her, straight down on her
//       head, the front wall pinning it) — homes' def has Ima's cut-away front (cam.open);
//   (7) in the shul's lobby, at the memorial board, the lens stands back past the low partition (it was merged into the
//       shell: the lens sat 0.6 m behind her) — the partition fades as a near piece, its little lights with it;
//   (3) a person nearer the lens than her who'd stand over half the picture cov goes for the frame — not the one she faces;
//   (6) stopped facing a wall within a metre, the camera eases round to the open side — slowly, no snap, the side picked
//       once; walking along a wall moves nothing.
// LP3_SHOTS=1 → pictures of the wall walk in 3d/docs/qa/lookpass3-raw/.
const fs = require("fs");
const path = require("path");
const { make, W } = require("../lib/sweepplaces.js");
const SHOTS = process.env.LP3_SHOTS ? path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass3-raw") : null;

module.exports = {
  name: "lookpass3roomcam",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const S = make(t), g = t.game;
    if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
    const pic = async name => { if (!SHOTS) return; await t.L(`(__lulu3d.realFrame && __lulu3d.realFrame(), 0)`); await t.page.screenshot({ path: path.join(SHOTS, `lp3-roomcam-${name}.png`) }); };
    const size = async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); };
    const inRoom = id => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`, `inside ${id}`, 60000);
    const out = async () => { if (await g(`!!(window.__interiors && __interiors.room)`)) { await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out", 30000); } await S.onFoot(); await W.reset(t); };
    const cam = () => g(`(() => { const r = __interiors.room, c = r.set.camera.position, L = r.lulu.obj.position; return { hd: +Math.hypot(c.x - L.x, c.z - L.z).toFixed(2), up: +(c.y - L.y).toFixed(2), yaw: ctx.cam.free.yaw }; })()`);
    await W.install(t);
    if (!await S.start()) return;
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);

    // ── (2) a house's first frame ──
    if (!await S.town("midwood")) return;
    await S.onFoot(); await t.frames(20);
    const k = await g(`(() => { const H = ctx.homes.homes(), F = ctx.foot.debug.F; let best = -1, bd = 1e9; H.forEach((h, i) => { const d = h.door || h; if (d.x == null) return; const dd = Math.hypot(d.x - F.pos.x, d.z - F.pos.z); if (dd > 25 && dd < bd) { bd = dd; best = i; } }); return best; })()`);
    for (const [w, h, shape] of [[390, 844, "upright"], [844, 390, "sideways"]]) {
      await size(w, h);
      if (!await g(`ctx.homes.enter(${k}, "guest", "door")`) || !await inRoom("home")) { t.check(`${shape}: into a house`, false); continue; }
      await t.frames(30);
      const c = await cam();
      t.check(`${shape}: a house's first frame stands back into the room (${c.hd} m behind her, ≥ 1.5) and no steeper than at Ima's (${c.up} m up, ≤ 2.75)`, c.hd >= 1.5 && c.up <= 2.75, JSON.stringify(c));
      await pic(`house-first-${shape}`);
      await out();
    }
    await size(390, 844);

    // ── (7) the shul's lobby at the memorial board ──
    if (!await S.town("lakewood")) return;
    await S.onFoot();
    await g(`(() => { const sp = ctx.shul.spot(); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
    await t.until(`__lulu3d.ctx.interiors.shul.ready()`, "the shul warmed", 60000);
    await g(`ctx.shul.enter()`);
    if (await inRoom("shul")) {
      for (const [w, h, shape] of [[390, 844, "upright"], [844, 390, "sideways"]]) {
        await size(w, h);
        // (her back to the memorial board, facing the women's entrance — where the lens was pinned)
        await g(`(() => { const r = __interiors.room, o = r.lulu.obj, sp = r.spots.door; o.position.x = 5.82; o.position.z = -1.69; o.rotation.y = Math.atan2(sp.x - 5.82, sp.z + 1.69); r.vel.set(0, 0, 0); ctx.cam.free.yaw = o.rotation.y; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
        await t.frames(60);
        const c = await cam();
        const lights = await g(`(() => { const V = __interiors.room.data.V; if (!V.segs) return { board: "merged", lights: "merged" }; const m = V.segs.p2a, mt = m.material; return { board: m.visible && !(mt.transparent && mt.opacity < 0.6), lights: V.memLights.visible }; })()`);
        t.check(`${shape}: at the memorial board the lens stands back past the partition (${c.hd} m, ≥ 1.4; ${c.up} m up)`, c.hd >= 1.4, JSON.stringify(c));
        t.check(`${shape}: …the memorial's little lights go with their board (${JSON.stringify(lights)})`, lights.board === lights.lights);
        await pic(`shul-board-${shape}`);
      }
      await size(390, 844);
    }
    await out();

    // ── (3) + (6) the Lakewood pizza place ──
    const d = (await S.findDoors()).find(d => d.name === "pizza");
    if (!d || await S.enter(d, "lakewood-pizza") !== true) { t.check("into the pizza place", false); return; }
    await t.frames(40);
    for (const [w, h, shape] of [[390, 844, "upright"], [844, 390, "sideways"]]) {
      await size(w, h);
      // (3) her somewhere the camera stands well back (≥ 2.4 m), then the eater moved beside the lens, off the line to her:
      //     nearer than her, covering over 9 % of the picture (or 45 % of its height) → gone for the frame
      let lens = 0;
      for (const [fx, fz, ry] of [[0.35, 0.6, Math.PI], [0.65, 0.6, Math.PI], [0.5, 0.5, Math.PI], [0.3, 0.5, Math.PI / 2], [0.7, 0.5, -Math.PI / 2]]) {
        await g(`(() => { const r = __interiors.room, B = r.bounds, o = r.lulu.obj; const p = { x: B.x0 + (B.x1 - B.x0) * ${fx}, z: B.z0 + (B.z1 - B.z0) * ${fz} }; r.collide(p, 0.32); o.position.x = p.x; o.position.z = p.z; o.rotation.y = ${ry}; r.vel.set(0, 0, 0); ctx.cam.free.yaw = ${ry}; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
        await t.frames(30);
        lens = await g(`(() => { const r = __interiors.room, c = r.set.camera.position, L = r.lulu.obj.position; return +Math.hypot(L.x - c.x, L.z - c.z).toFixed(2); })()`);
        if (lens >= 2.4) break;
      }
      // (stepped in along the side until he covers 11 % of the picture, or half its height with 5 % in view: the lens is wider +
      //  higher upright)
      let cov = 0;
      for (let m = 2.2; m >= 1.0; m -= 0.1) {
        cov = await g(`(() => { const r = __interiors.room, cam = r.set.camera, c = cam.position, L = r.lulu.obj.position, q = r.byId.eater.p.obj;
          const dx = L.x - c.x, dz = L.z - c.z, l = Math.hypot(dx, dz) || 1; window.__eat0 = window.__eat0 || { x: q.position.x, z: q.position.z };
          q.position.x = c.x + dx / l * ${m} + (-dz / l) * 0.45; q.position.z = c.z + dz / l * ${m} + (dx / l) * 0.45;
          cam.updateMatrixWorld(); let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
          for (const ex of [-0.25, 0.25]) for (const ez of [-0.25, 0.25]) for (const ey of [0, 1.75]) { const v = q.position.clone(); v.x += ex; v.z += ez; v.y += ey; v.project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
          const cl = a => Math.max(-1, Math.min(1, a)), cv = Math.max(0, cl(x1) - cl(x0)) * Math.max(0, cl(y1) - cl(y0)) / 4;
          return cv >= 0.11 || (cv >= 0.05 && (y1 - y0) / 2 >= 0.5) ? 1 : +cv.toFixed(3); })()`);
        if (cov === 1) break;
      }
      await t.frames(20);
      const a = await g(`+(__interiors.room.people.find(q => q.id === "eater").camA ?? 1).toFixed(2)`);
      t.check(`${shape}: a diner beside the lens, 0.45 m off the line to her (she's ${lens} m out; he's big on screen: ${cov === 1}) is gone for the frame (alpha ${a})`, lens >= 2.4 && cov === 1 && a < 0.2, String(a));
      await g(`(() => { const q = __interiors.room.byId.eater.p.obj; q.position.x = __eat0.x; q.position.z = __eat0.z; return true; })()`);
      await t.frames(20);
      const a2 = await g(`+(__interiors.room.people.find(q => q.id === "eater").camA ?? 1).toFixed(2)`);
      t.check(`${shape}: …back at his table, he's there again (alpha ${a2})`, a2 > 0.9);
    }
    // (3b) furniture: from six spots across the room, looking back at the door, nothing solid nearer than her fills over
    //      12 % of the picture (the chair + table across the bottom of an upright phone). Logged: the same with the new
    //      rule switched off (NEARFADE.big), to show what it catches.
    const worst = async () => {
      let w = { max: 0 };
      for (const [fx, fz] of [[0.25, 0.4], [0.5, 0.4], [0.75, 0.4], [0.25, 0.7], [0.5, 0.7], [0.75, 0.7]]) {
        await g(`(() => { const r = __interiors.room, B = r.bounds, o = r.lulu.obj, sp = r.spots.lulu || r.spots.door; const p = { x: B.x0 + (B.x1 - B.x0) * ${fx}, z: B.z0 + (B.z1 - B.z0) * ${fz} }; r.collide(p, 0.32); o.position.x = p.x; o.position.z = p.z; o.rotation.y = Math.atan2(sp.x - p.x, sp.z - p.z); r.vel.set(0, 0, 0); ctx.cam.free.yaw = o.rotation.y; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
        await t.frames(30);
        const m = await g(`__interiors.room.nearShareDebug()`);
        if (m.max > w.max) w = Object.assign({ at: [fx, fz] }, m);
      }
      return w;
    };
    for (const [w, h, shape] of [[390, 844, "upright"], [844, 390, "sideways"]]) {
      await size(w, h);
      await t.L(`import("./js/features/interiors/engine.js").then(m => (m.NEARFADE.big0 = m.NEARFADE.big, m.NEARFADE.big = 9, true))`);
      const off = await worst();
      await t.L(`import("./js/features/interiors/engine.js").then(m => (m.NEARFADE.big = m.NEARFADE.big0, true))`);
      const on = await worst();
      console.log(`   · ${shape}: the biggest solid piece nearer than her — without the rule ${JSON.stringify(off)}, with it ${JSON.stringify(on)}`);
      t.check(`${shape}: from six spots in the pizza shop, no solid piece nearer than her fills over 12 % of the picture (worst ${on.max})`, on.max <= 0.12, JSON.stringify(on));
    }
    // (6) walking along the right-hand wall: the camera's yaw doesn't move; then stopped facing it: it eases round, calmly
    const ad = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    for (const [w, h, shape] of [[390, 844, "upright"], [844, 390, "sideways"]]) {
      await size(w, h);
      const B = await g(`(() => { const B = __interiors.room.bounds; return { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1 }; })()`);
      const x = B.x1 - 0.45, z0 = B.z0 + 1.0, z1 = B.z1 - 1.4;
      await g(`(() => { const r = __interiors.room, o = r.lulu.obj; o.position.x = ${x}; o.position.z = ${z0}; o.rotation.y = 0; r.vel.set(0, 0, 0); ctx.cam.free.yaw = 0; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(20);
      let y0 = await g(`ctx.cam.free.yaw`), drift = 0;
      for (let i = 0; i <= 24; i++) {
        const z = z0 + (z1 - z0) * i / 24;
        await g(`(() => { const r = __interiors.room, o = r.lulu.obj; o.position.x = ${x}; o.position.z = ${z}; o.rotation.y = 0; r.vel.set(0, 0, 2.5); return true; })()`);
        await t.frames(2);
        drift = Math.max(drift, ad(await g(`ctx.cam.free.yaw`), y0));
        if (i === 12) await pic(`wall-along-${shape}`);
      }
      t.check(`${shape}: walking along the wall, the camera doesn't turn (${drift.toFixed(3)} rad)`, drift < 0.05);
      // stop mid-wall (away from the door), face the wall (her back to the room)
      await g(`(() => { const r = __interiors.room, o = r.lulu.obj; o.position.z = ${(B.z0 + B.z1) / 2}; o.rotation.y = Math.PI / 2; r.vel.set(0, 0, 0); ctx.cam.free.yaw = Math.PI / 2; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(2);
      await pic(`wall-face0-${shape}`);
      y0 = await g(`ctx.cam.free.yaw`);
      let prev = y0, step = 0, turned = 0;
      for (let i = 0; i < 60; i++) { await t.frames(2); const y = await g(`ctx.cam.free.yaw`); step = Math.max(step, ad(y, prev)); prev = y; turned = ad(y, y0); if (i === 20) await pic(`wall-face1-${shape}`); }
      await pic(`wall-face2-${shape}`);
      t.check(`${shape}: stopped facing the wall, the camera eases round to the open side (${turned.toFixed(2)} rad, ≥ 0.4)`, turned >= 0.4);
      t.check(`${shape}: …calmly: never more than 0.08 rad in two frames (${step.toFixed(3)})`, step <= 0.08);
      // (the ease swings the lens round: whatever furniture it brings to the lens fades — the pizza shop's chair)
      await t.frames(20);
      const sh = await g(`__interiors.room.nearShareDebug()`);
      t.check(`${shape}: …and no solid piece it swings to the lens fills over 12 % of the picture (${sh.max})`, sh.max <= 0.12, JSON.stringify(sh));
      // held: a step back from the wall keeps the same side, no swing back
      const yh = await g(`ctx.cam.free.yaw`);
      await g(`(() => { const r = __interiors.room, o = r.lulu.obj; o.position.x -= 0.5; return true; })()`);
      await t.frames(30);
      t.check(`${shape}: …and holds there as she steps back (${ad(await g(`ctx.cam.free.yaw`), yh).toFixed(3)} rad)`, ad(await g(`ctx.cam.free.yaw`), yh) < 0.05);
    }
  },
};
