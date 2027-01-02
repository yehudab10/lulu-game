// 🚏 MIDWOOD'S BUS STOPS (ci/useit, batch 3) — two strangers online (the LOCAL relay, never production) in Midwood.
//   STOPS      the city bus's loop has two stops; every car on that loop waits STOP_DWELL s at each (a pure function of the
//              world clock: the same on both screens)
//   SHELTERS   a shelter + seat + timetable at each; the timetable counts down to the bus, the same on both screens
//   SIT        ✋ SIT AT THE BUS STOP
//   RIDE       ✋ RIDE THE BUS while it waits → she's on it, and steps off at the NEXT stop
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 23) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,homes,atmos,phone,useit,rides&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const BD = `ctx.useit.debug.bus`;

module.exports = {
  name: "useitbus",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Bus Fan" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("useitbus threw", false, String(e && e.stack || e).slice(0, 400)); }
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
async function into(P, label) {
  await P.game(`(ctx.town.load("midwood"), true)`);
  if (!await P.until(`ctx.town.loaded("midwood")`, `${label}: Midwood's models`, 120000)) return false;
  await P.game(`(() => { if (ctx.town.active) return true; return ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }); })()`);
  return P.until(`ctx.town.active && ctx.town.id === "midwood"`, `${label}: in Midwood`, 60000);
}

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  await g(HOLD);
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online, the world clock measured", 90000)) return;
  if (!await into(A, "A")) return;
  if (!t.check("A: the city bus's loop is planned", await A.until(`!!${BD}.busLoop()`, "A: the bus loop", 30000))) return;
  const info = await g(`(() => { const b = ${BD}.busLoop(); return { stops: b.L.stops.length, dwell: b.L.dwell, len: Math.round(b.L.len), v: b.car.v, streets: b.L.stops.map(s => s.street) }; })()`);
  t.check(`the bus's loop has two stops with a dwell (${info.streets.join(" · ")})`, info.stops === 2 && info.dwell > 5, JSON.stringify(info));
  // the dwell: sampled from the clock (pure) — at a stop for ~dwell s, moving otherwise
  const dw = await g(`(() => { const b = ${BD}.busLoop(), d = ctx.openworld.debug, T0 = Math.round(ctx.worldClock.now()); let at = 0, n = 0;
      for (let k = 0; k < 2400; k++) { const c = d.townCarsAt(T0 + k * 250).find(c => c.kind === "town_citybus"); if (!c) continue; n++;
        if (b.L.stops.some(s => { const w = {}; ctx.town.plan.world(s.x, s.z, w); return Math.hypot(w.x - c.x, w.z - c.z) < 0.05; })) at++; }
      return { n, atSec: at * 0.25 }; })()`);
  t.check(`over 10 minutes of clock the bus waits at its stops (${dw.atSec} s)`, dw.n > 0 && dw.atSec >= 8, JSON.stringify(dw));
  if (!await A.until(`${BD}.B.shelters.length === 2`, "A: two shelters up", 30000)) return;

  // ── a second stranger: the same shelters, the same countdown ──
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  await B.game(HOLD);
  await B.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "B: online", 90000);
  if (!await into(B, "B")) return;
  await B.until(`${BD}.B.shelters.length === 2`, "B: two shelters up", 30000);
  const sh = `${BD}.B.shelters.map(s => [Math.round((s.x - ctx.town.plan.world(0, 0, {}).x) * 10), Math.round((s.z - ctx.town.plan.world(0, 0, {}).z) * 10)])`;
  const sa = await g(sh), sb = await B.game(sh);
  t.check("the same two shelters on both screens (town-local)", JSON.stringify(sa) === JSON.stringify(sb), JSON.stringify({ sa, sb }));
  const ea = await g(`[${BD}.eta(0), ${BD}.eta(1), ctx.worldClock.now()]`), eb = await B.game(`[${BD}.eta(0), ${BD}.eta(1), ctx.worldClock.now()]`);
  const dt = (eb[2] - ea[2]) / 1000, same = k => Math.abs((ea[k] - dt) - eb[k]) < 1.5 || (ea[k] < 2 && eb[k] < 2);
  t.check(`the same countdown on both screens' timetables (${ea[0].toFixed(0)} s / ${ea[1].toFixed(0)} s)`, same(0) && same(1), JSON.stringify({ ea, eb }));
  const txt = await g(`${BD}.B.shelters.map(s => s.last)`);
  t.check(`the timetables show it (${txt.join(" · ")})`, txt.every(s => s && s.length > 0));

  // ── A on foot at stop 0: sit, then ride when the bus is in ──
  await g(`(ctx.foot.start("droveOff"), true)`);
  if (!await A.until(`__lulu3d.state === "footRun" && ctx.foot.debug.F && ctx.foot.debug.F.phase === "walk"`, "A on foot", 20000)) return;
  const put = `(() => { const s = ${BD}.B.shelters[0], F = ctx.foot.debug.F, c = Math.cos(s.rot), n = Math.sin(s.rot), x = s.x + n * 0.6, z = s.z + c * 0.6;
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = s.rot + Math.PI; return true; })()`;
  await g(put);
  await A.frames(8);
  const lab = await g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
  t.check("at the shelter facing its seat: 🚏 SIT AT THE BUS STOP (or the bus is in: 🚌 RIDE)", lab === "🚏 SIT AT THE BUS STOP" || lab === "🚌 RIDE THE BUS", String(lab));
  // B on foot a few metres from the same stop (other players are drawn near you)
  await B.game(`(ctx.foot.start("droveOff"), true)`);
  await B.until(`ctx.state === "footRun" && ctx.foot.debug.F && ctx.foot.debug.F.phase === "walk"`, "B on foot", 20000);
  await B.game(`(() => { const s = ${BD}.B.shelters[0], F = ctx.foot.debug.F, x = s.x + Math.sin(s.rot) * 4 + Math.cos(s.rot) * 2, z = s.z + Math.cos(s.rot) * 4 - Math.sin(s.rot) * 2;
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return true; })()`);
  await B.frames(30);
  const PQ = `import("./js/features/party/remote.js").then(m => Object.assign({}, m.POSE))`;
  const ps0 = await B.game(PQ);
  if (lab === "🚏 SIT AT THE BUS STOP") {
    await t.key("e");
    if (await A.until(`!!ctx.useit.sitting`, "A sits at the stop", 10000)) {
      let ps1 = ps0;
      for (let k = 0; k < 24 && !(ps1.seats > ps0.seats); k++) { await B.frames(15); ps1 = await B.game(PQ); }
      const seen = true;
      const dbg1 = await B.game(`({ spot: ctx.mp.sitSpot(3600), sh: ${BD}.B.shelters.length })`);
      t.check("🌍 B sees A sitting at the bus stop, snapped to that seat on B's screen (pose 11, prop 3600)", seen && ps1.seats > ps0.seats, JSON.stringify({ ps0, ps1, dbg1 }));
      await A.frames(20);
      await t.shot("useit-busstop-sit");
      await g(`ctx.useit.debug.standUp()`);
      await A.until(`!ctx.useit.sitting && ctx.foot.debug.F.phase === "walk"`, "A up", 10000);
    }
  }
  // wait for the bus at stop 0 (game frames; the loop's period is a few minutes at most). It stands there 8 s by the clock on the wall, and a busy
  // machine spent most of them looking at its doors: so she's there as it pulls in, and if it has gone all the same she takes the next one, as anybody would
  let dr = null, label = null, psR0 = null;
  for (let bus = 0; bus < 3; bus++) {
    if (!await A.until(`(() => { const b = ${BD}.busNow(); return !!b && b.stop === 0 && b.wait > 6; })()`, "the bus pulls into stop 0", 400000)) return;
    await g(put);
    await A.frames(3);
    await g(`(() => { const b = ${BD}.busNow(), d = ${BD}.door(b.c), F = ctx.foot.debug.F, x = d.x - Math.sin(b.c.h) * 1.5, z = d.z - Math.cos(b.c.h) * 1.5;
        F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(d.x - x, d.z - z); return true; })()`);
    psR0 = await B.game(PQ);
    await A.frames(20);
    // 🚪 its doors (ci/carlook's model: Door_F / Door_R) stand open while it waits — skipped on a build without door nodes
    [label, dr] = await g(`(() => { const pr = ctx.foot.debug.interactables(), b = ${BD}.busNow(), o = b && b.c && b.c.obj, d = o && o.getObjectByName("Door_F"); return [pr ? pr.label : null, Object.assign({ stop: b ? b.stop : -1, wait: b ? +b.wait.toFixed(1) : 0 }, d ? { y: +d.rotation.y.toFixed(2) } : { none: true })]; })()`);
    if (dr.stop === 0 && dr.wait > 1.5) break;
    console.log("   the bus left before she was asked:", JSON.stringify([label, dr]));
  }
  t.check("the bus waits at the stop: 🚌 RIDE THE BUS", label === "🚌 RIDE THE BUS", String(label));
  t.check("…its front door stands open at the stop (or this bus has no door parts)", dr.stop === 0 && (dr.none || Math.abs(dr.y) > 0.5), JSON.stringify(dr));
  await t.key("e");
  if (!t.check("…she's on the bus", await A.until(`!!${BD}.B.riding && !ctx.foot.debug.F.lulu.obj.visible`, "A on the bus", 10000))) return;
  let psR1 = psR0;
  for (let k = 0; k < 24 && !(psR1.seats > psR0.seats); k++) { await B.frames(15); psR1 = await B.game(PQ); }
  const onB = true;
  const dbg2 = await B.game(`(() => { const b = ${BD}.busNow(); return { spot: ctx.mp.sitSpot(3700), bus: b ? [Math.round(b.c.x), Math.round(b.c.z), b.stop] : null, tt: !!(${BD}.busLoop()), st: ctx.state }; })()`);
  t.check("🌍 B sees A riding: seated on the bus as it moves on B's screen (prop 3700 = the bus)", onB && psR1.seats > psR0.seats, JSON.stringify({ psR0, psR1, dbg2 }));
  await A.frames(40);
  await t.shot("useit-bus-ride");
  const onBus = await g(`(() => { const b = ${BD}.busNow(), F = ctx.foot.debug.F; return b ? Math.hypot(b.c.x - F.pos.x, b.c.z - F.pos.z) : -1; })()`);
  const dbg3 = await g(`(() => { const b = ${BD}.busNow(), F = ctx.foot.debug.F, o = F.lulu.obj; return { car: [b.c.x, b.c.z], pos: [F.pos.x, F.pos.z], obj: [o.position.x, o.position.z], riding: ${BD}.B.riding, stop: b.stop, wait: b.wait }; })()`);
  // (within the bus's body: her script places her at the bus BEFORE the bus moves on that frame — one frame behind, ~0.2 m
  //  at 60 fps, a few metres on the test clock's coarse frames)
  t.check("…riding with it (her spot is the bus's)", onBus >= 0 && onBus < 5, JSON.stringify({ onBus, dbg3 }));
  t.check("…and off at the NEXT stop", await A.until(`!${BD}.B.riding && ctx.foot.debug.F.phase === "walk" && ctx.foot.debug.F.lulu.obj.visible`, "A off the bus", 400000));
  const off = await g(`(() => { const s = ${BD}.B.shelters[1], F = ctx.foot.debug.F; return Math.hypot(s.x - F.pos.x, s.z - F.pos.z); })()`);
  t.check(`…by the second shelter (${off.toFixed(1)} m)`, off < 3, String(off));
  await t.shot("useit-bus-off");
  // …and once more: between two stops a finger can ring and hop off (nobody is held on a bus — ci/polish-away)
  if (!await A.until(`(() => { const b = ${BD}.busNow(); return !!b && b.stop === 1 && b.wait > 3; })()`, "the bus at stop 1 again", 400000)) return;
  await g(`(() => { const b = ${BD}.busNow(), d = ${BD}.door(b.c), F = ctx.foot.debug.F, x = d.x - Math.sin(b.c.h) * 1.5, z = d.z - Math.cos(b.c.h) * 1.5; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(d.x - x, d.z - z); return true; })()`);
  await A.frames(6); await t.key("e");
  if (!await A.until(`!!${BD}.B.riding && ctx.foot.debug.F.script && ctx.foot.debug.F.script.hand && ${BD}.busNow().stop < 0`, "A riding, between two stops", 60000)) return;
  await t.L(`import("./js/input.js").then(m => (m.input.device = "touch", m.input.onDeviceChange && m.input.onDeviceChange("touch"), true))`); await A.frames(40);
  const hop = await t.L(`(() => { const e = document.getElementById("tx_foot_hand"), q = e && e.getBoundingClientRect(); return q && q.width ? { x: q.x + q.width / 2, y: q.y + q.height / 2, says: /Hop off/.test(document.body.textContent) } : null; })()`);
  t.check("between two stops: 🔔 Hop off here, a button for a finger", !!hop && hop.says, JSON.stringify(hop)); if (!hop) return;
  await t.page.mouse.click(hop.x, hop.y);
  t.check("…and she's off, on the sidewalk side", await A.until(`!${BD}.B.riding && ctx.foot.debug.F.phase === "walk" && ctx.foot.debug.F.lulu.obj.visible`, "A hops off", 5000));
  // …and while it still stands where she got on (the ✋ said HOP OFF and did nothing till it drove)
  // (it stands 8 s by the clock on the wall, and her two seconds on board are the game's: at 12 frames a second it had driven off every time before she could ask. So that
  //  clock waits for her at the stop, on her screen: how long a bus stands isn't what is asked here)
  let tried = false; const wall = on => g(`(() => { const T = ctx.openworld.debug.TT; if (${on}) { const at = T.clock ? T.clock() : ctx.party.clock(); let was = T.clock; Object.defineProperty(T, "clock", { configurable: true, get: () => () => at, set: v => { was = v; } }); window.__wall = () => { delete T.clock; T.clock = was; window.__wall = null; }; } else if (window.__wall) window.__wall(); return true; })()`);
  for (let k = 0; k < 4 && !tried; k++) {
    if (!await A.until(`(() => { const b = ${BD}.busNow(); return !!b && b.stop >= 0 && b.wait > 5; })()`, "the bus at a stop", 400000)) return;
    await wall(true);
    await g(`(() => { const b = ${BD}.busNow(), d = ${BD}.door(b.c), F = ctx.foot.debug.F, x = d.x - Math.sin(b.c.h) * 1.5, z = d.z - Math.cos(b.c.h) * 1.5; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(d.x - x, d.z - z); return true; })()`);
    await A.frames(4); await t.key("e"); if (!await A.until(`!!${BD}.B.riding && !!ctx.foot.debug.F.script && !!ctx.foot.debug.F.script.hand`, "on it: the ✋ says HOP OFF", 20000)) return;
    const t0 = await g(`ctx.time`); await A.until(`ctx.time > ${t0} + 2.2`, "two seconds on board", 20000);          // (not the words over the ✋: they came only once it drove, and this check passed by itself)
    const stood = await g(`${BD}.busNow().stop >= 0`); await t.key("e"); const offNow = await A.until(`!${BD}.B.riding && ctx.foot.debug.F.phase === "walk"`, "A steps off", 6000);
    await wall(false);
    if (!stood) { console.log("   it drove before she asked"); continue; } tried = true; t.check("at the stop she got on at: HOP OFF lets her off there too", offNow);
  }
  if (!tried) t.check("she asked while the bus still stood", false);
}
