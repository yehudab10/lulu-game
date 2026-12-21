// 🚗 DRIVERS SEE HER (ci/traffichit): a car behind her, beside her or crossing her way brakes or goes round — at 60 frames a
// second AND on a slow phone's big steps (1/20 s, the game's largest). The game is held; the real Traffic is stepped by hand
// with the real car as a puppet on a scripted line, many seeded situations per case and per step size, so it's quick and
// exact. Every situation is a FAIR one: she is ≥ 11 m ahead (middle to middle) when her side reaches the driver's lane.
// A hit counts when it's THEIR fault and would cost a heart (impact > 6.5 — core/driving.js).
const DTS = [1 / 60, 1 / 30, 1 / 20], N = 40;

module.exports = {
  name: "trafficyield",
  viewport: { width: 640, height: 360 },
  query: "&enable=roadevents,world,town,openworld,party,foot",
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts", 120000)) return;
    await g(`(ctx.roadevents && ctx.roadevents.spawn, import("./js/models.js").then(m => m.ensureModels(["ambulance", "roadevents_ambulance"])).catch(() => 0), true)`);
    await t.frames(30);
    for (const [id, label] of [["merge", "she merges off a ramp at 14 m/s"], ["change", "she changes lanes in front of one"], ["brake", "she brakes to a stop in her lane"],
      ["cross", "she comes back across the far lanes"], ["stopped", "she's stopped in the lane"],
      ["turned", "she's stopped across the far lane"], ["ambmerge", "she merges in front of an ambulance"], ["ambchange", "she changes lanes in front of an ambulance"], ["ambbrake", "she brakes to a stop in front of an ambulance"],
      ["dead", "barricades stop her dead, twice, with a car behind"], ["ambdead", "barricades stop her dead, twice, with an ambulance behind"],
      ["ambarrive", "a siren comes up fast behind her and a barricade stops her dead"]]) {
      const out = [];
      for (const dt of DTS) out.push(await t.L(`(${sim})(${JSON.stringify(id)}, ${dt}, ${N})`));
      const bad = out.reduce((n, r) => n + r.hits, 0);
      t.check(`${label}: no driver runs into her, at 60, 30 and 20 steps a second`, bad === 0 && out.every(r => r.n === N),
        out.map(r => `${Math.round(1 / r.dt)}: ${r.hits}/${r.n} (${r.close} came within 12 m, nearest ${r.near} m, any crash ${r.any})${r.worst ? " worst " + JSON.stringify(r.worst) : ""}`).join(" · "));
    }
    // ── the towns: the loop minivans + the avenues' through traffic (openworld/towntraffic.js), on the shared clock (online)
    //    and offline. The clock runs on REAL time while the game's step is capped at 1/20 s: 16 ms … 300 ms a frame ──
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000)) return;
    await g(`ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf ? ctx.town.exitOf("midwood") : 0, speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && !!__lulu3d.ctx.town.plan`, "in Midwood", 60000)) return;
    for (const [id, label] of [["shared", "online: a minivan on the shared clock"], ["solo", "offline: the avenues' through traffic"]]) {
      const r = await t.L(`(${town})(${JSON.stringify(id)}, [16, 33, 100, 200, 300])`);
      t.check(`${label} waits behind her stopped car, at 60 to 3 frames a second`, r.every(x => x.n >= 3 && x.hits === 0 && x.near < 15), r.map(x => `${x.ms} ms: ${x.hits}/${x.n} hit, stopped ${x.near} m off`).join(" · "));
      if (id === "shared") t.check("…if she just stays there it goes round her in the end — without touching her — and doesn't block the street for everyone", r.every(x => x.round === x.n && x.grazed === 0), r.map(x => `${x.ms} ms: ${x.round}/${x.n} past, ${x.grazed} touched`).join(" · "));
      if (id === "shared") t.check("…and is back on the clock, where everyone else sees it, once she's gone", r.every(x => x.back === x.n), r.map(x => `${x.back}/${x.n}`).join(" "));
    }
  },
};

// (runs in the page)
const sim = async function (id, dt, N) {
  const { ctx } = await import("./js/core/ctx.js");
  const T = ctx.traffic, car = ctx.car, hw = ctx.world.highway, was = { hold: ctx.hold, en: T.config.enabled, sh: T.shared, dir: T.dir };
  const keep = { x: car.pos.x, z: car.pos.z, h: car.h, vx: car.vx, vz: car.vz, vF: car.vF, s: car.s, d: car.d };
  const rnd = (a => () => { a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; })(97);
  const real = Math.random; Math.random = rnd;
  ctx.hold = true; T.config.enabled = false; T.dir = 1;
  const p = {}, put = (s, d, vs, vd) => {        // her car at (s, d), going vs along the road and vd across it
    hw.point(s, d, p);
    const q = hw.point(s, d + 1, {}), rx = q.x - p.x, rz = q.z - p.z, fx = Math.sin(p.h), fz = Math.cos(p.h);
    car.pos.x = p.x; car.pos.z = p.z; car.vx = fx * vs + rx * vd; car.vz = fz * vs + rz * vd;
    car.h = Math.hypot(vs, vd) > 0.5 && vs >= 0 ? Math.atan2(car.vx, car.vz) : id === "turned" ? p.h + Math.PI / 2 : p.h;
    car.vF = vs < 0 ? vs : Math.hypot(vs, vd); car.s = s; car.d = d;
  };
  let hits = 0, worst = null, any = 0, near = 1e9, close = 0;
  try {
    for (let k = 0; k < N; k++) {
      T.clear();
      const kind = ["sedan", "van", "truck"][k % 3], v = 16 + rnd() * 10, S0 = keep.s + 400;
      let s = S0, d = 5.25, vs = 14, vd = 0, c;
      if (id === "merge") { d = 13; vd = -2.2; const te = (13 - 7.85) / 2.2; c = T.add(kind, S0 + vs * te - (11 + rnd() * 30) - v * te, 5.25, 1, v); }
      else if (id === "change") { d = 1.75; vd = 2; const te = (5.25 - 2.6 - 1.75) / 2; c = T.add(kind, S0 + vs * te - (11 + rnd() * 30) - v * te, 5.25, 1, v); }
      else if (id === "brake") { vs = v; c = T.add(kind, S0 - 14 - rnd() * 25, 5.25, 1, v); }
      else if (id === "dead") { vs = 22; c = T.add(kind, S0 - 14 - rnd() * 20, 5.25, 1, v); c.want = c.base = Math.max(v, 24); }
      else if (id === "stopped") { vs = 0; c = T.add(kind, S0 - 45 - rnd() * 60, 5.25, 1, v); }
      else if (id === "cross") { d = -23; vs = 12; vd = 4; const te = (23 - 7.85) / 4; c = T.add(kind, S0 + vs * te + 45 + rnd() * 25 + v * te, -5.25, -1, v); }
      else if (id === "turned") { vs = 0; d = -5.25; c = T.add(kind, S0 + 60 + rnd() * 60, -5.25, -1, v); }
      else {          // (the road's own siren: 36 m/s, 24 m+ behind her as her side reaches its lane — or as she starts to brake)
        const mg = id === "ambmerge", te = (13 - 7.85) / 2.2; if (mg) { d = 13; vd = -2.2; }
        const ch = id === "ambchange", tc = (5.25 - 2.6 - 1.75) / 2; if (ch) { d = 1.75; vd = 2; vs = 18; }
        if (id === "ambdead") vs = 22; if (id === "ambarrive") vs = rnd() * 14;
        put(S0, d, vs, vd);
        const A = await ctx.roadevents.spawn("ambulance", { behind: true }); c = (A && A.c) || T.cars.find(o => o.kind === "roadevents_ambulance");
        if (!c) throw new Error("no ambulance");
        c.d = c.dTarget = 5.25; c.speed = c.want = c.base; c.s = mg ? S0 + vs * te - 24 - rnd() * 30 - c.base * te : ch ? S0 + vs * tc - 15 - rnd() * 20 - c.base * tc : S0 - 40 - rnd() * 30;
      }
      was.t = 0; const stopAt = 1 + rnd() * 5; let a = 0, hit = null, mn = 1e9;
      for (let t = 0; t < (/dead$/.test(id) ? 12 : 9) && !hit; t += dt) {
        if (id === "merge" || id === "ambmerge") { if (d <= 5.25) { d = 5.25; vd = 0; } vs = Math.min(22, vs + 2 * dt); }
        if ((id === "change" || id === "ambchange") && d >= 5.25) { d = 5.25; vd = 0; }
        if ((id === "brake" || id === "ambbrake") && t > 0.5) vs = Math.max(0, vs - 12 * dt);
        // (stopped dead by a barricade, off again, and the next one: what happened to a real drive with a siren behind her)
        if (/dead$/.test(id)) { if (was.t < 4 && t >= 4) vs = 3; else if (was.t < 8.5 && t >= 8.5) vs = -6; else if (t >= 8.5) vs = Math.min(0, vs + 8 * dt); else if (t > 4 && t < 8.5) vs = Math.min(23, vs + 4.5 * dt); was.t = t; }
        if (id === "ambarrive") vs = t < stopAt ? Math.min(23, vs + 4.5 * dt) : vs > 0 ? -6 : Math.min(0, vs + 8 * dt);     // (she bounces off it)
        if (id === "cross" && d >= 5.25) { d = 5.25; vd = 0; }
        s += vs * dt; d += vd * dt;
        put(s, d, vs, vd);
        for (const o of T.cars) mn = Math.min(mn, Math.hypot(o.x - car.pos.x, o.z - car.pos.z));
        for (const e of T.update(dt, car, s, d, 0, false, a += dt)) if (e.type === "crash") hit = e;
      }
      near = Math.min(near, mn); if (mn < 12) close++; if (hit) any++;
      if (hit && hit.fault === "them" && hit.impact > 6.5) { hits++; if (!worst || hit.impact > worst.imp) worst = { k, kind, v: +v.toFixed(1), imp: +hit.impact.toFixed(1), d: +d.toFixed(1), ds: +(hit.car.s - s).toFixed(1) }; }
    }
  } finally {
    T.clear(); Math.random = real; ctx.hold = was.hold; T.config.enabled = was.en; T.dir = was.dir;
    car.pos.x = keep.x; car.pos.z = keep.z; for (const q of ["h", "vx", "vz", "vF", "s", "d"]) car[q] = keep[q];
  }
  return { dt, n: N, hits, worst, any, close, near: +near.toFixed(1) };
};

// (runs in the page) her car stands in a car's path 30 m on; 14 s of clock in steps of `ms`, then she's gone for 60 s
const town = async function (id, steps) {
  const { ctx } = await import("./js/core/ctx.js"), M = await import("./js/features/openworld/towntraffic.js");
  const T = ctx.traffic, car = ctx.car, TT = M.TT, plan = ctx.town.plan, keep = { hold: ctx.hold, x: car.pos.x, z: car.pos.z, h: car.h, vx: car.vx, vz: car.vz, now: Date.now };
  const out = [];
  ctx.hold = true;
  let clk = 1.7e12;
  Date.now = () => clk;
  const solo = id === "solo", sync = () => M.syncTownTraffic("midwood", plan, 0x51A7E, () => clk, null, solo ? "-" : null);
  const step = ms => { clk += ms; ctx.frames++; const dt = Math.min(0.05, ms / 1000); sync(); for (const c of [...TT.cars.values(), ...TT.fcars.values()]) { c.ai(dt, c, T); T.place(c, dt); } };
  try {
    for (const ms of steps) {
      let n = 0, hits = 0, near = 0, back = 0, round = 0, grazed = 0;
      for (let k = 0; k < 4; k++) {
        M.clearTownTraffic(); clk = 1.7e12 + k * 41000; car.pos.x = 1e6; car.vx = car.vz = 0;
        step(ms); step(ms);
        const pool = solo ? [...TT.fcars.values()] : [...TT.cars.values(), ...TT.fcars.values()].filter(c => c.kind === "town_van"), c = pool[(k * 3) % Math.max(1, pool.length)];
        if (!c) continue;
        // where it will be 30 m on: run a copy of the clock ahead with nobody there, then come back to now
        const t0 = clk, key = c.data.key, v = c.data.corr ? 10.5 : c.data.v;
        for (let q = 0; q < 30 / v * 1000; q += 100) step(100);
        const at = { x: c.x, z: c.z, h: c.h };
        M.clearTownTraffic(); clk = t0; step(1); step(ms);
        const live = () => TT.cars.get(key) || TT.fcars.get(key), c2 = live();
        if (!c2) continue;
        n++; car.pos.x = at.x; car.pos.z = at.z; car.h = at.h;
        let hit = false;
        for (let q = 0; q < 14000; q += ms) { step(ms); const o = live(); if (o) { const x = car.pos.x, z = car.pos.z; if (T.collide(o, car)) hit = true; car.pos.x = x; car.pos.z = z; car.vx = car.vz = 0; } }
        if (hit) hits++;
        const o = live(); near = Math.max(near, o ? +Math.hypot(o.x - at.x, o.z - at.z).toFixed(1) : 99);
        if (!solo) {      // (she never moves: 45 s more)
          const b0 = o && (o.data.own || 0); let gz = false;
          for (let q = 0; q < 45000; q += ms) { step(ms); const e = live(); if (e) { const x = car.pos.x, z = car.pos.z; if (T.collide(e, car)) gz = true; car.pos.x = x; car.pos.z = z; car.vx = car.vz = 0; } }
          const e = live(); if (e && (e.data.own - b0) / 1000 * v > 25) round++; if (gz) grazed++;
        }
        car.pos.x = 1e6;
        for (let q = 0; q < 60000; q += ms) step(ms);
        const e = live(); if (!e || !(e.data.lag > 0)) back++;
      }
      out.push({ ms, n, hits, near, back, round, grazed });
    }
  } finally {
    M.clearTownTraffic(); Date.now = keep.now; ctx.hold = keep.hold; car.pos.x = keep.x; car.pos.z = keep.z; car.h = keep.h; car.vx = keep.vx; car.vz = keep.vz;
  }
  return out;
};
