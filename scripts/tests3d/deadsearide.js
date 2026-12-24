// 🚐 → 🧂 DOWN TO THE DEAD SEA the way a player goes (ci/il-sea): Tel Aviv's stop, "where to?", the ride itself (features/sherut), a nap, out at
// Ein Kvetch; the same van takes her up again; a next run starts there.
module.exports = {
  name: "deadsearide", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,unstuck,atmos,deadsea,telaviv,jerusalem,sherut,ilhotel,interiors,perks,abroad&abroad=il&town=telaviv",
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "in Tel Aviv", 120000)) return;
    await g(`(ctx.sherut.debug.street.force = false, ctx.law && ctx.law.hold && ctx.law.hold(900), window.__a = null, ctx.sherut.ask().then(v => { window.__a = v; }), true)`);
    await t.until(`__lulu3d.ctx.dialogOpen`, "where to", 8000); await t.frames(50);
    const rows = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`), k = rows.findIndex(r => /Ein Kvetch/.test(r)); t.check("the driver knows Ein Kvetch", k >= 0, rows.join(" | "));
    await t.click(/Ein Kvetch/); t.check("she's on the van", await t.until(`__lulu3d.ctx.sherut.riding && __lulu3d.state === "interior"`, "riding", 60000)); await t.frames(30);
    await g(`ctx.sherut.debug.nap()`); t.check("out at the Dead Sea, on foot", await t.until(`__lulu3d.ctx.deadsea.in() && __lulu3d.state === "footRun" && !__lulu3d.ctx.sherut.riding`, "there", 120000));
    await t.frames(20); t.check("abroad knows where she is", await g(`ctx.abroad.at === "deadsea"`), await g(`ctx.abroad.at`)); t.check("the water is there", await g(`!!ctx.deadsea.debug.SH.water && !ctx.deadsea.debug.C.err`), await g(`ctx.deadsea.debug.C.err`));
    await g(`(ctx.deadsea.debug.ride(), true)`); await t.until(`__lulu3d.ctx.dialogOpen`, "where to, up", 8000); await t.frames(50); const up = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent).join(" | ")`); t.check("and up again: the cities and the airport", /Jerusalem/.test(up) && /Tel Aviv/.test(up) && /Ben Gurion/.test(up), up); await t.click(/Not now/);
    // from the flight: Ben Gurion's kerb → the van → out, and she is where she is (not still at the airport)
    await g(`(ctx.abroad.sherut(), ctx.sherut.debug.R.cur && setTimeout(() => ctx.sherut.debug.nap(), 1500), true)`); await t.until(`(() => { const r = window.__interiors.room; if (r && r.def.id === "sherut" || __lulu3d.ctx.sherut.riding) __lulu3d.ctx.sherut.debug.nap(); return r && r.def.id === "benGurion" && r.ready && __lulu3d.state === "interior"; })()`, "at the airport", 90000); await t.frames(20);
    await g(`(() => { const r = window.__interiors.room, h = (r.hotspots || r.hots).find(q => q.id === "bgKerb"); r.data.stamped = true; h.action(r); return true; })()`); await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => /Ein Kvetch/.test(b.textContent))`, "the kerb asks", 8000); await t.frames(40); await t.click(/Ein Kvetch/);
    for (let i = 0; i < 12 && !(await g(`!!ctx.sherut.riding`)); i++) { await t.tap(0); await t.frames(14); } t.check("on the van from the kerb", await g(`!!ctx.sherut.riding`)); await t.until(`__lulu3d.state === "interior" && window.__interiors.room.def.id !== "benGurion"`, "in it", 30000); await t.frames(10); await g(`ctx.sherut.debug.nap()`);
    t.check("out at the Dead Sea, and abroad knows it", await t.until(`__lulu3d.ctx.deadsea.in() && __lulu3d.state === "footRun" && !__lulu3d.ctx.sherut.riding`, "there again", 120000) && await g(`ctx.abroad.at === "deadsea"`), await g(`ctx.abroad.at`)); await t.frames(20);
    await g(`(ctx.abroad.startAbroad(), true)`); await t.frames(10); t.check("a run abroad starts where she is", await t.until(`__lulu3d.ctx.deadsea.in() && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "here again", 60000));
  },
};
