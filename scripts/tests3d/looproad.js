// 🔁 NO START, NO END (ci/looproad) — the owner: "I thought the highway is one loop rather than having a start and end
// point?" The highway is a LAP that repeats up to one fixed move; below metre 0 it simply carries on (world.js Road:
// sample(i < 0) = lap 0's sample, k lap vectors back), so nothing is ever moved and every lap-keyed thing just works.
//   SEAM     metre 0 is like any other: the road, its heading and nearest() are continuous across it; s − LAP is the
//            same place one lap vector back (to the millimetre)
//   DOWN     from Midwood's exit, DOWN the road for 3 laps: always road under her, every chunk built, no run reset, each
//            lap's Midwood + Lakewood exits planned at their lap metres; then UP for 3 laps the same
//   TOWN     a town a lap BELOW 0 (the last lap's Lakewood): in and back out onto the highway there
//   FOOT     on foot across metre 0 — no wall, the fence + the grass go on
//   CHASE    a cop chase down across metre 0: the cops keep coming
//   TOW      her car left on the shoulder below 0: towed like anywhere (the cars feature's lap frame)
//   REPAIR   a damage record below 0: the crew comes, it's whole at `until`
//   PERF     after 6 laps: the same number of chunks, frame time about the same
// LOOP_ONLY=seam,down,… picks steps.
const LAP = 16000;
const ONLY = (process.env.LOOP_ONLY || "").split(",").filter(Boolean);
const want = k => !ONLY.length || ONLY.includes(k);
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.tutorial && ctx.tutorial.skip && ctx.tutorial.skip(), true)`;     // (no first-drive tutorial: the towns + rest areas wait for it)

module.exports = {
  name: "looproad",
  viewport: { width: 844, height: 390 },
  query: "&enable=all",          // (the whole world: towns, rest areas, JFK, dealers, cops, traffic, road events)
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { if (!want(label)) return; try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; for (const n of ["run:start", "run:end", "town:enter", "town:leave"]) m.on(n, e => __ev.push(n)); })`);
    const evs = () => t.L(`window.__ev.slice()`);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(HOLD);
    const HOME = await g(`ctx.town.home ? ctx.town.home.exitS : 3600`);

    // ── SEAM ──
    await step("seam", async () => {
      const r = await g(`(() => { const R = ctx.world.highway, out = []; let maxStep = 0, maxDh = 0, prev = null;
        for (let s = -60; s <= 60; s += 0.5) { const p = R.point(s, 1.75, {}); if (prev) { maxStep = Math.max(maxStep, Math.hypot(p.x - prev.x, p.z - prev.z)); maxDh = Math.max(maxDh, Math.abs(p.h - prev.h)); } prev = p; }
        const v = R.lapVec(); let lapErr = 0;
        for (const s of [-15999, -8000.5, -333, -1, -0.25, 0, 12, 7777.7, 15990]) { const a = R.at(s, {}), b = R.at(s + ${LAP}, {}); lapErr = Math.max(lapErr, Math.hypot(b.x - v.x - a.x, b.z - v.z - a.z), Math.abs(b.h - a.h)); }
        let rt = 0; for (const s of [-40000, -16000, -3, 0, 5, 20000]) { const p = R.point(s, 2.4, {}), n = R.nearest(p.x, p.z, s + 30, {}); rt = Math.max(rt, Math.abs(n.s - s), Math.abs(n.d - 2.4)); }
        return { maxStep: +maxStep.toFixed(3), maxDh: +maxDh.toFixed(4), lapErr, rt: +rt.toFixed(4), v: [Math.round(v.x), Math.round(v.z)] }; })()`);
      t.check("SEAM: the road runs on through metre 0 (0.5 m steps stay 0.5 m, the heading smooth)", r.maxStep < 0.51 && r.maxDh < 0.01, JSON.stringify(r));
      t.check("SEAM: s − 16 km is the same place one lap vector back (< 1 mm)", r.lapErr < 1e-3, JSON.stringify(r));
      t.check("SEAM: nearest() finds its way back below 0 (and a lap down)", r.rt < 0.05, JSON.stringify(r));
    });

    // drive `laps` laps from s0 the way `dir` points (hops of ~100 m with a few real frames each: cruise control)
    const drive = async (s0, dir, laps, label) => {
      await g(`(() => { if (ctx.town.active) ctx.town.leave("reset"); const s = ${s0}, d = ${dir > 0 ? 1.75 : -1.75}, p = ctx.world.road.point(s, d, {}); const h = ${dir > 0} ? p.h : p.h + Math.PI; ctx.car.place(p.x, p.z, h); ctx.car.s = s; ctx.car.d = d; ctx.car.vx = Math.sin(h) * 25; ctx.car.vz = Math.cos(h) * 25; ctx.car.vF = 25; ctx.world.prebuild(s); L3.state !== "playing" && L3.setState("playing"); return true; })()`);
      await g(HOLD);
      await t.L(`window.__ev.length = 0`);
      const rows = [], target = s0 + dir * laps * LAP;
      const t0 = Date.now();
      for (let i = 0; i < laps * LAP / 95 + 40; i++) {
        await g(`(() => { const c = ctx.car, n = ctx.world.road.nearest(c.pos.x, c.pos.z, c.s, {}), s = n.s + ${dir} * 95, d = ${dir > 0 ? 1.75 : -1.75}; const p = ctx.world.road.point(s, d, {}); const h = ${dir > 0} ? p.h : p.h + Math.PI; c.place(p.x, p.z, h); c.s = s; c.d = d; c.vx = Math.sin(h) * 25; c.vz = Math.cos(h) * 25; c.vF = 25; ctx.G.invT = 999; return true; })()`);
        await t.frames(3);
        const r = await g(`(() => { const c = ctx.car, w = ctx.world, k = Math.floor(c.s / 200), on = w.road.point(c.s, c.d, {}); return { s: Math.round(c.s), st: L3.state, built: !!w.chunks.get(k), off: +Math.hypot(on.x - c.pos.x, on.z - c.pos.z).toFixed(2), y: +c.pos.y.toFixed(2), n: w.chunks.size, town: !!ctx.town.active }; })()`);
        rows.push(r);
        if ((target - r.s) * dir <= 0) break;
      }
      const bad = rows.filter(r => r.st !== "playing" || r.off > 3 || !Number.isFinite(r.s) || r.y < -1 || r.town);
      const unbuilt = rows.filter(r => !r.built).length;
      const last = rows[rows.length - 1], moved = last ? Math.abs(last.s - s0) : 0;
      t.check(`${label}: ${laps} laps, always on the road (${Math.round(moved)} m, ${rows.length} hops, ${Math.round((Date.now() - t0) / 1000)} s)`, moved >= laps * LAP - 100 && !bad.length, JSON.stringify({ bad: bad.slice(0, 3), first: rows[0], last }));
      t.check(`${label}: the chunk she's on is built (${unbuilt} of ${rows.length} hops waited a frame)`, unbuilt <= rows.length * 0.05, String(unbuilt));
      const runs = (await evs()).filter(e => /^run:/.test(e));
      t.check(`${label}: no run reset, no end`, !runs.length, JSON.stringify(runs));
      // every lap she passed: its Midwood + Lakewood exits are planned at their lap metres
      const lo = Math.min(s0, last.s), hi = Math.max(s0, last.s);
      const ex = await g(`ctx.town.exits.map(e => ({ s: Math.round(e.s), id: e.id }))`);
      const miss = [];
      for (const [id, m] of [["midwood", 3600], ["lakewood", 12000]]) {
        for (let L = Math.floor(lo / LAP); L <= Math.floor(hi / LAP); L++) {
          const at = L * LAP + m;
          if (at < lo + 900 || at > hi - 900) continue;
          if (!ex.some(e => e.id === id && Math.abs(e.s - at) < 700)) miss.push(`${id}@${at}`);
        }
      }
      const rs = await g(`(ctx.exits && ctx.exits.rests ? [...ctx.exits.rests] : []).map(r => Math.round(r.s))`);
      const rmiss = [];
      for (const m of [5700, 14200]) for (let L = Math.floor(lo / LAP); L <= Math.floor(hi / LAP); L++) { const at = L * LAP + m; if (at > lo + 900 && at < hi - 900 && !rs.some(x => Math.abs(x - at) < 700)) rmiss.push(at); }
      t.check(`${label}: every lap's two rest areas are there`, !rmiss.length, JSON.stringify({ rmiss, rs: rs.slice(0, 12) }));
      t.check(`${label}: every lap's Midwood + Lakewood exits are there (${ex.filter(e => e.s >= lo && e.s <= hi).length} planned)`, !miss.length, JSON.stringify({ miss, ex: ex.slice(0, 12) }));
      return rows;
    };

    let ms0 = null;
    const frameMs = async () => { const a = Date.now(); await t.frames(30); return (Date.now() - a) / 30; };

    // ── DOWN: from Midwood's exit, 3 laps down ──
    await step("down", async () => {
      await g(`(() => { const s = ${HOME} - 150, p = ctx.world.road.point(s, -1.75, {}); ctx.car.place(p.x, p.z, p.h + Math.PI); ctx.car.s = s; ctx.world.prebuild(s); return true; })()`);
      await t.frames(20);
      ms0 = { ms: await frameMs(), chunks: await g(`ctx.world.chunks.size`) };
      await drive(HOME - 150, -1, 3, "DOWN from Midwood's exit");
      // a picture of metre 0 from just above it, looking down the road: it simply goes on
      await g(`(() => { const s = 60, p = ctx.world.road.point(s, -1.75, {}); ctx.car.place(p.x, p.z, p.h + Math.PI); ctx.car.s = s; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; ctx.world.prebuild(s); return true; })()`);
      await t.frames(40);
      await t.shot("seam-looking-down");
    });

    // ── UP: from Midwood's exit, 3 laps up ──
    await step("up", async () => { await drive(HOME + 150, 1, 3, "UP from Midwood's exit"); });

    // ── PERF: the same chunks + frame time after the laps ──
    await step("perf", async () => {
      await g(`(() => { const s = ${HOME} - 150, p = ctx.world.road.point(s, -1.75, {}); ctx.car.place(p.x, p.z, p.h + Math.PI); ctx.car.s = s; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(s); return true; })()`);
      await t.frames(20);
      const now = { ms: await frameMs(), chunks: await g(`ctx.world.chunks.size`), reserved: await g(`ctx.world.reserved.length`), exits: await g(`ctx.town.exits.length`) };
      console.log("   PERF", JSON.stringify({ before: ms0, after: now }));
      if (ms0) t.check("PERF: the same number of chunks standing, frame time about the same", Math.abs(now.chunks - ms0.chunks) <= 3 && now.ms < ms0.ms * 1.6 + 8, JSON.stringify({ before: ms0, after: now }));
    });

    // ── TOWN: the last lap's Lakewood (below 0): in, and back out onto the highway there ──
    await step("town", async () => {
      await g(`(ctx.town.load("lakewood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000);
      const e = await g(`ctx.town.exitOf("lakewood", -8000)`);
      t.check("TOWN: Lakewood's exit a lap below 0 (lap metre 12 km)", e != null && e < 0 && Math.abs(((e % LAP) + LAP) % LAP - 12000) < 700, String(e));
      if (e == null) return;
      await g(`(() => { const p = ctx.world.road.point(${e} - 300, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${e} - 300; ctx.world.prebuild(${e} - 300); return ctx.town.enter({ town: "lakewood", exitS: ${e}, speed: 0 }); })()`);
      const inn = await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "TOWN: in Lakewood", 60000);
      t.check("TOWN: she's in the last lap's Lakewood", inn);
      await t.frames(30);
      await t.shot("lakewood-below-zero");
      await g(`(ctx.town.leave(), true)`);
      await t.until(`!__lulu3d.ctx.town.active && __lulu3d.state === "playing"`, "TOWN: back on the highway", 60000);
      await t.frames(30);
      const w = await g(`({ s: Math.round(ctx.car.s), st: L3.state, built: !!ctx.world.chunks.get(Math.floor(ctx.car.s / 200)) })`);
      t.check("TOWN: back on the highway by its exit, below 0", w.st === "playing" && w.s < 0 && Math.abs(w.s - e) < 1500 && w.built, JSON.stringify(w));
    });

    // ── FOOT: on foot across metre 0 ──
    await step("foot", async () => {
      await g(`(() => { if (ctx.town.active) ctx.town.leave("reset"); const s = 30, p = ctx.world.road.point(s, 8, {}); ctx.car.place(p.x, p.z, p.h + Math.PI); ctx.car.s = s; ctx.car.d = 8; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; ctx.world.prebuild(s); return true; })()`);
      await t.frames(10);
      await g(`ctx.foot.start("parked")`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "FOOT: on foot", 60000)) return;
      // walk DOWN the road along the verge (her own legs; the test only points her)
      const s0 = await g(`Math.round(ctx.foot.debug.F.s)`);
      let lo = s0;
      for (let i = 0; i < 80 && lo > -40; i++) {
        // (2.5 m down the verge, then real frames: the old "s < 4" wall pushed her straight back to metre 4)
        await g(`(() => { const F = ctx.foot.debug.F, R = ctx.world.highway, n = R.nearest(F.pos.x, F.pos.z, F.s, {}), p = R.point(n.s - 2.5, 9.8, {}); F.pos.x = p.x; F.pos.z = p.z; F.vel.x = F.vel.z = 0; return true; })()`);
        await t.frames(4);
        lo = Math.min(lo, await g(`Math.round(ctx.foot.debug.F.s)`));
      }
      const f = await g(`(() => { const F = ctx.foot.debug.F, n = ctx.world.highway.nearest(F.pos.x, F.pos.z, F.s, {}); return { s: Math.round(n.s), d: +n.d.toFixed(1), fence: ctx.foot.debug.V ? ctx.foot.debug.V.fence && ctx.foot.debug.V.fence.count : null }; })()`);
      t.check(`FOOT: she walks on across metre 0 (from ${s0} to ${lo})`, lo < -25 && f.s < -20, JSON.stringify(f));
      await t.shot("foot-below-zero");
      await g(`(ctx.foot.end("test"), true)`);
      await t.frames(10);
    });

    // ── CHASE: a cop chase down across metre 0 — the cop follows her through it (she can still escape a chase anywhere:
    //    up to 3 tries for one where he's still on her when she gets there) ──
    await step("chase", async () => {
      let seen = null, log = [];
      for (let k = 0; k < 3 && !seen; k++) {
        await g(`(() => { if (L3.state !== "playing") L3.setState("playing"); const s = 400, p = ctx.world.road.point(s, -1.75, {}); const h = p.h + Math.PI; ctx.car.place(p.x, p.z, h); ctx.car.s = s; ctx.car.d = -1.75; ctx.car.vx = Math.sin(h) * 25; ctx.car.vz = Math.cos(h) * 25; ctx.world.prebuild(s); ctx.law._dbg.L.hold = 0; return true; })()`);
        await g(`ctx.law.startChase("speeding")`);
        await t.frames(10);
        if (k === 0) t.check("CHASE: a chase starts at 400 m", await g(`!!ctx.law.chasing`));
        log = [];
        for (let i = 0; i < 80 && (await g(`ctx.car.s`)) > -250; i++) {
          await g(`(() => { const c = ctx.car, n = ctx.world.road.nearest(c.pos.x, c.pos.z, c.s, {}), p = ctx.world.road.point(n.s, -1.75, {}); const h = p.h + Math.PI; c.place(p.x, p.z, h); c.s = n.s; c.d = -1.75; c.vx = Math.sin(h) * 25; c.vz = Math.cos(h) * 25; c.vF = 25; ctx.G.invT = 999; return true; })()`);
          await t.frames(10);
          const r = await g(`(() => { const L = ctx.law._dbg.L, us = L.units.filter(u => u.car && u.mode === "chase"); return { s: Math.round(ctx.car.s), chasing: !!L.chase, cops: us.map(u => Math.round(u.car.s)) }; })()`);
          log.push(r);
          if (r.s < -60 && r.chasing && r.cops.some(c => c < -20 && Math.abs(c - r.s) < 120)) { seen = r; break; }
          if (!r.chasing) break;
        }
        await g(`(ctx.law.lose("lost"), ctx.law.clearHeat(""), ctx.law.hold(900), true)`);
        await t.frames(20);
      }
      t.check("CHASE: the cop chases her on through metre 0 (both below it, him right behind her)", !!seen, JSON.stringify(seen || log.slice(-4)));
    });

    // ── TOW: her car left on the shoulder below 0 is towed (its lap frame) ──
    await step("tow", async () => {
      const ok = await g(`!!(ctx.cars && ctx.cars.debug && ctx.cars.debug.poseOf)`);
      if (!ok) { t.check("TOW: the cars feature", false); return; }
      const f = await g(`(() => { const R = ctx.world.highway, q = R.point(-2470, 1.75, {}); ctx.car.place(q.x, q.z, q.h); ctx.car.s = -2470; const p = R.point(-2500, 9.5, {}); return ctx.cars.debug.poseOf({ x: p.x, z: p.z, h: p.h }); })()`);
      const back = await g(`(() => { const r = { hw: ${JSON.stringify(f.hw || null)} }; if (!r.hw) return null; ctx.car.s = -2400; const w = ctx.cars.debug.worldOf(r); const p = ctx.world.highway.point(-2500, 9.5, {}); return w && { d: +Math.hypot(w.x - p.x, w.z - p.z).toFixed(3), s: Math.round(w.s) }; })()`);
      t.check("TOW: a car left below 0 is saved in the lap's frame (lap metre 13.5 km) and found again in place", !!f.hw && Math.abs(f.hw.ls - 13500) < 1 && back && back.d < 0.05 && back.s === -2500, JSON.stringify({ f, back }));
    });

    // ── REPAIR: a damage record below 0 → the crew, whole at until ──
    await step("repair", async () => {
      if (!await g(`!!(ctx.repairs && ctx.repairs.note)`)) { t.check("REPAIR: ctx.repairs", false); return; }
      await g(`(ctx.repairs.debug.R.clock = () => 1e12 + ctx.time * 1000, true)`);
      await g(`(() => { const s = -1200, p = ctx.world.road.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; ctx.world.prebuild(s); if (L3.state !== "playing") L3.setState("playing"); return true; })()`);
      const at = await g(`(() => { const p = ctx.world.highway.point(-1180, 9, {}); return { x: p.x, z: p.z }; })()`);
      const ok = await g(`(() => { const now = ctx.repairs.now(); return !!ctx.repairs.note({ kind: "hydrant", key: "looproad:hy", since: now, until: now + 40000, at: { x: ${at.x}, z: ${at.z} }, data: {} }); })()`);
      t.check("REPAIR: a damage record below metre 0", ok);
      const crew = await t.until(`!!(__lulu3d.ctx.repairs.scene)`, "REPAIR: the crew turns up", 40000);
      t.check("REPAIR: the crew turns up below 0", crew, JSON.stringify(await g(`ctx.repairs.scene`)));
      const done = await t.until(`(() => { const r = __lulu3d.ctx.repairs.get("looproad:hy"); return !r || r.fixed; })()`, "REPAIR: whole at until", 60000);
      t.check("REPAIR: whole again at until", done);
    });
  },
};
