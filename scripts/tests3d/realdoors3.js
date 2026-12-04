// 🚪 ci/realdoors type 4 — HOUSES' FRONT DOORS (features/homes): every house's front door is its own panel (a duplex's
// two and a townhouse row's three were ONE baked piece — kit.js › doorBoxes splits them); a knock someone answers →
// the resident opens it a CRACK and holds it while they talk, then it shuts; going in by the door opens it; climbing in
// by the window leaves it shut. The garage doors stay merged (build.js › DOOR_ONLY). Midwood + Lakewood.
module.exports = {
  name: "realdoors3",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,foot,homes,storefronts",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts");
    for (const id of ["midwood", "lakewood"]) {
      await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), true)`);
      await t.frames(5);
      await g(`(ctx.town.load("${id}"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("${id}")`, `${id}'s models`, 120000)) return;
      await g(`ctx.town.enter({ town: "${id}", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}"`, `into ${id}`, 10000)) return;
      await t.until(`__lulu3d.ctx.homes && __lulu3d.ctx.homes.homes().length > 0`, `${id}'s homes`, 20000);
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
      // every home's door id (town-local metres) finds ITS OWN panel, no two homes share one, each a single front door's size
      const cov = await g(`(() => { const H = ctx.homes.homes(), T = ctx.town.debug.S.T, L = T.doors, used = new Map(), miss = [], wide = [];
        for (const h of H) { const m = /^[^:]+:(-?\\d+):(-?\\d+)$/.exec(h.key); if (!m) continue; const x = +m[1], z = +m[2];
          let b = -1, bd = 3; L.forEach((d, i) => { const k = Math.hypot(d.x - x, d.z - z); if (k < bd) { bd = k; b = i; } });
          if (b < 0) { miss.push(h.model); continue; } used.set(b, (used.get(b) || 0) + 1); if (L[b].w > 1.6) wide.push(h.model + ":" + L[b].w.toFixed(2)); }
        const shared = [...used.values()].filter(n => n > 1).length;
        return { homes: H.length, matched: H.length - miss.length, miss: miss.slice(0, 6), shared, wide: wide.slice(0, 6) }; })()`);
      t.check(`${id}: every house's front door is its own panel (${cov.matched}/${cov.homes}; ${cov.shared} shared, ${cov.wide.length} too wide)`, cov.homes > 5 && cov.matched / cov.homes > 0.97 && cov.shared === 0 && cov.wide.length === 0, JSON.stringify(cov));
      // 📊 the draw budget on a street of houses: every door mesh in the scene vs none (each render of the game's scene)
      await g(`(() => { const H = ctx.homes.homes(), h = H[Math.floor(H.length / 2)], F = ctx.foot.debug.F, y = Math.atan2(-(h.door.nx || 0), -(h.door.nz || 1));
        const nx = h.door.nx || 0, nz = h.door.nz || 1; F.pos.set(h.door.x + nx * 9, 0.05, h.door.z + nz * 9); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = Math.atan2(-nx, -nz); F.camYaw = F.lulu.obj.rotation.y;
        if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = F.camYaw; ctx.cam.snap(); } return true; })()`);
      await t.frames(10);
      // (exactly the door meshes the renderer draws each frame: shown by the town's culling AND in the camera's frustum —
      //  one draw each, no shadow pass; a with/without diff of the whole frame swung ±4 with the traffic)
      await t.L(`import("three").then(THREE => { if (window.__dd) return; const r = __lulu3d.renderer, o = r.render.bind(r), F = new THREE.Frustum(), M = new THREE.Matrix4(); window.__dd = { n: 0, c: 0 };
        r.render = (sc, cam) => { const C = __lulu3d.ctx; if (sc === C.scene || (C.view && sc === C.view.scene)) { cam.updateMatrixWorld(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let k = 0;
          const T = C.town && C.town.debug && C.town.debug.S.T; if (T) T.root.traverseVisible(m => { if (m.isInstancedMesh && m.userData.townLook === "door" && m.count > 0 && (!m.frustumCulled || F.intersectsObject(m))) k++; }); window.__dd.n++; window.__dd.c += k; } o(sc, cam); }; })`);
      await t.L(`(window.__dd.n = 0, window.__dd.c = 0, true)`); await t.frames(30);
      const dd = await t.L(`+(window.__dd.c / Math.max(1, window.__dd.n)).toFixed(1)`);
      console.log(`   DOORS ${id} houses: door draws ${dd}`);
      t.check(`${id}: a street of houses — the doors cost ${dd} draws a frame (≤ 6)`, dd <= 6, String(dd));
      // a knock answered → a crack (≈ ¼ of the full swing), held while they talk, then shut
      const h = await g(`(() => { const H = ctx.homes.homes(); return H[Math.floor(H.length / 3)].key; })()`);
      await g(`(ctx.doors.debug.D.log.length = 0, L3.emit("homes:knock", { key: ${JSON.stringify(h)}, outcome: "meal", who: "mom" }), true)`);
      const e = await g(`ctx.doors.debug.D.log.find(x => x.ev === "open") || null`);
      t.check(`${id}: a knock someone answers opens the door (${e && e.why}, ${e && e.amt})`, e && e.why === "answer" && e.amt < 0.5, JSON.stringify(e));
      if (!e) continue;
      const angle = () => g(`(() => { const d = ctx.town.debug.S.T.doors[${e.i}], q = d.leaves[0], M = q.mesh.instanceMatrix.array, o = q.i * 16, w = q.W.elements;
        const a = Math.atan2(M[o + 8], M[o + 10]) - Math.atan2(w[8], w[10]); return +Math.abs(((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI).toFixed(3); })()`);
      await t.frames(40);
      const crack = await angle();
      t.check(`${id}: …a crack (${(crack * 180 / Math.PI).toFixed(0)}°, not the full 77°)`, crack > 0.2 && crack < 0.6, String(crack));
      await t.until(`__lulu3d.ctx.time > ${e.t} + 3.5`, `${id}: 3.5 s of talk`, 20000);
      const still = await angle();
      t.check(`${id}: …held open while they talk (${(still * 180 / Math.PI).toFixed(0)}°)`, still > 0.2, String(still));
      await t.until(`!__lulu3d.ctx.doors.debug.D.live.has(${e.i})`, `${id}: …then it shuts`, 20000);
      // climbing in by the window: the front door the walk-in swung is put back shut
      await g(`(() => { ctx.doors.open(${e.i}, false, "in"); L3.emit("homes:enter", { key: ${JSON.stringify(h)}, mode: "sneak", via: "window" }); return true; })()`);
      t.check(`${id}: in by the window → the front door stays shut`, await g(`!ctx.doors.debug.D.live.has(${e.i}) && ctx.doors.debug.D.log.some(x => x.ev === "shut" && x.why === "window")`));
      // 🚶 a passer-by: a sidewalk walker right in front of an OPEN shop's door sometimes pops in (forced odds here) —
      // the door opens ~1.2 s and shuts; never a house's door; at most one every 20 s
      if (id === "midwood") {
        await t.until(`__lulu3d.ctx.doors.passby.debug.crowd && __lulu3d.ctx.doors.passby.debug.crowd.on && __lulu3d.ctx.doors.passby.debug.crowd.peds.some(p => p.kind === "walker")`, "the sidewalk crowd", 20000);
        const pb = await g(`(() => { const S = ctx.storefronts, F = ctx.foot.debug.F, P = ctx.doors.passby, C = P.debug.crowd;
          const f = S.fronts().find(f => f.door && f.state === "open"); if (!f) return { none: true };
          const i = ctx.doors.nearest(f.door.x, f.door.z, 7); if (i < 0) return { noDoor: true };
          const w = ctx.doors.list()[i]; F.pos.set(w.x + w.nx * 6, 0.05, w.z + w.nz * 6);
          const p = { id: 7, kind: "walker", x: w.x + w.nx * 1.6, z: w.z + w.nz * 1.6 }; P.debug.fake = [p];
          P.tune.odds = 1; P.debug.last = -99; P.debug.log.length = 0; return { i, pid: p.id, name: f.name }; })()`);
        if (pb && pb.i != null) {
          await t.until(`__lulu3d.ctx.doors.passby.debug.log.length > 0`, "a passer-by pops into the shop", 8000);
          t.check(`a passer-by in front of ${pb.name} pops in: its door opens`, await g(`ctx.doors.passby.debug.log.some(e => e.i === ${pb.i}) && ctx.doors.debug.D.log.some(e => e.why === "passer" && e.i === ${pb.i})`));
          await t.until(`!__lulu3d.ctx.doors.debug.D.live.has(${pb.i})`, "…and it shuts again", 8000);
          // the same walker in front of a HOUSE door: nothing (and the 20 s gap holds anyway — reset it)
          const hk = await g(`(() => { const H = ctx.homes.homes()[3], P = ctx.doors.passby, p = P.debug.fake[0]; p.x = H.door.x + (H.door.nx || 0) * 1.6; p.z = H.door.z + (H.door.nz || 1) * 1.6; ctx.foot.debug.F.pos.set(p.x, 0.05, p.z); P.debug.last = -99; P.debug.log.length = 0; return H.key; })()`);
          await t.frames(60);
          t.check("…but never a house's front door", await g(`ctx.doors.passby.debug.log.length === 0`));
        }
        await g(`(ctx.doors.passby.tune.odds = 0.18, ctx.doors.passby.debug.fake = [], true)`);
      }
    }
  },
};
