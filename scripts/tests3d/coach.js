// 🚌 MAZEL TRAILS (features/coach): the stop + board in each town, boarding at Midwood (the fare, never below 0, the
// driver's line when she's too poor), the coach really travelling (out of Midwood, on the highway, into Lakewood), off on
// foot at Lakewood's stop, the nap's cut to the last stretch, the way back, her car where she left it, no ride on Shabbos,
// nothing in Dina's mode, the punch card's free ride, no coins out, the camera inside the coach, a phone upright + sideways.
module.exports = {
  name: "coach",
  query: "&enable=coach,foot,town,useit,world,cars,law",
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, CW = `__lulu3d.ctx.coach`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(3600), ctx.G.invT = 9999, true)`);
    // (the service is pinned: on a real Friday afternoon the board says "LAST COACH 2:59* — it left at 2:45" and nothing
    //  boards — the nightly run of Friday 2026-12-18 started at 15:08 UTC; the Shabbos / Friday boards are forced below)
    await g(`(ctx.coach.debug.CO.force.service = "ok", true)`);
    const rail = sec => t.L(`import("./js/features/town/rail.js").then(m => m.railSkip(${sec}))`);
    const wallet = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const into = async id => {
      await g(`(ctx.town.load("${id}"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("${id}")`, `${id}'s models`, 120000)) return false;
      await g(`(ctx.foot.end && ctx.foot.end("test"), ctx.town.active ? ctx.town.leave("reset") : 0, L3.setState("playing"), ctx.town.enter({ town: "${id}", exitS: ctx.town.exitOf("${id}"), speed: 0 }))`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}"`, `in ${id}`, 60000)) return false;
      await g(`(ctx.foot.start("droveOff"), true)`);
      return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, `on foot in ${id}`, 20000);
    };
    /** Stand her by the coach's door at this town's stop. */
    const toDoor = () => g(`(() => { const sp = ctx.coach.stop; if (!sp) return null; const F = ctx.foot.debug.F; F.pos.set(sp.board.x, 0, sp.board.z); F.lulu.obj.position.set(sp.board.x, 0, sp.board.z); return { x: sp.board.x, z: sp.board.z }; })()`);
    /** Move the offline clock so the next departure from `town` is `lead` s away. */
    const leadTo = async (town, lead) => { const inS = await g(`ctx.coach.next("${town}").in`); await rail(inS - lead); };

    // ── MIDWOOD: the stop, the board ──
    if (!await into("midwood")) return;
    if (!t.check("Midwood: the coach stop is built (shelter + board)", await t.until(`!!(${CW}.debug.CO.props)`, "the stop", 20000))) return;
    const seam = await g(`(() => { const CO = ctx.coach.debug.CO, I = ctx.coach.debug.instFor("midwood", CO.exitS, ctx.coach.next("midwood").n); if (!I) return null; const P = I.P; let worst = 0, wi = -1; for (let i = 1; i < P.n; i++) { const d = Math.hypot(P.xs[i*2]-P.xs[i*2-2], P.xs[i*2+1]-P.xs[i*2-1]); if (d > worst) { worst = d; wi = i; } } return { n: P.n, dur: Math.round(P.dur), len: Math.round(P.len), worst: +worst.toFixed(1), wi, hw0: P.hw0, hw1: P.hw1, town0: P.town0, to: I.to, exitA: I.exitA, exitB: I.exitB }; })()`);
    t.check("the route Midwood → Lakewood is one unbroken path (no jump over 25 m)", !!seam && seam.worst <= 25 && seam.to === "lakewood", JSON.stringify(seam));
    await leadTo("midwood", 40);
    await t.frames(20);
    const b1 = await g(`ctx.coach.boardText()`);
    t.check(`the board says the coach is BOARDING ("${b1}")`, /BOARDING/.test(b1), b1);
    t.check("…and the coach stands at the stop", await t.until(`[...${CW}.debug.CO.inst.values()].some(I => I.mesh && I.mesh.obj.visible)`, "the coach at the stop", 8000));
    await toDoor();
    await t.frames(6);
    // too poor: the driver's line, no ride, nothing taken
    const save = await t.L(`import("./js/core/save.js").then(m => { const n = m.wallet.coins; m.wallet.spend(n - 5); return n; })`);
    await t.frames(4);
    const poor0 = await wallet();
    const okPoor = await g(`ctx.coach.board()`);
    t.check(`too poor (${poor0} coins): no ride (the driver's line)`, okPoor === false && !(await g(`ctx.coach.riding`)), String(okPoor));
    t.check("…and nothing was taken (never below 0)", (await wallet()) === poor0, String(await wallet()));
    await t.L(`import("./js/core/save.js").then(m => m.wallet.add(${save} - 5))`);
    await t.frames(10);
    // 📸 the stop: the shelter, the board, the coach standing with its doors open (a framed shot from across the street)
    await g(`(() => { const sp = ctx.coach.stop, a = sp.shelter, ox = Math.sin(sp.hOut), oz = Math.cos(sp.hOut), px = a.x - sp.stand.x, pz = a.z - sp.stand.z, pd = Math.hypot(px, pz), mx = (a.x + sp.stand.x) / 2, mz = (a.z + sp.stand.z) / 2; ctx.coach.debug.CO.shot = { from: [a.x + px / pd * 3 + ox * 11, 3.0, a.z + pz / pd * 3 + oz * 11], at: [mx - ox * 2, 1.6, mz - oz * 2] }; return ctx.coach.debug.CO.props.g.children.length; })()`);
    await t.frames(8);
    await t.shot("coach-stop-midwood");
    // the budget: the coach + the stop's draw calls (a phone-sized page, the coach at the stop) — before / after
    {
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
      // (ONE frame drawn twice, with them and without. The fast clock draws every sixth frame only, so the two counts were of two other pictures, seconds of traffic apart, or of
      //  the same one: 15 draws one night, 1 on another machine)
      const [withC, without] = await g(`(() => { const C = ctx.coach.debug.CO, show = on => { for (const I of C.inst.values()) if (I.mesh) I.mesh.obj.visible = on; if (C.props) C.props.g.visible = on; }, calls = on => { show(on); L3.drawNow(); return ctx.renderer.info.render.calls; }; const a = calls(true), b = calls(false); show(true); return [a, b]; })()`);
      t.check("(and they are in the picture that's counted)", withC > without, `${without} → ${withC}`);
      t.check(`the budget: the coach + its stop cost ${withC - without} draw calls on a phone page (≤ 14)`, withC - without <= 14, `${without} → ${withC}`);
      await t.page.setViewportSize({ width: 960, height: 540 }); await t.frames(4);
    }
    await g(`(ctx.coach.debug.CO.shot = null, true)`);
    await toDoor(); await t.frames(4);
    const before = await wallet();
    const carRec = () => g(`(() => { const r = ctx.cars.where(ctx.cars.list()[0].key), F = ctx.foot.debug.F, st = F && F.car && F.car.stub; return { kind: r.kind, town: r.town || null, lx: r.lx != null ? Math.round(r.lx) : null, lz: r.lz != null ? Math.round(r.lz) : null, stub: st ? [Math.round(st.x), Math.round(st.z)] : null }; })()`);
    const car0 = await carRec();
    t.check("✋ BOARD", await g(`ctx.coach.board()`) === true);
    if (!await t.until(`${CW}.riding && ${CW}.riding.phase === "wait"`, "in her seat", 8000)) return;
    t.check("the fare isn't taken until it leaves", (await wallet()) === before, String(await wallet()));
    // ── it leaves: the fare, the seated camera ──
    await rail(await g(`-ctx.coach.riding.tau + 1`));
    if (!t.check("it pulls out (the ride is on)", await t.until(`${CW}.riding && ${CW}.riding.phase === "ride"`, "riding", 10000))) return;
    const after = await wallet();
    t.check(`the fare: ${before} → ${after} (12 coins)`, before - after === 12, `${before} → ${after}`);
    await t.frames(30);
    const camIn = () => g(`(() => { const R = ctx.coach.debug.CO.ride, m = R && R.I.mesh && R.I.mesh.obj; if (!m) return null; const p = m.worldToLocal(ctx.camera.position.clone()); return { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), ok: Math.abs(p.x) < 1.2 && p.y > 1.2 && p.y < 3.3 && Math.abs(p.z) < 6 }; })()`);
    { const c = await camIn(); t.check("the camera is inside the coach, at her seat", !!c && c.ok, JSON.stringify(c)); }
    await t.shot("coach-seat-midwood");
    // ── the real ride: out of Midwood, onto the highway (the clock walked on in small steps so the world keeps up) ──
    const where = () => g(`ctx.coach.riding && ({ town: ctx.town.active ? ctx.town.id : "", d: +ctx.car.d.toFixed(1), s: Math.round(ctx.car.s), x: Math.round(ctx.foot.pos.x), z: Math.round(ctx.foot.pos.z), tau: +ctx.coach.riding.tau.toFixed(1), held: ctx.coach.riding.held })`);
    let left = false, onHw = false, hwShot = false, w = null;
    for (let k = 0; k < 400 && !onHw; k++) {
      await rail(2); await t.frames(3);
      w = await where();
      if (!w.town) left = true;
      if (left && Math.abs(w.d) < 8) onHw = true;
    }
    t.check("she leaves Midwood (on the coach)", left, JSON.stringify(w));
    t.check("…and is out on the highway", onHw, JSON.stringify(w));
    if (onHw) { await rail(10); await t.frames(30); await t.shot("coach-highway-window"); hwShot = true; }
    void hwShot;
    await t.until(`(R => !!R && R.seenRoad && R.lens.name !== "road")(__lulu3d.ctx.coach.debug.CO.ride)`, "the one look at the coach from outside has come and gone", 40000); await t.frames(20);
    { const c = await camIn(); t.check("on the highway the camera is still inside the coach", !!c && c.ok, JSON.stringify(c)); }
    t.check("…no coins picked up on the way", (await wallet()) === after, String(await wallet()));
    // walk the clock down the highway to the exit (the real thing, in steps)
    const P = await g(`(() => { const I = ctx.coach.debug.CO.ride.I, P = I.P; return { tHw1: P.tHw1, tT: P.tT, tTown: P.tTown, dur: P.dur }; })()`);
    for (let k = 0; k < 600; k++) {
      const tau = await g(`ctx.coach.riding ? ctx.coach.riding.tau : 1e9`);
      if (tau === 1e9) { t.check("still riding down the highway", false, JSON.stringify(await g(`ctx.coach.debug.CO.log.slice(-6)`)) + JSON.stringify(await g(`({ st: __lulu3d.state, ph: ctx.foot.debug.F && ctx.foot.debug.F.phase, town: ctx.town.active, s: ctx.car.s })`))); return; }
      if (tau > P.tHw1 - 20) break;
      await rail(Math.min(6, P.tHw1 - 20 - tau)); await t.frames(2);
    }
    // then real time through the exit, the STOP at the T and into Lakewood (the coach waits at the T for the town to stand)
    const inLw = await t.until(`!${CW}.riding || (__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood")`, "into Lakewood", 180000);
    w = await where();
    t.check("she enters Lakewood on the coach", inLw && !!w && w.town === "lakewood", JSON.stringify(w) + JSON.stringify(await g(`ctx.coach.debug.CO.log.slice(-4)`)) + JSON.stringify(await g(`ctx.town.standing`)));
    const off = await t.until(`!${CW}.riding && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "off the coach", 90000);
    t.check("…and gets off ON FOOT at Lakewood's stop", off && await g(`(() => { const sp = ctx.coach.stops("lakewood"); const P = ctx.foot.pos; return ctx.town.id === "lakewood" && ctx.foot.active && sp && Math.hypot(sp.off.x - P.x, sp.off.z - P.z) < 3; })()`), JSON.stringify(await g(`(() => { const sp = ctx.coach.stops("lakewood"), P = ctx.foot.pos; return { town: ctx.town.id, P: [P.x, P.z], off: sp && [sp.off.x, sp.off.z], log: ctx.coach.debug.CO.log.slice(-3) }; })()`)));
    await t.frames(20);
    await t.shot("coach-off-lakewood");
    const car1 = await carRec();
    t.check("her car stayed in Midwood where she left it (features/cars)", (car1.kind === "left" && car1.town === "midwood") || (car1.kind === "with" && JSON.stringify(car1.stub) === JSON.stringify(car0.stub)), JSON.stringify([car0, car1]));
    t.check("Lakewood: its stop is built", await t.until(`!!(${CW}.debug.CO.props)`, "Lakewood's stop", 10000));

    // ── shabbos: no service, the board says so, no boarding ──
    await g(`(ctx.coach.debug.CO.force.service = "shabbos", true)`); await t.frames(4);
    t.check(`Shabbos: the board says so ("${await g(`ctx.coach.boardText()`)}")`, /SHABBOS/.test(await g(`ctx.coach.boardText()`)));
    await leadTo("lakewood", 30); await t.frames(10); await toDoor(); await t.frames(4);
    t.check("…no coach stands at the stop and she can't board", !(await g(`ctx.coach.board()`)) && !(await g(`[...ctx.coach.debug.CO.inst.values()].some(I => I.mesh && I.mesh.obj.visible && Math.hypot(I.mesh.obj.position.x - ctx.foot.pos.x, I.mesh.obj.position.z - ctx.foot.pos.z) < 20)`)));
    await g(`(ctx.coach.debug.CO.force.service = "friday", true)`);
    t.check(`a Friday afternoon: the last coach is a joke on the board ("${await g(`ctx.coach.boardText()`)}")`, /2:45/.test(await g(`ctx.coach.boardText()`)));
    await g(`(ctx.coach.debug.CO.force.service = "ok", true)`);
    // ── Dina's mode: nothing ──
    await g(`(window.__m = ctx.G.mode, ctx.G.mode = "dina", true)`); await t.frames(6);
    t.check("Dina's mode: no stop, no boarding", !(await g(`ctx.coach.debug.CO.props`)) && !(await g(`ctx.coach.board()`)));
    await g(`(ctx.G.mode = window.__m, true)`); await t.frames(6);

    // ── the way back: the punch card's free ride, a nap, off at Midwood's stop ──
    await g(`(ctx.coach.debug.CS.punch = 9, true)`);
    await leadTo("lakewood", 30); await t.frames(10); await toDoor(); await t.frames(4);
    const w0 = await wallet();
    t.check("Lakewood: ✋ BOARD for Brooklyn (🎟️ the free one)", /free ride/.test(String(await g(`(() => { const pr = ctx.foot.debug.interactables && ctx.foot.debug.interactables(); return pr ? pr.label : ""; })()`))) && await g(`ctx.coach.board()`) === true);
    await t.until(`${CW}.riding && ${CW}.riding.phase === "wait"`, "seated", 8000);
    await rail(await g(`-ctx.coach.riding.tau + 1`));
    await t.until(`${CW}.riding && ${CW}.riding.phase === "ride"`, "riding", 10000);
    t.check("the 10th ride is free (no coins) and the card starts again", (await wallet()) === w0 && (await g(`ctx.coach.debug.CS.punch`)) === 0, `${w0} → ${await wallet()} · ${await g(`ctx.coach.debug.CS.punch`)}`);
    // a phone, upright + sideways: the camera stays in the coach
    for (const [W, Hh] of [[390, 844], [844, 390]]) {
      await t.page.setViewportSize({ width: W, height: Hh }); await t.frames(6);
      const c = await camIn(); t.check(`a phone ${W > Hh ? "sideways" : "upright"}: the window seat's camera is inside the coach`, !!c && c.ok, JSON.stringify(c));
    }
    await t.page.setViewportSize({ width: 960, height: 540 }); await t.frames(4);
    // 😴 the nap: after napAfter s the ✋ says so → a soft cut to the last stretch
    if (!t.check("😴 after a while ✋ = nap till we're there", await t.until(`/NAP/.test(document.body.innerText) && ${CW}.riding.phase === "ride"`, "the nap prompt", 40000))) return;
    const tau0 = await g(`ctx.coach.riding.tau`);
    await t.key("e");
    await t.until(`${CW}.riding && ${CW}.riding.nap`, "napping", 4000);
    await t.until(`${CW}.riding.tau > ${tau0} + 60`, "she dozes off, then the cut", 6000);
    await t.frames(20);
    const nz = await g(`({ tau: ctx.coach.riding.tau, dur: ctx.coach.riding.dur, rested: !!(ctx.perks && ctx.perks.has && ctx.perks.has("rested")) })`);
    t.check(`…it cuts to the last stretch (${tau0.toFixed(0)} s → ${nz.tau.toFixed(0)} s of ${nz.dur.toFixed(0)})`, nz.tau > tau0 + 60 && nz.dur - nz.tau < 120, JSON.stringify(nz));
    t.check("…and a nap = 😴 rested", nz.rested !== false, JSON.stringify(nz));
    const inMw = await t.until(`!${CW}.riding || (__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood")`, "into Midwood", 180000);
    t.check("the nap lands in Midwood (the town ahead waited for, if it had to)", inMw && await g(`ctx.town.active && ctx.town.id === "midwood"`), JSON.stringify(await g(`ctx.coach.debug.CO.log.slice(-4)`)) + JSON.stringify(await g(`({ r: ctx.coach.riding, s: ctx.car.s, d: ctx.car.d, st: ctx.town.standing.map(x => [x.town, x.exitS, x.ready]) })`)));
    const off2 = await t.until(`!${CW}.riding && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "off in Midwood", 120000);
    t.check("…off ON FOOT at Midwood's stop (Avenue P)", off2 && await g(`(() => { const sp = ctx.coach.stops("midwood"); const P = ctx.foot.pos; return ctx.town.id === "midwood" && sp && Math.hypot(sp.off.x - P.x, sp.off.z - P.z) < 3; })()`));
    const car2 = await carRec();
    t.check("her car is in Midwood where she left it", (car2.kind === "left" || car2.kind === "with") && (car1.kind !== "left" || (car2.lx === car1.lx && car2.lz === car1.lz) || car2.kind === "with"), JSON.stringify([car1, car2]));
    t.check("no coins came out of the coach (only the fare went in)", (await wallet()) <= w0, `${w0} → ${await wallet()}`);
    // 📍 the Map: the stop is on it
    await g(`(ctx.phone.openPhone("lapmap"), true)`); await t.frames(8);
    const row = await t.L(`(() => { const b = document.querySelector('#lpApp [data-pin="midwood:coach"]'); return b ? b.textContent : null; })()`);
    t.check("📱 🗺️ Map: the Mazel Trails stop has its row (what you get there)", !!row && /Mazel Trails/.test(row), String(row));
    await t.shot("coach-map");
    // 🤝 features/connect: the three rows are there (a regular's ride on the house, Tuvia's tow text, Ima after the late coach)
    const rows = await g(`ctx.connect ? ctx.connect.ROWS.filter(r => /^(coachRegular|tuviaCoach|imaLateCoach)$/.test(r.id)).map(r => r.id + ":" + r.where) : []`);
    t.check("🤝 the coach's connections are rows in features/connect", rows.length === 3, JSON.stringify(rows));
  },
};
