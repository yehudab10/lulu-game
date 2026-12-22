// 👯 THE CAR TOGETHER (ci/subway): two pages against the LOCAL relay (never production). They get on the same Q at Kings Hwy — the train's
// own run names the car —, see each other in it on different seats, with the same riders in the same coats, and get off together. No new
// message: a room like any other.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), trip = require("../lib/subway.js");
let relay = null;
const PORT = 29000 + ((process.pid + 23) % 20000), URL = `ws://127.0.0.1:${PORT}`;
const Q = `&enable=multiplayer,together,foot,town,useit,world,cars,law,qtrain,interiors,homes,subway&mpurl=${encodeURIComponent(URL)}`;
const S = `ctx.mp._debug`, SAVE2 = name => ({ totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name }), SAVE3 = { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } };
module.exports = {
  name: "subwayfriends", viewport: { width: 960, height: 540 }, query: Q, save2d: SAVE2("Strap Pal A"), save3d: SAVE3,
  async run(t) {
    relay = await startRelay(PORT); setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("subwayfriends threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};
const R = `__lulu3d.ctx.subway.debug.RIDING`;
async function body(t, pages) {
  const A = hostPage(t); A.game = t.game;
  const B = await guestPage(t, "B", SAVE2("Strap Pal B"), Q, undefined, SAVE3); pages.push(B);
  await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  if (!await trip(t).midwood()) return;
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await B.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "B: a run starts")) return;
  await B.game(`(ctx.law && ctx.law.hold && ctx.law.hold(900), window.__up = false, ctx.town.load("midwood").then(() => { const h = ctx.town.home, sp = ctx.town.spotOf("midwood", "luluHome", h.exitS); if (ctx.foot.active) ctx.foot.end("test"); ctx.town.warp({ town: "midwood", exitS: h.exitS, at: { x: sp.x, z: sp.z, h: 0 }, quiet: true }); ctx.foot.start("droveOff", { noIntro: true, drivable: true }); window.__up = true; }).catch(e => { window.__up = String(e); }), true)`);
  if (!await B.until(`window.__up === true && __lulu3d.state === "footRun"`, "B: on foot in Midwood", 120000)) return;
  await A.until(`${S}.connected`, "A: online"); await B.until(`${S}.connected`, "B: online");
  const stand = x => `(() => { const S = ctx.useit.debug.station; S.ensure(); const s = S.ST.list.find(q => q.name === "KINGS HWY"), F = ctx.foot.debug.F; F.pos.set(s.door.x + ${x}, 0, s.door.z); F.lulu.obj.position.copy(F.pos); return true; })()`;
  await A.game(stand(0.6)); await B.game(stand(-0.6));
  for (const P of [A, B]) await P.game(`(ctx.interiors.subwayCar.warm(), true)`);
  await A.until(`__lulu3d.ctx.interiors.subwayCar.ready()`, "A: the car is loaded", 60000); await B.until(`__lulu3d.ctx.interiors.subwayCar.ready()`, "B: the car is loaded", 60000);
  // the world's clock brings the train to both of them
  const IN = `(() => { const S = __lulu3d.ctx.useit.debug.station, s = S.ST.list.find(q => q.name === "KINGS HWY"), q = S.qIn(s, true); return !!q && q.tr.cfg.dir === 1; })()`;
  if (!await A.until(IN, "A: the Q comes in", 240000) || !await B.until(IN, "B: the Q comes in", 20000)) return;
  for (const P of [A, B]) await P.game(`(() => { const S = ctx.useit.debug.station, s = S.ST.list.find(q => q.name === "KINGS HWY"); return ctx.subway.debug.board({ s, q: S.qIn(s, true) }); })()`);
  for (const P of [A, B]) if (!await P.until(`${R}.rt && ${R}.rt.ready`, `${P.label || "A"}: in the car`, 60000)) return;
  const ride = P => P.game(`(() => { const d = ctx.subway.debug.RIDING; return d.now ? { key: d.now.key, riders: d.rt.people.map(p => p.id + "@" + p.home.x.toFixed(1) + "," + p.home.z.toFixed(1)).join(" "), z: +d.rt.data.seat.z } : null; })()`);
  const [a, b] = [await ride(A), await ride(B)];
  t.check("one train, one car, the same people in it", !!a && !!b && a.key === b.key && a.riders === b.riders, JSON.stringify([a, b]));
  t.check("they see each other aboard", await A.until(`__lulu3d.ctx.together.mates().length > 0`, "A sees B", 25000) && await B.until(`__lulu3d.ctx.together.mates().length > 0`, "B sees A", 25000));
  await A.until(`${R}.rt && Math.abs(${R}.rt.data.seat.z - (__lulu3d.ctx.together.mates()[0] || { z: 99 }).z) > 0.6`, "on two different seats", 15000);
  if (process.argv.includes("--shots")) await t.shot("car");
  for (const P of [A, B]) if (!await P.until(`!${R}.now && __lulu3d.state === "footRun"`, `${P.label || "A"}: off the train`, 120000)) return;
  t.check("off at the same station", (await A.game(`ctx.subway.debug.RIDING.last`)) === "AVENUE M" && (await B.game(`ctx.subway.debug.RIDING.last`)) === "AVENUE M");
  t.check("on the street together", await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B outside", 60000));
}
