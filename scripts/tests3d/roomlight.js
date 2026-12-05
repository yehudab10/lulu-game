// 🕯️ ROOMS YOU CAN SEE IN (ci/nightlight, round 2 — the coordinator: "the bar: near-black walls and ceiling, Lulu a dark
// shape"). Every walk-in room on the interiors engine is moody but readable on a phone: Lulu's own average brightness and
// the room's (the walls she's looking at) are above a floor, on LOW and MEDIUM, in the bar, the school, the precinct and a
// house at night. Pictures (--shots): 3d-roomlight-*.png. Numbers: "roomlight" lines in the log.
const FLOOR = { lulu: 0.12, room: 0.12 };

module.exports = {
  name: "roomlight",
  viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,homes,foot,atmos,law,casino,lanes,storefronts,airport,discover",
  fast: false,          // (it reads the picture back)
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const quality = q => t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = ${JSON.stringify(q)}; __lulu3d.ctx.applySettings(); return __lulu3d.ctx.gfx.tier; })`);
    await t.L(`(() => { const r = __lulu3d.renderer; const o = r.render.bind(r);
      r.render = (sc, c) => { o(sc, c); const W0 = window.__rlWant; if (!W0) return; window.__rlWant = null;
        const gl = r.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4);
        gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const lum = i => (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255, out = {};
        for (const k in W0) { const R = W0[k]; let s = 0, n = 0;
          const x0 = Math.max(0, Math.floor((R[0] * 0.5 + 0.5) * W)), x1 = Math.min(W - 1, Math.ceil((R[2] * 0.5 + 0.5) * W));
          const y0 = Math.max(0, Math.floor((R[1] * 0.5 + 0.5) * H)), y1 = Math.min(H - 1, Math.ceil((R[3] * 0.5 + 0.5) * H));
          for (let y = y0; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) { s += lum((y * W + x) * 4); n++; }
          out[k] = n ? +(s / n).toFixed(3) : null; }
        window.__rlOut = out; }; return true; })()`);
    // Lulu's body column (from her object) + the whole frame
    const measure = async () => {
      const R = await g(`(() => { const room = window.__interiors && window.__interiors.room, v = ctx.view; if (!room || !room.lulu || !v) return null;
        const cam = v.camera, V = cam.position.constructor, p = room.lulu.obj.position; cam.updateMatrixWorld();
        const right = new V().setFromMatrixColumn(cam.matrixWorld, 0), P = (x, y, z) => new V(x, y, z).project(cam);
        const a = P(p.x, p.y + 0.3, p.z), b = P(p.x, p.y + 1.4, p.z), c = P(p.x + right.x * 0.2, p.y + 0.8, p.z + right.z * 0.2);
        const cx = (a.x + b.x) / 2, w = Math.abs(c.x - cx) * 0.8, lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y), m = (hi - lo) * 0.1;
        return { lulu: [cx - w, lo + m, cx + w, hi - m], room: [-1, -0.6, 1, 1] }; })()`);
      if (!R) return null;
      await t.L(`(window.__rlOut = null, window.__rlWant = ${JSON.stringify(R)}, true)`);
      await t.until(`window.__rlOut != null`, "…a frame drawn", 15000);
      return t.L(`window.__rlOut`);
    };
    const shoot = async label => {
      for (const q of ["low", "medium"]) {
        await quality(q); await t.frames(20);
        const m = await measure();
        console.log("roomlight", label, q, JSON.stringify(m));
        await t.shot(`${label}-${q}`);
        if (q === "low") t.check(`${label}: the room's darker corners are on (a soft vignette over the picture, no draw call)`, await t.L(`(document.getElementById("roomVignette") || {}).style?.opacity === "1"`));
        t.check(`${label} on ${q.toUpperCase()}: Lulu reads (${m && m.lulu} ≥ ${FLOOR.lulu}) and so does the room (${m && m.room} ≥ ${FLOOR.room})`, !!m && m.lulu >= FLOOR.lulu && m.room >= FLOOR.room, JSON.stringify(m));
      }
    };
    const inRoom = id => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready${id ? ` && window.__interiors.room.def.id === ${JSON.stringify(id)}` : ""}`, `inside ${id || "the room"}`, 90000);
    const leave = async () => { await g(`(window.__interiors.room && window.__interiors.room.leave ? window.__interiors.room.leave() : 0, true)`); await t.frames(30); await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, true)`); await t.frames(10); };

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a run")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.atmos.debug.time(ctx.daytime.clockFor(22)), ctx.atmos.debug.freeze(true), true)`);
    await t.L(`__lulu3d.H && __lulu3d.H.hideBanner && __lulu3d.H.hideBanner()`);

    for (const id of ["bar", "school", "police", "lanes", "casino"]) {
      await step(id, async () => {
        if (!await g(`!!(ctx.interiors.${id} && ctx.interiors.${id}.enter)`)) { console.log("roomlight: no", id); return; }
        await g(`(ctx.interiors.${id}.enter({ exit: () => { L3.setState("playing"); } }), true)`);
        if (!await inRoom(id)) return;
        await t.frames(60);
        await shoot(id);
        await leave();
      });
    }
    await step("house", async () => {
      await g(`ctx.town.load("lakewood")`);
      await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "lakewood models", 90000);
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.homes().length > 10`, "in lakewood", 60000)) return;
      await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000);
      // a shop first (the storefronts' one shared room)
      await t.until(`__lulu3d.ctx.storefronts.fronts().length > 0`, "lakewood's fronts", 30000);
      const fid = await g(`(ctx.storefronts.fronts().find(f => f.state === "open" && f.door) || {}).id || null`);
      if (fid) {
        const d = await g(`ctx.storefronts.fronts().find(f => f.id === ${JSON.stringify(fid)}).door`);
        await g(`(() => { const f = ctx.foot.pos; f.set(${d.x}, 0.05, ${d.z}); ctx.foot.obj.position.copy(f); return true; })()`);
        await t.frames(4);
        if (await g(`ctx.storefronts.enter(${JSON.stringify(fid)})`) && await inRoom(null)) { await t.frames(60); await shoot("shop"); }
        await g(`(window.__interiors.room && window.__interiors.room.leave ? window.__interiors.room.leave() : 0, true)`);
        await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "back on foot", 30000);
      }
      await g(`(() => { const h = ctx.homes.homes()[2], f = ctx.foot.pos; f.set(h.ap.x, 0.05, h.ap.z); ctx.foot.obj.position.copy(f); return true; })()`);
      await t.frames(3);
      await g(`ctx.homes.enter(2, "sneak", "door")`);
      if (!await inRoom(null)) return;
      await t.frames(60);
      await shoot("house");
    });
    await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(20);
    t.check("…and off again outside", await t.L(`(document.getElementById("roomVignette") || { style: { opacity: "0" } }).style.opacity !== "1"`));
    await quality("auto");
  },
};
