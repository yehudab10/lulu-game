// 🚪👀 CAR DOORS, SEEN BY ANOTHER PLAYER (ci/cardoors; golden rule 11) — two pages against the LOCAL relay (never
// production), strangers in the EVERYONE room. No new message: it rides on her foot code (8 = into / out of a car).
//   OUT   B stops on the shoulder and gets out → on A's screen B's car stays a moment with its door swinging open and
//         shut (ctx.carDoors.leaveBeat), then B walks
//   IN    B gets back in through the door → on A's screen B's car appears with its door shutting (arriveBeat)
//   SHUT  nothing is left open on A's screen afterwards
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 29000 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,foot&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const PLACE = (s, d) => `(() => { ctx.traffic.clear(); ctx.traffic.config.enabled = false; const p = ctx.world.road.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return true; })()`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;

module.exports = {
  name: "cardoorsmp",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Door Watcher" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("cardoorsmp threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const p of pages) {
        t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await p.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "A: a run starts")) return;
  if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await A.frames(3); }
  if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await A.frames(3); }
  await g(HOLD); await g(PLACE(400, 1.75));
  if (!await A.until(`${S}.connected`, "A: online")) return;

  // (B on MEDIUM like A: on AUTO a slow CI machine stepped B's page down to LOW — where there are no doors by design —
  //  so she hopped out over the door and A's screen had no door to swing)
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Door Opener" }, Q(URL), undefined, { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } });
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  t.check("B: graphics MEDIUM (never stepped down to LOW, where there are no doors)", await B.game(`ctx.gfx.tier`) === "medium", await B.game(`ctx.gfx.tier`));
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "B: a run starts");
  if (await B.game(`ctx.foot.active`)) { await B.game(`(ctx.foot.end("test"), true)`); await B.frames(3); }
  if (await B.game(`L3.state`) !== "playing") { await B.game(`(L3.setState("playing"), true)`); await B.frames(3); }
  await B.game(HOLD); await B.game(PLACE(415, 8.0));
  await B.until(`${S}.connected`, "B: online");
  if (!await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B", 60000)) return;
  await A.frames(30);
  const doorsOn = await g(`ctx.carDoors.debug.beats + ":" + ctx.carDoors.debug.arrives`);

  // ── OUT ──
  await B.game(`(ctx.foot.start("droveOff"), true)`);
  const out = await A.until(`ctx.carDoors.debug.beats >= 1`, "A: B's door swings as she gets out", 20000);
  t.check("OUT: on A's screen B's car stays a moment with its door swinging (leaveBeat)", out, doorsOn + " → " + await g(`ctx.carDoors.debug.beats`));
  await A.frames(4);
  t.check("OUT: …its door is open there", await g(`(() => { let k = 0; ctx.scene.traverse(o => { if (/^CarDoor_/.test(o.name) && o.visible) k = Math.max(k, Math.abs(o.rotation.y)); }); return k > 0.2; })()`));
  await t.shot("mp-out");
  await B.until(`ctx.foot.debug.F && ctx.foot.debug.F.phase === "walk"`, "B walking");
  await A.until(`ctx.mp.ghostStats().kinds.includes("foot")`, "A sees B walking", 20000);
  await A.frames(40);
  t.check("OUT: the stand-in is gone and nothing is left open", await g(`ctx.carDoors.debug.live.size === 0`), String(await g(`ctx.carDoors.debug.live.size`)));

  // ── IN ──
  await B.game(`(() => { const F = ctx.foot.debug.F, c = F.car.stub; F.pos.set(c.x + Math.cos(c.h) * 2.2, 0.05, c.z - Math.sin(c.h) * 2.2); F.vel.set(0, 0, 0); return true; })()`);
  await B.frames(4);
  await B.game(`(() => { const c = ctx.foot.debug.F.car.stub; ctx.foot.hopInto({ own: true, x: c.x, z: c.z, h: c.h }); return ctx.foot.debug.F ? ctx.foot.debug.F.phase : "in"; })()`);
  const inn = await A.until(`ctx.carDoors.debug.arrives >= 1`, "A: B's car door shuts behind her", 20000);
  t.check("IN: on A's screen B's car appears with its door shutting (arriveBeat)", inn, await g(`ctx.carDoors.debug.arrives + ""`));
  await A.frames(40);
  t.check("SHUT: nothing left open on A's screen", await g(`ctx.carDoors.debug.live.size === 0`));
}
