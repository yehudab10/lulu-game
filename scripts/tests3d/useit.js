// ✋ THE WORLD'S THINGS ARE FOR USING (ci/useit) — batch 1: benches.
//   PROMPT   facing a Main Street bench on foot: the one ✋ is 🪑 SIT; facing away: no SIT
//   SIT      ✋ → she steps in, turns and sits (held by a foot script), sore feet cleared; she gets up when she moves
//   MIDWOOD  Ocean Parkway's mall benches: the same
module.exports = {
  name: "useit",
  query: "&enable=useit,foot,streets,town,law",
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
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
    const label = () => g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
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

    // ── STREET PROPS: post / paper / toss / call ──
    await g(`(ctx.streets && ctx.streets.debug && ctx.streets.debug.loadProps && ctx.streets.debug.loadProps(), true)`);
    for (const [kind, id, lab, cost] of [["mailbox", "mailbox", "📮 POST A LETTER", 0], ["newsbox", "paper", "📰 BUY A PAPER · 1 💰", 1], ["trashcan", "trash", "🗑️ TOSS A WRAPPER", 0], ["phonebooth", "payphone", "☎️ CALL IMA · 1 💰", 1]]) {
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
      await g(`ctx.useit.debug.standUp()`);
      t.check("…sat and got up again in Midwood", await t.until(`!__lulu3d.ctx.useit.sitting`, "up", 10000));
    }
  },
};
