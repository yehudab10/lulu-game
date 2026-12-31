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
      const S = "ctx.coney.debug.shore.S", at = async (x, y, z, X, Y, Z) => { await g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + 8, 0, o.z + 100); F.lulu.obj.position.copy(F.pos); window.__cin = [[o.x + ${x}, ${y}, o.z + ${z}], [o.x + ${X}, ${Y}, o.z + ${Z}]]; if (!window.__fr) { window.__fr = 1; const v = a => ctx.camera.position.clone().fromArray(a); ctx.foot.addFrame(() => ({ from: v(window.__cin[0]), look: v(window.__cin[1]), fov: 58, rate: 600 })); } return true; })()`); await t.frames(8); };
      await at(10, 2.4, 140, -4, 0.4, 165);
      const m = await g(`(() => { const all = []; ctx.coney.root().traverse(o => { if (/^Coney_(sea|foam)/.test(o.name)) all.push(o); }); const o = all[0], M = o.material, r = L3.renderer, p = r.properties.get(M).currentProgram, tex = Object.values(M.uniforms).map(u => u.value).filter(x => x && x.isTexture && x.name === "sea"); return { n: all.length, tris: o.geometry.index.count / 3, reads: (M.fragmentShader.match(/texture(2D|Lod)\\(uN/g) || []).length, fine: !!M.defines.FINE, tex: tex.map(x => x.image.width + "x" + x.image.height), ok: !p.diagnostics }; })()`);
      t.check(`${tier}: one sheet, ≤ 1,300 triangles, one small picture, its shader builds`, m.n === 1 && m.tris <= 1300 && m.tex.join() === "128x128" && m.ok && m.fine === (tier !== "low") && m.reads <= 5, JSON.stringify(m));
      // the same spot, the same picture: with nothing there, with the sea, with the lit sheet of before (its material, its shape, its first strip of foam)
      const cost = await t.L(`import("three").then(THREE => { const L3 = window.__lulu3d, ctx = L3.ctx, r = L3.renderer, gl = r.getContext(), cam = ctx.camera, sea = ctx.coney.debug.shore.S.sea.mesh, px = new Uint8Array(4);
        const c = document.createElement("canvas"); c.width = c.height = 256; const q = c.getContext("2d"); q.fillStyle = "#d2dee4"; q.fillRect(0, 0, 256, 256); const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(130, 50); map.anisotropy = 4;
        const sg = new THREE.PlaneGeometry(4000, 1500, 60, 16); sg.rotateX(-Math.PI / 2); sg.translate(0, 0.06, 898); sg.setAttribute("color", new THREE.BufferAttribute(new Float32Array(sg.attributes.position.count * 3).fill(0.5), 3));
        const old = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.24, metalness: 0.08, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), fg = new THREE.PlaneGeometry(2400, 3, 40, 1); fg.rotateX(-Math.PI / 2); fg.translate(0, 0.076, 149.5);
        old.receiveShadow = true; const foam = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 })), G = new THREE.Group(); G.add(old, foam); ctx.coney.root().add(G); G.updateMatrixWorld(true);
        const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), T = { none: [], sea: [], old: [] };
        const set = k => { sea.visible = k === "sea"; G.visible = k === "old"; }; for (const k in T) { set(k); r.render(ctx.scene, cam); wait(); }
        for (let i = 0; i < 15; i++) for (const k in T) { set(k); wait(); const a = performance.now(); r.render(ctx.scene, cam); wait(); T[k].push(performance.now() - a); }
        set("sea"); r.shadowMap.autoUpdate = auto; G.removeFromParent(); for (const o of [old, foam]) { o.geometry.dispose(); o.material.dispose(); } map.dispose(); const mid = a => a.sort((x, y) => x - y)[4]; const n = mid(T.none); return { none: +n.toFixed(1), sea: +(mid(T.sea) - n).toFixed(1), old: +(mid(T.old) - n).toFixed(1) }; })`);
      t.check(`${tier}: no dearer for the chip than the lit sheet before it (${tier === "low" ? "+10" : "+15"} % for the clock's own noise)`, cost.sea <= cost.old * (tier === "low" ? 1.1 : 1.15) + 1, JSON.stringify(cost) + " ms a picture");
      if (tier !== tiers[tiers.length - 1]) continue;
      const K = await t.L(`import("./js/core/sea.js").then(M => { const S = window.__lulu3d.ctx.coney.debug.shore.S.sea; let lo = 9, hi = -9, jump = 0; for (let x = -240; x <= 260; x += 25) { for (let q = 0; q < 512; q += 0.5) { const e = M.edgeAt(x, q); lo = Math.min(lo, e); hi = Math.max(hi, e); } jump = Math.max(jump, Math.abs(M.edgeAt(x, 512) - M.edgeAt(x, 0))); }
        let calm = 0; for (let q = 0; q < 512; q += 0.5) calm = Math.max(calm, Math.abs(M.edgeAt(0, q, 0.45) - M.RUN.mid)); const a = S.t; S.update(1, false); const b = S.t; S.update(1, true); return { lo, hi, jump, calm, by: M.RUN.by, step: b - a, slow: S.t - b, wet: M.WET }; })`);
      t.check("it runs up the sand and out again, inside its own sheet, and nothing jumps when its clock goes round", K.hi - K.lo > 3 && K.lo > -K.wet && K.hi < 3 && K.jump < 0.001, JSON.stringify(K));
      t.check("calm: slower and smaller", K.slow < K.step * 0.7 && K.calm < K.by * 0.5, JSON.stringify([K.step, K.slow, K.calm]));
      // the last row of water and the first of sky: no step of color between them (a clear noon, straight out to sea)
      await at(120, 3, 170, 120, 3, 400);
      const H = await t.L(`(() => { const L3 = window.__lulu3d, r = L3.renderer, gl = r.getContext(); L3.ctx.repaint(); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, x = Math.round(w * 0.5), b = new Uint8Array(h * 4); gl.readPixels(x, 0, 1, h, gl.RGBA, gl.UNSIGNED_BYTE, b); let most = 0, at = 0; for (let y = Math.round(h * 0.44); y < h * 0.56; y++) { const d = Math.max(...[0, 1, 2].map(c => Math.abs(b[y * 4 + c] - b[(y + 1) * 4 + c]))); if (d > most) { most = d; at = y / h; } } return { most, at: +at.toFixed(3) }; })()`);
      t.check("no line at the horizon", H.most <= 26, JSON.stringify(H));
      t.check("nothing threw", !(await g(`ctx.coney.debug.C.err`)), await g(`ctx.coney.debug.C.err`));
    }
  },
};
