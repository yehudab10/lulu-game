// 🌍 ONE TOWN ON EVERY LAP (ci/lapkeys) — two strangers online in "the same" Midwood, one entered on this lap's copy, the
// other a whole lap round (the town stands at a different world x / z there). Everything shared inside a town is kept in
// the TOWN'S OWN frame and placed per screen:
//   PLACEMENT   the two copies: the same turn, a different spot (a lap's shift)
//   LIFE        townsfolk, e-bikes, walkers: the same town-local spots at the same world time
//   PUPPET      each one's drawn stranger stands where that player really is in the town (town-local)
//   SPOTS       the parked cars (pk:<town>:<i>) and the doors (town:lx:lz) are the same town-local places
//   REPAIRS     one record (town-local) → the crew at the same town-local spots on both screens
//   RAMP        driving in from the ramp: the minivans she saw from it ARE the town's loop cars (none vanish)
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 13) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,homes,atmos,phone,repairs&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`, TD = `ctx.town.debug`, LAP = 16000;

module.exports = {
  name: "townlaps",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(7 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("townlaps threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
// (the town's own frame: world → local on THIS screen)
const LOC = `((x, z) => { const P = ${TD}.PL, dx = x - P.ORIGIN.x, dz = z - P.ORIGIN.z; return [+(dx * P.COS - dz * P.SIN).toFixed(2), +(dx * P.SIN + dz * P.COS).toFixed(2)]; })`;

async function into(P, label, town, plus) {
  await P.game(`(ctx.town.load("${town}"), true)`);
  if (!await P.until(`ctx.town.loaded("${town}")`, `${label}: ${town}'s models`, 120000)) return false;
  // (a lap round: the NEXT lap's own exit for that town — the town engine's planned copy there)
  await P.game(`(() => { if (ctx.town.active) ctx.town.leave("reset"); const e0 = ctx.town.exitOf("${town}"), e = ${plus} ? ctx.town.exitOf("${town}", e0 + ${plus} - 100) : e0; window.__exitS = e; return ctx.town.enter({ town: "${town}", exitS: e, speed: 0 }); })()`);
  return P.until(`ctx.town.active && ctx.town.id === "${town}" && ${TD}.LIFE.on`, `${label}: in ${town}`, 60000);
}

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  await g(HOLD);
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online", 90000)) return;
  if (!await into(A, "A", "midwood", 0)) return;

  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  await B.game(HOLD);
  await B.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "B: online", 90000);
  // B: the SAME town a whole lap round
  if (!await into(B, "B", "midwood", LAP)) return;
  await B.frames(20); await A.frames(20);

  // ── PLACEMENT ──
  const pa = await g(`({ o: ${TD}.PL.ORIGIN, rot: ${TD}.PL.ROT })`), pb = await B.game(`({ o: ${TD}.PL.ORIGIN, rot: ${TD}.PL.ROT })`);
  const shift = Math.hypot(pa.o.x - pb.o.x, pa.o.z - pb.o.z);
  console.log("   PLACEMENT", JSON.stringify({ a: pa, b: pb, shift: Math.round(shift) }));
  t.check(`two copies of Midwood: the same turn, a lap's shift apart (${Math.round(shift)} m)`, Math.abs(pa.rot - pb.rot) < 1e-6 && shift > 100, JSON.stringify({ a: pa, b: pb }));

  // ── LIFE (town-local) ──
  const T0 = await g(`Math.round(ctx.worldClock.now())`);
  const la = await g(`${TD}.sharedAt(${T0})`), lb = await B.game(`${TD}.sharedAt(${T0})`);
  t.check("the same townsfolk + e-bikes at the same town-local spots", JSON.stringify(la.people) === JSON.stringify(lb.people) && JSON.stringify(la.bikes) === JSON.stringify(lb.bikes), JSON.stringify({ a: la.bikes.slice(0, 2), b: lb.bikes.slice(0, 2) }));
  // (which errand somebody runs is asked about once a second, by the doors that are open: both screens have asked)
  const T1 = await B.game(`ctx.time`), T2 = await g(`ctx.time`); await B.until(`__lulu3d.ctx.time > ${T1} + 4`, "B: 4 s in town", 60000); await A.until(`__lulu3d.ctx.time > ${T2} + 4`, "A: 4 s more", 60000);
  if (await A.until(`!!(ctx.homes && ctx.homes.debug && ctx.homes.debug.CR.on)`, "A: the crowd", 60000) && await B.until(`!!(ctx.homes && ctx.homes.debug && ctx.homes.debug.CR.on)`, "B: the crowd", 60000)) {
    // (features take their fronts just after a town stands, and an avenue walker picks her way by who's there: she's asked again about once a
    //  second, and changes over when nobody can see it. So ≤ 10 s for B, who has only just arrived; then EVERY walker agrees. Before the fix they never did)
    let ca, cb, ids, common;
    for (let k = 0; k < 10; k++) {
      const T1 = await g(`Math.round(ctx.worldClock.now())`) / 1000;
      ca = await g(`ctx.homes.debug.crowdShared(${T1}, true)`); cb = await B.game(`ctx.homes.debug.crowdShared(${T1}, true)`);
      ids = new Map(ca.walkers.map(w => [w[0], JSON.stringify(w)])); common = cb.walkers.filter(w => ids.has(w[0]));
      if (common.every(w => ids.get(w[0]) === JSON.stringify(w))) break;
      await B.frames(30); await A.frames(30);
    }
    t.check(`the same walkers at the same town-local spots (${common.length} in common)`, common.length > 10 && common.every(w => ids.get(w[0]) === JSON.stringify(w)), JSON.stringify({ n: [ca.walkers.length, cb.walkers.length], differ: common.filter(w => ids.get(w[0]) !== JSON.stringify(w)).length, first: common.filter(w => ids.get(w[0]) !== JSON.stringify(w)).slice(0, 4).map(w => [ids.get(w[0]), JSON.stringify(w)]) }));
    // doors: the same ids (town:lx:lz) — door locks + porches key on them
    const da = await g(`ctx.homes.debug.HS.homes.slice(0, 8).map(h => h.id)`), db = await B.game(`ctx.homes.debug.HS.homes.slice(0, 8).map(h => h.id)`);
    t.check("the same doors (keyed by their town-local spot)", da.length > 3 && JSON.stringify(da) === JSON.stringify(db), JSON.stringify({ a: da.slice(0, 3), b: db.slice(0, 3) }));
  }

  // ── SPOTS: parked cars pk:<town>:<i> are the same town-local places ──
  const sa = await g(`${TD}.PK.T.pcars.filter((p, i) => i % 9 === 0).slice(0, 8).map(p => [p.rkey, +p.hx.toFixed(2), +p.hz.toFixed(2)])`);
  const sb = await B.game(`${TD}.PK.T.pcars.filter((p, i) => i % 9 === 0).slice(0, 8).map(p => [p.rkey, +p.hx.toFixed(2), +p.hz.toFixed(2)])`);
  t.check("the parked cars' keys are the same town-local spots on both copies", sa.length > 3 && JSON.stringify(sa) === JSON.stringify(sb), JSON.stringify({ a: sa.slice(0, 2), b: sb.slice(0, 2) }));

  // ── PUPPET: B draws A where A really is in the town ──
  await g(`(() => { const pc = ${TD}.PK.T.pcars[5]; const w = {}; const P = ${TD}.PL; const x = P.ORIGIN.x + (pc.hx + 4) * P.COS + (pc.hz) * P.SIN, z = P.ORIGIN.z - (pc.hx + 4) * P.SIN + (pc.hz) * P.COS;
    ctx.car.place(x, z, ctx.car.h); ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return true; })()`);
  await A.frames(40); await B.frames(40);
  const aMe = await g(`${LOC}(ctx.car.pos.x, ctx.car.pos.z)`);
  const seen = await B.until(`Object.values(${S}.peers).some(p => p.onScreen && p.ws != null && p.w && p.w.z === "midwood")`, "B draws A in Midwood", 60000);
  if (seen) {
    const bSees = await B.game(`(() => { const p = Object.values(${S}.peers).find(p => p.onScreen && p.ws != null && p.w && p.w.z === "midwood"); return ${LOC}(p.ws, p.wd); })()`);
    const d = Math.hypot(aMe[0] - bSees[0], aMe[1] - bSees[1]);
    t.check(`B draws A at A's own town-local spot, a lap's copy away (${d.toFixed(2)} m)`, d < 3, JSON.stringify({ a: aMe, b: bSees }));
  }

  // ── REPAIRS: one town-local record → the crew at the same town-local spots on both screens ──
  const pc = await g(`(() => { const p = ${TD}.PK.T.pcars[12]; return { rkey: p.rkey, hx: p.hx, hz: p.hz, hrot: p.hrot }; })()`);
  const Tf = 2e12, REC = `{ kind: "parked", key: "lap:" + ${JSON.stringify(pc.rkey)}, since: ${Tf}, until: ${Tf + 60000}, at: { town: "midwood", lx: ${pc.hx + 2}, lz: ${pc.hz + 1}, lh: ${pc.hrot}, park: { lx: ${pc.hx}, lz: ${pc.hz}, lh: ${pc.hrot} } }, data: { x: ${pc.hx + 2}, z: ${pc.hz + 1}, rot: ${pc.hrot} } }`;
  const NEAR = `(() => { const r = ctx.repairs.get("lap:" + ${JSON.stringify(pc.rkey)}); const P = ctx.repairs.where(r, {}); ctx.car.place(P.x + 7, P.z + 7, ctx.car.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`;
  for (const P of [g, c => B.game(c)]) { await P(`(ctx.repairs.clearAll(), ctx.repairs.debug.R.clock = () => ${Tf + 30000}, ctx.repairs.note(${REC}), true)`); await P(NEAR); }
  await A.frames(20); await B.frames(20);
  const crew = `(() => { const s = ctx.repairs.scene; return s ? s.crew.map(c => [c[0], ...${LOC}(c[1], c[2]), c[3]]) : null; })()`;
  const ra = await g(crew), rb = await B.game(crew);
  const close = ra && rb && ra.length === rb.length && ra.every((c, i) => Math.hypot(c[1] - rb[i][1], c[2] - rb[i][2]) < 0.05);
  t.check("one town-local repair record: the crew at the same town-local spots on both copies", !!close, JSON.stringify({ a: ra, b: rb }));
  for (const P of [g, c => B.game(c)]) await P(`(ctx.repairs.clearAll(), ctx.repairs.debug.R.clock = null, true)`);

  // ── RAMP (A): out of town, back up the highway, in through the ramp — the minivans seen from it are the loop cars ──
  await ramp(t, A, g);
}

async function ramp(t, A, g) {
  await g(`(ctx.town.leave("reset"), true)`);
  await A.frames(10);
  // the route driver (flow.js's): steer at waypoints at a target speed
  await t.L(`import("./js/core/ctx.js").then(m => m.hook("controls", (ctl, dt) => { const W = window.__route; if (!W || !W.pts.length) return; const car = m.ctx.car;
    const p = W.pts[0]; if (Math.hypot(p.x - car.pos.x, p.z - car.pos.z) < (W.r || 4)) { W.pts.shift(); if (!W.pts.length) return; }
    const q = W.pts[0], want = Math.atan2(q.x - car.pos.x, q.z - car.pos.z); let d = want - car.h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    ctl.fine = false; ctl.steer = Math.max(-1, Math.min(1, -d * 2.6)); ctl.throttle = car.speed < (W.v || 9) ? 0.7 : 0; ctl.brake = car.speed > (W.v || 9) + 3 ? 0.4 : 0; ctl.handbrake = false; ctl.analog = true; }, 1000))`);
  // (the ambient's drawn minivans, a frame at a time — town-local — until she's in)
  await t.L(`import("./js/core/ctx.js").then(m => m.hook("update", () => { const c = m.ctx; if (c.town.active) return; const en = c.town.debug.S.built.find(b => b.def.id === "midwood" && b.amb && b.amb.loops); if (!en) return;
    const im = en.amb.im, M = new (im.matrix.constructor)(), pts = []; for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); pts.push([M.elements[12], M.elements[14]]); }
    window.__ambLast = { t: c.worldClock.now(), pts, loops: true }; }))`);
  const E = await g(`ctx.town.exitOf("midwood", ctx.car.s + 200)`);
  await g(`(() => { const s = ${E} - 600, p = ctx.world.highway.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.traffic.config.enabled = false; ctx.traffic.clear();
    ctx.car.vx = Math.sin(p.h) * 14; ctx.car.vz = Math.cos(p.h) * 14; ctx.car.vF = 14; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
  await g(`(window.__route = { pts: ctx.town.debug.rampRoute(${E}, 0, -580).map(([u, d]) => ctx.world.highway.point(${E} + u, d, {})).map(p => ({ x: p.x, z: p.z })), v: 13, r: 5 }, true)`);
  await A.until(`(() => { const b = __lulu3d.ctx.town.standing.filter(b => Math.abs(b.exitS - ${E}) < 1); return b.length >= 1 && b.every(b => b.ready); })()`, "Midwood stands by the ramp", 60000);
  await A.until(`__lulu3d.ctx.car.s > ${E} + 145`, "on the branch, nearly at the STOP sign", 60000);
  const amb = await t.L(`window.__ambLast || null`);
  t.check("from the ramp, online: the town's ambient minivans are its world-loop vans", !!(amb && amb.loops && amb.pts.length > 0), JSON.stringify(amb && { n: amb.pts.length }));
  await g(`(() => { const hw = ctx.world.highway, pts = window.__route.pts; for (const d of [44, 70, 110, 150, 190, 230, 260]) { const p = hw.point(${E} + 172.2, d, {}); pts.push({ x: p.x, z: p.z }); } window.__route.v = 11; return true; })()`);
  if (!await A.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "she drives into Midwood", 60000)) return;
  await t.L(`(window.__route = null, true)`);
  const last = await t.L(`window.__ambLast`);
  await A.frames(3);
  // the loop cars at the moment of the last ambient frame (world, this copy): every drawn ambient van is one of them
  const cars = await g(`ctx.openworld.debug.townCarsAt(${last.t}).map(c => [c.x, c.z, c.kind])`);
  const miss = last.pts.filter(p => !cars.some(c => Math.hypot(c[0] - p[0], c[1] - p[1]) < 1.0));
  const live = await g(`ctx.openworld.townCars().length`);
  t.check(`driving in from the ramp: every minivan she saw from it is a loop car right there (${last.pts.length - miss.length}/${last.pts.length}), the loop cars live (${live})`, last.pts.length > 0 && miss.length === 0 && live > 0, JSON.stringify({ miss: miss.slice(0, 3), n: cars.length }));
  await t.shot("townlaps-ramp-in");
}
