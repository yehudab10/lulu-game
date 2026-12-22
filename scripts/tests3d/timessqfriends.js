// 👯 MIDNIGHT IN TIMES SQUARE-ISH, two players (ci/timessq): two pages against the LOCAL relay (never production) stand on the plaza, see each other, the same
// ads, the same crowd, and the ball counts the same second for both.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), tsq = require("../lib/tsq.js");
const PORT = 29000 + ((process.pid + 23) % 20000), URL = `ws://127.0.0.1:${PORT}`;
const Q = `&enable=multiplayer,together,foot,town,world,cars,atmos,law,manhattan,wallst,timessq,interiors,homes&mpurl=${encodeURIComponent(URL)}`;
const SAVE2 = name => ({ totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name }), SAVE3 = { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } };
module.exports = { name: "timessqfriends", viewport: { width: 960, height: 540 }, query: Q, save2d: SAVE2("Square Pal A"), save3d: SAVE3,
  async run(t) { const relay = await startRelay(PORT); setWallCap(8 * 60000); const pages = [];
    try { await body(t, pages); } catch (e) { t.check("timessqfriends threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const p of pages) { t.check(`${p.label}: no page errors`, !p.errors.length, p.errors.slice(0, 3).join(" | ").slice(0, 600)); try { await p.page.close(); } catch (e) { } } relay.kill(); } } };
async function body(t, pages) {
  const A = hostPage(t); A.game = t.game; const B = await guestPage(t, "B", SAVE2("Square Pal B"), Q, undefined, SAVE3); pages.push(B);
  await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  for (const [P, x] of [[A, -100], [B, -98]]) {
    await P.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await P.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000)) return;
    await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.tutorial = false, window.__go = null, ctx.manhattan.debug.go({ x: -78.25, z: 222, h: 0 }, 0).then(v => window.__go = !!v), true)`); if (!await P.until(`window.__go === true`, "in Manhattan", 120000)) return;
    await P.game(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); if (!await P.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000)) return;
    await P.game(`(() => { const o = ctx.manhattan.origin, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + 246); F.lulu.obj.position.copy(F.pos); return true; })()`);
  }
  for (const P of [A, B]) await P.until(`__lulu3d.ctx.mp._debug.connected && __lulu3d.ctx.worldClock.synced && __lulu3d.ctx.mp.worldSky.on()`, "online, one clock", 60000);
  t.check("they see each other on the plaza", await A.until(`Object.values(__lulu3d.ctx.mp._debug.peers).some(p => p.onScreen)`, "A sees B", 60000) && await B.until(`Object.values(__lulu3d.ctx.mp._debug.peers).some(p => p.onScreen)`, "B sees A", 60000));
  const both = async js => Promise.all([A, B].map(P => P.page.evaluate(js)));
  const same = await both(`Promise.all([import("./js/features/timessq/index.js"), import("./js/features/timessq/crowd.js"), import("./js/features/timessq/state.js")]).then(([i, c, s]) => ({ secs: s.secs(), rota: i.rotaOf(777).map(a => a.id).join(), shown: __lulu3d.ctx.timessq.screens().map(x => x.ad).join(), n: Math.floor(s.secs() / 24) }))`);
  t.check("one clock (within a second)", Math.abs(same[0].secs - same[1].secs) < 1, JSON.stringify(same.map(s => s.secs))); t.check("the same ads in the same round", same[0].rota === same[1].rota && (same[0].n !== same[1].n || same[0].shown === same[1].shown), JSON.stringify(same.map(s => [s.n, s.shown.slice(0, 80)])));
  // the same pretended moment on both: one offset from the shared clock
  const off = await A.page.evaluate(`import("./js/features/timessq/drop.js").then(m => m.dropOf(2026).at - 25000 - __lulu3d.ctx.worldClock.now())`);
  for (const P of [A, B]) { await P.game(`(ctx.timessq.debug.ball.B.off = ${off}, ctx.timessq.debug.ball.B.done = null, window.__mid = [], true)`); await P.page.evaluate(`import("./js/core/ctx.js").then(m => (m.on("timessq:midnight", e => window.__mid.push([e.year, m.ctx.worldClock.now()])), true))`); }
  const l = await both(`(() => { const s = __lulu3d.ctx.timessq.ball.now; return [s.phase, s.left]; })()`); t.check("the same second of the countdown on both", l[0][0] === l[1][0] && Math.abs(l[0][1] - l[1][1]) < 1, JSON.stringify(l));
  for (const P of [A, B]) await P.until(`window.__mid.length > 0`, "midnight", 90000);
  const m = await both(`window.__mid`); t.check("midnight for both, once, at the same moment of the world", m.every(x => x.length === 1 && x[0][0] === 2027) && Math.abs(m[0][0][1] - m[1][0][1]) < 1500, JSON.stringify(m));
  t.check("nothing threw", !(await A.game(`ctx.timessq.debug.err()`)) && !(await B.game(`ctx.timessq.debug.err()`)));
}
