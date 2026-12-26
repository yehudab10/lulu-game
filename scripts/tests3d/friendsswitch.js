// 👯 FROM ONE GROUP INTO ANOTHER, AND A RELOAD IN THE MIDDLE (ci/bugs-together, 2026-12-25). Three pages on the LOCAL relay: A and B each have a group; C is with A, then joins B straight from there.
//   what C says once (her clothes, that she knows B) reaches B as well · the first game of B's group: C's "I'm in" counts though A's first game had the same number
//   C wins, is paid once, and reloads her page: she's back as the same player, nothing is paid again, no old scoreboard comes up · what she tells the host after the reload still arrives
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 27000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const G_ = `(ctx.openworld.game || {})`, COINS = `JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`, UP = `ctx.party.connected && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state)`;
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
const host = async P => { await P.game(`L3.startRun({ mode: "cruise", quick: true })`); await P.until(`["playing", "footRun"].includes(ctx.state)`, "her run"); await P.game(`(ctx.party.hostRoam(), 1)`); await P.until(UP, "her group", 60000); return P.game(`[ctx.party.code, ctx.party.uid]`); };
/** A game of gelt P starts, C says yes to; → on */
async function dash(t, P, C, what) {
  t.check(`${what}: it can start`, (await P.game(`ctx.openworld.start("dash")`)) === ""); if (!await C.until(`${G_}.ph === "in"`, `${what}: the invitation`, 30000)) return false;
  await C.game(`ctx.openworld.join()`); return t.check(`${what}: her yes reaches whoever started it`, await P.until(`${G_}.ps && ${G_}.ps.length === 2`, `${what}: two in it`, 20000));
}
module.exports = {
  name: "friendsswitch", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const pages = [];
    try {
      const A = hostPage(t), [B, C] = await Promise.all([guestPage(t, "B", save("Babka Baron"), Q, VP, LOW), guestPage(t, "C", save("Latke Legend"), Q, VP, LOW)]); pages.push(B, C);
      await Promise.all([B, C].map(P => P.until(`ctx.state === "title"`, "boots", 120000))); await C.game(`(L3.startRun({ mode: "cruise", quick: true }), 1)`); await C.until(`["playing", "footRun"].includes(ctx.state)`, "her run");
      const [[ca, ua], [cb, ub]] = await Promise.all([host(A), host(B)]), uc = await C.game(`ctx.party.uid`), on = `(ctx.party.peer(${JSON.stringify(uc)}) || {}).x`;
      const wear = await C.game(`(() => { ctx.clothes.give("lk_blouse"); ctx.clothes.wear({ top: "lk_blouse" }); return ctx.clothes.encode(ctx.clothes.current()); })()`);
      await C.game(`(ctx.party.join("${ca}", { with: "${ua}" }), 1)`); await C.until(`${UP} && !ctx.party.joining`, "C with A", 90000);
      t.check("A sees what C has on", await A.until(`${on} && ${on}.ot === ${JSON.stringify(wear)}`, "C's clothes", 20000), wear); const fid = await A.game(`${on}.fid`);
      await dash(t, A, C, "A's first game"); await A.until(`${G_}.ph === "go"`, "on", 20000); await A.game(`ctx.openworld.end()`); await C.until(`${G_}.ph === "done"`, "over", 20000);
      // straight into B's group: out and in, in one breath, as 👯 ▶ Join does it
      await C.game(`(ctx.phone && ctx.phone.isOpen && ctx.phone.closePhone(), ctx.party.leave(false), ctx.party.join("${cb}", { with: "${ub}" }), 1)`); await C.until(`${UP} && ctx.party.code === "${cb}" && !ctx.party.joining`, "C with B", 90000);
      t.check("B sees what C has on, though C hasn't changed a thing", await B.until(`${on} && ${on}.ot === ${JSON.stringify(wear)}`, "C's clothes, B", 12000), JSON.stringify(await B.game(`${on}`)).slice(0, 200));
      t.check("…and who C is, for the friends list", await B.game(`${on}.fid`) === fid && !!fid, fid); t.check("A's screen has let C go", await A.until(`ctx.party.players.length === 1`, "alone", 30000));
      if (!await dash(t, B, C, "B's first game")) return; await B.until(`${G_}.ph === "go" && ctx.party.clock() > ${G_}.t0 + 200`, "on", 30000);
      const c0 = await C.game(COINS); for (let i = 0; i < 12 && await B.game(`${G_}.ph === "go"`); i++) { await C.game(`(ctx.openworld.debug.claim("owc", ${G_}.n, ${i}), 1)`); await B.until(`${G_}.ph !== "go" || (${G_}.got || {})[${i}] === ${JSON.stringify(uc)}`, "hers", 8000); }      // (she wins it: the last piece of gelt ends the game. One called off pays nobody)
      await C.until(`${COINS} === ${c0 + 20}`, "paid", 20000); await C.page.reload(); await C.until(`${UP} && ctx.openworld.game && ${G_}.ph === "done"`, "back after the reload", 120000); await C.frames(60); await sleep(1200);
      t.check("after a reload: the same player, and the game she won isn't won again", await C.game(`ctx.party.uid`) === uc && await C.game(COINS) === c0 + 20, `${c0} → ${await C.game(COINS)}`); t.check("…no old scoreboard", await C.game(`!ctx.openworld.debug.CL.last`));
      await dash(t, B, C, "a game after the reload");
    } catch (e) { t.check("friendsswitch threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const P of pages) { const er = P.errors.filter(x => !/navigated on its own/.test(x)); t.check(`${P.label}: no page errors`, !er.length, er.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => 0); } relay.kill(); }
  },
};
