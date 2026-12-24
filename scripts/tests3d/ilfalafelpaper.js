// 📋 HER STAND AND THE PAPER (features/ilstreet × misrad × guys × iltrouble), played on a sideways phone: a day at her own stand on a homemade
// paper — once it passes, once the inspector smells the potato: torn up, the station on Yaffo, out again · no paper, and she says Savta
// Allegra's name: no fine, one favor less · then SHE calls: sit between them, and it's even · nothing stands between the lens and the counter.
const { base, kit } = require("../lib/iltrouble.js"), B = base();
module.exports = Object.assign(B, {
  name: "ilfalafelpaper", query: B.query.replace("&enable=", "&enable=ilstreet,guys,misrad,"),
  async run(t) {
    const K = kit(t), g = t.game, D = "ctx.ilstreet.debug", P = "ctx.misrad.papers", G = "ctx.guys.debug.S.g.allegra", coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`); await K.boot();
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(1800), ${D}.reset(), ctx.misrad.debug.reset(), 1)`);
    // (the peace as the game makes it, and the shutter bought: ilfalafel.js plays the way there)
    await g(`(${D}.makePeace(), 1)`); await K.through(`!!${D}.FW.peace && !ctx.dialogOpen && ctx.state === "footRun" && ctx.foot.phase === "walk"`, 260); t.check("after the peace Savta Allegra owes her one", await g(`!!${D}.FW.peace && ctx.guys.owes("allegra")`)); await g(`(${D}.FW.own = "o", ${D}.sync(), 1)`);
    const chair = async () => { await K.put(-116.6, -150, -1.57); await t.until(`!!__lulu3d.${D}.WAR.ppl.m`, "Savta is on her chair", 20000); await t.frames(8); }, talk = async () => { await chair(); await t.key("e"); await t.frames(6); };
    /** A day at the stand, through the real talk; `luck` = what the dice say (low: he comes). Stops at the inspector's first word. */
    const day = async () => { await g(`(${D}.WAR.R = () => 0, ${D}.SH.auto = {}, 1)`); await talk(); const a = await K.answer(/MY stand/) && await K.answer(/6 portions/) && await K.answer(/13 a pita/); await t.until(`!!__lulu3d.${D}.SH.on`, "she opens", 20000); return a; };
    const over = () => t.until(`!__lulu3d.${D}.SH.on`, "the day is over", 200000), text = () => t.L(`(document.querySelector("#dialog") || {}).innerText || ""`);
    /** …to the inspector's answer: every line said on the way. */
    const lines = async until => { const out = []; for (let i = 0; i < 160 && !(await g(until)); i++) { const x = await text(); if (await g(`!!ctx.dialogOpen`) && out[out.length - 1] !== x) out.push(x); if (await K.choice()) break; await K.line(); await t.frames(5); } return out.join(" · "); };
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };

    await step("the lens", async () => {
      await g(`(${P}.give("stand", "homemade", 0.9), 1)`); t.check("her day: six portions at 13", await day()); await t.frames(40);
      const c = await g(`(() => { const S = ctx.town.debug.S.T, o = ctx.town.debug.PL.ORIGIN, C = ctx.camera.position, out = []; for (const q of S.colliders) { if (q.kind !== "pole") continue; for (let r = -2.3; r <= 2.3; r += 0.23) { const x = o.x - 121 + 1.2, z = o.z - 158.4 - r, dx = x - C.x, dz = z - C.z, L = dx * dx + dz * dz, k = Math.max(0, Math.min(1, ((q.x - C.x) * dx + (q.z - C.z) * dz) / L)); if (Math.hypot(C.x + dx * k - q.x, C.z + dz * k - q.z) < 0.3) { out.push(r.toFixed(1)); } } } return out; })()`); t.check("no lamp post between the lens and her counter", c.length === 0, c.join()); await t.shot("own");
    });
    await step("a homemade paper that passes", async () => {
      await over(); await g(`(ctx.misrad.debug.F.u = 0.999, 1)`); const x = await lines(`!ctx.dialogOpen && !${D}.WAR.busy`); await K.through(`!ctx.dialogOpen && !${D}.WAR.busy`);
      t.check("he looks at the lion, and lets it go", await g(`${P}.kind("stand") === "homemade" && ctx.state === "footRun"`) && /inspector/i.test(x), x.slice(0, 200)); await g(`(${P}.tear("stand", "test"), ctx.misrad.debug.F.u = null, 1)`);
    });
    await step("no paper, and a name", async () => {
      await day(); await over(); t.check("he asks; Savta Allegra's name is one of the answers", await K.answer(/Allegra/, 160), await text()); const c0 = await coins(); await K.through(`!ctx.dialogOpen && !${D}.WAR.busy`);
      t.check("his mother knows her: no fine", (await coins()) === c0, `${c0} → ${await coins()}`); t.check("and now it's Lulu who owes one", await g(`!!${G}.debt && !ctx.guys.owes("allegra")`), await g(`JSON.stringify(${G})`));
    });
    await step("she calls", async () => {
      await talk(); t.check("🫱 You called?", await K.answer(/You called/)); const x = await lines(`!ctx.dialogOpen && !${D}.WAR.busy`); t.check("she sits between them, and coughs at 'parsley'", /two hours|see\? two|parsley/i.test(x), x.slice(0, 200)); await K.through(`!ctx.dialogOpen && !${D}.WAR.busy`); t.check("even", await g(`!${G}.debt`), await g(`JSON.stringify(${G})`));
    });
    await step("a homemade paper that doesn't", async () => {
      await g(`(${P}.give("stand", "homemade", 0.2), ctx.misrad.debug.F.u = 0, 1)`); await day(); await over(); await lines(`!${P}.kind("stand")`); t.check("he smells the potato, and tears it up", await g(`!${P}.kind("stand")`)); for (let i = 0; i < 60 && await g(`ctx.state === "footRun"`); i++) { await K.line(); await t.frames(5); }
      t.check("the station on Yaffo, about the paper", await K.inside() && await K.S("case.kind") === "paper", await g(`JSON.stringify(${K.D}.S.case)`)); await t.frames(40); await t.shot("station"); t.check("there's a way to finish it", await K.toMenu()); t.check("the crates", await K.answer(/crates/)); await K.through(`!ctx.dialogOpen && ctx.state === "footRun"`); t.check("she's on her feet, and the stand is still hers", await K.outside() && await g(`${D}.FW.own === "o"`));
    });
    t.check("no error on the way", !t.errors.filter(e => /ilstreet|IlFalafel|misrad|guys|iltrouble/i.test(e)).length, t.errors.slice(0, 2).join(" | ").slice(0, 300));
  },
});
