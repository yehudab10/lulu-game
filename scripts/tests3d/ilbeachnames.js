// 📋 THE INSPECTOR, a name and a paper (features/ilbeach): "I know a guy" with ctx.guys' own Moti, and the office's own paper (ctx.misrad), real and homemade.
const { base, kit } = require("../lib/iltrouble.js");
const B = base("telaviv"); B.query = B.query.replace("enable=", "enable=guys,misrad,");
module.exports = Object.assign(B, {
  name: "ilbeachnames",
  async run(t) {
    const K = kit(t, "telaviv"), g = t.game, D = "ctx.ilbeach.debug"; await K.boot(); await g(`(${D}.V.force.roll = 0, 1)`);
    const visit = async (n, k, hats) => { await t.until(`!__lulu3d.ctx.ilbeach.debug.V.insp`, "the last one's gone", 12000); await K.put(30, 96, 0, 6); await g(`(${D}.fillUp(${n}, ${k}), ${D}.V.open = true, ${D}.V.next = 1e9, ${D}.whistle(), ${D}.V.insp.dropped = ${D}.V.insp.turned = true, 1)`); await g(`(${D}.V.slots.forEach((s, i) => { if (s && s.who && i < ${hats}) s.who.hat = 1; }), ${D}.V.insp.t = 19.6, 1)`); await t.until(`__lulu3d.ctx.dialogOpen`, "he's here", 9000); };
    // ── one thing wrong → "I know a guy" ──
    await g(`(ctx.guys.helped("moti"), 1)`); const own = await g(`${D}.S.own`); await visit(8, 2, 1); t.check("he isn't sure; she knows a guy", await K.answer(/know a guy/, 120)); t.check("Moti", await K.answer(/Moti/)); await K.idle(); t.check("he didn't see her: no fine, no truck, the favor spent", await g(`${D}.S.lost === 0 && !ctx.iltrouble.debug.S.case && !ctx.guys.owes("moti")`) && await g(`${D}.S.own`) >= own && await g(`ctx.ilbeach.chairs`) === 8);
    // ── the office's own paper ──
    await g(`(ctx.misrad.papers.give("beach"), 1)`); t.check("a real paper covers one row", await g(`(${D}.fillUp(8, 4), ${D}.isLegal())`) && !(await g(`(${D}.fillUp(12, 4), ${D}.isLegal())`))); await visit(8, 5, 0); await K.idle(); t.check("he wants to hold it", await g(`${D}.V.log.some(l => l.ev === "paper")`)); await visit(16, 5, 16); await K.through(`!${D}.V.busy && !ctx.dialogOpen || !!ctx.iltrouble.debug.S.case`); t.check("two rows on a one-row paper: one thing wrong, a fine", await g(`${D}.V.log.some(l => l.ev === "inspected" && l.d === 1)`));
    await g(`(ctx.misrad.papers.give("beach", "homemade", 0), ctx.misrad.debug.F.u = 0, 1)`); t.check("a homemade one hides nothing from the lifeguard", !(await g(`(${D}.fillUp(8, 4), ${D}.isLegal())`))); await visit(8, 5, 8); await K.through(`!ctx.misrad.has("beach")`); t.check("…and he tears it up", !(await g(`ctx.misrad.has("beach")`)));
  },
});
