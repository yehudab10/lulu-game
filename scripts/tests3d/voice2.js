// 🎙️ VOICE CHAT, THREE AT ONCE (features/voice, ci/voice): three pages on the LOCAL relay, a real mesh.
//   everybody hears everybody · the leader goes, the others talk on on the same call · a block: never a call, with the others it goes on · "off" in Settings ends it all
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
const D = `ctx.voice.debug()`, st = u => `(${D}.peers.find(p => p.uid === "${u}") || {}).st`;
const pcs = P => P.game(`${D}.peers.map(p => p.uid + p.n).sort().join()`);
/** "She is heard": waits for real sound (the same loudness as ever), up to 12 s: a machine with twelve pages on it plays in bits. */
const hears = (P, u) => P.L(`new Promise(r => { let m = 0; const end = Date.now() + 12000, t = setInterval(() => { const q = __lulu3d.ctx.voice.debug().peers.find(p => p.uid === "${u}"); m = Math.max(m, q ? q.lvl : 0); if (m > 0.012 || Date.now() > end) { clearInterval(t); r(m); } }, 60); })`);
module.exports = {
  name: "voice2", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const A = hostPage(t), G = []; let B, C;
    try {
      await A.until(`ctx.state === "title"`, "the title", 60000); await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ["playing", "footRun"].includes(ctx.state)`, "out in the world", 40000);
      const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), go = async (l, n, init) => { const P = await guestPage(t, l, save(n), `${Q}&party=${code}&with=${ua}`, VP, LOW, init); G.push(P); return P; };
      [B, C] = await Promise.all([go("B", "Latke Legend"), go("C", "Babka Baron")]);
      await Promise.all([A, B, C].map(P => P.until(`ctx.voice && ctx.voice.available && ctx.party.players.length === 3`, "three together", 60000)));
      const [ub, uc] = await Promise.all([B, C].map(P => P.game(`ctx.party.uid`))), ids = [ua, ub, uc], all = [A, B, C];
      await Promise.all(all.map(P => P.game(`ctx.voice.tap().then(() => ctx.voice.mic === "live" ? 0 : ctx.voice.tap()).then(() => 1)`))); await Promise.all(all.map((P, i) => P.until(ids.filter((_, j) => j !== i).map(u => `${st(u)} === "on"`).join(" && "), "a mesh of three", 30000)));
      const h = await Promise.all(all.flatMap((P, i) => ids.filter((_, j) => j !== i).map(u => hears(P, u)))); t.check("three at once: everybody hears everybody", h.every(x => x > 0.012), JSON.stringify(h));
      // the leader goes
      const was = (await pcs(B)).split(",").find(x => x.startsWith(uc)); await A.game(`(ctx.group.leave(), 1)`); await B.until(`ctx.party.host && ctx.party.host !== "${ua}" && ctx.party.players.length === 2`, "a new leader", 40000);
      await sleep(600); t.check("a new leader mutes nobody in the middle of a word", (await Promise.all([B, C].map(P => P.game(`ctx.voice.mic`)))).join() === "live,live");
      t.check("the leader left: the other two talk on, on the same call", await hears(B, uc) > 0.012 && await hears(C, ub) > 0.012 && (await pcs(B)).split(",").includes(was));
      await B.until(`!${st(ua)}`, "nobody holds on to her who left", 25000);
      // she comes back, blocked by B
      const fa = await A.game(`ctx.friends.me ? (ctx.friends.me.fid || ctx.party._debug.N.xk.fid) : ctx.party._debug.N.xk.fid`); await B.L(`import("./js/features/friends/store.js").then(m => { m.block(${JSON.stringify(fa)}, "Kugel Kid"); return m.isBlocked(${JSON.stringify(fa)}); })`);
      await A.game(`(ctx.party.join("${code}"), 1)`); await A.until(`ctx.party.players.length === 3 && ctx.voice.joined`, "A is back, in again", 40000); await A.until(`${st(uc)} === "on"`, "A and C", 30000); await sleep(4000);
      t.check("a friend she blocked: no call between them, in neither direction", !(await B.game(`${D}.peers.some(p => p.uid === "${ua}")`)) && (await A.game(`(${D}.peers.find(p => p.uid === "${ub}") || { pc: "" }).pc`)) === "" && fa, String(fa));
      t.check("…and everybody else goes on", await hears(C, ub) > 0.012); await A.game(`ctx.voice.tap().then(() => ctx.voice.mic === "live" ? 0 : ctx.voice.tap()).then(() => 1)`); await A.until(`ctx.voice.mic === "live"`, "A talks", 10000); t.check("…A with C too", await hears(C, ua) > 0.012);
      // off in Settings
      await C.L(`(async () => { const m = await import("./js/core/ctx.js"); m.menuItems("settings").find(i => i.id === "voice").action(); })()`); await sleep(1200);
      t.check("switched off in Settings: every call over, the button gone, her friends see it", await C.game(`!${D}.on && !${D}.peers.length && !ctx.voice.available`) && await B.game(`ctx.voice.kind("${uc}")`) === "no");
    } catch (e) { t.check("voice2 threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const P of G) if (!P.page.isClosed()) { t.check(`${P.label}: no page errors`, !P.errors.length, P.errors.slice(0, 2).join(" | ").slice(0, 400)); await P.page.close().catch(() => { }); } relay.kill(); }
  },
};
