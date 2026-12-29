// ✋ THE WORLD'S THINGS ARE FOR USING (ci/useit) — batch 1: benches.
//   PROMPT   facing a Main Street bench on foot: the one ✋ is 🪑 SIT; facing away: no SIT
//   SIT      ✋ → she steps in, turns and sits (held by a foot script), sore feet cleared; she gets up when she moves
//   MIDWOOD  Ocean Parkway's mall benches: the same
//   STREET   mailbox / newsbox (1 coin) / trash can / phone booth (1 coin) · LAKE a stone skip
//   PLACES   the garage hoop at home, the Lookout's binoculars + bench
//   BATCH 2  Dina's bike (stand it up, ring the bell), the lawn chair, a lamp post (lean), city hall's flag, a sukkah
//   TOWN     the bank's ATM, Lakewood's gold minivan, the mayor's statue (both towns): prompt, animation, effect once
module.exports = {
  name: "useit",
  query: "&enable=useit,foot,streets,town,law,seasons,world,openworld,rides",
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    const label = () => g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);

    // ── a town thing: stand her a step out from it facing it, the ✋ label, ✋ → busy → done, its event once ──
    await t.L(`import("./js/core/ctx.js").then(m => { window.__useN = {}; for (const e of ["atm", "luck", "salute", "view", "hoop", "bike", "bell", "lookup", "lean", "sit", "drink"]) m.on("useit:" + e, () => { window.__useN[e] = (window.__useN[e] || 0) + 1; }); return true; })`);
    const townUse = async (name, where, lab, evt) => {
      const at = await t.L(`Promise.all([import("./js/features/useit/town.js"), import("./js/features/town/plan.js"), import("./js/features/useit/places.js"), import("./js/features/world/home.js"), import("./js/features/useit/yard.js"), import("./js/features/useit/fountain.js")]).then(([T, P, X, H, Y, W]) => { const c = __lulu3d.ctx, F = c.foot.debug.F;
          const w = (${where})(T.townDebug, P, c, X.placesDebug, H, Y.yardDebug, W.fountainDebug); if (!w) return null; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = Math.atan2(w.px - w.x, w.pz - w.z); return w; })`);
      if (!t.check(`${name}: there is one here`, !!at)) return;
      await t.frames(8);
      for (let i = 0; i < 12 && (await label()) !== lab; i++) await t.frames(4);          // (what is in reach is looked for a few times a second, not every frame)
      t.check(`facing ${name}: the ✋ is ${lab}`, (await label()) === lab, String(await label()));
      const n0 = await t.L(`(window.__useN["${evt}"] || 0)`);
      await t.key("e");
      t.check(`…${name}: the animation starts`, await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, `using ${name}`, 8000));
      await t.frames(40);
      await t.shot("useit-" + evt + "-" + (await g(`ctx.town.active ? ctx.town.id : "road"`)));
      t.check(`…and ends, back to walking`, await t.until(`!__lulu3d.ctx.useit.debug.U.busy && __lulu3d.ctx.foot.debug.F.phase === "walk"`, `done with ${name}`, 15000));
      await t.frames(10);
      t.check(`…${name}: its effect happened once`, (await t.L(`(window.__useN["${evt}"] || 0)`)) === n0 + 1);
    };
    const ATM_AT = `(T, P, c) => { const sp = c.town.spot("bank"); if (!sp || sp.cx == null) return null; const a = T.modelPt(sp, T.ATM.x, T.ATM.z), w = T.modelPt(sp, T.ATM.x, T.ATM.stand + 0.8); return { x: w.x, z: w.z, px: a.x, pz: a.z }; }`;
    // (she WALKS up to the bank's machine: the block's front line kept everybody 3 m off its porch, and only the tests, which put her there, ever used it or its service hatch)
    const walkUpAtm = async where => {
      const at = await t.L(`import("./js/features/useit/town.js").then(m => { const T = m.townDebug, c = __lulu3d.ctx, F = c.foot.debug.F, sp = c.town.spot("bank"); if (!sp || sp.cx == null) return null; const w = T.modelPt(sp, 6.1, 11.6), a = T.modelPt(sp, 6.1, 8), h = Math.atan2(a.x - w.x, a.z - w.z);
        F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.h = F.camYaw = F.lulu.obj.rotation.y = h; if (c.cam.free) { c.cam.free.yaw = h; c.cam.snap(); c.cam.free.yaw = h; } return true; })`);
      if (!at) return; await t.frames(10); await t.stick(0, -1); await t.frames(70); await t.stick(0, 0); await t.frames(10);
      const q = await t.L(`import("./js/features/useit/town.js").then(m => { const c = __lulu3d.ctx, q = m.townDebug.bankLocal(c.town.spot("bank"), c.foot.pos.x, c.foot.pos.z); return [q.x, q.z, c.foot.debug.F.lulu.obj.position.y].map(v => +v.toFixed(2)); })`);
      t.check(`${where}: from the sidewalk up the bank's steps to the machine, on her own feet`, q[1] < 8.3 && q[1] > 7.3 && q[2] > 0.5, JSON.stringify(q));
    };
    const STAT_AT = `(T, P, c) => { const sp = c.town.spot("cityhall"); if (!sp || sp.cx == null) return null; const a = T.modelPt(sp, T.STAT.x, T.STAT.z), w = T.modelPt(sp, T.STAT.x, T.STAT.stand + 0.8); return { x: w.x, z: w.z, px: a.x, pz: a.z }; }`;
    const LUCK_AT = `(T, P, c) => { const C = P.PL.circle; if (!C || !C.statue) return null; const a = P.toWorld(C.x, C.z, {}), w = P.toWorld(C.x, C.z - C.r - 1.3, {}); return { x: w.x, z: w.z, px: a.x, pz: a.z }; }`;
    const HOOP_AT = `(T, P, c, X, H) => { const h = H.home.house; if (!h || !h.visible) return null; h.updateMatrixWorld(); const a = h.localToWorld(X.HOOP.clone()), s = h.localToWorld(X.STAND.clone());
        const dx = s.x - a.x, dz = s.z - a.z, d = Math.hypot(dx, dz); return { x: s.x + dx / d * 0.7, z: s.z + dz / d * 0.7, px: a.x, pz: a.z }; }`;
    const BIKE_AT = `(T, P, c, X, H, Y) => { const h = H.home.house; if (!h || !h.visible) return null; Y.bikeSpot(); const n = Y.BK.node; if (!n) return null; const v = n.getWorldPosition(n.position.clone()), r = h.rotation.y;
        return { x: v.x + Math.sin(r) * 1.5, z: v.z + Math.cos(r) * 1.5, px: v.x, pz: v.z }; }`;
    const DRINK_AT = `(T, P, c, X, H, Y, W) => { const sp = c.town.spot("cityhall"); if (!sp || sp.cx == null || !W.ensure()) return null; const a = T.modelPt(sp, W.AT.x, W.AT.z), w = T.modelPt(sp, W.AT.x, W.AT.stand + 0.8); return { x: w.x, z: w.z, px: a.x, pz: a.z }; }`;
    const FLAG_AT = `(T, P, c) => { const sp = c.town.spot("cityhall"); if (!sp || sp.cx == null) return null; const a = T.modelPt(sp, 8.2, 7.0), w = T.modelPt(sp, 8.2, 10.0); return { x: w.x, z: w.z, px: a.x, pz: a.z }; }`;
    /** a seat of `kind` near her (any provider): put her a step out from where she'd stand to sit, facing it. */
    const seatUse = async (name, kind, lab) => {
      const b = await g(`(() => { const F = ctx.foot.debug.F, l = ctx.useit.debug.seatsNear(F.pos.x, F.pos.z, 1e6).filter(b => b.kind === "${kind}"); if (!l.length) return null;
          l.sort((a, b) => Math.hypot(a.x - F.pos.x, a.z - F.pos.z) - Math.hypot(b.x - F.pos.x, b.z - F.pos.z)); const b = l[0];
          const fr = b.front != null ? b.front : 0.75, sx = b.stand ? b.stand.x : b.x + Math.sin(b.rot) * fr, sz = b.stand ? b.stand.z : b.z + Math.cos(b.rot) * fr;
          const dx = sx - b.x, dz = sz - b.z, d = Math.hypot(dx, dz) || 1, x = sx + dx / d * 0.7, z = sz + dz / d * 0.7;
          F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(b.x - x, b.z - z); return { id: b.id, x: b.x, z: b.z }; })()`);
      if (!t.check(`${name}: there is one`, !!b)) return;
      await t.frames(8);
      for (let i = 0; i < 12 && (await label()) !== lab; i++) await t.frames(4);          // (what is in reach is looked for a few times a second, not every frame)
      t.check(`facing ${name}: the ✋ is ${lab}`, (await label()) === lab, String(await label()));
      await t.key("e");
      if (!await t.until(`!!__lulu3d.ctx.useit.sitting`, `she sits: ${name}`, 10000)) return;
      await t.frames(50);
      await t.shot("useit-" + kind + "-" + (await g(`ctx.town.active ? ctx.town.id : "road"`)));
      await g(`ctx.useit.debug.standUp()`);
      t.check(`…sat in ${name} and got up again`, await t.until(`!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "up", 10000));
    };
    const VIEW_AT = `(T, P, c, X) => { const l = c.places.live("lookout"); if (!l.length) return null; const sp = l[0], at = (mx, mz) => ({ x: sp.x + mx * Math.cos(sp.rot) + mz * Math.sin(sp.rot), z: sp.z - mx * Math.sin(sp.rot) + mz * Math.cos(sp.rot) });
        const a = at(X.SCOPE.x, X.SCOPE.z), w = at(X.SCOPE.x, X.SCOPE.stand + 0.8); return { x: w.x, z: w.z, px: a.x, pz: a.z }; }`;
    // ── HOME: the garage hoop (the run starts by the house) ──
    await g(`(ctx.foot.start("droveOff"), true)`);
    if (await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot at home", 20000)) {
      // (a quick start begins on the highway: put down at the house, she's 460 m out in its fields till Midwood is there round her, and now and then
      //  a goose turned her back in that moment. So: there first, the town, the goose called off — then up to the hoop)
      await t.L(`Promise.all([import("./js/features/useit/places.js"), import("./js/features/world/home.js")]).then(([X, H]) => { const F = __lulu3d.ctx.foot.debug.F, h = H.home.house; if (!h) return false; h.updateMatrixWorld(); const p = h.localToWorld(X.placesDebug.STAND.clone()); F.pos.set(p.x, 0, p.z); F.lulu.obj.position.set(p.x, 0, p.z); return true; })`);
      await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "Midwood round the house", 20000); await t.frames(4); await g(`(ctx.foot.debug.F.bx && (ctx.foot.debug.F.bx.shoo = null), true)`);
      await townUse("the garage hoop", HOOP_AT, "🏀 SHOOT A HOOP", "hoop");
      t.check("…the ball's gone again", await g(`!ctx.scene.children.some(o => o.isMesh && o.geometry && o.geometry.type === "SphereGeometry" && o.geometry.parameters.radius === 0.12)`));
      await townUse("Dina's bike", BIKE_AT, "🚲 STAND IT UP", "bike");
      t.check("…the bike stands up (and stays up)", await t.L(`import("./js/features/useit/yard.js").then(m => { const B = m.yardDebug.BK; return !!(B.up && B.node && B.node.quaternion.angleTo(B.q1) < 0.01); })`));
      await townUse("Dina's bike (again)", BIKE_AT, "🔔 RING THE BELL", "bell");
    }
    await g(`(ctx.foot.end && ctx.foot.end("test"), L3.setState("playing"), true)`);
    await t.frames(10);
    // hop up the road until a Main Street block (benches) is built near her
    let found = false;
    for (let k = 0; k < 20 && !found; k++) {
      await t.frames(30);
      found = await g(`[...ctx.world.chunks.values()].some(c => c.useSeats && c.useSeats.some(b => Math.hypot(b.x - ctx.car.pos.x, b.z - ctx.car.pos.z) < 250))`);
      if (!found) await g(`(() => { const s = ctx.car.s + 400, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild && ctx.world.prebuild(s); return true; })()`);
    }
    if (!t.check("a Main Street block with benches up the road", found)) return;
    await g(`(ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    // stand her 1.4 m out in front of the nearest bench, facing it
    const put = (face) => g(`(() => { const F = ctx.foot.debug.F; const all = []; for (const c of ctx.world.chunks.values()) if (c.useSeats) all.push(...c.useSeats);
        all.sort((a, b) => Math.hypot(a.x - F.pos.x, a.z - F.pos.z) - Math.hypot(b.x - F.pos.x, b.z - F.pos.z)); const b = all[0];
        const fx = Math.sin(b.rot), fz = Math.cos(b.rot), x = b.x + fx * 2.1, z = b.z + fz * 2.1;
        F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(-fx, -fz) + (${face} ? 0 : Math.PI); return { x: b.x, z: b.z, rot: b.rot }; })()`);
    const b = await put(false);
    await t.frames(6);
    t.check("facing AWAY from a bench: no 🪑 SIT", (await label()) !== "🪑 SIT", String(await label()));
    await put(true);
    await t.frames(6);
    t.check("facing a Main Street bench on foot: the ✋ is 🪑 SIT", (await label()) === "🪑 SIT", String(await label()));
    await g(`(ctx.foot.debug.F.bx && (ctx.foot.debug.F.bx.sore = true), true)`);
    await t.key("e");
    if (!await t.until(`!!__lulu3d.ctx.useit.sitting`, "she sits", 10000)) return;
    await t.frames(60);
    const sat = await g(`(() => { const F = ctx.foot.debug.F, o = F.lulu.obj; return { phase: F.phase, d: +Math.hypot(o.position.x - ${b.x}, o.position.z - ${b.z}).toFixed(2), facing: +Math.abs(Math.atan2(Math.sin(o.rotation.y - ${b.rot}), Math.cos(o.rotation.y - ${b.rot}))).toFixed(2), sore: !!(F.bx && F.bx.sore) }; })()`);
    t.check("…on the bench, facing out, held by a foot script, her sore feet better", sat.phase === "script" && sat.d < 0.5 && sat.facing < 0.2 && !sat.sore, JSON.stringify(sat));
    await t.shot("useit-bench-mainst");
    await g(`ctx.useit.debug.standUp()`);
    t.check("…and up she gets when she moves", await t.until(`!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "she stands", 10000));

    // ── THE LOOKOUT: its binoculars, its bench ──
    const lk = await g(`(ctx.places.at("lookout") || [])[0]`);
    if (t.check("the Lookout is on this road", lk != null, String(lk))) {
      // (drive there — chunks build round the car — then walk up)
      await g(`(ctx.foot.end && ctx.foot.end("test"), L3.setState("playing"), (() => { const c = ctx.world.road.point(${lk} - 12, 5.25, {}); ctx.car.place(c.x, c.z, c.h); ctx.car.s = ${lk} - 12; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild && ctx.world.prebuild(${lk} - 12); return true; })())`);
      if (await t.until(`__lulu3d.ctx.places.live("lookout").length > 0`, "the Lookout built", 30000)) {
        await g(`(ctx.foot.start("droveOff"), true)`);
        await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot at the Lookout", 20000);
        await townUse("the Lookout's binoculars", VIEW_AT, "🔭 ENJOY THE VIEW", "view");
        const lb = await g(`(() => { const F = ctx.foot.debug.F, l = ctx.useit.debug.seatsNear(F.pos.x, F.pos.z, 12).filter(b => b.id >= 2000 && b.id < 2100); return l[0] || null; })()`);
        t.check("…and the Lookout's bench is a seat", !!lb, JSON.stringify(lb));
      }
    }
    if (await g(`ctx.state !== "footRun"`)) { await g(`(ctx.foot.start("droveOff"), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "back on foot", 20000); }

    // ── STREET PROPS: post / paper / toss / call ──
    await g(`(ctx.streets && ctx.streets.debug && ctx.streets.debug.loadProps && ctx.streets.debug.loadProps(), true)`);
    for (const [kind, id, lab, cost] of [["mailbox", "mailbox", "📮 POST A LETTER", 0], ["newsbox", "paper", "📰 BUY A PAPER · 1 💰", 1], ["trashcan", "trash", "🗑️ TOSS A WRAPPER", 0], ["phonebooth", "payphone", "☎️ CALL IMA · 1 💰", 1], ["fruitstand", "apple", "🍎 BUY AN APPLE · 1 💰", 1]]) {
      let p = null;
      for (let k = 0; k < 16 && !p; k++) {
        p = await g(`(() => { const F = ctx.foot.debug.F; const l = ctx.streets.near(F.pos.x, F.pos.z, 400, ["${kind}"]); l.sort((a, b) => Math.hypot(a.x - F.pos.x, a.z - F.pos.z) - Math.hypot(b.x - F.pos.x, b.z - F.pos.z)); return l[0] || null; })()`);
        if (!p) { await g(`(() => { const F = ctx.foot.debug.F, s = (F.s || ctx.car.s) + 300, q = ctx.world.road.point(s, 9, {}); F.pos.set(q.x, 0, q.z); F.lulu.obj.position.set(q.x, 0, q.z); F.s = s; ctx.world.prebuild && ctx.world.prebuild(s); return true; })()`); await t.frames(40); }
      }
      // (booths only stand in some biomes: put one on the kerb by her if none is near — the streets feature's own loose prop)
      if (!p) p = await g(`(() => { const F = ctx.foot.debug.F, n = ctx.world.road.nearest(F.pos.x, F.pos.z, F.s || ctx.car.s, {}), q = ctx.world.road.point(n.s + 6, 9.6, {});
          const pr = ctx.streets.debug.addLooseProp("${kind}", q.x, q.z, q.h + Math.PI); return pr ? { kind: "${kind}", x: pr.x, z: pr.z, rot: pr.ry } : null; })()`);
      if (!t.check(`a standing ${kind} near her`, !!p)) continue;
      await g(`(() => { const F = ctx.foot.debug.F, fx = Math.sin(${p.rot}), fz = Math.cos(${p.rot}), x = ${p.x} + fx * 1.9, z = ${p.z} + fz * 1.9; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(-fx, -fz); return true; })()`);
      await t.frames(6);
      t.check(`facing a ${kind}: the ✋ is ${lab}`, (await label()) === lab, String(await label()));
      const c0 = await t.L(`(JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins || 0)`);
      await t.key("e");
      await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, `using the ${kind}`, 8000);
      await t.until(`!__lulu3d.ctx.useit.debug.U.busy && __lulu3d.ctx.foot.debug.F.phase === "walk"`, `…done with the ${kind}`, 15000);
      await t.frames(30);
      const c1 = await t.L(`(JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins || 0)`);
      // (an earn "first" may pay 12 the first time: the cost is the sink, nothing else moves)
      t.check(`…${kind}: used, and it cost ${cost} (${c0} → ${c1})`, c0 - c1 === cost || (c1 - c0 + cost) % 12 === 0, JSON.stringify({ c0, c1 }));
    }

    // ── LAKEWOOD: skip a stone ──
    await g(`(ctx.town.load("lakewood"), true)`);
    if (await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000)) {
      await g(`(ctx.foot.end && ctx.foot.end("test"), L3.setState("playing"), ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 }))`);
      if (await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "in Lakewood", 60000)) {
        await g(`(ctx.foot.start("droveOff"), true)`);
        await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot in Lakewood", 20000);
        const ok = await t.L(`import("./js/features/town/plan.js").then(m => { const c = __lulu3d.ctx, W = c.town.def.water && c.town.def.water[0]; if (!W) return false; const F = c.foot.debug.F, w = m.toWorld(W.x0 + 1.8, (W.z0 + W.z1) / 2, {});
          F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = m.wH(Math.PI / 2); return true; })`);
        if (t.check("Lakewood has its lake", ok)) {
          await t.frames(6);
          // (a goose that has wandered up is nearer than the water: a moment, and she turns to the lake again)
          for (let i = 0; i < 40 && (await label()) === "🍞 FEED THE GEESE"; i++) { await t.L(`import("./js/features/town/life.js").then(m => { for (const q of m.LIFE.geese) if (Math.hypot(q.obj.position.x - __lulu3d.ctx.foot.pos.x, q.obj.position.z - __lulu3d.ctx.foot.pos.z) < 30) { q.mode = "graze"; q.calmT = 60; q.x = q.obj.position.x += 60; if (q.home) q.home.x += 60; } return true; })`); await t.frames(6); }
          t.check("at the water's edge facing the lake: 🪨 SKIP A STONE", (await label()) === "🪨 SKIP A STONE", String(await label()));
          const n0 = await t.L(`import("./js/features/useit/lake.js").then(m => m.lakeDebug.SAVE.skips)`);
          await t.key("e");
          await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, "she throws", 8000);
          await t.frames(45);
          await t.shot("useit-stone-skip");
          await t.until(`!__lulu3d.ctx.useit.debug.U.busy`, "the stone's done", 20000);
          const n1 = await t.L(`import("./js/features/useit/lake.js").then(m => ({ skips: m.lakeDebug.SAVE.skips, best: m.lakeDebug.SAVE.best }))`);
          t.check(`…a stone skipped (her best ${n1.best})`, n1.skips === n0 + 1 && n1.best >= 1, JSON.stringify({ n0, n1 }));
          t.check("…and no ripple / stone left behind in the scene", await g(`!ctx.scene.children.some(o => o.isMesh && o.geometry && o.geometry.type === "RingGeometry")`));
        }
        await walkUpAtm("Lakewood");
        await townUse("the bank's ATM", ATM_AT, "🏧 CHECK BALANCE", "atm");
        t.check("…the ATM's screen is gone again", !(await t.L(`import("./js/features/useit/town.js").then(() => __lulu3d.ctx.scene.children.some(o => o.isMesh && o.geometry && o.geometry.type === "PlaneGeometry" && o.material && o.material.map && o.material.map.image && o.material.map.image.width === 256 && o.material.map.image.height === 170))`)));
        await townUse("the gold minivan", LUCK_AT, "🚐 RUB FOR LUCK", "luck");
        await townUse("the mayor's statue", STAT_AT, "🫡 SALUTE", "salute");
        await townUse("city hall's flag", FLAG_AT, "👀 LOOK UP AT THE FLAG", "lookup");
        await seatUse("the spot-saving lawn chair", "chair", "🪑 SIT IN THE CHAIR");
        // 😎 a lamp post: lean, held until she moves
        const lp = await t.L(`Promise.all([import("./js/features/useit/yard.js")]).then(([Y]) => { const c = __lulu3d.ctx, F = c.foot.debug.F, l = Y.yardDebug.lampsNear(F.pos.x, F.pos.z, 400).slice().sort((a, b) => Math.hypot(a.x - F.pos.x, a.z - F.pos.z) - Math.hypot(b.x - F.pos.x, b.z - F.pos.z));
            for (const p of l) for (let a = 0; a < 6.28; a += 0.785) { const x = p.x + Math.sin(a) * 1.3, z = p.z + Math.cos(a) * 1.3; if (c.foot.debug.blocked && c.foot.debug.blocked(x, z)) continue;
              F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(p.x - x, p.z - z); return p; } return null; })`);
        if (t.check("a lamp post in town", !!lp)) {
          await t.frames(8);
          t.check("facing a lamp post: the ✋ is 😎 LEAN", (await label()) === "😎 LEAN", String(await label()));
          await t.key("e");
          await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, "she leans", 8000);
          await t.frames(70);
          t.check("…leaning on it (held), her back to the post", await g(`ctx.foot.debug.F.lulu.acting === "leanback" && ctx.useit.debug.U.busy`));
          await t.shot("useit-lean-lakewood");
          await g(`ctx.useit.debug.standUp()`);
          t.check("…and off the post when she moves", await t.until(`!__lulu3d.ctx.useit.debug.U.busy && __lulu3d.ctx.foot.debug.F.phase === "walk" && __lulu3d.ctx.foot.debug.F.lulu.acting !== "leanback"`, "off the post", 8000));
        }
      }
    }

    // ── MIDWOOD: the mall benches ──
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000)) return;
    await g(`(ctx.foot.end && ctx.foot.end("test"), ctx.town.active ? ctx.town.leave("reset") : 0, L3.setState("playing"), ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }))`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.debug.S.T && __lulu3d.ctx.town.debug.S.T.benches`, "in Midwood with its mall benches", 60000)) return;
    await g(`(ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot in Midwood", 20000)) return;
    const mb = await g(`(() => { const F = ctx.foot.debug.F, l = ctx.useit.debug.seatsNear(F.pos.x, F.pos.z, 1e6); if (!l.length) return null; const b = l[Math.floor(l.length / 2)];
        const fx = Math.sin(b.rot), fz = Math.cos(b.rot), x = b.x + fx * 2.1, z = b.z + fz * 2.1; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(-fx, -fz); return b; })()`);
    if (!t.check("Midwood's mall benches are seats", !!mb)) return;
    await t.frames(8);
    t.check("facing a mall bench: 🪑 SIT", (await label()) === "🪑 SIT", String(await label()));
    await t.key("e");
    if (await t.until(`!!__lulu3d.ctx.useit.sitting`, "she sits in Midwood", 10000)) {
      await t.frames(60);
      await t.shot("useit-bench-midwood");
      // (📱 a phone had nothing on the glass here but a stick: the ✋ stays, says GET UP, and does it)
      const ub = await t.page.evaluate(() => { const b = document.getElementById("tx_foot_hand"); return { up: b.style.display !== "none", text: b.innerText }; });
      t.check("…the ✋ stays while she sits and says GET UP", ub.up && /GET UP/.test(ub.text), JSON.stringify(ub));
      await t.key("e");
      t.check("…sat and got up again in Midwood (by the ✋)", await t.until(`!__lulu3d.ctx.useit.sitting`, "up", 10000));
      // (…and by ○, as from every seat indoors: outdoors it did nothing)
      await t.frames(20); await g(`(() => { const F = ctx.foot.debug.F, b = ${JSON.stringify(mb)}, fx = Math.sin(b.rot), fz = Math.cos(b.rot), x = b.x + fx * 2.1, z = b.z + fz * 2.1; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(-fx, -fz); return 1; })()`); await t.frames(8);
      await t.key("e"); if (await t.until(`!!__lulu3d.ctx.useit.sitting`, "she sits again", 10000)) { await t.frames(60); await t.tap(1); t.check("…○ gets her up from a bench", await t.until(`!__lulu3d.ctx.useit.sitting`, "up by ○", 6000)); }
    }
    await walkUpAtm("Midwood");
    await townUse("Midwood's ATM", ATM_AT, "🏧 CHECK BALANCE", "atm");
    await townUse("Midwood's mayor statue", STAT_AT, "🫡 SALUTE", "salute");
    await townUse("Midwood's city hall fountain", DRINK_AT, "💧 TAKE A DRINK", "drink");
    // 🪙 a parking meter: 1 coin in, the kerb's paid (Malka asks ctx.useit.meterPaid)
    const mt = await t.L(`import("./js/features/useit/meters.js").then(m => { const c = __lulu3d.ctx, F = c.foot.debug.F; m.meterDebug.ensure(); const l = m.meterDebug.M.list; if (!l.length) return null;
        const k = l[Math.floor(l.length / 2)], x = k.x - k.nx * 1.5, z = k.z - k.nz * 1.5; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(k.x - x, k.z - z); return { n: l.length, x: k.x, z: k.z }; })`);
    if (t.check("Midwood's shopping streets have parking meters", !!mt, JSON.stringify(mt))) {
      await t.frames(8);
      t.check("facing a meter: the ✋ is 🪙 FEED THE METER · 1 💰", (await label()) === "🪙 FEED THE METER · 1 💰", String(await label()));
      t.check("…not paid yet", !(await g(`ctx.useit.meterPaid(${mt.x}, ${mt.z})`)));
      const c0 = await t.L(`(JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins || 0)`);
      await t.key("e");
      await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, "feeding the meter", 8000);
      await t.until(`!__lulu3d.ctx.useit.debug.U.busy`, "fed", 10000);
      await t.frames(30);
      const c1 = await t.L(`(JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins || 0)`);
      t.check(`…paid (1 coin: ${c0} → ${c1}) and the kerb's covered for Malka`, (c0 - c1 === 1 || (c1 - c0 + 1) % 12 === 0) && await g(`ctx.useit.meterPaid(${mt.x}, ${mt.z})`), JSON.stringify({ c0, c1 }));
      await t.shot("useit-meter-midwood");
    }
    // 🚏 offline (no world clock here): the city bus still rides its loop on the device's clock — shelters, timetable, no AI twin
    if (await t.until(`!!__lulu3d.ctx.useit.debug.bus.busLoop() && __lulu3d.ctx.useit.debug.bus.B.shelters.length === 2`, "offline: the bus loop + its two shelters", 30000)) {
      const off = await g(`(() => { const b = ctx.useit.debug.bus; return { solo: ctx.openworld.soloBus(), eta: [b.eta(0), b.eta(1)], txt: b.B.shelters.map(s => s.last),
          ai: ctx.town.debug.C ? ctx.town.debug.C.cars.filter(c => c.kind === "town_citybus" && !c.data.town.hazard && !c.data.town.own && Math.hypot(c.x - ctx.car.pos.x, c.z - ctx.car.pos.z) > 70).length : 0 }; })()`);
      t.check(`offline: the bus stops' timetables count down (${off.txt.join(" · ")}) and the town runs no AI city bus far off`, off.solo && off.eta.every(e => isFinite(e)) && off.txt.every(Boolean) && off.ai === 0, JSON.stringify(off));
    }
    // 🌿 a sukkah (a Sukkos preview: Midwood's front yards)
    await g(`(ctx.seasons && ctx.seasons.debug.season("sukkos", 2), true)`);
    if (await t.until(`(__lulu3d.ctx.seasons.debug.items("sukkah") || []).length > 0`, "sukkahs up (Sukkos preview)", 60000)) await seatUse("a sukkah", "sukkah", "🌿 SIT IN THE SUKKAH");
    await g(`(ctx.seasons && ctx.seasons.debug.season(null), true)`);
  },
};
