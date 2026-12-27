// 🎡 CONEY ISLAND's life (ci/coney): Bun Intended (order, pay, the food really in her hand, eaten → a boost), the gulls (a
// stolen frank is replaced on the house; under the awning they leave her alone), shells → the twins' castle, Zaidy's hat, the
// painter at sunset, the pier's sunset; closed on Shabbos; no coins paid by any of it.
module.exports = {
  name: "coneylife",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,coney,interiors,perks,pins",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, shots = process.argv.includes("--shots");
    const err = () => g(`ctx.coney.debug.C.err || ctx.coney.debug.Q.err`);
    const put = (x, z, h = 0) => g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z}); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam.free) ctx.cam.free.yaw = ${h}; ctx.cam.snap(); return true; })()`);
    const label = () => g(`(() => { const s = ctx.foot.debug.interactables(); return s ? s.label : ""; })()`);
    const D = `__lulu3d.ctx.coney.debug`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: 11 }), true)`);
    await g(`(window.__go = null, ctx.coney.go("hotdogs").then(v => window.__go = v), true)`);
    if (!await t.until(`window.__go != null && ${D}.stand.who`, "at the stand", 120000)) return t.check("stand", false, await err());
    await put(21, 72.4, Math.PI); await t.frames(20);
    t.check("✋ order from Frieda", /FRIEDA/.test(await label()), await label());
    if (shots) { await put(21, 81, Math.PI); await t.frames(30); await t.shot("stand"); await put(21, 72.4, Math.PI); }
    const c0 = await g(`L3.wallet ? L3.wallet.coins : ctx.wallet ? ctx.wallet.coins : JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`);
    await g(`(ctx.coney.debug.order(ctx.coney.attraction("hotdogs").kit), true)`);
    await t.until(`__lulu3d.ctx.dialogOpen`, "her menu", 8000); await t.frames(20); if (shots) await t.shot("menu");
    // (a tap while her line is still being written only finishes the line: tap again, as a player does)
    for (let i = 0; i < 12 && await g(`[...document.querySelectorAll("#dialog button")].some(b => /frank with everything/i.test(b.textContent)) && ctx.dialogOpen`); i++) { await t.click(/frank with everything/i); await t.frames(4); }
    if (!await t.until(`${D}.food.kind === "frank"`, "the frank is in her hand", 20000)) return t.check("order", false, await err());
    for (let i = 0; i < 6 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(10); }
    const c1 = await g(`JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`);
    t.check("it cost 7 coins", c1 === c0 - 7, `${c0} → ${c1}`);
    if (shots) { await put(21, 77, 0.6); await t.frames(20); await t.shot("frank"); }
    // the hour is the sky's, as at every shop and on her 📱 (it was the real one: at half past eleven at night Frieda was shut under the noon sun)
    const noon = await g(`(() => { const A = ctx.atmos.debug, C = ctx.coney.debug.C, D = window.Date, w = ctx.worldDate, c0 = ctx.atmos.clock, op = C.force.open; delete C.force.open; A.time("noon"); ctx.worldDate = () => new D(2026, 10, 16, 23, 30);
      try { const s = C.defs.find(d => d.id === "hotdogs"), l = s && s.actions[0].label; return { label: typeof l === "function" ? l() : l, phone: ctx.daytime.hourNow() }; } finally { A.time(c0); ctx.worldDate = w; if (op !== undefined) C.force.open = op; } })()`);
    t.check(`Frieda goes by the sun over her stand (${JSON.stringify(noon)})`, /ORDER/.test(noon.label || "") && noon.phone > 11 && noon.phone < 14);
    // the sea goes at the sea's pace (the clock was read in milliseconds: the ship crossed the horizon in a second, every gull changed its post at every frame)
    const sea = () => g(`(() => { const G = ctx.coney.debug.gulls, s = ctx.coney.debug.shore.S.ship; return { at: Date.now(), k: G.list.map(b => b.k), c: G.list.filter(b => b.circ).map(b => [b.x, b.z]), ship: s ? s.position.x : null }; })()`);
    const s0 = await sea(); await t.page.waitForTimeout(1200); const s1 = await sea(), sec = (s1.at - s0.at) / 1000, moved = s1.k.filter((k, i) => k !== s0.k[i]).length;
    t.check(`the gulls stay where they sit and the ship takes its time (${moved} of ${s0.k.length} moved in ${sec.toFixed(1)} s, ship ${Math.round(Math.abs(s1.ship - s0.ship))} m)`, s0.k.length > 5 && moved <= 3 && Math.abs(s1.ship - s0.ship) < 3 * sec && s1.c.every((c, i) => Math.hypot(c[0] - s0.c[i][0], c[1] - s0.c[i][1]) < 12 * sec));
    // the gulls: under the awning no dive; out on the boards one takes it; the next is on the house
    await put(21, 74, 0); await g(`(ctx.coney.debug.gulls.next = 0, true)`); await t.frames(30);
    t.check("under the awning the gulls leave her alone", !(await g(`!!ctx.coney.debug.gulls.dive`)));
    await put(21, 87, 0); await g(`(ctx.coney.debug.food.t = 99, ctx.coney.debug.gulls.next = 0, true)`);
    if (shots) { await t.until(`${D}.gulls.dive && ${D}.gulls.dive.phase === "down"`, "the dive", 8000); await t.until(`${D}.gulls.dive && ${D}.gulls.dive.t > 0.35`, "half way down", 4000); await t.shot("gull"); }
    await t.until(`${D}.gulls.stole > 0`, "a gull takes it", 15000);
    t.check("robbed: nothing in her hand, Frieda owes her one", await g(`!ctx.coney.debug.food.kind && ctx.coney.debug.food.robbed === 1`));
    await g(`(ctx.coney.debug.give("knish"), ctx.coney.debug.food.bites = 1, ctx.coney.debug.food.t = 0, true)`);
    await t.until(`!${D}.food.kind`, "the last bite", 6000);
    t.check("eaten → fed", await g(`ctx.perks.has("fed")`));
    // shells → the castle
    const q = await g(`ctx.coney.debug.shellAt(3)`); await put(q.x, q.z, 0); await t.frames(6);
    t.check("✋ a shell on the wet sand", /SHELL/.test(await label()), await label());
    await g(`(ctx.coney.debug.findSpot(), ctx.coney.debug.take(), true)`);
    t.check("the shell is hers, gone from the sand", await g(`ctx.coney.debug.save.shells === 1 && ctx.coney.debug.save.got.includes(3)`));
    if (shots) { await g(`(ctx.coney.debug.save.shells = 11, true)`); const r = await g(`ctx.coney.debug.shellAt(5)`); await put(r.x, r.z, 0); await g(`(ctx.coney.debug.findSpot(), ctx.coney.debug.take(), true)`); await put(-21.5, 130, 0); await t.frames(20); await t.shot("castle"); }
    // the hat on the far rocks
    const rk = await g(`ctx.coney.debug.ROCK`); await put(rk.x - 1.8, rk.z, 1.5); await t.frames(10); if (shots) await t.shot("hat");
    t.check("✋ the brown hat", /HAT/.test(await label()), await label());
    await g(`(ctx.coney.debug.findSpot(), ctx.coney.debug.take(), true)`); t.check("found once, for good", await g(`ctx.coney.debug.save.hat === 1 && !ctx.coney.debug.life.hat`));
    // the painter + the sunset
    await g(`(ctx.atmos.debug.time("sunset"), true)`); await t.frames(6);
    t.check("it's sunset", await g(`ctx.coney.debug.sunsetNow()`), await g(`JSON.stringify(ctx.atmos.info().phase)`));
    if (shots) { await put(-81, 89, 0.4); await t.frames(70); await t.shot("painter"); await put(-60, 201, 0); await t.frames(30); await t.shot("sunset"); }
    // the sea says no
    await put(80, 151, 0); await g(`(ctx.foot.debug.F.pos.z += 9, true)`); await t.frames(40);
    const z = await g(`ctx.coney.toLocal(0, ctx.foot.pos.z).z`); t.check("a wave sends her back (never out to sea)", z < 154.5, z);
    // Shabbos
    await g(`(ctx.coney.debug.C.force.shut = true, true)`); await put(21, 72.4, Math.PI); await t.frames(40);
    t.check("closed on Shabbos: no order", !/FRIEDA/.test(await label()), await label()); if (shots) { await put(21, 82, Math.PI); await t.frames(60); await t.shot("closed"); }
    const c2 = await g(`JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`); t.check("nothing here pays coins", c2 <= c1, `${c1} → ${c2}`);
    t.check("nothing threw", !(await err()), await err());
  },
};
