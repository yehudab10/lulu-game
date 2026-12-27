// 🏀🌍 A STRANGER AT THE COURT (features/ball, golden rule 11): two pages in the EVERYONE room on the LOCAL relay, no group. A picks the ball up → B's screen
// shows a ball in A's hands (the puppet on the update she sends anyway: 0 messages); A lets it go → it's gone from her hands there.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), { G, GM, QUERY, SAVES, hands } = require("../lib/ball.js");
let relay = null; const PORT = 24900 + (process.pid % 20000), Q = `${QUERY},multiplayer,openworld&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = Object.assign({
  name: "ballstrangers", viewport: { width: 640, height: 360 }, query: Q,
  async run(t) {
    relay = await startRelay(PORT); setWallCap(6 * 60000); let B = null;
    try {
      const A = hostPage(t), a = hands(A, k => t.key(k)); A.label = "A"; if (!await a.lakewood()) return;
      B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, Q, { width: 568, height: 320 }, SAVES.save3d); await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
      const b = hands(B, async k => { await B.page.keyboard.press(k); await B.frames(2); }); if (!await b.lakewood()) return;
      if (!await a.U(`ctx.mp.connected`, "A online", 60000) || !await b.U(`ctx.mp.connected`, "B online", 60000) || !await a.at() || !await b.at()) return;
      await B.L(`import("./js/features/multiplayer/ghosts.js").then(m => { window.__enc = m.encDebug; return true; })`);
      await a.put(1.4, 4.4, 1.4, 3.2); await b.put(-3, 7); if (!await b.U(`ctx.mp.drawnPeers().length === 1`, "B sees A", 60000)) return;
      await A.game(`(${GM}.take(${GM}.ME()), true)`);
      const saw = await b.U(`window.__enc().some(q => q.kind === "ball_low")`, "a ball in A's hands on B's screen", 30000); await B.frames(20);
      const d = await B.game(`(() => { const q = window.__enc().find(q => q.kind === "ball_low"), p = ctx.mp.drawnPeers()[0]; return q && p ? Math.hypot(q.x - p.x, q.z - p.z) : 99; })()`); t.check(`a stranger sees the ball in her hands (${d.toFixed(2)} m from her)`, saw && d < 1.2); if (process.argv.includes("--shots")) await B.page.screenshot({ path: "smoke-shots/3d-ballstrangers-B.png" });
      await A.game(`(${GM}.letGo(), true)`); t.check("she lets go: it's out of her hands there too", await b.U(`!window.__enc().some(q => q.kind === "ball_low")`, "gone from her hands", 30000));
    } finally { if (B) { t.check("B: no page errors", B.errors.length === 0, B.errors.slice(0, 3).join(" | ").slice(0, 500)); try { await B.page.close(); } catch (e) { /* */ } } relay.kill(); }
  },
}, SAVES);
