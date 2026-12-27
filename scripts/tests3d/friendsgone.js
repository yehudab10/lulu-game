// 👯 COMING TOGETHER AND GOING (ci/bugs-together, 2026-12-25). Three pages on the LOCAL relay:
//   B and C open A's link in the same moment → each behind A in a row, a car's length apart (they stood inside each other, and ahead of her when she was near metre 0)
//   B leaves the group → A sees B once, as anybody in the world (B's car stood frozen beside the real B for half a minute) · C's page closes → C is gone from the road
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 29000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,together,multiplayer&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
module.exports = {
  name: "friendsgone", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const pages = [];
    try {
      const A = hostPage(t); await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(`["playing", "footRun"].includes(ctx.state)`, "her run");
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "the group", 60000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), link = `${Q}&party=${code}&with=${ua}`;
      const G = await Promise.all(["Babka Baron", "Latke Legend"].map((n, i) => guestPage(t, "BC"[i], save(n), link, VP, LOW))), [B, C] = G; pages.push(...G);
      await Promise.all(G.map(P => P.until(`ctx.party.connected && ctx.party.activity.k === "roam" && ["playing", "footRun"].includes(ctx.state) && !ctx.party.joining`, "in the group", 120000)));
      const [ub, uc] = await Promise.all(G.map(P => P.game(`ctx.party.uid`))), car = u => `(ctx.party.remoteCar(${JSON.stringify(u)}) || {})`; await A.until(`${car(ub)}.shown && ${car(uc)}.shown`, "both drawn", 40000); await sleep(1500);
      const s = await Promise.all([A, B, C].map(P => P.game(`[ctx.car.s, ctx.car.pos.x, ctx.car.pos.z]`))), gap = Math.hypot(s[1][1] - s[2][1], s[1][2] - s[2][2]);
      t.check("two who come by the same link don't stand in each other", gap > 6, `${gap.toFixed(1)} m`); t.check("…and both behind the one they came to", s[1][0] < s[0][0] - 5 && s[2][0] < s[0][0] - 5, s.map(x => x[0].toFixed(0)).join(" "));
      const ghosts = `Object.values(ctx.mp._debug.peers).filter(p => p.onScreen).length`; t.check("a friend of the group is drawn once", await A.game(ghosts) === 0);
      await B.game(`(ctx.group.leave(), 1)`); t.check("B left the group: the friend's car is gone within a few seconds", await A.until(`!${car(ub)}.shown`, "gone", 6000)); t.check("…and B is there as anybody is", await A.until(`${ghosts} === 1`, "in the world", 20000));
      await C.page.close(); t.check("C's page closed: C is off the road", await A.until(`!${car(uc)}.shown`, "gone", 6000));
    } catch (e) { t.check("friendsgone threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const P of pages) { t.check(`${P.label}: no page errors`, !P.errors.length, P.errors.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => 0); } relay.kill(); }
  },
};
