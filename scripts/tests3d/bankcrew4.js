// 👯👯 THE BANK JOB FOR FOUR (heist/crewroom.js, crewwheel.js, crew.js), once, start to finish: every part its own pair of hands (vault, wheel, desk, door), one eye on three screens inside, the bags through three pairs of
//   hands, the alarm for all four, ONE take in four equal shares.
const { Q, PHONE, S3, SV, CD, RM, USE, PORT, startRelay, setWallCap, OPEN, crew } = require("../lib/bankcrew.js");
module.exports = {
  name: "bankcrew4", fast: "real", viewport: PHONE, query: Q, save2d: SV("Kugel Kid", "pink"), save3d: S3,
  async run(t) {
    const relay = await startRelay(PORT), G = []; setWallCap(5 * 60000);
    try {
      const X = await crew(t, 4, G); if (!X) return; const { A, B, C, D, each } = X, TAKE = `ctx.heist.debug.crew.takeOf`;
      const path = require("path"), I = [A, C, D], inside = f => Promise.all(I.map(f)), shot = (P, n) => P.page.screenshot({ path: path.join(__dirname, "../../smoke-shots", `3d-bankcrew4-${n}-${P.label}.png`) }).catch(() => {});
      const roles = await each(P => P.game(`${CD}.C.mine.role`)); t.check("four parts", roles.join() === "vault,driver,talker,lookout", roles.join());
      await B.game(`(${CD}.done("driver"), 1)`); await C.game(`(${CD}.done("talker"), 1)`); await D.game(`(${CD}.done("lookout"), 1)`); t.check("C at the desk, D in the door", await C.game(USE("crewDesk")) && await D.game(USE("crewDoor"))); for (const P of [C, D]) await P.game(`(${RM}.bot(true), 1)`);
      await inside(P => P.until(`${RM}.see().busy.teller > 1 && ${RM}.see().door > 1`, "the teller is counting and the door is minded, on all three", 40000)); await A.game(USE("vault")); await inside(P => P.until(`${RM}.see().eye > 0.1`, "the eye opens on all three", 60000)); const e = await inside(P => P.game(`${RM}.see().eye`)); t.check("one eye", Math.max(...e) - Math.min(...e) < 0.12, e.join()); await inside(P => shot(P, "busy"));
      await OPEN(A); await inside(P => P.until(`(r => ${RM}.CR.p && ${RM}.CR.p.chain && !r.mode && !r.busy)(window.__interiors.room)`, "open: everybody's hands are free", 90000)); await inside(P => P.game(`(ctx.hands.debug.pilot(3), 1)`)); await Promise.all(I.map((P, i) => P.game(`(${RM}.CR.p.chain.join(${[0, 1, 3][i]}), 1)`)));
      await inside(P => P.until(`${RM}.CR.p && ${RM}.CR.p.chain.n === 3 && ${RM}.see().bags > 0.15`, "three in the chain, on all three", 20000)); await inside(P => shot(P, "bags"));
      await each(P => P.until(`${CD}.C.mine && ${CD}.C.mine.ph === "getaway"`, "the alarm, for all four", 60000)); const want = await A.game(`${TAKE}(ctx.town.id, "classic", true)`); await each(P => P.game(`(${CD}.result("ok"), 1)`)); await each(P => P.until(`window.__paid.length > 0`, "paid", 40000)); await A.frames(60); const p = await each(P => P.L(`__paid`));
      t.check(`one take, four equal shares (${JSON.stringify(p)} of ${want})`, p.every(x => x.length === 1 && x[0] === p[0][0]) && p[0][0] * 4 <= want && want - p[0][0] * 4 < 20);
    } finally { for (const P of G) { if (P.page.isClosed()) continue; t.check(`${P.label}: no page errors`, P.errors.length === 0, P.errors.slice(0, 2).join(" | ").slice(0, 400)); try { await P.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
