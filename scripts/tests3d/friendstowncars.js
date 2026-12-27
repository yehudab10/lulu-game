// 🚗 A TOWN WITH FRIENDS HAS ONLY ITS OWN CARS (ci/bugs-together, 2026-12-26). Two pages on the LOCAL relay: B joins A in Midwood. The group switched the highway's own traffic on for whoever stood in a town: cars
// from nowhere in its streets, others on each screen (and on Tel Aviv's beach, where there are none: abroadjoin). Now it waits: nobody spawns one in town, and back on the highway it's there again.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
const TOWN = `(ctx.town.load("midwood").then(() => { ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }); }), 1)`, IN = `ctx.town.active && ctx.town.id === "midwood" && !ctx.town.transitioning`;
module.exports = {
  name: "friendstowncars", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(4 * 60000); let B = null;
    const COUNT = `(() => { if (window.__cc) return 1; window.__cc = { n: 0, on: 0 }; setInterval(() => { const T = ctx.traffic; if (!ctx.town.active) return; if (T.config.enabled) __cc.on++; __cc.n = Math.max(__cc.n, T.cars.filter(c => c.data && c.data.spawned && !c.data.hwPuppet).length); }, 100); return 1; })()`;
    try {
      const A = hostPage(t); await A.game(`L3.startRun({ mode: "cruise", quick: true })`); await A.until(`["playing", "footRun"].includes(ctx.state)`, "her run"); if (!await A.game(`ctx.town.active`)) await A.game(TOWN); await A.until(IN, "Midwood", 90000);
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "a group", 40000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      B = await guestPage(t, "B", save("Latke Legend"), `${Q}&party=${code}&with=${ua}`, VP, LOW); await B.until(`ctx.party.connected && ctx.party.players.length === 2 && !ctx.party.joining && ["playing", "footRun"].includes(ctx.state)`, "together", 120000); if (!await B.until(IN, "B in Midwood too", 60000)) return;
      await Promise.all([A, B].map(P => P.game(COUNT))); await Promise.all([A, B].map(P => P.game(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), 1)`))); await new Promise(r => setTimeout(r, 9000));
      const c = await Promise.all([A, B].map(P => P.game(`window.__cc`))); t.check("in Midwood together: no car of the highway comes out of nowhere, on either screen", c.every(x => x.n === 0 && x.on === 0), JSON.stringify(c));
      for (const P of [A, B]) await P.game(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), 1)`); await A.frames(20);
      t.check("back on the highway its traffic is on again", (await Promise.all([A, B].map(P => P.game(`!ctx.town.active && (ctx.traffic.config.enabled || ctx.traffic.shared)`)))).every(Boolean));
    } catch (e) { t.check("friendstowncars threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
