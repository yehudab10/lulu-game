// 👯 NOBODY STAYS BEHIND IN THE LOBBY (ci/bugs-together, 2026-12-26). Pages on the LOCAL relay. A group that is about to go out into the world does go, whatever happens to the one who leads in that moment:
//   a  her line blinks while the start still waits for everybody's clock (the start was thrown away: the group stood in the lobby for good)
//   b  her line is gone altogether before it starts: whoever leads next starts it (she didn't know she should)
//   c  the same, and the next in line has her app put away: the one who is there leads within seconds (she waited a minute for somebody who couldn't)
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
// the leader's page about to start: the wish said, the start waiting for the clocks (what hostRoam does when a friend has just come in)
const WAITING = `(() => { const D = ctx.party._debug; D.setA(Object.assign({}, D.N.A, { auto: "roam" })); const end = performance.now() + 7000; for (const p of D.N.players.values()) Object.defineProperty(p, "ck", { configurable: true, set() { }, get: () => (performance.now() < end ? 0 : 1) }); D.start("roam"); return 1; })()`;
const DEAD = `(() => { const N = __lulu3d.ctx.party._debug.N; window.WebSocket = class { constructor() { setTimeout(() => this.onclose && this.onclose({}), 50); } send() {} close() {} }; N.sock.close(); return 1; })()`;
const ROAM = `ctx.party.activity && ctx.party.activity.k === "roam"`;
module.exports = {
  name: "friendslobby", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(5 * 60000); const G = [], A = hostPage(t);
    const group = async names => {          // A leads in the lobby, the others are in it
      await A.game(`(ctx.party.hostParty(), 1)`); await A.until(`ctx.party.connected && ctx.state === "partyLobby"`, "a lobby", 40000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), out = [];
      for (const n of names) { const P = await guestPage(t, n, save(n), `${Q}&party=${code}&with=${ua}`, VP, LOW); G.push(P); out.push(P); await A.until(`ctx.party.players.length === ${out.length + 1}`, `${n} is in`, 120000); await P.until(`ctx.party.connected && ctx.party.players.length === ${out.length + 1}`, `${n} knows them`, 60000); }
      await sleep(1500); return out;
    };
    try {
      await A.until(`ctx.state === "title"`, "the title", 60000);
      let [B] = await group(["Latke"]); await A.game(WAITING); await sleep(700); t.check("a: the start waits", await A.game(`ctx.party.activity.k === "lobby"`)); await A.L(`(() => { const N = __lulu3d.ctx.party._debug.N, o = N.sock; N.sock.close(); return 1; })()`);
      const a = await Promise.all([A, B].map(P => P.until(`${ROAM} && ["playing", "footRun"].includes(ctx.state)`, "a: out in the world", 12000))); t.check("a: the leader's line blinks just before the start: they go out into the world together", a.every(Boolean), JSON.stringify(await Promise.all([A, B].map(P => P.game(`[ctx.state, ctx.party.activity.k, ctx.party.isHost]`)))));
      await B.page.close(); await A.game(`(ctx.group.leave(), L3.setState("title"), 1)`); await sleep(800);
      [B] = await group(["Babka"]); await A.game(WAITING); await sleep(700); await A.L(DEAD); t.check("b: the leader's line is gone before the start: her friend goes out by herself, she isn't left in a lobby", await B.until(`${ROAM} && ["playing", "footRun"].includes(ctx.state)`, "b: out", 12000), JSON.stringify(await B.game(`[ctx.state, ctx.party.activity.k, ctx.party.isHost]`)));
      await B.page.close();
      // c: three pages, the leader is a guest page this time (A's line is dead for good)
      const L = await guestPage(t, "Lead", save("Leader"), Q, VP, LOW); G.push(L); await L.until(`ctx.state === "title"`, "title", 60000); await L.game(`(ctx.party.hostParty(), 1)`); await L.until(`ctx.party.connected`, "a lobby", 40000); const [code, ul] = await L.game(`[ctx.party.code, ctx.party.uid]`), three = [];
      for (const n of ["Hidden", "Here"]) { const P = await guestPage(t, n, save(n), `${Q}&party=${code}&with=${ul}`, VP, LOW); G.push(P); three.push(P); await L.until(`ctx.party.players.length === ${three.length + 1}`, `${n} is in`, 120000); await sleep(1500); }
      const [H, W] = three; await L.game(WAITING); await sleep(600); await H.L(`(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); setTimeout(() => { window.requestAnimationFrame = () => 0; }, 400); return 1; })()`); await W.until(`(p => p && (p.f & 16))(ctx.party.peer(${JSON.stringify(await H.game("ctx.party.uid"))}))`, "one has put her app away", 5000); await sleep(1000); await L.L(DEAD);
      const t0 = Date.now(), ok = await W.until(`${ROAM} && ["playing", "footRun"].includes(ctx.state)`, "c: out", 12000); t.check("c: …and the next in line has her app put away: the one who is there goes on within ten seconds", ok && Date.now() - t0 < 14000, `${Date.now() - t0} ms`);
    } catch (e) { t.check("friendslobby threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const P of G) { if (P.page.isClosed()) continue; t.check(`${P.label}: no page errors`, !P.errors.length, P.errors.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => 0); } relay.kill(); }
  },
};
