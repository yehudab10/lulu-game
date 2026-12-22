// 🪧 CITY HALL BETWEEN FRIENDS (ci/protest-sync; features/cityhall sync.js / protest.js / show.js): two friends in a group
// (Free Roam) in Lakewood, on foot, on the LOCAL relay (never production):
//   TOPIC     each copy would picket something else → both show ONE topic (the lowest id's); a friend's honking wins
//   PLACE     the picket line is at the same spot of its loop on both screens (the group's clock), the same signs + size
//   HOURS     when it's on / when it breaks up: the same answer on both screens (the shared sky's hour); Midwood's wrong-address
//             crowd thins out on the same beats
//   CHEER     a friend honks at it → my crowd cheers too
//   BODIES    she walks into the line → she's pushed out of the marchers (a bump, a line), never inside one;
//             her car in it → slowed to a crawl + nudged out (nobody hurt)
//   INSPECTOR her inspector at her home → the friend sees him there; he goes → gone on the friend's screen
//   CREW      her paving crew in front of city hall → the friend sees the crew; it's packed up → gone
//   STRANGERS the shown kinds are registered for the public room (ch_pinchas / ch_pnina / ch_crew)
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 33000 + ((process.pid + 41) % 20000);
const Q0 = `&enable=party,multiplayer,foot,town,atmos,openworld,homes,interiors,together,cityhall,law,crime,world&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const CH = `ctx.cityhall`, PR = `ctx.cityhall.protest.PR`;

module.exports = {
  name: "protestsync",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 844, height: 390 },
  query: Q0,
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("protestsync threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

const both = (A, B, fn) => Promise.all([fn(A), fn(B)]);
async function body(t, guests) {
  const g = t.game, A = hostPage(t);
  A.label = "A";
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await A.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "A: Free Roam", 120000)) return;
  const code = await g(`ctx.party.code`), uidA = await g(`ctx.party.uid`);
  const B = await guestPage(t, "B", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true }, `${Q0}&party=${code}&with=${uidA}`, { width: 640, height: 360 });
  guests.push(B);
  if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "B joins Free Roam", 240000)) return;
  if (!await B.until(`!ctx.party.joining`, "B: the join teleport is done", 60000)) return;
  const uidB = await B.game(`ctx.party.uid`);
  for (const P of [A, B]) {
    await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ${CH}.debug.RB.next = 1e9, ${CH}.debug.force.protest = false, true)`);
    await P.game(`(ctx.town.load("lakewood"), true)`);
    if (!await P.until(`ctx.town.loaded("lakewood")`, `${P.label}: Lakewood loads`, 180000)) return;
    await P.game(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
    if (!await P.until(`ctx.town.active && ctx.town.id === "lakewood"`, `${P.label}: in Lakewood`, 60000)) return;
    await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    if (!await P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${P.label}: on foot`, 30000)) return;
    await P.game(`(() => { const sp = ctx.town.spot("cityhall"), F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 6 + sp.ux * 12, 0.05, sp.z + sp.nz * 6 + sp.uz * 12); F.vel.set(0, 0, 0); return true; })()`);
  }
  t.check("both: City Hall's street runs on the group's clock (mode party)", await A.game(`${CH}.sync.mode()`) === "party" && await B.game(`${CH}.sync.mode()`) === "party");

  // ── TOPIC: A's own would be the eruv wire, B's the pizza sauce → one topic on both (the lowest id's) ──
  await A.game(`(${CH}.debug.force.topic = "eruv", ${CH}.debug.force.protest = true, true)`);
  await B.game(`(${CH}.debug.force.topic = "sauce", ${CH}.debug.force.protest = true, true)`);
  const want = String(uidA) < String(uidB) ? "eruv" : "sauce";
  const topicOn = (P, id) => P.until(`!!(${PR}.on && ${PR}.on.ready && ${PR}.on.topic.id === ${JSON.stringify(id)})`, `${P.label}: the ${id} protest`, 30000);
  const ta = await topicOn(A, want), tb = await topicOn(B, want);
  t.check(`TOPIC: both screens picket the same thing (${want}: the lowest player id's)`, ta && tb,
    JSON.stringify({ a: await A.game(`${PR}.on && ${PR}.on.topic.id`), b: await B.game(`${PR}.on && ${PR}.on.topic.id`) }));
  // ── PLACE: the same place on the loop, the same signs + size ──
  // (both walk over to it — the sauce protest stands at the pizza shop, and a crowd is drawn only within 140 m of her)
  const goTo = P => P.game(`(() => { const W = ${PR}.on, F = ctx.foot.debug.F; F.pos.set(W.x + W.nx * 5, 0.05, W.z + W.nz * 5); F.vel.set(0, 0, 0); return true; })()`);
  await both(A, B, goTo);
  // (both crowds built + drawn) — and no flicker: the crowd isn't rebuilt over the next few seconds on either screen
  await both(A, B, P => P.until(`!!(${PR}.on && ${PR}.on.ready && ${PR}.on.marchers.every(m => m.x != null))`, `${P.label}: the crowd's drawn`, 20000));
  const starts = P => P.game(`${PR}.log.filter(l => l.ev === "start").length`);
  const s0 = [await starts(A), await starts(B)];
  await both(A, B, P => P.frames(240));
  const s1 = [await starts(A), await starts(B)];
  t.check(`TOPIC: the crowd stays put on both screens (no rebuild over ~4 s: ${JSON.stringify([s0, s1])})`, s0[0] === s1[0] && s0[1] === s1[1]);
  const snap = P => P.game(`(() => { const W = ${PR}.on; return { t: W.t, sh: W.shared, x: W.x, z: W.z, n: W.marchers.length, signs: W.topic.signs, m: W.marchers.slice(0, 3).map(m => [m.x, m.z, m.look, m.sign]) }; })()`);
  await both(A, B, P => P.frames(20));
  const sa = await snap(A), sb = await snap(B);
  const gap = sa.m.map((m, i) => Math.hypot(m[0] - sb.m[i][0], m[1] - sb.m[i][1]));
  // (read one after the other: B's crowd has walked on by the clock time between the reads — 0.9 m/s)
  const allow = 0.9 * Math.abs(sa.t - sb.t) + 0.6;
  t.check(`PLACE: the same picket line on both screens (shared clock "${sa.sh}"; marchers ≤ ${allow.toFixed(1)} m apart: ${gap.map(d => d.toFixed(2)).join(", ")})`,
    sa.sh === "party" && sb.sh === "party" && Math.abs(sa.x - sb.x) < 0.01 && Math.abs(sa.z - sb.z) < 0.01 && gap.every(d => d <= allow), JSON.stringify({ ta: sa.t, tb: sb.t, ma: sa.m, mb: sb.m }));
  t.check(`PLACE: the same size (${sa.n}) and the same signs, the same marcher holds the same sign`, sa.n === sb.n && JSON.stringify(sa.signs) === JSON.stringify(sb.signs) && JSON.stringify(sa.m.map(m => m.slice(2))) === JSON.stringify(sb.m.map(m => m.slice(2))));
  // ── a friend's honking wins ──
  await B.game(`(${CH}.debug.force.topic = "honk", true)`);
  t.check("TOPIC: B got the honking surcharge → the protest is about B's honking on BOTH screens", await topicOn(B, "honk") && await topicOn(A, "honk"));
  await B.game(`(${CH}.debug.force.topic = "sauce", true)`);
  await topicOn(A, want); await topicOn(B, want);
  await both(A, B, goTo);
  // ── HOURS: when it's on / breaks up — the same answer on both screens ──
  await both(A, B, P => P.game(`(${CH}.debug.force.protest = null, true)`));
  const hrs = [];
  for (let i = 0; i < 3; i++) { const [ha, hb] = await Promise.all([A.game(`[${CH}.protest.hours(), Math.floor(ctx.daytime.hourNow ? (ctx.daytime.hourNow() ?? -1) : -1)]`), B.game(`[${CH}.protest.hours(), Math.floor(ctx.daytime.hourNow ? (ctx.daytime.hourNow() ?? -1) : -1)]`)]); hrs.push([ha, hb]); await A.frames(30); }
  t.check(`HOURS: protest time is the same on both screens (the shared sky: ${JSON.stringify(hrs)})`, hrs.every(([a, b]) => a[0] === b[0] && Math.abs(a[1] - b[1]) <= 1));
  await both(A, B, P => P.game(`(${CH}.debug.force.protest = true, true)`));
  await topicOn(A, want); await topicOn(B, want);
  // (Midwood's "wrong address" crowd: on a shared clock the same number has given up on both screens)
  const WAG = `import("./js/features/cityhall/wrongaddress.js").then(m => [0, 1, 2].map(k => (m.sharedGone({ people: new Array(9).fill(0) }))))`;
  const [ga, gb] = await Promise.all([A.L(WAG).catch(e => String(e)), B.L(WAG).catch(e => String(e))]);
  t.check(`WRONG ADDRESS: the same number have given up on both screens (${JSON.stringify([ga, gb])})`, Array.isArray(ga) && Array.isArray(gb) && Math.abs(ga[0] - gb[0]) <= 1);

  // ── CHEER: A honks at it → B's crowd cheers ──
  await both(A, B, P => P.game(`(() => { const W = ${PR}.on, F = ctx.foot.debug.F; F.pos.set(W.x + W.nx * 5, 0.05, W.z + W.nz * 5); F.vel.set(0, 0, 0); return true; })()`));
  await B.frames(20);
  const before = await B.game(`${PR}.log.filter(l => l.ev === "friendCheer").length`);
  await A.L(`import("./js/core/ctx.js").then(m => (m.emit("honk"), true))`);
  t.check("CHEER: A honked at the protest → B's crowd cheers too", await B.until(`${PR}.log.filter(l => l.ev === "friendCheer").length > ${before} && ${PR}.on.cheerT > 0`, "B: the cheer", 20000));

  // ── BODIES: on foot she bumps off the marchers ──
  await A.game(`(() => { const W = ${PR}.on, m = W.marchers[0], F = ctx.foot.debug.F; F.pos.set(m.x, 0.05, m.z); F.vel.set(0, 0, 0); return true; })()`);
  await A.frames(3);
  // (the line is tight: pushed off one marcher she can lean on the next — touching is 0.66 m, inside is under her radius)
  const inside = await A.game(`(() => { const W = ${PR}.on, p = ctx.foot.debug.F.pos; return Math.min(...W.marchers.filter(m => m.x != null).map(m => Math.hypot(p.x - m.x, p.z - m.z))); })()`);
  t.check(`BODIES: she can't stand inside a marcher (nearest ${inside.toFixed(2)} m) and it counts as a bump`, inside > 0.32 && await A.game(`${PR}.bumps > 0`));
  // (walking straight through the line: she comes out the other side never inside anyone)
  const walk = await A.game(`(() => { const W = ${PR}.on; return { x0: W.x - W.nx * 3, z0: W.z - W.nz * 3, x1: W.x + W.nx * 3, z1: W.z + W.nz * 3 }; })()`);
  await A.game(`(() => { const F = ctx.foot.debug.F; F.pos.set(${walk.x0}, 0.05, ${walk.z0}); F.vel.set(0, 0, 0); return true; })()`);
  let minD = 9;
  for (let i = 0; i < 20; i++) {
    await A.game(`(() => { const F = ctx.foot.debug.F; F.pos.x += (${walk.x1} - ${walk.x0}) / 20; F.pos.z += (${walk.z1} - ${walk.z0}) / 20; return true; })()`);
    await A.frames(1);
    minD = Math.min(minD, await A.game(`(() => { const W = ${PR}.on, p = ctx.foot.debug.F.pos; return Math.min(...W.marchers.filter(m => m.x != null).map(m => Math.hypot(p.x - m.x, p.z - m.z))); })()`));
  }
  // (the marchers walk on between her frames, so one can step up to her for a frame before she's pushed off again — 0.66 m
  //  apart is touching; "inside" is closer than her own body's radius)
  t.check(`BODIES: pushed through the picket line, never inside a marcher (closest ${minD.toFixed(2)} m)`, minD > 0.25);
  // her car in the line: a crawl + nudged out
  const car = await A.game(`(() => { const W = ${PR}.on, m = W.marchers[2], c = { pos: { x: m.x + 0.3, z: m.z }, h: 0, speed: 12, vx: 0, vz: 12, applyImpulse() {} }; const hit = ${CH}.protest.carBump(W, c); return { hit, speed: c.speed, d: Math.hypot(c.pos.x - m.x, c.pos.z - m.z) }; })()`);
  t.check(`BODIES: her car in the line is slowed to a crawl and nudged out (${JSON.stringify(car)})`, car.hit && car.speed <= 2.5 && car.d > 0.6);
  t.check("BODIES: nobody is hurt (the marchers all still march)", await A.game(`${PR}.on.marchers.length === ${sa.n}`));

  // ── INSPECTOR: at A's home → B sees him ──
  await A.game(`(() => { const W = ${PR}.on; ${CH}.inspect.start({ id: "lakewood:0:0", address: "test", x: W.x + W.ux * 25, z: W.z + W.uz * 25 }); return true; })()`);
  await A.until(`!!(${CH}.inspect.IN.cur && ${CH}.inspect.IN.cur.p)`, "A: the inspector's there", 20000);
  const insA = await A.game(`(() => { const o = ${CH}.inspect.IN.cur.p.obj; return { x: o.position.x, z: o.position.z, who: ${CH}.inspect.IN.cur.who }; })()`);
  const seen = await B.until(`${CH}.sync.show().inspectors.length > 0`, "B: sees the inspector", 20000) && await B.game(`${CH}.sync.show().inspectors[0]`);
  t.check(`INSPECTOR: B sees A's ${insA.who} at A's home (${JSON.stringify(seen)})`, !!seen && seen.who === insA.who && Math.hypot(seen.x - insA.x, seen.z - insA.z) < 1.5);
  await A.game(`(${CH}.inspect.end(), true)`);
  t.check("INSPECTOR: …and when he goes, he's gone on B's screen too", await B.until(`${CH}.sync.show().inspectors.length === 0`, "B: he's gone", 20000));

  // ── CREW: A's paving crew → B sees it ──
  await A.game(`(${CH}.story.crewStart(), true)`);
  t.check("CREW: A's crew is out", await A.until(`!!${CH}.story.ST.crew`, "A: the crew", 10000));
  t.check("CREW: B sees A's crew in front of city hall", await B.until(`${CH}.sync.show().crews.includes("lakewood")`, "B: the crew", 20000));
  const pos = await B.game(`(() => { const C = ${CH}.sync.SHOW.crews.get("lakewood"); return C ? [C.x, C.z] : null; })()`), posA = await A.game(`[${CH}.story.ST.crew.x, ${CH}.story.ST.crew.z]`);
  t.check("CREW: …in the same place", !!pos && Math.hypot(pos[0] - posA[0], pos[1] - posA[1]) < 0.1, JSON.stringify({ pos, posA }));
  if (process.env.PROTESTSYNC_SHOTS) {
    // (B on the sidewalk a little way off, looking back at city hall: the protest + A's crew on B's screen)
    const dir = process.env.PROTESTSYNC_SHOTS;
    await both(A, B, P => P.game(`(${CH}.debug.force.topic = "eruv", true)`));
    await topicOn(A, "eruv"); await topicOn(B, "eruv");
    await B.game(`(() => { const sp = ctx.town.spot("cityhall"), F = ctx.foot.debug.F, x = sp.x + sp.nx * 1.0 + sp.ux * 17, z = sp.z + sp.nz * 1.0 + sp.uz * 17;
      const tx = sp.x + sp.ux * 2, tz = sp.z + sp.uz * 2, yaw = Math.atan2(tx - x, tz - z); F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); F.h = yaw; ctx.cam.free.reset(yaw, 0.6); return true; })()`);
    await A.game(`(() => { const W = ${PR}.on; ${CH}.inspect.start({ id: "lakewood:0:1", address: "test", x: W.x + W.ux * 3 + W.nx * 3, z: W.z + W.uz * 3 + W.nz * 3 }); return true; })()`);
    await B.until(`${CH}.sync.show().inspectors.length > 0`, "B: sees the inspector (shot)", 20000);
    await B.frames(40);
    await B.page.screenshot({ path: require("path").join(dir, "protestsync-friend.png") });
    await A.game(`(${CH}.inspect.end(), true)`);
  }
  await A.game(`(${CH}.story.crewStop(), true)`);
  t.check("CREW: packed up → gone on B's screen too", await B.until(`${CH}.sync.show().crews.length === 0`, "B: crew gone", 20000));

  // ── STRANGERS: the kinds are registered for the public room ──
  const kinds = await A.L(`import("./js/features/multiplayer/net.js").then(m => ["ch_pinchas", "ch_pnina", "ch_crew"].filter(k => m.ENC_REG.has(k)))`).catch(() => []);
  t.check(`STRANGERS: the inspector + the crew are shown to strangers near her too (${JSON.stringify(kinds)})`, Array.isArray(kinds) && kinds.length === 3);
}
