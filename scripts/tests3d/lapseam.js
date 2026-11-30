// 🔁 FRIENDS ACROSS METRE 0 (ci/looproad: the highway has no start — it carries on below metre 0; this is the 👯 half, the
// ci/friends agent's — looproad2 does the same for strangers). Two real pages in one 🌍 Free Roam on the LOCAL relay:
//   ACROSS   A and B drive up through metre 0 from 100 m below, side by side → each screen draws the other where she really is
//            (party/remote.js — no clamp at 0, no snap / poof), on both sides of 0
//   BELOW    the shared traffic + the world's road plan go on below 0 (party/traffic.js slots, roadevents/party.js chunks)
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 30000 + ((process.pid + 11) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,atmos,together,banter,law,roadevents&mpurl=${encodeURIComponent(url)}`;

module.exports = {
  name: "lapseam",
  fast: false,          // (two relay pages: a real performance.now — the party clock runs on it)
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

const PLACE = (s, d) => `(() => { const p = ctx.world.road.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; ctx.world.prebuild && ctx.world.prebuild(${s}); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
const DRIVE = v => `(ctx.banter && (ctx.banter.autopilot = { d: ctx.car.d, speed: ${v} }), true)`;
const ME = `({ x: ctx.car.pos.x, z: ctx.car.pos.z, s: ctx.car.s, v: Math.hypot(ctx.car.vx, ctx.car.vz) })`;
const SEEN = uid => `(() => { const rc = ctx.party.remoteCar(${JSON.stringify(uid)}); return rc && rc.shown ? { x: rc.x, z: rc.z, s: rc.s, snaps: (rc.trace || []).filter(e => e.snap).length } : null; })()`;

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`["playing", "footRun"].includes(__lulu3d.state)`, "A: her run starts", 120000)) return;
  await g(`(ctx.foot && ctx.foot.active && ctx.foot.end("test"), L3.state !== "playing" && L3.setState("playing"), true)`);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await A.until(`ctx.party.activity && ctx.party.activity.k === "roam" && ctx.party.isHost && ctx.state === "playing"`, "A: Free Roam", 120000)) return;
  const code = await g(`ctx.party.code`), uA = await g(`ctx.party.uid`);
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, `${Q(URL)}&party=${code}&with=${uA}`);
  pages.push(B);
  if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "B joins A's Free Roam", 240000)) return;
  const uB = await B.game(`ctx.party.uid`);
  t.check("the road goes on below metre 0 here (ci/looproad)", await g(`(p => Number.isFinite(p.x) && Number.isFinite(p.z))(ctx.world.road.point(-300, 1.75, {}))`));

  // ── ACROSS: both below 0, side by side, driving up through it ──
  await g(HOLD); await B.game(HOLD);
  // (a join's "beside her friend" teleport can land a moment after this on a slow box: place again until both are below 0)
  for (let i = 0; i < 8; i++) {
    await g(PLACE(-120, 1.75)); await B.game(PLACE(-100, 5.25));
    await A.frames(20); await B.frames(20);
    if ((await g(`ctx.car.s`)) < -60 && (await B.game(`ctx.car.s`)) < -60) break;
  }
  for (const [P, o] of [[B, uA], [A, uB]]) if (!await P.until(`(rc => !!rc && rc.shown)(ctx.party.remoteCar(${JSON.stringify(o)}))`, `${P.label} draws her friend below 0`, 60000)) return;
  await B.game(`(ctx.party.remoteCar(${JSON.stringify(uA)}).trace = [], true)`);
  await g(`(ctx.party.remoteCar(${JSON.stringify(uB)}).trace = [], true)`);
  await g(DRIVE(9)); await B.game(DRIVE(9));
  // every half-second: where B draws A vs where A really is (and back) — the gap is at most the render delay's worth
  const rows = [];
  for (let i = 0; i < 260; i++) {
    const [a, b, aOnB, bOnA] = await Promise.all([g(ME), B.game(ME), B.game(SEEN(uA)), g(SEEN(uB))]);
    rows.push({ sa: Math.round(a.s), sb: Math.round(b.s), eB: aOnB ? +Math.hypot(aOnB.x - a.x, aOnB.z - a.z).toFixed(1) : null, eA: bOnA ? +Math.hypot(bOnA.x - b.x, bOnA.z - b.z).toFixed(1) : null, v: +Math.max(a.v, b.v).toFixed(1) });
    if (a.s > 80 && b.s > 80) break;
    await A.frames(6);
  }
  const below = rows.filter(r => r.sa < -20 && r.sb < -20), above = rows.filter(r => r.sa > 20 && r.sb > 20);
  const worst = rs => rs.reduce((m, r) => Math.max(m, r.eA == null ? 99 : r.eA, r.eB == null ? 99 : r.eB), 0);
  const snaps = [await B.game(SEEN(uA)), await g(SEEN(uB))].map(x => (x ? x.snaps : -1));
  console.log(`   ACROSS: ${rows.length} samples · below 0: ${below.length} (worst ${worst(below)} m) · above: ${above.length} (worst ${worst(above)} m) · snaps ${snaps} · from ${JSON.stringify(rows[0])} to ${JSON.stringify(rows[rows.length - 1])}`);
  t.check("🔁 👯 both crossed metre 0 driving (from below to above)", below.length >= 3 && above.length >= 3, JSON.stringify({ first: rows[0], last: rows[rows.length - 1] }));
  t.check("🔁 👯 below metre 0 each screen draws her friend where she really is (≤ 12 m: the render delay)", below.length >= 3 && worst(below) <= 12, JSON.stringify(below.slice(0, 6)));
  t.check("🔁 👯 …and above it, after the crossing — no clamp at 0, no snap / poof", above.length >= 3 && worst(above) <= 12 && snaps.every(n => n === 0), JSON.stringify({ snaps, rows: above.slice(0, 6) }));

  // ── BELOW: the shared traffic + the world's road plan go on below 0 ──
  const tr = await g(`(() => { const T = ctx.party._debug; const a = T.trafficAt(Math.round(ctx.party.clock()), -2000, -200), b = T.trafficAt(Math.round(ctx.party.clock()), 200, 2000); return { below: a.length, above: b.length }; })()`).catch(() => null);
  const ev = await g(`(() => { const P = ctx.party.road; if (!P || !P.slot) return null; let n = 0; for (let k = -40; k < 0; k++) if (P.slot(k)) n++; return n; })()`).catch(() => null);
  console.log(`   BELOW: shared traffic ${JSON.stringify(tr)} · the road plan's big things in the 40 chunks below 0: ${ev}`);
  if (tr) t.check("🔁 the shared traffic's conveyor runs below metre 0 like above it", tr.below > 0 && tr.above > 0, JSON.stringify(tr));
  if (ev != null) t.check("🔁 the road plan plans the chunks below metre 0 too (Free Roam has no start)", ev > 0, String(ev));
}
