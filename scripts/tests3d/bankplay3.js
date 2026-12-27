// 🎭 THE BANK JOB, PLAYED (part 3): each bank's own way.
//   Lakewood: a bag down the drive-thru tube waits in lane nine, nobody saw her carry it · Midwood: a bagel in the right hands
//   what she really wears counts (her own pink shoes / white sneakers, no jacket / a coat)
const lib = require("../lib/bankplay.js");
module.exports = {
  name: "bankplay3", viewport: { width: 390, height: 844 }, hasTouch: true, query: "&enable=town,law,heist,foot,interiors,clothes,feds",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game, B = lib(t), V = `ctx.heist.debug.play`, p = `${V}.p`, until = (c, l, ms = 60000) => t.until(`(ctx => ${c})(__lulu3d.ctx)`, l, ms), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const job = async () => { await B.car(); await g(`(${V}.PL.force = { guest: "" }, ctx.heist.planHeist(ctx.town.id, "classic"), true)`); if (!await B.inside()) return false; await until(`!!${p}`, "a job", 9000); await t.frames(70); return true; };
    await B.run();
    // ── what she wears ──
    const play = e => t.L(`import("./js/features/heist/play.js").then(m => m.${e})`);
    t.check("👟 her own pink shoes are not mopping shoes", !await play("okShoes()")); await g(`(ctx.clothes.give("mw_sneakers"), ctx.clothes.wear({ shoes: "mw_sneakers" }), true)`); t.check("…white sneakers are", await play("okShoes()"));
    t.check("🧥 no jacket, no inspector", !await play("jacket()")); await g(`(ctx.clothes.give("mw_camel"), ctx.clothes.wear({ shoes: "mw_sneakers", outer: "mw_camel" }), true)`); t.check("…a coat will do", await play("jacket()"));
    // ── Lakewood ──
    await B.town("lakewood"); await g(`(ctx.law.hold(999), ${V}.K.know = {}, true)`); if (!await job()) return;
    t.check("🚗 Lakewood has the tube, not the bagels", await g(`!!window.__interiors.room.data.tube && !window.__interiors.room.data.bagels`));
    await B.use("jClip"); await until(`${p}.look === "inspector"`, "📋 the inspector", 9000); await t.frames(60); await B.use("jTeller"); const said = await B.talk(/Inspection/); t.check("in a coat she's believed: a number of the dial", said.some(x => /inspection/i.test(x)) && await g(`${V}.K.know.lakewood.got.filter(Boolean).length === 1`), said.join(" / ").slice(0, 200));
    await g(`(${p}.open = true, ${p}.left = 1, ${V}.setBags(${p}, 2), true)`);
    for (const n of [1, 2]) { await B.use("jTube"); await until(`${p}.tube === ${n}`, `*THOOP* ${n}`, 9000); await t.frames(20); }
    t.check("her hands are empty: nothing to see", await g(`${p}.bags === 0 && ${V}.watchers(${p}).length > 0`)); await until(`!window.__interiors.room.busy`, "free", 9000); await g(`(window.__interiors.room.leave(), true)`); await until(`ctx.state === "footRun"`, "out"); await t.frames(10);
    const l = await g(`ctx.heist.job && ctx.heist.job.lane && { x: ctx.heist.job.lane.x, z: ctx.heist.job.lane.z, n: ctx.heist.job.lane.n }`); t.check("two bags wait in lane nine, and nobody's after her", !!l && l.n === 2 && await g(`ctx.heist.job.phase === "quiet"`), JSON.stringify(l)); if (!l) return;
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${l.x}, F.pos.y, ${l.z}); return true; })()`); await until(`!ctx.heist.job.lane`, "she picks them up", 9000); t.check("two bags in her hands again: the classic take", await g(`ctx.heist.job.bags === 2 && ctx.heist.job.plan.id === "classic"`));
    const c0 = await coins(); await g(`(ctx.foot.end("test"), true)`); await t.frames(3); if (await B.state() !== "playing") await g(`(L3.setState("playing"), true)`); await t.frames(3); await g(`(() => { const sp = ctx.town.spot("bank"); ctx.car.place(sp.x + sp.ux * 210, sp.z + sp.uz * 210, 0); return true; })()`); await until(`!ctx.heist.job`, "far enough", 9000); t.check("paid", await coins() > c0 + 1500);
    await g(`(ctx.heist.store.recent.length = 0, true)`);
    // ── over the state line with it, no chase: the federal file hears of it only if somebody in there could name her ──
    const quiet = async more => { await g(`(ctx.law.clearHeat && ctx.law.clearHeat(), ctx.feds.debug.reset(), ctx.heist.debug.skipRoom(1, 0, ${JSON.stringify(more)}), true)`); await until(`!ctx.heist.job`, "a quiet one, far enough", 9000); await t.L(`import("./js/core/ctx.js").then(m => m.emit("feds:cross", { from: "NJ", to: "NY", how: "road", stars: 0, charges: [] }))`); return g(`(f => f && f.facts ? f.facts : [])(ctx.feds.file)`); };
    const f0 = await quiet({}); t.check("🕴️ nobody knows her: nothing in the federal file", f0.length === 0, JSON.stringify(f0));
    const f1 = await quiet({ named: true }); t.check("🕴️ somebody knew her name: one fact, a load, with what it was worth", f1.length === 1 && f1[0].what === "BANK HEIST" && f1[0].from === "NJ" && f1[0].loot > 500, JSON.stringify(f1));
    await g(`(ctx.feds.debug.reset(), ctx.heist.store.recent.length = 0, true)`);
    // ── Midwood ──
    await B.town("midwood"); if (!await job()) return; t.check("🥯 Midwood has the bagels, not the tube", await g(`!window.__interiors.room.data.tube && !!window.__interiors.room.data.bagels`));
    await B.use("jBagel"); await until(`!!${p}.bagel`, "a bagel", 6000); await B.use("j_line1"); await B.talk(); t.check("🤳 the man with the phone films his bagel now", await g(`${V}.watchers(${p}).find(w => w.id === "line1").busy && !${p}.bagel`));
    await B.use("jBagel"); await until(`!!${p}.bagel`, "another bagel", 6000); const s0 = await g(`${p}.guard.sleep`); await B.use("jGuard"); await B.talk(/Leave him the bagel/); t.check("😴 the guard sleeps deeper beside his", await g(`${p}.guard.sleep`) > s0 + 1);
    await until(`!window.__interiors.room.busy`, "free", 9000); await g(`(window.__interiors.room.leave(), true)`); await until(`ctx.state === "footRun"`, "out with nothing"); t.check("nothing taken: no job, nothing on file for it", await g(`!ctx.heist.job`));
    // ── the title in the middle of a job: the next one still starts (the dreamed one stayed, and "do it now" did nothing in any bank) ──
    await g(`(ctx.heist.store.recent.length = 0, true)`); if (!await job()) return; await g(`(L3.setState("title"), true)`); await t.frames(5); t.check("🛌 the title in the middle: that job is over", await g(`!${p} && !ctx.heist.job`));
    await B.run(); await B.town("midwood"); t.check("…and the next one starts in its own room", await job() && await g(`${p}.rt === window.__interiors.room && window.__interiors.room.hots.some(h => h.id === "jDial")`));
  },
};
