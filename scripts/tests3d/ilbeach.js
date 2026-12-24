// 🏖️ THE BEACH CHAIR BOSS (features/ilbeach, roadmap 108), played on a sideways phone: old Zalman's two chairs, set down by hand, the rope, the first person who pays, the haggling,
// the lifeguard, Nachum's towels, packing up.
const { base, kit } = require("../lib/iltrouble.js");
module.exports = Object.assign(base("telaviv"), {
  name: "ilbeach",
  async run(t) {
    const K = kit(t, "telaviv"), g = t.game, D = "ctx.ilbeach.debug", coins = () => g(`L3.wallet.coins`); await K.boot(); await g(`(${D}.V.force.hour = 11, ctx.atmos.debug && ctx.atmos.debug.weather && ctx.atmos.debug.weather("clear"), 1)`); const lab = () => g(`${D}.spot.pos() ? ${D}.spot.label() : ""`), act = async (n = 8) => { const l = await lab(); if (l) await g(`(${D}.spot.act(), 1)`); await t.frames(n); return l; };
    await K.put(23, 75.4, 2.6, 30); t.check("an old man and two chairs", /OLD MAN/.test(await lab())); const c0 = await coins(); await act(); t.check("two chairs, forty coins", await K.answer(/Two chairs/)); await K.idle(); t.check("…paid once, hers", c0 - await coins() === 40 && await g(`${D}.S.own`) === 2);
    // ── by hand ──
    await K.put(20.4, 74.6, 0); t.check("she takes them", /TAKE TWO/.test(await act())); await K.put(30, 103.4, 0); t.check("…and sets them down by the water: Row A", /SET IT DOWN · ROW A/.test(await act()) && /SET IT DOWN/.test(await act()) && await g(`ctx.ilbeach.chairs`) === 2 && await g(`${D}.V.carry`) === 0); t.check("no rope, no customers", !(await g(`ctx.ilbeach.open`)));
    await K.put(17, 95.5, 1.57); t.check("the rope", /ROPE/.test(await act()) && await g(`ctx.ilbeach.open`) && await t.until(`!!__lulu3d.ctx.ilbeach.debug.SD.rope`, "the rope is drawn", 3000));
    // ── somebody stops ──
    await g(`(${D}.V.next = 1e9, ${D}.boss.arriveOne("tomato"), 1)`); t.check("somebody comes to the rope", await t.until(`__lulu3d.ctx.ilbeach.debug.V.q.some(q => q.ph === "wait")`, "a customer", 40000)); await K.put(16.4, 96.6, -1.4); const c1 = await coins(); t.check("✋ is him", /TOMATO/.test(await act())); await t.until(`__lulu3d.ctx.dialogOpen`, "he asks", 5000); await t.frames(40); await t.shot("ask");
    await K.answer(/The price/); if (await g(`!!ctx.dialogOpen`)) await K.answer(/Deal/); await K.idle(); const w1 = await coins() - c1, s1 = await g(`${D}.S.sold`); t.check(`he pays (${w1}), she put it in her pocket herself`, w1 >= 7 && w1 <= 34 && s1 >= 1); t.check("he sits down", await t.until(`__lulu3d.ctx.ilbeach.debug.V.slots.some(s => s && s.who && !s.who.wait)`, "seated", 20000)); await t.frames(30); await t.shot("seated");
    // ── haggling; the old man for nothing; the man in black socks ──
    const visit = async (type, re, more) => { await g(`(${D}.fillUp(12, 0), ${D}.V.next = 1e9, ${D}.boss.arriveOne("${type}"), 1)`); await t.until(`__lulu3d.ctx.ilbeach.debug.V.q.some(q => q.ph === "wait")`, type, 40000); const c = await coins(), e = await g(`${D}.V.eye`); await g(`(${D}.boss.sell(${D}.V.q[0]), 1)`); await K.answer(re); if (more) await K.answer(more, 20); await K.idle(); return { c: await coins() - c, e: await g(`${D}.V.eye`) - e, l: await g(`${D}.V.log[${D}.V.log.length - 1].ev`) }; };
    const z = await visit("zeide", /Nothing/); t.check("the old man sits for nothing, and the beach calms down", z.c === 0 && await g(`${D}.S.told.zeide === 1`)); const z2 = await visit("zeide", /The price/); t.check("…ask HIM for money and everybody hears", z2.c === 0 && z2.e > 5); const so = await visit("socks", /The price/); t.check("black socks: he writes it on his hand", so.c === 0 && so.e >= 40); const rd = await visit("reader", /The price/, /Deal/); t.check(`a price can be argued (${rd.c})`, rd.c >= 0);
    // ── the lifeguard, Nachum ──
    await K.put(4.6, 93.6, 0); const c2 = await coins(); await act(); t.check("something cold for the lifeguard", c2 - await coins() === 6 && await g(`${D}.boss.B && ${D}.S.cold > ${D}.S.play`));
    await g(`(${D}.fillUp(12, 0), ${D}.boss.B.lay = 0, 1)`); await K.put(16, 88, 0, 20); t.check("Nachum puts a towel on whatever's empty", await t.until(`__lulu3d.ctx.ilbeach.debug.V.slots.some(s => s && s.towel)`, "a towel", 60000)); const p = await g(`(() => { const i = ${D}.V.slots.findIndex(s => s && s.towel); return i; })()`); await K.put(21 + (p % 8) * 2.55, [105.5, 100.5, 95.5, 90.5, 85.5][Math.floor(p / 8)] - 0.6, 0, 20); await t.shot("towel"); t.check("she takes it off", /TOWEL/.test(await act()) && !(await g(`${D}.V.slots.some(s => s && s.towel)`)));
    // ── home ──
    await K.put(23, 75.4, 2.6, 20); await act(); t.check("she packs up", await K.answer(/packing up/)); await K.idle(); t.check("every chair back on the stack, the rope down", await g(`ctx.ilbeach.chairs === 0 && !ctx.ilbeach.open`) && await g(`${D}.S.own`) >= 12);
    await g(`(${D}.V.force.holy = true, 1)`); await t.frames(30); t.check("on Shabbos nobody's there and nothing's for sale", !(await lab()) && await g(`!${D}.boss.B.zal`));
  },
});
