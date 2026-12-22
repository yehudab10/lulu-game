// 🪶 Lighter for every phone, looking the same (ci/smooth): the towns' sign sheets are packed on the graphics card
// (core/packtex.js) — a quarter of the memory, the letters unchanged — and a device that can't keeps the plain sheet.
module.exports = {
  name: "smooth", fast: false, viewport: { width: 640, height: 360 }, query: "&enable=foot,town,homes,highwaylook,exits&seasonDate=2026-11-16T12:00",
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
    await g(`(ctx.town.load("midwood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood's models", 120000)) return;
    await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`); if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000)) return;
    await t.until(`__lulu3d.ctx.town.debug.S.T.sheet.state !== "packing"`, "the sheet is packed", 60000);
    const S = await g(`(() => { const T = ctx.town.debug.S.T, m = T.ground[3].material; return { state: T.sheet.state, w: m.map.image.width, comp: !!m.map.isCompressedTexture, both: m.emissiveMap === m.map }; })()`);
    t.check("Midwood's 2048 sheet stands packed", S.state === "packed" && S.comp && S.both && S.w === 2048, JSON.stringify(S));
    await t.frames(5);
    // nobody makes a big plain canvas sheet again without saying why
    const big = await g(`(() => { const seen = new Set(), o = []; ctx.scene.traverse(n => { for (const m of [].concat(n.material || [])) for (const k of ["map", "emissiveMap", "alphaMap", "normalMap", "roughnessMap"]) { const x = m[k]; if (!x || seen.has(x) || x.isCompressedTexture || x.isRenderTargetTexture || !x.image) continue; seen.add(x); if (x.image.width * x.image.height >= 1024 * 1024) o.push((n.name || m.name || n.type) + " " + x.image.width + "x" + x.image.height); } }); return o; })()`);
    t.check("no plain texture of 1024 × 1024 or more in the scene (pack it: core/packtex.js)", !big.length, big.join(" · "));
  },
};
