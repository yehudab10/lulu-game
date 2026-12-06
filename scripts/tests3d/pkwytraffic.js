// 🚗 PKWYTRAFFIC (ci/fixes7 — the owner, 2026-12-06: "ocean parkway is a bit too empty during some parts of the day to be
// realistic lol"). Through traffic by street + hour is DATA (features/town/flow.js); this counts it where she'd see it.
//   COUNT     Ocean Parkway's main roadway (the two lanes each way between the malls — not the service roads): the moving
//             cars on it at 8 am, noon, 5 pm, 9 pm and 2 am on each graphics level, against the data's band for that hour
//             (≥ 70 % of flow.js's share, ≥ 1 by day on every level, LOW included; ≤ the share + the town's own drivers)
//   BUDGET    at the busiest hour (5 pm) the corridor cars themselves cost at most +BUDGET.calls draw calls and
//             +BUDGET.tris triangles (counted off what they put on screen — full builds' meshes + shadow pass, the shared
//             instanced draws), from a camera on the parkway, on each level (HIGH: BUDGET.high). Not the scene's total
//             against 2 am: that swings by ~50 draws frame to frame and with the hour (porches, lights), far more.
//   AGREE     two players online in Midwood (the LOCAL relay): the same corridor cars in the same places on both screens
//             (flowCarsAt(T) from each page at one T, and what each screen has on its road now)
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const BUDGET = { calls: 30, tris: 90000, high: { calls: 90, tris: 150000 } };
const HOURS = [8, 12, 17, 21, 2];
const TIERS = ["low", "medium", "high"];
const PORT = 27000 + ((process.pid + 37) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=${url ? "multiplayer,party," : ""}openworld,foot,town,homes,atmos,law${url ? "&mpurl=" + encodeURIComponent(url) : ""}`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 9999, ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.freeze(true)), true)`;
const TT = `import("./js/features/openworld/towntraffic.js")`;
const FLOW = `import("./js/features/town/flow.js")`;

async function into(P, town) {
  const g = P.game;
  if (await g(`ctx.town.active && ctx.town.id === "${town}"`)) return true;
  await g(`(ctx.town.load("${town}"), true)`);
  if (!await P.until(`__lulu3d.ctx.town.loaded("${town}")`, `${town}'s models`, 120000)) return false;
  await g(`(ctx.town.active || ctx.town.enter({ town: "${town}", speed: 0 }), true)`);
  return P.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}"`, `in ${town}`, 60000);
}
/** Her car parked on the parkway's east service road half way up, the chase cam looking north along it. */
const PARK = `(() => { const P = ctx.town.plan, st = P.STREETS.find(s => s.name === "Ocean Pkwy"), u = (st.a0 + st.a1) / 2;
  const w = P.world(st.c + st.svcLane, u, {}), h = P.wh(0), car = ctx.car;
  car.pos.set(w.x, 0, w.z); car.h = h; car.vx = car.vz = car.vF = car.vR = 0; car.spin = 0; car.syncObject && car.syncObject(); ctx.cam.snap();
  return true; })()`;
/** The moving cars on the parkway's main roadway now (town drivers + corridor cars), and the corridor's own share. */
const COUNT = h => `import("./js/features/town/plan.js").then(PL => { const ctx = __lulu3d.ctx, P = ctx.town.plan;
  const st = P.STREETS.find(s => s.name === "Ocean Pkwy"), half = st.lanes * 3.5 + 0.3, l = {};
  let n = 0, own = 0;
  for (const c of ctx.traffic.cars) {
    PL.toLocal(c.x, c.z, l);
    if (Math.abs(l.x - st.c) > half || l.z < st.a0 || l.z > st.a1 || c.speed < 1) continue;
    n++; if (!(c.data && c.data.flowCar)) own++;
  }
  return { n, own, hour: ${h}, tier: ctx.gfx.tier };
})`;

module.exports = {
  name: "pkwytraffic",
  viewport: { width: 390, height: 844 },
  query: Q(null),
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts", 180000)) return;
    await g(HOLD);
    if (!t.check("in Midwood", await into(t, "midwood"))) return;
    await g(PARK);
    await t.frames(20);
    const has = await t.L(`${TT}.then(M => typeof M.flowInfo === "function" ? M.flowInfo() : null)`);
    t.check("Ocean Parkway has a through-traffic corridor (flow.js)", !!(has && has.corridors.some(c => c.street === "Ocean Pkwy")), JSON.stringify(has));
    const rows = [];
    for (const tier of TIERS) {
      await t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = "${tier}"; __lulu3d.ctx.applySettings(); return true; })`);
      const cost = {};
      for (const h of HOURS) {
        await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(${h})), ctx.atmos.debug.freeze(true), true)`);
        await t.L(`${TT}.then(M => (M.flowRefresh && M.flowRefresh(), true))`);
        await g(PARK);
        await t.frames(45);
        // (a few samples over ~3 s: cars come and go at the ends of the street)
        const ns = [], owns = [];
        for (let i = 0; i < 4; i++) { const c = await t.L(COUNT(h)); ns.push(c.n); owns.push(c.own); await t.frames(20); }
        const n = ns.reduce((a, b) => a + b, 0) / ns.length, own = Math.max(...owns);
        const want = await t.L(`Promise.all([${TT}, ${FLOW}]).then(([M, F]) => { const st = __lulu3d.ctx.town.plan.STREETS.find(s => s.name === "Ocean Pkwy");
          const c = M.flowInfo ? M.flowInfo().corridors.find(c => c.street === "Ocean Pkwy") : null;
          return c ? F.share(F.FLOW.boulevard, ${h}, c.n, "${tier}", c.len) : 0; }).catch(() => 0)`);      // (before ci/fixes7: no flow.js — counted against 0)
        const day = h >= 7 && h < 21;
        const lo = Math.max(day ? 1 : 0, Math.floor(want * 0.7)), hi = want + own + 2;
        rows.push([tier, h, +n.toFixed(1), want]);
        t.check(`${tier} · ${h}:00 — ${n.toFixed(1)} moving cars on the parkway's main roadway (band ${lo}–${hi}${day ? ", ≥ 1 by day" : ""})`, n >= lo && n <= hi, JSON.stringify({ ns, owns, want }));
        if (h !== 17) continue;
        // what the corridor cars themselves put on screen (the scene's own total swings by ~50 draws frame to frame with
        // streaming + culling, far more than they add): every corridor car drawn as a full build (its meshes, + the
        // shadow pass for the ones that cast) and the two shared instanced draws while they hold any
        await g(PARK); await t.frames(40);
        cost.on = await g(`(() => { let calls = 0, tris = 0; const T = g => g.index ? g.index.count / 3 : (g.attributes.position.count / 3);
          for (const c of ctx.traffic.cars) { const D = c.data; if (!D || !D.flowCar) continue;
            if (c.obj.visible) c.obj.traverse(o => { if (o.isMesh && o.visible) { calls += o.castShadow && ctx.renderer.shadowMap.enabled ? 2 : 1; tris += T(o.geometry); } });
          }
          const fl = ctx.traffic.cars.filter(c => c.data && c.data.flowCar);
          ctx.scene.traverse(o => { if (o.isInstancedMesh && /town(Lod|Low)Cars/.test(o.name) && fl.some(c => o.name === "townLodCars" ? c.data.flowLod : c.data.flowLow)) { calls++; tris += T(o.geometry) * fl.filter(c => o.name === "townLodCars" ? c.data.flowLod : c.data.flowLow).length; } });
          return calls + "/" + Math.round(tris) + "/" + fl.length; })()`);
        cost.off = "0/0";
      }
      const [c5, t5] = String(cost.on).split("/").map(Number), [c2, t2] = String(cost.off).split("/").map(Number);
      const B = tier === "high" ? BUDGET.high : BUDGET;
      t.check(`${tier}: 5 pm's corridor cars cost ≤ +${B.calls} draws, ≤ +${B.tris} triangles (${c5 - c2} · ${t5 - t2})`, c5 - c2 <= B.calls && t5 - t2 <= B.tris, JSON.stringify(cost));
    }
    console.log("    PKWYTRAFFIC " + JSON.stringify(rows));
    await agree(t);
  },
};

/** Two players online in Midwood: the same corridor cars in the same places. */
async function agree(t) {
  let relay = null;
  const pages = [];
  try {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const A = await guestPage(t, "A", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true }, Q(URL));
    const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend", cruiseUnlocked: true }, Q(URL));
    pages.push(A, B);
    for (const P of [A, B]) {
      if (!await P.until(`__lulu3d && __lulu3d.state === "title"`, `${P.label} boots`, 120000)) return;
      await P.game(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await P.until(`__lulu3d.state === "playing"`, `${P.label}: cruise starts`, 120000)) return;
      await P.game(HOLD);
      if (!await P.until(`ctx.mp._debug.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, `${P.label}: online`, 90000)) return;
      if (!await into(P, "midwood")) return;
      await P.game(PARK);
      await P.frames(30);
    }
    const T = await A.game(`ctx.worldClock.now()`);
    const cars = P => P.L(`${TT}.then(M => M.flowCarsAt(${T}).map(c => [c.key, +c.x.toFixed(2), +c.z.toFixed(2)]))`);
    const a = await cars(A), b = await cars(B);
    t.check(`online: Ocean Parkway's corridor has cars (${a.length})`, a.length > 0);
    t.check(`online: both screens put the same corridor cars in the same places at one world time (${a.length} vs ${b.length})`, JSON.stringify(a) === JSON.stringify(b), JSON.stringify([a.slice(0, 3), b.slice(0, 3)]));
    // what each screen has on its road right now, against the shared pose at its own world time
    for (const P of [A, B]) {
      const off = await P.L(`${TT}.then(M => { const I = M.flowInfo(), now = __lulu3d.ctx.worldClock.now(), at = new Map(M.flowCarsAt(now).map(c => [c.key, c]));
        let worst = 0, missing = 0; for (const c of I.live) { const s = at.get(c.key); if (!s) { missing++; continue; } worst = Math.max(worst, Math.hypot(s.x - c.x, s.z - c.z)); }
        return { live: I.live.length, worst: +worst.toFixed(2), missing, solo: I.solo }; })`);
      t.check(`online ${P.label}: the cars on her road stand where the shared clock puts them (worst ${off.worst} m, ${off.missing} not due)`, off.live > 0 && off.worst < 1.5 && off.missing <= 1 && !off.solo, JSON.stringify(off));
    }
  } catch (e) { t.check("pkwytraffic online threw", false, String(e && e.stack || e).slice(0, 400)); }
  finally {
    for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } }
    if (relay) relay.kill();
  }
}
