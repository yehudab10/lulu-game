// 👯 A BIRTHDAY WITH A FRIEND (features/ilbeach): two pages on the LOCAL relay. B stands among A's rows; A drops the rope and turns the sign, and B's side of the row gets its hats from B.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), { base } = require("../lib/iltrouble.js");
const PORT = 29000 + ((process.pid + 71) % 20000), URL = `ws://127.0.0.1:${PORT}`, M = base("telaviv"), Q = M.query.replace("enable=", "enable=multiplayer,together,") + `&mpurl=${encodeURIComponent(URL)}`, D = "ctx.ilbeach.debug", put = (P, x, z) => P.L ? P.L(`import("./js/features/iltrouble/state.js").then(m => m.putHer(${x}, ${z}, 0))`) : P.page.evaluate(`import("./js/features/iltrouble/state.js").then(m => m.putHer(${x}, ${z}, 0))`);
module.exports = Object.assign(M, {
  name: "ilbeachpals", query: Q, save2d: Object.assign({}, M.save2d, { mpName: "Row Pal A" }),
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(4 * 60000); let B = null;
    try {
      const A = hostPage(t); A.game = t.game; B = await guestPage(t, "B", Object.assign({}, M.save2d, { mpName: "Row Pal B" }), Q, undefined, M.save3d); await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
      for (const P of [A, B]) await P.game(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
      for (const P of [A, B]) if (!await P.until(`__lulu3d.ctx.town.active && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.mp._debug.connected`, `${P.label || "A"}: in Tel Aviv, online`, 90000)) return;
      await t.game(`(ctx.il.IL.force = { day: 2, hour: 12 }, 1)`); await put(B, 36.3, 104.4); await put(A, 24, 92); if (!await A.until(`Object.values(__lulu3d.ctx.mp._debug.peers).some(p => p.onScreen && p.m === 1)`, "A sees B on the sand", 40000)) return; await t.frames(60);
      await t.game(`(${D}.fillUp(8, 8), ${D}.V.open = true, ${D}.V.next = 1e9, ${D}.whistle(), 1)`); t.check("a friend's there: four more seconds", await t.game(`${D}.V.insp.secs`) === 24);
      await put(A, 17.4, 95.6); await t.frames(6); await put(A, 18, 93.8); t.check("B hands out hats at B's end of the row, A never went there", await A.until(`__lulu3d.ctx.ilbeach.debug.V.slots.some((s, i) => i >= 4 && s && s.who && s.who.hat)`, "a friend's hats", 9000)); t.check("…not at the other end", await t.game(`!${D}.V.slots[0].who.hat`)); await t.shot("pals");
    } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 3).join(" | ").slice(0, 400)); try { await B.page.close(); } catch (e) { /* */ } } relay.kill(); }
  },
});
