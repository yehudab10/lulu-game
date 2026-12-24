// 🍽️ SECONDS, the second evening (features/hungry/evening2.js): from Mr. Swain back to the table: she carries the one who can't walk between the
// soufflés, shares the dessert, knows who they are; everybody is excused at once, and an old man pours himself soup. She takes the envelope: once a
// save; two played days later dessert is served without her, and everybody who vanished is somewhere, and glad. (hungrydessert: the other end.)
const H = require("../lib/hungry.js");
module.exports = Object.assign(H.setup("hungrytwo"), {
  async run(t) {
    const { g, D, HG, RT, B, W, until, stage, out, Z2, near } = await H.start(t), log = k => g(`${D}.LOG.filter(l => l.k === "${k}").pop()`), KEEP = { seed: 77, gone: Z2.concat([{ id: "tamar", how: "trap", at: "spoon" }]), trust: { rivka: 3, malka: 3, lazer: 3, nochum: 2 } };
    await g(`(${D}.S.ch = 1, ${D}.S.paid = 1, ${D}.S.keep = ${JSON.stringify(KEEP)}, ${HG}.fast = true, ${HG}.test = { carry: 1, walk: "steer", fork: "share", know: 1, last: 0 }, true)`);
    await near(); await t.until(`${W}ctx.hungry.debug.street.p`, "Mr. Swain", 30000); await near(); await t.frames(4);
    const c0 = await g(`L3.wallet.coins`); await g(`(${D}.talk(), true)`); if (!await until(`(${W}ctx.hungry.cur || {}).step === "carry"`, "evening two", 60000)) return; t.check("whoever was excused yesterday is still gone", await g(`${B}.Q.size`) === 9);
    if (!await until(`(${W}ctx.hungry.cur || {}).step === "forks"`, "across the parlor", 90000)) return; const C = await log("carry"); t.check("there is a way between the soufflés with somebody on her back", (await g(`ctx.hungry.cur.carry`)).carried === true && (await g(`ctx.hungry.cur.carry`)).fell < 3, JSON.stringify(await g(`ctx.hungry.cur.carry`)) + JSON.stringify(C)); t.check("he remembers who carried him", await g(`ctx.hungry.cur.trust.nochum`) >= 4 && await g(`${B}.Q.has("nochum")`));
    if (!await until(`(${W}ctx.hungry.cur || {}).step === "toast"`, "one dessert", 90000)) return; const F = await g(`ctx.hungry.cur.forks`); t.check("she leaves it in the middle, and so does somebody who remembers", F.she && F.they && F.out.length === 1 && F.out[0] !== "lulu", JSON.stringify(F));
    if (!await until(`(${W}ctx.hungry.cur || {}).step === "last"`, "the toast", 90000)) return; t.check("everybody else goes at once; one old man is left", await g(`${B}.Q.size`) === 1 && await g(`${B}.Q.has("abish")`) && await g(`ctx.hungry.cur.gone.length`) === 11, await g(`${B}.Q.size`) + "/" + await g(`ctx.hungry.cur.gone.length`));
    { const C = await g(`Object.entries(${B}.T.chairAt).filter(([, o]) => o.s !== 0).map(e => e[0]).sort().join()`); t.check("a table for two: no chair is kept for anybody who's gone", C === "abish,lulu", C); }
    if (!await until(`!${W}ctx.hungry.cur`, "the envelope", 90000)) return; await out(); t.check("four thousand", await g(`L3.wallet.coins`) === c0 + 4000, c0 + " → " + await g(`L3.wallet.coins`)); t.check("won", await g(`ctx.hungry.end`) === "won" && await g(`ctx.hungry.chapter`) === 2); t.check("they're all at dinner", await g(`ctx.gone.all("hungry").filter(e => e.place === "seconds").length`) >= 9, String(await g(`ctx.gone.all("hungry").length`)));
    await g(`(${D}.newDay(100), ${D}.newDay(101), ${D}.newDay(102), true)`); const P = await g(`ctx.gone.all("hungry").map(e => [e.id, e.place])`); t.check("two days later: out, each somewhere, nobody at that table", P.length === 10 && !P.some(e => e[1] === "seconds") && new Set(P.map(e => e[1])).size >= 6, JSON.stringify(P));
    // ── never a second purse ──
    const c1 = await g(`L3.wallet.coins`); await stage("last", { gone: KEEP.gone, two: 1 }, { last: 0 }); await until(`!${W}ctx.hungry.cur`, "again", 60000); await out(); t.check("one purse a save", await g(`L3.wallet.coins`) === c1); t.check("nothing threw", !await g(`${D}.err()`), String(await g(`${D}.err()`)));
  },
});
