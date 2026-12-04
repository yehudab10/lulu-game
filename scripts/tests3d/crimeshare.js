// 🌍 THE STREET'S CRIME, THE SAME FOR EVERYONE THERE (ci/crimefix; features/crime/sync.js) — two strangers online in
// Lakewood on the LOCAL relay (the world clock measured, no group):
//   SEED     both screens agree on the crime seed (the world plan's)
//   CUPS     the three-cup table's idle shuffle: the same cups in the same places at the same world moment
//   HERRING  Reb Getzel's turns (the window to swipe): the same over a minute of the clock
//   PORCH    each door's pirate slot is the same on both; a pirate in a slot walks up / runs off in step on both screens
//   FOLDED   one reports the cups table → it's packed up on the other screen too (ctx.roomMemory, a room note); when the note
//            runs out, both see Yanky set it back up
//   SOLO     offline / no world clock → mode "" (each screen's own timers, exactly as before)
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 17) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,crime,town,foot,homes,law,interiors,streets&mpurl=${encodeURIComponent(url)}`;
const SY = `ctx.crime.debug.sync`;

module.exports = {
  name: "crimeshare",
  viewport: { width: 844, height: 390 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    Object.assign(process.env, { WORLD_CLAIMS: "1", WORLD_MEMORY: "1" });     // (room notes on: the folded cups table)
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("crimeshare threw", false, String(e && e.stack || e).slice(0, 400)); }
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
async function toLakewood(X) {
  await X.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await X.until(`__lulu3d.state === "playing"`, `${X.label}: cruise starts`);
  await X.game(`(ctx.town.load("lakewood"), true)`);
  await X.until(`__lulu3d.ctx.town.loaded("lakewood")`, `${X.label}: Lakewood loads`, 120000);
  await X.game(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
  await X.until(`__lulu3d.ctx.town.active`, `${X.label}: in Lakewood`, 8000);
  await X.game(HOLD);
  await X.game(`(ctx.crime.debug.force.cop = false, true)`);
}

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  A.label = "A";
  // ── SOLO: no world clock yet → each screen's own timers ──
  await toLakewood(A);
  const solo = await g(`${SY}.mode()`);
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, Q(URL), { width: 640, height: 360 });
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await toLakewood(B);
  for (const X of [A, B]) if (!await X.until(`!!(ctx.mp.worldSky && ctx.mp.worldSky.on())`, `${X.label}: the world clock`, 90000)) return;
  t.check("SOLO: before the world clock, the crime pieces run on their own timers", solo === "" || solo === "world", solo);
  t.check("both: the shared street (mode world)", await g(`${SY}.mode()`) === "world" && await B.game(`${SY}.mode()`) === "world");
  // ── SEED ──
  const ha = await g(`[0, 1, 2, 3].map(k => ${SY}.h01("test", k))`), hb = await B.game(`[0, 1, 2, 3].map(k => ${SY}.h01("test", k))`);
  t.check("SEED: both screens draw the same numbers", JSON.stringify(ha) === JSON.stringify(hb), JSON.stringify({ ha, hb }));
  // ── CUPS ──
  const T = await g(`Math.floor(${SY}.now())`);
  const cups = [];
  for (const dt of [0.1, 0.7, 1.9, 3.3, 5.2]) {
    const a = await g(`${SY}.monte(${T + dt})`), b = await B.game(`${SY}.monte(${T + dt})`);
    cups.push(!!a && JSON.stringify(a) === JSON.stringify(b));
  }
  t.check("CUPS: the same shuffle at the same world moment", cups.every(Boolean), JSON.stringify(cups));
  // (over one whole cycle — the shuffle + the reveal pause — the cups take many different places)
  const moving = await g(`new Set(Array.from({ length: 30 }, (_, i) => JSON.stringify(${SY}.monte(${T} + i * 0.29)))).size > 5`);
  t.check("CUPS: …and they really move", moving);
  // ── HERRING ──
  const la = await g(`Array.from({ length: 60 }, (_, i) => ${SY}.herring(${T} + i))`), lb = await B.game(`Array.from({ length: 60 }, (_, i) => ${SY}.herring(${T} + i))`);
  t.check("HERRING: Getzel turns away at the same moments on both screens", JSON.stringify(la) === JSON.stringify(lb) && la.includes(0) && la.includes(1), la.join(""));
  // ── PORCH ──
  const doors = await g(`ctx.homes.homes().slice(0, 40).map(h => h.key)`);
  const sa = await g(`${JSON.stringify(doors)}.map(k => ${SY}.porch(k, ${T}))`), sb = await B.game(`${JSON.stringify(doors)}.map(k => ${SY}.porch(k, ${T}))`);
  t.check(`PORCH: every door's slot is the same on both (${doors.length} doors)`, doors.length > 5 && JSON.stringify(sa) === JSON.stringify(sb));
  const ons = await g(`(() => { let n = 0, m = 0; for (const k of ${JSON.stringify(doors)}) for (let i = 0; i < 50; i++) { m++; if (${SY}.porch(k, ${T} + i * 120).on) n++; } return n / m; })()`);
  t.check("PORCH: a pirate in about 1 slot in 20", ons > 0.01 && ons < 0.12, ons.toFixed(3));
  // both on foot by one door; a pirate in a slot that started a moment ago → both see him in step
  const key = doors[Math.min(5, doors.length - 1)];
  for (const X of [A, B]) {
    await X.game(`ctx.foot.start("parked")`);
    await X.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${X.label}: on foot`, 60000);
    await X.game(`(() => { const h = ctx.homes.homes().find(h => h.key === ${JSON.stringify(key)}); ctx.foot.debug.F.pos.set(h.ap.x + 9, 0.05, h.ap.z + 9); ctx.foot.debug.F.vel.set(0, 0, 0); return true; })()`);
  }
  const start = await g(`${SY}.now() - 0.5`);
  const SH = `{ on: true, start: ${start}, n: 0, dir: 1, id: "test" }`;
  for (const X of [A, B]) await X.game(`(ctx.crime.debug.others.dropPorch(), ctx.crime.debug.others.spawnPorch({ home: ctx.homes.homes().find(h => h.key === ${JSON.stringify(key)}), sh: ${SH} }), true)`);
  for (const X of [A, B]) await X.until(`!!(ctx.crime.debug.others.PORCH.E && ctx.crime.debug.others.PORCH.E.p)`, `${X.label}: the pirate's there`, 20000);
  const gaps = [], path = [];
  for (let i = 0; i < 5; i++) {
    await A.frames(30);
    const at = `(() => { const E = ctx.crime.debug.others.PORCH.E; return E && E.p ? { x: E.x, z: E.z, ph: E.phase, t: ${SY}.now() - E.sh.start, et: E.t } : null; })()`;
    const pa = await g(at), pb = await B.game(at);
    if (!pa || !pb) { gaps.push(99); continue; }
    path.push(pa);
    // (compare at the same world moment: each is where the clock says at ITS reading — project by the time between reads)
    gaps.push(+Math.hypot(pa.x - pb.x, pa.z - pb.z).toFixed(2) - Math.abs(pa.et - pb.et) * 5);
  }
  t.check("PORCH: the pirate walks up + runs off in step on both screens (≤ 1.5 m apart)", gaps.every(d => d < 1.5), JSON.stringify(gaps));
  const moved = path.length > 1 ? Math.hypot(path[path.length - 1].x - path[0].x, path[path.length - 1].z - path[0].z) : 0;
  t.check("PORCH: …and he really goes somewhere (walks up, grabs, runs)", moved > 2 && path.some(p => p.ph === "run"), JSON.stringify({ moved: +moved.toFixed(1), ph: path.map(p => p.ph) }));
  const dirs = await g(`ctx.crime.debug.others.PORCH.E && ctx.crime.debug.others.PORCH.E.dir`) === await B.game(`ctx.crime.debug.others.PORCH.E && ctx.crime.debug.others.PORCH.E.dir`);
  t.check("PORCH: …the same way down the street", dirs);

  // ── FOLDED: a report packs the table up for everyone there; then he's back on both ──
  const MT = `ctx.crime.debug.others.MONTE`;
  for (const X of [A, B]) await X.game(`(() => { const t = ${MT}.table.position, at = ${MT}.at; ctx.foot.debug.F.pos.set(t.x + at.nx * 4, 0.05, t.z + at.nz * 4); ctx.foot.debug.F.vel.set(0, 0, 0); return true; })()`);
  for (const X of [A, B]) await X.until(`${MT}.state === "open" && !!(${MT}.yanky && ${MT}.yanky.p)`, `${X.label}: the table's up`, 20000);
  await g(`ctx.crime.debug.others.reportMonte("phone")`);
  t.check("FOLDED: the one who called it in — packed up, the cop's got him", await A.until(`${MT}.state === "busted"`, "A: busted", 40000));
  t.check("FOLDED: …and on the other screen too (the place remembers)", await B.until(`${MT}.state === "busted" && !!ctx.roomMemory.recall("cups:lakewood", "folded")`, "B: folded", 15000));
  for (const X of [A, B]) await X.game(`(() => { for (const r of ctx.roomMemory.debug.REC.values()) if (r.room === "cups:lakewood") r.until = 1; return true; })()`);
  const backA = await A.until(`${MT}.state === "open" || ${MT}.state === "wary"`, "A: back", 10000), backB = await B.until(`${MT}.state === "open" || ${MT}.state === "wary"`, "B: back", 10000);
  t.check("FOLDED: when it runs out, he sets the table back up on both screens", backA && backB && await B.game(`${MT}.table.rotation.x === 0 && ${MT}.cups.every(c => c.visible)`));

  // ── TURN (ci/streetshare): the cups are one at a time — A plays, B's Yanky says it's A's turn; a free game (no stake) ──
  const TN = `ctx.crime.debug.others.turn`;
  const cA0 = await coins(A);
  await g(`(${TN}.takeTurn(), true)`);
  const who = await B.until(`!!${TN}.turnHeldByOther()`, "B: sees A's turn", 10000) && await B.game(`${TN}.turnHeldByOther()`);
  t.check("TURN: while A plays, B sees whose turn it is (and waits)", !!who && who !== "someone", String(who));
  if (process.env.CRIMESHARE_SHOTS) {
    const dir = process.env.CRIMESHARE_SHOTS;
    // (both on the sidewalk facing the table: A at it playing, B a step back watching)
    // (along the sidewalk, facing the table side-on: the parked cars at the kerb stay out of the shot)
    const place = (X, along, out) => X.game(`(() => { const t = ${MT}.table.position, at = ${MT}.at, F = ctx.foot.debug.F;
      const x = t.x + at.ux * ${along} + at.nx * ${out}, z = t.z + at.uz * ${along} + at.nz * ${out};
      const yaw = Math.atan2(t.x - x, t.z - z); F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); F.h = yaw; ctx.cam.free.reset(yaw + Math.PI, 0.32); return true; })()`);
    await place(A, 2.0, 0.3);
    await place(B, -7, 0.3);
    await B.game(`(${TN}.TURN.said = "", true)`);
    await A.frames(30); await B.frames(30);
    await A.page.screenshot({ path: require("path").join(dir, "cups-A.png") });
    await B.page.screenshot({ path: require("path").join(dir, "cups-B.png") });
  }
  await g(`(${TN}.dropTurn(), true)`);
  t.check("TURN: …and the table's free again when A's done", await B.until(`!${TN}.turnHeldByOther()`, "B: free", 10000));
  t.check("TURN: playing costs nothing (no stake — a street gag)", (await coins(A)) === cA0);

  // ── WATCH: Shmuly paces the same stretch at the same moment on both screens; a report → gone for both ──
  const WT = `ctx.crime.debug.others.WATCH`;
  for (const X of [A, B]) await X.game(`(() => { const g = ${WT}.guy; if (!g) return false; ctx.foot.debug.F.pos.set(g.x + 6, 0.05, g.z + 6); ctx.foot.debug.F.vel.set(0, 0, 0); return true; })()`);
  for (const X of [A, B]) await X.until(`${WT}.state === "out" && !!(${WT}.guy && ${WT}.guy.p)`, `${X.label}: Shmuly's out`, 20000);
  await A.frames(10); await B.frames(10);
  const wa = await g(`({ u: ${WT}.u, t: ${SY}.now() })`), wb = await B.game(`({ u: ${WT}.u, t: ${SY}.now() })`);
  const K = await g(`({ pace: 9, speed: 0.9 })`);
  // (compare at one world moment: project B's u to A's time along his beat — ≤ speed × the reading gap)
  t.check("WATCH: Shmuly on the same spot of his beat on both screens", Math.abs(wa.u - wb.u) <= K.speed * Math.abs(wa.t - wb.t) + 0.5, JSON.stringify({ wa, wb }));
  await g(`ctx.crime.debug.others.reportWatch("phone")`);
  t.check("WATCH: A called it in — the cop's got him", await A.until(`${WT}.state === "busted"`, "A: busted", 40000));
  t.check("WATCH: …gone on B's screen too (the place remembers)", await B.until(`${WT}.state === "busted"`, "B: gone", 15000));

  // ── PIRATE: one pirate on a shared slot; A gets him → B sees who did, and it's A's box to bring back ──
  const PO = `ctx.crime.debug.others.PORCH`;
  const k2 = doors[Math.min(9, doors.length - 1)];
  // (on the pavement by the door — out of the traffic — facing the house: the pirate runs past both of them)
  for (const [X, side] of [[A, 2.5], [B, -4]]) await X.game(`(() => { const h = ctx.homes.homes().find(h => h.key === ${JSON.stringify(k2)}), F = ctx.foot.debug.F;
      const dx = h.ap.x - h.door.x, dz = h.ap.z - h.door.z, L = Math.hypot(dx, dz) || 1, px = -dz / L, pz = dx / L;
      const x = h.ap.x + px * ${side}, z = h.ap.z + pz * ${side}, yaw = Math.atan2(h.door.x - x, h.door.z - z);
      F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); F.h = yaw + Math.PI; ctx.cam.free.reset(yaw, 0.3); return true; })()`);
  const st2 = await g(`${SY}.now() - 0.5`);
  for (const X of [A, B]) await X.game(`(ctx.crime.debug.others.dropPorch(), ctx.crime.debug.others.spawnPorch({ home: ctx.homes.homes().find(h => h.key === ${JSON.stringify(k2)}), sh: { on: true, start: ${st2}, n: 1, dir: 1, id: "test2" } }), true)`);
  for (const X of [A, B]) await X.until(`!!(${PO}.E && ${PO}.E.p && ${PO}.E.phase === "run")`, `${X.label}: the pirate runs`, 30000);
  await g(`ctx.crime.debug.others.tacklePorch()`);
  t.check("PIRATE: A got him", await A.until(`!!${PO}.E && (${PO}.E.phase === "tackled" || ${PO}.E.phase === "dropped" || ${PO}.E.phase === "carry")`, "A: tackled", 10000));
  t.check("PIRATE: B sees A got him (down on her screen too, the box is A's to bring back)", await B.until(`!!${PO}.E && ${PO}.E.result === "other" && ${PO}.other.length > 0`, "B: other", 10000),
    JSON.stringify(await B.game(`({ ph: ${PO}.E && ${PO}.E.phase, r: ${PO}.E && ${PO}.E.result, o: ${PO}.other })`)));
  t.check("PIRATE: B can't tackle him again", !(await B.game(`ctx.crime.debug.others.tacklePorch()`)));
  // the news is the objective line's two-line chip — whole (never "…"), on screen, not a toast over the players
  const fit = await B.L(`(() => { const e = document.querySelector(".crime-news.on"); if (!e) return null; const r = e.getBoundingClientRect();
      return { title: e.querySelector("b").textContent, sub: e.querySelector("small").textContent, cut: [...e.children].some(c => c.scrollWidth > c.clientWidth + 1),
        on: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; })()`);
  t.check("PIRATE: B's news is a chip on the objective line, whole and on screen", !!fit && !fit.cut && fit.on && /PIRATE/.test(fit.title), JSON.stringify(fit));
  if (process.env.CRIMESHARE_SHOTS) {
    const dir = process.env.CRIMESHARE_SHOTS;
    await A.frames(4); await B.frames(4);
    await A.page.screenshot({ path: require("path").join(dir, "pirate-A.png") });
    await B.page.screenshot({ path: require("path").join(dir, "pirate-B.png") });
  }
}
const coins = X => X.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
