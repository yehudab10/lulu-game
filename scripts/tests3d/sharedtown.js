// 🌍 ONE STREET FOR EVERYONE ONLINE (ci/sharedtowns) — two strangers online (the LOCAL relay, never production) in Midwood.
//   SAME PEOPLE   the townsfolk + the pizza line: the same model, colours and spot on both screens (the world seed)
//   SAME GEESE    the grazing flock's poses at the same world time agree (a pure function of the world clock)
//   SAME BIKES    the e-bikes' poses at the same world time agree; each screen's live bike sits where the clock says
//   SAME PORCHES  the homes crowd's porch sitters: the same homes, the same kinds
//   CAME ONLINE   a town entered offline re-seeds once the world clock is measured (the boot at home)
//   OFFLINE       Settings › Play online OFF → the street's life stops following the clock (the game as it was)
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap, clockSettled } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 11) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,homes,atmos,phone&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const TD = `ctx.town.debug`;

module.exports = {
  name: "sharedtown",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(6 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("sharedtown threw", false, String(e && e.stack || e).slice(0, 400)); }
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
const INTO = id => `(() => { if (ctx.town.active) return true; return ctx.town.enter({ town: "${id}", exitS: ctx.town.exitOf("${id}"), speed: 0 }); })()`;
const PORCHES = `(() => { const C = ctx.homes && ctx.homes.debug && ctx.homes.debug.CR; const peds = C ? C.peds : []; return peds.filter(p => p.kind === "porch").map(p => [p.home && p.home.id, p.type, p.look]).sort((a, b) => String(a).localeCompare(String(b))); })()`;

async function into(P, label, town) {
  await P.game(`(ctx.town.load("${town}"), true)`);
  if (!await P.until(`ctx.town.loaded("${town}")`, `${label}: ${town}'s models`, 120000)) return false;
  await P.game(INTO(town));
  return P.until(`ctx.town.active && ctx.town.id === "${town}" && ${TD}.LIFE.on`, `${label}: in ${town}`, 60000);
}

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  await g(HOLD);
  // ── CAME ONLINE: A walks into Midwood before the clock is measured, then goes online ──
  const early = await g(`!(ctx.mp.worldSky && ctx.mp.worldSky.on())`);
  if (!await into(A, "A", "midwood")) return;
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online, the world clock measured", 90000)) return;
  await A.frames(10);
  const lifeA = await g(`({ shared: ${TD}.S.lifeShared, people: ${TD}.LIFE.people.length, geese: ${TD}.LIFE.geese.length, bikes: ${TD}.LIFE.bikes.length })`);
  t.check(`A: the street is shared once the world clock is measured${early ? " (entered offline: re-seeded)" : ""}`, lifeA.shared && lifeA.people > 0, JSON.stringify(lifeA));

  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  await B.game(HOLD);
  await B.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "B: online", 90000);
  if (!await into(B, "B", "midwood")) return;
  await B.frames(10);

  // the two screens' world clocks agree (both pages run on this machine)
  await clockSettled(t.page); await clockSettled(B.page);   // (a few pings in + done slewing, in real time — see party3d.js)
  const dc = await B.game(`ctx.worldClock.now() - Date.now()`) - await g(`ctx.worldClock.now() - Date.now()`);
  t.check("the two screens' world clocks agree (≤ 150 ms)", Math.abs(dc) < 150, `${Math.round(dc)} ms`);

  // ── SAME PEOPLE / GEESE / BIKES at one world time (A's clock reading) ──
  const T0 = await g(`Math.round(ctx.worldClock.now())`);
  const sa = await g(`${TD}.sharedAt(${T0})`), sb = await B.game(`${TD}.sharedAt(${T0})`);
  t.check("both screens: the street is shared", sa.on && sb.on, JSON.stringify({ a: sa.on, b: sb.on }));
  t.check(`the same townsfolk (model, colours, spot) on both screens (${sa.people.length})`, sa.people.length > 3 && JSON.stringify(sa.people) === JSON.stringify(sb.people),
    JSON.stringify((() => { const i = sa.people.findIndex((x, k) => JSON.stringify(x) !== JSON.stringify(sb.people[k])); return { at: i, a: sa.people.slice(Math.max(0, i), i + 3), b: sb.people.slice(Math.max(0, i), i + 3), na: sa.people.length, nb: sb.people.length }; })()));
  t.check(`the same geese at the same spots at the same world time (${sa.geese.length})`, JSON.stringify(sa.geese) === JSON.stringify(sb.geese), JSON.stringify({ a: sa.geese.slice(0, 3), b: sb.geese.slice(0, 3) }));
  t.check(`the same e-bikes at the same spots at the same world time (${sa.bikes.length})`, sa.bikes.length > 0 && sa.bikes.every(Boolean) && JSON.stringify(sa.bikes) === JSON.stringify(sb.bikes),
    JSON.stringify({ a: sa.bikes.slice(0, 3), b: sb.bikes.slice(0, 3) }));
  // the town's traffic: the world's loops carry the extra drivers too (Midwood's car services, city bus, sweeper), the same
  // on both screens; each screen keeps only its own cop
  await A.frames(120); await B.frames(120);
  const la = await g(`ctx.openworld.debug.townCarsAt(${T0}).map(c => [c.key, c.kind, Math.round(c.x * 10), Math.round(c.z * 10)])`);
  const lb = await B.game(`ctx.openworld.debug.townCarsAt(${T0}).map(c => [c.key, c.kind, Math.round(c.x * 10), Math.round(c.z * 10)])`);
  const extras = la.filter(c => /:x\d+$/.test(c[0]));
  t.check(`the same loop cars on both screens, the extra drivers among them (${la.length} cars, ${extras.length} extras: ${[...new Set(extras.map(c => c[1]))].join(" ")})`,
    la.length > 3 && extras.length > 0 && JSON.stringify(la) === JSON.stringify(lb), JSON.stringify({ a: la.length, b: lb.length, ex: extras.slice(0, 3) }));
  for (const [P, nm] of [[g, "A"], [c => B.game(c), "B"]]) {
    const own = await P(`${TD}.C.cars.filter(c => !c.data.town.hazard && !c.data.town.own && c.kind !== "cop" && Math.hypot(c.x - ctx.car.pos.x, c.z - ctx.car.pos.z) > 70).length`);
    t.check(`${nm}: no screen-only extra drivers out of sight (the loops have them)`, own === 0, String(own));
  }
  // the Q / B trains: the same place on the timetable at the same world time (and over the next 3 minutes, at least one running)
  t.check(`the trains at the same spot on the timetable on both screens (${sa.trains.length})`, sa.trains.length > 0 && JSON.stringify(sa.trains) === JSON.stringify(sb.trains), JSON.stringify({ a: sa.trains, b: sb.trains }));
  let running = 0;
  for (let k = 0; k < 18; k++) { const q = await g(`${TD}.sharedAt(${T0 + k * 10000}).trains`); running += q.filter(Boolean).length; }
  t.check("…the timetable runs trains (some running over 3 minutes)", running > 0, String(running));
  // a later moment too (the clock moves them, still the same)
  const s2a = await g(`${TD}.sharedAt(${T0 + 37000})`), s2b = await B.game(`${TD}.sharedAt(${T0 + 37000})`);
  t.check("…and 37 s later: moved on, still the same on both", JSON.stringify(s2a.bikes) === JSON.stringify(s2b.bikes) && JSON.stringify(s2a.bikes) !== JSON.stringify(sa.bikes), JSON.stringify({ a: s2a.bikes.slice(0, 2), was: sa.bikes.slice(0, 2) }));

  // each screen's live bikes sit where the clock says (a frame's worth of clock apart at most: 12 m/s × ~0.2 s)
  for (const [P, nm] of [[g, "A"], [c => B.game(c), "B"]]) {
    const off = await P(`${TD}.bikeDrift()`);
    t.check(`${nm}: each live e-bike rides where the world clock puts it (≤ 4 m: a frame + the corner ease)`, off.length > 0 && off.every(d => d >= 0 && d < 4), JSON.stringify(off));
  }

  for (const [P, nm] of [[g, "A"], [c => B.game(c), "B"]]) {
    const off = await P(`${TD}.trainDrift()`);
    t.check(`${nm}: each running train is where the timetable puts it (≤ 3 m)`, off.every(d => d < 3), JSON.stringify(off));
  }

  // ── SAME PORCHES (the homes crowd) ──
  if (await A.until(`!!(ctx.homes && ctx.homes.debug && ctx.homes.debug.CR && ctx.homes.debug.CR.on)`, "A: the homes crowd", 60000) &&
      await B.until(`!!(ctx.homes && ctx.homes.debug && ctx.homes.debug.CR && ctx.homes.debug.CR.on)`, "B: the homes crowd", 60000)) {
    await A.frames(5); await B.frames(5);
    const pa = await g(PORCHES), pb = await B.game(PORCHES);
    // (B's quality may draw fewer: every porch B has, A has too)
    const setA = new Set(pa.map(x => JSON.stringify(x)));
    // the sidewalk crowd: the same walkers round the same blocks + the same delivery bikes at the same world time
    const ca = await g(`ctx.homes.debug.crowdShared(${T0 / 1000})`), cb = await B.game(`ctx.homes.debug.crowdShared(${T0 / 1000})`);
    const ids = new Set(ca.walkers.map(w => w[0])), common = cb.walkers.filter(w => ids.has(w[0]));
    const same = common.length > 0 && common.every(w => JSON.stringify(w) === JSON.stringify(ca.walkers.find(x => x[0] === w[0])));
    t.check(`the same walkers round the same blocks at the same moment (${ca.walkers.length} / ${cb.walkers.length}; B's a subset of A's)`, ca.walkers.length > 10 && same && common.length === cb.walkers.length,
      JSON.stringify({ a: ca.walkers.slice(0, 2), b: cb.walkers.slice(0, 2), common: common.length }));
    t.check(`the same delivery bikes at the same spots (${ca.bikes.length})`, ca.bikes.length > 0 && JSON.stringify(ca.bikes) === JSON.stringify(cb.bikes), JSON.stringify({ a: ca.bikes.slice(0, 2), b: cb.bikes.slice(0, 2) }));
    const apW = await g(`ctx.homes.debug.CR.peds.filter(p => p.blk && p.blk.lane).length`), hasAp = await g(`!!(ctx.town.plan && ctx.town.plan.APPROACH)`);
    t.check(`the town's entry road has walkers of its own too (${apW})`, !hasAp || apW > 0, JSON.stringify({ apW, hasAp }));
    // (stand by a walker: the entry road can be far from any sidewalk ring)
    await g(`(() => { const w = ctx.homes.debug.CR.peds.find(p => p.blk); if (!w) return false; ctx.car.place(w.x + 6, w.z + 6, ctx.car.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
    await A.frames(60);
    const drawn = await g(`(() => { const C = ctx.homes.debug.CR, cam = ctx.camera.position; let md = 1e9; for (const p of C.peds) if (p.blk) md = Math.min(md, Math.hypot(p.x - cam.x, p.z - cam.z));
      return { near: C.stats.near, far: C.stats.far, hidden: C.stats.hidden, all: C.peds.length, minD: Math.round(md), night: ctx.atmos && ctx.atmos.night, rain: ctx.atmos && ctx.atmos.weather }; })()`);
    console.log("   CROWD shared:", JSON.stringify(drawn));
    t.check("…and the drawn crowd stays in the old budget (some drawn, ≤ 26 near, ≤ 140 far)", drawn.near + drawn.far > 0 && drawn.near <= 26 && drawn.far <= 140, JSON.stringify(drawn));
    // the same person's reaction words on both screens (ctx.mp.pick: the person's id + a world-clock slot) + the same dogs
    const LINES = `(() => { const C = ctx.homes.debug.CR, P = ctx.homes.debug.sayPick, out = {}; for (const p of C.peds) if (p.blk) out[p.id] = [P(p, "honk", ["a","b","c","d","e","f","g"], 600), P(p, "scatter", ["a","b","c","d","e","f","g"], 600), p.dogColors ? p.dogColors.top.getHexString() : ""]; return out; })()`;
    const la = await g(LINES), lb = await B.game(LINES), shared = Object.keys(lb).filter(k => la[k]);
    const diff = shared.filter(k => JSON.stringify(la[k]) !== JSON.stringify(lb[k]));
    t.check(`the same walker says the same words on both screens + the same dog (${shared.length} walkers)`, shared.length > 5 && !diff.length && new Set(shared.map(k => la[k][0])).size > 1, JSON.stringify(diff.slice(0, 3).map(k => [k, la[k], lb[k]])));
    t.check(`the same porch sitters (homes, kinds) on both screens (${pa.length} / ${pb.length})`, pa.length > 0 && pb.length > 0 && pb.every(x => setA.has(JSON.stringify(x))), JSON.stringify({ a: pa.slice(0, 3), b: pb.slice(0, 3) }));
  }
  await t.shot("sharedtown-midwood");

  // ── OFFLINE: back to the street's own life ──
  await g(`(import("./js/core/save.js").then(m => m.shared.update(s => { s.mpAutoOff = true; })), true)`);
  const off = await A.until(`!${TD}.sharedAt(0).on`, "A offline: the street stops following the world clock", 60000);
  await A.frames(30);
  t.check("offline → the street's own life (not shared, still alive)", off && await g(`${TD}.LIFE.on && !${TD}.LIFE.shared`));
}
