// 🚛🌐 ci/towhome — EVERYONE NEAR HER SEES TUVIA'S TRUCK (the owner: "every single aspect is multiplayer viewable"). Two
// strangers online (the LOCAL relay, never production) in Lakewood: A pays to have her impounded car brought → Tuvia's
// truck drives up with it on the hook → B, standing nearby, sees the truck (with its light bar) + A's car in A's paint,
// where A's screen has them (ctx.mp.showMine: they ride on A's own update — 0 extra messages; harmless puppets).
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 23) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,impound,cars,repairs,cityhall,town,foot,law,places,community,phone,pins,world&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`, LAP = 16000;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;

module.exports = {
  name: "towhome2",
  viewport: { width: 844, height: 390 },
  query: Q(URL),
  save2d: { totalCoins: 600, cruiseUnlocked: true, ownedSkins: ["pink", "purple"], selectedSkin: "pink", mpName: "Kugel Kid", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("towhome2 threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

async function into(P, label) {
  await P.game(`(ctx.town.load("lakewood"), true)`);
  if (!await P.until(`ctx.town.loaded("lakewood")`, `${label}: Lakewood's models`, 120000)) return false;
  await P.game(`(() => { if (ctx.town.active) return true; return ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 }); })()`);
  return P.until(`ctx.town.active && ctx.town.id === "lakewood"`, `${label}: in Lakewood`, 60000);
}

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "A: a run starts")) return;
  await g(HOLD);
  await g(`(ctx.cars.debug.S.migrated || ctx.cars.debug.migrate(), true)`);
  await g(`(ctx.repairs.debug.R.clock = () => 1e12 + ctx.time * 1000, true)`);
  if (!await into(A, "A")) return;
  if (!await A.until(`${S}.connected`, "A: online", 90000)) return;
  if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await A.frames(3); }
  await g(`(L3.setState("playing"), true)`);
  await A.frames(10);

  const B = await guestPage(t, "B", { totalCoins: 0, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, Q(URL), { width: 844, height: 390 });
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "B: a run starts");
  await B.game(HOLD);
  await B.until(`${S}.connected`, "B: online", 90000);
  if (!await into(B, "B")) return;

  // A on foot by her pink car, purple at the impound, paid with "bring it to me"
  await g(`(ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
  await A.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "A: on foot", 8000);
  await g(`(ctx.cars.leaveAt("purple", { kind: "impound", town: "lakewood", why: "tow" }), true)`);
  // B parks a few metres from her
  const me = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z, h: ctx.car.h })`);
  await B.game(`(() => { if (ctx.foot.active) ctx.foot.end("test"); ctx.car.place(${me.x} + 9 * Math.cos(${me.h}), ${me.z} - 9 * Math.sin(${me.h}), ${me.h}); ctx.car.vx = ctx.car.vz = 0; if ("vF" in ctx.car) ctx.car.vF = 0; L3.setState("playing"); return true; })()`);
  await B.until(`(${S}.ghosts ? Object.keys(${S}.ghosts).length : 1) > 0`, "B: sees A's player", 30000);
  t.check("A: paid (a tow — 60), bring it to me", await g(`ctx.impound.payFor("purple", "phone", true)`) === "paid");
  await g(`(ctx.impound.debug.BRG.due = ctx.time, true)`);
  if (!await A.until(`(k => !!k && !!ctx.repairs.get(k))(ctx.impound.debug.BRG.key)`, "A: the truck sets off", 20000)) return;
  if (!await A.until(`(s => !!(s && s.veh && s.vehAt[2] && s.kind === "towbring"))(ctx.repairs.scene)`, "A: the truck is on her screen", 20000)) return;
  await A.frames(60);
  // what B draws for A's business
  const seen = await B.until(`ctx.mp.encDebug().some(e => e.kind === "tow_truck")`, "B: sees Tuvia's truck (A's business, as a puppet)", 30000);
  if (seen) {
    const a = await g(`(s => ({ x: s.vehAt[0], z: s.vehAt[1] }))(ctx.repairs.scene)`), b = await B.game(`ctx.mp.encDebug().find(e => e.kind === "tow_truck")`);
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    t.check(`B: the truck stands where A's screen has it (${d.toFixed(1)} m — it drives, the update is a few frames behind)`, d < 8, JSON.stringify({ a, b }));
    t.check("B: …with A's car in A's paint (purple) on it", await B.game(`ctx.mp.encDebug().some(e => e.kind === "tow_car_purple")`), JSON.stringify(await B.game(`ctx.mp.encDebug()`)));
    t.check("B: the puppets are scenery — B's screen makes no tow record, no car of its own", await B.game(`!ctx.impound.debug.BRG.key && !ctx.repairs.list().some(r => /^tow/.test(r.kind))`));
  }
  // and when the car is down + the truck has gone, B draws nothing more
  await A.until(`ctx.cars.debug.rec("purple").kind === "left"`, "A: the car is down", 30000);
  const gone = await B.until(`!ctx.mp.encDebug().some(e => /^tow_/.test(e.kind))`, "B: the truck's gone from B's screen after it leaves", 40000);
  t.check("B: Tuvia's truck leaves B's screen when it leaves A's", gone);

  // ── A LAP APART (ci/lapkeys): B in "the same" Lakewood one lap round (~16 km off in world x / z). A tow record is kept in
  //    the town's own frame, so with the same record (the shared notes' shape) B stages the truck at the SAME kerb ──
  await B.game(`(() => { if (ctx.town.active) ctx.town.leave("reset"); const e0 = ctx.town.exitOf("lakewood"); return ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood", e0 + ${LAP} - 100), speed: 0 }); })()`);
  if (!await B.until(`ctx.town.active && ctx.town.id === "lakewood"`, "B: in Lakewood a lap round", 60000)) return;
  const rec = await t.L(`import("./js/features/impound/tow.js").then(m => { const ctx = __lulu3d.ctx, t = ctx.repairs.now(); return { kind: "towbring", key: "towbring:lap:" + Math.round(t), since: t - 2000, until: t + 14000, at: m.shareAt(ctx.impound.dropSpot()), data: { skin: "purple" } }; })`);
  t.check("the record is town-local (no world x / z in it)", !!rec.at && rec.at.town === "lakewood" && rec.at.lx != null && rec.at.x == null, JSON.stringify(rec.at));
  const mid = rec.since + 8000;
  await g(`(ctx.repairs.debug.R.clock = () => ${mid}, ctx.repairs.note(${JSON.stringify(rec)}), true)`);
  // B stands at that kerb on ITS copy of the town
  await B.game(`(() => { const T = ctx.town.debug.PL, lx = ${rec.at.lx}, lz = ${rec.at.lz}, x = T.ORIGIN.x + lx * T.COS + lz * T.SIN + 6, z = T.ORIGIN.z - lx * T.SIN + lz * T.COS; ctx.car.place(x, z, ctx.car.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
  await B.game(`(ctx.repairs.debug.R.clock = () => ${mid}, ctx.repairs.note(${JSON.stringify(rec)}), true)`);
  await A.frames(20); await B.frames(20);
  const sa = await A.until(`(s => !!(s && s.key === "${rec.key}" && s.veh && s.vehAt[2]))(ctx.repairs.scene)`, "A: the lap test truck is on A's screen", 20000);
  const sb = await B.until(`(s => !!(s && s.key === "${rec.key}" && s.veh && s.vehAt[2]))(ctx.repairs.scene)`, "B: the same truck on B's screen, a lap round", 20000);
  if (sa && sb) {
    const loc = P => P.game(`(s => { const T = ctx.town.debug.PL, dx = s.vehAt[0] - T.ORIGIN.x, dz = s.vehAt[1] - T.ORIGIN.z; return { lx: dx * T.COS - dz * T.SIN, lz: dx * T.SIN + dz * T.COS, x: s.vehAt[0], z: s.vehAt[1] }; })(ctx.repairs.scene)`);
    const la = await loc(A), lb = await loc(B);
    const dl = Math.hypot(la.lx - lb.lx, la.lz - lb.lz), dw = Math.hypot(la.x - lb.x, la.z - lb.z);
    t.check(`a lap apart: the truck at the same town-local kerb on both screens (${dl.toFixed(2)} m; the two copies ${(dw / 1000).toFixed(1)} km apart in world x / z)`, dl < 0.2 && dw > 5000, JSON.stringify({ la, lb }));
  }
  await g(`(ctx.repairs.debug.R.clock = () => 1e12 + ctx.time * 1000, true)`);
}
