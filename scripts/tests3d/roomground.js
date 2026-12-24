// 🪑 THINGS STAND ON THE FLOOR + 🧱 THE FOURTH WALL (ci/glowup; features/interiors/ground.js, frontwall.js)
//   • a built room has its floor picture: covered under its furniture and along its walls, open in the middle of the floor
//   • it costs no draw: the same draws with the shading off (its strength at 0) and on; the picture is small
//   • on screen: the floor by a wall is darker than the open floor, and a white floor keeps some room at the top
//   • her own figure isn't shaded · the see-through copy of a faded piece keeps the shading (no flash when it fades)
//   • the rooms cut open for the old fixed camera have a wall there: one mesh, seen from inside only, no rays
//   • leaving gives the picture back (no texture left behind)
// Numbers: "roomground" lines. 
module.exports = {
  name: "roomground",
  viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,foot,law,places,usables,manhattan,wallst,heist",
  save2d: { totalCoins: 500 },
  fast: false,          // (it reads the picture back)
  async run(t) {
    const g = t.game;
    const R = `window.__interiors.room`;
    const enter = async id => {
      await g(`(ctx.interiors[${JSON.stringify(id)}].enter({ exit: () => { L3.setState("title"); } }), true)`);
      const ok = await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(id)}`, `inside ${id}`, 90000);
      await t.until(`__lulu3d.state === "interior" && !!window.__interiors.room.groundInfo && window.__groundU.uGrK.value.x > 0.99`, `${id}: the floor picture is in`, 20000); return ok;
    };
    const leave = async () => { await g(`(window.__interiors.force.escape = false, ${R}.leave(), true)`); await t.until(`__lulu3d.state === "title"`, "back out", 30000); await t.frames(5); };
    if (!await enter("bank")) return;
    const I = await g(`(() => { const r = ${R}, i = r.groundInfo; if (!i) return null; const B = r.bounds, box = { x: B.x0 - 1.2, z: B.z0 - 1.2 };
      const at = (x, z) => i.px[Math.min(i.h - 1, Math.max(0, ((z - box.z) / i.cell) | 0)) * i.w + Math.min(i.w - 1, Math.max(0, ((x - box.x) / i.cell) | 0))];
      let open = 255; for (let x = B.x0 + 1; x < B.x1 - 1; x += 0.25) for (let z = B.z0 + 1; z < B.z1 - 1; z += 0.25) open = Math.min(open, at(x, z));
      const c = r.cols.filter(c => c.on && c.x1 - c.x0 > 0.8 && c.z1 - c.z0 > 0.4 && c.x0 > B.x0 && c.x1 < B.x1 && c.z0 > B.z0 && c.z1 < B.z1).map(c => at((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2));
      return { w: i.w, h: i.h, meshes: i.meshes, open, wall: at(0, B.z0 - 0.35), under: c, tex: !!r }; })()`);
    console.log("   roomground bank " + JSON.stringify(I));
    t.check("the room has its floor picture, small (≤ 162 × 162)", !!I && I.w <= 162 && I.h <= 162 && I.meshes > 3, JSON.stringify(I));
    if (!I) return;
    t.check("the open floor is clear, the foot of a wall is dark", I.open < 30 && I.wall > 60, `${I.open} / ${I.wall}`);
    t.check("under furniture it's dark", I.under.length > 0 && I.under.filter(v => v > 70).length >= I.under.length * 0.6, JSON.stringify(I.under));
    // the same frame with the shading's strength at 0 and on: draws, and the picture by a wall
    const AB = await g(`(() => { const r = ${R}, rd = ctx.renderer, s = r.set.scene, c = r.set.camera; const pats = []; s.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.userData.ground) pats.push(m); });
      const G = window.__groundU, k = G.uGrK.value.clone(); const calls = () => { rd.render(s, c); return rd.info.render.calls; };
      const on = calls(); G.uGrK.value.set(0, 1, 0, 0); const off = calls(); G.uGrK.value.copy(k);
      let her = 0; r.lulu.obj.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.userData.ground) her++; });
      return { on, off, patched: pats.length, her }; })()`);
    t.check("no draw of its own (the same with it off)", AB.on === AB.off && AB.patched > 3, JSON.stringify(AB));
    t.check("her own figure isn't shaded", AB.her === 0, String(AB.her));
    const px = await g(`(() => { const r = ${R}, rd = ctx.renderer, s = r.set.scene, B = r.bounds, V = ctx.THREE.Vector3; const cam = r.set.camera.clone(); const gl = rd.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, o = new Uint8Array(4 * 25);
      const look = (x, z) => { cam.position.set(x, 3.2, z + 0.02); cam.lookAt(x, 0, z); cam.updateMatrixWorld(); const l = r.lulu.obj.visible; r.lulu.obj.visible = false; rd.render(s, cam); r.lulu.obj.visible = l; gl.readPixels((W >> 1) - 2, (H >> 1) - 2, 5, 5, gl.RGBA, gl.UNSIGNED_BYTE, o); let v = 0; for (let i = 0; i < 100; i += 4) v += (o[i] * 0.3 + o[i + 1] * 0.59 + o[i + 2] * 0.11) / 25; return +(v / 255).toFixed(3); };
      const i = r.groundInfo, box = { x: B.x0 - 1.2, z: B.z0 - 1.2 }; let best = null; for (let q = 0; q < i.px.length; q++) { const x = box.x + (q % i.w + 0.5) * i.cell, z = box.z + ((q / i.w | 0) + 0.5) * i.cell; if (x < B.x0 + 1.5 || x > B.x1 - 1.5 || z < B.z0 + 1.5 || z > B.z1 - 1.5) continue; if (!best || i.px[q] < best.v) best = { v: i.px[q], x, z }; }
      return { open: look(best.x, best.z), wall: look(best.x, B.z1 + 0.25) }; })()`);
    console.log("   roomground picture " + JSON.stringify(px));
    t.check("on screen: the floor by the wall is darker than the open floor, and the open floor isn't burnt out", px.wall < px.open - 0.04 && px.open < 0.97, JSON.stringify(px));
    // what stands in the room is drawn before the shell behind it — in every room, not only the first (a shared material is older)
    const order = () => g(`(() => { const r = ${R}, sh = r.set.scene.getObjectByName("RoomShell"); let max = 0; r.set.scene.traverse(o => { if (o.isMesh && o !== sh && o.visible && !o.material.transparent) max = Math.max(max, o.renderOrder); }); return { shell: sh ? sh.renderOrder : -1, max, her: (() => { let m = 0; r.lulu.obj.traverse(o => { if (o.isMesh) m = Math.max(m, o.renderOrder); }); return m; })() }; })()`);
    const O1 = await order(); t.check("the shell is drawn last, she before it", O1.shell === 3 && O1.max <= 3 && O1.her === 0, JSON.stringify(O1));
    // the fourth wall
    const FW = await g(`(() => { const r = ${R}, m = r.set.scene.getObjectByName("FrontWall"); if (!m) return null; const N = m.geometry.attributes.normal; let inward = true; for (let i = 0; i < N.count; i++) if (N.getZ(i) > -0.99) inward = false;
      const hits = []; m.raycast(new ctx.THREE.Raycaster(new ctx.THREE.Vector3(0, 1.5, 0), new ctx.THREE.Vector3(0, 0, 1)), hits); const zs = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
      return { inward, side: m.material.side, hits: hits.length, z: zs.max.z, lens: r.bounds.z1 + 0.45, tris: m.geometry.index.count / 3 }; })()`);
    t.check("the bank's open side has its wall: seen from inside only, no rays, past where the lens stops", !!FW && FW.inward && FW.side === 0 && FW.hits === 0 && FW.z >= FW.lens && FW.tris < 400, JSON.stringify(FW));
    const T0 = await g(`ctx.renderer.info.memory.textures`);
    await leave();
    t.check("leaving gives the floor picture back", await g(`window.__groundU.uGrT.value === null && window.__groundU.uGrK.value.x === 0`));
    // (a room keeps some pictures for the next time she comes, once: so the count that must not grow is the second round's over the first's)
    const round = async say => {
      for (const id of ["police", "hospital", "school", "bar", "courthouse"]) {
        if (!await enter(id)) continue;
        if (say) t.check(`${id}: its fourth wall is up`, await g(`!!${R}.set.scene.getObjectByName("FrontWall")`));
        await leave();
      }
      if (!await enter("bank")) return -1;
      const n = await g(`ctx.renderer.info.memory.textures`); await leave(); return n;
    };
    const T1 = await round(true), T2 = await round(false);
    t.check("coming back: no pile of textures", T1 > 0 && T2 > 0 && T2 <= T1 + 2, `first visit ${T0} · after a round of rooms ${T1} · after another ${T2}`);
    // a faded copy keeps the shading
    t.check("a see-through copy keeps the shading", await t.L(`import("./js/features/interiors/ground.js").then(m => { const THREE = __lulu3d.ctx.THREE, a = new THREE.MeshStandardMaterial(); a.userData.ground = true; a.onBeforeCompile = () => 1; a.customProgramCacheKey = () => "k"; const b = m.groundClone(a); return b.onBeforeCompile === a.onBeforeCompile && b.customProgramCacheKey() === "k"; })`));
  },
};
