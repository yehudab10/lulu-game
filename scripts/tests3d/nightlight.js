// 🌙 NIGHT YOU CAN PLAY IN (ci/nightlight — night was a black screen with lit shop windows: Lulu a silhouette, the parked
// cars + the road black blobs). The night is READABLE and still clearly night, on the phone tiers (LOW + MEDIUM, 844×390):
//   1. Midwood's Avenue M at 10 pm, on foot: Lulu's own average brightness and the street's around her are above a floor,
//      and the sky is still dark (core/nightlight.js: the moonlit fill + the soft key that follows the camera)
//   2. the highway at 10 pm, driving: her car reads, the road ahead of it is lit by her headlights
//   3. at home (East 34th St) at 10 pm, on her porch: Lulu reads
//   4. dusk → night → dawn don't pop: the fill moves smoothly with the clock (no jump between two close hours)
// Pictures (--shots): 3d-nightlight-*.png. Numbers: "nightlight" lines in the log.
const Q = "&enable=town,world,foot,atmos,discover,life,homes,seasons,onegame,decor";
const FLOOR = { lulu: 0.09, ground: 0.1, car: 0.16, road: 0.1, skyMax: 0.12 };   // (before → after on LOW: Lulu 0.015 → 0.12, noon 0.19; her car 0.11 → 0.22)

module.exports = {
  name: "nightlight",
  viewport: { width: 844, height: 390 },
  query: Q,
  fast: false,          // (it reads the picture back: every frame drawn at full size)
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    const hour = async h => { await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(${h})), ctx.atmos.debug.freeze(true), true)`); await t.frames(12); };
    const quality = q => t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = ${JSON.stringify(q)}; __lulu3d.ctx.applySettings(); return __lulu3d.ctx.gfx.tier; })`);
    // the picture's brightness in a few regions (NDC rects), read right after a render (a WebGL canvas reads back black otherwise)
    await t.L(`(() => { const r = __lulu3d.renderer; const o = r.render.bind(r);
      r.render = (sc, c) => { o(sc, c); const W0 = window.__nlWant; if (!W0 || r.getRenderTarget() || r.getScissorTest()) return; window.__nlWant = null;      // (the picture itself: a room being made ready ahead draws one hidden pixel through here too, and all of it read 0)
        const gl = r.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4);
        gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const lum = i => (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255, out = {};
        for (const k in W0) { const R = W0[k]; let s = 0, n = 0;
          const x0 = Math.max(0, Math.floor((R[0] * 0.5 + 0.5) * W)), x1 = Math.min(W - 1, Math.ceil((R[2] * 0.5 + 0.5) * W));
          const y0 = Math.max(0, Math.floor((R[1] * 0.5 + 0.5) * H)), y1 = Math.min(H - 1, Math.ceil((R[3] * 0.5 + 0.5) * H));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { s += lum((y * W + x) * 4); n++; }
          out[k] = n ? +(s / n).toFixed(3) : null; }
        window.__nlOut = out; }; return true; })()`);
    // regions: a figure's body column at (x, z) from y0 to y1, half-width hw (m) · a ground patch around (x, z)
    const regions = spec => g(`(() => { const THREE_V = ctx.camera.position.constructor, cam = ctx.camera, out = {};
      cam.updateMatrixWorld(); const right = new THREE_V().setFromMatrixColumn(cam.matrixWorld, 0);
      const P = (x, y, z) => new THREE_V(x, y, z).project(cam);
      const S = ${JSON.stringify(spec)};
      for (const k in S) { const s = S[k];
        if (s.kind === "body") { const a = P(s.x, s.y0, s.z), b = P(s.x, s.y1, s.z), c = P(s.x + right.x * s.hw, (s.y0 + s.y1) / 2, s.z + right.z * s.hw);
          const cx = (a.x + b.x) / 2, w = Math.abs(c.x - cx) * 0.8, lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y), m = (hi - lo) * 0.1;
          out[k] = [cx - w, lo + m, cx + w, hi - m]; }
        else { const a = P(s.x, 0.1, s.z); out[k] = [a.x - 0.04, a.y - 0.04, a.x + 0.04, a.y + 0.04]; } }
      return out; })()`);
    const measure = async spec => {
      const R = await regions(spec);
      await t.L(`(window.__nlOut = null, window.__nlWant = ${JSON.stringify(R)}, true)`);
      await t.until(`window.__nlOut != null`, "…a frame drawn", 15000);
      const out = await t.L(`window.__nlOut`);
      out.sky = await g(`(() => { const c = ctx.world.sky.material.uniforms.top.value; return +((c.r * 0.3 + c.g * 0.59 + c.b * 0.11)).toFixed(3); })()`);
      out.night = await g(`+ctx.atmos.night.toFixed(2)`);
      return out;
    };
    const footSpec = () => g(`(() => { const p = ctx.foot.pos, cam = ctx.camera.position, dx = p.x - cam.x, dz = p.z - cam.z, d = Math.hypot(dx, dz) || 1, fx = dx / d, fz = dz / d;
      return { lulu: { kind: "body", x: p.x, z: p.z, y0: 0.25, y1: 1.45, hw: 0.2 },
        groundL: { kind: "ground", x: p.x + fx * 1.6 - fz * 1.8, z: p.z + fz * 1.6 + fx * 1.8 }, groundR: { kind: "ground", x: p.x + fx * 1.6 + fz * 1.8, z: p.z + fz * 1.6 - fx * 1.8 } }; })()`);
    const avg = (o, a, b) => +(((o[a] || 0) + (o[b] || 0)) / 2).toFixed(3);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a run")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.atmos.debug.weather && ctx.atmos.debug.weather("clear"), true)`);
    await setDate("2026-11-24T22:00");          // a Tuesday

    // ── 4. no pop at dusk / dawn: the night fill follows the clock smoothly ──
    await step("dusk and dawn", async () => {
      const seq = [];
      for (const h of [17.5, 18, 18.5, 19, 19.5, 20, 21, 22, 3, 4, 4.5, 5, 5.5, 6, 6.5, 7]) {
        await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(${h})), ctx.atmos.debug.freeze(true), true)`); await t.frames(3);
        seq.push(await g(`({ h: ${h}, k: +(ctx.nightlight ? ctx.nightlight.info().k : 0).toFixed(3), hemi: +ctx.lights.hemi.intensity.toFixed(3) })`));
      }
      let jump = 0;
      for (let i = 1; i < seq.length; i++) if (seq[i].h - seq[i - 1].h <= 1 && seq[i].h > seq[i - 1].h) jump = Math.max(jump, Math.abs(seq[i].k - seq[i - 1].k));
      console.log("nightlight dusk/dawn", JSON.stringify(seq));
      t.check(`the night fill comes up through dusk and goes at dawn with no jump (biggest step between close hours ${jump.toFixed(2)} ≤ 0.5)`, jump <= 0.5 && seq.find(s => s.h === 22).k > 0.9 && seq.find(s => s.h === 17.5).k < 0.1, JSON.stringify(seq.map(s => s.k)));
    });

    // ── 2. the highway at 10 pm, driving ──
    await step("highway", async () => {
      await hour(22);
      await g(`(ctx.car.vF = 22, true)`);
      await t.frames(60);
      for (const q of ["low", "medium"]) {
        await quality(q); await t.frames(20);
        const spec = await g(`(() => { const c = ctx.car.pos, h = ctx.car.h, fx = Math.sin(h), fz = Math.cos(h);
          return { car: { kind: "body", x: c.x, z: c.z, y0: 0.35, y1: 1.15, hw: 0.7 }, roadA: { kind: "ground", x: c.x + fx * 9, z: c.z + fz * 9 }, roadB: { kind: "ground", x: c.x + fx * 14, z: c.z + fz * 14 } }; })()`);
        const m = await measure(spec);
        console.log("nightlight highway", q, JSON.stringify(m));
        await t.shot(`highway-${q}`);
        t.check(`highway at 10 pm on ${q.toUpperCase()}: her car reads (${m.car} ≥ ${FLOOR.car}) and the road ahead is lit (${avg(m, "roadA", "roadB")} ≥ ${FLOOR.road}); still night (sky ${m.sky} ≤ ${FLOOR.skyMax})`,
          m.car >= FLOOR.car && avg(m, "roadA", "roadB") >= FLOOR.road && m.sky <= FLOOR.skyMax && m.night > 0.9, JSON.stringify(m));
      }
      await g(`(ctx.car.vF = 0, ctx.car.vx = ctx.car.vz = 0, true)`);
    });

    // ── 1. Midwood's Avenue M at 10 pm, on foot (nightlife's own night picture) ──
    await step("Avenue M", async () => {
      await g(`ctx.town.load("midwood")`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood models", 90000);
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood" && __lulu3d.ctx.storefronts.fronts().length > 0`, "in midwood", 60000)) return;
      await hour(22);
      // driving in town: her headlights on the street ahead (atmos' beam pool + the soft key)
      await t.L(`__lulu3d.H && __lulu3d.H.hideBanner && __lulu3d.H.hideBanner()`);
      await t.frames(20);
      {
        const spec = await g(`(() => { const c = ctx.car.pos, h = ctx.car.h, fx = Math.sin(h), fz = Math.cos(h);
          return { car: { kind: "body", x: c.x, z: c.z, y0: 0.35, y1: 1.15, hw: 0.7 }, roadA: { kind: "ground", x: c.x + fx * 9, z: c.z + fz * 9 }, roadB: { kind: "ground", x: c.x + fx * 14, z: c.z + fz * 14 } }; })()`);
        const m = await measure(spec);
        console.log("nightlight town-drive low", JSON.stringify(m), JSON.stringify(await g(`ctx.atmos.info ? (({ glows, pools }) => ({ glows, pools }))(ctx.atmos.info().lights || {}) : null`)));
        await t.shot("town-drive");
        t.check(`driving in Midwood at 10 pm: her car reads (${m.car} ≥ ${FLOOR.car}) and the street ahead is lit (${avg(m, "roadA", "roadB")} ≥ ${FLOOR.road})`, m.car >= FLOOR.car && avg(m, "roadA", "roadB") >= FLOOR.road, JSON.stringify(m));
      }
      await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
      await g(`ctx.storefronts.debug.shutters(true)`);
      // (the same spot as nightlife's picture: facing a run of shops, half shut, half open)
      const spot = await g(`(() => { const L = ctx.storefronts.debug.F.list.filter(f => f.shut && f.facade);
        let best = null; for (const f of L) { const near = L.filter(x => Math.hypot(x.facade.x - f.facade.x, x.facade.z - f.facade.z) < 26); const c = near.filter(x => x.shutDown).length, o = near.length - c; const s = Math.min(c, o) * 2 + near.length; if (!best || s > best.s) best = { s, f }; }
        const f = best.f; return { x: f.facade.x + f.nx * 11, z: f.facade.z + f.nz * 11, lx: f.facade.x, lz: f.facade.z }; })()`);
      await g(`(() => { const F = ctx.foot.pos; F.set(${spot.x}, 0.05, ${spot.z}); ctx.foot.vel.set(0, 0, 0); ctx.foot.obj.position.copy(F); const C = ctx.cam.free; C.yaw = Math.atan2(${spot.lx} - ${spot.x}, ${spot.lz} - ${spot.z}); C.pitch = 0.05; C.release && C.release(); return true; })()`);
      await t.L(`__lulu3d.H && __lulu3d.H.hideBanner && __lulu3d.H.hideBanner()`);
      await t.frames(30);
      for (const q of ["low", "medium"]) {
        await quality(q); await t.frames(20);
        const m = await measure(await footSpec());
        // (frame cost at night on this tier: the render's median ms over 60 frames + the draw calls — before / after numbers)
        const ms = await t.L(`(async () => { const r = __lulu3d.renderer, o = r.render; const L = []; let calls = 0;
          r.render = function (s, c) { const t0 = performance.now(); o.call(this, s, c); if (s === __lulu3d.ctx.scene) { L.push(performance.now() - t0); calls += r.info.render.calls; } };
          const f0 = __lulu3d.frames; while (__lulu3d.frames < f0 + 60) await new Promise(res => setTimeout(res, 30)); r.render = o;
          L.sort((a, b) => a - b); return { renderMed: +L[L.length >> 1].toFixed(2), calls: Math.round(calls / L.length), n: L.length }; })()`);
        console.log("nightlight avenue-m", q, JSON.stringify(m), "cost", JSON.stringify(ms));
        if (process.env.NL_DEBUG) console.log("nl-draws", q, JSON.stringify(await t.L(`(() => { const r = __lulu3d.renderer, C = __lulu3d.ctx, L = r.renderLists.get(C.scene, 0); const by = {};
          for (const k of ["opaque", "transmissive", "transparent"]) for (const it of (L[k] || [])) { if (!it || !it.object) continue; let a = it.object, n = ""; for (let i = 0; i < 5 && a && !n; i++) { n = a.name; a = a.parent; } n = (n || it.object.type) + "·" + (it.material && it.material.name || ""); by[n] = (by[n] || 0) + 1; }
          return Object.entries(by).sort((a, b) => b[1] - a[1]); })()`)));
        await t.shot(`avenue-m-${q}`);
        t.check(`Avenue M at 10 pm on ${q.toUpperCase()}: Lulu reads (${m.lulu} ≥ ${FLOOR.lulu}), the street around her too (${avg(m, "groundL", "groundR")} ≥ ${FLOOR.ground}), and it's still night (sky ${m.sky} ≤ ${FLOOR.skyMax})`,
          m.lulu >= FLOOR.lulu && avg(m, "groundL", "groundR") >= FLOOR.ground && m.sky <= FLOOR.skyMax && m.night > 0.9, JSON.stringify(m));
      }
      // the open shops' windows throw warm light on the pavement (one decal mesh, at night only, none for a shuttered shop)
      const glow = await g(`(() => { const G = ctx.storefronts.debug.F.glow; if (!G) return null; const m = new G.im.matrix.constructor(); let on = 0, off = 0;
        G.list.forEach((f, k) => { G.im.getMatrixAt(k, m); const lit = Math.abs(m.elements[0]) + Math.abs(m.elements[2]) > 0.01; if (lit) on++; else off++; if (lit === !!f.shutDown) on = -999; });
        return { on, off, visible: G.im.visible, opacity: +G.im.material.opacity.toFixed(2) }; })()`);
      t.check(`…the open shops' windows light the pavement in front of them, a shuttered one doesn't (${JSON.stringify(glow)})`, glow && glow.on > 0 && glow.visible && glow.opacity > 0.3);
      if (process.argv.includes("--shots")) {      // (a picture of a late shop's light on the pavement)
        const o = await g(`(() => { const f = ctx.storefronts.debug.F.glow.list.find(f => !f.shutDown); return f && { x: f.facade.x + f.nx * 9 + f.ux * 3, z: f.facade.z + f.nz * 9 + f.uz * 3, lx: f.facade.x, lz: f.facade.z }; })()`);
        if (o) {
          await g(`(() => { const F = ctx.foot.pos; F.set(${o.x}, 0.05, ${o.z}); ctx.foot.vel.set(0, 0, 0); ctx.foot.obj.position.copy(F); const C = ctx.cam.free; C.yaw = Math.atan2(${o.lx} - ${o.x}, ${o.lz} - ${o.z}); C.pitch = 0.25; C.release && C.release(); return true; })()`);
          await t.frames(30); await t.shot("shop-glow");
        }
      }
      if (process.argv.includes("--shots")) {      // (golden hour + blue hour, the same spot: before / after pictures)
        await quality("low");
        for (const [h, k] of [[18, "golden"], [20.1, "bluehour"], [4.3, "bluedawn"]]) { await hour(h); await t.frames(20); await t.shot(`avenue-m-${k}`); }
        await hour(22);
      }
      // …and she isn't lit like noon: at 10 pm she's darker than at noon (the night is still the night)
      await quality("low"); await hour(12); await t.frames(10);
      const noon = await measure(await footSpec());
      t.check("…by day the pavement glow is off", !(await g(`ctx.storefronts.debug.F.glow && ctx.storefronts.debug.F.glow.im.visible`)));
      await hour(22); await t.frames(10);
      const night = await measure(await footSpec());
      console.log("nightlight noon-vs-night", JSON.stringify({ noon, night }));
      t.check(`…still clearly night: Lulu at 10 pm (${night.lulu}) is darker than at noon (${noon.lulu})`, night.lulu < noon.lulu * 0.9, JSON.stringify({ noon, night }));
      await g(`(ctx.foot.active && ctx.foot.end("test"), true)`); await t.frames(6);
    });

    // ── 3. at home, on her porch at 10 pm ──
    await step("home", async () => {
      await g(`ctx.onegame.home({ via: "test" })`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "home on foot", 60000)) return;
      await hour(22);
      await t.L(`__lulu3d.H && __lulu3d.H.hideBanner && __lulu3d.H.hideBanner()`);
      await t.frames(30);
      for (const q of ["low", "medium"]) {
        await quality(q); await t.frames(20);
        const m = await measure(await footSpec());
        console.log("nightlight home", q, JSON.stringify(m));
        await t.shot(`home-${q}`);
        t.check(`at home at 10 pm on ${q.toUpperCase()}: Lulu reads (${m.lulu} ≥ ${FLOOR.lulu}), still night (sky ${m.sky})`, m.lulu >= FLOOR.lulu && m.sky <= FLOOR.skyMax, JSON.stringify(m));
      }
    });
    await quality("auto");
    await setDate(null);
  },
};
