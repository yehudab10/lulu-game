// 🚗 ANOTHER PLAYER IN THE ROAD (coordinator 2026-12-04, from the crime agent: "another player's figure is not an obstacle for
// your own screen's town traffic") — two strangers online (the LOCAL relay) in Midwood. B steps into a loop minivan's lane
// 6 m ahead of it — closer than its easy stopping distance — and the van stops at her figure on BOTH screens (B's screen
// claims it, party/index.js claimStepTick; the claim reaches A through the world's events), never driving through her.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 29) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,homes,atmos,streets,law&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.invT = 9999, ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.freeze(true)), true)`;
module.exports = {
  name: "towntraffic2",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("towntraffic2 threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};
async function into(P, label, town) {
  await P.game(`(ctx.town.load("${town}"), true)`);
  if (!await P.until(`ctx.town.loaded("${town}")`, `${label}: ${town}'s models`, 120000)) return false;
  await P.game(`(() => { if (ctx.town.active) return true; return ctx.town.enter({ town: "${town}", exitS: ctx.town.exitOf("${town}"), speed: 0 }); })()`);
  return P.until(`ctx.town.active && ctx.town.id === "${town}"`, `${label}: in ${town}`, 60000);
}
async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  await g(HOLD);
  if (!await into(A, "A", "midwood")) return;
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online", 90000)) return;
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  await B.game(HOLD);
  await B.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "B: online", 90000);
  if (!await into(B, "B", "midwood")) return;
  // both on foot, A a few metres from where B will stand (so A draws B)
  for (const P of [A, B]) { await P.game(`(ctx.foot.start("droveOff"), true)`); await P.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, `${P.label || "A"}: on foot, walking`, 30000); }
  await stepIn(t, A, B, false);
  // …and round a corner: she's in the van's way along its lane, not straight ahead of its nose. (Until 2026-12-23 only the
  // hold stopped it there — on each screen by itself — and nobody claimed it: the check below came and went with where the
  // first van happened to be.)
  await B.game(`(() => { const F = ctx.foot.debug.F; F.pos.x += 40; F.pos.z += 40; F.lulu.obj.position.copy(F.pos); ctx.party._debug.claimCool(); return true; })()`);
  await B.frames(20);
  await B.game(`ctx.party._debug.claimCool()`);
  await stepIn(t, A, B, true);
}
/** B steps out in front of a driving loop minivan: on a straight, or just round its next corner. */
async function stepIn(t, A, B, corner) {
  const g = t.game, at = corner ? "round a corner: " : "";
  // B picks a loop minivan that's driving, and steps into its lane 6 m ahead of it (along its loop)
  let tgt = null;
  for (let q = 0; q < 900 && !tgt; q++) {
    if (q) await B.frames(2);
    tgt = await B.L(`import("./js/features/openworld/towntraffic.js").then(M => { const c = __lulu3d.ctx;
      for (const [key, car] of M.TT.cars) { if (car.kind !== "town_van" || car.speed < 5 || M.TT.claims.has(key)) continue;
        const L = car.data.loop, T = M.TT.clock ? M.TT.clock() : 0, u = M.loopAt(L, car.data.phase, car.data.v, T / 1000, {}).u;
        const p = M.loopPoint(L, u + 14, {}), h0 = M.loopPoint(L, u + 4, {}).h, turn = Math.abs(Math.atan2(Math.sin(p.h - h0), Math.cos(p.h - h0)));
        if (${corner ? "turn < 1.2" : "turn > 0.2"}) continue;
        const w = c.town.plan.world(p.x, p.z, {});
        return { key, x: w.x, z: w.z }; }
      return null; })`);
  }
  if (!t.check(at + "B: a loop minivan driving in Midwood", !!tgt, JSON.stringify(tgt))) return;
  // A stands on the kerb nearby, looking on
  await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${tgt.x} + 6, 0.05, ${tgt.z} + 6); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
  // B steps in once it's ≤ 10 m off: the van covers 7 m/s and a poll round trip on a loaded machine (CI) is up to ~0.3 s = 2 m, so a 7 m trigger could
  // fire at 5 m — less than a van can stop in (CI read 1.476 m); with 10 m the stopping distance is always there
  let ok = false;
  for (let k = 0; k < 120 && !ok; k++) {
    ok = await B.L(`import("./js/features/openworld/towntraffic.js").then(M => { const c = __lulu3d.ctx, car = M.TT.cars.get(${JSON.stringify(tgt.key)}); if (!car) return false;
        const d = Math.hypot(car.x - ${tgt.x}, car.z - ${tgt.z}); if (d > 10) return false;
        const F = c.foot.debug.F; F.pos.set(${tgt.x}, 0.05, ${tgt.z}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); return true; })`);
    if (!ok) await B.frames(1);
  }
  if (!t.check(at + "B steps into its lane ~6 m in front of it", ok)) return;
  // watch both screens for ~3 s: the van (by its key) and B's figure (B's own pos on B; A's drawn copy of B on A)
  let minB = 1e9, minA = 1e9, claimedA = false;
  // (≥ 18 samples ≈ 3 s, and on until A has heard the claim — up to ~10 s: the claim crosses the relay, slower on a loaded machine)
  for (let k = 0; k < 60 && (k < 18 || !claimedA); k++) {
    await B.frames(10);
    const b = await B.L(`import("./js/features/openworld/towntraffic.js").then(M => { const c = __lulu3d.ctx, car = M.TT.cars.get(${JSON.stringify(tgt.key)}); return car ? Math.hypot(car.x - c.foot.pos.x, car.z - c.foot.pos.z) : -1; })`);
    // (on A's screen: A's copy of the van against where B stands — the same town copy, the same metres on both screens)
    const bp = await B.game(`[ctx.foot.pos.x, ctx.foot.pos.z]`);
    const a = await t.L(`import("./js/features/openworld/towntraffic.js").then(M => { const car = M.TT.cars.get(${JSON.stringify(tgt.key)});
        return { d: car ? Math.hypot(car.x - ${bp[0]}, car.z - ${bp[1]}) : -1, cl: M.TT.claims.has(${JSON.stringify(tgt.key)}) }; })`);
    if (b >= 0) minB = Math.min(minB, b);
    if (a.d >= 0) minA = Math.min(minA, a.d);
    claimedA = claimedA || a.cl;
  }
  await t.shot("towntraffic2-a-sees-stop" + (corner ? "-corner" : ""));
  t.check(`${at}on B's own screen the van stops before her (closest ${minB.toFixed(1)} m)`, minB > 1.6, String(minB));
  t.check(at + "…the stop reaches A's screen (the same claim)", claimedA);
  t.check(`${at}…and on A's screen it never drives through where B stands (closest ${minA.toFixed(1)} m)`, minA > 1.4 && minA < 1e8, String(minA));
}
