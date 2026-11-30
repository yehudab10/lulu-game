// 🔁 THE ENDLESS HIGHWAY'S SEAM, two players (ci/looproad's multiplayer half — the ci/friends agent): at the seam a player's road
// metre s jumps by a whole LAP (the same lap metre = the same place). Two real pages on the LOCAL relay (never production):
//   EVERYONE  A drives across the seam while B watches → B draws A gliding on (no warp reset, no jump), in the same place room;
//             then B's own s shifts while A drives beside her → A is still drawn right beside B
//   FRIENDS   the same in one 🌍 Free Roam (party/remote.js): no poof / snap on the watcher, the friend drawn beside her after
//             either one shifts; the shared traffic around B is still there after B's shift (moved onto her lap, not lost)
// Until ci/looproad's world shift is on main this test makes the jump itself (shift(): s ± LAP + the lap copy's spot); once it
// is, SHIFT = the real one (ctx.world.lapShift) when it's there.
const { startRelay, guestPage, hostPage, setWallCap, waitOn } = require("../lib/party3d.js");
let relay = null;
const PORT = 30000 + ((process.pid + 11) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,atmos,together,banter,law&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const LAP = 16000;
const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: "lapseam",
  fast: false,          // (two relay pages: a real performance.now — the party clock and the world clock run on it)
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("lapseam threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const PLACE = (s, d) => `(() => { const p = ctx.world.road.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; ctx.world.prebuild && ctx.world.prebuild(${s}); return true; })()`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
const DRIVE = v => `(ctx.banter && (ctx.banter.autopilot = { d: ctx.car.d, speed: ${v} }), true)`;
// the seam: s by `by` (± LAP), her car onto that lap's copy of the same spot, moving on at the same speed
const SHIFT = by => `(() => { const c = ctx.car, r = ctx.world.road, v = Math.hypot(c.vx, c.vz), s = c.s + ${by}, d = c.d;
    if (ctx.world.lapShift) { ctx.world.lapShift(${by}); return "real"; }
    if (ctx.world.prebuild) ctx.world.prebuild(s);
    const p = r.point(s, d, {}); c.place(p.x, p.z, p.h); c.s = s; c.d = d; c.vx = Math.sin(p.h) * v; c.vz = Math.cos(p.h) * v; c.vF = v;
    ctx.cam && ctx.cam.snap && ctx.cam.snap(); return "sim"; })()`;
// where THIS screen draws the other player (EVERYONE: the ghost; FRIENDS: the party's remote car) + her own spot
const SEEN_MP = `(() => { const p = Object.values(${S}.peers).find(p => p.onScreen && Number.isFinite(p.drawnX)); return p ? { x: p.drawnX, z: p.drawnZ, mx: ctx.car.pos.x, mz: ctx.car.pos.z, t: performance.now() } : null; })()`;
const SEEN_PT = uid => `(() => { const rc = ctx.party.remoteCar(${JSON.stringify(uid)}); return rc && rc.shown ? { x: rc.x, z: rc.z, mx: ctx.car.pos.x, mz: ctx.car.pos.z, t: performance.now(), snaps: (rc.trace || []).filter(e => e.snap).length } : null; })()`;

/** Watch `who` on page P for n samples while `act` runs on the other page after k samples → { worst step (m), worst / mean
 *  distance to the watcher, samples }. A step is judged against her speed (≤ v·dt + 3 m). */
async function watch(P, code, n, k, act, v) {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (i === k && act) await act();
    out.push(await P.game(code));
    await P.frames(3);
  }
  const got = out.filter(Boolean);
  let worst = 0, far = 0;
  for (let i = 1; i < got.length; i++) {
    const a = got[i - 1], b = got[i], dt = Math.max(0.016, (b.t - a.t) / 1000);
    // (her step on the watcher's screen, minus the watcher's own frame shift when the watcher is the one who shifted)
    const own = Math.hypot(b.mx - a.mx, b.mz - a.mz) > 60 ? [b.mx - a.mx, b.mz - a.mz] : [0, 0];
    const step = Math.hypot(b.x - a.x - own[0], b.z - a.z - own[1]);
    worst = Math.max(worst, step - v * dt);
  }
  for (const s of got) far = Math.max(far, Math.hypot(s.x - s.mx, s.z - s.mz));
  return { worst: +worst.toFixed(1), far: +far.toFixed(1), n: got.length };
}

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  // a lap in: A just past metre LAP + 40 going DOWN the lap toward the seam would cross it; we cross it the other way round
  // with the jump itself (the geometry is the same either side: the same lap metre)
  const S0 = LAP + 120;
  await g(HOLD); await g(PLACE(S0, 5.25));
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online", 90000)) return;
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  await B.game(HOLD); await B.game(PLACE(S0 + 10, 1.75));
  await B.until(`${S}.connected`, "B: online", 90000);
  // both crawling along side by side at 6 m/s
  await g(DRIVE(6)); await B.game(DRIVE(6));
  if (!await B.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "B draws A", 60000)) return;
  const room0 = [await g(`ctx.mp.placeRoom`), await B.game(`ctx.mp.placeRoom`)];
  t.check("both in one place room near the seam", !!room0[0] && room0[0] === room0[1], JSON.stringify(room0));

  // ── EVERYONE: A crosses (her s − LAP), B watches ──
  const u0 = await B.game(`${S}.lapUnwraps | 0`);
  let how = "";
  const wA = await watch(B, SEEN_MP, 40, 10, async () => { how = await g(SHIFT(-LAP)); }, 6);
  const u1 = await B.game(`${S}.lapUnwraps | 0`);
  console.log(`   EVERYONE · A shifts (${how}): on B's screen worst step over her speed ${wA.worst} m · farthest from B ${wA.far} m · ${wA.n} samples · unwraps ${u0}→${u1}`);
  t.check("🔁 A crosses the seam → B sees her drive on: no jump, still beside her", wA.n >= 30 && wA.worst <= 3 && wA.far < 40, JSON.stringify(wA));
  t.check("…her track carried over a LAP on B's screen (no warp reset)", u1 > u0, `${u0} → ${u1}`);
  t.check("…the same place room after the jump (rooms go by the lap metre)", (await g(`ctx.mp.placeRoom`)) === room0[0], String(await g(`ctx.mp.placeRoom`)));
  // ── EVERYONE: B crosses while A drives on ──
  const wB = await watch(B, SEEN_MP, 40, 10, async () => { await B.game(SHIFT(-LAP)); }, 6);
  console.log(`   EVERYONE · B shifts: A on B's screen worst ${wB.worst} m · farthest ${wB.far} m · ${wB.n} samples`);
  t.check("🔁 B crosses the seam herself → A is still drawn right beside her", wB.n >= 30 && wB.worst <= 3 && wB.far < 40, JSON.stringify(wB));

  // ── FRIENDS: the same in one 🌍 Free Roam ──
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await A.until(`ctx.party.activity && ctx.party.activity.k === "roam" && ctx.party.isHost`, "A: Free Roam", 60000)) return;
  const code = await g(`ctx.party.code`), uA = await g(`ctx.party.uid`);
  await B.game(`(ctx.party.join(${JSON.stringify(code)}, { with: ${JSON.stringify(uA)} }), true)`);
  if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "B joins A's Free Roam", 120000)) return;
  // (the join is a teleport by her: side by side again, crawling)
  const sA = await g(`ctx.car.s`);
  await B.game(HOLD); await B.game(PLACE(Math.round(sA) + 10, 1.75)); await B.game(DRIVE(6)); await g(DRIVE(6));
  if (!await B.until(`(rc => !!rc && rc.shown)(ctx.party.remoteCar(${JSON.stringify(uA)}))`, "B draws her friend A", 60000)) return;
  await B.game(`(ctx.party.remoteCar(${JSON.stringify(uA)}).trace = [], true)`);
  const pu0 = await B.game(`import("./js/features/party/net.js").then(m => m.N.lapUnwraps | 0)`);
  const fA = await watch(B, SEEN_PT(uA), 40, 10, async () => { await g(SHIFT(LAP)); }, 6);
  const pu1 = await B.game(`import("./js/features/party/net.js").then(m => m.N.lapUnwraps | 0)`);
  const snapsA = await B.game(`(ctx.party.remoteCar(${JSON.stringify(uA)}).trace || []).filter(e => e.snap).length`);
  console.log(`   FRIENDS · A shifts: on B's screen worst ${fA.worst} m · farthest ${fA.far} m · snaps ${snapsA} · unwraps ${pu0}→${pu1}`);
  t.check("🔁 👯 her friend crosses the seam → B sees her drive on beside her (no poof, no snap, no 16 km jump)", fA.n >= 30 && fA.worst <= 3 && fA.far < 40 && snapsA === 0, JSON.stringify({ fA, snapsA }));
  t.check("…her friend's track was carried over a LAP (party/net.js)", pu1 > pu0, `${pu0} → ${pu1}`);
  const cars0 = await B.game(`ctx.party._debug.traffic.cars.size`);
  const fB = await watch(B, SEEN_PT(uA), 40, 10, async () => { await B.game(SHIFT(LAP)); }, 6);
  await B.frames(20);
  const tr = await B.game(`(() => { const T = ctx.party._debug.traffic; return { n: T.cars.size, moved: T.lapMoves | 0, near: [...T.cars.values()].filter(c => Math.abs(c.s - ctx.car.s) < 400).length }; })()`);
  console.log(`   FRIENDS · B shifts: A on B's screen worst ${fB.worst} m · farthest ${fB.far} m · traffic ${cars0} → ${JSON.stringify(tr)}`);
  t.check("🔁 👯 B crosses the seam herself → her friend is still drawn right beside her", fB.n >= 30 && fB.worst <= 3 && fB.far < 40, JSON.stringify(fB));
  t.check("…and the shared traffic came with her (moved onto her lap, not lost)", tr.near >= Math.min(2, cars0), JSON.stringify({ cars0, tr }));
}
