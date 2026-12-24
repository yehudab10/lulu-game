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
    await g(`(ctx.abroad.startAbroad(), true)`); await t.frames(10); t.check("a run abroad starts where she is", await t.until(`__lulu3d.ctx.deadsea.in() && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "here again", 60000));
    // Shabbos at the bottom of the world: the van is under its cloth, nothing is paid, and she's never stranded (ci/il-road)
    const coins = () => g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`), c0 = await coins(); await g(`(ctx.sherut.debug.R.force.rest = true, 1)`); await t.frames(90); t.check("Shabbos: the van under its cloth", await g(`ctx.deadsea.debug.SH.cloth.length > 0 && ctx.deadsea.debug.SH.cloth.every(m => m.visible)`)); await g(`(ctx.deadsea.debug.ride(), true)`); await t.until(`__lulu3d.ctx.dialogOpen`, "the card's question", 8000); await t.frames(60); const q = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent).join(" | ")`); t.check("every place, no price", /Tel Aviv/.test(q) && !/💰/.test(q), q); for (let i = 0; i < 20 && await g(`!!ctx.dialogOpen`); i++) { await t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog .opt")].find(b => b.style.visibility !== "hidden" && /Tel Aviv/.test(b.textContent)))`); await t.frames(10); }
    t.check("a quiet card, and she's in Tel Aviv, nothing paid", await t.until(`__lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "Tel Aviv", 90000) && await coins() === c0 && await g(`ctx.abroad.at`) === "telaviv"); await g(`(ctx.sherut.debug.R.force.rest = null, 1)`);
  },
};
