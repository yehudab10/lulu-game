// 💰 ci/earn — A SCRIPTED PLAY-THROUGH (the coordinator, 2026-11-29: "tell me the measured casual and mixed figures from an
// actual scripted play-through, not the sum of caps"). A bot plays a session like a person:
//   • starts at HOME on foot with Ima's list (the title's ▶ PLAY), walks Midwood's real sidewalks at a walking pace, drives
//     its real streets at ~25 mph (turning at random crossings), cruises the highway on the lane-holding autopilot (part of
//     the time steering for coin trails), and goes back into town by its exit
//   • reacts ONLY to what a player would see: the ✋ prompt she's standing at (TAKE A SHIFT, PICK UP THE…, LEND A HAND,
//     a shop's WALK IN), a lost thing glinting within 30 m, someone waving for a ride within 70 m ahead — each with the
//     persona's chance (a player doesn't take everything); a timed task is done at a run (3.5 m/s) / ~20 mph in the car
//   • simulated, and said so: a rest-area stop is 45 s parked + Mr. Feldman's box (the bot doesn't drive the ramps);
//     straight lines between points in town (no pathfinding; slower speeds make up for the detours); no crashes / cops
//     (invulnerable + law held — a real player's good-day bonus is NOT certain); hustle side jobs aren't played (they're
//     the same before and after)
// The SAME script runs twice: BEFORE (the old pays — Ima's list 15 / 40, favours ½, no good day — and features/earn off)
// and AFTER. Coins are counted from the `coin` events by source. The casual session (10 min) always runs; the mixed hour
// runs with EARNPLAY=mixed (≈ 2 × 60 game minutes — long).
const MIXED = /mixed/.test(process.env.EARNPLAY || "");
const SCALE = Math.max(0.05, Math.min(1, +process.env.EARNPLAY_SCALE || 1));     // (a shorter session while debugging the bot)
module.exports = {
  name: "earnplay",
  viewport: { width: 960, height: 540 },
  query: "&enable=all",
  save2d: { totalCoins: 100, cruiseUnlocked: true },
  async run(t) {
    const g = c => t.game(c);
    await t.until(`__lulu3d.state === "title"`, "title", 120000);
    await t.L(`(${install.toString()})()`);
    await t.L(`import("./js/core/testclock.js").then(m => { m.TC.every = 60; return true; })`);     // (a long play: draw 1 frame in 60)
    const results = {};
    const personas = /shopkeeper/.test(process.env.EARNPLAY || "") ? ["shopkeeper"] : /mixedonly/.test(process.env.EARNPLAY || "") ? ["mixed"] : MIXED ? ["casual", "mixed"] : ["casual"];
    const REPS = Math.max(1, +process.env.EARNPLAY_REPS || 1);
    const WHENS = /^(before|after)$/.test(process.env.EARNPLAY_WHEN || "") ? [process.env.EARNPLAY_WHEN] : ["before", "after"];   // (re-measure one side only)       // (road coins + random roadside events are noisy: average a few)
    for (const who of personas) for (let rep = 0; rep < (who === "casual" ? REPS : 1); rep++) for (const when of WHENS) {
      const r = await session(t, g, who, when);
      console.log(`   EARNPLAY ${who} ${when}: ${JSON.stringify(r)}`);
      if (!r) continue;
      const k = `${who}:${when}`, a = results[k] || (results[k] = { total: 0, n: 0, secs: 0, seen: {}, coins: {} });
      a.total += r.total; a.n++; a.secs += r.secs;
      for (const [x, v] of Object.entries(r.seen || {})) a.seen[x] = (a.seen[x] || 0) + v;
      for (const [x, v] of Object.entries(r.coins || {})) a.coins[x] = (a.coins[x] || 0) + v;
    }
    for (const [k, a] of Object.entries(results)) { const avg = { total: Math.round(a.total / a.n), secs: Math.round(a.secs / a.n), n: a.n, seen: a.seen, coins: a.coins }; results[k] = avg; console.log(`   EARNPLAY AVERAGE ${k}: ${JSON.stringify(avg)}`); }
    for (const who of personas) {
      const a = results[`${who}:before`], b = results[`${who}:after`];
      if (!a || !b) continue;
      t.check(`${who}: more coins after than before (${a.total} → ${b.total} in ${Math.round(b.secs / 60)} game min)`, b.total > a.total);
      const n = k => b.seen[k] || 0;
      t.check(`${who}: the new things were really met in play (riders ${n("rider")}, lost ${n("lost")}, boards ${n("board")}, shops ${n("shop")}, crews ${n("crew")})`, n("rider") + n("lost") + n("board") + n("shop") + n("crew") > 0);
    }
  },
};

// ── one session ─────────────────────────────────────────────────────────
const PERSONA = {
    casual: { secs: 600, follow: 0.6, take: { rider: 0.7, lost: 0.8, board: 0.4, crew: 0.5, shop: 0.3, depot: 0 }, shifts: 1, plan: [["walk", 150], ["drive", 120], ["highway", 270], ["town", 0], ["drive", 60]] },
    mixed: { secs: 3600, follow: 0.9, take: { rider: 0.9, lost: 1, board: 0.9, crew: 0.9, shop: 0.35, depot: 1 }, shifts: 3,
        plan: [["walk", 420], ["drive", 360], ["highway", 600, { rest: [200, 450] }], ["town", 0], ["drive", 480], ["walk", 600], ["highway", 480, { rest: [240] }], ["town", 0], ["drive", 360], ["walk", 300]] },
    // 🏪 ci/shops2: a KEEN SHOP OWNER's hour (EARNPLAY=shopkeeper): the mixed player's hour, plus a kugel shop in Midwood
    // with a stocked back room, taking every order she can (features/playershops/orders.js). Her stock was bought at
    // Feldman's before the hour; the report subtracts what the delivered goods cost (net = the coins she's really up).
    shopkeeper: { secs: 3600, follow: 0.9, take: { rider: 0.9, lost: 1, board: 0.9, crew: 0.9, shop: 0.35, depot: 1, order: 1 }, shifts: 3, shop: { kind: "kugel", units: 60 },
        plan: [["walk", 420], ["drive", 360], ["highway", 600, { rest: [200, 450] }], ["town", 0], ["drive", 480], ["walk", 600], ["highway", 480, { rest: [240] }], ["town", 0], ["drive", 360], ["walk", 300]] },
};
async function session(t, g, who, when) {
  const P0 = PERSONA[who], P = Object.assign({}, P0, { secs: P0.secs * SCALE, plan: P0.plan.map(([m, s, o]) => [m, s * SCALE, o]) });
  // a fresh day + a fresh run, at home (the title's PLAY)
  await g(`(() => { const c = ctx; if (c.foot && c.foot.active) c.foot.end("test"); return true; })()`);
  await g(`(L3.setState("title"), true)`); await t.frames(10);
  await t.L(`window.__bot.reset(${JSON.stringify({ who, when, take: P.take, shifts: P.shifts, follow: P.follow })})`);
  await t.click(/PLAY/);
  if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active`, "at home in Midwood", 60000)) return null;
  await g(`(ctx.G.invT = 1e9, ctx.law && ctx.law.hold && ctx.law.hold(1e9), true)`);
  if (P.shop) {          // 🏪 her shop in Midwood, the back room full (bought before the hour); she walks the trays (no car-park check)
    await g(`(() => { const PS = ctx.playershops, D = PS.debug; D.clear(); const f = PS.leasable()[0]; if (!f) return false;
      D.open(f, ${JSON.stringify(P.shop.kind)}, { how: "lease", deposit: 0 }); const g0 = PS.kinds[${JSON.stringify(P.shop.kind)}].goods[0];
      D.S.shops[f.id].stock = Array.from({ length: Math.ceil(${P.shop.units} / 6) }, () => ({ g: g0, n: 6, stars: 2, ing: false, day: D.today() }));
      Object.assign(PS.orders.debug.OF.force, { carNear: true }); return true; })()`);
  }
  await t.L(`window.__bot.start()`);
  for (const [mode, secs, opt] of P.plan) {
    if (await t.L(`window.__bot.t`) >= P.secs) break;
    if (mode === "town") { await t.L(`window.__bot.intoTown()`); await t.until(`window.__bot.mode === "drive" || window.__bot.mode === "walk"`, "into town", 120000); continue; }
    // (a player finishes the job in hand — a fare in the car, a lost wallet, a shift, a delivery in this town — first)
    await t.until(`!window.__bot.busy() || !!window.__bot.err`, `${who} ${when}: finishing a job`, 600000);
    await t.L(`window.__bot.go(${JSON.stringify(mode)}, ${JSON.stringify(opt || {})})`);
    const until = Math.min(P.secs, (await t.L(`window.__bot.t`)) + secs);
    await t.until(`window.__bot.t >= ${until} || !!window.__bot.err`, `${who} ${when}: ${mode} ${secs}s`, secs * 1000 * 4 + 120000);
    console.log(`   · ${who} ${when} ${mode}: t=${Math.round(await t.L(`window.__bot.t`))} coins=${await t.L(`window.__bot.total`)} state=${await g(`ctx.state`)} ${JSON.stringify(await t.L(`window.__bot.seen`))}${(await t.L(`window.__bot.err`)) ? " ERR " + await t.L(`window.__bot.err`) : ""}`);
  }
  // whatever's left of the session: walk in town
  const left = P.secs - await t.L(`window.__bot.t`);
  if (left > 5) { await t.L(`window.__bot.go("walk", {})`); await t.until(`window.__bot.t >= ${P.secs} || !!window.__bot.err`, `${who} ${when}: the rest`, left * 4000 + 120000); }
  // home for dinner if the list is done (a player who finished it would)
  await t.L(`window.__bot.dinner()`);
  await t.until(`window.__bot.mode === "done" || !!window.__bot.err`, "dinner / done", 240000);
  const r = await t.L(`window.__bot.report()`);
  if (r.err) t.check(`${who} ${when}: the bot ran clean`, false, r.err);
  return r;
}

// ── the bot (runs in the page, on the game's own clock: hook("hud")) ──────
function install() {
  return Promise.all([import("./js/core/ctx.js"), import("./js/features/town/plan.js")]).then(([m, PLm]) => {
    const ctx = m.ctx, { PL, movesFrom, nodeAhead, nodeAlong } = PLm;
    const B = window.__bot = { t: 0, mode: "idle", opt: {}, err: null, total: 0, coins: {}, seen: {}, did: {}, decided: new Set(), cfg: null, w: null, goto: null, inside: 0, restT: 0, done: false };
    const OLD = { item: 15, home: 40, good: 0 };
    let NEW = null, JOBS_NEW = null;
    const realEnabled = ctx.enabled;
    const rnd = () => Math.random();
    const log = s => { (B.log = B.log || []).push(`${Math.round(B.t)}s ${s}`); if (B.log.length > 80) B.log.shift(); };
    m.on("coin", e => { if (!B.cfg || !e || !(e.n > 0)) return; const k = String(e.why || "?"); B.coins[k] = (B.coins[k] || 0) + e.n; B.total += e.n; });
    const seen = (k, key) => { if (B.decided.has("seen:" + key)) return; B.decided.add("seen:" + key); B.seen[k] = (B.seen[k] || 0) + 1; };
    const take = (k, key) => { const dk = "take:" + key; if (B.decided.has(dk)) return B.decided.has("yes:" + key); B.decided.add(dk); const y = rnd() < (B.cfg.take[k] || 0); if (y) { B.decided.add("yes:" + key); B.did[k] = (B.did[k] || 0) + 1; } return y; };
    B.reset = cfg => {
      Object.assign(B, { orderCost: 0, hwM: 0, t: 0, mode: "idle", opt: {}, err: null, total: 0, coins: {}, seen: {}, did: {}, decided: new Set(), cfg, w: null, goto: null, inside: 0, restT: 0, follow: rnd() < (cfg.follow || 0) });
      // a fresh real day for every daily cap (the test's own: the earn ledgers, Ima's list, homes)
      try { const E = ctx.earn && ctx.earn.debug && ctx.earn.debug.E; if (E) for (const k of Object.keys(E)) if (k !== "seen" && k !== "since") delete E[k]; if (E) E.seen = {}; } catch (e) { }
      try { const D = ctx.day.debug.DAY; D.day = -1; D.list = []; } catch (e) { }
      // BEFORE: the old pays, features/earn asleep
      if (!NEW) { NEW = Object.assign({}, ctx.day.PAY); JOBS_NEW = JSON.parse(JSON.stringify(ctx.homes.jobs().table)); }
      const T = ctx.homes.jobs().table;
      if (cfg.when === "before") { Object.assign(ctx.day.PAY, OLD); for (const k of Object.keys(T)) T[k].pay = Math.max(1, Math.round(JOBS_NEW[k].pay / 2)); ctx.enabled = id => id === "earn" ? false : realEnabled(id); }
      else { Object.assign(ctx.day.PAY, NEW); for (const k of Object.keys(T)) if (JOBS_NEW[k]) T[k].pay = JOBS_NEW[k].pay; ctx.enabled = realEnabled; }
      return true;
    };
    B.start = () => { B.mode = "walk"; return true; };
    B.busy = () => { const dv = ctx.earnDeliveries && ctx.earnDeliveries.cur; return !!((ctx.earnRides && ctx.earnRides.ride) || (ctx.earnOdd && ctx.earnOdd.carrying) || (ctx.earnShifts && ctx.earnShifts.cur) || (ctx.earnValet && ctx.earnValet.job) || (dv && dv.shop && ctx.town.active && ctx.town.id === dv.town)); };
    B.go = (mode, opt) => { B.opt = opt || {}; B.goto = null; B.w = null; if (mode === "highway") toHighway(); else if (mode === "drive") toCar(); else if (mode === "walk") toFoot(); B.mode = mode; log("go " + mode); return true; };
    B.report = () => ({ who: B.cfg.who, when: B.cfg.when, secs: Math.round(B.t), total: B.total, orderCost: B.orderCost || 0, net: B.total - (B.orderCost || 0), hops: B.hops || 0, hwKm: +((B.hwM || 0) / 1000).toFixed(1), coins: B.coins, seen: B.seen, did: B.did, err: B.err, log: B.log ? B.log.slice(-12) : [] });

    // ── getting around ──
    const foot = () => ctx.state === "footRun" && ctx.foot && ctx.foot.active && ctx.foot.debug && ctx.foot.debug.F;
    function toFoot() {
      if (ctx.state === "footRun") return;
      if (ctx.state !== "playing") m.setState("playing");
      ctx.car.vx = ctx.car.vz = 0;
      ctx.foot.start("parked", { noIntro: true });
    }
    function toCar() {
      if (ctx.state === "playing") return;
      if (ctx.state === "footRun") { const F = ctx.foot.debug.F, p = F.pos; ctx.foot.drive({ own: true, x: p.x, z: p.z, h: F.h || 0 }); }
      else m.setState("playing");
    }
    function toHighway() {
      if (ctx.state === "footRun") toCar();                  // (back in her car first — then out to the highway)
      if (ctx.foot && ctx.foot.active) ctx.foot.end("test");
      const ex = ctx.town.active ? ctx.town.exitOf(ctx.town.id) : null;
      if (ctx.town.active) ctx.town.leave("reset");
      m.setState("playing");
      // (back on the highway past the town's on-ramp, in the right lane — the bot doesn't drive the ramps)
      const s0 = (ex != null ? ex : ctx.car.s) + 120, p = ctx.world.road.point(s0, 1.75, {});
      ctx.car.place(p.x, p.z, p.h); ctx.car.s = s0; ctx.car.d = 1.75; ctx.car.vx = Math.sin(p.h) * 25; ctx.car.vz = Math.cos(p.h) * 25;
      ctx.banter.autopilot = { d: 1.75, speed: 30 };
    }
    B.intoTown = () => {
      ctx.banter.autopilot = null;
      const dv = ctx.earnDeliveries && ctx.earnDeliveries.cur, id = (dv && dv.town) || "midwood";
      B.mode = "entering";
      ctx.town.load(id);
      const tryIn = () => { if (!ctx.town.loaded(id)) return setTimeout(tryIn, 500); ctx.town.enter({ town: id, exitS: ctx.town.exitOf(id), speed: 0 }); B.t += 40; B.mode = "drive"; B.w = null; log("into " + id); };
      tryIn();
      return true;
    };
    // the street walker: a street, a place along it, a direction; random turns at the crossings
    function walker(onFootNow) {
      if (B.w && B.w.foot === onFootNow) return B.w;
      const p = onFootNow ? ctx.foot.debug.F.pos : ctx.car.pos, n = ctx.world.road.nearest(p.x, p.z, ctx.car.s, {});
      if (!n.street || !PL.STREETS.includes(n.street)) return null;
      B.w = { st: n.street, along: n.s - n.street.base, dir: rnd() < 0.5 ? 1 : -1, foot: onFootNow, side: Math.sign(n.d) || 1 };
      return B.w;
    }
    function walk(dt, v, onFootNow) {
      const w = walker(onFootNow);
      if (!w) return;
      const next = nodeAhead(w.st, w.along, w.dir);
      w.along += w.dir * v * dt;
      const na = next ? nodeAlong(w.st, next) : null;
      if (next && (w.dir > 0 ? w.along >= na : w.along <= na)) {
        const mv = movesFrom(next).filter(x => x.node && !(x.street === w.st.id && x.dir === -w.dir));
        if (mv.length && rnd() < 0.45) { const c = mv[Math.floor(rnd() * mv.length)]; w.st = PL.STREETS[c.street]; w.along = nodeAlong(w.st, next); w.dir = c.dir; }
      } else if (!next && (w.along > w.st.a1 - 4 || w.along < w.st.a0 + 4)) { w.dir = -w.dir; w.along = Math.max(w.st.a0 + 4, Math.min(w.st.a1 - 4, w.along)); }
      const d = onFootNow ? w.side * Math.max(3, (w.st.walk || 8) - 1.5) : w.dir * 1.7;
      const pt = ctx.world.road.point(w.st.base + w.along, d, {});
      const h = pt.h + (w.dir < 0 ? Math.PI : 0);
      if (onFootNow) { const F = ctx.foot.debug.F; F.pos.set(pt.x, 0.05, pt.z); F.phase = "walk"; F.h = h; }
      else { ctx.car.place(pt.x, pt.z, h); ctx.car.vx = Math.sin(h) * v; ctx.car.vz = Math.cos(h) * v; ctx.car.speed = v; }
    }
    // straight to a point (on foot or in the car) at v; → true when there
    function goTo(dt, x, z, v, onFootNow, r = 1.2) {
      const p = onFootNow ? ctx.foot.debug.F.pos : ctx.car.pos, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
      if (d < r) { if (!onFootNow) { ctx.car.vx = ctx.car.vz = 0; ctx.car.speed = 0; } B.stk = null; return true; }
      // (a wall in the way — a straight line through a house: no progress for 3 s → a hop along the line, the time a detour takes)
      const key = Math.round(x) + ":" + Math.round(z);
      if (!B.stk || B.stk.key !== key) B.stk = { key, best: d, t: 0 };
      if (d < B.stk.best - 0.5) { B.stk.best = d; B.stk.t = 0; } else B.stk.t += dt;
      let step = v * dt;
      if (B.stk.t > 3) { step = Math.min(8, d - r * 0.5); B.stk.t = 0; B.stk.best = d - step; B.hops = (B.hops || 0) + 1; }
      const k = Math.min(1, step / d), nx = p.x + dx * k, nz = p.z + dz * k, h = Math.atan2(dx, dz);
      if (onFootNow) { const F = ctx.foot.debug.F; F.pos.set(nx, 0.05, nz); F.phase = "walk"; F.h = h; }
      else { const slow = d < 12 ? Math.max(0.5, d / 12) : 1; ctx.car.place(nx, nz, h); ctx.car.vx = Math.sin(h) * v * slow; ctx.car.vz = Math.cos(h) * v * slow; ctx.car.speed = d < 6 ? 0 : v * slow; }
      return false;
    }

    // ── what she sees + does ──
    function onFootTick(dt) {
      const F = ctx.foot.debug.F;
      // 🏪 shops2: an order in hand — to her shop door (load) / their door (deliver) / the stall (hand over)
      const OR = ctx.playershops && ctx.playershops.orders;
      if (OR && B.cfg.take.order) {
        const c = OR.cur, ST = OR.debug.O.stall;
        if (c && c.type === "stall" && ST) { if (ST.who && !ST.who.walk) { if (goTo(dt, ST.at.x, ST.at.z, 2.2, true, 1.6)) OR.stallHand(); } return; }
        const tg = c ? OR.target() : null;
        if (c && tg) { B.w = null; if (goTo(dt, tg.x, tg.z, 2.6, true, 1.6)) { if (tg.what === "load") { const why = OR.load(); if (why) { log("order load: " + why); OR.cancel(); } else log("order loaded " + c.id); } else if (tg.what === "deliver") { const p = OR.deliver(); log("order paid " + p); B.orderCost = (B.orderCost || 0) + c.n * 12; } } return; }
        if (!c && ctx.town.active) { const o = OR.offers()[0]; if (o && take("order", o.id)) { const why = OR.accept(o.id); seen("order", o.id); log("order " + o.id + (why ? " ✗ " + why : "")); } }
      }
      // a timed shift in progress: run to its next point
      const sh = ctx.earnShifts && ctx.earnShifts.cur;
      if (sh && sh.target) { B.w = null; goTo(dt, sh.target.x, sh.target.z, 3.5, true, 1.0); return; }
      // a lost thing she's carrying: to its owner's door
      const od = ctx.earnOdd, car = od && od.carrying;
      if (car) { B.w = null; goTo(dt, car.owner.x, car.owner.z, 2.2, true, 1.0); return; }
      // a delivery for a shop in this town: walk it in
      const dv = ctx.earnDeliveries && ctx.earnDeliveries.cur;
      if (dv && dv.shop && ctx.town.id === dv.town) { const f = ctx.storefronts.fronts().find(q => q.id === dv.shop); if (f) { B.w = null; goTo(dt, f.door.x, f.door.z, 2.2, true, 1.0); return; } }
      // a lost thing glinting nearby
      const lost = od && od.lost;
      if (lost && Math.hypot(lost.x - F.pos.x, lost.z - F.pos.z) < 30) {
        seen("lost", "lost:" + Math.round(lost.x) + ":" + Math.round(lost.z));
        if (take("lost", "lost:" + Math.round(lost.x) + ":" + Math.round(lost.z))) { B.w = null; if (goTo(dt, lost.x, lost.z, 1.8, true, 0.8)) od.debug.lfSpot.act(); return; }
      }
      // a HELP WANTED board calling out within 25 m (the bubble over it): walk over if she wants the shift
      const SG = ctx.earnShifts && ctx.earnShifts.debug.SH.signs;
      if (SG && (B.did.board || 0) < B.cfg.shifts && ctx.earnShifts.left() > 0) for (const [id, sg] of SG) {
        if (!ctx.earnShifts.left(id) || Math.hypot(sg.at.x - F.pos.x, sg.at.z - F.pos.z) > 40) continue;
        seen("board", "board:" + id);
        if (take("board", "board:" + id)) { B.w = null; if (goTo(dt, sg.at.x, sg.at.z, 1.8, true, 0.8) && ctx.earnShifts.start(id)) log("shift " + id); return; }
      }
      // the ✋ prompt she's standing at
      const o = ctx.foot.debug.interactables();
      const lbl = o && o.label ? String(o.label) : "";
      if (/TAKE A SHIFT/.test(lbl)) {
        const id = ctx.earnShifts.debug.nearSign(4);
        seen("board", "board:" + id);
        if (id && (B.did.board || 0) < B.cfg.shifts && take("board", "board:" + id) && ctx.earnShifts.start(id)) { log("shift " + id); return; }
      } else if (/LEND A HAND/.test(lbl)) {
        seen("crew", "crew:" + lbl);
        if (take("crew", "crew:" + Math.round(F.pos.x / 20))) od.debug.crSpot.act();
      } else if (/WALK IN|— OPEN/.test(lbl) && o.kind === "spot" && o.ent && o.ent.act && !/HOUSE|KNOCK/.test(lbl)) {
        seen("shop", "shop:" + lbl);
        if (take("shop", "shop:" + lbl)) { try { o.ent.act(); B.inside = 20; B.w = null; log("in " + lbl); } catch (e) { } return; }
      }
      // she follows Ima's list (the chip + the light column) — some players do, some don't (the persona's chance, once a session)
      const tg = B.follow && ctx.day && ctx.day.debug && ctx.day.debug.target ? ctx.day.debug.target() : null;
      if (tg && tg.x != null && tg.kind !== "home" && Math.hypot(tg.x - F.pos.x, tg.z - F.pos.z) < 450) { B.w = null; goTo(dt, tg.x, tg.z, 2.2, true, 2.5); return; }
      walk(dt, 1.5, true);
    }
    function inCarTick(dt) {
      // a fare in the car: to their door (straight line, slower for the detours)
      const rd = ctx.earnRides, ride = rd && rd.ride;
      if (ride) { B.w = null; goTo(dt, ride.to.x, ride.to.z, 7, false, 2.0); return; }
      const dv = ctx.earnDeliveries && ctx.earnDeliveries.cur;
      if (dv && dv.shop && ctx.town.id === dv.town) { const f = ctx.storefronts.fronts().find(q => q.id === dv.shop); if (f) { B.w = null; goTo(dt, f.door.x, f.door.z, 7, false, 2.0); return; } }
      const cy = ctx.earnOdd && ctx.earnOdd.carrying;
      if (cy) { B.w = null; if (goTo(dt, cy.owner.x, cy.owner.z, 7, false, 6)) toFoot(); return; }
      const w = rd && rd.waiting;
      if (w) {
        const c = ctx.car, d = Math.hypot(w.x - c.pos.x, w.z - c.pos.z);
        if (d < 70) { seen("rider", "rider:" + Math.round(w.x) + ":" + Math.round(w.z)); if (take("rider", "rider:" + Math.round(w.x) + ":" + Math.round(w.z))) { B.w = null; goTo(dt, w.x, w.z, 6, false, 3.5); return; } }
      }
      walk(dt, 11, false);
    }
    function highwayTick(dt) {
      if (ctx.state === "footRun") { toHighway(); return; }
      if (ctx.state !== "playing") return;
      B.hwM = (B.hwM || 0) + Math.max(0, ctx.car.speed || 0) * dt;      // (metres driven on the highway — the report)
      ctx.banter.autopilot = ctx.banter.autopilot || { d: 1.75, speed: 30 };
      // part of the time she steers for the coin trails (a keen-ish player)
      const keen = (Math.floor(B.t / 20) % 3) === 0;
      let want = 1.75;
      if (keen) { let best = null, bs = 1e9; for (const ch of ctx.world.chunks.values()) for (const k of ch.coins || []) { const ds = k.s - ctx.car.s; if (!k.taken && ds > 6 && ds < 70 && ds < bs) { bs = ds; best = k; } } if (best) want = best.d; }
      // (around a slow car or a wreck in her lane, like a player — a lane-holding bot used to wedge behind the wreck it made)
      ctx.banter.autopilot.d = ((c, want) => { const L = [1.75, 5.25], cs = c.car.s;
        const blocked = d => c.traffic.cars.some(o => Math.abs((o.d || 0) - d) < 2.4 && o.s - cs > -4 && o.s - cs < 38 && (o.hit || (o.speed || 0) < 24));
        if (!blocked(want)) return want;
        const free = L.filter(l => !blocked(l)).sort((a, b) => Math.abs(a - want) - Math.abs(b - want));
        return free.length ? free[0] : want; })(ctx, want);
      // a rest-area stop (simulated: 45 s parked, Mr. Feldman's box if she wants one)
      const rest = (B.opt.rest || []).find(s => B.t - B.opt.t0 >= s && !B.decided.has("rest:" + s));
      if (rest != null) {
        B.decided.add("rest:" + rest); B.restT = 45; seen("depot", "depot:" + rest);
        if (take("depot", "depot:" + rest) && ctx.earnDeliveries) { const r = ctx.earnDeliveries.take(); log("depot " + r); }
      }
    }
    B.dinner = () => { B.mode = ctx.day && ctx.day.complete && !ctx.day.home ? "dinner" : "done"; if (B.mode === "dinner") { toFoot(); B.dinT = 0; } return true; };

    m.hook("hud", dt => {
      if (!B.cfg || B.mode === "idle" || B.mode === "done") return;
      try {
        B.t += dt;
        if (B.restT > 0) { B.restT -= dt; ctx.car.vx = ctx.car.vz = 0; if (ctx.banter.autopilot) ctx.banter.autopilot.speed = 0; return; }
        if (ctx.banter.autopilot && B.mode === "highway") ctx.banter.autopilot.speed = 30;
        if (ctx.dialogOpen) { const b = document.querySelector("#dialog button.opt"); if (b) b.click(); else document.querySelector("#dialog") && document.querySelector("#dialog").click(); return; }
        if (ctx.state === "interior") { B.inside -= dt; if (B.inside <= 0 && window.__interiors && window.__interiors.room && window.__interiors.room.ready) { window.__interiors.room.leave(); B.inside = 5; } return; }
        if (B.mode === "entering") return;
        if (B.mode === "dinner") {
          B.dinT += dt;
          const P = ctx.places && ctx.places.home && ctx.places.home.park;
          if (!P || ctx.day.home || B.dinT > 240) { B.mode = "done"; return; }
          if (ctx.state === "footRun") goTo(dt, P.x, P.z, 2.2, true, 2);
          return;
        }
        if (B.mode === "highway") return highwayTick(dt);
        if (B.mode === "walk") { if (ctx.state !== "footRun") { if (ctx.state === "playing") toFoot(); return; } return onFootTick(dt); }
        if (B.mode === "drive") { if (ctx.state === "footRun") { if (ctx.earnOdd && ctx.earnOdd.carrying) return onFootTick(dt); toCar(); return; } if (ctx.state !== "playing") return; return inCarTick(dt); }
      } catch (e) { B.err = String(e && e.stack || e).slice(0, 400); }
    });
    // (a screen the bot didn't ask for — a side job's result, a scene's card — gets its first button pressed, like a player
    //  tapping through: on the page's clock, whatever the state)
    setInterval(() => {
      if (!B.cfg || B.mode === "idle" || B.mode === "done") return;
      try {
        const card = document.querySelector("#screenCard");
        if (card && card.offsetParent !== null && !/^(playing|footRun|interior)$/.test(ctx.state)) { const b = card.querySelector("button.btn, button"); if (b) b.click(); return; }
        // a dialogue (the jail's cell menu, court, a cop at the window): the first choice, else ✕ to the next line — so an
        // arrest costs the bot its time in custody like a player, never the whole run
        if (document.querySelector("#dialog.open") || /^law/.test(ctx.state)) {
          const opt = [...document.querySelectorAll("#dialog .opt")].find(o => o.style.visibility !== "hidden" && o.offsetParent !== null);
          if (opt) opt.click();
          else if (window.__btn) { window.__btn(0, 1); setTimeout(() => window.__btn(0, 0), 120); }
        }
      } catch (e) { }
    }, 1500);
    B.go0 = B.go;
    B.go = (mode, opt) => { const o = Object.assign({}, opt, { t0: B.t }); return B.go0(mode, o); };
    return true;
  });
}
module.exports.install = install;     // (scripts/tests3d/earncalm.js drives the same bot)
