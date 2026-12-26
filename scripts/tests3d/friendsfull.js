// 😕 NO ROOM IN THE GROUP (ci/bugs-together, 2026-12-25). Eight friends (Node copies of the party's netcode on the LOCAL relay) play together; she opens their link
// in the middle of her own run. She hears there's no room, and her run goes on where it was (it was thrown away, and she stood on the title).
const { startRelay, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 27000 + (process.pid % 20000), URL_ = `ws://127.0.0.1:${PORT}`;
module.exports = {
  name: "friendsfull", fast: "real", viewport: { width: 480, height: 300 }, query: `&enable=party,foot,town,openworld,together&mpurl=${encodeURIComponent(URL_)}`, save2d: { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(2 * 60000); const net = await require("../lib/partynet.js")(URL_, 8); const iv = setInterval(() => { for (const M of net.copies) { M.N.mode = 3; M.N.pose = [90000, 175, 2000, 0, 0, 0, 0, 0]; M.N.aid = M.N.A.id | 0; M.tick(); } }, 30);
    try {
      const [X, ...rest] = net.copies, code = X.newCode(); X.start(code, true); await sleep(400); X.setA(Object.assign({}, X.N.A, { k: "roam", id: 1, ph: "go", ps: [], t0: 0, g: null })); X.setX("z", ""); for (const M of rest) { M.start(code, false); await sleep(120); }
      for (let i = 0; i < 60 && X.N.roster.length < 8; i++) await sleep(200); t.check("eight of them play", X.N.roster.length === 8, String(X.N.roster.length));
      await t.game(`(L3.startRun({ mode: "cruise", quick: true }), 1)`); await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "her run", 60000); await t.game(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.friendsfull = 7, window.__s0 = ctx.car.s, 1)`);
      await t.game(`(ctx.party.join("${code}"), 1)`); let said = false, far = 0, title = false; const t0 = Date.now(); while (Date.now() - t0 < 25000 && !(said && Date.now() - t0 > 7000)) { const q = await t.game(`({ said: /Too many friends/.test(document.getElementById("toasts").textContent), far: Math.abs(ctx.car.s - window.__s0), title: ctx.state === "title" })`); said = said || q.said; far = Math.max(far, q.far || 0); title = title || q.title; await sleep(150); }
      t.check("she hears that there's no room", said); t.check("her run goes on: the same one, never the title", !title && await t.game(`["playing", "footRun"].includes(ctx.state) && ctx.G.friendsfull === 7 && !ctx.party.active`), await t.game(`ctx.state`)); t.check("she wasn't taken to them first", far < 800, String(Math.round(far)));
    } catch (e) { t.check("friendsfull threw", false, String(e && e.stack || e).slice(0, 400)); } finally { clearInterval(iv); for (const M of net.copies) try { M.stop(true); } catch (e) { /* done */ } net.done(); relay.kill(); }
  },
};
