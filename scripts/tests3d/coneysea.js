// 🌊 THE SEA AT CONEY ISLAND and what it costs (core/sea.js, ci/coney-water). THE PROMISE: one draw, at most 1,300 triangles, one picture of 128 × 128, no more reads of it than said
// here, and no dearer for the chip than the lit sheet with a picture on it that lay there before (drawn at the same spot, one after the other, on every tier). And: it comes and goes on
// the sand, nothing jumps when its clock goes round, the calm setting makes it slower and smaller, there's no line at the horizon.
// (fast: false — it measures pictures. SMOKE3D_FAST is of no use here.)
module.exports = {
  name: "coneysea", fast: false, viewport: { width: 640, height: 360 },
  query: "&enable=town,useit,foot,homes,atmos,coney,interiors",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, tiers = (process.env.CS_TIERS || "low,high").split(",");
    for (const tier of tiers) {
      await t.page.addInitScript(q => localStorage.setItem("lulu3dSave", JSON.stringify({ settings: { quality: q, calm: false } })), tier);
      if (!await t.boot()) return;
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: 6 }), true)`);
      await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = v), true)`);
      if (!await t.until(`window.__go != null && __lulu3d.ctx.coney.debug.shore.S.sea`, tier + ": in Coney Island", 180000)) return;
      const S = "ctx.coney.debug.shore.S", at = async (x, y, z, X, Y, Z) => { await g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + 8, 0, o.z + 100); F.lulu.obj.position.copy(F.pos); window.__cin = [[o.x + ${x}, ${y}, o.z + ${z}], [o.x + ${X}, ${Y}, o.z + ${Z}]]; if (!window.__fr) { window.__fr = 1; const v = a => ctx.camera.position.clone().fromArray(a); ctx.foot.addFrame(() => window.__cin ? { from: v(window.__cin[0]), look: v(window.__cin[1]), fov: 58, rate: 600 } : null); } return true; })()`); await t.frames(8); };
      await at(10, 2.4, 140, -4, 0.4, 165);
      const m = await g(`(() => { const all = []; ctx.coney.root().traverse(o => { if (/^Coney_(sea|foam)/.test(o.name)) all.push(o); }); const o = all[0], M = o.material, r = L3.renderer, p = r.properties.get(M).currentProgram, tex = Object.values(M.uniforms).map(u => u.value).filter(x => x && x.isTexture && x.name === "sea"); return { n: all.length, tris: o.geometry.index.count / 3, reads: (M.fragmentShader.match(/texture(2D|Lod|Grad)\\(uN/g) || []).length, fine: !!M.defines.FINE, tex: tex.map(x => x.image.width + "x" + x.image.height), ok: !p.diagnostics }; })()`);
      t.check(`${tier}: one sheet, ≤ 1,300 triangles, one small picture, its shader builds`, m.n === 1 && m.tris <= 1300 && m.tex.join() === "128x128" && m.ok && m.fine === (tier !== "low") && m.reads <= 4, JSON.stringify(m));
      // only the water, nothing else in the picture (its own layer: steadier than the whole place), from three spots, in turn: nothing, the sea, what lay there before (the lit sheet, its strips of foam, the wet sand)
      const cost = await t.L(`import("three").then(THREE => { const L3 = window.__lulu3d, ctx = L3.ctx, r = L3.renderer, gl = r.getContext(), cam = ctx.camera, sea = ctx.coney.debug.shore.S.sea.mesh, low = ${tier === "low"}, px = new Uint8Array(4), o = ctx.coney.origin, trash = [];
        const V = { edge: [[4, 1.5, 146], [40, 0.1, 156]], pierend: [[-57, 2.4, 211], [-20, 0, 260]], air: [[-90, 40, 110], [0, 0, 185]] }, G = new THREE.Group();
        const map = (a, b) => { const c = document.createElement("canvas"); c.width = c.height = 256; const q = c.getContext("2d"); q.fillStyle = "#d2dee4"; q.fillRect(0, 0, 256, 256); const m = new THREE.CanvasTexture(c); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(a, b); m.anisotropy = 4; m.colorSpace = "srgb"; trash.push(m); return m; };
        const flat = (w, d, z, y, m, f, ro) => { const g = new THREE.PlaneGeometry(w, d, 60, 16); g.rotateX(-Math.PI / 2); g.translate(0, y, z); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.5), 3)); Object.assign(m, { polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f }); const q = new THREE.Mesh(g, m); q.receiveShadow = !low; q.renderOrder = ro; G.add(q); trash.push(g, m); };
        flat(4000, 1500, 898, 0.06, new THREE.MeshStandardMaterial({ map: map(130, 50), vertexColors: true, roughness: 0.24, metalness: 0.08 }), -2, 0);
        for (let k = 0; k < (low ? 1 : 3); k++) flat(2400, 3 + k * 0.8, 149.5 + k * 4.2, 0.076 + k * 0.003, new THREE.MeshBasicMaterial({ map: map(60, 1), transparent: true, depthWrite: false, opacity: 0.8 }), -8, 2);
        if (!low) flat(2400, 11, 145.5, 0.05, new THREE.MeshStandardMaterial({ map: map(180, 4), roughness: 0.55 }), -1, 0);
        sea.parent.add(G); G.updateMatrixWorld(true); const all = [], on = q => { all.push([q, q.layers.mask]); }; ctx.scene.traverse(q => { if (q.isLight) { on(q); q.layers.enable(7); } }); on(sea); sea.layers.set(7); G.traverse(q => q.layers.set(7)); on(cam); cam.layers.set(7);
        const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), P = cam.position.clone(), Q = cam.quaternion.clone(), out = {}, set = k => { sea.visible = k === "sea"; G.visible = k === "old"; };
        for (const v in V) { cam.position.set(o.x + V[v][0][0], V[v][0][1], o.z + V[v][0][2]); cam.lookAt(o.x + V[v][1][0], V[v][1][1], o.z + V[v][1][2]); cam.updateMatrixWorld(true); const T = { none: [], sea: [], old: [] }; for (const k in T) { set(k); r.render(ctx.scene, cam); wait(); }
            for (let i = 0; i < 25; i++) for (const k in T) { set(k); wait(); const a = performance.now(); r.render(ctx.scene, cam); wait(); T[k].push(performance.now() - a); } const m = a => a.sort((x, y) => x - y)[5], n = m(T.none); out[v] = [+(m(T.sea) - n).toFixed(1), +(m(T.old) - n).toFixed(1)]; }
        set("sea"); r.shadowMap.autoUpdate = auto; for (const [q, k] of all) q.layers.mask = k; G.removeFromParent(); trash.forEach(q => q.dispose()); cam.position.copy(P); cam.quaternion.copy(Q); return out; })`);
      const sum = i => Object.values(cost).reduce((a, c) => a + c[i], 0);
      t.check(`${tier}: no dearer for the chip than the water before it, in all (and nowhere by more than a quarter: the clock's own noise)`, sum(0) <= sum(1) * 1.05 && Object.values(cost).every(c => c[0] <= c[1] * 1.25 + 1), JSON.stringify(cost) + " ms a picture [now, before]");
      if (tier !== tiers[tiers.length - 1]) continue;
      const K = await t.L(`import("./js/core/sea.js").then(M => { const S = window.__lulu3d.ctx.coney.debug.shore.S.sea; let lo = 9, hi = -9, jump = 0; for (let x = -240; x <= 260; x += 25) { for (let q = 0; q < 512; q += 0.5) { const e = M.edgeAt(x, q); lo = Math.min(lo, e); hi = Math.max(hi, e); } jump = Math.max(jump, Math.abs(M.edgeAt(x, 512) - M.edgeAt(x, 0))); }
        let calm = 0; for (let q = 0; q < 512; q += 0.5) calm = Math.max(calm, Math.abs(M.edgeAt(0, q, 0.45) - M.RUN.mid)); const a = S.t; S.update(1, false); const b = S.t; S.update(1, true); return { lo, hi, jump, calm, by: M.RUN.by, step: b - a, slow: S.t - b, wet: M.WET }; })`);
      t.check("it runs up the sand and out again, inside its own sheet, and nothing jumps when its clock goes round", K.hi - K.lo > 3 && K.lo > -K.wet && K.hi < 3 && K.jump < 0.001, JSON.stringify(K));
      t.check("calm: slower and smaller", K.slow < K.step * 0.7 && K.calm < K.by * 0.5, JSON.stringify([K.step, K.slow, K.calm]));
      // the last row of water and the first of sky: no step of color between them (a clear noon, straight out to sea, level: the horizon is the middle row; only the rows next to it, further down there are waves. It is about 26; with a line there it was 49)
      await at(120, 3, 170, 120, 3, 400);
      const H = await t.L(`(() => { const L3 = window.__lulu3d, r = L3.renderer, gl = r.getContext(); L3.ctx.repaint(); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, x = Math.round(w * 0.5), b = new Uint8Array(h * 4); gl.readPixels(x, 0, 1, h, gl.RGBA, gl.UNSIGNED_BYTE, b); let most = 0, at = 0; for (let y = Math.round(h * 0.482); y < h * 0.53; y++) { const d = Math.max(...[0, 1, 2].map(c => Math.abs(b[y * 4 + c] - b[(y + 1) * 4 + c]))); if (d > most) { most = d; at = y / h; } } return { most, at: +at.toFixed(3) }; })()`);
      t.check("no line at the horizon", H.most <= 32, JSON.stringify(H));
      // she leaves: nothing of the shore is held on to (one mesh kept is the whole place kept); she comes back: it all stands again
      const held = () => g(`Object.entries(ctx.coney.debug.shore.S).filter(([, v]) => v && typeof v === "object" && [v, ...Object.values(v)].some(x => x && (x.isObject3D || x.isMaterial || x.isTexture || x.isBufferGeometry))).map(([k]) => k)`);
      const had = await held(); await g(`(window.__cin = null, window.__go = null, ctx.coney.goHome().then(v => window.__go = !!v), true)`);
      if (!await t.until(`window.__go === true && __lulu3d.ctx.town.id !== "coney"`, "home again", 180000)) return;
      const has = await held(); t.check("she leaves: the shore lets go of all of it", had.length >= 5 && had.includes("spill") && had.includes("sea") && has.length === 0, JSON.stringify([had, has]));
      await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = v), true)`);
      if (!await t.until(`window.__go != null && __lulu3d.ctx.coney.debug.shore.S.sea`, "in Coney Island again", 180000)) return;
      await t.frames(20); const again = await held(), t0 = await g(`${S}.sea.t`); await t.frames(10); t.check("and back: it stands again and the sea moves", again.join() === had.join() && await g(`${S}.sea.t`) > t0, JSON.stringify(again));
      t.check("nothing threw", !(await g(`ctx.coney.debug.C.err`)), await g(`ctx.coney.debug.C.err`));
    }
  },
};
