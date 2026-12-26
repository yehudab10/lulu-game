// 📶 THE BANK JOB AND A REALLY DEAD LINE (heist/crew.js › somebody's line goes): three friends. The leader's line dies at the vault: she goes on alone on her screen, the driver leads on; she opens the vault with no line, comes back,
//   and it counts, for everybody. Then the new leader leaves for good after the vault is open: the job goes on, the ones who are left split the WHOLE take, once.
const { Q, PHONE, S3, SV, CD, RM, PORT, startRelay, setWallCap, DEAD, UP, OPEN, crew } = require("../lib/bankcrew.js");
module.exports = {
  name: "bankline", fast: "real", viewport: PHONE, query: Q, save2d: SV("Kugel Kid", "pink"), save3d: S3,
  async run(t) {
    const relay = await startRelay(PORT), G = []; setWallCap(5 * 60000);
    try {
      const X = await crew(t, 3, G); if (!X) return; const { A, B, C, each } = X, TAKE = `ctx.heist.debug.crew.takeOf`;
      const L = P => P.game(`(l => l && ({ rev: l.rev, ph: l.ph, opened: !!l.opened, crew: l.crew.length, res: Object.assign({}, l.res) }))(${CD}.C.lead)`);
      await B.game(`(${CD}.done("driver"), 1)`); await C.game(`(${CD}.done("talker"), 1)`); await A.until(`${CD}.C.lead.done.talker && ${CD}.C.lead.done.driver`, "two parts done", 20000);
      await A.game(DEAD); await A.until(`!ctx.party.connected`, "A's line is dead", 10000); await B.until(`${CD}.C.lead && ${CD}.C.lead.rev === 1`, "B leads on", 25000);
      t.check("nobody called it off: all three still in it", (await each(P => P.game(`!!${CD}.C.mine && ${CD}.C.mine.ph === "inside"`))).every(Boolean)); await C.until(`${CD}.C.mine.leader === ${JSON.stringify(await B.game("ctx.party.uid"))}`, "C follows B", 10000); t.check("the room goes on for C", !!(await C.game(`${RM}.see()`)));
      await OPEN(A); await A.until(`${CD}.C.lead && ${CD}.C.lead.opened`, "A opens the vault with no line", 60000); t.check("the others don't know yet", (await L(B)).opened === false); await A.game(UP);
      await each(P => P.until(`${CD}.C.mine && ${CD}.C.mine.ph === "getaway"`, "back: it's open for everybody, the alarm", 60000)); await A.until(`!${CD}.C.lead`, "A is a member now", 15000); const b = await L(B); t.check("one leader, the vault counted", b && b.opened, JSON.stringify(b));
      const want = await A.game(`${TAKE}(ctx.town.id, "classic", true)`); await B.page.close();
      await A.until(`${CD}.C.lead && ${CD}.C.lead.rev === 2`, "the leader leaves: A leads again", 40000); for (const P of [A, C]) await P.game(`(${CD}.result("ok"), 1)`);          // (they get away first: B is written off after half a minute, and the police caught the two standing there meanwhile)
      await A.until(`window.__paid.length > 0 || ${CD}.C.lead && ${CD}.C.lead.res && Object.values(${CD}.C.lead.res).includes("gone")`, "B is out of the split", 60000); await Promise.all([A, C].map(P => P.until(`window.__paid.length > 0`, "paid", 40000))); await A.frames(60); const p = await Promise.all([A, C].map(P => P.L(`__paid`)));
      t.check(`the whole take, split by the two who are left, once (${JSON.stringify(p)} of ${want})`, p[0].length === 1 && p[1].length === 1 && p[0][0] === p[1][0] && p[0][0] * 2 <= want && want - p[0][0] * 2 < 10);
    } finally { for (const P of G) { if (P.page.isClosed()) continue; t.check(`${P.label}: no page errors`, P.errors.length === 0, P.errors.slice(0, 2).join(" | ").slice(0, 400)); try { await P.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
