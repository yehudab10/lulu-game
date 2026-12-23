// 👁️ OF A THING DRAWN MANY TIMES, ONLY THE COPIES IN THE PICTURE (core/instcull.js, ci/polish-home).
//   • the same frame drawn with it and without it: the same picture, pixel by pixel — in Midwood at rush hour (four ways round, by day and
//     at night) and on the highway
//   • and it leaves out a real share of the triangles there
//   • everybody else sees a mesh as it always was: its count, its arrays, its matrices
const STOPS = 4;
module.exports = {
  name: "instcull",
  viewport: { width: 844, height: 390 },
  fast: false,          // (it compares pictures)
  query: "&enable=homes,town,atmos,foot,interiors,storefronts,seasons,shops,cityhall,useit,life,ruckus,streets,animals",
  save2d: { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.L(`import("./js/core/instcull.js").then(m => { window.__c = m.CULL; const C = __lulu3d.ctx, r = C.renderer, gl = r.getContext();
      const shot = () => { const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); r.info.reset && (r.info.autoReset = true); r.render(C.scene, C.camera); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return { a, tris: r.info.render.triangles }; };
      const arrays = () => { let h = 0, n = 0; C.scene.traverse(o => { if (o.isInstancedMesh) { n++; h = (h * 31 + o.count + o.instanceMatrix.count) | 0; const m = o.instanceMatrix.array; for (let i = 0; i < Math.min(m.length, 640); i += 7) h = (h * 31 + Math.round(m[i] * 100)) | 0; } }); return h + "/" + n; };
      window.__pair = () => { const s0 = arrays(); m.CULL.on = true; shot(); const A = shot(), left = m.CULL.tris; m.CULL.on = false; const B = shot(); m.CULL.on = true; const A2 = shot(); const s1 = arrays();
        let d = 0, max = 0, d2 = 0; for (let i = 0; i < A.a.length; i++) { const x = Math.abs(A.a[i] - B.a[i]); if (x) { d++; if (x > max) max = x; } if (A2.a[i] !== A.a[i]) d2++; }
        return { d, max, d2, with: A.tris, without: B.tris, left: Math.round(left), same: s0 === s1 }; }; return true; })`);
    const ok = (what, p, least) => {
      t.check(`${what}: the same picture with it and without it`, p.d === 0 && p.d2 === 0, JSON.stringify(p));
      t.check(`${what}: ${Math.round(p.without / 1000)}k → ${Math.round(p.with / 1000)}k triangles`, p.without - p.with >= least && Math.abs(p.without - p.with - p.left) < p.without * 0.05 + 3000, JSON.stringify(p));
      t.check(`${what}: every mesh is what it was afterwards`, p.same);
    };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.freeze(true), true)`);
    await t.frames(60); ok("the highway", await g(`__pair()`), 0);
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.time(ctx.daytime.clockFor(17.5)), ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood's models", 120000);
    await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Midwood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000);
    await t.L(`import("./js/features/homes/avenue.js").then(a => { const r = a.rowsOf().sort((x, y) => y.doors.length - x.doors.length)[0], w = __lulu3d.ctx.town.debug.world(r.x + r.ux * r.len / 2 + r.nx * r.pave * .55, r.z + r.uz * r.len / 2 + r.nz * r.pave * .55), f = __lulu3d.ctx.foot.pos; f.set(w.x, f.y, w.z); return true; })`);
    await t.frames(120);
    let sum = 0;
    for (let i = 0; i < STOPS; i++) { if (i === 2) await g(`(ctx.atmos.debug.time("night"), 1)`); await g(`(ctx.cam.free.yaw = ${i * Math.PI / 2}, 1)`); await t.frames(16); const p = await g(`__pair()`); sum += p.without - p.with; ok(`Avenue J, ${i < 2 ? "half past five" : "night"}, ${["north", "east", "south", "west"][i]}`, p, 500); }
    t.check(`on the avenue it leaves out ${Math.round(sum / STOPS / 1000)}k triangles a frame`, sum / STOPS > 15000);
    // a mesh that changes, moves, grows
    const u = await t.L(`import("./js/core/instcull.js").then(m => { const C = __lulu3d.ctx, T = C.THREE, im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: "#ff00ff" }), 30), M = new T.Matrix4(), p = C.camera.position, d = new T.Vector3(); C.camera.getWorldDirection(d);
      im.frustumCulled = false; for (let i = 0; i < 30; i++) im.setMatrixAt(i, M.makeTranslation(p.x + d.x * (i % 2 ? 6 : -6) + i * 0.01, p.y + d.y * 6, p.z + d.z * (i % 2 ? 6 : -6))); C.scene.add(im); m.cullCopies(im);
      const out = [], see = () => { let k = -1; const o = im.onBeforeRender; im.onBeforeRender = () => { k = im.count; }; C.renderer.render(C.scene, C.camera); im.onBeforeRender = o; out.push(k + "/" + im.count); };
      see(); im.setMatrixAt(0, im.getMatrixAt(1, M) || M); im.instanceMatrix.needsUpdate = true; see(); im.count = 10; see(); im.count = 30; see();
      const pr = __pair(); C.scene.remove(im); im.dispose(); im.geometry.dispose(); return { out, d: pr.d }; })`);
    t.check("a copy moved into view is drawn, fewer or more copies are followed", u.out.join() === "15/30,16/30,6/10,16/30" && u.d === 0, JSON.stringify(u));
  },
};
