// 🔖 The page ends on the way to the moon: over the long coast, as the ship turns, on the way down. Each time up there again by the ladder, the seat hers once, not a coin gone; and refreshed twice, minutes apart. (moonback2.js has the push and the way home.)
const LIB = require("../space/moonwlib.js"), { hands } = require("./moonback.js"), ONLY = (process.env.MOONBACK || "").split(",").filter(Boolean), want = k => !ONLY.length || ONLY.includes(k);
module.exports = {
  name: "moonback4", viewport: { width: 390, height: 844 }, query: "&space=1&moon=1&enable=pickup,unstuck,onegame,space,roadster,foot,atmos,world,town,homes,interiors,places,feel,careers,phone,law",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, world: { homeStart: { starts: 3, drives: 3 } } } },
  async run(t) {
    const M = LIB(t), { K } = M, g = t.game, B = M.B; await M.wire(); const c0 = await M.coins(), hers = (b, way) => b.coins === c0 && !!b.tk && b.tk.way === way && b.n === 0;
    const back = async (n, way) => { const q = await M.reload(n), s = await M.awake(n), b = await M.see(); t.check(`${n}: up there again, by the ladder, not a coin more or less, the seat hers once`, q.sub === "Back to the moon." && s.tower === 0 && b.on && hers(b, way) && Math.hypot(b.x, b.z - 6.4) < 2.5, JSON.stringify([q.sub, s, b])); await g(`(ctx.pickup.debug.P.used = 0, true)`); await hands(t); return b; };
    for (const [p, s] of [["m_coast", 5], ["m_turn", 3], ["m_down", 6]]) {
      await M.wire(); await g(`(ctx.space.debug.Moon.debug.S.w.tk = null, true)`); await M.up(M.way.own); await M.at(p, s); await back(p, "own"); if (p === "m_coast") { await K.stick(0, 1); await K.step(3, undefined, false); await K.stick(0, 0); await K.step(2.2, undefined, false); const a = await M.see(); await M.reload("a second time, minutes later"); await M.awake("a second time"); const b = await M.see(); t.check("a second time, minutes later: where she had walked to, not at the ladder", b.on && Math.hypot(a.x - b.x, a.z - b.z) < 0.6 && Math.hypot(b.x, b.z - 6.4) > 2 && hers(b, "own"), JSON.stringify([a.x, a.z, b.x, b.z])); }
    }
  },
};
