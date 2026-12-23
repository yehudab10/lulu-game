// 🌙 Israel light on its feet + awake after dark (ci/polish-away): the props drawn block by block, the light on the pavement
// (features/town/spill.js), the beach's day + night shifts, and no packs of people at a street's end.
module.exports = {
  name: "awaynight",
  query: "&enable=town,useit,foot,homes,unstuck,atmos&abroad=il&town=telaviv",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, BD = `ctx.telaviv.debug.beach`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun"`, "on foot in Tel Aviv", 90000)) return;
    const sky = (w, rain = 0) => g(`(ctx.atmos.debug.weather("${rain ? "rain" : "clear"}", ${rain}, true), ctx.atmos.debug.time("${w}"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    const put = (x, z, h = 0) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z}); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.h = F.camYaw = ${h}; ctx.cam.snap(); return true; })()`);
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    const out = () => g(`(() => { const O = ${BD}.B.out, any = l => l.some(m => m.visible); return { mode: ${BD}.mode(), day: any(O.day), shut: any(O.shut), eve: any(O.eve), fire: O.flames.some(m => /flame/.test(m.name) && m.visible), light: O.spill.visible, shops: ctx.town.debug.S.T.spill.visible, ball: ${BD}.B.balls.visible }; })()`);

    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "walking", 20000); await t.frames(60);         // (the way in puts her down once more)
    await sky("noon"); await put(30, 80); await t.frames(60);
    const M = await g(`(() => { const a = []; ctx.telaviv.debug.TA.group.traverse(o => { if (o.isMesh && o.name === "Jlm_solid") a.push(o.geometry.attributes.position.count / 3); }); return { n: a.length, max: Math.max(...a), sum: a.reduce((x, y) => x + y, 0) }; })()`);
    t.check(`the city's props are many blocks, not one mesh (${M.n}, the biggest ${M.max} triangles of ${M.sum})`, M.n > 20 && M.max < 40000, JSON.stringify(M));
    const sky0 = await g(`(() => { let n = 0; ctx.scene.traverse(o => { if (o.isInstancedMesh && o.userData.cover !== undefined && o.userData.list) n = o.count; }); return n; })()`);
    const d = await out();
    t.check("noon: the sunbathers are out, the umbrellas open, no fire, no lamplight on the ground", d.mode === "day" && d.day && !d.shut && !d.eve && !d.fire && !d.light && !d.shops && d.ball, JSON.stringify(d));
    await put(196.4, 119.5); await t.frames(12);
    t.check("✋ matkot by day", /MATKOT/.test(await label()), await label());

    await g(`(ctx.il.IL.force = { day: 2, hour: 22 }, true)`); await sky("night"); await put(34, 104); await t.frames(60);
    const n = await out();
    t.check("night: the day people have gone, the umbrellas are folded, the kumzitz is on, the light lies on the ground", n.mode === "night" && !n.day && n.shut && n.eve && n.fire && n.light && n.shops && !n.ball, JSON.stringify(n));
    await put(34, 106.5); await t.frames(12);
    t.check("✋ SIT BY THE FIRE", /FIRE/.test(await label()), await label());
    // sit down: they tell her one, a line at a time, and the next evening another
    await g(`(ctx.foot.debug.interactables().ent.act(), true)`);
    const told = await t.until(`(__lulu3d.ctx.telaviv.debug.beach.FS.line >= 1)`, "somebody tells a story", 25000);
    t.check("she sits down and the circle tells her a story", told, JSON.stringify(await g(`({ line: ${BD}.FS.line, sit: !!ctx.useit.sitting })`)));
    await g(`(ctx.useit.debug.standUp(), true)`); await t.until(`!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.foot.phase === "walk"`, "up again", 8000);
    await g(`(ctx.il.IL.force = { day: 6, hour: 1 }, true)`); await t.frames(60); const sh = await out();
    t.check("Shabbos (Israel's clock): no fire, no guitar, nobody round it", !sh.fire && !sh.eve, JSON.stringify(sh));
    await g(`(ctx.il.IL.force = { day: 2, hour: 22 }, true)`);
    await put(196.4, 119.5); await t.frames(12);
    t.check("no matkot in the dark", !/MATKOT/.test(await label()), await label());

    await sky("noon", 1); await put(30, 80); await t.frames(60);
    const r = await out();
    const sky1 = await g(`(() => { let im = null; ctx.scene.traverse(o => { if (o.isInstancedMesh && o.userData.cover !== undefined && o.userData.list) im = o; }); const a = im.instanceMatrix.array; let nil = 0; for (let i = 0; i < im.count; i++) if (Math.hypot(a[i * 16], a[i * 16 + 1], a[i * 16 + 2]) < 1e-3) nil++; return { n: im.count, nil, of: im.instanceMatrix.count }; })()`);
    t.check("the sky draws the clouds that are out, none shrunk to nothing (more of them in the rain)", sky1.nil === 0 && sky1.n > 40 && sky1.n > sky0, JSON.stringify([sky0, sky1]));
    t.check("rain by day: the beach empties, nobody sits round a wet fire", r.mode === "rain" && !r.day && r.shut && !r.eve && !r.fire, JSON.stringify(r));

    // the crowd put back near her never lands on the very end of a street (everybody who would have gone past it stood on ONE
    // spot there and marched off in step)
    await sky("noon"); await put(0, -15); await t.frames(30);          // (an end of Gordon St is 57 m from here)
    const c = await t.L(`import("./js/features/homes/crowd.js").then(m => { const P = m.C.peds.filter(p => p.kind === "walker"), her = __lulu3d.ctx.foot.pos; let back = 0, end = 0; const at = {};
      for (let k = 0; k < 3; k++) for (const p of P) { if (!m.respawnNear(p, her)) continue; back++; if (Math.min(Math.abs(p.along - p.st.a0 - 8), Math.abs(p.along - p.st.a1 + 8)) < 0.02) end++; }
      return { n: P.length, back, end }; })`);
    t.check(`nobody is put back on the very end of a street (${c.end} of ${c.back})`, c.back > 60 && c.end === 0, JSON.stringify(c));
  },
};
