// 📱 SHE SENDS THE LINK, AND HER PHONE RELOADS THE GAME (ci/bugs-together, 2026-12-25). A phone that shows another app for a moment often throws the page away.
// She opened a group, nobody has come yet, the page loads again: the group is hers still, her link works, and the friend who opens it stands beside her. (She
// read "No party called …", and the link she had just sent led nowhere.) · Everybody has gone meanwhile: a moment later she's playing on her own, in the world.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 23000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), OUT = `["playing","footRun"].includes(ctx.state)`;
module.exports = {
  name: "friendsreload", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(2 * 60000); const pages = [];
    try {
      const B = await guestPage(t, "B", save("Babka Baron"), Q, VP, LOW); pages.push(B); await B.until(`ctx.state === "title"`, "the title", 90000); await B.game(`(ctx.party.hostRoam(), 1)`); await B.until(`ctx.party.connected && ctx.party.activity.k === "roam" && ${OUT}`, "her group", 60000); const code = await B.game(`ctx.party.code`), ub = await B.game(`ctx.party.uid`); await sleep(1200);
      await B.page.reload(); await B.until(`ctx.car && ctx.party && ctx.state !== "loading"`, "loaded again", 90000); const back = await B.until(`ctx.party.active && ctx.party.code === "${code}" && ctx.party.activity.k === "roam" && ${OUT}`, "the group again", 30000);
      t.check("the page loads again: she's out in the world, the group is still hers", back, JSON.stringify(await B.game(`[ctx.state, (document.getElementById("screenCard") || {}).innerText]`)));
      await sleep(17000); t.check("…and it stays, with nobody there yet", await B.game(`ctx.party.active && ctx.party.code === "${code}"`));
      const C = await guestPage(t, "C", save("Latke Legend"), `${Q}&party=${code}&with=${ub}`, VP, LOW); pages.push(C); t.check("the link she sent works: her friend is beside her", await C.until(`ctx.party.connected && ${OUT} && !ctx.party.joining && ctx.party.players.length === 2 && (ctx.party.remoteCar("${ub}") || {}).shown`, "beside her", 90000));
      // everybody gone while C's page loads again
      await sleep(800); await Promise.all([C.page.reload(), B.game(`(ctx.group.leave(), 1)`)]); await C.until(`ctx.car && ctx.party && ctx.state !== "loading"`, "loaded again", 90000);
      t.check("everybody left meanwhile: soon she plays on her own, no dead card", await C.until(`!ctx.party.active && ${OUT}`, "alone in the world", 60000), JSON.stringify(await C.game(`[ctx.state, ctx.party.active, (document.getElementById("screenCard") || {}).innerText]`)));
      // she came by a link, and she left: the link isn't in the address any more
      t.check("…and the friend's link is out of the address: the next reload doesn't take her back", await C.L(`!/[?&]party=/.test(location.search) && /mpurl=/.test(location.search)`), await C.L(`location.search`));
    } catch (e) { t.check("friendsreload threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const P of pages) { const E = P.errors.filter(x => !/navigated on its own/.test(x)); t.check(`${P.label}: no page errors`, !E.length, E.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => 0); } relay.kill(); }
  },
};
