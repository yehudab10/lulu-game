// 🚪 ci/doors, round 2 — the OTHER ways out of a room, in Jerusalem (runner: scripts/lib/doorexits.js): the King Dovid
// (closing time, Shabbos, a group, her room upstairs → the lift → the lobby → the street, a reload). Broke at the hostel →
// out to the couch by the sherut is ilhotel's test. Arrested abroad = the police station on Yaffo (features/iltrouble; the cabin home is its last resort).
const S = require("../lib/doorsweep.js"), X = require("../lib/doorexits.js");
const { startRelay } = require("../lib/party3d.js");
const PORT = 33000 + (process.pid % 20000);
module.exports = {
  name: "doorexits-jerusalem",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=${S.ENABLE}&randomCalls=0&abroad=il&town=jerusalem&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`,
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
  if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "on foot in Jerusalem", 150000)) return;
  await g(S.CALM); await S.onFoot(t);
  const IL = o => `(ctx.il.IL.force = ${o ? JSON.stringify(o) : "null"}, true)`;
  await g(IL({ day: 2, hour: 11 }));
  const W = X.make(t, { town: "jerusalem", name: "the King Dovid", rx: /GO INTO/i, room: "ilLobby",
    door: `(() => { const P = ctx.ilhotel.debug.W.places.find(p => p.kind === "hotel").world; return { x: P.x, z: P.z, nx: P.nx, nz: P.nz }; })()`,
    close: IL({ day: 2, hour: 2 }), open: IL({ day: 2, hour: 11 }), shabbos: IL({ day: 5, hour: 20 }), weekday: IL({ day: 2, hour: 11 }) });
  await W.date(X.WEEKDAY);
  await W.closing();
  await W.shabbos();
  await W.thrown("up to her room by the lift, then all the way out", async () => {
    // (two rooms deep: the lobby hands her to the lift's card, her room hands her back to the lobby)
    await g(`(() => { const D = ctx.ilhotel.debug, P = D.W.places.find(p => p.kind === "hotel"); D.ST.goUp(__interiors.room, P); return true; })()`);
    await S.waitFor(t, `${X.READY} && __interiors.room.def.id === "ilRoom"`, 1500); await t.frames(30);
    t.check("jerusalem: up in the hotel room", await g(`__interiors.room && __interiors.room.def.id === "ilRoom"`));
    await g(`(__interiors.room.leave(), true)`);
    await S.waitFor(t, `${X.READY} && __interiors.room.def.id === "ilLobby"`, 1500); await t.frames(30);
    await g(`(__interiors.room.leave(), true)`);
  }, { self: false });
  await W.group();
  await W.arrested(A => /^ilstation$/.test(A.room || "") ? "" : "not at the station on Yaffo (abroad's one rule: features/iltrouble)");
  // (a new page: the debug query starts her abroad again, as a save abroad does)
  if (await g(`L3.state !== "footRun"`)) {
    await t.page.reload();
    if (!await t.until(`__lulu3d.state === "title"`, "a new page", 90000)) return;
    await g(`(ctx.abroad.debug.setRegion("il"), L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem again", 150000)) return;
    await g(S.CALM); await S.onFoot(t); await g(IL({ day: 2, hour: 11 }));
  }
  await W.reload(B => B.town === "jerusalem" ? "" : "not in Jerusalem");
}
