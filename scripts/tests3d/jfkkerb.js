// 🌍 THE JFK KERB ON THE WORLD CLOCK (ci/jfkkerb; golden rule 11, the coordinator 2026-11-29: "make the taxi rank's
// departures and the shuttle stops a pure function of the world clock … then a taken taxi / shuttle is gone for everyone
// via one small event; offline it behaves exactly as today").
//   ON THE CLOCK   shared: every kerb vehicle sits where the schedule puts it (drift ≈ 0), taxis leave the rank, shuttles stop
//   HER YIELDS     standing in a taxi's way holds it back on THIS screen (a lag) — she steps aside → it catches back up
//   TAKEN          hailing a shuttle leaves ONE room note (jfk:<exit> › s<i>); another player's note takes that vehicle off this kerb
//   OFFLINE        not shared → life.js's own loop, as before
//   LATE + BACK    A takes a lot car + a taxi BEFORE B arrives; B (the late joiner) finds them gone (the room notes in its
//                  hello); when the notes end both come back VISIBLY — a car drives into the lot space, the taxi pulls round
//   TWO STRANGERS  two pages online (the LOCAL relay, never production): the same taxis + shuttles at the same world time;
//                  A's event takes B's taxi off B's kerb
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 17) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,airport,foot,streets,law&mpurl=${encodeURIComponent(url)}`;
const AD = `ctx.airport.debug`;

module.exports = {
  name: "jfkkerb",
  viewport: { width: 640, height: 360 },
  query: Q(URL),
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("jfkkerb threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.invT = 999, true)`;
const SPOT = 9000;
/** Plan + build the airport at the same fixed spot, her car parked in the lot (the kerb's loop runs within 900 m). */
const SETUP = `(() => { const E = ${AD}.placeAt(${SPOT}); ${AD}.buildNow(); const p = ${AD}.world(-60, 140), c = ctx.car, n = ctx.world.road.nearest(p.x, p.z, E + 330, {});
  c.place(p.x, p.z, c.h); c.s = n.s; c.d = n.d; c.vx = c.vz = c.vF = 0; return E; })()`;

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "A: a run starts", 60000)) return;
  if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
  if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
  await g(HOLD);
  const E = await g(SETUP);
  if (!await A.until(`__lulu3d.ctx.airport.ready && !!__lulu3d.ctx.airport.debug.S.veh`, "A: the airport + its kerb are built", 60000)) return;

  // ── ON THE CLOCK (forced on this page's GAME time: deterministic) ──
  await g(`${AD}.kerbShared(true)`);
  await t.frames(20);
  const d0 = await g(`${AD}.kerbDrift()`);
  t.check("shared: every kerb vehicle is where the world clock puts it (≤ 0.3 m)", await g(`${AD}.kerbIsShared()`) && d0.length === 7 && d0.every(d => d <= 0.3), JSON.stringify(d0));
  const st0 = await g(`${AD}.kerbStats()`);
  await t.frames(30 * 45);
  const st1 = await g(`${AD}.kerbStats()`), d1 = await g(`${AD}.kerbDrift()`);
  t.check("…45 s on: a taxi left the rank and a shuttle made its stop (the schedule runs)", st1.taxisOut > st0.taxisOut && st1.stops > st0.stops + (st1.taxisOut - st0.taxisOut) - 1, JSON.stringify({ st0, st1 }));
  t.check("…and they're still on the clock (≤ 0.3 m)", d1.every(d => d <= 0.3), JSON.stringify(d1));
  const pure = await g(`JSON.stringify(${AD}.kerbAt(1.7e12)) === JSON.stringify(${AD}.kerbAt(1.7e12))`);
  t.check("the shared poses are a pure function of the time", pure);

  // ── HER YIELDS: on foot in a lapping taxi's path → it waits (a lag on THIS screen) → she steps aside → it catches up ──
  await g(`(ctx.foot.start("droveOff", { noIntro: true }), true)`);
  if (!await A.until(`__lulu3d.state === "footRun"`, "A: on foot", 8000)) return;
  // the next taxi to come round the aisle (lapping) — her 14 m ahead of it on the loop
  let blocked = null;
  for (let k = 0; k < 40 && !blocked; k++) {
    blocked = await g(`(() => { const V = ${AD}.S.veh, G = ${AD}.G(), P = G.vloop.pts, Lv = G.vloop.len;
      const c = V.cars.find(c => c.kind === "taxi" && c.lapping && c.speed > 5 && !c.lifted && !c.gone && !c.hit);
      if (!c) return null;
      const want = (((c.v + 16) % Lv) + Lv) % Lv; let best = P[0]; for (const p of P) if (Math.abs(p.v - want) < Math.abs(best.v - want)) best = p;
      const F = ctx.foot.debug.F; F.pos.set(best.x, 0.05, best.z); F.phase = "walk"; return c.i; })()`);
    if (blocked == null) await t.frames(30);
  }
  t.check("a taxi is lapping (found one to stand in front of)", blocked != null);
  if (blocked != null) {
    const holdPos = await g(`(() => { const p = ctx.foot.debug.F.pos; return { x: p.x, z: p.z }; })()`);
    for (let k = 0; k < 6; k++) { await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${holdPos.x}, 0.05, ${holdPos.z}); return true; })()`); await t.frames(30); }
    const lag = await g(`${AD}.S.veh.cars.find(c => c.kind === "taxi" && c.i === ${blocked}).lag`);
    t.check("she's in its way: it waits for her on THIS screen (a lag behind the clock)", lag > 4, String(lag));
    await g(`(() => { const p = ${AD}.world(-60, 140), F = ctx.foot.debug.F; F.pos.set(p.x, 0.05, p.z); return true; })()`);
    let back = false;
    for (let k = 0; k < 40 && !back; k++) { await t.frames(30); back = await g(`${AD}.S.veh.cars.find(c => c.kind === "taxi" && c.i === ${blocked}).lag < 0.3`); }
    t.check("…she steps aside: it catches back up onto the clock", back, String(await g(`${AD}.S.veh.cars.find(c => c.kind === "taxi" && c.i === ${blocked}).lag`)));
  }

  // ── TAKEN: hailing a shuttle sends ONE event; another player's event takes a vehicle off this kerb ──
  await g(`(ctx.foot.force.hail = true, true)`);
  let hailed = false;
  for (let k = 0; k < 30 && !hailed; k++) {
    const ok = await g(`(() => { const V = ${AD}.S.veh; const v = V.cars.find(c => c.kind === "shuttle" && c.speed > 3 && !c.gone && !c.lifted); if (!v) return false;
      const F = ctx.foot.debug.F; F.pos.set(v.x + Math.sin(v.h) * 12 + Math.cos(v.h) * 3.2, 0.05, v.z + Math.cos(v.h) * 12 - Math.sin(v.h) * 3.2); F.phase = "walk"; return true; })()`);
    if (!ok) { await t.frames(30); continue; }
    await t.frames(4);
    const fired = await g(`(() => { const s = ${AD}.borrow.hailSpot; if (!s.pos()) return false; s.act(); return true; })()`);
    if (fired) hailed = await A.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "A: the shuttle pulled up and she hopped in", 20000);
    else await t.frames(10);
  }
  const sh = await g(`(() => { const R = ctx.roomMemory.debug.REC; return [...R.values()].filter(r => r.room === "jfk:${E}").map(r => r.key); })()`);
  t.check("taking a shuttle (hailed) leaves ONE room note: jfk:<exit> › s<i>", hailed && sh.length === 1 && /^s\d$/.test(sh[0]) && await g(`${AD}.borrow.stats.notes === 1`), JSON.stringify(sh));
  await g(`(L3.emit("mp:note", { k: ctx.mp.memKey("rm", "jfk:${E}" + "_" + "t2"), d: { rm: ["jfk:${E}", "t2"], v: { g: 1 }, a: Date.now(), b: Date.now() + 600000 }, mine: false }), true)`);
  t.check("another player took taxi #2 (their room note) → it's gone from this kerb", await g(`${AD}.vehicles().some(c => c.kind === "taxi" && c.i === 2 && c.gone)`));
  await g(`(L3.emit("mp:note", { k: ctx.mp.memKey("rm", "jfk:${E + 5}" + "_" + "t3"), d: { rm: ["jfk:${E + 5}", "t3"], v: { g: 1 }, a: Date.now(), b: Date.now() + 600000 }, mine: false }), true)`);
  t.check("…a note for another airport spot is ignored", !await g(`${AD}.vehicles().some(c => c.kind === "taxi" && c.i === 3 && c.gone)`));

  // ── OFFLINE: not shared → life.js's own loop (and it still runs) ──
  await g(`${AD}.kerbShared(false)`);
  const before = await g(`${AD}.vehicles().map(c => c.x + c.z)`);
  await t.frames(60);
  const after = await g(`${AD}.vehicles().map(c => c.x + c.z)`);
  t.check("offline: the kerb runs its own loop as before (not shared, vehicles still move)", !await g(`${AD}.kerbIsShared()`) && after.some((v, i) => Math.abs(v - before[i]) > 0.5), JSON.stringify({ moved: after.filter((v, i) => Math.abs(v - before[i]) > 0.5).length }));
  await g(`${AD}.kerbShared(null)`);                 // (back to the real rule for the two strangers)

  // ── TWO STRANGERS online: the same kerb at the same world time; A's event reaches B ──
  if (!await A.until(`ctx.mp._debug.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online, the world clock measured", 90000)) return;
  // A (online now) takes a lot car + taxi #4 BEFORE B arrives: two room notes. Clear the earlier test notes first.
  await g(`(() => { for (const r of ctx.roomMemory.debug.REC.values()) if (r.room === "jfk:${E}") r.until = 1; return true; })()`);
  await A.frames(60);
  const LOT = await g(`(() => { const me = ctx.car.pos, cs = ${AD}.lotCars().filter(c => !c.gone); cs.sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)); return cs[0].i; })()`);
  await g(`(ctx.roomMemory.remember("jfk:${E}", "l${LOT}", { g: 1 }, { mins: 10 }), ctx.roomMemory.remember("jfk:${E}", "t4", { g: 1 }, { mins: 10 }), true)`);
  await A.frames(10);
  t.check("A: its own notes take them off its JFK (lot car + taxi #4)", await g(`${AD}.lotCars()[${LOT}].gone && ${AD}.vehicles().some(c => c.kind === "taxi" && c.i === 4 && c.gone)`));
  const B = await guestPage(t, "B", { totalCoins: 0, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "B: a run starts", 60000);
  if (await B.game(`ctx.foot.active`)) { await B.game(`(ctx.foot.end("test"), true)`); await B.frames(3); }
  if (await B.game(`L3.state`) !== "playing") { await B.game(`(L3.setState("playing"), true)`); await B.frames(3); }
  await B.game(HOLD);
  if (!await B.until(`ctx.mp._debug.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "B: online", 90000)) return;
  const EB = await B.game(SETUP);
  t.check("both screens plan JFK at the same metre", EB === E, JSON.stringify({ E, EB }));
  await B.until(`!!__lulu3d.ctx.airport.debug.S.veh`, "B: the kerb is built", 60000);
  // A back in its car at the lot (on foot it's still fine; the kerb runs within 900 m)
  await A.frames(30); await B.frames(30);
  t.check("both: the kerb follows the world clock (the real rule: online, no party)", await g(`${AD}.kerbIsShared()`) && await B.game(`${AD}.kerbIsShared()`));
  const T0 = await g(`Math.round(ctx.worldClock.now())`);
  const ka = await g(`${AD}.kerbAt(${T0})`), kb = await B.game(`${AD}.kerbAt(${T0})`);
  t.check(`the same taxis + shuttles at the same spots at the same world time (${ka.length})`, ka.length === 7 && JSON.stringify(ka) === JSON.stringify(kb), JSON.stringify({ a: ka.slice(0, 3), b: kb.slice(0, 3) }));
  const db = await B.game(`${AD}.kerbDrift()`);
  t.check("B: each live kerb vehicle sits where the world clock puts it (≤ 1.5 m, as of its last frame)", db.length > 0 && db.every(d => d < 1.5), JSON.stringify(db));
  // B came LATER: the room's notes (in its hello) → the same lot car + taxi #4 gone on B
  const lateLot = await B.until(`__lulu3d.ctx.airport.debug.lotCars()[${LOT}].gone`, "B (late): A's lot car is gone from B's lot too", 30000);
  const lateTaxi = await B.until(`__lulu3d.ctx.airport.debug.vehicles().some(c => c.kind === "taxi" && c.i === 4 && c.gone)`, "B (late): A's taxi #4 is gone from B's kerb too", 30000);
  if (lateLot && lateTaxi) t.check("B arrived after A took them: the room remembered (lot car + taxi #4 gone on B)", true);
  // the notes end → BACK TO NORMAL, visibly, on both screens (a car drives into the lot space; the taxi pulls round)
  for (const X of [A, B]) await X.game(`(() => { for (const r of ctx.roomMemory.debug.REC.values()) if (r.room === "jfk:${E}") r.until = 1; return true; })()`);
  const arr = await A.until(`__lulu3d.ctx.airport.debug.borrow.arriving.length > 0`, "A: a car in that paint drives into the lot space (not a pop)", 30000);
  if (arr) t.check("A: the lot car comes back driving into its space (not a pop)", true);
  await B.until(`!__lulu3d.ctx.airport.debug.lotCars()[${LOT}].gone && !__lulu3d.ctx.airport.debug.vehicles().find(c => c.kind === "taxi" && c.i === 4).gone`, "B: both back when the notes end", 30000);
  const lagB = await B.game(`${AD}.S.veh.cars.find(c => c.kind === "taxi" && c.i === 4).lag`);
  t.check("B: the replacement taxi pulls round from behind its place (a lag, catching up — not a pop at the rank)", lagB > 1, String(lagB));
  await A.until(`__lulu3d.ctx.airport.debug.borrow.arriving.length === 0 && !__lulu3d.ctx.airport.debug.lotCars()[${LOT}].gone`, "A: the lot car parked (part of the lot again)", 30000);
  t.check("A: the lot car's colliders are back on", await g(`${AD}.G().cars[${LOT}].cols.every(c => !c.off || c.notLow)`));
  await B.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "3d-jfkkerb-B.png") }).catch(() => {});
}
