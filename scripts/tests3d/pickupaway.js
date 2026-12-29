// 🔖 A REFRESH IN ISRAEL (features/pickup › overseas): she stood in Jerusalem, or was inside something there, and the page ended. She began at the city's first corner on Yaffo.
// STREET (where she stood) · ROOM (outside the door she went in by; what she paid stays paid, once) · AGAIN (twice at once: the city's own start) · STAY (a bed of hers in town:
// where she stood all the same, and in her bed if that's where she was) · QUIT (the title on purpose: the city's own start).
module.exports = {
  name: "pickupaway", viewport: { width: 844, height: 390 },
  query: "&enable=pickup,town,world,foot,abroad,jerusalem,ilhotel,ilstreet,interiors,phone,unstuck,onegame&abroad=1",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, abroad: { region: "il", at: "jerusalem", trips: 1 } } },
  async run(t) {
    const g = t.game, D = "ctx.pickup.debug", J = JSON.stringify;
    const play = async n => { await g(`(ctx.resumeUpdatedPlay ? ctx.resumeUpdatedPlay() : L3.startRun({ mode: "cruise" }), true)`); const ok = await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && (__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" || __lulu3d.state === "interior")`, `${n}: she's in Jerusalem`, 60000); await t.frames(20); return ok; };
    const again = async n => { await t.page.reload(); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, `${n}: the title is back`, 60000); await t.frames(10); };
    const at = () => g(`(() => { const L = ${D}.here(); return { st: ctx.state, room: window.__interiors && __interiors.room ? __interiors.room.def.id : "", L }; })()`), far = (a, b) => (a && b ? Math.hypot(a.lx - b.lx, a.lz - b.lz) : 999), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    // (a clean spot well away from the city's own start)
    const stand = dir => g(`(() => { ${D}.P.used = 0; const F = ctx.foot.debug.F, p = F.pos; for (let r = 45; r < 120; r += 5) for (let a = 0; a < 6.2; a += 0.4) { const x = p.x + Math.sin(a + ${dir}) * r, z = p.z + Math.cos(a + ${dir}) * r; if (!ctx.unstuck.normal(x, z, "foot")) { p.set(x, 0, z); return true; } } return false; })()`);
    if (!await play("first")) return; const start = (await at()).L; t.check("a first page: the city's own start", !!start, J(start));
    t.check("a clean spot down the street", await stand(0)); await t.frames(10); const a = (await at()).L; await g(`(${D}.mark(), true)`); await again("street"); await play("street"); const b = await at();
    t.check("refreshed in the street: she stands where she stood", far(a, start) > 30 && far(a, b.L) < 4, J({ start, a, b }));
    await again("again"); await play("again"); const c = (await at()).L; t.check("refreshed again at once: the city's own start", far(c, start) < 6, J({ start, c }));
    await stand(1); await t.frames(10); const d = (await at()).L; await g(`(${D}.mark(), true)`); const c0 = await coins();
    await t.L(`import("./js/features/ilstreet/shops.js").then(m => import("./js/features/ilstreet/shoplines.js").then(D => m.enter(Object.keys(D.SHOPS).find(k => D.SHOPS[k].town === "jerusalem"))))`); await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "inside", 40000); await t.frames(20);
    await t.L(`import("./js/core/save.js").then(m => (m.wallet.spend(30), true))`); const inn = await at(); await g(`(${D}.mark(), true)`); await again("room"); await play("room"); const e = await at();
    t.check("refreshed inside: outside the door she went in by, not at the city's start", inn.st === "interior" && e.st === "footRun" && far(d, start) > 30 && far(d, e.L) < 4, J({ inn, d, e })); t.check("…what she paid in there is paid once", await coins() === c0 - 30, `${c0} → ${await coins()}`);
  },
};
