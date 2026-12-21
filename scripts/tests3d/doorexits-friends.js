// 🚪 ci/doors, round 2 — rooms + a friend's group, Midwood ↔ Manhattan (runner: scripts/lib/doorfriends.js; two pages, the
// local relay): A is inside the Exchange and hosts → B joins from inside Midwood's pizza shop → B lands on foot at the
// Exchange's door in Manhattan; B goes in too, leaves the group inside, walks out → at that door; A (the group gone round
// her) walks out → at that door; then B, inside the Exchange, joins A who's in Midwood → on foot beside A in Midwood.
const F = require("../lib/doorfriends.js"), S = F.S;
const PORT = 34000 + (process.pid % 20000);
const Q = `&enable=${S.ENABLE}&randomCalls=0&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = {
  name: "doorexits-friends",
  viewport: { width: 640, height: 360 },
  hasTouch: true,
  query: Q,
  save2d: Object.assign({}, F.SAVE, { selectedSkin: "pink", mpName: "Kugel Kid" }),
  save3d: F.S3,
  run: t => F.run(t, PORT, Q, async (A, B) => {
    const home = async P => { await P.game(`(ctx.onegame.home({ via: "test" }), true)`); const ok = await P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk" && ctx.town.id === "midwood"`, `${P.label}: home`, 90000); await P.game(S.CALM); return ok; };
    const gelt = async P => {
      await P.game(`(ctx.foot.active && ctx.foot.end("test"), L3.state !== "playing" && L3.setState("playing"), window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
      if (!await P.until(`window.__mhIn === true`, `${P.label}: in Manhattan`, 150000)) return false;
      await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      return P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${P.label}: on foot on Gelt Street`, 40000);
    };
    const EX = { name: "the Exchange", door: `(() => { const d = ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "exchange"), p = ctx.manhattan.toWorld(d.x, d.z); return { x: p.x, z: p.z, nx: d.fx, nz: d.fz }; })()`,
      enter: `ctx.wallst.debug.out.enterDoor(ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "exchange"))` };
    const PZ = { name: "the pizza shop", door: `(() => { const p = ctx.town.spot("pizza"); return { x: p.x, z: p.z, nx: p.nx, nz: p.nz }; })()`, enter: `ctx.shops.enterShop("pizza")` };
    const at = async (P, d, town, near, what) => { await P.frames(60); const w = await P.game(F.PL), m = F.dist(w, d); t.check(`${what}: on foot in ${town}, ${m.toFixed(1)} m from the door`, w.foot && w.st === "footRun" && w.town === town && m < near && !w.bad, JSON.stringify(w)); return w; };
    if (!await home(A) || !await home(B)) return;
    if (!await gelt(A)) return;
    const d = await F.inside(t, A, EX); if (!d) return;
    const h = await F.host(t, A); if (!h) return;
    // ── B, inside a Midwood shop, joins A who's inside a Manhattan room ──
    if (!await F.inside(t, B, PZ)) return;
    if (!await F.join(B, h)) return;
    await B.until(`ctx.town.active && ctx.town.id === "manhattan" && ctx.state === "footRun"`, "B: in Manhattan", 60000);
    await at(B, d, "manhattan", 14, "B joined from inside a Midwood shop → A's door");
    // ── B goes in too and leaves the group inside; both walk out alone ──
    await B.game(S.CALM);
    if (await F.inside(t, B, EX)) {
      await B.game(`(ctx.group.leave(), true)`); await B.frames(60); await A.frames(60);
      t.check("B leaves the group inside the Exchange: still in the room", await B.game(`!ctx.group.active && ${F.READY}`));
      t.check("…A too, still in hers", await A.game(F.READY));
      await B.game(`(__interiors.room.leave(), true)`); await B.until(`ctx.state === "footRun"`, "B: out", 30000);
      await at(B, d, "manhattan", 3.5, "B left the group inside, then walked out");
      await A.game(`(__interiors.room.leave(), true)`); await A.until(`ctx.state === "footRun"`, "A: out", 30000);
      await at(A, d, "manhattan", 3.5, "A walked out after her friend was gone");
    }
    // ── the other way: A home in Midwood, B inside the Exchange joins her ──
    await A.game(`(ctx.party.active && ctx.group.leave(), true)`); await A.frames(20);
    if (!await home(A)) return;
    const h2 = await F.host(t, A); if (!h2) return;
    if (!await F.inside(t, B, EX)) return;
    if (!await F.join(B, h2)) return;
    await B.until(`ctx.town.active && ctx.town.id === "midwood" && ctx.state === "footRun"`, "B: in Midwood", 60000);
    await at(B, await A.game(F.PL), "midwood", 14, "B, inside a Manhattan room, joined A on her street");
  }),
};
