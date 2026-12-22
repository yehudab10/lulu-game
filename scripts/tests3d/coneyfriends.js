// 👯 CONEY ISLAND together (ci/coney): two pages against the LOCAL relay (never production). They get on the same Q (the train's own
// departure names its car) and see each other in it, on different seats; then on the boardwalk by the clock they see each other
// too, eating what they bought. No new message: a town + a public room, as everywhere.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 29000 + ((process.pid + 7) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,together,foot,town,useit,world,cars,law,coney,interiors,homes,houseitems&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
const SAVE2 = name => ({ totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name });
const SAVE3 = { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } };

module.exports = {
  name: "coneyfriends",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: SAVE2("Beach Pal A"),
  save3d: SAVE3,
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("coneyfriends threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const p of pages) {
        t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await p.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const RIDE = `(ctx.coney.debug.board("coney", "same-train"), true)`, CAR = `__lulu3d.ctx.coney.debug.CAR.rt`;
async function start(P, label) {
  await P.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await P.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, `${label}: a run starts`)) return false;
  await P.game(HOLD);
  await P.game(`(window.__up = false, ctx.town.load("midwood").then(() => { const h = ctx.town.home, sp = ctx.town.spotOf("midwood", "luluHome", h.exitS); if (ctx.foot.active) ctx.foot.end("test"); ctx.town.warp({ town: "midwood", exitS: h.exitS, at: { x: sp.x, z: sp.z, h: 0 }, quiet: true }); ctx.foot.start("droveOff", { noIntro: true, drivable: true }); window.__up = true; }), true)`);
  return P.until(`window.__up === true && __lulu3d.state === "footRun"`, `${label}: on foot in Midwood`, 120000);
}
async function body(t, pages) {
  const A = hostPage(t);
  A.game = t.game;
  const B = await guestPage(t, "B", SAVE2("Beach Pal B"), Q(URL), undefined, SAVE3);
  pages.push(B);
  await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  if (!await start(A, "A") || !await start(B, "B")) return;
  await A.until(`${S}.connected`, "A: online"); await B.until(`${S}.connected`, "B: online");
  await A.game(RIDE); await B.game(RIDE);
  for (const P of [A, B]) if (!await P.until(`${CAR} && ${CAR}.data.riders`, `${P.label || "A"}: in the car`, 60000)) return;
  for (const P of [A, B]) await P.game(`(ctx.coney.debug.CAR.rt.data.t = -60, true)`);
  t.check("they see each other in the same car", await A.until(`__lulu3d.ctx.together.mates().length > 0`, "A sees B aboard", 30000) && await B.until(`__lulu3d.ctx.together.mates().length > 0`, "B sees A aboard", 30000));
  await A.until(`Math.abs(${CAR}.data.seat.z - (__lulu3d.ctx.together.mates()[0] || {}).z) > 0.6`, "on two different seats", 15000);
  const z = [await A.game(`ctx.coney.debug.CAR.rt.data.seat.z`), await B.game(`ctx.coney.debug.CAR.rt.data.seat.z`)];
  t.check("on two different seats", Math.abs(z[0] - z[1]) > 0.6, JSON.stringify(z));
  if (process.argv.includes("--shots")) await t.shot("car");
  for (const P of [A, B]) await P.game(`(ctx.coney.debug.CAR.rt.data.t = 40, true)`);
  for (const P of [A, B]) if (!await P.until(`__lulu3d.ctx.coney.in() && __lulu3d.state === "footRun" && !__lulu3d.ctx.coney.debug.Q.to`, `${P.label || "A"}: at the last stop`, 120000)) return;
  const put = (x, z2, h) => `(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z2}); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam.free) ctx.cam.free.yaw = ${h}; ctx.cam.snap(); return true; })()`;
  await A.game(put(2, 82, 0)); await B.game(put(2.5, 86.5, 3.1));
  t.check("by the clock: A sees B", await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B", 60000));
  t.check("…and B sees A", await B.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "B sees A", 60000));
  // what B bought is in her hand on A's screen too (houseitems' `hi` field), and gone when she has eaten it
  await B.game(`(ctx.coney.debug.give("frank"), ctx.coney.debug.food.t = 999, true)`);
  const HOT = `(() => { let n = 0; __lulu3d.ctx.scene.traverse(o => { if (o.name === "Coney_food" && o.parent && o.parent.name !== "ConeyIsland") n++; }); return n; })()`;
  t.check("A sees the frank in B's hand", await A.until(`${HOT} > 0`, "B's frank on A's screen", 20000));
  if (process.argv.includes("--shots")) { await A.frames(20); await t.shot("clock"); }
  await B.game(`(ctx.coney.debug.food.bites = 1, ctx.coney.debug.food.t = 0, true)`);
  t.check("…and gone when it's eaten", await A.until(`${HOT} === 0`, "B's hand is empty", 20000));
}
