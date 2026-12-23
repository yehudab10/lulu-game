// 🚪 ci/doors, round 2 — rooms + a friend's group in Jerusalem (runner: scripts/lib/doorfriends.js; two pages, the local
// relay): A is inside the King Dovid and hosts → B, on Yaffo St, joins → on foot at the hotel's door; B goes in, leaves the
// group inside, walks out → at that door; then B, inside, joins A who's out on the street → on foot beside her. Never America's highway.
const F = require("../lib/doorfriends.js"), S = F.S;
const PORT = 34000 + (process.pid % 20000);
const Q = `&enable=${S.ENABLE}&randomCalls=0&abroad=il&town=jerusalem&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = {
  name: "doorexits-friendsil",
  viewport: { width: 640, height: 360 },
  hasTouch: true,
  query: Q,
  save2d: Object.assign({}, F.SAVE, { selectedSkin: "pink", mpName: "Kugel Kid" }),
  save3d: F.S3,
  run: t => F.run(t, PORT, Q, async (A, B) => {
    const start = async P => { await P.game(`L3.startRun({ mode: "cruise", quick: true })`); const ok = await P.until(`ctx.town.active && ctx.town.id === "jerusalem" && ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${P.label}: on foot in Jerusalem`, 150000); await P.game(S.CALM); await P.game(`(ctx.il.IL.force = { day: 2, hour: 11 }, true)`); return ok; };
    const KD = { name: "the King Dovid", door: `(() => { const P = ctx.ilhotel.debug.W.places.find(p => p.kind === "hotel").world; return { x: P.x, z: P.z, nx: P.nx, nz: P.nz }; })()`, enter: `ctx.ilhotel.debug.enter(ctx.ilhotel.debug.W.places.find(p => p.kind === "hotel"))` };
    const at = async (P, d, near, what) => { await P.frames(60); const w = await P.game(F.PL), m = F.dist(w, d); t.check(`${what}: on foot in Jerusalem, ${m.toFixed(1)} m away`, w.foot && w.st === "footRun" && w.town === "jerusalem" && m < near && !w.bad, JSON.stringify(w)); };
    if (!await start(A) || !await start(B)) return;
    const d = await F.inside(t, A, KD); if (!d) return;
    // (the King Dovid's door is deep under its portico: it sets her down in front of the steps, 6.6 m from the wall — features/ilhotel/index.js › out, 2026-12-23)
    const step = await A.game(`(() => { const o = ctx.ilhotel.debug.W.places.find(p => p.kind === "hotel").out; return { x: o.x, z: o.z }; })()`);
    t.check("the foot of the steps is the hotel's own front", F.dist(step, d) < 9, JSON.stringify({ step, d }));
    const h = await F.host(t, A); if (!h) return;
    if (!await F.join(B, h)) return;
    await at(B, d, 14, "B joined A who's inside the hotel → its door");
    if (await F.inside(t, B, KD)) {
      await B.game(`(ctx.group.leave(), true)`); await B.frames(60);
      t.check("B leaves the group inside the lobby: still in the room", await B.game(`!ctx.group.active && ${F.READY}`));
      await B.game(`(__interiors.room.leave(), true)`); await B.until(`ctx.state === "footRun"`, "B: out", 30000);
      await at(B, step, 3.5, "B left the group inside, then walked out: at the foot of its steps");
    }
    await A.game(`(__interiors.room.leave(), true)`); await A.until(`ctx.state === "footRun"`, "A: out", 30000);
    await at(A, step, 3.5, "A walked out after her friend was gone: at the foot of its steps");
    await A.game(`(() => { ctx.party.active && ctx.group.leave(); const F = ctx.foot.debug.F, p = ctx.town.spot && ctx.town.spot("yaffo"); return true; })()`); await A.frames(20);
    const h2 = await F.host(t, A); if (!h2) return;
    if (!await F.inside(t, B, KD)) return;
    if (!await F.join(B, h2)) return;
    await at(B, await A.game(F.PL), 14, "B, inside the hotel, joined A on the street");
  }),
};
