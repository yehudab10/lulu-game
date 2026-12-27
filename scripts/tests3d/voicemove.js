// 🎙️ THE CALL GOES WHERE SHE GOES (features/voice, ci/voice). Two pages on the LOCAL relay talk; then one drives into a town, walks into a room and out, they start a race, her page goes to
// the background and comes back: it is the same connection all the way, and they hear each other after every one of them.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
const heard = P => P.L(`new Promise(r => { let m = 0; const t = setInterval(() => { const q = __lulu3d.ctx.voice.debug().peers[0]; m = Math.max(m, q ? q.lvl : 0); }, 60); setTimeout(() => { clearInterval(t); r(m); }, 2400); })`);
const id = P => P.game(`ctx.voice.debug().peers.map(p => p.n + p.st).join()`);
module.exports = {
  name: "voicemove", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const A = hostPage(t); let B = null;
    try {
      await A.until(`ctx.state === "title"`, "the title", 60000); await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ["playing", "footRun"].includes(ctx.state)`, "out in the world", 40000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      B = await guestPage(t, "Latke", save("Latke Legend"), `${Q}&party=${code}&with=${ua}`, VP, LOW); await Promise.all([A, B].map(P => P.until(`ctx.voice && ctx.voice.available && ["playing", "footRun"].includes(ctx.state)`, "together", 60000))); await Promise.all([A, B].map(P => P.game(`ctx.voice.tap().then(() => ctx.voice.mic === "live" ? 0 : ctx.voice.tap()).then(() => 1)`)));
      await Promise.all([A, B].map(P => P.until(`ctx.voice.debug().peers.some(p => p.st === "on")`, "talking", 30000))); const first = await id(A);
      const same = async what => { let a, b, n; for (let i = 0; i < 4; i++) { [a, b, n] = await Promise.all([heard(A), heard(B), id(A)]); if (a > 0.012 && b > 0.012) break; }          // (a machine that builds a town has no time for sound for a moment)
        t.check(`${what}: the same call, both hear`, a > 0.012 && b > 0.012 && n === first, JSON.stringify([a, b, n, first])); };
      await A.game(`(ctx.town.load("lakewood"), 1)`); await A.until(`ctx.town.loaded("lakewood")`, "Lakewood's models", 60000);
      await A.game(`(ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 }), 1)`); await A.until(`ctx.town.active && ctx.openworld.zone === "lakewood"`, "in Lakewood", 40000); t.check("she is in Lakewood", await A.game(`ctx.openworld.zone`) === "lakewood", await A.game(`JSON.stringify([ctx.town.active, ctx.openworld.zone, ctx.state])`)); await same("in a town, her friend on the road");
      await A.game(`(ctx.interiors.bank.enter({ exit: () => L3.setState("playing") }), 1)`); await A.until(`ctx.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in the bank", 40000); await same("in a room");
      await A.game(`(L3.setState("playing"), 1)`); await A.until(`ctx.state === "playing"`, "out again", 20000);
      // the page behind another one for a while
      await B.L(`(Object.defineProperty(document, "hidden", { configurable: true, get: () => true }), document.dispatchEvent(new Event("visibilitychange")), 1)`); await sleep(6000); await B.L(`(delete document.hidden, document.dispatchEvent(new Event("visibilitychange")), 1)`); await sleep(1500); t.check("her friend comes back from the background muted", await B.game(`ctx.voice.mic`) === "off"); await B.game(`ctx.voice.tap().then(() => 1)`); await sleep(500); await same("her friend's page was in the background");
      await A.game(`(ctx.party._debug.start("race"), 1)`); await B.until(`/^party(Grid|Wait)$/.test(ctx.state) || (ctx.party.activity.k === "race" && ctx.state === "playing")`, "a race", 60000); await same("a race");
      t.check("nothing in it asks whether it's Shabbos", await A.L(`fetch("js/features/voice/index.js").then(r => r.text()).then(a => fetch("js/features/voice/call.js").then(r => r.text()).then(b => !/ctx\\.shabbos|isShabbos/i.test(a + b)))`));
    } catch (e) { t.check("voicemove threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { if (B) { t.check("no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => { }); } relay.kill(); }
  },
};
