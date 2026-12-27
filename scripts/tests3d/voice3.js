// 🎙️ VOICE CHAT WHEN THINGS GO WRONG (features/voice, ci/voice): four pages on the LOCAL relay.
//   somebody without a microphone listens · the browser says no: she listens · a road that doesn't
//   exist: the helper server is asked, then one calm line, and it heals by itself
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
const D = `ctx.voice.debug()`, st = u => `(${D}.peers.find(p => p.uid === "${u}") || {}).st`;
// (a page whose browser can only be reached through a helper server there isn't, until __free is set · one that has no microphone · one whose person says no)
const WALLED = () => { const R = window.RTCPeerConnection; window.RTCPeerConnection = function (c) { return new R(window.__free ? c : { ...c, iceTransportPolicy: "relay" }); }; };
const refuse = name => `navigator.mediaDevices.getUserMedia = async () => { window.__asked = (window.__asked || 0) + 1; throw new DOMException("x", "${name}"); };`;
/** "She is heard": waits for real sound (the same loudness as ever), up to 12 s: a machine with twelve pages on it plays in bits. */
const hears = (P, u) => P.L(`new Promise(r => { let m = 0; const end = Date.now() + 12000, t = setInterval(() => { const q = __lulu3d.ctx.voice.debug().peers.find(p => p.uid === "${u}"); m = Math.max(m, q ? q.lvl : 0); if (m > 0.012 || Date.now() > end) { clearInterval(t); r(m); } }, 60); })`);
module.exports = {
  name: "voice3", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    process.env.VOICE_TURN = "1"; const relay = await startRelay(PORT); delete process.env.VOICE_TURN; setWallCap(3 * 60000); const A = hostPage(t), G = [];
    try {
      await A.until(`ctx.state === "title"`, "the title", 60000); await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ["playing", "footRun"].includes(ctx.state)`, "out in the world", 40000);
      const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), go = async (l, n, init) => { const P = await guestPage(t, l, save(n), `${Q}&party=${code}&with=${ua}`, VP, LOW, init); G.push(P); return P; };
      // no microphone · the person says no · no road
      const [N, X, W] = await Promise.all([go("no mic", "Dreidel Daredevil", refuse("NotFoundError")), go("says no", "Mitzvah Machine", refuse("NotAllowedError")), go("walled in", "Gefilte Ghost", WALLED)]);
      await Promise.all([N, X, W].map(P => P.until(`ctx.voice && ctx.voice.available && ctx.party.players.length === 4`, "four together", 90000)));
      const [un, ux, uw] = await Promise.all([N, X, W].map(P => P.game(`ctx.party.uid`))); await A.game(`ctx.voice.tap().then(() => ctx.voice.mic === "live" ? 0 : ctx.voice.tap()).then(() => 1)`);
      const said = await Promise.all([N, X, W].map(P => P.L(`(async () => { const v = __lulu3d.ctx.voice, asked = window.__asked || 0; await v.tap(); const first = (window.__asked || 0) === asked; await v.tap(); let s = ""; for (let i = 0; i < 80 && !/listen|can hear you/.test(s); i++) { await new Promise(r => setTimeout(r, 100)); s = document.getElementById("toasts").textContent; } return (first ? "" : "ASKED TOO EARLY ") + s; })()`)));
      await Promise.all([N, X].map(P => P.until(`${st(ua)} === "on"`, "listening", 30000))); const [mn, mx] = await Promise.all([N, X].map(P => P.L(`({ m: __lulu3d.ctx.voice.mic, b: document.getElementById("voiceBtn").dataset.st })`)));
      t.check("no microphone: she's told in a line, and hears", mn.m === "none" && mn.b === "none" && /no microphone/.test(said[0]) && !/EARLY/.test(said.join()) && await hears(N, ua) > 0.012, JSON.stringify([mn, said])); t.check("the browser said no: the same", mx.m === "denied" && mx.b === "none" && /still listen/.test(said[1]) && await hears(X, ua) > 0.012, JSON.stringify([mx, said]));
      await Promise.all([A.until(`${st(uw)} === "fail"`, "A can't reach her", 60000), W.until(`${st(ua)} === "fail"`, "she can't reach A", 60000)]);
      t.check("no road between them: the helper server was asked, and one calm line says so", await A.game(`${D}.asked >= 1`) && /Can't reach .+'s voice right now/.test(await A.game(`ctx.voice.friendRows("${uw}")`)) && await A.game(`${st(un)} === "on"`));
      await W.L(`(window.__free = 1)`); await A.until(`${st(uw)} === "on"`, "it heals by itself", 100000); t.check("…and when there is one again she's heard", await hears(A, uw) > 0.012);
    } catch (e) { t.check("voice3 threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const P of G) if (!P.page.isClosed()) { t.check(`${P.label}: no page errors`, !P.errors.length, P.errors.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => { }); } relay.kill(); }
  },
};
