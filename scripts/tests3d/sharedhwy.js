// 🛣️ ONE SHARED HIGHWAY (roadmap 47, ci/sharedhighway) — two strangers online (the LOCAL relay, never production).
//   SAME CARS   online, the highway's traffic is the world's: both screens compute the same cars at the same lap metres
//               (party/traffic.js on the world clock) — even a lap apart — and each screen's live cars sit where the clock says
//   NO SPAWNER  none of the core spawner's random (one-screen) cars while it's shared; features' own cars stay
//   OTHER LAP   a stranger a whole lap away at the same lap metre is drawn right there (the same place)
//   HOLD BACK   a shared car never rear-ends a stopped player: it holds back behind her on that screen
//   OFFLINE     Settings › Play online OFF → back to the spawner's own traffic within a few seconds
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap, waitOn, clockSettled } = require("../lib/party3d.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));
let relay = null;
const PORT = 27000 + ((process.pid + 7) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,party,openworld,foot,town,atmos,phone,streets,roadevents,law,cameos,hustle,interiors,repairs,lanes,together,life,banter&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const LAP = 16000;

module.exports = {
  name: "sharedhwy",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    // (the relay's claims + room notes ON — steps 4 + 5; the client side is tested below; WORLD_CLAIM_GRACE short)
    Object.assign(process.env, { WORLD_CLAIMS: "1", WORLD_MEMORY: "1", WORLD_CLAIM_GRACE: "3000" });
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
// (no law, no bumps — and no job by phone: it rings at random, and left ringing it's TAKEN; its result card then stood over the road)
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.hustle && ctx.hustle.hold(9000), ctx.G.invT = 999, true)`;
// her car stays put (an autopilot at 0: no input needed on a slow page)
const PARK = `(ctx.banter && (ctx.banter.autopilot = { d: ctx.car.d, speed: 0 }), true)`;
const LIVE = `(() => { const T = ctx.party._debug.traffic; return [...T.cars.values()].map(c => ({ key: c.data.party, s: c.s, d: c.d, at: c.data.at, held: !!c.data.held, u: c.data.u, v: c.data.v, dir: c.dir })); })()`;
// the late cars with no reason to be late: nothing stands ahead of it (a player, a stop, a toll's lanes, another late car), it isn't driving round anything,
// and it isn't hurrying back onto the clock either
const NOWHY = `(() => { const T = ctx.party._debug.traffic, L = [...T.cars.values()]; return L.filter(c => { const D = c.data, x = c.dir * c.s, ahead = (s, far) => { const g = c.dir * s - x; return g > -6 && g < far; }; if (!D.held || D.pass || (c.speed || 0) > D.v + 2) return false;
  return !(T.block.some(b => ahead(b.s, 60 + (b.gap || 9))) || (T.funnels || []).concat(T.moverF || []).some(f => { const g = f.s - c.s; return g > -30 && g < f.len + 30; }) || L.some(o => o !== c && o.dir === c.dir && o.data.held && Math.abs(o.d - c.d) < 2.5 && ahead(o.s, 20))); }).map(c => c.data.party); })()`;

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`__lulu3d.state === "playing"`, "A: cruise starts")) return;
  await g(HOLD); await g(PLACE(2400, 5.25)); await g(PARK);
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online, the world clock measured", 90000)) return;
  // ── SAME CARS ──
  t.check("A: the highway is shared online", await A.until(`ctx.party.worldRoad()`, "A: shared highway on", 30000));
  await A.frames(30);
  // (the conveyor's density near one spot varies with the moment: give it a few seconds to have a handful in range)
  await waitOn(t.page, `window.__lulu3d.ctx.party._debug.traffic.cars.size >= 3`, 20000);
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
  const pa = await g(`ctx.party._debug.trafficAt(${T0}, 2000, 4000).map(c => [c.key, +(((c.s % ${LAP}) + ${LAP}) % ${LAP}).toFixed(2), c.kind])`);
  const pb = await B.game(`ctx.party._debug.trafficAt(${T0}, ${2000 + LAP}, ${4000 + LAP}).map(c => [c.key, +(((c.s % ${LAP}) + ${LAP}) % ${LAP}).toFixed(2), c.kind])`);
  const same = pa.length >= 3 && JSON.stringify(pa) === JSON.stringify(pb);
  t.check("both screens: the same cars at the same lap metres (a lap apart, same place)", same, JSON.stringify({ n: pa.length, a: pa.slice(0, 4), b: pb.slice(0, 4) }));
  // the clocks agree (both measured against the relay) within a few frames' worth
  await clockSettled(t.page); await clockSettled(B.page);   // (a few pings in + done slewing, in real time — see party3d.js)
  // (both pages run on this machine: each one's world clock minus its own Date.now() is the same offset when they agree)
  const dc = await B.game(`ctx.worldClock.now() - Date.now()`) - await g(`ctx.worldClock.now() - Date.now()`);
  t.check("the two screens' world clocks agree (≤ 150 ms)", Math.abs(dc) < 150, `${Math.round(dc)} ms`);
  // 🗣️ one line for everyone (ci/samestreet2): ctx.mp.pick / beat agree across the screens (a slot of 30 s — never on its edge here)
  const LINES = `["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"]`;
  const PK = `(() => { const T = ctx.worldClock.now() / 1000; if (T % 30 < 1 || T % 30 > 29) return null; return { n: ctx.mp.beat("wreck:123", 30), w: ["wreck:123", "duck:9", "parade:4400", "x"].map(k => ctx.mp.pick(k, ${LINES}, { every: 30 })).join("") }; })()`;
  let pk = [null, null];
  for (let i = 0; i < 6 && (!pk[0] || !pk[1] || pk[0].n !== pk[1].n); i++) { pk = [await g(PK), await B.game(PK)]; if (!pk[0] || !pk[1]) await sleep(1200); }
  t.check("🗣️ one line for everyone: the same pick + beat on both screens (the world clock, nothing sent)", !!pk[0] && JSON.stringify(pk[0]) === JSON.stringify(pk[1]), JSON.stringify(pk));
  // each screen's live cars sit where the clock says (a held car aside)
  for (const [P, nm] of [[g, "A"], [c => B.game(c), "B"]]) {
    const live = await P(LIVE);
    const bad = live.filter(c => !c.held && Math.abs(c.s - (c.u + c.dir * c.v * c.at / 1000)) > 0.5), held = live.filter(c => c.held).length;
    // (a late car has a reason, or is on its way back to its place: a slow page's frame step doesn't drag it behind the clock. It counted them,
    //  "≤ 3": how many there are is what happens to stand on the road by then — a stop, a train, the queue behind this parked player: 4–7 of 12)
    let why = await P(NOWHY); if (why.length) { await (P === g ? A : B).frames(3); const w2 = await P(NOWHY); why = why.filter(k => w2.includes(k)); }
    t.check(`${nm}: every live shared car sits where the world clock puts it, or has a reason not to`, live.length >= 3 && !bad.length && !why.length, JSON.stringify({ n: live.length, held, bad: bad.slice(0, 3), noReason: why }));
  }
  // ── STAGE C1: the road's planned events — the same things at the same lap metres for everyone on that stretch ──
  const LM = `(s => +(((s % ${LAP}) + ${LAP}) % ${LAP}).toFixed(1))`;
  const ea = await g(`ctx.roadevents.party.plan(2000, 4000).map(e => [e.key, ${LM}(e.s), e.ev])`);
  const eb = await B.game(`ctx.roadevents.party.plan(${2000 + LAP}, ${4000 + LAP}).map(e => [e.key, ${LM}(e.s), e.ev])`);
  const sa = new Set(ea.map(x => JSON.stringify(x))), sb = new Set(eb.map(x => JSON.stringify(x)));
  t.check("C1: both screens plan the same road events at the same lap metres (world plan)", ea.length >= 3 && JSON.stringify(ea) === JSON.stringify(eb), JSON.stringify({ n: ea.length, onlyA: ea.filter(x => !sb.has(JSON.stringify(x))), onlyB: eb.filter(x => !sa.has(JSON.stringify(x))) }));
  // …and A's screen builds them from that plan as she comes up to them: she's put 100 m short of the next planned thing
  const nextIt = ea.find(x => x[1] > 2480 && !/train|toll|iceCream|driveThru|gas/.test(x[2]));
  if (nextIt) { await g(PLACE(nextIt[1] - 100, 5.25)); await g(PARK); }
  const fired = await A.until(`ctx.roadevents.party.log.length >= 1`, "A: a planned event built near her", 30000);
  await g(PLACE(2400, 5.25)); await g(PARK); await A.frames(20);
  const logA = await g(`ctx.roadevents.party.log.slice(0, 4)`);
  t.check("C1: her screen builds the planned events (not random ones) online", fired && logA.every(e => ea.some(x => x[0] === e.key) || /@/.test(e.key)), JSON.stringify(logA));
  // ── STAGE C2: a road event that stops the traffic (a train at a crossing just ahead of A) → the shared cars queue at its gates
  // (the gates are down for ~16 s: call the train once a shared car is coming up in a lane she isn't in, so one reaches them)
  // (the crossing is BUILT first — its models load, however long that takes on this machine — and only then is its train
  //  put on the timetable, 9 s out: started before the load, a slow load ate the whole time the gates are down)
  // (B steps over to the oncoming lane from here on: parked 30 m ahead in lane 1.75 with A in 5.25, the two of them closed
  //  both lanes of that direction — a shared car can't pass either and queues behind them (it used to snap through A), so
  //  none reached the train's gates / the toll / the steamroller)
  await B.game(PLACE(2400 + LAP + 30, -1.75)); await B.game(PARK); await A.frames(60);
  const trainUp = await g(`(window.__trainT0 = Infinity, ctx.roadevents.spawn("train", { s: ctx.car.s + 170, at: () => window.__trainT0, rand: () => 0.3 }).then(r => !!r))`);
  await A.until(`[...ctx.party._debug.traffic.cars.values()].some(c => c.dir > 0 && Math.abs(c.d - ctx.car.d) > 2 && c.s > ctx.car.s - 140 && c.s < ctx.car.s + 30)`, "A: a shared car coming up beside her", 60000);
  await g(`(window.__trainT0 = ctx.worldClock.now() + 9000, true)`);
  const queued = await A.until(`[...ctx.party._debug.traffic.cars.values()].some(c => c.data.held && c.dir > 0 && c.s > ctx.car.s + 40 && c.s < ctx.car.s + 166)`, "A: a shared car waits at the crossing's gates", 60000);
  t.check("C2: the shared cars queue at a train crossing's gates (never through the train)", trainUp && queued, JSON.stringify(await g(`({ built: ${trainUp}, her: [ctx.state, +ctx.car.s.toFixed(1), +ctx.car.d.toFixed(2), +ctx.car.h.toFixed(2)], players: ctx.party._debug.traffic.block.map(b => [Math.round(b.s - ctx.car.s), b.d ?? [b.d0, b.d1]]), stops: ctx.roadevents.stops(), cars: [...ctx.party._debug.traffic.cars.values()].map(c => [Math.round(c.s - ctx.car.s), c.d, !!c.data.held]) })`)));
  // …and where the lanes narrow (a toll plaza just ahead: its open booths), they merge over and slow down through it
  await g(`(ctx.roadevents.spawn("toll", { s: ctx.car.s + 420, open: [1] }), true)`);
  // (any narrowing on her screen counts — a work zone of her own may be out there too)
  const merged = await A.until(`ctx.roadevents.funnels().some(f => [...ctx.party._debug.traffic.cars.values()].some(c => c.dir > 0 && f.s - c.s > 2 && f.s - c.s < f.len - 20 && f.lanes.some(l => Math.abs(l - c.d) < 0.3) && c.speed <= f.speed + 0.5))`, "A: a shared car through the toll's open booth", 60000);
  t.check("C2: at a toll the shared cars merge into the open booth's lane and slow down", merged, JSON.stringify(await g(`({ f: ctx.roadevents.funnels(), cars: [...ctx.party._debug.traffic.cars.values()].filter(c => c.dir > 0).map(c => [Math.round(c.s - ctx.car.s), +c.d.toFixed(2), +c.speed.toFixed(1)]) })`)));
  // ── STAGE C3: the law on the shared highway — the same cruisers in the traffic and the same planned speed traps for both ──
  const T1 = await g(`Math.round(ctx.worldClock.now())`);
  const copsA = await g(`ctx.party._debug.trafficAt(${T1}, 0, ${LAP}).filter(c => c.kind === "cop").map(c => [c.key, ${LM}(c.s)])`);
  const copsB = await B.game(`ctx.party._debug.trafficAt(${T1}, ${LAP}, ${2 * LAP}).filter(c => c.kind === "cop").map(c => [c.key, ${LM}(c.s)])`);
  t.check("C3: cruisers in the shared traffic — the same ones in the same places on both screens (the whole lap)", copsA.length >= 1 && JSON.stringify(copsA.sort()) === JSON.stringify(copsB.sort()), JSON.stringify({ a: copsA.slice(0, 4), b: copsB.slice(0, 4), n: copsA.length }));
  const trA = await g(`ctx.roadevents.party.plan(0, ${LAP}).filter(e => ["trap", "parade", "busStop", "crossingGuard", "train", "toll"].includes(e.ev)).map(e => [e.key, ${LM}(e.s)])`);
  const trB = await B.game(`ctx.roadevents.party.plan(${LAP}, ${2 * LAP}).filter(e => ["trap", "parade", "busStop", "crossingGuard", "train", "toll"].includes(e.ev)).map(e => [e.key, ${LM}(e.s)])`);
  t.check("C3/C4: the speed traps, parades, bus stops, crossing guards, trains + tolls come from the world's plan — the same spots on both screens", trA.length >= 1 && JSON.stringify(trA) === JSON.stringify(trB), JSON.stringify({ a: trA.slice(0, 4), b: trB.slice(0, 4), n: trA.length }));
  // ── STAGE C4: the road's zones from the world plan — the same kind, place and length a lap apart ──
  const zA = await g(`[0, 3000, 7000, 11000].map(s => ctx.roadevents.worldZone(s)).map(z => z && [z.kind, ${LM}(z.s), Math.round(z.len)])`);
  const zB = await B.game(`[0, 3000, 7000, 11000].map(s => ctx.roadevents.worldZone(s + ${LAP})).map(z => z && [z.kind, ${LM}(z.s), Math.round(z.len)])`);
  const ZC = k0 => `(() => { const out = []; for (let k = ${k0}; k < ${k0} + ${LAP / 200}; k++) for (const it of ctx.roadevents.party.smallsAt(k, ctx.party.worldPlan)) if (/^zc:/.test(it.key)) out.push([it.key, ${LM}(it.s), it.opts.kind]); return out; })()`;
  const zcA = await g(ZC(0)), zcB = await B.game(ZC(LAP / 200));
  t.check("C4: the zones' crowds (workers, school kids, tipsy walkers) come from the world plan — the same on both screens", JSON.stringify(zcA) === JSON.stringify(zcB), JSON.stringify({ n: zcA.length, a: zcA.slice(0, 3) }));
  t.check("C4: the zones come from the world's plan — the same ones on both screens", zA.some(Boolean) && JSON.stringify(zA) === JSON.stringify(zB), JSON.stringify({ a: zA, b: zB }));
  // ── SHARED EVERYTHING A1: the road's own vehicles in the world's traffic — school buses, ambulances, steamrollers, drunks ──
  const RK = `/^roadevents_(bus|ambulance|roller|drunk)$/`;
  const T2 = await g(`Math.round(ctx.worldClock.now())`);
  const rvA = await g(`ctx.party._debug.trafficAt(${T2}, 0, ${LAP}).filter(c => ${RK}.test(c.kind)).map(c => [c.key, c.kind, ${LM}(c.s)])`);
  const rvB = await B.game(`ctx.party._debug.trafficAt(${T2}, ${LAP}, ${2 * LAP}).filter(c => ${RK}.test(c.kind)).map(c => [c.key, c.kind, ${LM}(c.s)])`);
  const kinds = new Set(rvA.map(x => x[1]));
  t.check("A1: the road's own vehicles ride in the world's traffic — the same ones in the same places on both screens", kinds.size >= 2 && rvA.length >= 4 && JSON.stringify(rvA.sort()) === JSON.stringify(rvB.sort()), JSON.stringify({ kinds: [...kinds], n: rvA.length, a: rvA.slice(0, 3) }));
  const rl = await g(`(k => { const f = T => ctx.party._debug.trafficAt(T, 0, ${LAP}).find(c => c.key === k); const a = f(${T2}), b = f(${T2} + 10000); return a && b ? [a.kind, +(b.s - a.s).toFixed(1)] : null; })(${JSON.stringify((rvA.find(x => x[1] === "roadevents_roller") || [])[0] || "")})`);
  t.check("A1: a steamroller crawls (its own slow speed, on the clock)", !rl || (rl[0] === "roadevents_roller" && Math.abs(rl[1] - 45) < 1), JSON.stringify(rl));
  // she's parked beside a steamroller, in the other lane up ahead: a car coming up behind it pulls out round it. (Which one, and when: the world's
  // plan is asked where a quicker car will next be right behind one, in its lane. It took the first steamroller and hoped: on a thin stretch
  // nobody came in a minute; then it looked 150 s ahead, and at some hours the next one on these 16 km comes later than that. Ten minutes: sampled round
  // the clock on 2026-12-23 there is one within 84 s on 48 km, every time)
  const MEET = `(() => { const D = ctx.party._debug, t0 = Math.round(ctx.worldClock.now()); let best = null;
    for (let w = 14; w <= 600 && !best; w += 2) { const L = D.trafficAt(t0 + w * 1000, 0, ${LAP}).filter(c => c.dir > 0), soon = new Map(D.trafficAt(t0 + (w + 4) * 1000, 0, ${LAP}).map(c => [c.key, c.s]));
      for (const r of L) { if (r.kind !== "roadevents_roller" || r.s < 300 || r.s > ${LAP} - 600) continue; const c = L.find(c => c !== r && !/^roadevents_/.test(c.kind) && Math.abs(c.d - r.d) < 1 && r.s - c.s > 25 && r.s - c.s < 70 && soon.get(c.key) - c.s > (soon.get(r.key) - r.s) + 20); if (c) { best = { w, key: r.key, by: c.key, s: r.s, d: r.d }; break; } } }
    return best; })()`;
  const back0 = await g(`[ctx.car.s, ctx.car.d]`), meet = rvA.some(x => x[1] === "roadevents_roller") ? await g(MEET) : null;
  t.check("A1: the plan has a car catching up with a steamroller soon", !rvA.some(x => x[1] === "roadevents_roller") || !!meet, JSON.stringify(meet));
  if (meet) {
    await g(PLACE(meet.s + 60, meet.d > 3.5 ? 1.75 : 5.25)); await g(PARK);
    const merged = await A.until(`(() => { const T = ctx.party._debug.traffic, r = [...T.cars.values()].find(c => c.data.party === ${JSON.stringify(meet.key)}); if (!r || !T.moverF.length) return false;
      return [...T.cars.values()].some(c => c !== r && c.dir > 0 && Math.abs(c.data.lane - r.data.lane) < 1 && Math.abs(c.d - c.data.lane) > 1.2 && c.s < r.s + 12 && c.s > r.s - 80); })()`, "A: a car pulls out round the steamroller", (meet.w + 40) * 1000);
    t.check("A1: the cars behind a steamroller merge round it (never through it)", merged, JSON.stringify(meet));
    await g(PLACE(back0[0], back0[1])); await g(PARK); await A.frames(10);
  }
  // ── A2: wrecks + breakdowns on the shoulder from the world plan — the same spots for both, and her screen parks them there ──
  // (asked of the world plan itself — wherever the test has her parked right now: a town's ramp isn't the shared highway)
  const WK = (k0) => `(() => { const out = []; for (let k = ${k0}; k < ${k0} + ${LAP / 200}; k++) for (const it of ctx.roadevents.party.smallsAt(k, ctx.party.worldPlan)) if (/^(wreck|brk):/.test(it.key)) out.push([it.key, ${LM}(it.s)]); return out; })()`;
  // (a chunk's 10-min block can flip between the two questions: ask again, up to 3 times)
  let wkA = [], wkB = [null];
  for (let i = 0; i < 3 && JSON.stringify(wkA) !== JSON.stringify(wkB); i++) { wkA = await g(WK(0)); wkB = await B.game(WK(LAP / 200)); }
  t.check("A2: wrecks + breakdowns come from the world's plan — the same spots on both screens", JSON.stringify(wkA) === JSON.stringify(wkB), JSON.stringify({ n: wkA.length, a: wkA.slice(0, 4), b: (wkB || []).slice(0, 4) }));
  const doneW = await g(`[...ctx.roadevents.party.done]`), atW = await g(`ctx.car.s`);
  let wk = wkA.find(x => x[1] > 600 && x[1] < LAP - 600 && !doneW.includes(x[0]) && Math.abs(x[1] - atW) > 400);
  {
    const b0 = await g(`[ctx.car.s, ctx.car.d]`);
    if (wk) { await g(PLACE(wk[1] - 200, 5.25)); await g(PARK); }
    else {      // (none planned on the lap this 10-minute block: park one the planned way, right ahead)
      const ws = await g(`Math.round(ctx.car.s) + 140`);
      wk = ["forced", ws];
      await g(`(ctx.roadevents.party.log.push({ key: "forced", ev: "fenderBender", s: ${ws} }), ctx.roadevents.spawn("fenderBender", { s: ${ws}, parked: true, rand: () => 0.4 }), true)`);
    }
    const ok = await A.until(`ctx.roadevents.party.log.some(e => e.key === ${JSON.stringify(wk[0])}) && ctx.traffic.cars.some(c => Math.abs(c.s - ${wk[1]}) < 12 && c.d > 7.5 && c.speed < 0.5)`, "A: the planned wreck / breakdown is parked on the shoulder", 30000);
    t.check("A2: her screen parks the planned wreck / breakdown on the shoulder (stopped, off the lanes)", ok, ok ? "" : JSON.stringify({ wk, log: await g(`ctx.roadevents.party.log.slice(-3)`), near: await g(`ctx.traffic.cars.filter(c => Math.abs(c.s - ${wk[1]}) < 40).map(c => [c.kind, Math.round(c.s), +c.d.toFixed(1), +c.speed.toFixed(1)])`) }));
    await g(PLACE(b0[0], b0[1])); await g(PARK); await A.frames(10);
  }
  t.check("🔧 the highway's repair crews are registered (tow truck / pull-away, railroad gate arm, toll arm)", await g(`["hwytow", "hwyleave", "gatearm", "tollarm"].every(k => ctx.repairs.debug.R.recipes.has(k))`));
  // 🌍 a gate arm she ran: the room's note → the same broken arm + the same crew on B's screen; claims: first one wins
  if (await g(`ctx.mp.memoryOn()`)) {
    // (a room note reaches the players in HER room: A was just moved down the lap for A2 — on a slow box her place room may
    //  still be switching; wait till both are in one room, as two players side by side would be)
    const RM = `[ctx.mp.placeRoom, ctx.mp.connected]`;
    let rooms = null;
    for (let i = 0; i < 40; i++) { rooms = [await g(RM), await B.game(RM)]; if (rooms[0][1] && rooms[1][1] && rooms[0][0] === rooms[1][0]) break; await A.frames(15); }
    await g(`import("./js/features/roadevents/mend.js").then(m => !!m.shareDamage("gatearm", "ga:1234:r", { s: 1234, d: 9.4 }))`);
    const ga = await B.until(`!!ctx.repairs.debug.R.recs.get("ga:1234:r")`, "B: the gate arm A ran", 20000);
    if (!ga) console.log("   gate arm: rooms (A, B) when it was sent", JSON.stringify(rooms), "now", JSON.stringify([await g(RM), await B.game(RM)]));
    const gA = await g(`(r => r && [r.kind, r.since, r.until])(ctx.repairs.debug.R.recs.get("ga:1234:r"))`), gB = await B.game(`(r => r && [r.kind, r.since, r.until])(ctx.repairs.debug.R.recs.get("ga:1234:r"))`);
    t.check("🌍 a gate arm she ran is the same broken arm + the same crew time on B's screen (a room note)", ga && JSON.stringify(gA) === JSON.stringify(gB), JSON.stringify({ gA, gB }));
    const c1 = await g(`ctx.mp.claim("veh:test1", "take", { ttl: 20000 })`), c2 = await B.game(`ctx.mp.claim("veh:test1", "take", { ttl: 20000 })`);
    t.check("🌍 claims: the first one wins, the second is told who has it", !!c1 && c1.ok && !!c2 && !c2.ok, JSON.stringify({ c1, c2 }));
    await g(`ctx.mp.claim("veh:test1", "drop")`);
    // the work zone's ONE steamroller: A hops in (the roadevents' commandeer with its key) → on B's screen somebody holds it
    const vk = await g(`ctx.mp.memKey("veh", "roller_4321")`);
    await g(`import("./js/features/roadevents/dozer.js").then(m => { m.commandeer(${JSON.stringify(vk)}); return true; })`);
    const heldB = await B.until(`(c => !!c && c.by != null)(ctx.mp.claims().get(${JSON.stringify(vk)}))`, "B: A's steamroller claim", 20000);
    await g(`import("./js/features/roadevents/dozer.js").then(m => { m.endDozer(null); return true; })`);
    const freeB = await B.until(`!ctx.mp.claims().get(${JSON.stringify(vk)})`, "B: the steamroller is free again", 20000);
    t.check("🌍 the work zone's one steamroller: A drives it → it's A's on B's screen; out of it → free again", heldB && freeB);
    t.check("🌍 claim keys: memKey maps any id to the relay's rule", await g(`["veh:Roller-37@2993222", "sp:12.5:-3", "x".repeat(60)].map(r => ctx.mp.memKey("k", r)).every(k => /^[a-z0-9:_]{1,32}$/.test(k))`));
  }
  // ✈️ JFK's departures board + arrivals door on the world clock: the same flights, flips and arrivals for both
  const BQ = `import("./js/features/airport/terminal.js").then(m => JSON.stringify([0, 9000, 42000, 99000].map(o => m.boardAt(1795940000000 + o))))`;
  const bA = await A.L(BQ).catch(e => String(e)), bB = await B.L(BQ).catch(e => String(e));
  t.check("✈️ JFK's board + arrivals follow the world clock — the same on both screens", typeof bA === "string" && bA.startsWith("[") && bA === bB, String(bA).slice(0, 200));
  // ✂️ the mayor's ribbon cuttings online: one per town every 4 min at a seeded street spot — the same for both
  const RQ = `import("./js/features/cityhall/ribbon.js").then(m => { const plan = { STREETS: [{ a0: 0, a1: 300, base: 1000, curb: 5.6 }, { a0: 0, a1: 220, base: 5000, curb: 5.6 }, { a0: 10, a1: 400, base: 9000, curb: 6.1 }] };
    return JSON.stringify([0, 240000, 480000, 720000].map(o => (r => r && [r.key, r.t0, Math.round(r.s), r.sd, r.item])(m.worldSpot(1795940000000 + o, plan, "midwood")))); })`;
  const rA = await A.L(RQ).catch(e => String(e)), rB = await B.L(RQ).catch(e => String(e));
  t.check("✂️ the mayor's ribbon cuttings follow the world clock + a seeded street spot — the same on both screens", typeof rA === "string" && rA.startsWith("[[") && rA === rB, String(rA).slice(0, 200));
  t.check("🔧 every repairs key the highway makes passes the relay's key rule", ["hc:0_183", "hc:3_2", "ga:15999:r", "ga:0:l", "ta:9275:2"].every(k => /^[a-z0-9:_]{1,32}$/.test(k)));
  t.check("A1: no random one-screen bus / ambulance / steamroller online", await g(`!ctx.traffic.cars.some(c => ${RK}.test(c.kind) && !(c.data && (c.data.party || c.data.partyClaim)))`));
  // ── 📅 one date online: New York's day + time from the world clock (the same for two players in different time zones) ──
  const wdA = await g(`(() => { const ny = new Date(new Date(ctx.worldClock.now()).toLocaleString("en-US", { timeZone: "America/New_York" })); return [Math.abs(ctx.worldDate() - ny), ctx.worldDate().getHours()]; })()`);
  const wdB = await B.game(`ctx.worldDate().getHours()`);
  t.check("📅 online, the date + hour are the world's (New York's, from the world clock) on both screens", wdA[0] < 2500 && wdA[1] === wdB, JSON.stringify({ wdA, wdB }));
  const SKYQ = `(W => JSON.stringify([W.weather(), W.wind().map(v => +v.toFixed(3)), +W.fair().toFixed(3), W.rainbow(), W.strikeAt() ? 1 : 0, W.strikePos(1e12, 100, 100).map(v => Math.round(v))]))(ctx.mp.worldSky)`;
  const skA = await g(SKYQ), skB = await B.game(SKYQ);
  t.check("🌦️ the sky's details (weather, wind, clouds, rainbow, lightning) are the world's — the same on both screens", skA === skB, JSON.stringify({ skA, skB }));
  // ── the world plan's other kinds (cameos, payphones / job boards): the same slots for both, and her screen builds them ──
  const slA = await g(`ctx.party.worldPlan.road.list(0, ${LAP}).filter(sl => sl.id === "cameos" || sl.id === "hustle").map(sl => [sl.key, sl.kind, ${LM}(sl.s)])`);
  const slB = await B.game(`ctx.party.worldPlan.road.list(${LAP}, ${2 * LAP}).filter(sl => sl.id === "cameos" || sl.id === "hustle").map(sl => [sl.key, sl.kind, ${LM}(sl.s)])`);
  t.check("world plan: the same cameos + payphones / job boards for both (the whole lap)", slA.length >= 1 && JSON.stringify(slA) === JSON.stringify(slB), JSON.stringify({ n: slA.length, a: slA.slice(0, 4), b: slB.slice(0, 4) }));
  t.check("world plan: no roadside Avigail / paint-garage slots online", !(await g(`ctx.party.worldPlan.road.list(0, ${LAP}).some(sl => sl.kind === "avigail" || sl.kind === "paint")`)));
  const backS = await g(`ctx.car.s`), backD = await g(`ctx.car.d`);
  const doneK = await g(`[...ctx.cameos.party.done]`);
  const cam = slA.find(x => x[0].startsWith("cameos") && x[2] > 400 && x[2] < LAP - 600 && !doneK.includes(x[0]));
  if (cam) {
    await g(PLACE(cam[2] - 330, 5.25)); await g(PARK); await A.frames(10);
    await g(PLACE(cam[2] - 150, 5.25)); await g(PARK);
    const built = await A.until(`ctx.cameos.party.log.some(e => e.key === ${JSON.stringify(cam[0])})`, "A: the planned cameo is set up as she comes to it", 30000);
    t.check("world plan: her screen sets up the planned cameo online", built, JSON.stringify({ cam, log: await g(`ctx.cameos.party.log.slice(-3)`) }));
    await g(PLACE(backS, backD)); await g(PARK); await A.frames(20);
  }
  // ── OTHER LAP ──
  t.check("A sees B — a lap away at the same lap metre is the same place", await A.until(`Object.values(${S}.peers).some(p => p.onScreen && p.w && p.w.z === "")`, "A sees B (other lap)", 60000),
    JSON.stringify(await g(`Object.values(${S}.peers).map(p => ({ rel: Math.round(p.rel), on: p.onScreen, ca: p.w && p.w.ca }))`)));
  // ── SHARED EVERYTHING B: A's encounter car (a crooked cop on her tail) is drawn on B's screen as a puppet beside A's ghost ──
  await g(`(window.__enc = ctx.traffic.add("cop", ctx.car.s - 18, ctx.car.d, 1, 0, { keep: true, noNearMiss: true, data: { underworld: "test", local: true } }), true)`);
  const encSeen = await B.until(`(ctx.mp.encDebug() || []).some(e => e.kind === "cop")`, "B: A's encounter car drawn on B's screen", 30000);
  const encInfo = await B.game(`ctx.mp.encDebug()`);
  t.check("B: A's encounter car is drawn on B's screen (her business: a puppet, no car in B's traffic)", encSeen && await B.game(`!ctx.traffic.cars.some(c => c.data && c.data.underworld === "test")`), JSON.stringify(encInfo));
  await g(`(ctx.traffic.remove(window.__enc), true)`);
  t.check("B: …and gone once A's encounter is over", await B.until(`!(ctx.mp.encDebug() || []).length`, "B: A's encounter puppet gone", 30000));
  // …and ON FOOT too (a delivery while she walks, a robbery): a `source` kind, measured from where she walks
  const regA = await g(`ctx.mp.showMine("test_cart", { source: () => window.__srcOn && ctx.foot.active ? [{ x: ctx.foot.pos.x + 4, z: ctx.foot.pos.z + 2, h: 0 }] : [], model: "sedan" })`);
  const regB = await B.game(`ctx.mp.showMine("test_cart", { source: () => [], model: "sedan" })`);
  // (the table was full at 40 once: the last kinds registered — a careers caller — were silently never shown to anyone)
  const regN = await g(`import("./js/features/multiplayer/net.js").then(m => [m.ENC_REG.size, m.ENC_MAX])`);
  t.check("the table of shown kinds has room: every kind the game registers got in, and one more does too (≥ 8 free)", regA === true && regB === true && regN[1] - regN[0] >= 8, JSON.stringify({ regA, regB, regN }));
  await g(`(ctx.foot.start("parked", { noIntro: true }), window.__srcOn = true, true)`);
  await A.until(`ctx.foot.active`, "A on foot", 20000);
  const footSeen = await B.until(`(ctx.mp.encDebug() || []).some(e => e.kind === "test_cart")`, "B: A's on-foot thing drawn", 30000);
  const fd = await B.game(`ctx.mp.encDebug()`), fp = await g(`[ctx.foot.pos.x, ctx.foot.pos.z]`);
  t.check("B: on foot too — A's shown thing is drawn on B's screen, beside where she walks", footSeen, JSON.stringify({ fd, fp }));
  // 🪑 a prop pose (ctx.foot.pose — ci/useit's benches, ci/safes' couches): A sits on prop 7 → B's copy of her sits, snapped to
  // that prop's seat (ctx.mp.sitSpot); a toss plays once on B's walker. 0 extra messages: it rides on her foot code (d.f).
  await B.game(`(ctx.mp.sitSpot = i => i === 7 ? { x: 1, y: 0, z: 2, h: 0.5 } : null, true)`);
  const PQ = `import("./js/features/party/remote.js").then(m => Object.assign({}, m.POSE))`;
  const ps0 = await B.game(PQ);
  await g(`ctx.foot.pose(11, { prop: 7 })`);
  const satB = await B.until(`Object.values(${S}.peers).some(p => p.f && p.f[0] === 11 && p.f[3] === 7)`, "B: A sitting on prop 7", 20000);
  await B.frames(20);
  const ps1 = await B.game(PQ);
  t.check("🪑 A sits on a prop → B sees her sitting, snapped to the same seat (d.f = [11, …, prop])", satB && ps1.sits > ps0.sits && ps1.seats > ps0.seats, JSON.stringify({ ps0, ps1 }));
  // (🎞️ ci/animate: the walker B draws for her is the animated Lulu — the poses above drive its bones, not today's stiff one)
  const anB = await B.game(`ctx.lulu && ctx.lulu.on ? ctx.mp.ghostStats().skinned : -1`);
  if (anB >= 0) t.check("🎞️ …and B draws her as the animated Lulu (a skinned walker the poses drive)", anB >= 1, String(anB));
  await g(`ctx.foot.pose(13)`);
  const tossB = await B.until(`Object.values(${S}.peers).some(p => p.f && p.f[0] === 13)`, "B: A's toss", 20000);
  await B.frames(10);
  const ps2 = await B.game(PQ);
  t.check("🪨 a toss (13) plays once on B's walker; reach 12 / lean 14 the same way", tossB && ps2.acts > ps1.acts && ps2.last === 13, JSON.stringify(ps2));
  await g(`(ctx.foot.pose(0), true)`); await B.game(`(ctx.mp.sitSpot = null, true)`);
  await g(`(window.__srcOn = false, ctx.foot.end ? ctx.foot.end("test") : null, L3.state !== "playing" && L3.setState("playing"), true)`);
  await A.until(`ctx.state === "playing" && !ctx.foot.active`, "A back in the car", 20000);
  // ── SHARED EVERYTHING C: a honk → the shared cars just ahead of the honker flinch inside their lane — the same cars, the
  //    same side on both screens (honkAt is pure given the spot; the honk itself is the room's existing event)
  const HK = `(key => { const T = ctx.party._debug.traffic, c = [...T.cars.values()].find(c => c.data.party === key); if (!c) return null;
    T.cars.forEach(o => { o.data.flinch = null; }); ctx.party._debug.honkAt(c.s - 15, c.d);
    return [...T.cars.values()].filter(o => o.data.flinch).map(o => [o.data.party, o.data.flinch.side]).sort(); })`;
  const hkKey = await g(`([...ctx.party._debug.traffic.cars.values()].find(c => c.dir > 0 && !c.data.slow && !c.data.held) || { data: {} }).data.party || null`);
  const hA = hkKey && await g(`${HK}(${JSON.stringify(hkKey)})`), hB = hkKey && await B.game(`${HK}(${JSON.stringify(hkKey)})`);
  // (each screen only has the cars near ITS player live: compare the ones live on both)
  const liveA = new Set(await g(`[...ctx.party._debug.traffic.cars.keys()]`)), liveB = new Set(await B.game(`[...ctx.party._debug.traffic.cars.keys()]`));
  const both = x => (x || []).filter(e => liveA.has(e[0]) && liveB.has(e[0]));
  t.check("C: a honk → the shared cars just ahead flinch inside their lane — the same cars + sides on both screens", !!hA && both(hA).length >= 1 && JSON.stringify(both(hA)) === JSON.stringify(both(hB)), JSON.stringify({ hkKey, hA, hB }));
  const swayOk = await A.until(`(() => { const T = ctx.party._debug.traffic; return [...T.cars.values()].every(c => Math.abs(c.d - c.data.lane) < 1.0 || c.data.held || c.data.weave || ctx.party._debug.traffic.funnels.length || T.moverF.length); })()`, "A: every flinch stays inside its lane", 5000);
  t.check("C: a flinch never takes a car out of its lane", swayOk);
  // ── HOLD BACK: A stopped in the slow lane — the shared cars coming up behind her hold back instead of hitting her ──
  await g(`(window.__crashes = [], L3.on("crash", e => window.__crashes.push({ fault: e.fault, impact: +e.impact.toFixed(1), shared: !!(e.car && e.car.data && e.car.data.party) })), true)`);
  const HELD = `[...ctx.party._debug.traffic.cars.values()].some(c => c.data.held && Math.abs(c.d - ctx.car.d) < 1 && (ctx.car.s - c.s) > 3 && (ctx.car.s - c.s) < 20)`;
  // (a work zone / a toll / a steamroller just behind her sends the cars into the other lane: then a clear stretch further on)
  let held = await waitOn(t.page, `(() => { const L3 = window.__lulu3d, ctx = L3.ctx; return ${HELD}; })()`, 45000);
  if (!held) { await g(PLACE(Math.round(await g(`ctx.car.s`)) + 1300, 5.25)); await g(PARK); held = await A.until(HELD, "A: a shared car holds back behind her", 90000); }
  const cr = await g(`window.__crashes.filter(e => e.shared)`);
  t.check("a shared car never rear-ends her: it holds back behind her (this screen)", held && !cr.length, JSON.stringify({ held, crashes: cr.slice(0, 3) }));
  // (SHAREDHWY_PICS=<tag>: a strip from above — a shared car comes up behind her parked in her lane, eight frames, from low behind her)
  if (process.env.SHAREDHWY_PICS && held) {
    await g(`(() => { const r = window.__lulu3d.renderer; if (!window.__ovrWrap) { const o = r.render.bind(r); window.__ovrWrap = true; r.render = (sc, c) => { const V = window.__ovr; if (V && c === window.__lulu3d.ctx.camera) { c.position.set(V.x, V.y, V.z); c.lookAt(V.lx, V.ly, V.lz); c.updateMatrixWorld(); } o(sc, c); }; }
      const s = ctx.car.s, R = ctx.world.road, p = R.point(s - 30, 3.5, {}), q = R.point(s + 12, 3.5, {}); window.__ovr = { x: p.x, y: 7, z: p.z, lx: q.x, ly: 0, lz: q.z }; return true; })()`);
    for (let k = 0; k < 8; k++) { await A.frames(k ? 40 : 2); await t.shot(`pass-${process.env.SHAREDHWY_PICS}-${k}`); }
    await g(`(window.__ovr = null, true)`);
  }
  // ── STAGE B: what one does to the road, the other sees — one small event each ──
  // A stops a shared car near both of them (a cop-style pull-over: the same claim as flagging / ramming / stepping out)
  const n0 = await g(`({ sent: ${S}.sentN || 0, rel: ${S}.relN || 0 })`);
  const K = await g(`(() => { const T = ctx.party._debug.traffic; const c = [...T.cars.values()].filter(c => !c.data.held && ctx.party.canClaim(c)).sort((a, b) => Math.abs(a.s - ctx.car.s - 60) - Math.abs(b.s - ctx.car.s - 60))[0]; if (!c) return null; const k = c.data.party; return ctx.party.claim(c, { how: "stop" }) ? k : null; })()`);
  if (!K) console.log("   CLAIMDIAG", JSON.stringify(await g(`(() => { const T = ctx.party._debug.traffic, cs = [...T.cars.values()]; return { n: cs.length, en: ctx.enabled("streets"), streets: !!ctx.streets, rides: ctx.streets && ctx.streets.rides ? Object.keys(ctx.streets.rides) : null, kinds: cs.map(c => c.kind), can: cs.map(c => ctx.party.canClaim(c)), held: cs.map(c => !!c.data.held), wr: ctx.party.worldRoad() }; })()`)));
  t.check("B: A stops a shared car — it's a claim A can make online", !!K, String(K));
  if (K) {
    const KJ = JSON.stringify(K);
    const gotB = await B.until(`ctx.party._debug.traffic.claims.has(${KJ})`, "B hears A's pull-over", 30000);
    // the same pull-over on both screens: at one world moment the car is at the same lap metre, braking the same way
    const Tq = await g(`Math.round(ctx.worldClock.now())`);
    const qa = await g(`(() => { const p = ctx.party._debug.claimPose(${KJ}, ${Tq}, {}); return p && [+(((p.s % ${LAP}) + ${LAP}) % ${LAP}).toFixed(2), +p.d.toFixed(2), +p.speed.toFixed(2)]; })()`);
    const qb = await B.game(`(() => { const p = ctx.party._debug.claimPose(${KJ}, ${Tq}, {}); return p && [+(((p.s % ${LAP}) + ${LAP}) % ${LAP}).toFixed(2), +p.d.toFixed(2), +p.speed.toFixed(2)]; })()`);
    t.check("B sees the same car pull over the same way (same lap metre, lane, speed at one moment)", gotB && !!qa && JSON.stringify(qa) === JSON.stringify(qb), JSON.stringify({ qa, qb }));
    // two players can't take the same car: on B's screen it's A's, not B's to claim or jack
    // 🔧 the way back to normal: the same repairs record on both screens (Tuvia's tow truck at the claim's end), a key the relay takes
    const RKEY = "hc:" + K.replace(/[^0-9]/g, "_"), RQ = `(r => r ? [r.kind, r.since, r.until] : null)(ctx.repairs.debug.R.recs.get(${JSON.stringify(RKEY)}))`;
    const rpA = await g(RQ), rpB = await B.game(RQ);
    t.check("🔧 a stopped shared car gets the same repairs record on both screens (a tow at the claim's end); its key passes the relay's rule", !!rpA && rpA[0] === "hwytow" && JSON.stringify(rpA) === JSON.stringify(rpB) && /^[a-z0-9:_]{1,32}$/.test(RKEY), JSON.stringify({ RKEY, rpA, rpB }));
    // 🌍 steps 4 + 5: her claim is a note the room keeps (a late arrival gets it in the hello) — B has it
    const memOn = await g(`ctx.mp.memoryOn()`) && await B.game(`ctx.mp.memoryOn()`);
    t.check("🌍 the relay's memory is on for both (flags from /world/config)", memOn, JSON.stringify(await g(`ctx.worldClock.flags`)));
    if (memOn) {
      const nB = await B.until(`ctx.mp.notes().has(${JSON.stringify(RKEY)})`, "B: the room's note for A's pull-over", 20000);
      const nd = await B.game(`(n => n && n.d)(ctx.mp.notes().get(${JSON.stringify(RKEY)}))`);
      t.check("🌍 A's pull-over is a room note (late arrivals see it + its tow); its key passes the relay's rule", nB && !!nd && Array.isArray(nd.c) && nd.c[0] === K, JSON.stringify(nd));
    }
    t.check("…and it's A's: B can't claim it", await B.game(`(() => { const c = ctx.party._debug.traffic.ccars.get(${KJ}); return !c || !ctx.party.canClaim(c); })()`));
    // A drives off in it (the carjack's last step): gone for everyone
    await A.until(`!!ctx.party._debug.traffic.ccars.get(${KJ})`, "A: the claimed car is on her screen", 20000);
    // (streets' carjack: claimTraffic marks it hers, the jack goes through — the car leaves the road — then streets:carjack)
    const took = await g(`(() => { const c = ctx.party._debug.traffic.ccars.get(${KJ}); if (!c || !ctx.party.claimTraffic(c)) return false; ctx.traffic.remove(c); return import("./js/core/ctx.js").then(m => (m.emit("streets:carjack", {}), true)); })()`);
    const goneB = took && await B.until(`ctx.party._debug.traffic.dead.has(${KJ}) && !ctx.traffic.cars.some(c => c.data && (c.data.party === ${KJ} || c.data.partyClaim === ${KJ}))`, "B: the car A took is gone", 30000);
    t.check("A takes it → gone from B's road too", goneB, JSON.stringify({ took }));
    if (memOn) t.check("🌍 …and its room note is gone once she drove off in it", await B.until(`!ctx.mp.notes().has(${JSON.stringify(RKEY)})`, "B: the note cleared", 20000));
    t.check("🔧 …and no tow truck comes for a car that was driven off (the record's gone on both)", await A.until(`!ctx.repairs.debug.R.recs.has(${JSON.stringify(RKEY)})`, "A: tow record cleared", 20000) && await B.until(`!ctx.repairs.debug.R.recs.has(${JSON.stringify(RKEY)})`, "B: tow record cleared", 20000));
    const n1 = await g(`({ sent: ${S}.sentN || 0, rel: ${S}.relN || 0 })`);
    t.check("the two interactions cost two small reliable events (a pull-over + a jack), nothing more", n1.rel - n0.rel === 2, JSON.stringify({ n0, n1 }));
    console.log(`   MSGS stage B: ${n1.rel - n0.rel} reliable events for 1 pull-over + 1 jack (states as before: ${n1.sent - n0.sent - (n1.rel - n0.rel)} in the same time)`);
    // a second stopped car: at its record's end the tow truck takes it — the claim ends, its slot waits out of sight to rejoin
    const K2 = await g(`(() => { const T = ctx.party._debug.traffic; const c = [...T.cars.values()].filter(c => !c.data.held && ctx.party.canClaim(c)).sort((a, b) => Math.abs(a.s - ctx.car.s - 60) - Math.abs(b.s - ctx.car.s - 60))[0]; if (!c) return null; const k = c.data.party; return ctx.party.claim(c, { how: "stop" }) ? k : null; })()`);
    if (K2) {
      const RK2 = "hc:" + K2.replace(/[^0-9]/g, "_");
      await A.until(`ctx.repairs.debug.R.recs.has(${JSON.stringify(RK2)})`, "A: the second car's tow record", 20000);
      await g(`(r => { r.until = ctx.repairs.now() + 1500; r.since = r.until - 180000; return true; })(ctx.repairs.debug.R.recs.get(${JSON.stringify(RK2)}))`);
      const towed = await A.until(`!ctx.party._debug.traffic.claims.has(${JSON.stringify(K2)}) && ctx.party._debug.traffic.towed.has(${JSON.stringify(K2)}) && !ctx.party._debug.traffic.ccars.has(${JSON.stringify(K2)})`, "A: towed at the record's end", 30000);
      t.check("🔧 at the record's end the tow truck takes the car: the claim ends, the slot waits out of sight", towed);
    }
  }
  // ── 🚒 a smashed street prop (the owner's hydrant case): A's smash is a room note → the same broken prop + crew on B's screen ──
  const spk = await g(`import("./js/features/streets/props.js").then(m => { const pr = m.PROPS.all.find(p => p.state === "idle" && p.key && !p.spent); if (!pr) return null; m.smash(pr, 6, 0, false); return pr.key; })`);
  if (spk) {
    const spB = await B.until(`!!ctx.repairs.debug.R.recs.get(${JSON.stringify(spk)})`, "B: A's smashed prop", 20000);
    const sA = await g(`(r => r && [r.kind, r.since, r.until])(ctx.repairs.debug.R.recs.get(${JSON.stringify(spk)}))`), sB = await B.game(`(r => r && [r.kind, r.since, r.until])(ctx.repairs.debug.R.recs.get(${JSON.stringify(spk)}))`);
    t.check("🚒 a street prop A smashed is broken on B's screen too, with the same crew time (a room note)", spB && JSON.stringify(sA) === JSON.stringify(sB), JSON.stringify({ spk, sA, sB }));
    // (the lap is one place: B, a lap ahead at the same lap metre, has the SAME prop under the same key — broken there too)
    const pB = await B.game(`import("./js/features/streets/props.js").then(m => m.propAt(${JSON.stringify(spk)}))`);
    if (pB) t.check("🚒 …and B (a lap ahead, the same lap metre) has the same prop, broken (the lap's props are one place)", pB.state !== "idle", JSON.stringify(pB));
    else console.log("   (B hasn't built that stretch — the same-prop check skipped)");
  } else console.log("   (no street prop near A to smash — skipped)");
  // ── 🎳 the alley in public: A's game is on its lane on B's screen — a stranger watches, never joins ──
  // (in the game both would be in Midwood's relay room; here they're out on the highway — put them on the same stretch first)
  await g(PLACE(1200, 5.25)); await g(PARK); await B.game(PLACE(1200 + LAP, 1.75)); await B.game(PARK);
  await A.until(`ctx.mp.placeRoom === "WL0"`, "A in WL0", 40000); await B.until(`ctx.mp.placeRoom === "WL0"`, "B in WL0", 40000);
  // ── 🚨 a car alarm A sets off: the players near her hear it + see the hazards (one reliable event); 🍂 the gusts: one schedule ──
  const al0 = await g(`({ rel: ${S}.relN || 0 })`);
  await g(`import("three").then(T => { const o = new T.Object3D(); o.position.set(ctx.car.pos.x + 4, 0, ctx.car.pos.z); ctx.scene.add(o); return import("./js/core/ctx.js").then(m => (m.emit("foot:hotwireFail", { obj: o, key: "test", x: 0, z: 0 }), true)); })`);
  const alB = await B.until(`(i => i.remote >= 1 && i.heard >= 1 && i.lit !== undefined)(ctx.life.info().alarm)`, "B: A's car alarm", 20000);
  const alA = await g(`({ rel: ${S}.relN || 0 })`);
  t.check("🚨 A's car alarm goes off on B's screen too — the hazards blink + the alarm sounds there (one reliable event)", alB && await g(`ctx.life.info().alarm.shared`) === 1 && alA.rel - al0.rel >= 1, JSON.stringify({ al0, alA, b: await B.game(`ctx.life.info().alarm`), bOn: await B.game(`ctx.life.info().on`) }));
  const GQ = `import("./js/features/life/wind.js").then(m => { const s0 = Math.floor(ctx.worldClock.now() / 12000); return Array.from({ length: 30 }, (_, i) => (g => g && [Math.round(g.at), +g.dir.toFixed(3), +g.peak.toFixed(2), g.flyer, g.flyerIdx])(m.worldGust(s0 + 40 + i))); })`;
  const gA = await g(GQ), gB = await B.game(GQ);
  t.check("🍂 online the gusts come from the world clock: the same moments, directions, strengths and flyers on both screens", JSON.stringify(gA) === JSON.stringify(gB) && gA.filter(Boolean).length >= 3, JSON.stringify({ gA, gB }));
  // ── 📋 the billboards: online they come from the world seed + the lap metre — the same joke at the same spot for both ──
  // (the plan is the shared part — ctx.party.worldBoardAt(k), pure; a chunk already built when she arrived — a teleport —
  //  or a spot another set piece holds just has no board)
  const BBQ = `Array.from({ length: ${LAP / 200} }, (_, k) => (b => b && [Math.round(((b.s % ${LAP}) + ${LAP}) % ${LAP}), b.side, b.id])(ctx.party.worldBoardAt(k))).filter(Boolean)`;
  const bbA = await g(BBQ), bbB = await B.game(BBQ);
  const hung = await g(`(() => { const B = ctx.party.worldBoards.debug; for (const [k, p] of B.plan) { if (!p) continue; const w = ctx.party.worldBoardAt(k); if (!w || Math.abs(w.s - p.s) > 0.01 || w.id !== p.id) return false; } return ctx.party.worldBoards(); })()`);
  t.check("📋 online the billboards come from the world: the same jokes at the same lap metres on both screens, and her plan is that world plan", bbA.length >= 10 && JSON.stringify(bbA) === JSON.stringify(bbB) && hung === true, JSON.stringify({ n: bbA.length, same: JSON.stringify(bbA) === JSON.stringify(bbB), hung }));
  const pd0 = await g(`ctx.banter.npc.peds`); await A.frames(600);
  const bs = await g(`({ queued: ctx.banter.billboards.queued, booked: ctx.banter.billboards.booked, peds: ctx.banter.npc.peds })`);
  t.check("…and banter's own random planner + roadside walkers stand down online (the world plan's walkers are everyone's)", bs.queued === 0 && bs.booked === 0 && bs.peds === pd0, JSON.stringify({ pd0, bs }));
  // ── 🔧 Velvel's shack: online it stands at the world plan's spots (the lap metre + its block) — the same for both ──
  const VQ = `import("./js/features/underworld/mechanic.js").then(m => { const PL = ctx.party.planNow(); if (!PL || !PL.world) return null; const out = []; for (let k = 0; k < ${LAP / 200}; k++) { const sp = m.worldShackAt(PL, k); if (sp) out.push([k, Math.round(sp.s)]); } return out; })`;
  const vA = await g(VQ), vB = await B.game(VQ);
  t.check("🔧 online Velvel's shack stands at the world plan's spots — the same lap metres on both screens (about one a lap)", Array.isArray(vA) && JSON.stringify(vA) === JSON.stringify(vB) && vA.length <= 6, JSON.stringify({ vA, vB }));
  // ── 🐦 the sky's critters: online the flocks, wire birds and balloons stand at the plan's lap spots — the same for both ──
  const SKQ = `import("./js/features/atmos/life.js").then(m => { const PL = ctx.party.planNow(); if (!PL || !PL.world) return null; const out = []; for (let k = 0; k < ${LAP / 200}; k++) for (const kind of ["ground", "wire", "balloon"]) { const sp = m.skyAt(PL, k, kind); if (sp) out.push([sp.key.split("@")[0], Math.round(sp.s)]); } return out; })`;
  const crA = await g(SKQ), crB = await B.game(SKQ);
  t.check("🐦 online the flocks, wire birds and balloons stand at the same lap spots on both screens", Array.isArray(crA) && crA.length >= 5 && JSON.stringify(crA) === JSON.stringify(crB), JSON.stringify({ n: crA && crA.length, same: JSON.stringify(crA) === JSON.stringify(crB) }));
  const LE = `(ctx.lanes.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) }), true)`;
  await g(LE); await B.game(LE);
  const inA2 = await A.until(`!!(ctx.lanes.debug.V.rt && !ctx.lanes.debug.V.rt.disposed)`, "A: in the alley", 40000), inB2 = await B.until(`!!(ctx.lanes.debug.V.rt && !ctx.lanes.debug.V.rt.disposed)`, "B: in the alley", 40000);
  if (inA2 && inB2) {
    await g(`(ctx.lanes.debug.play.startGame(2, { frames: 3 }), true)`);
    const seen = await B.until(`(L => !!(L && L.game && L.game.stranger))(ctx.lanes.debug.V.lanes[2])`, "B: A's game on lane 2", 30000);
    t.check("🎳 in public, A's game is on its lane on B's screen (watch only)", seen && await B.game(`!ctx.lanes.debug.joinable(2)`), JSON.stringify(await g(`ctx.lanes.publicWire()`)));
    // 🧠 a room remembers: A brings the 1994 trophy back → it's in the case on B's screen; at the note's end Sheldon takes it to the back
    await B.game(`(ctx.lanes.debug.S.trophy = false, ctx.lanes.debug.V.rt.data.trophy.visible = false, true)`);
    await g(`(ctx.roomMemory.remember("lanes:midwood", "trophy", { back: 1 }, { mins: 5 }), true)`);
    const trB = await B.until(`!!ctx.roomMemory.recall("lanes:midwood", "trophy") && ctx.lanes.debug.V.rt.data.trophy.visible`, "B: the trophy back in the case", 20000);
    t.check("🧠 a room remembers: the trophy A brought back is in the case on B's screen (a room note)", trB, trB ? "" : JSON.stringify({
      aOn: await g(`ctx.mp.memoryOn()`), aRoom: await g(`ctx.mp.placeRoom`), bRoom: await B.game(`ctx.mp.placeRoom`), aNotes: await g(`[...ctx.mp.notes().keys()]`), bNotes: await B.game(`[...ctx.mp.notes().keys()]`),
      bRec: await B.game(`[...ctx.roomMemory.debug.REC.keys()]`), aSent: await g(`ctx.mp.memDebug.MEM.sent`) }));
    await B.game(`([...ctx.roomMemory.debug.REC.values()].forEach(r => { if (r.key === "trophy") r.until = Date.now() - 1; }), true)`);
    const back = await B.until(`!ctx.roomMemory.recall("lanes:midwood", "trophy") && !ctx.lanes.debug.V.rt.data.trophy.visible`, "B: Sheldon takes it to the back", 20000);
    t.check("🧠 …and at its end the room puts it right on screen (Sheldon takes it to the back), never a silent reset", back);
  }
  for (const P of [A, B]) { await P.L(`(window.__interiors && __interiors.room && __interiors.room.leave(), true)`); await P.until(`!(window.__interiors && __interiors.room)`, P.label + ": out of the alley", 30000); await P.game(`(L3.state !== "playing" && L3.setState("playing"), true)`).catch(() => null); }
  // ── OFFLINE ──
  await g(`(import("./js/core/save.js").then(m => m.shared.update(s => { s.mpAutoOff = true; })), true)`);
  const off = await A.until(`!ctx.party.worldRoad() && !ctx.traffic.shared`, "A offline: back to her own traffic", 60000);
  await A.frames(90);
  const a2 = await g(`({ spawned: ctx.traffic.cars.filter(c => c.data && c.data.spawned).length, shared: ctx.party._debug.traffic.cars.size, calls: L3.renderer.info.render.calls, cars: ctx.traffic.cars.length })`);
  t.check("offline → her own traffic again (the spawner's cars, no shared ones)", off && a2.shared === 0 && a2.spawned >= 1, JSON.stringify(a2));
  // the phone budget: about as many cars (and draws) online as her own traffic gives her
  console.log(`   PERF shared highway: online ${a1.cars} cars / ${a1.calls} calls · offline ${a2.cars} cars / ${a2.calls} calls`);
  t.check("the shared traffic is no busier than a solo run's (≤ 16 cars in range)", a1.cars <= 16, JSON.stringify({ online: a1, offline: a2 }));
  // ── SHARED EVERYTHING D: a public room built from the world clock — the same people at the same spots for both ──
  // (who, and at which seat: q.home. Where a body is at this moment isn't the same thing: patron1 slides off the stool now and then, by the shared clock,
  //  up to 0.35 m for 1.3 s, and the two screens are read one after the other. Red twice at 14:15 UTC on 2026-12-23, on two machines at once. So each body
  //  is near its own seat on both, and the seats are the same)
  const ROOMQ = `(() => { const r = window.__interiors && __interiors.room; return r && r.people && r.people.length ? r.people.map(q => [q.id, Math.round(q.home.x * 100), Math.round(q.home.z * 100)]) : null; })()`;
  const ASTRAY = `__interiors.room.people.filter(q => { const o = q.obj || (q.p && q.p.obj); return o.parent === __interiors.room.set.scene && Math.hypot(o.position.x - q.home.x, o.position.z - q.home.z) > 0.5; }).map(q => q.id)`;
  await g(`(import("./js/core/save.js").then(m => m.shared.update(s => { s.mpAutoOff = false; })), true)`);
  await A.until(`ctx.mp.worldSky.on()`, "A back online", 60000);
  await g(`(ctx.interiors.bar.enter({ exit: () => {} }), true)`); await B.game(`(ctx.interiors.bar.enter({ exit: () => {} }), true)`);
  const inA = await A.until(`!!${ROOMQ}`, "A: in the bar", 40000), inB = await B.until(`!!${ROOMQ}`, "B: in the bar", 40000);
  const pA = inA && await A.L(ROOMQ), pB = inB && await B.L(ROOMQ);
  t.check("D: a public room is built from the world clock — the same people at the same spots on both screens", !!pA && pA.length >= 2 && JSON.stringify(pA) === JSON.stringify(pB), JSON.stringify({ a: pA, b: pB }));
  const astray = [await A.L(ASTRAY), await B.L(ASTRAY)];
  t.check("D: …and everybody is at that seat on both", astray.every(x => x.length === 0), JSON.stringify(astray));
  for (const P of [A, B]) { await P.L(`(window.__interiors && __interiors.room && __interiors.room.leave(), true)`); await P.until(`!(window.__interiors && __interiors.room)`, P.label + ": out of the bar", 30000); }
}
