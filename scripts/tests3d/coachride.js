// 🚌 THE RIDE AS SHE SEES IT (ci/polish-connect part 7): on the Mazel Trails the screen shows the inside of a coach with her at her window
// (it was dark grass and nobody), whoever speaks is in the picture, the lens never goes through a head nor below one, the nap ends at
// the end of the ramp, Shimon calls the right town, and the coach still stands there when she's off it. Nobody steals a car miles away.
module.exports = {
  name: "coachride", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=coach,homes,foot,town,useit,world,cars,law,atmos,heist,connect&randomCalls=0",
  save2d: { totalCoins: 200 }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, rail = s => t.L(`import("./js/features/town/rail.js").then(m => m.railSkip(${s}))`), RD = `__lulu3d.ctx.coach.riding`, R = `__lulu3d.ctx.coach.debug.CO.ride`;
    await g(`(L3.startRun({ mode: "cruise", quick: true }), ctx.law.hold(3600), ctx.G.invT = 9999, ctx.coach.debug.CO.force.service = "ok", ctx.town.load("lakewood"), true)`);
    if (!await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000)) return;
    await g(`(ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active`, "in Lakewood", 60000);
    await g(`(ctx.foot.start("droveOff"), ctx.atmos.debug.time("night"), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.phase === "walk" && !!__lulu3d.ctx.coach.stop`, "on foot", 30000);
    await rail(await g(`ctx.coach.next("lakewood").in - 9`)); await t.frames(20);
    // (ci/bugs-touch) what they whisper about a safe is true: it asked homes for it by a name homes never had, and nobody ever said it
    const who = await g(`(() => { const n = ctx.coach.debug.gossip(), h = ctx.homes.homes().filter(h => h.name === n).map(h => ctx.homes.debug.byId(h.key)); return { n, safe: h.some(x => !!ctx.homes.debug.safes.leadFor({ key: "x", ap: x.ap }, { list: [x] })) }; })()`); t.check("the family they gossip about has a safe", !!who.n && who.safe, JSON.stringify(who));
    await g(`(() => { const b = ctx.coach.stop.board, F = ctx.foot.debug.F; F.pos.set(b.x, 0, b.z); F.lulu.obj.position.set(b.x, 0, b.z); return true; })()`); await t.frames(6);
    t.check("✋ says what it is, short enough for an upright phone", await t.L(`(() => { const p = document.querySelector("#hud .prompt, .prompt"), r = p && p.getBoundingClientRect(); return !!r && /RIDE TO BROOKLYN/.test(p.textContent) && r.left >= 4 && r.right <= innerWidth - 4; })()`), String(await t.L(`(document.querySelector(".prompt") || {}).textContent`)));
    if (!t.check("she boards", await g(`ctx.coach.board()`))) return;
    if (!await t.until(`${RD} && ${RD}.phase === "ride"`, "it pulls out", 30000)) return;
    /** On the screen (NDC) + the lens in the coach: { her, lens, head (the nearest head to the lens, m), seat (how far she is from her seat) }. */
    const see = () => g(`(() => { const R = ctx.coach.debug.CO.ride, m = R.I.mesh.obj, c = ctx.camera, V = c.position.constructor; m.updateMatrixWorld(); c.updateMatrixWorld();
      const o = ctx.foot.debug.F.lulu.obj, up = (q, y) => new V(q.x, q.y + y, q.z), p2 = v => { const q = v.clone().project(c); return { x: +q.x.toFixed(2), y: +q.y.toFixed(2), on: q.z < 1 && Math.abs(q.x) < 0.98 && Math.abs(q.y) < 0.9 }; };
      const l = m.worldToLocal(c.position.clone()), hl = m.worldToLocal(o.position.clone()), s = ctx.coach.debug.SEATS[R.k], heads = [up(hl, 1.05)].concat(R.cast.map(p => up(p.obj.position, 1.05)));
      return { shot: R.lens.name, vis: o.visible, her: p2(m.localToWorld(up(hl, 1.05))), lens: [+l.x.toFixed(2), +l.y.toFixed(2), +l.z.toFixed(2)], near: +Math.min(...heads.map(h => h.distanceTo(l))).toFixed(2), seat: +Math.hypot(hl.x - s.x, hl.z - s.z).toFixed(3),
        who: R.scene && R.scene.obj ? p2(R.scene.who === "lulu" ? m.localToWorld(up(hl, 1.05)) : m.localToWorld(up(R.scene.obj.position, 1.05))) : null, u: R.lens.u }; })()`);
    // out of town, on the highway at 60 mph
    for (let i = 0; i < 9; i++) { await rail(5); await t.frames(6); }
    await t.until(`__lulu3d.ctx.coach.riding.tau > 52 && !__lulu3d.ctx.town.active`, "on the highway", 30000);
    const got = { her: false, who: 0, whoOn: 0, near: 9, low: 9, seat: 0, road: false, shots: new Set() };
    for (let i = 0; i < 60; i++) {
      await t.frames(13); const s = await see(); got.shots.add(s.shot); got.seat = Math.max(got.seat, s.seat);
      if (s.shot === "road") { got.road = true; continue; }
      got.near = Math.min(got.near, s.near); got.low = Math.min(got.low, s.lens[1]);
      if (s.shot === "her" && s.u >= 1 && s.vis && s.her.on) got.her = true;
      if (s.who && s.u >= 1) { got.who++; if (s.who.on) got.whoOn++; }
    }
    const say = JSON.stringify(Object.assign({}, got, { shots: [...got.shots] }));
    t.check("she's in the picture, at her window", got.her, say);
    t.check("…in her own seat at 60 mph, not a row further back", got.seat < 0.06, String(got.seat));
    t.check("whoever speaks is in the picture", got.who > 0 && got.whoOn === got.who, `${got.whoOn} of ${got.who}`);
    t.check("the coach is seen from outside once, out on the road", got.road, say);
    t.check("the lens never goes through a head, nor below one", got.near > 0.45 && got.low > 2.3, `nearest ${got.near} m, lowest ${got.low}`);
    await t.page.setViewportSize({ width: 844, height: 390 }); await g(`(ctx.coach.debug.CO.ride.scene = null, ctx.coach.debug.CO.ride.sceneAt = 1e9, ctx.coach.debug.CO.ride.lens.go("her"), true)`); await t.frames(40);
    { const s = await see(); t.check("sideways: she's in it too", s.her.on, JSON.stringify(s)); } await t.page.setViewportSize({ width: 390, height: 844 });
    const aw = await t.L(`import("./js/features/heist/snatch.js").then(m => ({ away: m.CT.awayT, ev: !!m.CT.ev }))`);
    t.check("nobody is at her car while she's miles away from it", aw.away === 0 && !aw.ev, JSON.stringify(aw));
    // the nap: seen, then the ramp; the right town; off
    await g(`(ctx.coach.debug.CO.ride.snack = true, ctx.coach.debug.nap(), true)`); await t.frames(20);
    t.check("she's seen dozing off before the cut", (await g(`ctx.coach.riding.tau`)) < 200);
    await t.until(`${RD}.tau > 250`, "the cut", 6000);
    const left = await g(`ctx.coach.riding.dur - ctx.coach.riding.tau`); t.check("…and wakes up arriving (it was a minute and a half)", left < 50, `${left.toFixed(0)} s to go`);
    const word = await t.until(`[...document.querySelectorAll(".fbub")].some(e => /Brooklyn! Next is Avenue P/.test(e.textContent))`, "Shimon wakes her", 8000); t.check("Shimon calls the town she's coming to", word);
    if (!await t.until(`!${RD} && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "off in Midwood", 120000)) return;
    t.check("in Midwood, on her feet", await g(`ctx.town.id === "midwood" && ctx.foot.debug.F.lulu.obj.position.y < 0.1 && ctx.foot.debug.F.lulu.obj.visible`));
    await t.frames(60);
    t.check("…and the coach still stands beside her", await g(`[...ctx.coach.debug.CO.inst.values()].some(I => I.mesh && I.mesh.obj.visible && Math.hypot(I.mesh.obj.position.x - ctx.foot.pos.x, I.mesh.obj.position.z - ctx.foot.pos.z) < 16)`));
  },
};
