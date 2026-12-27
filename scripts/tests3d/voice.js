// 🎙️ VOICE CHAT IN A GROUP (features/voice, ci/voice). Two pages on the LOCAL relay with Chromium's beeping test microphone: a real browser-to-browser call.
//   nothing before her tap (no microphone asked for, no connection) · both joined: each hears the other · muted: the track is ended and silence arrives · silence one
//   friend · a line that blinks · a reload: in again, muted, without asking for the microphone · leaving: everything closed. (three pages, blocks, no microphone: voice2.js)
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
// (counts what the page asks the browser for, from here on)
const SPY = `(() => { if (window.__vs) return 1; const S = window.__vs = { gum: 0, pc: 0, tracks: [] }, g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices), R = window.RTCPeerConnection;
  navigator.mediaDevices.getUserMedia = async c => { S.gum++; const s = await g(c); S.tracks.push(...s.getTracks()); return s; };
  window.RTCPeerConnection = function (...a) { S.pc++; const p = new R(...a); (S.pcs = S.pcs || []).push(p); return p; }; return 1; })()`;
const D = `ctx.voice.debug()`, UP = `${D}.peers.length === 1 && ${D}.peers[0].st === "on"`;
/** The loudest thing this page heard from its friend in `ms`. */
const heard = (P, ms = 2600) => P.L(`new Promise(r => { let m = 0; const t = setInterval(() => { const q = __lulu3d.ctx.voice.debug().peers[0]; m = Math.max(m, q ? q.lvl : 0); }, 60); setTimeout(() => { clearInterval(t); r(m); }, ${ms}); })`);
module.exports = {
  name: "voice", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const A = hostPage(t); let B = null;
    try {
      await A.until(`ctx.state === "title"`, "the title", 60000); await A.L(SPY);
      const btn = P => P.L(`(() => { const b = document.getElementById("voiceBtn"); return b && getComputedStyle(b).display !== "none" ? b.dataset.st : ""; })()`);
      t.check("alone: no button", await btn(A) === "");
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ["playing", "footRun"].includes(ctx.state)`, "out in the world", 40000);
      t.check("a group of one: still no button", await btn(A) === "" && !(await A.game(`ctx.voice.available`)));
      const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      B = await guestPage(t, "Latke", save("Latke Legend"), `${Q}&party=${code}&with=${ua}`, VP, LOW); await B.L(SPY);
      await Promise.all([A, B].map(P => P.until(`ctx.voice && ctx.voice.available && ctx.party.players.length === 2`, "together", 60000))); await sleep(1500);
      t.check("a friend came: the button, off", await btn(A) === "off" && await btn(B) === "off", JSON.stringify([await btn(A), await btn(B)]));
      const ub = await B.game(`ctx.party.uid`), quiet = async P => { const s = await P.L(`({ g: __vs.gum, p: __vs.pc })`); return s.g === 0 && s.p === 0; };
      t.check("before the first tap: no microphone, no connection", await quiet(A) && await quiet(B));
      t.check("…and each sees the other hasn't joined", await A.game(`ctx.voice.kind("${ub}")`) === "out");
      // the first tap joins, muted
      const click = `document.getElementById("voiceBtn").click()`;
      await A.L(click); await A.until(`ctx.voice.joined`, "A is in", 15000); await sleep(1200);
      t.check("A's first tap: in, MUTED, no microphone asked for; nobody else joined: no connection anywhere", await btn(A) === "muted" && await quiet(A) && await quiet(B));
      t.check("one short line says so", /You hear them, they don't hear you\. Tap to talk/.test(await A.L(`document.getElementById("toasts").textContent`)));
      t.check("her friend sees she's in", await B.game(`ctx.voice.kind("${ua}")`) === "in" && await B.game(`ctx.voice.debug().on`) === false);
      await B.page.keyboard.press("k"); await B.until(`ctx.voice.joined`, "B is in (K)", 15000); await Promise.all([A, B].map(P => P.until(UP, "the call, both muted", 25000)));
      const g0 = await Promise.all([A, B].map(P => P.L(`__vs.gum`))), h0 = await Promise.all([heard(A), heard(B)]); t.check("both in, both muted: silence, and still no microphone asked for", g0.join() === "0,0" && h0.every(x => x < 0.002) && await btn(B) === "muted", JSON.stringify([g0, h0]));
      // the next tap talks
      await A.L(click); await A.until(`ctx.voice.mic === "live"`, "A talks", 15000); await sleep(150); const now1 = await A.L(`document.getElementById("toasts").textContent`); t.check("the next tap: heard, and a line says so", await heard(B) > 0.012 && await A.L(`__vs.gum`) === 1 && /can hear you/.test(now1) && await heard(A) < 0.002);
      await B.page.keyboard.press("k"); await B.until(`ctx.voice.mic === "live"`, "B talks (K)", 15000);
      const [a1, b1] = await Promise.all([heard(A), heard(B)]); t.check("each hears the other", a1 > 0.012 && b1 > 0.012, JSON.stringify([a1, b1]));
      t.check("who talks is seen", await A.L(`new Promise(r => { let n = 0; const i = setInterval(() => { if (__lulu3d.ctx.voice.talking("${ub}")) { clearInterval(i); r(true); } if (++n > 60) { clearInterval(i); r(false); } }, 50); })`));
      t.check("the game steps back a little", await A.L(`new Promise(r => { let m = 1; const i = setInterval(() => { m = Math.min(m, __lulu3d.ctx.voice.debug().duck); }, 50); setTimeout(() => { clearInterval(i); r(m); }, 2500); })`) < 0.85);
      t.check("voice only, one connection each", await A.L(`__vs.pcs.length === 1 && __vs.pcs[0].getTransceivers().length === 1`));
      t.check("Opus, silence not sent, 28 kbit/s at most", /usedtx=1/.test(await A.L(`__vs.pcs[0].remoteDescription.sdp`)) && /maxaveragebitrate=28000/.test(await A.L(`__vs.pcs[0].remoteDescription.sdp`)));
      // nothing about her address goes over the relay in the open
      t.check("the snapshots carry six letters and a digit", /^[a-z0-9]{6}:1$/.test(await B.game(`ctx.party.peer("${ua}").vo`)));
      // A mutes
      await A.L(`document.getElementById("voiceBtn").click()`); await A.until(`ctx.voice.mic === "off"`, "muted", 5000); await sleep(900);
      const m = await A.L(`({ ended: __vs.tracks.every(x => x.readyState === "ended"), sending: __lulu3d.ctx.voice.debug().peers[0].sending })`), b2 = await heard(B);
      t.check("muted: the microphone is given back, and nothing arrives", m.ended && !m.sending && b2 < 0.002 && await btn(A) === "muted", JSON.stringify([m, b2]));
      t.check("…she still hears her friend", await heard(A) > 0.012); t.check("…and her friend sees it", await B.game(`ctx.voice.kind("${ua}")`) === "in");
      await A.L(`document.getElementById("voiceBtn").click()`); await A.until(`ctx.voice.mic === "live"`, "live again", 15000); t.check("tap: talking again on the same call", await heard(B) > 0.012 && await A.L(`__vs.pcs.length`) === 1);
      // silence one friend
      const sil = P => P.L(`(() => { const c = __lulu3d.ctx, d = document.createElement("div"); d.innerHTML = c.voice.friendRows("${ua}"); document.body.append(d); c.voice.wire(d, { refresh() {} }); const h = d.textContent; d.querySelector("#vcMute").click(); d.remove(); return h; })()`);
      const words = await sil(B); await sleep(700); t.check("silence one friend: her sound is at nothing for me, only for me", await B.game(`${D}.peers[0].gain`) < 0.01 && await B.game(`ctx.voice.kind("${ua}")`) === "mute" && await A.game(`${D}.peers[0].gain`) > 0.5, words);
      await sil(B); await sleep(700); t.check("…and back", await B.game(`${D}.peers[0].gain`) > 0.5);
      // NEVER HEARD WITHOUT A TAP THAT MEANS IT: after each of these she is muted, stays muted, and one tap makes her heard again on the same call
      const back = async (what, does, wait = 3500) => { const g = await A.L(`__vs.gum`); await A.L(does); let line = ""; for (let i = 0; i < 25 && !/muted again/.test(line); i++) { await sleep(100); line = await A.L(`document.getElementById("toasts").textContent`); } await sleep(wait); const b = await btn(A), g1 = await A.L(`__vs.gum`), h = await heard(B), tr = await A.L(`__vs.tracks.every(x => x.readyState === "ended")`);
        await A.L(click); await A.until(`ctx.voice.mic === "live"`, "talks again", 15000); const h2 = await heard(B); t.check(`${what}: muted again, by a line, not live by itself; the same call`, b === "muted" && g1 === g && tr && h < 0.002 && h2 > 0.012 && /muted again\. Tap to talk/.test(line) && await A.L(`__vs.pcs.length`) === 1, JSON.stringify([b, g, g1, tr, h, h2, line])); };
      await back("the line to the relay blinks", `(__lulu3d.ctx.party._debug.N.sock.close(), 1)`);
      const HIDE = on => `(${on ? `Object.defineProperty(document, "hidden", { configurable: true, get: () => true })` : `delete document.hidden`}, document.dispatchEvent(new Event("visibilitychange")), 1)`;
      await A.L(HIDE(true)); await sleep(300); t.check("the page is put away: the microphone goes that moment", await A.L(`__vs.tracks.every(x => x.readyState === "ended")`) && await btn(A) !== "live"); await A.L(HIDE(false)); await sleep(1500); t.check("…and it comes back muted", await A.game(`ctx.voice.mic`) === "off"); await A.L(`import("./js/core/screens.js").then(m => { if (m.resume && __lulu3d.ctx.paused) m.resume(); return 1; })`); await sleep(600); await A.L(click); await A.until(`ctx.voice.mic === "live"`, "talks", 15000);
      await back("a phone call silences the microphone for a while", `(() => { const k = __vs.tracks[__vs.tracks.length - 1]; Object.defineProperty(k, "muted", { configurable: true, get: () => true }); k.onmute(); return 1; })()`);
      await back("a phone call takes it", `(() => { const k = __vs.tracks[__vs.tracks.length - 1]; k.stop(); k.onended(); return 1; })()`);
      await back("a new leader", `import("./js/core/ctx.js").then(m => { const N = m.ctx.party._debug.N, h = N.host; N.host = h === "${ub}" ? "${ua}" : "${ub}"; m.emit("party:host", { host: N.host }); N.host = h; m.emit("party:host", { host: h }); return 1; })`);
      // (the friend was muted too if the one who leads changed meanwhile: she taps again)
      const live = async P => { if (await P.game(`ctx.voice.mic`) !== "live") { await P.game(`ctx.voice.tap().then(() => 1)`); await P.until(`ctx.voice.mic === "live"`, "live", 15000); } }; await live(A); await live(B);
      // the road between them breaks: the same call on a new one
      await A.L(`(() => { const p = __vs.pcs[0]; Object.defineProperty(p, "connectionState", { configurable: true, get: () => "disconnected" }); p.onconnectionstatechange(); setTimeout(() => { delete p.connectionState; }, 5000); return 1; })()`); await sleep(9000);
      t.check("a hiccup that stays: the call is moved to another road", await A.game(`${D}.peers[0].g`) >= 2 && await B.game(`${D}.peers[0].g`) >= 2 && await A.game(UP) && await heard(B) > 0.012);
      // a credential for the helper server lives half an hour: near its end the call takes the new one, whoever of the two has it, without a gap
      for (const P of [A, B]) { const g0 = await A.game(`${D}.peers[0].g`), n0 = await A.game(`${D}.peers[0].n`); await sleep(5200);
        await P.L(`(() => { const V = __lulu3d.ctx.voice._c().V, Q = [...V.peers.values()][0]; V.turn.ice = [{ urls: ["turn:127.0.0.1:9?transport=udp"], username: "u", credential: "c" }]; V.turn.until = Date.now() + 1500000; Q.helped = true; Q.until = Date.now() + 200000; Q.renewAt = 0; return 1; })()`); await sleep(9000);
        const q = await P.L(`(() => { const Q = [...__lulu3d.ctx.voice._c().V.peers.values()][0], left = Q.until - Date.now(); Q.helped = false; Q.until = 0; return left; })()`); t.check(`a new credential near the end of the old one (${P === A ? "A" : "B"}'s): the same call, both still hear`, await A.game(`${D}.peers[0].g`) > g0 && await A.game(`${D}.peers[0].n`) === n0 && q > 1000000 && await heard(A) > 0.012 && await heard(B) > 0.012, String(q)); }
      // B's page loads again
      await B.page.evaluate(`window.__old = 1`); await B.page.reload(); await B.until(`!window.__old && ctx.voice && ctx.voice.joined`, "in again by herself", 60000); await B.L(SPY);
      await Promise.all([A, B].map(P => P.until(`${D}.peers.some(p => p.st === "on")`, "the call after a reload", 40000))); await B.page.mouse.click(240, 150); await sleep(1200); await live(A);
      t.check("a reload: she's in again, muted, and nobody was asked for a microphone", await B.L(`__vs.gum`) === 0 && await btn(B) === "muted"); const b5 = await heard(B); t.check("…and hears", b5 > 0.012, String(b5));
      // leaving
      await A.game(`(ctx.group.leave(), 1)`); await sleep(500); const l = await A.L(`({ pcs: __vs.pcs.every(p => p.connectionState === "closed"), tr: __vs.tracks.every(x => x.readyState === "ended"), on: __lulu3d.ctx.voice.debug().on })`);
      t.check("she leaves the group: every call closed, the microphone given back, no button", l.pcs && l.tr && !l.on && await btn(A) === "", JSON.stringify(l));
      await B.until(`!${D}.peers.length || ${D}.peers[0].pc !== "connected"`, "gone for her friend too", 30000);
    } catch (e) { t.check("voice threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { if (B && !B.page.isClosed()) { t.check("no page errors", !B.errors.filter(e => !/navigated on its own/.test(e)).length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => { }); } relay.kill(); }
  },
};
