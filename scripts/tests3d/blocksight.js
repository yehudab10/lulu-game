// 🔎 OF A TOWN'S BLOCK, ONLY WHAT IS IN THE PICTURE (features/town/detail.js › cells) + lighter copies (core/thin.js), ci/polish-home.
//   • Avenue J at rush hour and Lakewood's Main St at noon, both ways: the same picture as with the blocks drawn whole, pixel by pixel; with small pieces
//     left out and the lighter lists far off, all but a few specks of it — and never a house missing (that was the first version's bug)
//   • the street and its shadows at a fraction of the triangles; on a card that can't draw several stretches at once too
//   • a ray (the camera's, a tap) still meets the same walls at the same place
//   • a thinned shape keeps its size, its posts and its colours; a hand is never joined to a hip
module.exports = {
  name: "blocksight",
  viewport: { width: 844, height: 390 },
  fast: false,          // (it compares pictures)
  query: "&enable=homes,town,atmos,foot,interiors,storefronts,shops,life,ruckus,streets&artblock=1&artblockview=0",
  save2d: { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const own = await t.L(`Promise.all([import("three"), import("./js/core/thin.js")]).then(([T, { thin }]) => {
      const tri = q => (q.index ? q.index.count : q.attributes.position.count) / 3, box = q => { q.computeBoundingBox(); const s = q.boundingBox.getSize(new T.Vector3()); return [s.x, s.y, s.z].map(v => +v.toFixed(2)); };
      const ball = new T.SphereGeometry(1, 48, 32), small = thin(ball, 0.25), o = { ball: [tri(ball), tri(small)], size: [box(ball), box(small)] };
      const hand = new T.BoxGeometry(0.1, 0.1, 0.1), n = hand.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = i % 2; sw[i * 4] = 1; } hand.setAttribute("skinIndex", new T.BufferAttribute(si, 4)); hand.setAttribute("skinWeight", new T.BufferAttribute(sw, 4));
      const h = thin(hand, 5, { by: "bone" }); o.bones = new Set([...Array(h.attributes.position.count).keys()].map(i => h.attributes.skinIndex.getX(i))).size; return o; })`);
    t.check(`a ball of ${own.ball[0]} triangles is one of ${own.ball[1]}, the same size`, own.ball[1] < own.ball[0] / 3 && own.ball[1] > 40 && own.size[0].every((v, i) => Math.abs(v - own.size[1][i]) < 0.25), JSON.stringify(own));
    t.check("corners that hang on two bones stay two", own.bones === 2, String(own.bones));

    // ── a kerb car near her is lifted out of its block (its corners on one point) while the block is put in order: back at its kerb, it's drawn ──
    const kerb = await t.L(`Promise.all([import("three"), import("./js/features/town/detail.js"), import("./js/features/town/kit.js")]).then(([T, D, K]) => {
      const P = []; const box = (w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d, 3, 3, 3).toNonIndexed().translate(x, y, z), at = P.length / 3; P.push(...g.attributes.position.array); return { at, n: g.attributes.position.count }; };
      box(20, 12, 12, 0, 6, 0); const car = box(2, 1.5, 4.5, 40, 0.8, 0); box(20, 12, 12, 80, 6, 0); box(1, 1, 1, 41, 0.5, 9);
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial()), tag = { parts: [{ mesh: m, start: car.at, count: car.n }] };
      K.hideTagged(tag, true); D.sortDetail(m); K.hideTagged(tag, false); const I = g.index.array, d = m.userData.detail, W = d.num.length / d.n, got = {};
      for (const far of [10, 90, "sun"]) { const R = D.rangesAt(m, far); let n = 0; for (let q = 0; q < R.length; q += 2) for (let k = R[q]; k < R[q + 1]; k++) if (I[k] >= car.at && I[k] < car.at + car.n) n++; got[far] = n; }
      let inBox = false; for (let k = 0; k < d.n; k++) { const b = d.box.subarray(k * 6, k * 6 + 6); if (b[0] <= 39.01 && b[3] >= 40.99 && b[2] <= -2.24 && b[5] >= 2.24) inBox = true; } g.dispose(); return { want: car.n, got, inBox }; })`);
    t.check("a kerb car that was lifted while its block was put in order is back in every list, in the right place", kerb.inBox && Object.values(kerb.got).every(n => n === kerb.want), JSON.stringify(kerb));

    await t.L(`Promise.all([import("./js/features/town/detail.js"), import("three")]).then(([D, T]) => { window.D = D; const C = __lulu3d.ctx, r = C.renderer, gl = r.getContext(), U = D.TUNE, K = U.K, FAR = U.FAR, none = v => ({ low: v, medium: v, high: v });
      const by = {}, o = r.renderBufferDirect; r.renderBufferDirect = function (cam, s, q, m, ob, gr) { const n0 = r.info.render.triangles; o.call(r, cam, s, q, m, ob, gr); if (ob.userData.townLook) by.t = (by.t || 0) + r.info.render.triangles - n0; };
      const shot = (on, k, far, multi = true) => { Object.assign(U, { on, K: k ? K : none(1e-9), FAR: far ? FAR : none(1e9), MULTI: multi, SUNALL: !k }); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); by.t = 0; r.render(C.scene, C.camera); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); Object.assign(U, { on: true, K, FAR, MULTI: true, SUNALL: false }); return { a, tris: by.t, all: r.info.render.triangles }; };
      const diff = (x, y) => { let n = 0; for (let i = 0; i < x.a.length; i += 4) if (Math.max(Math.abs(x.a[i] - y.a[i]), Math.abs(x.a[i + 1] - y.a[i + 1]), Math.abs(x.a[i + 2] - y.a[i + 2])) > 8) n++; return n; };
      window.__sight = () => { shot(false, 0, 0); const whole = shot(false, 0, 0), again = shot(false, 0, 0), cells = shot(true, 0, 0), all = shot(true, 1, 1), old = shot(true, 1, 1, false); window.__pics = null; if (diff(whole, cells)) { const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, png = f => { const c = document.createElement("canvas"); c.width = W; c.height = H; const q = c.getContext("2d"), d = q.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = f(((H - 1 - y) * W + x) * 4), o = (y * W + x) * 4; for (let k = 0; k < 3; k++) d.data[o + k] = v[k]; d.data[o + 3] = 255; } q.putImageData(d, 0, 0); return c.toDataURL("image/png"); }, at = A => i => A.a.subarray(i, i + 3);
          window.__pics = { whole: png(at(whole)), cells: png(at(cells)), old: png(at(old)), diff: png(i => Math.max(Math.abs(whole.a[i] - cells.a[i]), Math.abs(whole.a[i + 1] - cells.a[i + 1]), Math.abs(whole.a[i + 2] - cells.a[i + 2])) > 8 ? [255, 0, 0] : [whole.a[i] >> 2, whole.a[i + 1] >> 2, whole.a[i + 2] >> 2]) }; }
        // (one dot, once in some runs, not in 130 pictures taken to find it, 2026-12-23: a red run says by itself what it is. wide: 0 = TUNE.EDGE is too
        //  narrow · late: not 0 = something in the street moved between the pictures, the blocks have nothing to do with it)
        let why; if (diff(whole, cells)) { const E = U.EDGE; U.EDGE = 10; const wide = shot(true, 0, 0); U.EDGE = E; why = { wide: diff(whole, wide), again: diff(whole, shot(true, 0, 0)), late: diff(whole, shot(false, 0, 0)) }; }
        return { why, px: whole.a.length / 4, noise: diff(whole, again), cells: diff(whole, cells), all: diff(whole, all), old: diff(whole, old), tris: [whole.tris, cells.tris, all.tris, old.tris], pic: all.all }; };
      window.__rays = () => { const M = [...D.debug.LIVE].filter(m => m.visible && m.userData.detail && m.userData.townLook === "solid"), rc = new T.Raycaster(), p = C.camera.position, out = []; for (let i = 0; i < 24; i++) { rc.set(p, new T.Vector3(Math.sin(i / 24 * 6.283), 0.02, Math.cos(i / 24 * 6.283)).normalize()); const h = rc.intersectObjects(M, false)[0]; out.push(h ? +h.distance.toFixed(3) : 0); } return out; };
      return true; })`);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.freeze(true), true)`);
    for (const [town, hour, most] of [["midwood", 17.5, 52000], ["lakewood", 12, 45000]]) {
      await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(${hour})), ctx.town.load("${town}"), true)`); await t.until(`__lulu3d.ctx.town.loaded("${town}")`, town, 180000);
      await g(`(ctx.town.active && ctx.town.leave("warp"), true)`); await t.frames(5); await g(`(ctx.town.enter({ town: "${town}", speed: 0 }), true)`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}" && !__lulu3d.ctx.town.transitioning`, "in " + town, 90000)) return;
      await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000);
      await t.L(`import("./js/features/homes/avenue.js").then(a => { const r = a.rowsOf().sort((x, y) => y.doors.length - x.doors.length)[0]; if (!r) return; const w = __lulu3d.ctx.town.debug.world(r.x + r.ux * r.len / 2 + r.nx * r.pave * .55, r.z + r.uz * r.len / 2 + r.nz * r.pave * .55), w2 = __lulu3d.ctx.town.debug.world(r.x + r.ux * (r.len / 2 + 1) + r.nx * r.pave * .55, r.z + r.uz * (r.len / 2 + 1) + r.nz * r.pave * .55), f = __lulu3d.ctx.foot.pos; f.set(w.x, f.y, w.z); window.__h = Math.atan2(w2.x - w.x, w2.z - w.z); })`);
      const was = await g(`__rays()`);
      t.check(`${town}: its blocks are in order soon after she's there`, await t.until(`!window.D.debug.busy && [...window.D.debug.LIVE].some(m => m.userData.detail)`, "sorted", 60000));
      // (every triangle of every block lies in the box of the cell it was put in: whatever doesn't goes missing from some corner of the street)
      const strays = `(() => { const out = []; let blocks = 0, n = 0; for (const m of window.D.debug.LIVE) { const d = m.userData.detail; if (!d) continue; blocks++; const g = m.geometry, I = g.index.array, p = g.attributes.position.array.slice(), W = d.num.length / d.n; for (const q of m.userData.lifted || []) p.set(q.saved, q.start * 3);
        for (let k = 0; k < d.n; k++) { let bad = 0, far = 0, at = null; for (let i = d.num[k * W]; i < d.num[k * W + 3]; i++) for (let a = 0; a < 3; a++) { const v = p[I[i] * 3 + a], e = Math.max(d.box[k * 6 + a] - v, v - d.box[k * 6 + 3 + a]); if (e > 0.01) { bad++; if (e > far) { far = e; at = I[i]; } } } if (bad) { n += bad; if (out.length < 6) out.push([m.userData.townLook, m.name, "cell " + k + "/" + d.n, bad, +far.toFixed(1), "corner " + at, [...d.box.subarray(k * 6, k * 6 + 6)].map(x => +x.toFixed(1)), at == null ? 0 : [...p.subarray(at * 3, at * 3 + 3)].map(x => +x.toFixed(1)), "lifted " + (m.userData.lifted ? m.userData.lifted.size : 0)]); } } } return { blocks, n, out }; })()`, astray = await t.L(strays);
      t.check(`${town}: every triangle of its ${astray.blocks} blocks is in the box of its cell`, astray.n === 0 && astray.blocks > 20, JSON.stringify(astray).slice(0, 1500));
      let whole = 0, now = 0;
      for (const dir of [0, 1]) {
        await g(`(ctx.foot.debug.F.lulu.obj.rotation.y = ctx.cam.free.yaw = window.__h + ${dir} * Math.PI, 1)`); await t.frames(24); const p = await g(`__sight()`), s = JSON.stringify(p); if (p.cells && process.env.SIGHT_DUMP) for (const [k, u] of Object.entries(await g(`window.__pics`))) require("fs").writeFileSync(`${process.env.SIGHT_DUMP}-${town}${dir + 1}-${k}.png`, Buffer.from(u.split(",")[1], "base64"));      // (SIGHT_DUMP=path/prefix: what differs)
        whole += p.tris[0] / 2; now += p.tris[2] / 2;
        t.check(`${town}, way ${dir + 1}: only the cells in view (and in the sun's box): the same picture, to the pixel`, p.noise === 0 && p.cells === 0, s);
        t.check(`${town}, way ${dir + 1}: without what's too small to see, lighter far off: ${p.all} specks of ${p.px}`, p.all < p.px * 0.0006 && p.old < p.px * 0.0006, s);
        t.check(`${town}, way ${dir + 1}: a card without multi-draw sends less than the whole too`, p.tris[3] <= p.tris[0] * 0.95 && p.tris[2] <= p.tris[3], s);
        t.check(`${town}, way ${dir + 1}: the whole picture is ${Math.round(p.pic / 1000)}k triangles (its goal: 120k; people come and go)`, p.pic < 160000, s);
      }
      // ── features/artblock takes its block out of these meshes and puts it back, whenever it likes: also in the middle of a sort ──
      if (town === "midwood") {
        await t.L(`import("./js/features/artblock/main.js").then(m => { window.AB = m; })`);
        if (await t.until(`window.AB.AB.ready`, "the new block is built", 60000)) for (const [on, wait] of [[true, 0], [false, 1], [true, 1]]) {
          await t.L(`(window.AB.flip(${on}), 1)`); if (!wait) { await t.frames(1); await t.L(`(window.AB.flip(${!on}), 1)`); await t.frames(1); await t.L(`(window.AB.flip(${on}), 1)`); }
          await t.until(`!window.D.debug.busy`, "in order again", 60000); const is = await t.L(`((A, c) => [A.now, A.on, c.length, c.filter(q => q.took > 0).length])(window.AB.AB, window.AB.AB.cuts)`);
          t.check(`the block really is ${on ? "NEW" : "TODAY"}, cut out of ${is[2]} meshes`, is[0] === on && is[2] > 3, JSON.stringify(is)); await t.frames(4); const st = await t.L(strays), p = await g(`__sight()`);
          t.check(`the block ${on ? "NEW" : "TODAY"}${wait ? "" : ", flipped three times in a row"}: everything is where it was put`, st.n === 0 && st.blocks > 100, JSON.stringify(st).slice(0, 900));
          t.check(`the block ${on ? "NEW" : "TODAY"}: nothing is missing from the picture`, p.noise === 0 && p.cells === 0, JSON.stringify(p));
        }
        await t.L(`(window.AB.flip(false), 1)`); await t.until(`!window.D.debug.busy`, "and back", 60000);
      }
      t.check(`${town}: the street and its shadows ${Math.round(whole / 1000)}k → ${Math.round(now / 1000)}k triangles`, now < whole * 0.65 && now < most, `${Math.round(whole)} → ${Math.round(now)}`);
      await t.frames(4); const rays = await t.L(`(() => { const a = __rays(); const T = [...window.D.debug.LIVE].filter(m => m.userData.detail); return { a, whole: T.every(m => m.geometry.drawRange.start === 0 && m.geometry.drawRange.count === m.userData.detail.all) }; })()`);
      t.check(`${town}: a ray meets walls all round, and every block is whole for whoever else looks`, rays.a.filter(x => x > 0).length > 8 && rays.whole, JSON.stringify([was, rays]));
    }
  },
};
