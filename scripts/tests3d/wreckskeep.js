// 🏚️ A WRECK SHE KEEPS, and one she sits on (features/wrecks): an ordinary home with its own worth, rent and colors · fixing a sold ceiling with her own hands · THE BILLS · asking around · Shabbos · nothing in Dina's mode
const { base, kit } = require("../lib/wrecks.js");
module.exports = Object.assign(base(), {
  name: "wreckskeep",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D, RT = K.RT, coins = () => g(`L3.wallet.coins`); await K.boot();
    const fix = `const W = ${D}.R.bestFor(o, "quiet"); Object.assign(o.ways, W.ways); for (const j in o.ways) o.marks[j] = 1; o.out = o.junk.slice(); o.put = W.put; o.paint = { living: ["pond", 1], bed: ["butter", 1], kitchen: ["oat", 1] }; if (o.ways.carpet) o.ways.carpet = "wood"`;
    const id = await K.fall(`o.ask = 2000; o.kind = 0; o.ways = { carpet: "shag", wall: "walls", leak: "drip", lights: "flicker", pigeon: "pigeon" }; ${fix}`); await K.buy(); const want = await g(`${D}.R.kept(${D}.S.mine["${id}"])`);
    t.check("kept", await g(`${D}.keep("${id}").then(w => w === "")`) && await t.until(`__lulu3d.ctx.realestate.owns("${id}")`, "hers", 10000)); const q = await g(`ctx.realestate.quote("${id}")`);
    t.check(`an ordinary home of hers now, worth what she made of it: ${want.worth}`, await g(`ctx.realestate.count() === 1 && !${D}.S.mine["${id}"]`) && Math.abs(q.value - want.worth) <= want.worth * 0.04 + 50 && q.net < 2000 + 1750);
    const rent = await g(`(() => { const R = ctx.realestate.debug; ctx.realestate.findTenant("${id}", 1); const L = R.RN.rentToday(ctx.realestate.today() + 1).concat(R.RN.rentToday(ctx.realestate.today() + 2)); return Math.max(...L.map(x => x.n)); })()`); t.check(`the rent is better than an ordinary house's of that price: ${rent} a day`, rent > want.worth * 0.01 * 1.5 && rent < want.worth * 0.01 * 2); await g(`(ctx.realestate.tenantOut("${id}"), 1)`);
    await K.at(id, 0, 0.6, 20); await g(`(ctx.realestate.goIn("${id}"), 1)`); t.check("inside: the colors she painted, the floor she polished", await t.until(`${RT} && ${RT}.ready && ${RT}.def.id === "realestateHouse"`, "in", 40000) && await g(`${RT}.data.wallM.color.getHexString() === "f6de9c"`)); await t.frames(20); await t.shot("kept"); await K.leave();
    // ── a ceiling that came back, with a wrench ──
    await g(`(() => { const L = ${D}.candidates(), r = L[3]; ${D}.S.sold.unshift({ id: r.id, b: "cry", town: "midwood", address: r.address, day: 0, r: "", good: 1 }); ${D}.S.back = [{ id: r.id, b: "cry", town: "midwood", address: r.address, job: "leak", price: 4000, due: 0, told: 1 }]; ${D}.street.F.key = ""; return 1; })()`); const sid = await g(`${D}.S.sold[0].id`), c1 = await coins();
    t.check("she's let in with a wrench", await K.enter(sid, `{ fix: ${D}.S.back[0] }`)); await t.frames(20); await t.shot("fixing"); await K.hot("wrValve"); for (let i = 0; i < 3; i++) await K.hot("wrPipe"); await K.hot("wrPlaster", true, 20); await g(`(${RT}.data.w.st.p = 1, 1)`); await t.until(`__lulu3d.ctx.dialogOpen || __lulu3d.state === "footRun"`, "she says something", 40000); await K.over(`${RT} && ${RT}.leaving`); await t.until(`__lulu3d.state === "footRun"`, "out", 40000);
    t.check("dry for the price of the plaster, and nobody goes to court", c1 - await coins() === 130 && await g(`${D}.S.back.length === 0`));
    // ── sitting on one: THE BILLS ──
    const id2 = await K.fall(`o.ask = 1500`); await K.buy(); t.check("another one while she's at it: nobody says no", !!(await K.w(id2))); const bill = () => g(`ctx.highlife.debug && ctx.highlife.debug.keeps ? 0 : 0`); await bill();
    const lines = n => t.L(`import("./js/features/highlife/index.js").then(m => m.KEEPS.find(k => k.id === "wrecks").lines().reduce((a, l) => a + l[1], 0))`); t.check("nothing for the first days", await lines() === 0); await g(`(${D}.S.played += 5, 1)`); t.check("then the City, about the lawn: 30 a day", await lines() === 60);
    const c2 = await coins(); await t.L(`import("./js/features/highlife/index.js").then(m => (m.KEEPS.find(k => k.id === "wrecks").behind(3), 1))`); t.check("three weeks behind: the City sells it, and she gets a third back", !(await K.w(id2)) && await coins() === c2 + 500);
    // ── the realtor, Shabbos ──
    t.check("the realtor will ask around: a dearer one, now", await g(`(() => { ${D}.S.offer = null; const h = ${D}.S.hot, a = ${D}.R.blank("x", "same", h).ask, b = ${D}.R.blank("x", "same", h + 1).ask; return b > a && !!${D}.fall(1); })()`)); const id3 = await g(`${D}.S.offer.id`);
    await g(`(${D}.WR.force.holy = true, ${D}.street.F.key = "", 1)`); await K.at(id3, 0.2, 3.2, 40); t.check("on Shabbos nobody stands on the lawn and sells", await g(`${D}.street.F.people.length === 0`)); await g(`(${D}.WR.force.holy = false, 1)`); await K.buy(); await K.enter(id3); await g(`(${D}.WR.force.holy = true, 1)`); const c3 = await coins();
    await K.hot("wrPaint_living", true, 20); t.check("she may look, but the wall can wait", !(await t.L(`__lulu3d.ctx.dialogOpen`)) && await coins() === c3); await g(`(${D}.WR.force.holy = false, 1)`); await K.leave();
    t.check("five days and nobody took it: the next one is somebody else's luck", await g(`(() => { ${D}.fall(); if (!${D}.S.offer) return false; for (let i = 0; i < 5; i++) ${D}.newDay(); return ${D}.S.offer === null && ${D}.S.next > 0; })()`));
    t.check("nothing of it in Dina's mode", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const on = ctx.wrecks.on; ctx.G.mode = m; return on === false && ctx.wrecks.on === true; })()`));
  },
});
