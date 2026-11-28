// 🛣️ ONE SHARED HIGHWAY (roadmap 47, ci/sharedhighway) — two strangers online (the LOCAL relay, never production).
//   SAME CARS   online, the highway's traffic is the world's: both screens compute the same cars at the same lap metres
//               (party/traffic.js on the world clock) — even a lap apart — and each screen's live cars sit where the clock says
//   NO SPAWNER  none of the core spawner's random (one-screen) cars while it's shared; features' own cars stay
//   OTHER LAP   a stranger a whole lap away at the same lap metre is drawn right there (the same place)
//   HOLD BACK   a shared car never rear-ends a stopped player: it holds back behind her on that screen
//   OFFLINE     Settings › Play online OFF → back to the spawner's own traffic within a few seconds
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 7) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,atmos,phone,streets&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const LAP = 16000;

module.exports = {
  name: "sharedhwy",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("sharedhwy threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const PLACE = (s, d) => `(() => { const p = ctx.world.road.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return true; })()`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
// her car stays put (an autopilot at 0: no input needed on a slow page)
const PARK = `(ctx.banter && (ctx.banter.autopilot = { d: ctx.car.d, speed: 0 }), true)`;
const LIVE = `(() => { const T = ctx.party._debug.traffic; return [...T.cars.values()].map(c => ({ key: c.data.party, s: c.s, d: c.d, at: c.data.at, held: !!c.data.held, u: c.data.u, v: c.data.v, dir: c.dir })); })()`;

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  await g(HOLD); await g(PLACE(2400, 5.25)); await g(PARK);
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online, the world clock measured", 90000)) return;
  // ── SAME CARS ──
  t.check("A: the highway is shared online", await A.until(`ctx.party.worldRoad()`, "A: shared highway on", 30000));
  await A.frames(30);
  const a1 = await g(`({ spawned: ctx.traffic.cars.filter(c => c.data && c.data.spawned).length, shared: ctx.party._debug.traffic.cars.size, spawnerOff: !!ctx.traffic.shared, calls: L3.renderer.info.render.calls, cars: ctx.traffic.cars.length })`);
  t.check("no random one-screen cars while it's shared (the spawner is off), shared cars instead", a1.spawned === 0 && a1.shared >= 3 && a1.spawnerOff, JSON.stringify(a1));

  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  // B is a whole lap further on, at the same lap metre (another lane): the same place
  await B.game(HOLD); await B.game(PLACE(2400 + LAP + 30, 1.75)); await B.game(PARK);
  await B.until(`${S}.connected && ctx.party.worldRoad()`, "B: online + the shared highway", 90000);
  await B.frames(30);
  // the pure plan: the same cars at the same lap metres on both screens (A's clock reading, the window around each)
  const T0 = await g(`Math.round(ctx.worldClock.now())`);
  const pa = await g(`ctx.party._debug.trafficAt(${T0}, 2200, 3000).map(c => [c.key, +(((c.s % ${LAP}) + ${LAP}) % ${LAP}).toFixed(2), c.kind])`);
  const pb = await B.game(`ctx.party._debug.trafficAt(${T0}, ${2200 + LAP}, ${3000 + LAP}).map(c => [c.key, +(((c.s % ${LAP}) + ${LAP}) % ${LAP}).toFixed(2), c.kind])`);
  const same = pa.length >= 3 && JSON.stringify(pa) === JSON.stringify(pb);
  t.check("both screens: the same cars at the same lap metres (a lap apart, same place)", same, JSON.stringify({ n: pa.length, a: pa.slice(0, 4), b: pb.slice(0, 4) }));
  // the clocks agree (both measured against the relay) within a few frames' worth
  // (both pages run on this machine: each one's world clock minus its own Date.now() is the same offset when they agree)
  const dc = await B.game(`ctx.worldClock.now() - Date.now()`) - await g(`ctx.worldClock.now() - Date.now()`);
  t.check("the two screens' world clocks agree (≤ 150 ms)", Math.abs(dc) < 150, `${Math.round(dc)} ms`);
  // each screen's live cars sit where the clock says (a held car aside)
  for (const [P, nm] of [[g, "A"], [c => B.game(c), "B"]]) {
    const live = await P(LIVE);
    const bad = live.filter(c => !c.held && Math.abs(c.s - (c.u + c.dir * c.v * c.at / 1000)) > 0.5);
    t.check(`${nm}: every live shared car sits where the world clock puts it`, live.length >= 3 && !bad.length, JSON.stringify({ n: live.length, bad: bad.slice(0, 3) }));
  }
  // ── OTHER LAP ──
  t.check("A sees B — a lap away at the same lap metre is the same place", await A.until(`Object.values(${S}.peers).some(p => p.onScreen && p.w && p.w.z === "")`, "A sees B (other lap)", 60000),
    JSON.stringify(await g(`Object.values(${S}.peers).map(p => ({ rel: Math.round(p.rel), on: p.onScreen, ca: p.w && p.w.ca }))`)));
  // ── HOLD BACK: A stopped in the slow lane — the shared cars coming up behind her hold back instead of hitting her ──
  await g(`(window.__crashes = [], L3.on("crash", e => window.__crashes.push({ fault: e.fault, impact: +e.impact.toFixed(1), shared: !!(e.car && e.car.data && e.car.data.party) })), true)`);
  const held = await A.until(`[...ctx.party._debug.traffic.cars.values()].some(c => c.data.held && Math.abs(c.d - ctx.car.d) < 1 && (ctx.car.s - c.s) > 3 && (ctx.car.s - c.s) < 20)`, "A: a shared car holds back behind her", 90000);
  const cr = await g(`window.__crashes.filter(e => e.shared)`);
  t.check("a shared car never rear-ends her: it holds back behind her (this screen)", held && !cr.length, JSON.stringify({ held, crashes: cr.slice(0, 3) }));
  // ── OFFLINE ──
  await g(`(import("./js/core/save.js").then(m => m.shared.update(s => { s.mpAutoOff = true; })), true)`);
  const off = await A.until(`!ctx.party.worldRoad() && !ctx.traffic.shared`, "A offline: back to her own traffic", 60000);
  await A.frames(90);
  const a2 = await g(`({ spawned: ctx.traffic.cars.filter(c => c.data && c.data.spawned).length, shared: ctx.party._debug.traffic.cars.size, calls: L3.renderer.info.render.calls, cars: ctx.traffic.cars.length })`);
  t.check("offline → her own traffic again (the spawner's cars, no shared ones)", off && a2.shared === 0 && a2.spawned >= 1, JSON.stringify(a2));
  // the phone budget: about as many cars (and draws) online as her own traffic gives her
  console.log(`   PERF shared highway: online ${a1.cars} cars / ${a1.calls} calls · offline ${a2.cars} cars / ${a2.calls} calls`);
  t.check("the shared traffic is no busier than a solo run's (≤ 16 cars in range)", a1.cars <= 16, JSON.stringify({ online: a1, offline: a2 }));
}
