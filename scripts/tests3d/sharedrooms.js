// 🏠 ONE ROOM FOR EVERYONE (ci/sharedrooms — the owner: "everything should be the same for everyone and friends"): two
// strangers online in the same public room (the bar) on the LOCAL relay (never production):
//   SAME ROOM   both screens say it's the same shared room (the engine's shareKey: def id + instance — together/rooms.js)
//   SAME LIFE   the room's people live on the WORLD clock: their repeating moments (rt.every) fire on the same beat with the
//               same dice → the same lines from the same people, in the same order, on both screens (0 messages)
//   SEEN        A talks to someone → on B's screen that person turns and talks too (one "rx" room event, ≤ 1 / 2 s);
//               the dialogue + coins stay A's
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 31000 + ((process.pid + 13) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,interiors,foot,together,party,atmos,airport&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const RT = `import("./js/features/interiors/engine.js")`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: "sharedrooms",
  fast: false,          // (relay pages: a real performance.now — the world clock is built on it)
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 200, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(5 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("sharedrooms threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const ENTER = `(ctx.foot && ctx.foot.active && ctx.foot.end("test"), ctx.interiors.bar.enter({ exit: () => L3.setState("playing") }), true)`;
const INFO = `${RT}.then(m => { const rt = m.current(); return rt ? { key: rt.shareKey || null, shared: rt.shared, ready: !!rt.ready, people: rt.people.map(q => q.id) } : null; })`;
const SAID = `${RT}.then(m => m.SHARE_STATS.said.slice())`;
// every visible room bubble's box on screen (px) vs the corner HUD (pills, ❚❚, 📱) → the overlaps (the owner: no clutter)
const OVER = `${RT}.then(m => { const rt = m.current(); if (!rt) return []; const cam = rt.set.camera, W = innerWidth, H = innerHeight, out = [];
  const hud = [...document.querySelectorAll("#hud .hud-tl .pill, #pauseBtn, #phoneBtn, .int-chip")].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
  const V = rt.lulu.obj.position.constructor, R = new V().setFromMatrixColumn(cam.matrixWorld, 0), U = new V().setFromMatrixColumn(cam.matrixWorld, 1);
  const px = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H, q.z]; };
  for (const b of rt.bubbles.list) { if (b.mat.opacity < 0.05) continue; const P = b.sp.position, hw = b.sp.scale.x * b.fill / 2, hh = b.sp.scale.y / 2;
    const l = px(P.clone().addScaledVector(R, -hw)), r = px(P.clone().addScaledVector(R, hw)), t = px(P.clone().addScaledVector(U, hh)), bo = px(P.clone().addScaledVector(U, -hh));
    if (l[2] >= 1) continue; const box = { x0: l[0], x1: r[0], y0: t[1], y1: bo[1] };
    for (const h of hud) if (box.x1 > h.left && box.x0 < h.right && box.y1 > h.top && box.y0 < h.bottom) out.push([b.text, Math.round(box.x0), Math.round(box.y0), Math.round(box.x1), Math.round(box.y1)]); }
  return out; })`;

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await A.until(`["playing", "footRun"].includes(__lulu3d.state)`, "A: her run starts", 120000)) return;
  if (!await A.until(`${S}.connected && ctx.mp.worldSky && ctx.mp.worldSky.on()`, "A: online, the world clock measured", 90000)) return;
  const B = await guestPage(t, "B", { totalCoins: 50, ownedSkins: ["pink", "gold"], selectedSkin: "gold", mpName: "Latke Legend" }, Q(URL));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await B.until(`["playing", "footRun"].includes(__lulu3d.state) && ${S}.connected && ctx.mp.worldSky.on()`, "B: online", 120000)) return;

  // ── SAME ROOM ──
  await g(ENTER); await B.game(ENTER);
  for (const P of [A, B]) if (!await P.until(`__lulu3d.state === "interior"`, `${P.label}: inside the bar`, 60000)) return;
  for (const P of [A, B]) await P.until(`${RT}.then(m => !!(m.current() && m.current().ready))`, `${P.label}: the bar is built`, 60000);
  const iA = await g(INFO), iB = await B.game(INFO);
  t.check("🏠 both screens are in ONE shared room (the same shareKey), on the world clock", !!iA && !!iB && !!iA.key && iA.key === iB.key && iA.shared && iB.shared, JSON.stringify({ iA, iB }));
  t.check("…with the same people in it", JSON.stringify(iA.people) === JSON.stringify(iB.people), JSON.stringify({ a: iA.people, b: iB.people }));

  // ── SAME LIFE: the people's lines on both screens over ~40 s ──
  const CLR = `${RT}.then(m => { m.SHARE_STATS.said.length = 0; m.SHARE_STATS.fired.length = 0; return true; })`;
  await g(CLR); await B.game(CLR);
  const overlaps = [];
  // (waits in GAME frames on both pages, never wall time: a CI runner with two pages can pause one that nobody drives — the
  //  room stopped, 0 lines heard. ≥ 20 steps of 60 frames each, and on until both screens have heard ≥ 6 lines, ≤ 60 steps)
  const nSaid = P => P.game(`${RT}.then(m => m.SHARE_STATS.said.length)`);
  for (let i = 0; i < 60; i++) {
    await Promise.all([A.frames(60), B.frames(60)]);
    for (const P of [A, B]) for (const o of await P.game(OVER)) overlaps.push([P.label].concat(o));
    if (i >= 19 && (await nSaid(A)) >= 6 && (await nSaid(B)) >= 6) break;
  }
  // the beats that fired (timer # : beat #) — the same moments on both screens (the window's ends may differ by one)
  const fA = await g(`${RT}.then(m => m.SHARE_STATS.fired.slice())`), fB = await B.game(`${RT}.then(m => m.SHARE_STATS.fired.slice())`);
  const both = fA.filter(x => fB.includes(x)), any = new Set(fA.concat(fB));
  console.log(`   SAME BEATS: A ${fA.length} · B ${fB.length} · in common ${both.length} of ${any.size}`);
  t.check("🏠 the room's moments fire on the same world-clock beats on both screens", both.length >= 4 && both.length >= any.size * 0.75, JSON.stringify({ fA, fB }));
  const sA = await g(SAID), sB = await B.game(SAID);
  // (each line remembers the beat that made it: for every beat both screens heard, the same person said the same line — the
  //  ORDER they reach the log isn't compared: on a very slow runner two beats can land in one frame, a line can wait for
  //  the room's title card — casino agent, CI 47404483767)
  const byA = new Map(sA.filter(x => x[2]).map(x => [x[2] + "|" + x[1], x])), byB = new Map(sB.filter(x => x[2]).map(x => [x[2] + "|" + x[1], x]));
  const beatsA = new Set(sA.filter(x => x[2]).map(x => x[2])), beatsB = new Set(sB.filter(x => x[2]).map(x => x[2]));
  const common = [...beatsA].filter(b => beatsB.has(b));
  const differ = common.filter(b => JSON.stringify(sA.filter(x => x[2] === b).map(x => x.slice(0, 2)).sort()) !== JSON.stringify(sB.filter(x => x[2] === b).map(x => x.slice(0, 2)).sort()));
  const ST = `${RT}.then(m => { const S = m.SHARE_STATS; return { calls: S.calls, held: S.held, errs: S.errs, lastErr: S.lastErr || "", beats: S.beats }; })`;
  console.log(`   SAME LIFE: A heard ${sA.length} lines, B ${sB.length} · beats both heard ${common.length}, the words differ in ${differ.length} · A ${JSON.stringify(await g(ST))} · B ${JSON.stringify(await B.game(ST))}`);
  t.check("🏠 the room's people say the same lines on both screens — beat for beat (world-clock beats, the room's dice)", sA.length >= 4 && sB.length >= 4 && common.length >= 3 && differ.length === 0, JSON.stringify({ common: common.length, differ: differ.slice(0, 4), a: sA.slice(-5), b: sB.slice(-5) }));

  // ── SEEN: A talks to someone → B sees that person turn to her and talk ──
  // (someone B can see right now — so the 💬 over them is on B's screen, not hidden)
  const onB = await B.game(`${RT}.then(m => { const rt = m.current(), cam = rt.set.camera; return rt.people.filter(q => { const v = q.p.obj.position.clone(); v.y += 1.8; v.project(cam); return v.z < 1 && Math.abs(v.x) < 0.8 && v.y > -0.6 && v.y < 0.6; }).map(q => q.id); })`);
  const who = await g(`${RT}.then(m => { const rt = m.current(), seen = ${JSON.stringify(onB)}; const hs = rt.hots.filter(h => h.who && rt.byId[h.who]); const h = hs.find(h => seen.includes(h.who)) || hs[0]; if (!h) return null; rt.use(h); return h.who; })`);
  console.log("   SEEN: B can see", JSON.stringify(onB), "· A talks to", who);
  t.check("A uses a hotspot with a person in it", !!who, String(who));
  const seen = await B.until(`${RT}.then(m => { const rt = m.current(); const q = rt && rt.byId[${JSON.stringify(who)}]; return !!(q && q.rxT > 0); })`, "B: that person turns and talks", 15000);
  const rx = { A: await g(`import("./js/features/together/rooms.js").then(m => Object.assign({}, m.rxDebug))`), B: await B.game(`import("./js/features/together/rooms.js").then(m => Object.assign({}, m.rxDebug))`) };
  t.check("🏠 SEEN: A talks to someone in the room → on B's screen they turn and talk too", seen && rx.B.got >= 1, JSON.stringify(rx));
  t.check("…for one room event (no streaming)", rx.A.sent === 1, JSON.stringify(rx));
  // the 💬 on B: over that person's head (within ~15 % of the screen of it) or hidden — never in a corner on the HUD
  await B.frames(6);
  const mark = await B.game(`${RT}.then(m => { const rt = m.current(), cam = rt.set.camera, b = rt.bubbles.list.find(b => b.text === "• • •"); if (!b) return { none: true };
    const q = rt.byId[${JSON.stringify(who)}], head = q.p.obj.position.clone(); head.y += 2.0; const a = b.sp.position.clone().project(cam), h = head.project(cam);
    return { off: !!b.off, op: b.mat.opacity, d: Math.hypot((a.x - h.x) / 2, (a.y - h.y) / 2) }; })`);
  for (const o of await B.game(OVER)) overlaps.push(["B"].concat(o));
  for (const o of await g(OVER)) overlaps.push(["A"].concat(o));
  t.check("🏠 B's talking mark (• • •) sits over that person's head (or is hidden while they're off screen)", !!mark && (mark.none || mark.off || mark.d < 0.15), JSON.stringify(mark));
  t.check("🏠 no room bubble ever covers the corner HUD (hearts / coins, ❚❚, 📱) on either screen", overlaps.length === 0, JSON.stringify(overlaps.slice(0, 5)));
  await t.shot("sharedrooms-A");
  await B.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "sharedrooms-B.png") }).catch(() => { });

  // ── WALKERS: JFK's hall — everyone walking a route (the suitcase laps, the family, the guard's beat) is where the WORLD
  //    clock says on every screen: the same start along the route (u0) for each walker on both screens, the same spot now ──
  for (const P of [A, B]) await P.game(`(window.__interiors.room && window.__interiors.room.leave(), true)`);
  for (const P of [A, B]) await P.until(`__lulu3d.state !== "interior"`, `${P.label}: out of the bar`, 30000);
  for (const P of [A, B]) await P.game(`(ctx.airport.debug.enterTerminal(), true)`);
  for (const P of [A, B]) if (!await P.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.def.id === "terminal" && window.__interiors.room.ready`, `${P.label}: inside the terminal`, 120000)) return;
  await A.frames(30); await B.frames(30);
  const WK = `(() => { const C = window.__interiors.room.data.crowd; return C.agents.filter(a => a.path && a.u0 != null).map(a => +(((a.u0 % 1000) + 1000) % 1000).toFixed(2)); })()`;
  const wA = await g(WK), wB = await B.game(WK);
  const same = wA.length >= 4 && wA.length === wB.length && wA.every((u, i) => Math.abs(u - wB[i]) < 0.05);
  console.log(`   WALKERS: A ${JSON.stringify(wA.slice(0, 6))} · B ${JSON.stringify(wB.slice(0, 6))}`);
  t.check("🏠 JFK's walkers are on the world clock: each one at the same point of her route on both screens", same, JSON.stringify({ wA, wB }));

  // ── SHUL: the gabbai's pacing + the kids' laps are on the world clock too (redsweep2): the same phase for each walker on
  //    both screens (the room's dice), and where they stand now agrees ──
  for (const P of [A, B]) await P.game(`(window.__interiors.room && window.__interiors.room.leave(), true)`);
  for (const P of [A, B]) await P.until(`__lulu3d.state !== "interior"`, `${P.label}: out of the terminal`, 30000);
  for (const P of [A, B]) await P.game(`(ctx.foot && ctx.foot.active && ctx.foot.end("test"), ctx.interiors.shul.enter({ exit: () => L3.setState("playing"), door: "shul", from: "foot" }), true)`);
  for (const P of [A, B]) if (!await P.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.def.id === "shul" && window.__interiors.room.ready`, `${P.label}: inside the shul`, 60000)) return;
  await A.frames(30); await B.frames(30);
  const SHW = `(() => { const rt = window.__interiors.room, V = rt.data.V; return { kind: V.P.kind, hour: +(((ctx.atmos && ctx.atmos.clock) || 0)).toFixed(3), mode: ctx.atmos && ctx.atmos.mode, shared: rt.shared, key: rt.shareKey || null, ph: V.walkers.map(w => +w.t0.toFixed(3)).concat(V.loops.map(l => +l.t0.toFixed(3))), at: V.walkers.concat(V.loops).map(w => [+w.rec.p.obj.position.x.toFixed(2), +w.rec.p.obj.position.z.toFixed(2)]) }; })()`;
  const shA = await g(SHW), shB = await B.game(SHW);
  console.log(`   SHUL: A ${JSON.stringify(shA)} · B ${JSON.stringify(shB)}`);
  t.check("🏠 the shul is one shared room (same key, shared)", !!shA.shared && !!shB.shared && shA.key === shB.key, JSON.stringify({ a: shA.key, b: shB.key }));
  t.check("🏠 the shul's walkers have the same phase on both screens (and there are some)", shA.ph.length >= 1 && JSON.stringify(shA.ph) === JSON.stringify(shB.ph), JSON.stringify({ a: shA.ph, b: shB.ph }));
  t.check("🏠 …and stand within a metre of each other right now (the world clock, not each screen's own timer)", shA.at.length >= 1 && shA.at.length === shB.at.length && shA.at.every((p, i) => Math.hypot(p[0] - shB.at[i][0], p[1] - shB.at[i][1]) < 1.0), JSON.stringify({ a: shA.at, b: shB.at }));
}
