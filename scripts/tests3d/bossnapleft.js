// 💤👯 …and the friend who was his voice is gone in the middle of the meeting: the one who stayed is all of him, and finishes (features/bossnap/duo.js; the scene's helpers: bossnaptwo.js).
const { pair, query } = require("../lib/drlulupair.js"), T = require("./bossnaptwo.js"), D = "ctx.bossnap.debug", N = `${D}.N`;
module.exports = Object.assign({}, T.base, { name: "bossnapleft", async run(t) {
  await pair(t, query(), async (A, B) => {
    await T.open(t, A, B); const ca = await A.game(`L3.wallet.coins`); await T.go(t, A, B, s => `${s.has("nod")}`); await B.page.close(); await A.until(`${D}.DUO.D.on && ${D}.DUO.D.on.gone`, "she's noticed", 60000);
    await T.go(t, A, B, () => `!${N}.on`, { solo: true }); const S = await A.game(`${D}.S.co.paving`); t.check(`she finished alone (${JSON.stringify(S)}, +${await A.game(`L3.wallet.coins`) - ca})`, S && S.n === 1 && !await A.game(`!!__interiors.room.lock`));
  }); } });
