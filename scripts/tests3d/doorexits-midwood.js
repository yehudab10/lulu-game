// 🚪 ci/doors, round 2 — the OTHER ways out of a room, in Midwood (runner: scripts/lib/doorexits.js): the pizza shop.
const S = require("../lib/doorsweep.js"), X = require("../lib/doorexits.js");
const { startRelay } = require("../lib/party3d.js");
const PORT = 33000 + (process.pid % 20000);
module.exports = {
  name: "doorexits-midwood",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=${S.ENABLE}&randomCalls=0&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [], mpName: "Kugel Kid" },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const relay = await startRelay(PORT);
    try { await body(t); } finally { relay.kill(); }
  },
};
async function body(t) {
  const g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 90000)) return;
  await g(S.CALM);
  await g(`ctx.onegame.home({ via: "test" })`);
  if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.id === "midwood"`, "home in Midwood", 60000)) return;
  await g(S.CALM);
  const W = X.make(t, { town: "midwood", name: "the pizza shop", rx: /PIZZA/i, room: "shopsPizza",
    door: `(() => { const p = ctx.town.spot("pizza"); return { x: p.x, z: p.z, nx: p.nx, nz: p.nz }; })()` });
  await W.date(X.WEEKDAY);
  await W.closing();
  await W.shabbos();
  // (set before she walks in: how long the kid's family stays, 18–40 s, is drawn at the door, and the test waited 30)
  await g(`(ctx.rob.debug.RB.force.roll = true, ctx.rob.debug.RB.force.kidsLeave = 0, true)`);
  await W.thrown("the ladle: thrown out by the pizza man", async () => {
    await t.until(`!!(__interiors.room.data.robTill)`, "the register", 8000); await t.frames(50);
    for (let i = 0; i < 60 && await t.L(`import("./js/features/robbery/till.js").then(M => M.kidsHere(__interiors.room))`); i++) await t.frames(15);      // (never in front of a kid)
    await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "robTill"); rt.lulu.obj.position.set(h.x, 0, h.z + 0.35); rt.use(h); return true; })()`);
    for (let i = 0; i < 40 && !await g(`ctx.rob.debug.RB.log.some(l => l.ev === "try")`); i++) { await S.clearDialog(t, /note/i, 2); await t.frames(6); }
    if (!await g(`ctx.rob.debug.RB.log.some(l => l.ev === "try")`)) console.log("  · the note wasn't slid: " + await g(`JSON.stringify({ live: ctx.rob.live, busy: __interiors.room.busy, near: __interiors.room.near && __interiors.room.near.id, dlg: ctx.dialogOpen, log: ctx.rob.debug.RB.log.slice(-5) })`));
  });
  await W.group();
  await W.arrested(A => A.town !== "midwood" ? "not in Midwood" : !A.foot ? "not on foot" : [A.prec, A.court].some(p => p && Math.hypot(p.x - A.x, p.z - A.z) < 9) ? "" : "not at the precinct's / the court's door");
  await g(`(L3.state !== "footRun" && ctx.onegame.home({ via: "test" }), true)`);
  await W.reload(B => B.town !== "midwood" ? "not in Midwood" : B.home > 30 ? `${B.home} m from home` : "");
}
