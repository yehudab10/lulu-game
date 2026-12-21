// 🚪 ci/doors, round 2 — IN AND OUT OF ROOMS WITH FRIENDS (scripts/tests3d/doorexits-friends*.js): two real pages on the
// LOCAL relay (never production). A room she's in when she joins / is joined / leaves the group must never put anyone on
// the highway.
const { startRelay, guestPage, hostPage, setWallCap } = require("./party3d.js");
const S = require("./doorsweep.js");
const READY = `ctx.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`;
const PL = `(() => { const F = ctx.foot && ctx.foot.active ? ctx.foot.pos : null, U = ctx.unstuck && ctx.unstuck.debug; return { st: ctx.state, foot: !!F, x: F ? F.x : ctx.car.pos.x, z: F ? F.z : ctx.car.pos.z, town: ctx.town && ctx.town.active ? ctx.town.id : "HIGHWAY", bad: U && U.badNow ? U.badNow() : null }; })()`;
const SAVE = { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink", "blue"], selectedSkin: "blue", convictions: 0, wanted: [], mpName: "Latke Legend" };
const S3 = { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } };

/** T: { q (query), start(P) → on foot where the test begins, room: { town, name, enter: code, door: code } } */
async function run(t, port, q, body) {
  const relay = await startRelay(port), pages = [];
  setWallCap(8 * 60000);
  try {
    const A = hostPage(t), B = await guestPage(t, "B", SAVE, q, { width: 640, height: 360 }, S3);
    pages.push(B);
    if (!await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000)) return;
    await body(A, B);
  } finally {
    for (const g of pages) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { /* */ } }
    relay.kill();
  }
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** P goes in: `enter` code; → where she stood (on the step). */
async function inside(t, P, room) {
  const d = await P.game(room.door);
  await P.game(`(() => { const F = ctx.foot.debug.F, n = ctx.world.road.nearest(${d.x + d.nx * 0.5}, ${d.z + d.nz * 0.5}, F.s, {}); F.phase = "walk"; F.vel.set(0, 0, 0); F.pos.set(${d.x + d.nx * 0.5}, 0.05, ${d.z + d.nz * 0.5}); F.lulu.obj.position.copy(F.pos); F.s = ctx.car.s = n.s; F.d = ctx.car.d = n.d; ctx.car.pos.set(F.pos.x, 0, F.pos.z); return true; })()`);
  await P.frames(20);
  await P.game(`(${room.enter}, true)`);
  if (!await P.until(READY, `${P.label}: inside ${room.name}`, 90000)) return null;
  await P.frames(30);
  return d;
}
const host = async (t, A) => { await A.game(`(ctx.party.hostRoam(), true)`); return await A.until(`ctx.party.connected && ctx.party.code && ctx.party.activity && ctx.party.activity.k === "roam"`, "A: a group", 90000) ? A.game(`({ code: ctx.party.code, uid: ctx.party.uid })`) : null; };
const join = async (B, h) => { await B.game(`(ctx.party.join(${JSON.stringify(h.code)}, { with: ${JSON.stringify(h.uid)} }), true)`); return B.until(`ctx.party.connected && ctx.party.players.length === 2 && ctx.state === "footRun" && ctx.foot.phase === "walk" && !ctx.party.joining`, "B: in A's group, on foot", 120000); };
module.exports = { run, inside, host, join, dist, READY, PL, SAVE, S3, S };
