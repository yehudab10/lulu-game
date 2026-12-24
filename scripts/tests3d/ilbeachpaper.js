// 📄 THE CHAIR PAPER, all the way (features/misrad → features/ilbeach): Zalman's word, City Hall on Yaffo, Window 4 (she says Zvika's name), the fee, Tel Aviv, one row under a rope, and
// the inspector who would like to hold it. Nothing is given to her by the test.
const { base, kit } = require("../lib/iltrouble.js");
const B = base(); B.query = B.query.replace("enable=", "enable=guys,misrad,");
module.exports = Object.assign(B, {
  name: "ilbeachpaper",
  async run(t) {
    const K = kit(t), g = t.game, D = "ctx.ilbeach.debug", OX = "ctx.misrad.debug.OX", O = OX + ".office", S = "ctx.misrad.debug.S"; await K.boot(); await g(`(ctx.misrad.debug.reset(), ctx.guys.debug.reset(), ctx.guys.owe("zvika"), ctx.misrad.want("beach", "Zalman"), 1)`);
    const paid = `ctx.misrad.has("beach") && !${S}.file`, free = `!${O}.busy && !${O}.rt.busy`, use = id => g(`(() => { const r = ${O}.rt, h = r.hots.find(h => h.id === "${id}"); if (!h || (h.enabled && !h.enabled(r))) return false; r.lulu.obj.position.x = h.x; r.lulu.obj.position.z = h.z; r.use(h); return true; })()`);
    const talk = async (done, re) => { for (let i = 0; i < 160; i++) { if (await g(done)) return true; if (await K.choice()) { let hit = false; for (const r of re) if (await K.has(r)) { await K.answer(r, 3); hit = true; break; } if (!hit) await t.frames(6); } else { await K.line(); await t.frames(5); } } return false; };
    // ── the window ──
    const c0 = await g(`L3.wallet.coins`); await g(`(ctx.interiors.misrad.enter({ from: "foot", door: "misrad", exit: () => ctx.misrad.back() }), 1)`); if (!await t.until(`__lulu3d.${O} && __lulu3d.${O}.rt.ready`, "City Hall", 60000)) return; await g(`(${OX}.auto = 1, ${OX}.cut = false, ${OX}.speed = 8, 1)`);
    const re = [/Say a name/, /Zvika/, /chairs on the beach/, /Hold the phone/, /^\W*Pay/, /except this one/];
    for (let i = 0; i < 8 && !await g(paid); i++) { const f = await g(`${O}.fetch`); if (f === "form" || f === "photo") { await use(f === "form" ? "table" : "booth"); await talk(free, re); } else if (f === "pen") await g(`(${O}.pen = 1, 1)`); await use("w4"); await t.frames(6); await talk(`(${free}) || ${paid}`, re); }
    t.check("Window 4 gives her the permit for a row of chairs, a real one", await g(paid) && await g(`ctx.misrad.papers.kind("beach")`) === "real"); t.check(`the fee was hers to pay (${c0 - await g("L3.wallet.coins")})`, c0 - await g(`L3.wallet.coins`) === 40); await talk(`!ctx.dialogOpen && ${free}`, [/‹|Nothing/]); await g(`(${O}.rt.leave(), 1)`); await K.outside();
    // ── the sand ──
    await t.L(`(async () => { await __lulu3d.ctx.abroad.destinations().find(q => q.id === "telaviv").go(); return 1; })()`); await t.until(`__lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "Tel Aviv", 90000);
    await K.put(16.4, 96.6, -1.4, 20); await g(`(${D}.fillUp(8, 4), ${D}.V.open = true, ${D}.V.next = 1e9, 1)`); t.check("one row: covered", await g(`${D}.isLegal()`)); await g(`(${D}.whistle(), ${D}.V.insp.t = 19.6, 1)`); await t.until(`__lulu3d.ctx.dialogOpen`, "the inspector", 9000); await K.idle(); t.check("no rope dropped, no hats, and he honors it", await g(`${D}.V.log.some(l => l.ev === "paper") && !ctx.iltrouble.debug.S.case && ctx.ilbeach.chairs === 8 && ctx.misrad.has("beach")`));
    // ── the price card, one row and two ──
    for (const [n, shot] of [[8, "card"], [16, "card2"]]) { await t.until(`!__lulu3d.ctx.ilbeach.debug.V.insp`, "he's gone", 12000); await g(`(${D}.V.q.length = 0, ${D}.fillUp(${n}, 2), ${D}.boss.arriveOne("couple"), 1)`); await t.until(`__lulu3d.ctx.ilbeach.debug.V.q.some(q => q.ph === "wait")`, "somebody", 40000); await g(`(${D}.boss.sell(${D}.V.q[0]), 1)`); await t.frames(70); const o = await t.L(`[...document.querySelectorAll("#dialog button.opt")].map(b => b.textContent)`); t.check(`every row says something else: ${o.join(" | ")}`, o.length === 4 && new Set(o.map(x => x.replace(/[\d\s·💰]|each/gu, ""))).size === 4); await t.shot(shot); await K.answer(/Nothing/); await K.idle(); }
  },
});
