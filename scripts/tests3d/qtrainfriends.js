// 👯 THE Q TO MANHATTAN together (ci/qtrain): two pages against the LOCAL relay (never production). They get on the same Q (the train's own
// departure names its car), see each other in it on different seats, and come out on Broadway together. No new message: a public room
// and a town, as on Coney's line.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), trip = require("../lib/qtrip.js");
let relay = null;
const PORT = 29000 + ((process.pid + 11) % 20000), URL = `ws://127.0.0.1:${PORT}`;
const Q = `&enable=multiplayer,together,foot,town,useit,world,cars,law,manhattan,wallst,qtrain,interiors,homes&mpurl=${encodeURIComponent(URL)}`;
const S = `ctx.mp._debug`, SAVE2 = name => ({ totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name }), SAVE3 = { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } };
module.exports = {
  name: "qtrainfriends", viewport: { width: 960, height: 540 }, query: Q, save2d: SAVE2("Bridge Pal A"), save3d: SAVE3,
  async run(t) {
    relay = await startRelay(PORT); setWallCap(8 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("qtrainfriends threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};
const CAR = `__lulu3d.ctx.qtrain.debug.CAR.rt`;
async function body(t, pages) {
  const A = hostPage(t); A.game = t.game;
  const B = await guestPage(t, "B", SAVE2("Bridge Pal B"), Q, undefined, SAVE3); pages.push(B);
  await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  if (!await trip(t).midwood()) return;
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await B.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "B: a run starts")) return;
  await B.game(`(ctx.law && ctx.law.hold && ctx.law.hold(900), window.__up = false, ctx.town.load("midwood").then(() => { const h = ctx.town.home, sp = ctx.town.spotOf("midwood", "luluHome", h.exitS); if (ctx.foot.active) ctx.foot.end("test"); ctx.town.warp({ town: "midwood", exitS: h.exitS, at: { x: sp.x, z: sp.z, h: 0 }, quiet: true }); ctx.foot.start("droveOff", { noIntro: true, drivable: true }); window.__up = true; }), true)`);
  if (!await B.until(`window.__up === true && __lulu3d.state === "footRun"`, "B: on foot in Midwood", 120000)) return;
  await A.until(`${S}.connected`, "A: online"); await B.until(`${S}.connected`, "B: online");
  // both at Avenue J: the same train has the same name on both screens
  const KEY = `import("./js/features/town/rail.js").then(m => { const S = __lulu3d.ctx.useit.debug.station; S.ensure(); const tr = S.trains().find(t => t.cfg.local && t.cfg.dir === 1); m.railAt(tr, m.railNow(), {}); return Math.floor((m.railNow() + tr.prof.off) / tr.prof.P); })`;
  const ks = [await A.page.evaluate(KEY), await B.page.evaluate(KEY)]; t.check("the same departure on both screens", Math.abs(ks[0] - ks[1]) <= 1, JSON.stringify(ks));
  for (const P of [A, B]) await P.game(`(ctx.qtrain.debug.board("manhattan", "same-train"), true)`);
  for (const P of [A, B]) if (!await P.until(`${CAR} && ${CAR}.data.riders`, `${P.label || "A"}: in the car`, 60000)) return;
  for (const P of [A, B]) await P.game(`(ctx.qtrain.debug.CAR.rt.data.t = -60, true)`);
  t.check("they see each other in the same car", await A.until(`__lulu3d.ctx.together.mates().length > 0`, "A sees B aboard", 30000) && await B.until(`__lulu3d.ctx.together.mates().length > 0`, "B sees A aboard", 30000));
  await A.until(`Math.abs(${CAR}.data.seat.z - (__lulu3d.ctx.together.mates()[0] || {}).z) > 0.6`, "on two different seats", 15000);
  if (process.argv.includes("--shots")) await t.shot("car");
  for (const P of [A, B]) await P.game(`(ctx.qtrain.debug.CAR.rt.data.t = 40, true)`);
  for (const P of [A, B]) if (!await P.until(`__lulu3d.ctx.manhattan.in() && __lulu3d.state === "footRun" && !__lulu3d.ctx.qtrain.debug.Q.to`, `${P.label || "A"}: on Broadway`, 120000)) return;
  await B.until(`__lulu3d.ctx.foot.phase === "walk"`, "B: up the stairs", 20000); await A.until(`__lulu3d.ctx.foot.phase === "walk"`, "A: up the stairs", 20000);
  await B.game(`(() => { const F = ctx.foot.debug.F, w = ctx.manhattan.toWorld(-72.4, -58.5); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); return true; })()`);
  t.check("they come out together: A sees B", await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B", 60000));
  t.check("…and B sees A", await B.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "B sees A", 60000));
  if (process.argv.includes("--shots")) { await A.frames(20); await t.shot("street"); }
}
