// 🚓 THE STATION on Shabbos (nobody writes; it waits), and the plane, which is the last resort.
const { base, kit } = require("../lib/iltrouble.js");
module.exports = Object.assign(base(), {
  name: "iltroublelast",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D; await K.boot();
    // ── Shabbos: nobody writes ──
    await K.toMenu(); await K.answer(/crates/); await K.through(`!ctx.dialogOpen && ctx.state === "footRun"`); await K.outside(); await g(`(${D}.S.case = null, ctx.il.IL.force = { day: 6, hour: 11 }, 1)`); await K.caught(); await K.through(`!ctx.dialogOpen && ${D}.S.case.wait && !__interiors.room.busy`); t.check("on Shabbos he sends her home; it waits", await g(`${D}.S.case.wait === true && !${D}.held()`)); await g(`(__interiors.room.leave(), 1)`); await K.outside();
    // ── the plane is the last resort ──
    await g(`(ctx.il.IL.force = { day: 2, hour: 12 }, ${D}.S.case = null, ${D}.S.w = 9.5, ${D}.S.wt = Date.now(), ${D}.V.force.verdict = "full", ${D}.V.force.gap = "over", 1)`); await K.caught(); await K.toMenu(); await K.answer(/see the judge/); await K.through(`/^(tka|bridge)/i.test((__interiors.room && __interiors.room.def.id) || "") || ctx.state === "abroadTransit"`, 260);
    t.check("worn out and lost in court: only then the airport", await t.until(`__interiors.room && __interiors.room.def.id === "tkaCabin"`, "the cabin", 60000));
  },
});
