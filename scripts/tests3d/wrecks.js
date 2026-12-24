// 🏚️ A WRECK, from the lawn to the sale (features/wrecks, roadmap 105 A), played on a sideways phone:
//   a house falls down → its people on the lawn, nobody else may buy that door → bought once, never on an empty pocket → they're at her mother-in-law's → in → the sign on the lawn → three people walk
//   round and talk about what is there → one pays → the street changes · kept → an ordinary home with its own worth and a better rent · the ceiling comes back · Shabbos · the bills · `?wrecks=0`
const { base, kit } = require("../lib/wrecks.js");
module.exports = Object.assign(base(), {
  name: "wrecks",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D, RT = K.RT, coins = () => g(`L3.wallet.coins`); await K.boot();
    // ── heard, not listed ──
    const id = await K.fall(`o.ask = 2000; o.buyers = ["ghost", "cry", "modern"]; o.kind = 0; o.ways = { carpet: "shag", wall: "walls", leak: "drip", lights: "flicker", pigeon: "pigeon" }`);
    t.check("a real front door of the town, and nobody lives behind it now", !!id && await g(`ctx.homes.livedIn("${id}") === false && ctx.realestate.isListed === undefined && !ctx.realestate.listings().some(r => r.id === "${id}")`));
    t.check("nobody else can buy or auction that door", await g(`!!ctx.realestate.ownerOf("${id}") && !ctx.realestate.ownerOf("${id}").me && !ctx.realestate.owns("${id}")`));
    t.check("the Map says nothing until she has heard of it", await g(`!ctx.pins.list().some(p => p.id === "midwood:wreck")`));
    await K.at(id, 0.2, 3.2, 20); t.check("two people on the lawn", await t.until(`__lulu3d.ctx.wrecks.debug.street.F.people.length === 2`, "the family", 20000)); await t.frames(12);
    t.check("…and now it's on her Map", await g(`ctx.pins.list().some(p => p.id === "midwood:wreck")`)); await t.shot("lawn");
    // ── buying ──
    const c0 = await coins(); t.check("nothing is sold on an empty pocket", await g(`(() => { const n = L3.wallet.coins; L3.wallet.spend(n); const w = ${D}.buy(); L3.wallet.add(n); return w === "coins" && !!${D}.S.offer; })()`));
    await g(`(${D}.street.talk(${D}.street.F.people.find(p => p.act)), 1)`); t.check("he says what's wrong with it when she asks", await K.answer(/What's wrong/)); t.check("…and sells it", await K.answer(/^\W*Buy it/)); await K.over();
    t.check("2,000, once, and it's hers", c0 - await coins() === 2000 && !!(await K.w(id)) && await g(`${D}.S.offer === null`));
    t.check("the family is at the mother-in-law's: the next front walk", await t.until(`__lulu3d.ctx.wrecks.debug.street.F.people.filter(p => /^mil/.test(p.key)).length === 2`, "both", 20000) && await g(`(() => { const p = ${D}.street.F.people[0], r = ctx.realestate.home("${id}"); return Math.hypot(p.x - r.ap.x, p.z - r.ap.z) > 5; })()`));
    t.check("a wreck isn't a home of hers yet: nothing that counts her houses counts it", await g(`ctx.realestate.count() === 0 && ctx.realestate.owned().length === 0`)); t.check("one row in 🔑 My stuff", await t.L(`import("./js/features/wrecks/links.js").then(m => /Still to do/.test(m.word(__lulu3d.ctx.wrecks.mine["${id}"])))`));
    // ── in ──
    t.check("in", await K.enter(id)); await t.shot("room"); const best = b => `(() => { const d = ${RT}.data.w, r = d.r, W = ${D}.R.bestFor(r, "${b}"); r.kept = W.kept; r.out = r.junk.filter(k => !W.kept.includes(k)); r.put = W.put; for (const m of ["living", "bed", "kitchen"]) r.paint[m] = [W.color, 1]; for (const j in W.ways) { r.ways[j] = W.ways[j]; r.marks[j] = 1; } r.marks.junk = 1; d.redo(); return 1; })()`;
    await g(best("ghost")); await t.frames(10); t.check("the list on the wall is crossed out", await g(`${D}.left(${RT}.data.w.r).filter(j => j !== "lights").length === 0`));
    const want = await g(`(() => { const r = ${RT}.data.w.r, P = h => ${D}.R.offer(r, "ghost", { hot: 0, haggle: h }); return { good: P("good"), plain: P("plain"), other: ${D}.R.offer(r, "modern", { hot: 0 }), taste: ${D}.R.taste(r, "ghost") }; })()`);
    t.check(`made for Mr. Gravitz: he'd pay ${want.good}, the newlyweds ${want.other}`, want.taste > 0.9 && want.good > want.other * 1.25);
    // ── the open house ──
    await g(`(${RT}.data.w.quick = true, 1)`); await K.hot("wrSign"); t.check("the sign asks what she wants", await K.answer(/OPEN HOUSE/)); t.check("three people come", await t.until(`${RT}.data.w.guests && ${RT}.data.w.guests.length === 3`, "three", 60000));
    t.check("they walk round, and end up looking at her", await t.until(`${RT}.data.w.guests.every(q => q.ready)`, "round", 120000)); await t.frames(10); await t.shot("openhouse"); const c1 = await coins();
    await K.hot("wrBuy_ghost"); t.check("he asks; she answers in his language", await K.answer(/wanted to leave/)); t.check("sold", await K.answer(/^\W*Sold/)); await t.until(`__lulu3d.state === "footRun"`, "out on the sidewalk", 60000);
    t.check(`${want.good} coins, as he said`, await coins() === c1 + want.good && !(await K.w(id)) && await g(`${D}.S.sold[0].b === "ghost"`)); await K.at(id, 0.4, 4.6); await t.shot("his"); await K.at(id, 0, 0.9, 20);
    t.check("he lives there now, and the door says so", /GRAVITZ/.test(await g(`(${D}.street.doorSpot.pos(), ${D}.street.doorSpot.label() || "")`)) && await g(`ctx.homes.livedIn("${id}") === false`)); t.check("the town is a little tired of her, and the next one takes its time", await g(`${D}.S.hot > 0.9 && ${D}.S.next > 3600`));
    // ── the ceiling comes back ──
    const back = `${D}.S.back = [{ id: "${id}", b: "ghost", town: "midwood", address: "there", job: "leak", price: 4000, due: 0, told: 1 }], ${D}.street.F.t = 0`; await g(`(${back}, 1)`); t.check("somebody with an umbrella", await t.until(`__lulu3d.ctx.wrecks.debug.street.F.people.some(p => /^back/.test(p.key))`, "him", 20000)); await t.frames(20); await t.shot("umbrella");
    const c2 = await coins(); await g(`(${D}.street.talk(${D}.street.F.people.find(p => /^back/.test(p.key))), 1)`); t.check("she pays for a real plumber", await K.answer(/real plumber/)); await K.over(); t.check("960, and he's gone", c2 - await coins() === 960 && await g(`${D}.S.back.length === 0`));
    await g(`(${back}, 1)`); await g(`(${D}.answer("${id}", "denied"), 1)`); t.check("\"what leak?\" is a warrant", await t.until(`JSON.stringify(__lulu3d.ctx.law.warrants || __lulu3d.ctx.law.debug && __lulu3d.ctx.law.debug.S || {}).includes("SECRET")`, "a warrant", 8000));
    await g(`(ctx.law.clearHeat && ctx.law.clearHeat(), ctx.law.debug && ctx.law.debug.S && (ctx.law.debug.S.warrants = []), 1)`);
  },
});
