// 🛸🚗 The whole impound story (tests3d/impound.js: the gate's window, City Hall, the phone, the break-in, court) played in the Luftmensch: it comes out as itself every time.
const base = require("./impound.js");
module.exports = { name: "roadsterimpound", query: base.query + ",roadster,dealers,play", save2d: Object.assign({}, base.save2d, { ownedSkins: ["pink", "tushla_luft"], selectedSkin: "tushla_luft" }), save3d: base.save3d,
  async run(t) {
    await base.run.call(base, t);
    t.check("after all that it's still hers, and still not a car", await t.game(`ctx.car.skinKey === "tushla_luft" && !!ctx.car.model.userData.luft`));
  } };
