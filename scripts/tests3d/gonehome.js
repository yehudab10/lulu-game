// 🧳 WHO HAS VANISHED, at home (features/gone): the folding table on Avenue J and the kugel cart on Kings Highway, two people at one cart, a place another feature adds; nothing left behind.
const { base, kit } = require("../lib/vanish.js");
module.exports = Object.assign(base("midwood"), {
  name: "gonehome",
  async run(t) {
    const K = kit(t, "midwood"), g = t.game, D = "ctx.gone.debug"; await K.boot(); await g(`(${D}.reset(), ${D}.V.force.holy = false, ${D}.V.force.hour = 12, ctx.gfx.tier === "low" ? 0 : 1)`);
    await g(`(ctx.gone.add({ name: "Mr. Fox", key: "npcMan", by: "a", place: "mw-table" }), ctx.gone.add({ name: "Mrs. Kanner", key: "npcWoman", by: "b", place: "mw-table" }), ctx.gone.add({ name: "Uncle Sheldon", key: "homesDad", by: "c", place: "mw-kugel" }), 1)`);
    await K.before("mw-table"); await t.frames(20); t.check("somebody at a folding table on Avenue J", await K.up("mw-table")); await t.frames(30); await t.shot("table"); t.check("a weak phone draws one of the two, the one she hasn't met", await g(`${D}.V.up["mw-table"].folk.length === 1`)); const first = await g(`${D}.V.up["mw-table"].folk[0].id`); await g(`ctx.gone.found("${first}")`); t.check("…and then the other one", await t.until(`(f => f && f.id !== "${first}")(__lulu3d.ctx.gone.debug.V.up["mw-table"].folk[0])`, "the other", 8000));
    await K.before("mw-kugel"); t.check("the kugel cart on Kings Highway", await K.up("mw-kugel")); await t.frames(30); await t.shot("kugel"); t.check(`(${await K.label()})`, /KUGEL MAN/.test(await K.label()));
    t.check("a place of somebody else's room", await g(`ctx.gone.addPlace("basement", { name: "a basement", region: "us", room: true }) && ctx.gone.add({ name: "Shmulik", key: "npcMan", by: "kugel", place: "basement" }).place === "basement" && ctx.gone.at("basement").length === 1`)); t.check("…who stands them up itself, dressed", await g(`(p => { const ok = !!(p && p.obj); return ok; })(ctx.gone.spawn("kugel:shmulik"))`));
    const c = await g(`ctx.scene.children.length`); await g(`(ctx.foot.end && ctx.foot.end("test"), ctx.town.leave("reset"), 1)`); await t.frames(20); t.check("she leaves: nothing of it is left", await g(`Object.keys(${D}.V.up).length === 0`) && c > 0);
  },
});
