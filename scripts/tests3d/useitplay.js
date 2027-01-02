// 🛝 NEW THINGS TO PLAY ON (ci/useit, the owner's approved props) — Lakewood + Midwood, on foot.
//   SWING       the school yard's swing set: ✋ SWING → she sits, it swings, ✋ taps pump it higher, up when she moves
//   SEE-SAW     ✋ SEE-SAW → she sits on an end, a kid runs over for the other end, the beam goes up and down
//   FREE THROWS Lakewood's depot half-court: ✋ → shots, some go in, she stops when she moves
//   HOPSCOTCH   Midwood's chalk: ✋ → ten hops on a beat, taps score, the court's best is chalked (room memory)
module.exports = {
  name: "useitplay",
  query: "&enable=useit,foot,town,law,world,unstuck",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, PD = `ctx.useit.debug.play`, PW = `__lulu3d.ctx.useit.debug.play`;   // (PW: t.until runs in the window, not the game)
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    const label = () => g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
    const into = async id => {
      await g(`(ctx.town.load("${id}"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("${id}")`, `${id}'s models`, 120000)) return false;
      await g(`(ctx.foot.end && ctx.foot.end("test"), ctx.town.active ? ctx.town.leave("reset") : 0, L3.setState("playing"), ctx.town.enter({ town: "${id}", exitS: ctx.town.exitOf("${id}"), speed: 0 }))`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}"`, `in ${id}`, 60000)) return false;
      await g(`(ctx.foot.start("droveOff"), true)`);
      return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, `on foot in ${id}`, 20000);
    };
    /** stand her 1.5 m back from where she'd use it (local point lx, lz of the yard / court frame), facing it */
    const put = (which, lx, lz, flx, flz) => g(`(() => { const D = ${PD}, F = ctx.foot.debug.F, Fr = ${which}; if (!Fr) return null; const a = D.at(Fr, ${lx}, ${lz}), f = D.at(Fr, ${flx}, ${flz});
        const dx = a.x - f.x, dz = a.z - f.z, d = Math.hypot(dx, dz) || 1, x = a.x + dx / d * 0.6, z = a.z + dz / d * 0.6;
        F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(f.x - x, f.z - z); return { x, z }; })()`);

    /** the swing set + see-saw's ground (the yard frame, lx −6..6, lz −1.5..1.5): nothing of the town's taller than 0.4 m on it */
    const yardClear = () => t.L(`import("three").then(THREE => { const c = __lulu3d.ctx, D = c.useit.debug.play, F = D.P.yardF; if (!F) return null; const rc = new THREE.Raycaster(), tg = [];
      c.scene.traverse(o => { if (o.isMesh && o.visible && !o.isInstancedMesh && !o.isSkinnedMesh) { for (let p = o; p; p = p.parent) if (p.name === "useit_play") return; tg.push(o); } });
      const tall = []; for (let lz = -1.5; lz <= 1.5; lz += 1.5) for (let lx = -6; lx <= 6; lx += 1) { const w = D.at(F, lx, lz); rc.set(new THREE.Vector3(w.x, 40, w.z), new THREE.Vector3(0, -1, 0)); const h = rc.intersectObjects(tg, false)[0]; if (h && h.point.y > 0.4) tall.push([lx, lz, +h.point.y.toFixed(1)]); }
      return { n: tall.length, ex: tall.slice(0, 4) }; })`);
    /** …and all of its ground (10.4 × 5 m) on the school's own lot: how deep any corner is in a street's sidewalk or roadway, m */
    const yardOff = () => t.L(`(() => { const c = __lulu3d.ctx, D = c.useit.debug.play, PL = c.town.debug.PL, o = PL.ORIGIN, C = PL.COS, S = PL.SIN, w = { d: 0 }; for (const lx of [-5.2, 0, 5.2]) for (const lz of [-2.5, 0, 2.5]) { const q = D.at(D.P.yardF, lx, lz), X = q.x - o.x, Z = q.z - o.z, x = PL.ROT ? X * C + Z * -S : X, z = PL.ROT ? X * S + Z * C : Z;
      for (const s of c.town.plan.STREETS) { const a = (x - s.px) * s.ux + (z - s.pz) * s.uz, d = Math.abs((x - s.px) * s.rx + (z - s.pz) * s.rz); if (a > s.a0 && a < s.a1 && s.front - d > w.d) Object.assign(w, { d: +(s.front - d).toFixed(2), lx, lz, street: s.name || s.id }); } } return w; })()`);
    /** …and she can walk to it from the side street (the block's unseen wall is open there) and no further than the building */
    const walkIn = () => g(`(() => { const D = ${PD}, Fr = D.P.yardF, F = ctx.foot.debug.F, near = (lx, lz) => { const w = D.at(Fr, lx, lz); let m = 9; for (const k of ctx.town.debug.S.T.colliders) if (!k.off && k.kind === "house") m = Math.min(m, Math.hypot(k.x - w.x, k.z - w.z) - k.r); return +m.toFixed(2); };
      const path = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(z => near(-4, z)), saw = near(5.6, 0), wall = near(0, -${"${wallAt}"}); return { path: Math.min(...path), saw, wall }; })()`.replace("${wallAt}", String(wallAt)));
    let wallAt = 3;
    // ── MIDWOOD first, fresh: her own porch bench (a second copy of the town far down the test's lap trips the fields' edge) ──
    if (!await into("midwood")) return;
    // 🪑 her own porch bench (raised: the deck) — walk over to her house on East 34th first (its street draws once she's near)
    await t.L(`import("./js/features/world/home.js").then(m => { const c = __lulu3d.ctx, h = m.home.house; if (!h) return false; const v = h.getWorldPosition(h.position.clone()), F = c.foot.debug.F, x = v.x + Math.sin(h.rotation.y) * 12, z = v.z + Math.cos(h.rotation.y) * 12; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return true; })`);
    await t.frames(40);
    const pb = await t.L(`import("./js/features/world/home.js").then(m => { const c = __lulu3d.ctx, h = m.home.house; const vis = o => { for (let x = o; x; x = x.parent) if (!x.visible) return (x.name || x.type) + " hidden"; return "drawn"; }; const diag = () => { const v = h && h.getWorldPosition(h.position.clone()); return { hp: m.home.hp, gp: m.home.group && [m.home.group.position.x, m.home.group.position.z], site: m.home.site, ready: m.home.ready, house: !!h, vis: h && vis(h), hw: v && [v.x, v.z], p: [c.foot.pos.x, c.foot.pos.z], cam: [c.camera.position.x, c.camera.position.z], seats: c.useit.debug.seatsNear(c.foot.pos.x, c.foot.pos.z, 200).map(b => b.id).slice(0, 12) }; }; if (!h || !h.visible) return { fail: diag() }; const l = c.useit.debug.seatsNear(c.foot.pos.x, c.foot.pos.z, 1e6).find(b => b.id === 3598); if (!l) return { fail: diag() };
        const F = c.foot.debug.F, x = l.stand.x + (l.stand.x - l.x) * 0.15, z = l.stand.z + (l.stand.z - l.z) * 0.15; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(l.x - x, l.z - z); return { x: l.x, z: l.z }; })`);
    if (t.check("her house is drawn nearby", !!pb && !pb.fail, JSON.stringify(pb))) {
      await t.frames(6);
      const pdbg = await g(`(() => { const D = ctx.useit.debug, P = ctx.foot.pos, b = D.seatsNear(P.x, P.z, 1e6).find(b => b.id === 3598); return { pick: (D.pickSeat() || {}).id, busy: D.U.busy, sit: D.U.sitting, phase: ctx.foot.phase, active: ctx.foot.active, p: [P.x, P.z], b: b && [b.x, b.z, b.stand.x, b.stand.z], face: ctx.foot.facing, en: ctx.enabled("useit") }; })()`);
      t.check("at the foot of her porch steps facing the bench: 🪑 SIT ON THE PORCH", (await label()) === "🪑 SIT ON THE PORCH", String(await label()) + " " + JSON.stringify(pdbg));
      await t.key("e");
      if (await t.until(`!!__lulu3d.ctx.useit.sitting`, "she sits on the porch", 8000)) {
        await t.frames(60);
        const y = await g(`ctx.foot.debug.F.lulu.obj.position.y`);
        await t.shot("useit-porch-midwood");
        t.check(`…up on the deck (${y.toFixed(2)} m), not sunk into it`, y > 0.3, String(y));
        await g(`ctx.useit.debug.standUp()`);
        t.check("…and back down when she gets up", await t.until(`!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.foot.debug.F.lulu.obj.position.y < 0.05`, "up", 10000));
      }
    }
    // ── LAKEWOOD: the cheder's yard + the depot court ──
    if (!await into("lakewood")) return;
    if (!t.check("Lakewood: the school yard + the half-court are built", await t.until(`!!(${PW}.P.yardF && ${PW}.P.swings.length === 2 && ${PW}.P.court)`, "the yard + court", 20000))) return;
    { wallAt = 2.9; const o = await walkIn(); t.check("Lakewood's yard: open from the side street, shut at the building", o.path > 0.45 && o.saw > 0.45 && o.wall < 0.4, JSON.stringify(o)); }
    { const o = await yardOff(); t.check("Lakewood's yard: on the school's own ground, not across the side street's sidewalk", o.d <= 0.2, JSON.stringify(o)); }
    { const yc = await yardClear(); t.check("Lakewood's yard: nothing of the town stands where the swings + see-saw are", !!yc && yc.n === 0, JSON.stringify(yc)); }
    // 🛝 swing
    await put(`D.P.yardF`, -4.05, 1.0, -4.05, 0);
    await t.frames(8);
    t.check("at the swing set facing a swing: 🛝 SWING", (await label()) === "🛝 SWING", String(await label()));
    await t.key("e");
    if (await t.until(`!!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.useit.sitting.kind === "swing"`, "she's on the swing", 8000)) {
      for (let k = 0; k < 8; k++) { await t.frames(14); await t.key("e"); }
      await t.frames(20);
      const amp = await g(`Math.max(...${PD}.P.swings.map(s => Math.abs(s.th)))`);
      await t.shot("useit-swing-lakewood");
      const pb = await t.page.evaluate(() => { const b = document.getElementById("tx_foot_hand"); return { up: b.style.display !== "none", text: b.innerText }; });
      t.check("…a phone has the ✋ to pump with", pb.up && /PUMP/.test(pb.text), JSON.stringify(pb));
      t.check(`…it swings with her on it, ✋ taps pumping it (${amp.toFixed(2)} rad)`, amp > 0.2, String(amp));
      await g(`ctx.useit.debug.standUp()`);
      t.check("…and off when she moves (back on her feet)", await t.until(`!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "off the swing", 15000));
    }
    // ⚖️ see-saw
    await put(`D.P.yardF`, 3.0 - 2.6, 0, 3.0 - 1.75, 0);
    await t.frames(8);
    t.check("at the see-saw facing an end: ⚖️ SEE-SAW", (await label()) === "⚖️ SEE-SAW", String(await label()));
    await t.key("e");
    if (await t.until(`!!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.useit.sitting.kind === "seesaw"`, "she's on the see-saw", 8000)) {
      await t.frames(150);
      const s1 = await g(`({ kid: !!${PD}.P.kid, a: ${PD}.P.saw.a })`);
      await t.frames(25);
      const a2 = await g(`${PD}.P.saw.a`);
      await t.shot("useit-seesaw-lakewood");
      t.check(`…a kid runs over for the other end and the beam goes up and down (${s1.a.toFixed(2)} → ${a2.toFixed(2)})`, s1.kid && Math.abs(a2 - s1.a) > 0.05, JSON.stringify({ s1, a2 }));
      await g(`ctx.useit.debug.standUp()`);
      t.check("…off again, the kid waves and goes", await t.until(`!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.foot.debug.F.phase === "walk" && !${PW}.P.kid`, "off the see-saw", 15000));
    }
    // 🏀 the half-court stands on OPEN ground (QA: it had been drawn half inside a building past the depot, and the stuck
    //    rescue lifted her off its free-throw line): nothing of the town's over its pad, a walk in from the sidewalk reaches
    //    the line, and features/unstuck lets her stand there
    const clear = await t.L(`import("three").then(THREE => { const c = __lulu3d.ctx, D = c.useit.debug.play, F = D.P.court && D.P.court.F; if (!F) return null; const rc = new THREE.Raycaster(), tg = [];
      c.scene.traverse(o => { if (o.isMesh && o.visible && !o.isInstancedMesh && !o.isSkinnedMesh) { for (let p = o; p; p = p.parent) if (p.name === "useit_play") return; tg.push(o); } });
      const tall = []; for (let lz = -6; lz <= 6; lz += 1.5) for (let lx = -5.5; lx <= 5.5; lx += 1.5) { const w = D.at(F, lx, lz); rc.set(new THREE.Vector3(w.x, 40, w.z), new THREE.Vector3(0, -1, 0)); const h = rc.intersectObjects(tg, false)[0]; if (h && h.point.y > 0.4) tall.push([lx, lz, +h.point.y.toFixed(1)]); }
      return { n: tall.length, ex: tall.slice(0, 4) }; })`);
    t.check("the half-court's pad: nothing of the town stands on it", !!clear && clear.n === 0, JSON.stringify(clear));
    // …and off the sidewalk of the street beside it (its fence stood at that street's kerb: she had to step into the road to get past)
    const past = await g(`(() => { const T = ctx.town.built, pl = ctx.town.plan, F = ${PD}.P.court.F, bad = [], seen = []; for (const s of pl.STREETS) for (const sd of [-1, 1]) for (let a = s.a0; a < s.a1; a += 0.5) { const v = sd * (s.curb + s.walk) / 2, w = ctx.town.debug.world(s.px + s.ux * a + s.rx * v, s.pz + s.uz * a + s.rz * v); if (Math.hypot(w.x - F.x, w.z - F.z) > 14) continue; seen.push(a);
      if (T.colliders.some(c => c.useitFence && !c.off && Math.hypot(c.x - w.x, c.z - w.z) < c.r + 0.7)) bad.push(s.name + "@" + a); } return { n: seen.length, bad }; })()`);
    t.check("the half-court leaves the sidewalk beside it free", past.n > 20 && past.bad.length === 0, JSON.stringify(past).slice(0, 200));
    await g(`(() => { const D = ${PD}, a = D.at(D.P.court.F, 0, 10.5), h = D.at(D.P.court.F, 0, -6), F = ctx.foot.debug.F; F.pos.set(a.x, 0.05, a.z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); const yaw = Math.atan2(h.x - a.x, h.z - a.z); F.camFree = true; if (ctx.cam.free) ctx.cam.free.yaw = yaw; F.lulu.obj.rotation.y = yaw; return true; })()`);
    await t.frames(4); await t.stick(0, -1);
    let walkLz = 99;
    for (let k = 0; k < 14 && walkLz > -0.5; k++) { await t.frames(10); walkLz = await g(`(() => { const D = ${PD}, q = D.inFrame(D.P.court.F, ctx.foot.pos.x, ctx.foot.pos.z); return +q.lz.toFixed(1); })()`); }
    await t.stick(0, 0);
    t.check(`…walking in from the sidewalk she gets onto the court, past the free-throw line (court z ${walkLz})`, walkLz < 0, String(walkLz));
    await t.frames(120);
    const still = await g(`(() => { const D = ${PD}, q = D.inFrame(D.P.court.F, ctx.foot.pos.x, ctx.foot.pos.z), U = ctx.unstuck && ctx.unstuck.debug; return { lz: +q.lz.toFixed(1), bad: U ? U.badNow() : "no unstuck", lot: U ? U.onLot(ctx.foot.pos.x, ctx.foot.pos.z) : null }; })()`);
    t.check("…and she stays there: the stuck rescue sees open ground, not the inside of a block", Math.abs(still.lz - walkLz) < 0.6 && !still.bad && still.lot === true, JSON.stringify(still));
    // 🏀 free throws
    await t.L(`import("./js/core/ctx.js").then(m => { window.__ft = null; m.on("useit:freethrows", e => { window.__ft = e; }); return true; })`);
    await put(`D.P.court.F`, 0, -6.5 + 5.8 + 0.5, 0, -6.1);
    await t.frames(8);
    t.check("on the free-throw line facing the hoop: 🏀 30-SECOND FREE THROWS", (await label()) === "🏀 30-SECOND FREE THROWS", String(await label()));
    await t.key("e");
    if (await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, "she starts shooting", 8000)) {
      await t.frames(30 * 9);
      await t.shot("useit-freethrows-lakewood");
      await g(`ctx.useit.debug.standUp()`);
      await t.until(`!__lulu3d.ctx.useit.debug.U.busy`, "done shooting", 10000);
      const ft = await t.L(`window.__ft`);
      t.check(`…shots went up (${ft && ft.made} for ${ft && ft.shots}) and no balls are left lying about`, !!ft && ft.shots >= 2 && await g(`!ctx.scene.children.some(o => o.isMesh && o.geometry && o.geometry.type === "SphereGeometry" && o.geometry.parameters.radius === 0.12)`), JSON.stringify(ft));
    }

    // 🍞 the geese: crumbs buy a truce
    await t.L(`import("./js/core/ctx.js").then(m => { window.__geese = null; m.on("useit:geese", e => { window.__geese = e; }); return true; })`);
    const gz = await t.L(`import("./js/features/town/life.js").then(m => { const c = __lulu3d.ctx, L = m.LIFE, g = L.geese[0]; if (!g) return null; const F = c.foot.debug.F, o = g.obj.position, x = o.x + 6, z = o.z;
        F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(o.x - x, o.z - z); return { n: L.geese.length }; })`);
    if (t.check("Lakewood has geese by the lake", !!gz, JSON.stringify(gz))) {
      await t.frames(4);
      t.check("near a goose: 🍞 FEED THE GEESE", (await label()) === "🍞 FEED THE GEESE", String(await label()));
      await t.key("e");
      await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, "she feeds them", 8000);
      await t.until(`!__lulu3d.ctx.useit.debug.U.busy`, "fed", 10000);
      const ev = await t.L(`window.__geese`), modes = await t.L(`import("./js/features/town/life.js").then(m => m.LIFE.geese.map(g => g.mode))`);
      t.check(`…the geese stop charging to eat the crumbs (${ev && ev.n} came: ${modes.join(" ")})`, !!ev && ev.n > 0 && modes.includes("eat"), JSON.stringify({ ev, modes }));
      await t.shot("useit-geese-lakewood");
    }

    // ── MIDWOOD: the school's yard + the chalk ──
    if (!await into("midwood")) return;
    t.check("Midwood: the school yard + three hopscotch courts", await t.until(`!!(${PW}.P.yardF && ${PW}.P.swings.length === 2 && ${PW}.P.hops.length === 3)`, "the yard + chalk", 20000));
    { wallAt = 5; const o = await walkIn(); t.check("Midwood's yard: open from the side street, shut at the building", o.path > 0.45 && o.saw > 0.45 && o.wall < 0.4, JSON.stringify(o)); }
    { const o = await yardOff(); t.check("Midwood's yard: on the school's own ground, not across the side street's sidewalk", o.d <= 0.2, JSON.stringify(o)); }
    { const yc = await yardClear(); t.check("Midwood's yard: nothing of the town stands where the swings + see-saw are", !!yc && yc.n === 0, JSON.stringify(yc)); }
    // 🚦 a crosswalk button
    await t.L(`import("./js/core/ctx.js").then(m => { window.__xw = 0; m.on("useit:crosswalk", () => { window.__xw++; }); return true; })`);
    const xb = await g(`(() => { const D = ctx.useit.debug.crosswalk; D.ensure(); const b = D.X.list[0]; if (!b) return null; const l = Math.hypot(b.fx, b.fz), F = ctx.foot.debug.F, x = b.x + b.fx / l * 1.2, z = b.z + b.fz / l * 1.2;
        F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(b.x - x, b.z - z); return { n: D.X.list.length }; })()`);
    if (t.check("Midwood's avenue crossings have push-to-walk buttons", !!xb, JSON.stringify(xb))) {
      await t.frames(6);
      t.check("facing one: 🚦 PUSH TO WALK", (await label()) === "🚦 PUSH TO WALK", String(await label()));
      await t.key("e");
      await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, "she pushes it", 8000);
      await t.frames(70);
      await t.shot("useit-crosswalk-midwood");
      await t.until(`!__lulu3d.ctx.useit.debug.U.busy`, "pushed", 10000);
      t.check("…beep beep beep, WAIT then WALK (and the traffic doesn't care)", (await t.L(`window.__xw`)) === 1);
    }
    // 🚇 the station houses: boards + benches, then ride the Q one stop
    await t.L(`import("./js/core/ctx.js").then(m => { window.__tr = []; m.on("useit:train", e => window.__tr.push("on")); m.on("useit:trainOff", e => window.__tr.push("off")); return true; })`);
    if (t.check("Midwood's three stations have a departures board + a bench", await t.until(`(() => { const D = __lulu3d.ctx.useit.debug.station; return D.ensure() && D.ST.list.length === 3 && D.ST.list.every(s => s.last); })()`, "the boards", 20000))) {
      const boards = await g(`ctx.useit.debug.station.ST.list.map(s => s.name + " " + s.last)`);
      t.check(`…the boards count down to the next train (${boards.join(" · ")})`, boards.every(b => /Q/.test(b)), JSON.stringify(boards));
      // a Q runs EACH way (the owner, 2026-12-06: "I got on the train from Ave J and got off from there"): every station
      // has a ride to the next one, and the Q leaving town from the last station is never offered
      t.check("every station has a Q onward to another station", await g(`(() => { const D = ctx.useit.debug.station; return D.ST.list.every(s => D.trains().some(tr => tr.cfg.local && D.nextStop(tr, s))); })()`));
      t.check("…Avenue J's goes to Avenue M and Avenue M has one back to Avenue J", await g(`(() => { const D = ctx.useit.debug.station, by = n => D.ST.list.find(s => s.name === n), L = D.trains().filter(tr => tr.cfg.local);
        return L.some(tr => (D.nextStop(tr, by("AVENUE J")) || {}).name === "AVENUE M") && L.some(tr => (D.nextStop(tr, by("AVENUE M")) || {}).name === "AVENUE J"); })()`));
      // (the timetable moved on, a second at a time, until the Q for `to` stands at `from`: the offline clock is the test's)
      const bring = (from, to) => t.L(`import("./js/features/town/rail.js").then(R => { const D = __lulu3d.ctx.useit.debug.station, s = D.ST.list.find(s => s.name === "${from}");
        let gone = false;      // (not the one that stands there already: it may be about to leave, and was gone before she looked — the next one, as it pulls in)
        for (let k = 0; k < 900; k++) { const q = D.qIn(s, true), on = !!q && q.to.name === "${to}"; if (on && gone) return true; if (!on) gone = true; R.railSkip(0.5); } return false; })`);
      const rideQ = async (from, to, first) => {
        if (!t.check(`the Q to ${to} pulls into ${from}`, await bring(from, to))) return false;
        await g(`(() => { const D = ctx.useit.debug.station, s = D.ST.list.find(s => s.name === "${from}"), F = ctx.foot.debug.F, x = s.door.x + Math.sin(s.face) * 1.5, z = s.door.z + Math.cos(s.face) * 1.5;
            F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = s.face + Math.PI; return s.name; })()`);
        await t.frames(4);
        t.check(`at ${from} while that Q is in: 🚇 RIDE THE Q → ${to}`, (await label()) === "🚇 RIDE THE Q → " + to, String(await label()));
        await t.L(`(window.__tr = [], true)`);
        await t.key("e");
        t.check("…she's on the Q", await t.until(`!!__lulu3d.ctx.useit.debug.station.ST.riding && !__lulu3d.ctx.foot.debug.F.lulu.obj.visible`, "on the train", 10000));
        if (first) t.check("passenger camera rides at window height above the tracks", await g(`(() => {
          const tr = ctx.useit.debug.station.ST.riding?.tr;
          if (!tr) return false;
          const eye = tr.obj.worldToLocal(ctx.camera.position.clone());
          return Math.abs(eye.y - 2.1) < .15;
        })()`));
        const off = await t.until(`!__lulu3d.ctx.useit.debug.station.ST.riding && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "off the train", 200000);
        const where = await g(`(() => { const D = ctx.useit.debug.station, P = ctx.foot.pos, d = n => { const s = D.ST.list.find(s => s.name === n); return Math.hypot(s.door.x - P.x, s.door.z - P.z); }; return { to: d("${to}"), from: d("${from}") }; })()`);
        return t.check(`…and off at ${to}, out of ITS door — not back at ${from}`, off && (await t.L(`window.__tr.join(",")`)) === "on,off" && where.to < 4 && where.from > 20, JSON.stringify(where) + " " + await t.L(`window.__tr.join(",")`));
      };
      if (await rideQ("AVENUE J", "AVENUE M", true)) {
        await rideQ("AVENUE M", "AVENUE J", false);
        t.check("a Q leaving town from its last station isn't a ride", await g(`(() => { const D = ctx.useit.debug.station; return D.trains().filter(tr => tr.cfg.local).every(tr => { const ends = D.ST.list.filter(s => !D.nextStop(tr, s)); return ends.length === 1; }); })()`));
        await t.shot("useit-train-off-midwood");
      }
    }
    await t.L(`import("./js/core/ctx.js").then(m => { window.__hop = null; m.on("useit:hop", e => { window.__hop = e; }); return true; })`);
    const hp = await g(`(() => { const h = ${PD}.P.hops[0], F = ctx.foot.debug.F, x = h.x0 - h.ux * 1.2, z = h.z0 - h.uz * 1.2; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(h.ux, h.uz); return { room: h.room }; })()`);
    await t.frames(8);
    t.check("at a chalk court facing along it: 🟨 HOPSCOTCH", (await label()) === "🟨 HOPSCOTCH", String(await label()));
    await t.key("e");
    if (await t.until(`!!__lulu3d.ctx.useit.debug.U.busy`, "she hops", 8000)) {
      const q0 = await g(`(() => { const o = ctx.foot.debug.F.lulu.obj; return [o.position.x, o.position.z]; })()`);
      for (let k = 0; k < 14; k++) { await t.frames(9); await t.key("e"); }
      const q1 = await g(`(() => { const o = ctx.foot.debug.F.lulu.obj; return [o.position.x, o.position.z, Math.sin(o.rotation.y), Math.cos(o.rotation.y), ctx.useit.debug.U.busy]; })()`);
      const mv = [q1[0] - q0[0], q1[1] - q0[1]], fw = (mv[0] * q1[2] + mv[1] * q1[3]) / (Math.hypot(mv[0], mv[1]) || 1);
      t.check(`…she faces the way she hops (${fw.toFixed(2)})`, !q1[4] || fw > 0.7, JSON.stringify({ q0, q1 }));
      await t.shot("useit-hopscotch-midwood");
      await t.until(`!__lulu3d.ctx.useit.debug.U.busy`, "the hops are done", 15000);
      const ev = await t.L(`window.__hop`);
      const best = await g(`(ctx.roomMemory.recall(${JSON.stringify(hp.room)}, "best") || {}).data || null`);
      t.check(`…ten hops, scored (${ev && ev.hits}/10); a best is chalked for the court (${best && best.n})`, !!ev && ev.hits >= 1 && best && best.n === ev.hits, JSON.stringify({ ev, best }));
    }
  },
};
