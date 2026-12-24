// 🍽️ SECONDS (features/hungry): she comes back to the same chair, leaves for the price of a coat, is excused down the napkin chute; and every way
// somebody can vanish, sitting and standing: they're gone, the room is whole, nothing is left behind.
const H = require("../lib/hungry.js");
module.exports = Object.assign(H.setup("hungryways"), {
  async run(t) {
    const { g, D, HG, RT, B, W, snap, tapDlg, err, until, inside, stage, out, Z, Z2, near } = await H.start(t);
    // ── broken off in the middle: the same chair; then the coat ──
    await stage("spoon", { gone: Z2, trust: { rivka: 3 } }, null); await until(`${W}${B}.phase === "spoon" && !!${W}${B}.ring`, "back in the parlor", 60000); t.check("whoever was gone is still gone", await g(`${B}.Q.size === 10 && !${B}.Q.has("edna") && ${B}.T.eaters.filter(e => e.late).length === 2`)); await t.frames(4); t.check("a finger has a way out", await t.L(`(() => { const e = document.getElementById("tx_intLeave"); return !!e; })()`)); await g(`(L3.wallet.add(800), true)`); const c2 = await g(`L3.wallet.coins`); await g(`(${RT}.askLeave(), true)`); await until(`!${W}ctx.hungry.cur`, "the coat", 30000); await until(`!${W}${RT} && ${W}ctx.state === "footRun"`, "out", 30000); t.check("she left: it cost a coat", await g(`L3.wallet.coins`) === c2 - 150 && await g(`ctx.hungry.last.how`) === "left", c2 + " " + await g(`L3.wallet.coins`));
    // ── too kind: the chute ──
    await stage("soup", { gone: Z }, { take: 0.8, give: { nochum: 0.6 } }); await until(`!${W}ctx.hungry.cur`, "she is excused", 90000); t.check("down the napkin chute", await g(`ctx.hungry.last.how`) === "excused"); await until(`!${W}${RT} && ${W}ctx.state === "footRun"`, "out by the back door", 30000);
    // ── each way of vanishing, by itself, sitting and standing ──
    for (const [how, sit] of [["dome", 1], ["tongs", 0], ["carpet", 1], ["carpet", 0], ["trap", 1], ["trap", 0], ["lights", 1], ["lights", 0]]) { await stage(sit ? "soup" : "spoon", { gone: Z }, sit ? { take: 1 } : { ring: true, hers: "perel" }); await g(`(${D}.R.WAYS.splice(0, 9, "${how}", "${how}"), ${D}.CAST.forEach(c => { c.v0 = c.v0 || c.vanish; c.vanish = "${how}"; }), true)`); const ok = await until(`(${W}ctx.hungry.cur || { gone: [1, 2] }).gone.length > 1 || !${W}ctx.hungry.cur`, how, 60000), r = await g(`(ctx.hungry.cur || ctx.hungry.last).gone.slice(-1)[0]`); t.check(`${how}, ${sit ? "sitting" : "standing"}: gone`, ok && (r.how === how || r.how === "dome"), JSON.stringify(r)); await g(`(${D}.S.cur = null, ${RT} && ${RT}.leave(), true)`); await out(); }
    t.check("nothing threw", !await g(`${D}.err()`), String(await g(`${D}.err()`)));
  },
});
