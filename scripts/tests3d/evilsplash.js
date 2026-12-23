// 🎈 BOTH SIDES OF THE HEDGE (features/evil/splash.js), upright: two crates, two houses, balloons from both; a shadow says where, she leans out of the way.
const { base, kit } = require("../lib/evil.js");
module.exports = Object.assign(base({ viewport: { width: 390, height: 844 } }), {
  name: "evilsplash",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D, B = `${D}.scenes.balloons`, W = "__lulu3d.ctx.evil.debug.scenes.balloons"; await K.boot();
    await K.open("balloons", "r.stock = 0; r.greed = 4"); await K.at(0.4, 5, K.front("balloons"), 40); await t.shot("front"); await K.enter("balloons"); await t.frames(50); await t.shot("room"); await K.hot("evilWork"); t.check("two crates, please", await K.answer(/crates/)); await K.over(`__interiors.room.busy`); await K.leave();
    const go = async () => { await g(`(() => { const q = ${B}.route(), p = ctx.foot.pos; p.set(q.x0 - q.ux * 1.5, 0.05, q.z0 - q.uz * 1.5); ctx.foot.obj.position.copy(p); return 1; })()`); await t.until(`!!${W}.B.set`, "both of them", 20000); await t.frames(20); };
    t.check("two houses in one row, on her Map", await g(`(q => !!q && q.len >= 11 && q.len <= 21)(${B}.route()) && !!ctx.pins.get("midwood:evil_task")`)); await go(); t.check("Mrs. Kvatch on one side, Mr. Plotzker on the other", await g(`${B}.B.set.who.length === 2 && !!${B}.spot.pos()`)); await t.shot("wait");
    // she who looks at the shadows stays (nearly) dry
    await g(`(${B}.B.force.stick = (s, k) => { const a = s.air.filter(a => Math.abs(a.s - s.s) < 2.4).sort((p, q) => q.k - p.k)[0]; if (!a) return -s.l * k; const d = s.l - a.l; return Math.abs(d) > 0.75 ? 0 : (a.l > 0.35 ? -1 : a.l < -0.35 ? 1 : d >= 0 ? 1 : -1) * k; }, 1)`);
    t.check("off she goes", await g(`${B}.start()`)); await t.until(`(${W}.B.sc || { air: [] }).air.some(a => a.k > 0.45)`, "one in the air", 20000); await t.shot("run"); await t.until(`(${W}.B.sc || {}).leg === 1`, "the first house", 40000); await t.frames(20); await t.shot("turn"); await t.frames(50); await t.shot("back");
    await t.until(`!${W}.B.sc`, "both houses", 40000); const r = await K.run("balloons"), wet = await g(`${D}.EV.log.filter(l => l.ev === "splash").pop().wet`);
    t.check(`both crates delivered, ${wet} on her (${r.stock} to sell)`, wet <= 3 && r.stock === 14 + 3 - wet && await g(`!${D}.S.task && ctx.foot.phase === "walk"`));
    // …and whoever doesn't
    await g(`(${B}.ready(), 1)`); await go(); await g(`(${B}.B.force.stick = () => 0, ${B}.start(), 1)`); await t.until(`!${W}.B.sc`, "done", 60000); const w2 = await g(`${D}.EV.log.filter(l => l.ev === "splash").pop().wet`); t.check(`walking straight on: soaked (${w2}), delivered all the same`, w2 > wet && (await K.run("balloons")).stock > r.stock);
  },
});
