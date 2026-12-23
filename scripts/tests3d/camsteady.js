// 🎥 CAMSTEADY (ci/fixes7 — the owner, 2026-12-06: "driving in the service road on ocean parkway … the camera view seems
// to cut back and forth in an annoying way, I believe because of the trees or the narrow lanes").
// The chase lens must not pump in and out past a row of thin things (the mall's trees, poles, a passing car): those are
// cut away by the see-through (core/seethrough.js); only something that really encloses the lens pulls it in.
// A kinematic drive (a "tick" hook puts her car a step further along a street lane every game step, at a set speed) while
// the probe records, every step, the lens-to-car distance and the camera's position RELATIVE to the car, and every 3rd step
// how much of her car a solid thing covers (rays; patched leaves / trunks / poles don't count while the tube is on).
//   STEADY   direction reversals of the distance (a swing > REV m one way, then back): ≤ 1 in any 3 s
//   SMOOTH   no single-step jump of the camera (relative to the car) > JUMP m outside a declared cut (ctx.cam.cutFrame)
//   SEEN     her car never covered (> 50 %) for more than a few samples in a row
// Ocean Parkway's service roads (both sides, both ways) at 15 / 25 / 35 mph, chase + far chase, upright + sideways;
// then E 8th St + Avenue L (under the B/Q's girder bridge — an abutment that IS a wall) in Midwood, Forest Ave in Lakewood.
// The town's own traffic runs the whole time. CAMSTEADY_QUICK=1 → one speed / one orientation (a quick look).
const REV = 0.25, JUMP = 0.5, MPH = 0.44704;

async function inTown(t, town) {
  const g = t.game;
  if (await g(`ctx.town.active && ctx.town.id === "${town}"`)) return true;
  if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), L3.setState("playing"), true)`); await t.frames(3); }
  await g(`(ctx.foot.active && ctx.foot.end("test"), L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.load("${town}"), true)`);
  await t.until(`__lulu3d.ctx.town.loaded("${town}")`, `${town}'s models load`, 120000);
  await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.enter({ town: "${town}", speed: 0 }), true)`);
  const ok = await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}"`, `in ${town}`, 60000);
  await t.frames(10);
  return ok;
}

/** The probe + the kinematic drive (installed once). */
const PROBE = `Promise.all([import("./js/core/ctx.js"), import("three"), import("./js/core/seethrough.js")]).then(([M, THREE, S]) => {
  if (window.__cs) return true;
  const ctx = M.ctx, D = window.__cs = { on: false, done: false, rows: [], n: 0 };
  const rc = new THREE.Raycaster(), dir = new THREE.Vector3(), p = new THREE.Vector3(), piv = new THREE.Vector3();
  const mine = (o, root) => { for (let x = o; x; x = x.parent) if (x === root) return true; return false; };
  const cover = () => {
    const car = ctx.car, cam = ctx.camera, fx = Math.sin(car.h), fz = Math.cos(car.h);
    let hit = 0, n = 0, by = null;
    for (const a of [-1.6, 0, 1.6]) for (const y of [0.55, 1.0, 1.35]) {
      const l = y > 1.2 ? 0 : (a === 0 ? 0.7 : -0.7);
      p.set(car.pos.x + fx * a + fz * l, y, car.pos.z + fz * a - fx * l);
      dir.subVectors(p, cam.position); const L = dir.length(); dir.normalize(); n++;
      rc.set(cam.position, dir); rc.near = 0.05; rc.far = L - 0.2; rc.camera = cam;
      const hits = [];
      for (const ch of ctx.scene.children) { if (ch === car.obj) continue; try { rc.intersectObject(ch, true, hits); } catch (e) { } }
      hits.sort((u, v) => u.distance - v.distance);
      for (const h of hits) {
        const o = h.object, m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!o.visible || mine(o, car.obj) || o.isSprite || o.isPoints || o.isLine) continue;
        let vis = true; for (let x = o; x; x = x.parent) if (!x.visible) { vis = false; break; }
        if (!vis || !m || m.visible === false || (m.transparent && m.opacity < 0.6) || m.colorWrite === false) continue;
        if (S.SEE.on && m.userData && m.userData.seeThrough) {
          const col = o.geometry && o.geometry.attributes.color;
          if (m.userData.seeThrough === "all" || (col && h.face && col.getX(h.face.a) > 3)) continue;
        }
        hit++; by = (o.name || (o.parent && o.parent.name) || "?") + "|" + (m.name || ""); break;
      }
    }
    return [hit / n, by];
  };
  M.hook("tick", dt => {
    if (!D.on) return;
    const car = ctx.car, cam = ctx.camera;
    if (D.n++ > 0) {
      piv.set(car.pos.x, 1.4, car.pos.z);
      const r = { d: +cam.position.distanceTo(piv).toFixed(3), rel: [cam.position.x - car.pos.x, cam.position.y, cam.position.z - car.pos.z], cut: ctx.cam.cutFrame >= ctx.frames - 1, t: D.n * dt, cd: +Math.min(99, ctx.cam.carClipD).toFixed(2) };
      if (D.n % 3 === 0) { const c = cover(); r.cov = c[0]; if (c[0] > 0.5) r.by = c[1]; }
      D.rows.push(r);
    }
    D.u += D.dir * D.v * dt;
    if ((D.dir > 0 && D.u > D.u1) || (D.dir < 0 && D.u < D.u1)) { D.on = false; D.done = true; return; }
    const P = ctx.town.plan, st = D.st, lx = st.axis === "ns" ? st.c - D.lat : st.axis === "ew" ? D.u : st.px + st.ux * D.u + st.rx * D.lat;
    const lz = st.axis === "ns" ? D.u : st.axis === "ew" ? st.c + D.lat : st.pz + st.uz * D.u + st.rz * D.lat;
    const w = P.world(lx, lz, {}), h = P.wh(st.h + (D.dir < 0 ? Math.PI : 0));
    car.pos.set(w.x, 0, w.z); car.h = h; car.vx = Math.sin(h) * D.v; car.vz = Math.cos(h) * D.v; car.vF = D.v; car.vR = 0; car.spin = 0;
    car.syncObject && car.syncObject();
    const R = ctx.world.road; if (R && R.nearest) { const n = R.nearest(w.x, w.z, null, D.nn || (D.nn = {})); car.s = n.s; car.d = n.d; }
    ctx.G.invT = 9999;
    // (she drives on rails, through anything: a car she'd have stopped behind — or that would bump her at a crossing — is
    //  taken off the road as she reaches it; else the lens, 10 m back, would come to sit inside it / shake, which no real
    //  drive does)
    // (measured to its bodywork, not its middle: a bus's nose reaches 4.9 m, so she was still shoved a metre aside by one and
    //  snapped back when it went — a "camera jump" of the car's, on whatever run a bus came along Forest Ave)
    const reach = o => (o.spec && o.spec.circles ? Math.max(...o.spec.circles) + o.spec.r : 2.3);
    for (const o of [...ctx.traffic.cars]) if (o !== car && Math.abs(o.x - w.x) < 12 && Math.abs(o.z - w.z) < 12 && Math.hypot(o.x - w.x, o.z - w.z) < Math.max(4.6, reach(o) + 3)) { ctx.traffic.remove(o); D.cleared = (D.cleared || 0) + 1; }
  }, -100);
  return true;
})`;

/** Count reversals of the distance (a swing > REV one way, then > REV back) → { rev, worst3s, jump, hid } */
function analyse(rows) {
  const revT = [];
  let dir = 0, hi = rows.length ? rows[0].d : 0, lo = hi;
  for (const r of rows) {
    const x = r.d;
    if (dir >= 0) { if (x > hi) hi = x; if (x < hi - REV) { if (dir > 0) revT.push(r.t); dir = -1; lo = x; } }
    if (dir <= 0) { if (x < lo) lo = x; if (x > lo + REV) { if (dir < 0) revT.push(r.t); dir = 1; hi = x; } }
  }
  let worst3s = 0;
  for (let i = 0; i < revT.length; i++) { let k = 0; for (let j = i; j < revT.length && revT[j] - revT[i] < 3; j++) k++; worst3s = Math.max(worst3s, k); }
  let jump = 0, jumpAt = -1;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i].cut) continue;
    const a = rows[i - 1].rel, b = rows[i].rel, j = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    if (j > jump) { jump = j; jumpAt = i; }
  }
  let run = 0, hid = 0, hidBy = null;
  for (const r of rows) { if (r.cov == null) continue; if (r.cov > 0.5) { run++; if (run > hid) { hid = run; hidBy = r.by; } } else run = 0; }
  const ds = rows.map(r => r.d);
  const near = jumpAt > 0 ? rows.slice(Math.max(0, jumpAt - 3), jumpAt + 3).map(r => [r.d, r.cd, r.rel.map(x => +x.toFixed(2))]) : null;
  return { near, rev: revT.length, worst3s, jump: +jump.toFixed(2), jumpAt, hid, hidBy, dMin: +Math.min(...ds).toFixed(2), dMax: +Math.max(...ds).toFixed(2), n: rows.length };
}

module.exports = {
  name: "camsteady",
  viewport: { width: 390, height: 844 },
  query: "&enable=world,foot,town,homes,life,openworld,cars,atmos,law,highwaylook,storefronts,cameras,seasons,crime",
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, QUICK = process.env.CAMSTEADY_QUICK === "1";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts", 180000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 9999, ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), true)`);
    await t.L(PROBE);
    const sizes = QUICK ? [[390, 844]] : [[390, 844], [844, 390]];
    const all = [];
    /** One drive: street, lateral d (local, + = the street's right of its +along), along from → to, mph, camera mode. */
    const drive = async (label, street, lat, u0, u1, mph, mode, shot) => {
      await g(`(() => { while (ctx.cam.mode !== ${mode}) ctx.cam.cycle(); return true; })()`);
      const ok = await g(`(() => { const st = ctx.town.plan.STREETS.find(s => s.name === ${JSON.stringify(street)}); if (!st) return false;
        const D = window.__cs; Object.assign(D, { st, lat: ${lat}, u: ${u0}, u1: ${u1}, dir: ${u1 > u0 ? 1 : -1}, v: ${mph * MPH}, rows: [], n: 0, done: false, on: true });
        ctx.cam.snap(); return true; })()`);
      if (!ok) { t.check(`${label}: the street is there`, false); return null; }
      if (shot) { await t.until(`!window.__cs.on || Math.abs(window.__cs.u - ${(u0 + u1) / 2}) < 8`, `${label} half way`, 600000); await t.shot(shot); }
      await t.until(`window.__cs.done`, `${label} drives to the end`, 900000);
      const rows = await t.L(`window.__cs.rows.slice(30)`);      // (the first second: the lens settling from the snap)
      const a = analyse(rows);
      a.label = label; all.push(a);
      console.log(`    · ${label}: ${JSON.stringify(a)}`);
      return a;
    };
    const judge = (a, what) => {
      if (!a) return;
      t.check(`${a.label}: the chase lens doesn't pump (reversals ${a.rev}, ≤ 1 in any 3 s: ${a.worst3s})`, a.worst3s <= 1, JSON.stringify(a));
      t.check(`${a.label}: no camera jump > ${JUMP} m in a step (${a.jump})`, a.jump <= JUMP, JSON.stringify(a));
      t.check(`${a.label}: her car isn't hidden for more than 3 samples (${a.hid}${a.hidBy ? " by " + a.hidBy : ""})`, a.hid <= 3, JSON.stringify(a));
    };

    // ── Ocean Parkway's service roads ──
    if (await inTown(t, "midwood")) {
      const st = await g(`(() => { const s = ctx.town.plan.STREETS.find(s => s.name === "Ocean Pkwy"); return { a0: s.a0, a1: s.a1, lane: s.svcLane }; })()`);
      const A0 = st.a0 + 45, A1 = st.a1 - 12;      // (its south end is the ramp down to the highway: off it, she'd leave town)
      for (const [w, h] of sizes) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
        const o = w < h ? "upright" : "sideways";
        let k = 0;
        for (const mph of QUICK ? [25] : [15, 25, 35]) for (const mode of [0, 1]) {
          // (alternate: the east service road northbound, the west one southbound — both ways, both sides)
          const east = (k++ % 2) === 0, lat = east ? -st.lane : st.lane;
          const a = await drive(`Ocean Pkwy ${east ? "east" : "west"} service road ${east ? "north" : "south"}bound ${mph} mph ${mode ? "far chase" : "chase"} ${o}`,
            "Ocean Pkwy", lat, east ? A0 : A1, east ? A1 : A0, mph, mode, mph === 25 && mode === 0 ? `pkwy-${o}` : null);
          judge(a);
        }
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
      // Lulu's eyes: nothing to pull in — a control
      judge(await drive("Ocean Pkwy service road 25 mph Lulu's eyes", "Ocean Pkwy", -st.lane, A0, A0 + 200, 25, 2, null));
      // ── two more Midwood streets: E 8th St (one-way, parked cars + street trees) and Avenue L under the B/Q bridge ──
      for (const [name, lat] of [["E 8th St", 1.75], ["Avenue L", -1.75]]) {
        const s = await g(`(() => { const s = ctx.town.plan.STREETS.find(s => s.name === ${JSON.stringify(name)}); return s && { a0: s.a0, a1: s.a1, ow: s.oneway }; })()`);
        if (!s) { t.check(`${name} is there`, false); continue; }
        const fw = s.ow >= 0;
        judge(await drive(`${name} 25 mph chase`, name, lat, fw ? s.a0 + 10 : s.a1 - 10, fw ? s.a1 - 10 : s.a0 + 10, 25, 0, null));
      }
    }
    // ── Lakewood: Forest Ave ──
    if (await inTown(t, "lakewood")) {
      const s = await g(`(() => { const s = ctx.town.plan.STREETS.find(s => s.name === "Forest Ave"); return s && { a0: s.a0, a1: s.a1 }; })()`);
      if (s) judge(await drive(`Lakewood Forest Ave 25 mph chase`, "Forest Ave", 1.75, s.a0 + 10, s.a1 - 10, 25, 0, "lakewood"));
    }
    await g(`(() => { while (ctx.cam.mode !== 0) ctx.cam.cycle(); return true; })()`);
    console.log("    CAMSTEADY " + JSON.stringify(all.map(a => [a.label, a.rev, a.worst3s, a.jump, a.hid])));
  },
};
