// 🔁 NO START, NO END — TWO PLAYERS (ci/looproad): two strangers online on the shared highway drive through metre 0 in
// opposite directions (A up from below it, B down from above it). Each screen draws the other where she really is —
// before, at and after the seam (the peer's lap-relative s lands on the road below 0 like anywhere) — and neither run
// resets. Waits are in GAME frames (scripts/lib/party3d.js).
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 29) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,town,exits,law&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;

module.exports = {
  name: "looproad2",
  viewport: { width: 640, height: 360 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("looproad2 threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).join(" | ")); try { await p.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

// put her on her lane at s, facing `dir`, rolling at 22 m/s
const PUT = (s, dir) => `(() => { const d = ${dir > 0 ? 1.75 : -1.75}, p = ctx.world.road.point(${s}, d, {}); const h = ${dir > 0} ? p.h : p.h + Math.PI; ctx.car.place(p.x, p.z, h); ctx.car.s = ${s}; ctx.car.d = d; ctx.car.vx = Math.sin(h) * 22; ctx.car.vz = Math.cos(h) * 22; ctx.car.vF = 22; ctx.world.prebuild(${s}); return true; })()`;
// keep her on her lane (cruise control: the road's heading, the speed), wherever she's got to
const KEEP = dir => `(() => { const c = ctx.car, d = ${dir > 0 ? 1.75 : -1.75}, n = ctx.world.road.nearest(c.pos.x, c.pos.z, c.s, {}), p = ctx.world.road.point(n.s, d, {}); const h = ${dir > 0} ? p.h : p.h + Math.PI; c.place(p.x, p.z, h); c.s = n.s; c.d = d; c.vx = Math.sin(h) * 22; c.vz = Math.cos(h) * 22; c.vF = 22; ctx.G.invT = 999; return { s: c.s, x: c.pos.x, z: c.pos.z }; })()`;
const SEEN = `(() => { const p = Object.values(${S}.peers).find(q => q.onScreen && typeof q.ws === "number"); return p ? { x: p.ws, z: p.wd } : null; })()`;

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  A.label = "A";
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  await g(HOLD);
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  await B.game(HOLD);
  for (const [P, l] of [[A, "A"], [B, "B"]]) if (!await P.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, `${l}: online`, 90000)) return;
  await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; for (const n of ["run:start", "run:end"]) m.on(n, () => __ev.push(n)); })`);
  await B.game(`(window.__ev = [], import("./js/core/ctx.js").then(m => { for (const n of ["run:start", "run:end"]) m.on(n, () => __ev.push(n)); }), true)`);

  // A below metre 0 going UP, B above it going DOWN — 260 m either side, on their own lanes
  await g(PUT(-260, 1)); await B.game(PUT(260, -1));
  await A.frames(30); await B.frames(30);
  const rows = [];
  for (let i = 0; i < 40; i++) {
    const a = await g(KEEP(1)); await A.frames(8);
    const b = await B.game(KEEP(-1)); await B.frames(8);
    const aSeesB = await g(SEEN), bSeesA = await B.game(SEEN);
    const bNow = await B.game(`({ s: ctx.car.s, x: ctx.car.pos.x, z: ctx.car.pos.z })`), aNow = await g(`({ s: ctx.car.s, x: ctx.car.pos.x, z: ctx.car.pos.z })`);
    rows.push({ aS: Math.round(aNow.s), bS: Math.round(bNow.s),
      ab: aSeesB ? +Math.hypot(aSeesB.x - bNow.x, aSeesB.z - bNow.z).toFixed(1) : null,
      ba: bSeesA ? +Math.hypot(bSeesA.x - aNow.x, bSeesA.z - aNow.z).toFixed(1) : null });
    if (aNow.s > 300 && bNow.s < -300) break;
  }
  const last = rows[rows.length - 1];
  console.log("   ROWS", JSON.stringify(rows.filter((r, i) => i % 4 === 0 || i === rows.length - 1)));
  t.check("both drive through metre 0 — A up past it, B down past it", last.aS > 150 && last.bS < -150, JSON.stringify(last));
  // (each screen draws the other from her last update, eased: within a car or two of where she really is, on the near side
  //  of the seam, at it and on the far side)
  const near = rows.filter(r => Math.abs(r.aS - r.bS) < 300);
  const seenAB = near.filter(r => r.ab != null), seenBA = near.filter(r => r.ba != null);
  t.check(`A draws B where B is, across the seam (${seenAB.length} of ${near.length} close-by moments drawn)`, seenAB.length >= near.length * 0.6 && seenAB.every(r => r.ab < 30), JSON.stringify(seenAB.slice(0, 8)));
  t.check(`B draws A where A is, across the seam (${seenBA.length} of ${near.length})`, seenBA.length >= near.length * 0.6 && seenBA.every(r => r.ba < 30), JSON.stringify(seenBA.slice(0, 8)));
  t.check("…drawn on both sides of metre 0", seenAB.some(r => r.bS < 0) && seenAB.some(r => r.bS > 0) && seenBA.some(r => r.aS < 0) && seenBA.some(r => r.aS > 0));
  const ea = await t.L(`window.__ev.slice()`), eb = await B.game(`window.__ev.slice()`);
  t.check("no run reset on either screen", !ea.length && !eb.length, JSON.stringify({ ea, eb }));
}
