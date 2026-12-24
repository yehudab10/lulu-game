// 📶 THE BANK JOB WHEN THE LEADER GOES (heist/crew.js): two friends. The leader walks out of the job in the middle (❚❚ › Leave) with the vault still shut: the friend leads, the vault is hers now, she opens it. Then the
//   group itself falls apart in the getaway: what's in the bag is hers, once, never more than the solo take.
const { Q, PHONE, S3, SV, CD, RM, PORT, startRelay, setWallCap, DEAD, UP, OPEN, crew } = require("../lib/bankcrew.js");
module.exports = {
  name: "bankline2", fast: "real", viewport: PHONE, query: Q, save2d: SV("Kugel Kid", "pink"), save3d: S3,
  async run(t) {
    const relay = await startRelay(PORT), G = []; setWallCap(5 * 60000);
    try {
      const X = await crew(t, 2, G); if (!X) return; const { A, B } = X, TAKE = `ctx.heist.debug.crew.takeOf`;
      await B.game(`(${CD}.done("driver"), 1)`); await A.until(`${CD}.C.lead.done.driver`, "B's part is done", 20000); await A.game(`(${CD}.leave(), 1)`);
      await B.until(`${CD}.C.lead && ${CD}.C.lead.rev === 1 && ${CD}.C.mine.role === "vault"`, "B leads, the vault is hers", 20000); t.check("A is out of it", await A.game(`!${CD}.C.mine && !${CD}.C.lead`)); await B.frames(20); t.check("and still shut: not counted as open", await B.game(`!${CD}.C.lead.opened && ${CD}.C.lead.ph === "inside"`)); t.check("her line tells her", /Crack the vault/.test(await B.game(`JSON.stringify(${CD}.line())`)));
      await OPEN(B); await B.until(`${CD}.C.mine && ${CD}.C.mine.ph === "getaway"`, "she opens it, the alarm", 90000); const want = await B.game(`${TAKE}(ctx.town.id, "classic", true)`);
      // (B hasn't got away yet; the group goes: ctx.group.leave, what the group does by itself 15 s after everybody has gone)
      await B.game(`(${CD}.C.mine.chased = true, ctx.group.leave(), 1)`); await B.until(`!ctx.party.active`, "no group any more", 20000); await B.until(`window.__paid.length > 0`, "paid once she's calm", 60000); await B.frames(60); const p = await B.L(`__paid`); t.check(`the whole take, once (${JSON.stringify(p)} of ${want})`, p.length === 1 && p[0] === want); void DEAD; void UP; void RM;
    } finally { for (const P of G) { if (P.page.isClosed()) continue; t.check(`${P.label}: no page errors`, P.errors.length === 0, P.errors.slice(0, 2).join(" | ").slice(0, 400)); try { await P.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
