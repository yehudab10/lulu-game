// 🚫 A BLOCK HOLDS ALWAYS (features/voice/call.js › may, ci/voice). Three pages on the LOCAL relay: H (nobody's enemy), A, and B who blocks A. Whatever the order: no connection object, no sound, no microphone
// between A and B on EITHER page, and H talks to both of them all the time. Watched from inside every 20 ms (a call that is up for a moment counts), not looked at once at the end.
//   B joins the voice after A (her key went to the whole group: A called her) · A's friends-id comes late (not known = "not blocked": a whole call) · blocked in the middle of a call, and while one is being set up ·
//   a reload, with the block only on the server and its answer slow · lifted: they hear each other again.      VOICE_THROTTLE=4 slows the pages' processors
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 320, height: 240 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
const D = `ctx.voice.debug()`, st = u => `(${D}.peers.find(p => p.uid === "${u}") || {}).st`, SLOW = +process.env.VOICE_THROTTLE || 0;
// (the uid decides who calls: A, whose id sorts first, is the one with something to send. Every connection this page ever makes is kept)
const INIT = uid => `if (!sessionStorage.getItem("luluPartyUid")) sessionStorage.setItem("luluPartyUid", "${uid}"); localStorage.getItem("lulu3dVoice") || localStorage.setItem("lulu3dVoice", "{}");
  (() => { const R = window.RTCPeerConnection; window.__pcs = []; window.RTCPeerConnection = function (c) { const p = new R(c); window.__pcs.push(p); return p; }; })();`;
/** From now on: was there ever anything between this page and \`u\`? (a peer with a connection, a sound path, a track being sent) */
const WATCH = u => `(() => { clearInterval(window.__w); const W = window.__seen = { pc: 0, heard: 0, sent: 0 }, V = __lulu3d.ctx.voice; window.__w = setInterval(() => { const C = V._c(); if (!C) return; const Q = C.V.peers.get("${u}"); if (!Q) return;
  if (Q.pc) W.pc++; if (Q.src || Q.track) W.heard++; if (Q.sender && Q.sender.track) W.sent++; }, 20); return 1; })()`;
const TALK = `ctx.voice.tap().then(() => ctx.voice.mic === "live" ? 0 : ctx.voice.tap()).then(() => 1)`;
const BLOCK = (f, on = true) => `import("./js/features/friends/store.js").then(m => { m.${on ? "block" : "unblock"}(${JSON.stringify(f)}, "Kugel Kid"); return m.isBlocked(${JSON.stringify(f)}); })`;
/** "She is heard": waits for real sound (the same loudness as ever), up to 12 s: a machine with twelve pages on it plays in bits. */
const hears = (P, u) => P.L(`new Promise(r => { let m = 0; const end = Date.now() + 12000, t = setInterval(() => { const q = __lulu3d.ctx.voice.debug().peers.find(p => p.uid === "${u}"); m = Math.max(m, q ? q.lvl : 0); if (m > 0.012 || Date.now() > end) { clearInterval(t); r(m); } }, 60); })`);
module.exports = {
  name: "voiceblock", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(4 * 60000); const H = hostPage(t), G = []; const A = "aaaaaaaa", B = "bbbbbbbb"; let slow = false;
    try {
      await H.until(`ctx.state === "title"`, "the title", 60000); await H.game(`(ctx.party.hostRoam(), 1)`); await H.until(`ctx.party.connected && ["playing", "footRun"].includes(ctx.state)`, "out in the world", 40000); const [code, uh] = await H.game(`[ctx.party.code, ctx.party.uid]`);
      const go = async (l, n, uid) => { const P = await guestPage(t, l, save(n), `${Q}&party=${code}&with=${uh}`, VP, LOW, INIT(uid)); G.push(P); return P; }; const [a, b] = await Promise.all([go("A", "Latke Legend", A), go("B", "Babka Baron", B)]);
      if (SLOW) for (const P of G) { const c = await P.page.context().newCDPSession(P.page); await c.send("Emulation.setCPUThrottlingRate", { rate: SLOW }); }
      await Promise.all([H, a, b].map(P => P.until(`ctx.voice && ctx.voice.available && ctx.party.players.length === 3`, "three together", 90000))); const fa = await a.game(`ctx.player.id()`);
      const start = () => Promise.all([a.L(WATCH(B)), b.L(WATCH(A))]), clean = async what => { const [x, y] = await Promise.all([a, b].map(P => P.L(`window.__seen`))); t.check(`${what}: nothing between A and B on either page, not for a moment`, [x, y].every(s => !s.pc && !s.heard && !s.sent), JSON.stringify({ A: x, B: y })); };
      const others = async what => { const h = await Promise.all([hears(H, A), hears(H, B), hears(a, uh), hears(b, uh)]); t.check(`${what}: everybody else goes on`, h.every(x => x > 0.012), JSON.stringify(h)); };
      // 1. blocked before; A is in and talks, B comes after her
      await b.L(BLOCK(fa)); await H.game(TALK); await a.game(TALK); await a.until(`${st(uh)} === "on"`, "A and H", 40000); await start(); await b.game(TALK); await b.until(`${st(uh)} === "on"`, "B and H", 40000); await sleep(9000); await clean("B joins after A, whom she blocked"); await others("…");
      // 2. A in again, and her id isn't in her snapshots yet (it comes with a page's first real frames; a big update leaves it out)
      await a.L(`(__lulu3d.ctx.voice.leave(), localStorage.setItem("lulu3dVoice", "{}"), window.__hide = setInterval(() => { const N = __lulu3d.ctx.party._debug.N; delete N.xk.fid; }, 1), 1)`); await sleep(1500);
      await b.L(`(() => { const N = __lulu3d.ctx.party._debug.N, V = __lulu3d.ctx.voice; V.leave(); const p = N.players.get("${A}"); if (p && p.x) delete p.x.fid; return 1; })()`); await start(); await a.L(`(__lulu3d.ctx.voice.prefs.joined = false, 1)`);
      await Promise.all([a, b].map(P => P.game(TALK))); await b.until(`${st(uh)} === "on"`, "B and H", 40000); await a.until(`${st(uh)} === "on"`, "A and H", 40000); await sleep(9000); await clean("A's friends-id is late"); await a.L(`(clearInterval(window.__hide), __lulu3d.ctx.party.setX("fid", ${JSON.stringify(fa)}), 1)`); await others("…");
      // 3. lifted: they talk; then blocked in the middle of it
      await b.L(BLOCK(fa, false)); await Promise.all([a.until(`${st(B)} === "on"`, "lifted: A hears of it", 60000), b.until(`${st(A)} === "on"`, "lifted: a call", 60000)]); await Promise.all([a, b].map(P => P.game(`ctx.voice.mic === "live" ? 1 : ${TALK}`))); t.check("the block is lifted: they hear each other", await hears(a, B) > 0.012 && await hears(b, A) > 0.012);
      const gone = `(() => { const Q = __lulu3d.ctx.voice._c().V.peers.get("${A}"); return !Q || (!Q.pc && !Q.track); })()`; await b.L(BLOCK(fa)); t.check("blocked in the middle of a call: it is over on her page in that moment", await b.L(gone)); await a.until(`(q => !q || !q.pc)(${D}.peers.find(p => p.uid === "${B}"))`, "…and on the other one", 8000); await start(); await sleep(14000); await clean("…and it stays so"); await others("…");
      t.check("the blocked one sees a call that didn't work, no more", await a.game(`ctx.voice.kind("${B}")`) === "fail");
      // 4. while a call is just being set up: at once, a moment later, a moment after that
      for (const ms of [0, 350, 900]) { await b.L(BLOCK(fa, false)); await b.L(`new Promise(r => { const i = setInterval(() => { const Q = __lulu3d.ctx.voice._c().V.peers.get("${A}"); if (Q && Q.pc) { clearInterval(i); clearTimeout(e); r(1); } }, 5), e = setTimeout(() => { clearInterval(i); r(0); }, 30000); })`); await sleep(ms); await b.L(BLOCK(fa)); await a.until(`(q => !q || !q.pc)(${D}.peers.find(p => p.uid === "${B}"))`, "A's end is over", 15000); await start(); await sleep(6000); await clean(`blocked ${ms} ms into the setting up`); }
      // 5. B's page loads again; this device doesn't know of the block, only the server does, and it is slow to say so
      await b.L(BLOCK(fa, false)); await sleep(300); await b.L(`(localStorage.setItem("lulu3dVoice", JSON.stringify({ joined: true })), 1)`); let asked = 0;
      await b.page.route(/\/acct\/hello/, async r => { asked++; const x = await r.fetch(), j = await x.json(); j.blocks = [{ f: fa, n: "", at: Date.now() }]; await sleep(asked === 1 ? 9000 : 5000); await r.fulfill({ status: x.status(), headers: x.headers(), body: JSON.stringify(j) }).catch(() => { }); });
      await sleep(2500); await b.page.reload(); await b.until(`ctx.voice && ctx.voice.available && ctx.party.players.length === 3`, "B again", 90000); await start(); await b.until(`ctx.voice.joined`, "in again", 30000); await b.until(`${st(uh)} === "on"`, "B and H", 60000); await sleep(8000);
      t.check("(the server was asked, and it knows)", asked > 1 && await b.L(BLOCK(fa).replace(/m\.block\([^)]*\); /, "")), String(asked)); await clean("a reload, the block only on the server, the first answer never comes, the second is slow"); await b.game(TALK); await b.until(`ctx.voice.mic === "live"`, "B talks", 15000); await others("…");
      t.check("the pages made no connection they didn't need", await b.L(`window.__pcs.filter(p => p.connectionState !== "closed").length`) === 1);
    } catch (e) { t.check("voiceblock threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const P of G) if (!P.page.isClosed()) { const e = P.errors.filter(x => !/navigated on its own/.test(x)); t.check(`${P.label}: no page errors`, !e.length, e.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => { }); } relay.kill(); }
  },
};
