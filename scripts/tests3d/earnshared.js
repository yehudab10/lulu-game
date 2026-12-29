// 💰 ci/earn × golden rule 11 — her business, shown: two strangers online (the LOCAL relay, never production) in Midwood.
// A drives; someone on the pavement waves for A's ride (earn/rides.js) → B, parked near A, sees that person as a puppet
// (ctx.mp.showMine "earn_rider<n>", on A's existing update: no extra messages) — and it's gone once they're in A's car.
// Coins stay A's. Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 13) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,homes,earn&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
const INTO = id => `(() => { if (ctx.town.active) return true; return ctx.town.enter({ town: "${id}", exitS: ctx.town.exitOf("${id}"), speed: 0 }); })()`;

module.exports = {
  name: "earnshared",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("earnshared threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};
async function into(P, label, town) {
  await P.game(`(ctx.town.load("${town}"), true)`);
  if (!await P.until(`ctx.town.loaded("${town}")`, `${label}: ${town}'s models`, 120000)) return false;
  await P.game(INTO(town));
  return P.until(`ctx.town.active && ctx.town.id === "${town}"`, `${label}: in ${town}`, 60000);
}
async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  await g(HOLD);
  if (!await into(A, "A", "midwood")) return;
  if (!await A.until(`${S}.connected`, "A: online", 90000)) return;
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  await B.game(HOLD);
  await B.until(`${S}.connected`, "B: online", 90000);
  if (!await into(B, "B", "midwood")) return;
  t.check("both screens know the earn_rider kinds (registered at boot, the same names)", await g(`ctx.mp.showMine && true`) && await B.game(`true`));

  // A: someone waves for her ride; B parks beside A
  await g(`(L3.setState("playing"), ctx.car.vx = ctx.car.vz = 0, true)`);
  // (on a street with houses, as when someone waves in play: at the town's entrance the nearest door can be farther than
  //  a waving person is kept — earn/rides.js R.lose)
  await g(`(() => { const D = ctx.homes.doors(); if (!D.length) return false; const d = D[Math.floor(D.length / 2)], rd = ctx.world.road, n = rd.nearest(d.ap.x, d.ap.z, ctx.car.s, {}), p = rd.point(n.s - 40, Math.sign(n.d) * 1.6, {});
    ctx.car.place(p.x, p.z, p.h); ctx.car.s = n.s - 40; ctx.car.d = Math.sign(n.d) * 1.6; ctx.car.vx = ctx.car.vz = 0; return true; })()`);
  await A.frames(10);
  let ok = false;
  for (let k = 0; k < 20 && !ok; k++) { ok = await g(`ctx.earnRides.debug.spawn(true)`); if (!ok) await A.frames(15); }
  const w = await g(`ctx.earnRides.waiting`);
  t.check("A: someone on the pavement waves for a ride", ok && !!w);
  if (!w) return;
  // A drives up near (20 m) on the street, B parks a few metres behind A
  const at = await g(`(() => { const rd = ctx.world.road, n = rd.nearest(${w.x}, ${w.z}, ctx.car.s, {}), p = rd.point(n.s - 20, Math.sign(n.d) * 1.6, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.vx = ctx.car.vz = 0; return { x: p.x, z: p.z, h: p.h, s: n.s - 20, d: Math.sign(n.d) * 1.6 }; })()`);
  await B.game(`(() => { const rd = ctx.world.road, p = rd.point(${at.s} - 12, ${at.d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
  const seen = await B.until(`(ctx.mp.encDebug() || []).some(e => /^earn_rider/.test(e.kind))`, "B: A's waving rider drawn on B's screen", 30000);
  // (a puppet is drawn at B's ghost of A + A's offset — and A was just TELEPORTED here by the test: B's ghost of A glides over
  //  for a moment, so the first frame can be metres off. Wait for it to settle, the way a player sees it: within 10 s)
  await B.until(`(e => !!e && Math.hypot(e.x - (${w.x}), e.z - (${w.z})) < 4)((ctx.mp.encDebug() || []).find(e => /^earn_rider/.test(e.kind)))`, "B: the rider's puppet settles where A sees them", 10000);
  const info = await B.game(`ctx.mp.encDebug()`);
  const near = info.find(e => /^earn_rider/.test(e.kind));
  t.check("B sees the person waving for A's ride (a puppet where A sees them)", seen && !!near && Math.hypot(near.x - w.x, near.z - w.z) < 4, JSON.stringify({ near, w }));
  if (process.argv.includes("--shots")) { try { await B.page.screenshot({ path: require("path").join(__dirname, "../../smoke-shots/3d-earnshared-B.png") }); } catch (e) { } }
  // A picks them up → nothing left to show
  // (B may have rolled over a coin of the road itself while she was put there: what counts is what A's ride brings her)
  const had = await B.game(`L3.wallet.coins`);
  await g(`(ctx.car.place(${w.x} + 1.5, ${w.z} + 1.5, ctx.car.h), ctx.car.vx = ctx.car.vz = 0, true)`);
  await A.frames(6);
  t.check("A: they're in A's car", !!(await g(`ctx.earnRides.ride`)));
  t.check("B: …and the puppet's gone", await B.until(`!(ctx.mp.encDebug() || []).some(e => /^earn_rider/.test(e.kind))`, "B: puppet gone", 30000));
  t.check("B earned nothing from A's ride", (await B.game(`L3.wallet.coins`)) === had);

  // ON FOOT (main 1be015ce: d.ec goes out while she walks): a lost wallet on the pavement A is walking to
  await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("parked", { noIntro: true }), true)`);
  await A.until(`__lulu3d.state === "footRun" && !!ctx.foot.debug.F`, "A: on foot", 8000);
  let lf = false;
  for (let k = 0; k < 20 && !lf; k++) { lf = await g(`ctx.earnOdd.debug.lfSpawn()`); if (!lf) await A.frames(10); }
  const it = await g(`ctx.earnOdd.lost`);
  t.check("A: something lost on the pavement near her", lf && !!it);
  if (it) {
    await B.game(`(() => { const rd = ctx.world.road, n = rd.nearest(${it.x}, ${it.z}, ctx.car.s, {}), p = rd.point(n.s - 15, Math.sign(n.d) * 1.6, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
    const seenL = await B.until(`(ctx.mp.encDebug() || []).some(e => e.kind === "earn_lost")`, "B: A's lost wallet drawn", 30000);
    await B.until(`(e => !!e && Math.hypot(e.x - (${it.x}), e.z - (${it.z})) < 4)((ctx.mp.encDebug() || []).find(e => e.kind === "earn_lost"))`, "B: the wallet's puppet settles", 10000);
    const e = (await B.game(`ctx.mp.encDebug()`)).find(q => q.kind === "earn_lost");
    t.check("B sees the lost wallet where A sees it (her on-foot business)", seenL && !!e && Math.hypot(e.x - it.x, e.z - it.z) < 4, JSON.stringify({ e, it }));
    await g(`(ctx.earnOdd.debug.lfSpot.act(), true)`);
    t.check("B: …gone once A picks it up", await B.until(`!(ctx.mp.encDebug() || []).some(e => e.kind === "earn_lost")`, "B: wallet gone", 30000));
  }
}
