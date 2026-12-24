// 🧂 THE DEAD SEA with a controller (roadmap 111 · 12, ci/il-sea): off the sherut, down to the water, picked up, a stand, a roll that comes
// back, a word with a regular, the paper and the drift, the lifeguard's rope, out again · the sherut's list · Shabbos · the draw budget.
module.exports = {
  name: "deadsea", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,unstuck,atmos,deadsea,telaviv,ilhotel,interiors,perks,shops&abroad=il&town=deadsea",
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.deadsea.debug", W = "__lulu3d.ctx.deadsea.debug";
    const put = (x, z, h = Math.PI) => g(`(() => { const F = ctx.foot.debug.F, w = ctx.deadsea.toWorld(${x}, ${z}); F.pos.set(w.x, 0, w.z); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = ${h}; ctx.cam.free.yaw = ${h}; return true; })()`);
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.deadsea.in() && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "at Ein Kvetch", 120000)) return;
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), ${D}.C.force.shut = false, true)`); await t.frames(20);
    t.check("she's abroad, at the Dead Sea, with no car", await g(`ctx.region.id === "il" && ctx.abroad.at === "deadsea" && !ctx.foot.debug.F.car`));
    t.check("the kerb at Ben Gurion lists it", await g(`ctx.abroad.destinations().some(d => d.id === "deadsea")`));
    const n = await t.L(`(() => { const r = __lulu3d.renderer; return [r.info.render.calls, r.info.render.triangles]; })()`);
    t.check(`cheap on LOW (${n[0]} draws, ${n[1]} triangles)`, n[0] < 90 && n[1] < 90000, n.join());
    // the way down to the water, by stick
    await put(4, -40); await t.frames(5); t.check("her own clothes on the sand", !(await g(`ctx.deadsea.swim && ctx.deadsea.debug.FL.on`)));
    await t.stick(0, -1); const up = await t.until(`${W}.FL.on`, "the water takes her", 30000);
    t.check("she walks in and it picks her up", up); t.check("in the whole swim dress: top, skirt, leggings, water shoes", await g(`(() => { const k = ctx.foot.obj.userData.outfitKey || ""; return ["swim_top", "swim_skirt", "swim_tights", "swim_shoes"].every(s => k.includes(s)); })()`), await g(`ctx.foot.obj.userData.outfitKey`));
    const lying = await t.until(`${W}.FL.B && ${W}.FL.B.tilt > 1`, "lying down", 3000); t.check("on her back at once", lying);
    await t.frames(80); await t.stick(0, 0); const z = await g(`${D}.FL.B.z`); t.check("paddling takes her out", z < -53, String(z)); await t.shot("float");
    await t.frames(120); await t.tap(1); t.check("○ tries to stand", await t.until(`${W}.FL.B.stand > 0`, "standing", 1500)); await t.until(`${W}.FL.B.stand <= 0 && ${W}.FL.B.tilt > 1`, "back down", 6000); t.check("and it puts her back", await g(`${D}.FL.on && ${D}.FL.B.tilt > 1`));
    await t.frames(260); await t.tap(2); await t.until(`Math.abs(${W}.FL.B.roll) > 1`, "rolling", 3000); await t.frames(200); t.check("one roll rocks her and she comes back dry", await g(`${D}.FL.on && !${D}.E.on && Math.abs(${D}.FL.B.roll) < 0.6`), await g(`${D}.FL.B && ${D}.FL.B.roll`));
    // a word with Mrs. Bluma: her clue
    await g(`(() => { const f = ${D}.people.L.list.find(q => q.def.id === "bluma"), B = ${D}.FL.B; B.x = f.B.x + 1.8; B.z = f.B.z; B.vx = B.vz = 0; return true; })()`); await t.frames(5);
    await t.tap(0); t.check("✋ beside her: Mrs. Bluma talks", await t.until(`__lulu3d.ctx.dialogOpen`, "talking", 4000)); await t.frames(60); await t.tap(0); await t.frames(30);
    for (let i = 0; i < 14 && !await g(`${D}.S.clueDay`); i++) { await t.tap(0); await t.frames(20); }
    t.check("the crossword: one clue asked and answered", !!(await g(`${D}.S.clueDay`)), await g(`JSON.stringify([${D}.S.clue, ${D}.S.clueDay])`));
    for (let i = 0; i < 20 && await g(`ctx.dialogOpen || ${D}.people.L.busy`); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(16); } t.check("still floating after the talk", await g(`${D}.FL.on`));
    // the paper, the drift, the rope
    await g(`(() => { const B = ${D}.FL.B; B.x = 40; B.z = -88; return true; })()`); await t.frames(6); await t.tap(0); t.check("✋ alone: the paper", await t.until(`${W}.FL.reading`, "reading", 3000)); await t.frames(60); t.check("it's in her hands", await g(`${D}.FL.paper.visible && ${D}.FL.paper.parent === ctx.foot.obj`)); await t.shot("paper");
    const x0 = await g(`${D}.FL.B.x`); await t.frames(240); const x1 = await g(`${D}.FL.B.x`); t.check("a reader drifts", x1 > x0 + 0.5, `${x0} → ${x1}`);
    await g(`(${D}.FL.B.x = 90, true)`); t.check("past the buoys: the rope", await t.until(`${W}.FL.rope > 0`, "the rope", 4000)); t.check("…and she's hauled back", await t.until(`!${W}.FL.rope && ${W}.FL.B.x < 14`, "hauled", 40000));
    await t.frames(20); await g(`(ctx.cam.free.yaw = 0, true)`); await t.stick(0, -1); for (let i = 0; i < 60 && await g(`${D}.FL.on`); i++) { await g(`(ctx.cam.free.yaw = 0, true)`); await t.frames(15); }
    await t.stick(0, 0); t.check("in to the shore: she gets up and walks", await g(`!${D}.FL.on && ctx.foot.phase === "walk"`), await g(`JSON.stringify(${D}.FL.B)`)); await t.frames(10);
    t.check("upright, on the ground", await g(`Math.abs(ctx.foot.obj.rotation.x) < 0.3 && Math.abs(ctx.foot.obj.position.y - 0.05) < 0.4`));
    // the promenade: dressed again; the sherut knows three places; a friend's bed
    await put(-26, -5.6); await t.frames(20); t.check("dressed again by the promenade", !(await g(`ctx.deadsea.swim`)));
    await put(-30, -5.4); await t.frames(10); t.check("the sherut's ✋", /SHERUT/.test(await label()), await label()); await t.tap(0); await t.until(`__lulu3d.ctx.dialogOpen`, "where to", 4000); await t.frames(40);
    const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent).join("|")`); t.check("Tel Aviv and the airport", /Tel Aviv/.test(opts) && /Ben Gurion/.test(opts), opts); await t.tap(1); await t.frames(20); for (let i = 0; i < 6 && await g(`ctx.dialogOpen`); i++) { await t.tap(1); await t.frames(10); }
    t.check("a bed for the night in the town's data", await g(`ctx.ilhotel.places("deadsea").some(p => p.kind === "hostel" && p.price === 35)`)); await put(-14, 8.8, 0); await t.frames(15); t.check("its door", /HOSTEL/.test(await label()), await label());
    await put(6, 7.2, 0); await t.frames(10); t.check("the kiosk's ✋", /KIOSK/.test(await label()), await label());
    // Shabbos
    await g(`(${D}.C.force.shut = true, true)`); await put(4, -46); await t.stick(0, -1); await t.frames(120); await t.stick(0, 0); t.check("on Shabbos she sits this one out", !(await g(`${D}.FL.on`)) && await g(`ctx.deadsea.toLocal(0, ctx.foot.pos.z).z > -50`));
    t.check("nothing threw", !(await g(`${D}.C.err`)), await g(`${D}.C.err`));
  },
};
