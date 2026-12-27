// 🔖 The rest of the page ending under her on the trip to the moon: on the way there, on the way back, on the grass; and the times ▶ PLAY can't take her up again (at once a second time, a mark of yesterday, closed by then, the moon switched off,
// 🏠 Start at home): she's by the tower or at home, and the seat is still hers. A captain's day and the crate. MOONBACK=way,job,cheese,no some of it only.
const LIB = require("../space/moonwlib.js"), { hands } = require("./moonback.js"), ONLY = (process.env.MOONBACK || "").split(",").filter(Boolean), want = k => !ONLY.length || ONLY.includes(k);
module.exports = {
  name: "moonback2", viewport: { width: 390, height: 844 }, query: "&space=1&moon=1&enable=pickup,unstuck,onegame,space,roadster,foot,atmos,world,town,homes,interiors,places,feel,careers,phone,law",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, world: { homeStart: { starts: 3, drives: 3 } } } },
  async run(t) {
    const M = LIB(t), { K } = M, g = t.game, B = M.B; await M.wire(); const c0 = await M.coins(), hers = (b, way) => b.coins === c0 && !!b.tk && b.tk.way === way && b.n === 0;
    const back = async (n, way) => { const q = await M.reload(n), s = await M.awake(n), b = await M.see(); t.check(`${n}: up there again, by the ladder, not a coin more or less, the seat hers once`, q.sub === "Back to the moon." && s.tower === 0 && b.on && hers(b, way) && Math.hypot(b.x, b.z - 6.4) < 2.5, JSON.stringify([q.sub, s, b])); await g(`(ctx.pickup.debug.P.used = 0, true)`); await hands(t); return b; };
    if (want("way")) {
      await M.up(M.way.own); for (const p of ["m_burn", "m_coast", "m_turn", "m_down"]) { await M.at(p, p === "m_coast" ? 4 : 2); if (p !== "m_burn" && p !== "m_turn") continue; await back(p, "own"); break; }
      // from the ground she goes up again: the way back
      await g(`(${M.on}.leave = true)`); await M.at("m_back", 5); await back("m_back", "own"); await g(`(${M.on}.leave = true)`); await K.until(`r.phase === "field" && r.t > 0.4`, "the grass"); const q = await M.reload("on the grass"); await t.frames(20); const b = await M.see(); t.check("down on the grass already: she's home, it's settled, once", /just landing/.test(q.sub) && !b.on && !b.now && !b.tk && b.n === 1 && b.ways.own === 1 && b.coins === c0, JSON.stringify([q.sub, b]));
    }
    if (want("cheese")) { await M.wire(); await M.up(M.way.cheese); await M.drop(); await K.step(2, undefined, false); const n = (await M.see()).n, q = await M.reload("in the crate's seat"); await M.awake("cheese"); const b = await M.see(); t.check("the crooked way: what's in her suit is still in it, nobody owes her anything", q.sub === "Back to the moon." && b.sewn === 3 && b.been === 0 && b.coins === c0 && b.tk.way === "crooked" && b.n === n, JSON.stringify(b)); await hands(t); await M.home("cheese"); const h = await M.see(); t.check("home: three things that have been there, once, and not paid yet", h.been === 3 && h.sewn === 0 && h.coins === c0 && !h.tk, JSON.stringify(h)); }
  },
};
