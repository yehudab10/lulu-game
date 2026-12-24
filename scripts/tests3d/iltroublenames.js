// 🫱 THE STATION and the people she knows: a name said to the judge (ctx.guys), everybody else who can sign for her, a friend let down, and one voice at a time.
const { base, kit } = require("../lib/iltrouble.js");
const B = base(); B.query = B.query.replace("enable=", "enable=guys,misrad,");
module.exports = Object.assign(B, {
  name: "iltroublenames",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D; await K.boot(); await g(`(${D}.V.force.gap = "in", ctx.guys.helped("zvika"), 1)`);
    // ── the judge knows Zvika ──
    await K.caught(); await K.toMenu(); await K.answer(/see the judge/); t.check("before the arguing: whose name does she say?", await K.answer(/Zvika/, 120)); await K.through(`!${D}.S.case && !ctx.dialogOpen`, 260); t.check("said once, it counted, and it's spent", await g(`${D}.V.log.some(l => l.ev === "name" && l.ok) && !ctx.guys.owes("zvika")`));
    // ── the others who sign ──
    await g(`(__interiors.room.leave(), 1)`); await K.outside(); await g(`(ctx.jlmdo.S.games = 1, ctx.jlmdo.S.done.tour = 1, 1)`);
    for (const [re, id] of [[/Zvika/, "zvika"], [/savta/, "savta"], [/Moti/, "guide"]]) {
      await g(`(${D}.S.vouch = null, 1)`); await K.caught({ what: "running into people" }); await K.toMenu(); await K.answer(/vouch/); const ok = await K.answer(re); await K.through(`!${D}.S.case && !ctx.dialogOpen`, 200); t.check(`${id} signs`, ok && await K.S("vouch.who") === id); await g(`(__interiors.room.leave(), 1)`); await K.outside();
      await g(`(${D}.vouch.call(), 1)`); for (let s = 0; s < 2 && await g(`!!(${D}.S.vouch && ${D}.S.vouch.on)`); s++) { const q = await g(`(() => { const p = ${D}.vouch.goal(); return [p.x, p.z]; })()`); await K.put(q[0], q[1], 0, 12); await g(`(${D}.vouch.act(), 1)`); await K.through(`!ctx.dialogOpen && !${D}.vouch.VO.busy`); } t.check(`…and an errand for them gets done`, await K.S("vouch.left") === 2);
    }
    // ── let one down ──
    await g(`(${D}.vouch.call(), ${D}.S.play += 210, 1)`); await t.frames(30); t.check("late: they say so", await K.S("vouch.nag") === 1); await g(`(${D}.S.play += 260, 1)`); await t.frames(30); t.check("later still: the name comes off, and Mizrahi is looking for her", !(await K.S("vouch")) && !!(await K.S("slip")) && !(await g(`!!ctx.pins.get("jlm:iltrouble_vouch")`)));
    // ── one voice at a time ──
    await K.put(4, 150, 0, 60); const bub = () => t.L(`[...document.querySelectorAll(".fbub")].filter(b => !b.classList.contains("calm-off")).map(b => b.textContent)`); await g(`(${D}.street.appear(), 1)`); await t.frames(4); await g(`(ctx.town.debug.luluSay("enter", true), ctx.foot.say(ctx.foot.obj, "just a thought", 3), 1)`); await t.frames(4); const b1 = await bub(); t.check(`Mizrahi has the floor (${b1.length} bubble)`, b1.some(x => /CAKE GIRL|coffee/.test(x)) && !b1.some(x => /just a thought/.test(x))); await t.shot("known");
  },
});
