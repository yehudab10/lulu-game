// 🍽️👯 A table for friends (features/hungry/table.js + friends.js), when the friends are gone: one page, one player at the shared table. Whoever is left can always finish: soup, spoon, ring, cake, door;
// also in an apron. Her own evening and her coins aren't touched. The two-page test is hungryfriends.
const H = require("../lib/hungry.js");
module.exports = Object.assign(H.setup("hungrytable"), {
  viewport: { width: 390, height: 844 },
  async run(t) {
    const { g, D, HG, B, W, until, inside, out } = await H.start(t), FT = `${D}.Friends`, log = k => g(`${D}.LOG.filter(l => l.k === "${k}").pop() || null`);
    await g(`(${D}.begin(), ${D}.S.cur.step = "parlor", ${D}.S.cur.seed = 5, true)`); const coins = () => g(`import("./js/core/save.js").then(m => m.wallet.coins)`), c0 = await coins();
    const sit = async test => { await g(`(${D}.LOG.length = 0, ${HG}.fast = true, ${HG}.test = ${JSON.stringify(test)}, ${FT}.open({ members: ["zz1"], me: "zz1", by: "zz1", seed: 90001 }), ${D}.sit(), true)`); return inside(); };
    for (const [name, test, how] of [["she keeps her bowl full and shares the cake", { take: 1, ring: true, hers: "perel", fork: "share", door: true }, null], ["she takes nothing and gives nothing", { take: 0, hers: "edna", fork: "take", door: true }, null], ["too kind: an apron, and still a finger, and the door", { take: 0.8, give: { nochum: 0.6 }, hers: "edna", door: true }, "excused"]]) {
      if (!await sit(test)) return; t.check("they are twelve: eleven of the house's and her", await g(`${B}.Q.size`) === 11);
      const rang = setInterval(() => g(`(window.__lulu3d && ${HG}.rt && ${B} && ${B}.ring && ${B}.ring(), 1)`).catch(() => 0), 700); const ok = await until(`${W}${D}.LOG.some(l => l.k === "tableDone")`, name, 110000); clearInterval(rang); if (!ok) return; const d = await log("tableDone"), s = await log("tableSoup"), v = await log("tableVote"); t.check(`${name}: to the end (${d.how})`, !!s && (!!v || d.how === "excused") && ["stayed", "took", "excused"].includes(d.how) && (!how || d.how === how), JSON.stringify([d, s, v, await log("tableCake")])); await out();
    }
    t.check("her own evening is where it was, nothing paid, nothing taken", await g(`${D}.S.cur && ${D}.S.cur.step === "parlor" && ${D}.S.cur.seed === 5 && ${D}.S.cur.gone.length === 0 && !${D}.S.keep`) && await coins() === c0); t.check("nobody of the house is on the list of the vanished because of it", !(await g(`ctx.gone.all ? ctx.gone.all("hungry").length : 0`)));
    t.check("no errors", !(await g(`${D}.err()`)), await g(`${D}.err()`));
  },
});
