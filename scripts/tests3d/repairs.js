// 🔧 A WAY BACK TO NORMAL (ci/repairs) — nothing in the world silently resets: a damage record → the right crew turns up
// at the right time → the thing is whole again exactly at `until`.
//   HYDRANT     smash one on the highway: a record; it keeps spraying while she's near; the water van + a worker arrive
//               for the last stretch; at until it's whole (not spent) and the van drives off
//   AGAIN       hit again mid-job: the crew stays, says its line, the clock restarts (rate-limited)
//   REBUILD     a smashed prop's chunk rebuilt before the crew came: still broken
//   PARKED      a shoved town car: its owner walks up, eases it back, it's in its spot (and back in the merge) at until
//   TWO SCREENS the same record on two pages: the crew stands at the same spots at the same moment
//   ONE SCENE   two open records near her: one crew scene at a time
// Repairs runs on the world clock (Date.now offline); the test swaps in GAME time (ctx.repairs.debug.R.clock) so its
// waits are game frames.
const { guestPage, setWallCap } = require("../lib/party3d.js");

module.exports = {
  name: "repairs",
  query: "&enable=repairs,streets,law,foot,town,life,crime",
  save2d: { totalCoins: 1000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  async run(t) {
    const pages = [];
    setWallCap(5 * 60000);
    try { await body(t, pages); }
    catch (e) { t.check("repairs threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).join(" | ")); try { await p.page.close(); } catch (e) { } } }
  },
};

const GAMECLOCK = `(ctx.repairs.debug.R.clock = () => 1e12 + ctx.time * 1000, true)`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
const NOW = `ctx.repairs.now()`;

async function body(t, pages) {
  const g = t.game;
  t.check("ctx.repairs is registered with its first recipes", await g(`!!(ctx.repairs && ctx.repairs.add && ['hydrant','prop','parked','leaves'].every(k => ctx.repairs.debug.R.recipes.has(k)))`));
  await g(`L3.startRun({ mode: "cruise" })`);
  if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
  await g(HOLD); await g(GAMECLOCK);
  await t.until(`__lulu3d.ctx.streets.debug.PROPS.ready`, "the street props load", 90000);
  // (hop up the road until a stretch has a hydrant standing: props are seeded per 200 m chunk)
  let found = false;
  for (let k = 0; k < 14 && !found; k++) {
    await t.frames(40);
    found = await g(`ctx.streets.debug.PROPS.all.some(p => p.kind === "hydrant" && p.key && p.state === "idle" && !p.spent)`);
    if (!found) await g(`(() => { const s = ctx.car.s + 600, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.vx = ctx.car.vz = 0; return true; })()`);
  }
  const kinds = await g(`ctx.streets.debug.PROPS.all.map(p => p.kind + (p.key ? "*" : "")).slice(0, 12).join(" ")`);
  t.check("street props with keys (a hydrant found up the road)", found, kinds);

  // ── HYDRANT ──
  const hy = await g(`(() => { const car = ctx.car; const hs = ctx.streets.debug.PROPS.all.filter(p => p.kind === "hydrant" && p.key && p.state === "idle" && !p.spent);
      hs.sort((a, b) => Math.abs(a.s - car.s) - Math.abs(b.s - car.s)); const pr = hs[0]; if (!pr) return null;
      const p = ctx.world.road.point(pr.s - 14, 5.25, {}); car.place(p.x, p.z, p.h); car.s = pr.s - 14; car.vx = car.vz = 0;
      return { key: pr.key, x: pr.x, z: pr.z, s: pr.s }; })()`);
  if (!t.check("a hydrant to smash", !!hy, "none")) return;
  await t.frames(5);
  const n = await g(`ctx.streets.smashNear(${hy.x}, ${hy.z}, 1)`);
  const rec = await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(hy.key)}); return r && { kind: r.kind, dur: (r.until - r.since) / 1000, phase: ctx.repairs.phaseOf(r) }; })()`);
  t.check("smashing a hydrant leaves a damage record (kind hydrant, ~6 min, broken)", n >= 1 && rec && rec.kind === "hydrant" && Math.abs(rec.dur - 360) < 1 && rec.phase === "broken", JSON.stringify({ n, rec }));
  await t.frames(240);           // (past the 7 s geyser)
  t.check("…it keeps spraying while she's near (no crew yet)", await g(`ctx.streets.debug.geysersOn() > 0`));
  // shorten it: the crew's window starts now (lead 120 s > what's left) — until in 40 s
  await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(hy.key)}); r.until = ${NOW} + 40000; return true; })()`);
  if (!await t.until(`!!(__lulu3d.ctx.repairs.scene && __lulu3d.ctx.repairs.scene.kind === "hydrant")`, "the water department's crew scene", 30000)) return;
  await t.until(`(() => { const s = __lulu3d.ctx.repairs.scene; return s && s.crew.some(c => c[3]); })()`, "the van parks and the worker gets out", 30000);
  const sc = await g(`ctx.repairs.scene`);
  t.check("a van and a worker (one crew)", sc.veh && sc.people === 1, JSON.stringify(sc));
  await t.shot("repairs-hydrant-crew");

  // ── AGAIN: hit it mid-job ──
  const was = await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(hy.key)}); return { until: r.until, n: r.n }; })()`);
  await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(hy.key)}); return !!ctx.repairs.note({ kind: r.kind, key: r.key, since: ${NOW}, until: r.until + 30000, at: r.at, data: r.data }); })()`);
  await t.frames(10);
  const ag = await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(hy.key)}); return { n: r.n, until: r.until, phase: ctx.repairs.phaseOf(r), scene: !!ctx.repairs.scene, again: ctx.repairs.debug.R.stats.again }; })()`);
  t.check("smashed again mid-job: the clock restarts, the crew stays on the job", ag.n === was.n + 1 && ag.phase === "work" && ag.scene, JSON.stringify({ was, ag }));
  // rate limit: three more agains in a row → only up to the cap count
  for (let k = 0; k < 4; k++) await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(hy.key)}); ctx.repairs.note({ kind: r.kind, key: r.key, since: ${NOW}, until: r.until + 5000, at: r.at }); return true; })()`);
  const capped = await g(`ctx.repairs.get(${JSON.stringify(hy.key)}).n`);
  t.check(`…smashing again is rate-limited (${capped} ≤ ${1 + 3})`, capped === 4, String(capped));
  await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(hy.key)}); r.until = ${NOW} + 6000; return true; })()`);
  if (!await t.until(`(() => { const r = __lulu3d.ctx.repairs.get(${JSON.stringify(hy.key)}); return !r || r.fixed; })()`, "fixed at until", 30000)) return;
  const fx = await g(`(() => { const p = ctx.streets.debug.PROPS.all.find(q => q.key === ${JSON.stringify(hy.key)}); return p && { state: p.state, spent: p.spent }; })()`);
  t.check("at until the hydrant is whole again (standing, can pop again)", fx && fx.state === "idle" && !fx.spent, JSON.stringify(fx));
  await t.until(`!__lulu3d.ctx.repairs.get(${JSON.stringify(hy.key)})`, "the crew drives off (the record is done)", 30000);
  t.check("…and the crew's gone (no scene)", await g(`!ctx.repairs.scene`));

  // ── REBUILD: a smashed mailbox / trash can, its chunk rebuilt before anyone came → still down ──
  const pk = await g(`(() => { const car = ctx.car; const ps = ctx.streets.debug.PROPS.all.filter(p => p.key && p.state === "idle" && p.def.fly && p.chunk);
      ps.sort((a, b) => Math.abs(a.s - car.s) - Math.abs(b.s - car.s)); const pr = ps[0]; return pr ? { key: pr.key, x: pr.x, z: pr.z, s: pr.s } : null; })()`);
  if (pk) {
    await g(`ctx.streets.smashNear(${pk.x}, ${pk.z}, 1)`);
    await t.frames(400);       // (well past the old 5 s shrink-out)
    const st = await g(`(() => { const p = ctx.streets.debug.PROPS.all.find(q => q.key === ${JSON.stringify(pk.key)}); return p ? p.state : "missing"; })()`);
    t.check("a knocked-over prop lies there until its crew comes (no shrink-out)", st === "down", st);
    // rebuild its chunk: drop it, the world builds it again next frames (still in range)
    const k = Number(pk.key.split(":")[1]);
    const dropped = await g(`(() => { const w = ctx.world, ch = w.chunks.get(${k}); if (!ch) return false; ch.dispose(w.scene); w.chunks.delete(${k}); return true; })()`);
    await t.until(`__lulu3d.ctx.world.chunks.has(${k}) && __lulu3d.ctx.streets.debug.PROPS.all.some(q => q.key === ${JSON.stringify(pk.key)})`, "the chunk rebuilds", 30000);
    const reb = await g(`(() => { const p = ctx.streets.debug.PROPS.all.find(q => q.key === ${JSON.stringify(pk.key)}); return p ? p.state : "missing"; })()`);
    t.check("…a rebuilt chunk builds it still knocked over while its record is open", dropped && reb === "down", JSON.stringify({ dropped, reb }));
  }

  // ── ONE SCENE: two open records in their crew window near her → one scene ──
  await g(`(() => { const t = ${NOW}, c = ctx.car; for (const k of ["t1", "t2"]) ctx.repairs.note({ kind: "prop", key: "test:" + k, since: t - 1000, until: t + 30000, at: { x: c.pos.x + (k === "t1" ? 12 : -12), z: c.pos.z, h: c.h }, data: { kind: "trashcan" } }); return true; })()`);
  await t.frames(30);
  const one = await g(`({ scene: !!ctx.repairs.scene, open: ctx.repairs.list().filter(r => r.key.startsWith("test:") && r.phase !== "broken").length, people: ctx.repairs.scene ? ctx.repairs.scene.people : 0 })`);
  t.check("two crews due nearby → one crew scene at a time", one.scene && one.open === 2, JSON.stringify(one));

  // ── TWO SCREENS: the same record on a second page → the crew at the same spots at the same (frozen) moment ──
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink" }, "&enable=repairs,streets,law,foot,town,life");
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise" })`);
  await B.until(`__lulu3d.state === "playing"`, "B: cruise starts");
  await B.game(HOLD);
  const pos = await g(`({ x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h, s: ctx.car.s })`);
  await B.game(`(() => { const c = ctx.car; c.place(${pos.x}, ${pos.z}, ${pos.h}); c.s = ${pos.s}; c.vx = c.vz = 0; return true; })()`);
  const T0 = 2e12, REC = `{ kind: "prop", key: "twin", since: ${T0}, until: ${T0 + 60000}, at: { x: ${pos.x + 15}, z: ${pos.z + 2}, h: ${pos.h}, park: { x: ${pos.x + 10}, z: ${pos.z - 4}, h: ${pos.h} } }, data: { kind: "mailbox" } }`;
  for (const P of [g, c => B.game(c)]) await P(`(ctx.repairs.clearAll(), ctx.repairs.debug.R.clock = () => ${T0 + 40000}, ctx.repairs.note(${REC}), true)`);
  await t.frames(20); await B.frames(20);
  const ca = await g(`ctx.repairs.scene`), cb = await B.game(`ctx.repairs.scene`);
  const round = s => s && JSON.stringify({ veh: s.vehAt && s.vehAt.map(v => typeof v === "number" ? +v.toFixed(2) : v), crew: s.crew });
  t.check("two screens, one record: the crew at the same spots at the same moment", !!ca && round(ca) === round(cb), JSON.stringify({ a: round(ca), b: round(cb) }));

  // ── PARKED: a shoved town car — the owner puts it back ──
  await g(`(ctx.repairs.clearAll(), ${GAMECLOCK})`);
  await g(`(ctx.town.load("lakewood"), true)`);
  if (await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000)) {
    await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
    if (await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.debug.PK.T && __lulu3d.ctx.town.debug.PK.T.pcars.length > 0`, "in Lakewood with parked cars", 60000)) {
      const pc = await g(`(() => { const T = ctx.town.debug.PK.T, c = ctx.car; const l = {}; const pcs = T.pcars.filter(p => !p.gone && p.rkey);
          const pc = pcs[Math.floor(pcs.length / 2)]; if (!pc) return null; pc.cols[0].onHit(7); return { key: pc.rkey, hx: pc.hx, hz: pc.hz }; })()`);
      if (pc) {
        await t.frames(240);
        const r1 = await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(pc.key)}); const p = ctx.town.debug.PK.T.pcars.find(q => q.rkey === ${JSON.stringify(pc.key)}); return { rec: !!r, kind: r && r.kind, moved: p && Math.hypot(p.x - p.hx, p.z - p.hz) }; })()`);
        t.check("a shoved parked car leaves a record (its owner will come)", r1.rec && r1.kind === "parked" && r1.moved > 0.05, JSON.stringify(r1));
        await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(pc.key)}); r.until = ${NOW} + 30000; return true; })()`);
        // bring her near so the scene draws
        await g(`(() => { const r = ctx.repairs.get(${JSON.stringify(pc.key)}); const P = ctx.repairs.where(r, {}); ctx.car.place(P.x + 9, P.z + 9, ctx.car.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
        await t.until(`!!(__lulu3d.ctx.repairs.scene && __lulu3d.ctx.repairs.scene.kind === "parked")`, "the owner's scene", 30000);
        await t.shot("repairs-parked-owner");
        if (await t.until(`(() => { const r = __lulu3d.ctx.repairs.get(${JSON.stringify(pc.key)}); return !r || r.fixed; })()`, "the car's back at until", 40000)) {
          const back = await g(`(() => { const p = ctx.town.debug.PK.T.pcars.find(q => q.rkey === ${JSON.stringify(pc.key)}); return { off: +Math.hypot(p.x - p.hx, p.z - p.hz).toFixed(3), merged: !p.live }; })()`);
          t.check("…in its spot again and back in the merge", back.off < 0.01 && back.merged, JSON.stringify(back));
        }
      }
    }
  }

  // ── ROUND 2 (in Lakewood): a car she drove off in → a car parks there again; the shopping cart → the stock boy; the
  //    kiddush herring → a fresh jar ──
  if (!await g(`!!(ctx.town.active && ctx.town.debug.PK.T)`)) return;
  const near = `((key) => { const r = ctx.repairs.get(key); if (!r) return false; const P = ctx.repairs.where(r, {}); ctx.car.place(P.x + 8, P.z + 8, ctx.car.h); ctx.car.vx = ctx.car.vz = 0; return true; })`;
  const due = (key, ms) => g(`(() => { const r = ctx.repairs.get(${JSON.stringify(key)}); if (!r) return false; r.until = ${NOW} + ${ms}; return true; })()`);
  // 🅿️ taken
  const tk = await g(`(() => { const T = ctx.town.debug.PK.T; const pcs = T.pcars.filter(p => !p.gone && p.rkey && !p.live); const pc = pcs[Math.floor(pcs.length / 3)]; if (!pc) return null;
      pc.gone = true; for (const c of pc.cols) c.off = true;
      return { key: "pg:" + pc.rkey, rkey: pc.rkey }; })()`);
  if (tk) {
    // (the real path: the hotwire's "taken" — here its record by hand, at the car's spot)
    await g(`(() => { const pc = ctx.town.debug.PK.T.pcars.find(p => p.rkey === ${JSON.stringify(tk.rkey)}); const c0 = pc.cols[0]; return !!ctx.repairs.damage("parkgone", ${JSON.stringify(tk.key)}, { x: c0.x, z: c0.z, h: 0, park: { x: c0.x, z: c0.z, h: 0 } }, { model: "sedan" }); })()`);
    await due(tk.key, 25000); await g(`${near}(${JSON.stringify(tk.key)})`);
    await t.until(`!!(__lulu3d.ctx.repairs.scene && __lulu3d.ctx.repairs.scene.kind === "parkgone")`, "a car pulls into the empty spot", 30000);
    if (await t.until(`(() => { const r = __lulu3d.ctx.repairs.get(${JSON.stringify(tk.key)}); return !r || r.fixed; })()`, "…and it's a parked car again at until", 40000)) {
      const back = await g(`(() => { const pc = ctx.town.debug.PK.T.pcars.find(p => p.rkey === ${JSON.stringify(tk.rkey)}); return { gone: pc.gone, cols: pc.cols.every(c => !c.off) }; })()`);
      t.check("a parked car she drove off in: a car parks in the spot, and it's the street's car again (colliders back)", !back.gone && back.cols, JSON.stringify(back));
    }
  }
  // 🛒 the cart
  const ct = await g(`(() => { const C = ctx.crime && ctx.crime.debug && ctx.crime.debug.CART; if (!C || !C.obj || !C.home) return null; const k = "cart:" + ctx.town.id;
      C.obj.position.set(C.home.x + 9, 0, C.home.z + 4); C.obj.rotation.z = 0.35; C.parked = { x: C.home.x + 9, z: C.home.z + 4 };
      ctx.repairs.damage("cart", k, { x: C.home.x + 9, z: C.home.z + 4, h: 0, park: { x: C.home.x, z: C.home.z, h: C.home.yaw } }, { tipped: true }); return k; })()`);
  if (ct) {
    await due(ct, 30000); await g(`${near}(${JSON.stringify(ct)})`);
    await t.until(`!!(__lulu3d.ctx.repairs.scene && __lulu3d.ctx.repairs.scene.kind === "cart")`, "the stock boy comes out for the cart", 30000);
    await t.until(`(() => { const r = __lulu3d.ctx.repairs.get(${JSON.stringify(ct)}); return !r; })()`, "…wheels it home and goes back in", 60000);
    const cart = await g(`(() => { const C = ctx.crime.debug.CART; return { d: +Math.hypot(C.obj.position.x - C.home.x, C.obj.position.z - C.home.z).toFixed(2), tip: C.obj.rotation.z }; })()`);
    t.check("the shopping cart: righted and wheeled home by the stock boy (never rolling back by itself)", cart.d < 0.1 && cart.tip === 0, JSON.stringify(cart));
  }
  // 🐟 the herring
  const hr = await g(`(() => { const H = ctx.crime && ctx.crime.debug && ctx.crime.debug.s3 && ctx.crime.debug.s3.HER; if (!H || !H.table || !H.jar || !H.at) return null; const k = "herring:" + ctx.town.id;
      H.gone = true; H.jar.removeFromParent(); const a = H.at;
      ctx.repairs.damage("herring", k, { x: a.x, z: a.z, h: a.yaw, park: { x: a.x - a.nx * 5, z: a.z - a.nz * 5, h: a.yaw } }, {}); return k; })()`);
  if (hr) {
    await due(hr, 20000); await g(`${near}(${JSON.stringify(hr)})`);
    if (await t.until(`(() => { const r = __lulu3d.ctx.repairs.get(${JSON.stringify(hr)}); return !r || r.fixed; })()`, "a fresh jar at until", 40000)) {
      const j = await g(`(() => { const H = ctx.crime.debug.s3.HER; return { gone: H.gone, onTable: H.jar.parent === H.table }; })()`);
      t.check("the kiddush herring: a club member brings a fresh jar out (on the table again)", !j.gone && j.onTable, JSON.stringify(j));
    }
  }
}
