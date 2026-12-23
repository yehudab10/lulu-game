// 🏖️ Shtrand-by-the-Sea (interiors/beach.js + beach-sea.js + beach-set.js; ci/polish-home, 2026-12-23)
//   • she comes in facing the sea, nothing between her and the water
//   • the lifeguard is seen: nothing of the tower's old box round him, the roof over his head, not through it
//   • the shader's sea and the game's sum (seaLevel) agree where it matters: she gets her feet wet, never over her ankles; Heshy floats
//   • the shore, the houses behind the boardwalk and the boat are there, the triangle budget holds
module.exports = {
  name: "beachroom",
  query: "&enable=interiors,foot,atmos",
  save2d: { totalCoins: 200 },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await t.L(`import("./js/features/interiors/beach-sea.js").then(m => { window.__sea = m; })`);
    await g(`(ctx.interiors.beach.enter({ exit: () => L3.setState("playing") }), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "on the beach", 90000)) return;
    await t.frames(20);
    const a = await t.L(`(() => { const r = __interiors.room, o = r.lulu.obj, y = o.rotation.y, c = r.set.camera; return { out: Math.cos(y), z: o.position.z, camBehind: c.position.z - o.position.z, calls: __lulu3d.renderer.info.render.calls, tris: __lulu3d.renderer.info.render.triangles }; })()`);
    t.check("she comes in facing the sea, the lens behind her", a.out < -0.8 && a.camBehind > 1.5, JSON.stringify(a));
    const b = await t.L(`(() => { const r = __interiors.room, T = __lulu3d.ctx.THREE, V = new T.Vector3(), p = r.byId.lifeguard.p.obj.position, box = new T.Box3().setFromObject(r.byId.lifeguard.p.obj); let hit = 0, roof = 99;
      r.set.scene.updateMatrixWorld(true); r.root.traverse(o => { if (!o.isMesh || !/^BchRed|^BchTower|^Glass/.test(o.material.name || "")) return; const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) { V.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld); if (Math.abs(V.x - 5.2) > 1 || Math.abs(V.z + 1.75) > 1 || V.y < 2.5) continue; if (V.y < 4.2) hit++; else roof = Math.min(roof, V.y); } });
      return { hit, roof, head: box.max.y, feet: p.y }; })()`);
    t.check("the lifeguard stands in the open, his head under the roof", b.hit === 0 && b.roof < 5 && b.head < b.roof, JSON.stringify(b));
    const w = await t.L(`(() => { const r = __interiors.room, S = __sea, z = r.bounds.z0; let hi = -9, wet = 0, n = 0; for (let k = 0; k < 400; k++) for (const s of [0, 1]) { const d = S.seaLevel(2, z, k * 0.37, s) - r.groundAt(2, z); hi = Math.max(hi, d); if (d > 0.02) wet++; n++; } return { z, hi, wet: wet / n, dry: S.seaLevel(2, -4.5, 3, 1) }; })()`);
    t.check("at the furthest she can go it's over her shoes most of the time and never past her ankles; the dry sand stays dry", w.hi < 0.32 && w.wet > 0.4 && w.dry < 0, JSON.stringify(w));
    await t.L(`(() => { const r = __interiors.room; r.lulu.obj.position.set(2, r.groundAt(2, -7.5), -7.5); return 1; })()`); await t.frames(240);
    const h = await t.L(`(() => { const r = __interiors.room; return { brr: !!r.data.brr, heshy: r.byId.heshy.p.obj.position.y, runner: r.byId.runner.p.obj.position.z, sea: !!r.set.scene.getObjectByName("ShtrandSea"), boat: r.set.scene.getObjectByName("ShtrandBoat").position.x, inland: !!r.set.scene.getObjectByName("Dress_inland") }; })()`);
    t.check("her feet are wet and she says so; Heshy floats, the boy keeps to the edge, the boat and the houses are there", h.brr && h.heshy < 1.2 && h.runner < -5 && h.runner > -8.6 && h.sea && h.inland && Math.abs(h.boat) < 76, JSON.stringify(h));
    // under an umbrella, facing the sea: how much of the picture is cloth that isn't see-through
    for (const [x, z] of [[-2.4, -3.6], [9.2, -0.4], [6.6, 2.4]]) {
        await t.L(`(() => { const r = __interiors.room; r.lulu.obj.position.set(${x}, 0, ${z}); r.lulu.obj.rotation.y = Math.PI; __lulu3d.ctx.cam.free.yaw = Math.PI; r.updateCamera(0, true); return 1; })()`); await t.frames(50);
        const u = await t.L(`(() => { const r = __interiors.room, T = __lulu3d.ctx.THREE, R = new T.Raycaster(), c = r.set.camera, U = [], L = r.lulu.obj.position.distanceTo(c.position); r.set.scene.traverse(o => { if (/^Dress_umb/.test(o.name) && o.visible && o.material.opacity > 0.3) U.push(o); }); let n = 0; for (let i = 0; i < 20; i++) for (let j = 0; j < 12; j++) { R.setFromCamera(new T.Vector2(-0.95 + i * 0.1, -0.92 + j * 0.167), c); const h = R.intersectObjects(U, false)[0]; if (h && h.distance < L) n++; } return n / 240; })()`);
        t.check(`under the umbrella at ${x}, ${z}: its cloth isn't in the way`, u < 0.08, (u * 100).toFixed(0) + " %");
    }
    t.check("what it costs", a.calls < 110 && a.tris < 120000, `${a.calls} draws, ${a.tris} triangles`);
    await g(`(__interiors.room.leave(), true)`); t.check("out again", await t.until(`__lulu3d.state === "playing"`, "out", 30000));
  },
};
