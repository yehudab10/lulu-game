// 🍽️👯 Friends at one table, and somebody's phone dies: B's page is closed in the middle of the soup, while the pot stands in front of her. A isn't stuck: B has no chair any more, no finger, and A goes on to the door.
const { pair, D, HG, B: S } = require("../lib/hungrypair.js");
module.exports = pair("hungryfriends2", 511, async ({ t, g, A, B, uidB, log, has, table }) => {
  if (!await table({ door: true })) return; await A.game(`(Object.assign(${HG}.test, { take: 0, hers: "perel", fork: "share" }), 1)`); if (!await B.until(`${HG}.rt.mode && ${HG}.rt.mode.id === "hgPour"`, "the pot's at B", 150000)) return; await B.page.close(); B.closed = true;
  t.check("A goes on without her", await A.until(has("friendGone"), "she had to run", 90000)); t.check("…her place is gone with her", await g(`!${S}.seat.includes("${uidB}") && !${S}.T.lit["${uidB}"]`)); if (!await A.until(`${S}.phase === "spoon"`, "the spoon", 120000)) return; const s = await log(A, "tableSoup"); t.check("no bowl of hers is counted", Object.keys(s.b).filter(k => +k >= 12).length === 1, JSON.stringify(s)); await g(`(${S}.ring && ${S}.ring(), 1)`);
  if (!await A.until(has("tableDone"), "to the end", 200000)) return; t.check("A comes out at the other end", await A.until(`ctx.state === "footRun"`, "out", 40000), JSON.stringify(await log(A, "tableDone")));
});
void D;
