// 🚓 THE STATION, the crooked way out: the cake, "CAKE GIRL!", and the case that was still open.
const { base, kit } = require("../lib/iltrouble.js");
module.exports = Object.assign(base(), {
  name: "iltroublecake",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D; await K.boot();
    // ── the cake ──
    await g(`(Object.assign(${D}.S, { n: 2, said: { beach: "truth" } }), 1)`); await K.caught(); t.check("the same subject: he remembers what she said", await K.toMenu() && await g(`${D}.V.log.some(l => l.ev === "recall" && l.tag === "truth")`));
    await K.answer(/think a minute/); await K.idle(); await K.at(3.6, 2.2); await K.hot("cake"); await t.until(`__interiors.room.data.cakeRun && __interiors.room.data.cakeRun.ph === "sing"`, "they sing", 12000); await t.frames(20); await t.shot("cake");
    await K.at(2.6, -0.9, -1.57); const go = async () => { for (let i = 0; i < 400; i++) { const s = await g(`(() => { const r = __interiors.room; if (!r || r.leaving || !r.data.cakeRun) return null; const K = r.data.cakeRun, p = r.lulu.obj.position; return [K.ph, p.x, p.z, K.seen, ctx.cam.free.yaw, K.t]; })()`); if (!s) return; const tx = s[1] > -3.6 && s[2] < 0.4 ? [-3.9, 0.75] : [-4.45, 3.7], dx = tx[0] - s[1], dz = tx[1] - s[2], l = Math.hypot(dx, dz) || 1; if (s[0] !== "sing") { await t.stick(0, 0); await t.frames(3); continue; } const c = Math.cos(s[4]), q = Math.sin(s[4]); await t.stick(-(dx * c - dz * q) / l, -(dx * q + dz * c) / l); await t.frames(3); } }; await go(); await t.stick(0, 0);
    t.check("out of the back door while they sang", await K.outside() && await g(`__free[__free.length - 1].how === "slipped"`) && await K.S("slips") === 1 && !!(await K.S("slip"))); await t.frames(30); await t.shot("alley");
    // ── "CAKE GIRL!" ──
    await K.put(4, 150, 0, 30); await g(`(${D}.street.appear(), 1)`); t.check("he knows her when he sees her", await t.until(`!!__lulu3d.ctx.iltrouble.debug.street.ST.m`, "Mizrahi", 9000)); await t.frames(16); await t.shot("known"); t.check("he walks over; she can come along", await K.answer(/I'll come/, 120)); await K.inside(); await t.frames(20);
    t.check("the old thing and the cake are one case now", await K.S("case.cake") === true && await K.S("case.kind") === "beach"); await t.shot("poster");
    // ── a reload in the middle of it ──
    await t.frames(40); await t.page.reload(); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "a new page", 120000); await g(`(L3.startRun({ mode: "cruise", quick: true }), 1)`); t.check("a reload starts her on Mizrahi's chair", await K.inside() && !!(await K.S("case")));
  },
});
