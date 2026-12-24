// 🪶 Lighter for every phone, looking the same (ci/smooth): the towns' sign sheets are packed on the graphics card
// (core/packtex.js) — a quarter of the memory, the letters unchanged — and a device that can't keeps the plain sheet; a model of
// many plain-painted parts is one draw (core/onedraw.js), the same pixels.
module.exports = {
  name: "smooth", fast: false, viewport: { width: 640, height: 360 }, query: "&enable=foot,town,homes,highwaylook,exits&onedraw=1&seasonDate=2026-11-16T12:00",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    // ── the packing itself: a sheet of coloured letters, plain against packed, read back from the graphics card ──
    const P = await t.L(`Promise.all([import("three"), import("./js/core/packtex.js")]).then(async ([T, M]) => {
      const R = __lulu3d.renderer, N = 256, out = {};
      const sheet = () => { const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"); [["#4A148C", "#F8BBD0"], ["#1565C0", "#FFE082"], ["#FFFDF0", "#2E7D32"], ["#C62828", "#FFFFFF"]].forEach(([bg, fg], i) => { g.fillStyle = bg; g.beginPath(); g.roundRect(2, i * 64 + 2, 250, 58, 10); g.fill(); g.fillStyle = fg; g.font = "700 30px Arial"; g.textAlign = "center"; g.fillText("BAGEL " + i + " " + "RQWM"[i], 128, i * 64 + 42); });
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshStandardMaterial({ map: t, emissiveMap: t }); };
      const read = map => { const rt = new T.WebGLRenderTarget(N, N), sc = new T.Scene(), cam = new T.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -1, 1), m = new T.ShaderMaterial({ uniforms: { t: { value: map } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 u; uniform sampler2D t; void main(){ vec4 c = textureLod(t, u, 0.0); gl_FragColor = vec4(pow(c.rgb, vec3(1.0 / 2.2)) * step(0.4, c.a), 1.0); }" }), q = new T.Mesh(new T.PlaneGeometry(1, 1), m); sc.add(q); const p = R.getRenderTarget(), b = new Uint8Array(N * N * 4); R.setRenderTarget(rt); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, N, N, b); R.setRenderTarget(p); rt.dispose(); m.dispose(); q.geometry.dispose(); return b; };
      const a = read(sheet().map);
      for (const [kind, ext] of [["astc", "WEBGL_compressed_texture_astc"], ["bptc", "EXT_texture_compression_bptc"]]) { if (!R.extensions.has(ext)) { out[kind] = null; continue; }
        const m = sheet(), c = m.map.image, H = M.packSheet(m, R, { kind }); const ok = await H.ready, b = read(m.map); let e = 0, far = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); e += d * d; if (d > 60) far++; } out[kind] = { ok, state: H.state, rms: Math.sqrt(e / a.length), far: far / a.length, both: m.map === m.emissiveMap, comp: !!m.map.isCompressedTexture, canvas: c.width, bytes: m.map.mipmaps.reduce((s, q) => s + q.data.length, 0) }; m.map.dispose(); }
      // a device without the formats, and a town left before the worker is done
      const m = sheet(), was = m.map, H = M.packSheet(m, { extensions: { has: () => false } }); out.none = { ok: await H.ready, state: H.state, same: m.map === was && was.image.width === N };
      const m2 = sheet(), was2 = m2.map, H2 = M.packSheet(m2, R); H2.dispose(); out.left = { ok: await H2.ready, same: m2.map === was2 }; return out; })`);
    for (const k of ["astc", "bptc"]) { const r = P[k]; if (!r) { t.check(`${k}: this browser has it`, false); continue; }
      t.check(`${k}: packed, the canvas let go, a byte a pixel`, r.ok && r.comp && r.both && r.canvas === 1 && r.bytes < 256 * 256 * 1.4, JSON.stringify(r));
      t.check(`${k}: the letters are the same picture, the right way up (rms ${r.rms.toFixed(2)} of 255)`, r.rms < 6 && r.far < 0.004, JSON.stringify(r)); }
    t.check("no such format: the plain sheet stays", !P.none.ok && P.none.state === "plain" && P.none.same, JSON.stringify(P.none)); t.check("left before it was done: nothing changes over", !P.left.ok && P.left.same, JSON.stringify(P.left));
    // ── in the game ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    // ── her car in one draw (core/onedraw.js): the same frozen frame part by part | in one ──
    await t.frames(50);
    const AB = `import("./js/core/onedraw.js").then(m => { const ctx = __lulu3d.ctx, R = __lulu3d.renderer, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; ctx.hold = 1;
      const shot = on => { m.oneDrawOn(on); R.render(ctx.scene, ctx.camera); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return { b, n: R.info.render.calls }; };
      const cmp = (x, y) => { let n = 0; for (let i = 0; i < x.length; i += 4) if (Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])) > 8) n++; return n; };
      const a = shot(false), b = shot(true), out = { px: W * H, off: a.n, on: b.n, diff: cmp(a.b, b.b) };
      // the garage repaints it, a brake light comes on, a wheel is gone: the one draw shows it the same frame
      const car = ctx.car.obj, body = [], wheels = []; car.traverse(o => { if (o.isMesh && o.material.name === "Body") body.push(o.material); if (/^Wheel_R/.test(o.name) && !o.isMesh) wheels.push(o); }); const c0 = body.map(m => m.color.getHex()), e0 = body.map(m => m.emissive.getHex());
      body.forEach(m => m.color.set("#00c853")); const g1 = shot(true), g0 = shot(false); body.forEach(m => m.emissive.set("#803000")); const h1 = shot(true), h0 = shot(false); wheels.forEach(w => { w.visible = false; }); const w1 = shot(true), w0 = shot(false);
      Object.assign(out, { painted: cmp(b.b, g1.b), paintDiff: cmp(g0.b, g1.b), glows: cmp(g1.b, h1.b), glowDiff: cmp(h0.b, h1.b), gone: cmp(h1.b, w1.b), goneDiff: cmp(w0.b, w1.b), wheels: wheels.length });
      body.forEach((m, i) => { m.color.setHex(c0[i]); m.emissive.setHex(e0[i]); }); wheels.forEach(w => { w.visible = true; }); m.oneDrawOn(true); let masks = 0; car.traverse(o => { if (o.isMesh && o.layers.mask !== 1) masks++; }); out.masks = masks; ctx.hold = 0; return out; })`;
    const C = await t.L(AB), few = Math.ceil(C.px * 0.0002);
    t.check(`her car is one draw: ${C.off} → ${C.on} draws, ${C.diff} of ${C.px} pixels differ`, C.off - C.on >= 30 && C.diff <= few, JSON.stringify(C));
    t.check("a new colour, a glow, a missing wheel show in the one draw the same frame", C.painted > 100 && C.glows > 100 && C.wheels > 0 && C.gone > 0 && C.paintDiff <= few && C.glowDiff <= few && C.goneDiff <= few, JSON.stringify(C));
    t.check("outside the draw every real part is as it was (its layer: raycasts, copies, the shadow)", C.masks === 0);
    await g(`(ctx.town.load("midwood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood's models", 120000)) return;
    await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`); if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000)) return;
    await t.until(`__lulu3d.ctx.town.debug.S.T.sheet.state !== "packing"`, "the sheet is packed", 60000);
    const S = await g(`(() => { const T = ctx.town.debug.S.T, m = T.ground[3].material; return { state: T.sheet.state, w: m.map.image.width, comp: !!m.map.isCompressedTexture, both: m.emissiveMap === m.map }; })()`);
    t.check("Midwood's 2048 sheet stands packed", S.state === "packed" && S.comp && S.both && S.w === 2048, JSON.stringify(S));
    await t.frames(5);
    // on foot: Lulu herself, the parked car
    await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000); await t.frames(60);
    const Ft = await t.L(`import("./js/core/onedraw.js").then(m => { const ctx = __lulu3d.ctx, R = __lulu3d.renderer, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; ctx.hold = 1; const shot = on => { m.oneDrawOn(on); R.render(ctx.scene, ctx.camera); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return { b, n: R.info.render.calls }; }; const a = shot(false), b = shot(true); ctx.hold = 0; let n = 0; for (let i = 0; i < a.b.length; i += 4) if (Math.max(Math.abs(a.b[i] - b.b[i]), Math.abs(a.b[i + 1] - b.b[i + 1]), Math.abs(a.b[i + 2] - b.b[i + 2])) > 8) n++; let skinned = 0; ctx.scene.children.forEach(o => { if (o.name === "OneDraw" && o.isSkinnedMesh) skinned++; }); return { px: W * H, off: a.n, on: b.n, diff: n, skinned }; })`);
    t.check(`on foot: ${Ft.off} → ${Ft.on} draws, ${Ft.diff} pixels differ (Lulu, skeleton and all, is one)`, Ft.off - Ft.on >= 8 && Ft.diff <= Math.ceil(Ft.px * 0.0002), JSON.stringify(Ft));
    // ── one table for everybody, sent once a picture, before its first draw ──
    const Up = await t.L(`(async () => { const L3 = __lulu3d, R = L3.renderer, gl = R.getContext(), log = [], P = {}, m = await import("./js/core/onedraw.js");
      for (const n of ["texSubImage2D", "texImage2D", "texStorage2D"]) { P[n] = gl[n]; gl[n] = (...a) => { const d = a[a.length - 1]; if (d instanceof Float32Array && a.includes(8)) log.push("up"); return P[n].apply(gl, a); }; } for (const n of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) { P[n] = gl[n]; gl[n] = (...a) => { log.push("draw"); return P[n].apply(gl, a); }; }
      const rows = []; for (let i = 0; i < 6; i++) { log.length = 0; R.render(L3.ctx.scene, L3.ctx.camera); rows.push([log.filter(x => x === "up").length, log.indexOf("up") < log.indexOf("draw"), log.filter(x => x === "draw").length]); } for (const n in P) gl[n] = P[n]; const s = m.oneDrawInfo(); return { rows, shown: s.stats.filter(x => x.live).length, r: s.rows, of: s.of, on: m.SWITCH.on }; })()`);
    t.check(`the table goes over once a picture, before the first draw (${Up.shown} models, ${Up.r} parts)`, Up.rows.every(r => r[0] === 1 && r[1] && r[2] > 20) && Up.shown > 2, JSON.stringify(Up));
    t.check("one draw a model is OFF for players until a phone says it's faster", Up.on === false);
    // ── two sheets ready together change over in two pictures ──
    const Tw = await t.L(`Promise.all([import("three"), import("./js/core/packtex.js")]).then(async ([T, M]) => { const R = __lulu3d.renderer, o = R.initTexture, at = []; let f = 0, go = true; const tick = () => { f++; if (go) requestAnimationFrame(tick); }; requestAnimationFrame(tick); R.initTexture = x => { if (x.isCompressedTexture) at.push(f); return o.call(R, x); };
      const mk = () => { const c = document.createElement("canvas"); c.width = c.height = 64; c.getContext("2d").fillRect(0, 0, 64, 64); return M.packSheet(new T.MeshStandardMaterial({ map: new T.CanvasTexture(c) }), R); }, H = [mk(), mk(), mk()]; await Promise.all(H.map(h => h.ready)); go = false; R.initTexture = o; H.forEach(h => h.dispose()); return at; })`);
    t.check("three sheets packed together: never two change over in one frame", Tw.length === 3 && new Set(Tw).size === 3, JSON.stringify(Tw));
    // nobody makes a big plain canvas sheet again without saying why
    const big = await g(`(() => { const seen = new Set(), o = []; ctx.scene.traverse(n => { for (const m of [].concat(n.material || [])) for (const k of ["map", "emissiveMap", "alphaMap", "normalMap", "roughnessMap"]) { const x = m[k]; if (!x || seen.has(x) || x.isCompressedTexture || x.isRenderTargetTexture || !x.image) continue; seen.add(x); if (x.image.width * x.image.height >= 1024 * 1024) o.push((n.name || m.name || n.type) + " " + x.image.width + "x" + x.image.height); } }); return o; })()`);
    t.check("no plain texture of 1024 × 1024 or more in the scene (pack it: core/packtex.js)", !big.length, big.join(" · "));
    // ── a phone that can't make its shader: the real parts are drawn, nobody is invisible ──
    const n0 = await g(`(L3.renderer.render(ctx.scene, ctx.camera), L3.renderer.info.render.calls)`); await t.L(`import("./js/core/onedraw.js").then(m => m.oneDrawSpoil())`); await t.until(`(import("./js/core/onedraw.js").then(m => { window.__od = m.oneDrawInfo(); }), window.__od && window.__od.failed !== null)`, "the broken shader is noticed", 60000);
    const Sp = await g(`(() => { L3.renderer.render(ctx.scene, ctx.camera); let masks = 0, one = 0; ctx.scene.traverse(o => { if (o.isMesh && o.layers.mask === 0) masks++; if (o.name === "OneDraw" && o.visible) one++; }); return { on: window.__od.on, was: ${n0}, now: L3.renderer.info.render.calls, masks, one }; })()`);
    t.check(`its shader fails → off for the session, the real parts are drawn (${Sp.was} → ${Sp.now} draws)`, !Sp.on && Sp.masks === 0 && Sp.one === 0 && Sp.now >= Sp.was + 8, JSON.stringify(Sp));
    for (let i = t.errors.length - 1; i >= 0; i--) if (/OneDraw/.test(t.errors[i]) && /'spoilt' : syntax error/.test(t.errors[i])) t.errors.splice(i, 1);     // (the spoilt shader IS the test; any other error still counts)
  },
};
