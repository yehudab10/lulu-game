// 🛸👀 The Luftmensch seen by another player: two pages against the LOCAL relay (never production). Her height rides on the update she already sends (`jy`), her body comes with her skin id,
// the jets are drawn on the other screen. Then she comes down there too.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null; const PORT = 29000 + ((process.pid + 61) % 20000), URL = `ws://127.0.0.1:${PORT}`, S = `ctx.mp._debug`, Q = url => `&enable=multiplayer,roadster,dealers,foot,play,moves,world,law&mpurl=${encodeURIComponent(url)}`;
const SAVE2 = (name, luft) => ({ totalCoins: 900, ownedSkins: ["pink", "tushla_luft"], selectedSkin: luft ? "tushla_luft" : "pink", mpName: name }), SAVE3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
module.exports = {
  name: "roadsterfriends", viewport: { width: 844, height: 390 }, query: Q(URL), save2d: SAVE2("Stands Below"), save3d: SAVE3,
  async run(t) {
    relay = await startRelay(PORT); setWallCap(5 * 60000); const pages = [];
    try { await body(t, pages); } catch (e) { t.check("roadsterfriends threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } } relay.kill(); }
  },
};
async function road(P, s, d) {
  await P.game(`(L3.startRun({ mode: "cruise", quick: true, s: ${s} }), true)`); await P.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 40000);
  await P.game(`(() => { if (ctx.foot.active) ctx.foot.drive({ own: true, x: 0, z: 0, h: 0 }); const p = ctx.world.highway.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.law.hold(3600); ctx.traffic.clear(); ctx.traffic.config.enabled = false; ctx.G.invT = 9999; return true; })()`); await P.until(`__lulu3d.state === "playing"`, "driving", 20000);
}
async function body(t, pages) {
  const A = hostPage(t); A.game = t.game; const B = await guestPage(t, "B", SAVE2("Goes Up", true), Q(URL), undefined, SAVE3); pages.push(B); await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await road(A, 5200, 1.75); await road(B, 5216, 1.75); await A.until(`${S}.connected`, "A: online"); await B.until(`${S}.connected`, "B: online"); if (!t.check("A sees B", await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B", 60000))) return;
  const jets = `(() => { let y = null, luft = 0; ctx.scene.traverse(o => { if (o.name === "Luft_jet" && o.visible && o.parent && !ctx.car.model.getObjectById(o.id)) y = o.parent.position.y; }); return y; })()`, inG = c => c.replace(/\bctx\b/g, "__lulu3d.ctx");
  // B hangs in the air (held there: what is tested is the other screen)
  await B.game(`(window.__up = setInterval(() => { const c = __lulu3d.ctx, F = c.roadster.debug.fly, J = c.play.jump; F.F.T.air = 1; if (!J.pilot) F.lift(); else { J.y = Math.max(J.y, 3.5); J.vy = Math.max(J.vy, 0.5); J.vx = J.vz = 0; } }, 15), true)`);
  t.check("on A's screen she's up, with her thrusters on", await A.until(`(${inG(jets)}) > 1.5`, "up there", 30000), String(await A.game(jets))); await t.shot("above");
  await B.game(`(clearInterval(window.__up), true)`); await B.until(`!__lulu3d.ctx.play.jump.pilot`, "B is down", 20000); t.check("she comes down there too, and the jets go out", await A.until(`(${inG(jets)}) === null`, "down", 20000));
}
