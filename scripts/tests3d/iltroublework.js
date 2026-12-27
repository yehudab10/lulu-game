// 🚓 THE STATION, the honest ways out: four crates scrubbed in the shuk, and Dodah Ruchie, who signs for her and then calls three times.
const { base, kit } = require("../lib/iltrouble.js");
module.exports = Object.assign(base(), {
  name: "iltroublework",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D; await K.boot();
    // ── the crates ──
    await K.caught({ what: "running into half of Yaffo" }); t.check("bumping people is its own subject", await K.S("case.kind") === "bump"); await K.toMenu(); await K.answer(/crates/); await K.through(`!ctx.dialogOpen && ctx.state === "footRun"`); t.check("in the shuk, by the crates", await K.outside() && await K.S("case.phase") === "scrub" && await K.S("case.left") === 4); await t.frames(50); await t.shot("crates");
    t.check("✋ is the crates", await g(`!!${D}.scrub.spot.pos()`)); await g(`(${D}.scrub.spot.act(), 1)`); await t.frames(30); t.check("the crates: a finger reaches the whole picture, the walking stick is put away", await require("../lib/nostick.js")(t)); await t.shot("scrub");
    const sweep = async () => { for (let k = 0; k < 9; k++) { const y = 0.04 + k * 0.115; await g(`(() => { const s = ${D}.scrub.G.sc; if (!s) return 0; s.cur.x = ${k % 2 ? 1 : 0}; s.cur.y = ${y}; s.lx = null; return 1; })()`); await t.stick(k % 2 ? -1 : 1, 0); await t.frames(28); if (k === 4) await t.shot("scrubbing"); if (k % 2) { await t.stick(0, 0); await t.tap(0); await t.frames(14); } } await t.stick(0, 0); };
    for (let c = 0; c < 14 && await g(`!!(${D}.S.case && ${D}.S.case.left)`); c++) await sweep(); t.check("four crates by her own hand, and she's free", !(await K.S("case")) && await g(`__free[__free.length - 1].how === "scrubbed"`)); t.check("on her feet again", await K.outside());
    // ── somebody signs for her ──
    await K.caught({ what: "falafel without a paper", kind: "stand" }); await K.toMenu(); await K.answer(/vouch/); await K.answer(/Ruchie/); await t.until(`!!__interiors.room.byId.friend`, "Ruchie", 9000); await t.frames(70); await t.shot("vouch"); await K.through(`!${D}.S.case && !ctx.dialogOpen`); t.check("Dodah Ruchie signs, and owns her", await K.S("vouch.who") === "ruchie"); await g(`(__interiors.room.leave(), 1)`); await K.outside();
    await g(`(${D}.vouch.call(), 1)`); await t.frames(10); t.check("she calls: halva, from the shuk; it's on the Map", await g(`!!ctx.pins.get("jlm:iltrouble_vouch") && ${D}.vouch.goal().get === true`));
    for (let i = 0; i < 3; i++) { for (let s = 0; s < 2 && await g(`!!(${D}.S.vouch && ${D}.S.vouch.on)`); s++) { const q = await g(`(() => { const p = ${D}.vouch.goal(); return p && [p.x, p.z]; })()`); await K.put(q[0], q[1], 0, 30); if (i === 0 && s === 1) await t.shot("ruchie"); await g(`(${D}.vouch.act(), 1)`); await K.through(`!ctx.dialogOpen && !${D}.vouch.VO.busy`); } if (i < 2) { await g(`(${D}.vouch.call(), 1)`); await t.frames(6); } }
    t.check("three errands on her own feet, and they're even", !(await K.S("vouch")) && !(await g(`!!ctx.pins.get("jlm:iltrouble_vouch")`)));
  },
});
