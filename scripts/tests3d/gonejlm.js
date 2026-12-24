// 🧳 WHO HAS VANISHED, in Jerusalem (features/gone): flowers on Ben Yehuda, tea on Yaffo, socks on Agrippas: somebody at each, a ✋ she can reach, nothing solid where she stands.
const { base, kit } = require("../lib/vanish.js");
module.exports = Object.assign(base("jerusalem"), {
  name: "gonejlm",
  async run(t) {
    const K = kit(t, "jerusalem"), g = t.game, D = "ctx.gone.debug"; await K.boot(); await g(`(${D}.reset(), ${D}.V.force.holy = false, ${D}.V.force.hour = 12, ${D}.sample(), 1)`);
    for (const id of ["jlm-flowers", "jlm-tea", "jlm-socks"]) { const p = await K.before(id); t.check(`somebody at ${id}`, await K.up(id)); await t.frames(30); t.check(`she stands in front of it (${await K.label()})`, !!(await K.label()) && await g(`(w => Math.hypot(ctx.foot.pos.x - w.x, ctx.foot.pos.z - w.z) < 0.8)(ctx.town.plan.world(${p.x + Math.sin(p.h) * 1.5}, ${p.z + Math.cos(p.h) * 1.5}))`)); await t.shot(id); }
  },
});
