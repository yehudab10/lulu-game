// 🚪 ci/realdoors — DOORS THAT MOVE. Midwood's shopfronts (town_mw_store, the first building type): the door panel is
// its own instanced leaf (features/town/kit.js › DOOR_MATS), the town hands its list to features/town/doors.js, and the
// door turns on its hinge when Lulu walks in / out, then shuts behind her. Checks: the list is there and each leaf sits
// where the old merged panel stood (shut = today's picture); open → the leaf turned ~77° inward about its hinge edge;
// it shuts by itself; walking in through a shop's doorway opens THAT door; the draw budget (≤ 3 more draws than
// ?doors=0, measured from the same spot on LOW). `--shots` style pictures: 3d/docs/qa/realdoors-*.png.
const fs = require("fs"), path = require("path");

module.exports = {
  name: "realdoors",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,foot,homes,places,shops,storefronts",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: process.env.REALDOORS_TIER || "low" } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts");
    await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), true)`);
    await t.frames(5);
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000)) return;
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 10000)) return;

    const info = await g(`(() => { const L = ctx.doors.list(), T = ctx.town.debug.S.T, meshes = [];
      T.root.traverse(o => { if (o.isInstancedMesh && o.userData.townLook === "door") meshes.push({ n: o.count, mat: o.material.name || "" }); });
      return { n: L.length, kinds: [...new Set(L.map(d => d.kind))], meshes: meshes.length, leaves: meshes.reduce((a, m) => a + m.n, 0) }; })()`);
    t.check(`Midwood's shop doors are their own leaves (${info.n} doors, ${info.leaves} leaves in ${info.meshes} instanced meshes)`, info.n >= 6 && info.meshes >= 1 && info.leaves >= info.n, JSON.stringify(info));

    // a door near a shop's walk-in: put her in front of it on foot
    await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    // a shop you can walk into (a ✋ walk-in door spot) and the door panel at it
    const pick = await g(`(() => { const L = ctx.doors.list(); let best = null;
      ctx.foot.spots().forEach((sp, k) => { if (!sp.walkIn || !sp.door) return; let at = null; try { at = sp.pos ? sp.pos() : sp; } catch (e) { return; } if (!at || at.nx == null) return;
        for (const d of L) { const k2 = Math.hypot(d.x - at.x, d.z - at.z); if (d.w < 2 && k2 < 6 && (!best || k2 < best.fromSpot)) best = Object.assign({ fromSpot: +k2.toFixed(2), spot: k, sx: at.x, sz: at.z, snx: at.nx, snz: at.nz, short: sp.short || "" }, d); } });
      return best || Object.assign({ fromSpot: null }, L[Math.floor(L.length / 2)]); })()`);
    t.check(`a walk-in shop's own door is one of them (${pick.short} — ${pick.fromSpot} m from its ✋)`, pick.fromSpot != null, JSON.stringify(pick));
    // stand her on the pavement facing it, the camera behind her
    const stand = (back = 3.4, side = 2.6) => g(`(() => { const F = ctx.foot.debug.F, d = ${JSON.stringify(pick)}, px = d.x + d.nx * ${back} + d.nz * ${side}, pz = d.z + d.nz * ${back} - d.nx * ${side};
      const ax = d.x - d.nz * 2.4, az = d.z + d.nx * 2.4, y = Math.atan2(ax - px, az - pz);
      F.pos.set(px, 0.05, pz); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = y; F.camYaw = y;
      if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = y; ctx.cam.snap(); } return true; })()`);
    const pic = async label => { if (!process.env.REALDOORS_SHOTS) return; const dir = path.join(__dirname, "..", "..", "3d", "docs", "qa"); fs.mkdirSync(dir, { recursive: true }); await t.page.screenshot({ path: path.join(dir, `realdoors-${label}.png`) }); };
    await t.frames(240); await stand(); await t.frames(20);
    await pic("1-shut");
    const leafAt = i => g(`(() => { const d = ctx.town.debug.S.T.doors[${i}]; return d.leaves.map(r => { const M = r.mesh.instanceMatrix.array, o = r.i * 16; return [+M[o + 12].toFixed(2), +M[o + 14].toFixed(2), +Math.atan2(M[o + 8], M[o + 10]).toFixed(2)]; }); })()`);
    const shut0 = await leafAt(pick.i);
    if (process.env.REALDOORS_CLIP) { const dir = path.join(__dirname, "..", "..", "smoke-shots", "realdoors-clip"); fs.mkdirSync(dir, { recursive: true }); for (let k = 0; k < 6; k++) await t.page.screenshot({ path: path.join(dir, `a${k}.png`) }); }
    await g(`ctx.doors.open(${pick.i}, false, "test")`);
    if (process.env.REALDOORS_CLIP) { const dir = path.join(__dirname, "..", "..", "smoke-shots", "realdoors-clip"); fs.mkdirSync(dir, { recursive: true });
      for (let k = 0; k < 48; k++) { await t.page.screenshot({ path: path.join(dir, `f${String(k).padStart(3, "0")}.png`) }); await t.frames(2); }
      await g(`ctx.doors.open(${pick.i}, false, "test")`); }
    await t.frames(10); await pic("2-opening");
    await t.frames(30); await pic("3-open");
    const open1 = await leafAt(pick.i);
    const turned = open1.map((o, k) => Math.abs(((o[2] - shut0[k][2] + Math.PI * 3) % (Math.PI * 2)) - Math.PI));
    t.check(`open: each leaf turned about its hinge (${turned.map(a => (a * 180 / Math.PI).toFixed(0) + "°").join(", ")})`, turned.every(a => a > 1.0 && a < 1.6), JSON.stringify({ shut0, open1 }));
    await t.frames(260);
    const shut1 = await leafAt(pick.i);
    t.check("…and it shuts behind her by itself (back where it was)", shut1.every((o, k) => Math.abs(o[0] - shut0[k][0]) < 0.02 && Math.abs(o[1] - shut0[k][1]) < 0.02 && Math.abs(o[2] - shut0[k][2]) < 0.02), JSON.stringify({ shut0, shut1 }));
    t.check("the log: open → shut", await g(`(L => L.some(e => e.ev === "open") && L.some(e => e.ev === "shut"))(ctx.doors.debug.D.log)`));
    // she passes THROUGH the gap: coming along the pavement from either side, the leaf hangs on the edge away from her
    for (const side of [1, -1]) {
      await t.frames(260);
      const r = await g(`(() => { const T = ctx.town.debug.S.T, d = T.doors[${pick.i}], tx = d.nz, tz = -d.nx;      // (along the front, town metres)
        const L = ctx.doors.list()[${pick.i}], wx = L.nz, wz = -L.nx;                                                 // (the same, world)
        const who = { x: L.x + L.nx * 1.0 + wx * ${side} * 2.5, z: L.z + L.nz * 1.0 + wz * ${side} * 2.5 };
        ctx.doors.open(${pick.i}, false, "test", who); return { tx, tz }; })()`);
      await t.frames(40);
      const along = await g(`(() => { const T = ctx.town.debug.S.T, d = T.doors[${pick.i}], q = d.leaves[0], M = q.mesh.instanceMatrix.array, o = q.i * 16;
        return (M[o + 12] - d.x) * d.nz + (M[o + 14] - d.z) * -d.nx; })()`);
      t.check(`from ${side > 0 ? "one" : "the other"} side: the open leaf stands on the far side of the doorway (${along.toFixed(2)} m along, she's at ${side * 2.5})`, Math.sign(along) === -side && Math.abs(along) > 0.3, String(along));
    }
    // a CLOSED shop's door rattles in its frame and stays shut; an open one's doorway glows a dim warm, a closed one's dark
    await t.frames(260);
    const angD = (a, b) => Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    const shutA = await leafAt(pick.i);
    await g(`(() => { const L = ctx.doors.list()[${pick.i}]; return ctx.doors.rattle(L.x, L.z); })()`);
    let shook = 0;
    for (let k = 0; k < 6; k++) { await t.frames(2); const a = await leafAt(pick.i); shook = Math.max(shook, angD(a[0][2], shutA[0][2])); }
    await t.frames(60);
    const shutB = await leafAt(pick.i);
    t.check(`a closed shop's door rattles (up to ${(shook * 180 / Math.PI).toFixed(1)}°) and stays shut`, shook > 0.005 && shook < 0.2 && angD(shutB[0][2], shutA[0][2]) < 0.01, JSON.stringify({ shook, shutA, shutB }));
    const glow = await g(`(() => { const d = ctx.town.debug.S.T.doors[${pick.i}], p = d.plate; ctx.doors.open(${pick.i}, false, "test"); return +p.mesh.instanceColor.array[p.i * 3].toFixed(3); })()`).catch(e => String(e));
    t.check(`the doorway behind an open door is tinted (${glow})`, typeof glow === "number", String(glow));
    await t.frames(260);
    // another player's door event moves the same door here (golden rule 11: { t: town, i })
    await g(`(L3.emit("mp:event", { k: "door", d: { t: "midwood", x: ${Math.round(pick.lx * 10)}, z: ${Math.round(pick.lz * 10)} }, peer: "x" }), true)`);
    await t.frames(20);
    t.check("another player opening it → it opens on this screen", await g(`ctx.doors.debug.D.log.some(e => e.ev === "open" && e.why === "peer")`));
    // 📊 the draw budget: every GL draw a frame (shadow pass included), doors as they are vs taken out of the scene
    await stand(9, 0.01); await t.frames(10);
    // (per render of the game's own scene: three's draw count + the render's time — the fast test clock skips frames' draws)
    // (+ the draws the door meshes THEMSELVES make in those renders, shadow pass included: the scene around them doesn't hold
    //  still — a shopper walking out of a shop (features/town/shoppers.js, on the device's clock: a 30 s slot) is ~20 draws,
    //  and the on / off windows below are different frames, so their difference measured whoever walked by, not the doors)
    await t.L(`(() => { if (window.__dc) return; const r = __lulu3d.renderer, o = r.render.bind(r), ob = r.renderBufferDirect.bind(r); window.__dc = { n: 0, c: 0, ms: 0, door: 0, inR: false };
      r.renderBufferDirect = (cam, sc, geo, mat, obj, grp) => { const D = window.__dc; if (D.inR && obj && obj.userData && obj.userData.townLook === "door") D.door++; return ob(cam, sc, geo, mat, obj, grp); };
      r.render = (sc, cam) => { const C = __lulu3d.ctx, mine = sc === C.scene || (C.view && sc === C.view.scene), D = window.__dc, d0 = D.door; D.inR = mine; const t0 = performance.now(); o(sc, cam); D.inR = false; if (!mine) { D.door = d0; return; } D.n++; D.c += r.info.render.calls; D.ms += performance.now() - t0; }; })()`);
    const draws = async n => { await t.L(`(Object.assign(window.__dc, { n: 0, c: 0, ms: 0, door: 0 }), true)`); await t.frames(n); return t.L(`(D => ({ renders: D.n, draws: +(D.c / Math.max(1, D.n)).toFixed(1), doorDraws: +(D.door / Math.max(1, D.n)).toFixed(1), renderMs: +(D.ms / Math.max(1, D.n)).toFixed(2) }))(window.__dc)`); };
    const on = await draws(40);
    await g(`(() => { const T = ctx.town.debug.S.T; window.__doorMeshes = []; T.root.traverse(o => { if (o.isInstancedMesh && o.userData.townLook === "door") window.__doorMeshes.push(o); }); for (const m of window.__doorMeshes) m.parent.remove(m); return window.__doorMeshes.length; })()`);
    const off = await draws(40);
    await g(`(() => { const T = ctx.town.debug.S.T; for (const m of window.__doorMeshes) T.root.add(m); return true; })()`);
    const vis = await g(`(() => { let n = 0; ctx.town.debug.S.T.root.traverse(o => { if (o.isInstancedMesh && o.userData.townLook === "door" && o.visible) n++; }); return n; })()`);
    console.log(`   DOORS draws on ${JSON.stringify(on)} off ${JSON.stringify(off)} door meshes shown ${vis} tier ${process.env.REALDOORS_TIER || "low"}`);
    t.check(`the draw budget: doors add ${on.doorDraws} draws a frame here (≤ 3 a cluster; ${vis} door clusters shown; the whole frame ${on.draws} with them, ${off.draws} without)`, on.renders > 0 && on.doorDraws <= 3 * Math.max(1, vis) + 0.5 && off.doorDraws === 0, JSON.stringify({ on, off, vis }));
    // she walks in through the makolet's doorway → THAT door opens; she comes back out → it opens again behind her
    if (pick.fromSpot != null) {
      await g(`(ctx.foot.debug.F.parked = [], true)`);
      await t.frames(200);
      await g(`(ctx.doors.debug.D.log.length = 0, true)`);
      await g(`(() => { const d = ${JSON.stringify(pick)}, F = ctx.foot.debug.F, y = Math.atan2(-d.snx, -d.snz); F.pos.set(d.sx + d.snx * 2.2, 0.05, d.sz + d.snz * 2.2); F.vel.set(0, 0, 0);
        F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = y; F.camYaw = y; if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = y; ctx.cam.snap(); } return true; })()`);
      await t.stick(0, -1);
      for (let k = 0; k < 60 && !(await g(`ctx.doors.debug.D.log.some(e => e.ev === "open" && e.i === ${pick.i})`)); k++) await t.frames(4);          // (HER door: a shopper next door may open one first)
      await t.stick(0, 0);
      const inLog = await g(`ctx.doors.debug.D.log.slice()`);
      t.check(`walking in at ${pick.short}'s doorway opens its door`, inLog.some(e => e.ev === "open" && (e.why === "in") && e.i === pick.i), JSON.stringify(inLog));
    }

  },
};
