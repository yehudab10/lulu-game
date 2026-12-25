// 🛞 A PASSING CAR'S WHEEL IS ONE DRAW (ci/glowup6; core/onedraw.js › oneWheels): every kind of traffic, beside a plain copy of the same model in the same paint:
// fewer draws, the same picture near by, the same picture as its far copy (which takes each part of a wheel in its own paint), the wheels still turn; two cars of one kind share one shape.
module.exports = {
  name: "onewheel", viewport: { width: 480, height: 222 }, query: "&enable=town", save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    const r = await t.L(`Promise.all([import("./js/traffic.js"), import("./js/models.js"), import("./js/lod.js")]).then(([T, M, L]) => { const ctx = __lulu3d.ctx, H = ctx.THREE, R = ctx.renderer, tr = ctx.traffic, out = [];
      const sc = new H.Scene(); sc.add(new H.HemisphereLight("#ffffff", "#667788", 2)); const sun = new H.DirectionalLight("#ffffff", 2); sun.position.set(3, 5, 2); sc.add(sun); const cam = new H.PerspectiveCamera(35, 1, 0.1, 100), rt = new H.WebGLRenderTarget(128, 128), px = new Uint8Array(128 * 128 * 4);
      const shot = o => { sc.add(o); o.updateMatrixWorld(true); cam.position.set(5.5, 1.6, 5.5); cam.lookAt(0, 0.6, 0); const was = R.getRenderTarget(); R.setRenderTarget(rt); R.clear(); const c0 = R.info.render.calls; (ctx.rawRender || R.render).call(R, sc, cam); R.readRenderTargetPixels(rt, 0, 0, 128, 128, px); R.setRenderTarget(was); sc.remove(o); return px.slice(); };
      const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return n; }, meshes = o => { let n = 0; o.traverse(x => { if (x.isMesh && x.visible) n++; }); return n; };
      for (const [k, spec] of Object.entries(T.KINDS)) { const key = spec.model || k; if (!M.models[key]) continue; const keepColors = spec.colors, keepPool = tr.pool[k]; tr.pool[k] = []; spec.colors = spec.colors || (spec.paint ? { Paint: "#2E7D32" } : null); let c, c2; try { c = tr.make(k); c2 = tr.make(k); } finally { tr.pool[k] = keepPool || []; }
        const plain = M.cloneWithColors(M.models[key], spec.colors), W = c.wheels.map(w => w.children.filter(x => x.name === "OneWheel").length), same = c.wheels.length > 0 && c2.wheels[0].children[0] && c.wheels[0].children[0].geometry === c2.wheels[0].children[0].geometry;
        for (const w of [...c.wheels, ...M.findNodes(plain, "Wheel_")]) { w.rotation.order = "YXZ"; w.rotation.x = 0.7; } const A0 = shot(c.obj), near = diff(A0, shot(plain)), seen = diff(A0, shot(new H.Group())), wh = (() => { for (const w of c.wheels) w.visible = false; const d = diff(A0, shot(c.obj)); for (const w of c.wheels) w.visible = true; return d; })(), n = [meshes(plain), meshes(c.obj)];
        const pl = L.farLod(plain); for (const w of [...c.wheels, ...M.findNodes(plain, "Wheel_")]) w.rotation.x = 0; c.lod.set(true); pl.set(true); const far = diff(shot(c.obj), shot(plain)), fars = [c.lod.on, pl.on]; c.lod.dispose(); c2.lod.dispose(); pl.dispose(); spec.colors = keepColors; out.push({ k, seen, wh, near, far, fars, n, one: W.filter(Boolean).length, wheels: W.length, same }); }
      rt.dispose(); return out; })`);
    console.log("   " + r.map(q => `${q.k} ${q.n[0]}→${q.n[1]} car ${q.seen} dots, wheels ${q.wh}, near ${q.near} far ${q.far}`).join(" · "));
    const M = r.filter(q => q.one); t.check("most kinds have wheels in one piece", M.length >= 3, `${M.length} of ${r.length}`);
    t.check("the pictures do show a car and its wheels", M.every(q => q.seen > 400 && q.wh > 20), M.map(q => `${q.seen}/${q.wh}`).join(" · "));
    t.check("near by: the same picture (at most 8 dots of 16,384 differ: fewer than the smallest wheel shows)", M.every(q => q.near <= 8), M.map(q => q.k + " " + q.near).join(" · ")); t.check("far off: the same picture", M.every(q => q.far <= 8), M.map(q => q.k + " " + q.far).join(" · "));
    t.check("fewer things to draw", M.every(q => q.n[1] <= q.n[0] - q.one), M.map(q => q.n.join("→")).join(" · ")); t.check("two of a kind share the wheel", M.every(q => q.same));
  },
};
