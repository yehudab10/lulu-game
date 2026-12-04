// 🏠 House TYPES (ci/housetypes — the owner 2026-12-04: "every house seems to be the same pretty much"). One house of EVERY
// type (features/homes/types.js: classic, bubbe, starter, bigfamily, basement, newbuild, twofamily), walked in Midwood:
//   · the type is pure (the same id twice; the town has several kinds of house — not one type everywhere)
//   · in through the front door: no page error, the type's own floor plan (its rooms; the two-family's porch has the door)
//   · from where she comes in she can reach EVERY ✋ (the door, the pickups, the peek / the safe, the windows, the usables)
//   · nobody stands in a wall, outside, or in furniture
//   · the camera: in the room, she's on screen, behind her as she comes in facing in, nothing in front of the lens
//   · cheap: draw calls inside ≤ the classic house's + 8
//   · in through a WINDOW: she lands on free floor
// HOUSETYPES_ONLY=<type,…> to walk a few. --shots: one picture of each type's main room.
const CJ = require("../lib/camjunk.js");

module.exports = {
  name: "housetypes",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=safes,usables,homes,town,law,foot,atmos,interiors,seasons,memory,phone,houseitems`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, D = `ctx.homes.debug`, C = `${D}.VISIT.cur`;
    const only = (process.env.HOUSETYPES_ONLY || "").split(",").filter(Boolean);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${D}.force.noCatch = true, true)`);
    const town = "midwood";
    await g(`ctx.town.load("${town}")`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("${town}")`, `${town} models`, 120000)) return;
    await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.enter({ town: "${town}", exitS: ctx.town.exitOf("${town}"), speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}"`, `in ${town}`, 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(${D}.stopCrowd(), ${D}.scene("ordinary"), ${D}.hour(12), true)`);
    await CJ.install(t);

    // the town's mix of types (pure: asked twice, the same)
    const mix = await g(`(() => { const hs = ctx.homes.homes().filter(h => h.status === null); const a = hs.map(h => ctx.homes.typeOf(h.key).id), b = hs.map(h => ctx.homes.typeOf(h.key).id);
      const n = {}; for (const x of a) n[x] = (n[x] | 0) + 1; return { n, same: a.join() === b.join(), doors: hs.length, keys: hs.map((h, i) => [h.key, a[i], h.cast.join("+")]) }; })()`);
    console.log(`    ${town}: ${mix.doors} doors · ${JSON.stringify(mix.n)}`);
    t.check("a door's type is pure (the same asked twice)", mix.same);
    t.check(`${town} has several kinds of house (≥ 4 types among its doors)`, Object.keys(mix.n).length >= 4, JSON.stringify(mix.n));

    // the OUTSIDE: every house its own front (town/housefronts.js) — neighbours differ, and a picture of a street
    const fronts = await t.L(`import("./js/features/town/housefronts.js").then(m => { const hs = __lulu3d.ctx.town.homes || []; const sig = hs.map(h => { let n = 0; const k = m.dressFront(h.key, h.x, h.z, g => { n++; g.dispose(); }); return h.key + JSON.stringify(m.frontTints(h.key, h.x, h.z)) + ":" + n; });
      let same = 0; for (let i = 1; i < sig.length; i++) if (sig[i] === sig[i - 1]) same++; return { n: sig.length, uniq: new Set(sig).size, same }; })`);
    console.log(`    fronts: ${JSON.stringify(fronts)}`);
    t.check(`house fronts differ (${fronts.uniq} different of ${fronts.n}; next-door twins ${fronts.same})`, fronts.n > 10 && fronts.uniq >= fronts.n * 0.8 && fronts.same <= fronts.n * 0.05, JSON.stringify(fronts));
    await g(`(() => { const h = ctx.homes.homes()[4], f = ctx.foot.pos; f.set(h.ap.x + h.ap.nx * 3, 0.05, h.ap.z + h.ap.nz * 3); ctx.foot.obj.position.copy(f); ctx.foot.obj.rotation.y = Math.atan2(-h.ap.nx, -h.ap.nz); if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.atan2(h.ap.nx, h.ap.nz) + 0.45; return true; })()`);
    await t.frames(240);
    await t.shot("fronts");
    const calm = () => g(`(() => { const c = ${C}; if (!c) return false; for (const r of c.V.res) { r.meter = 0; r.state = "routine"; if (r.fight) r.fight.t = 0; } c.V.spotted = false; return true; })()`);
    const flood = () => g(`(() => { const r = ${C}.rt, B = r.bounds, S = 0.15, nx = Math.ceil((B.x1 - B.x0) / S) + 1, nz = Math.ceil((B.z1 - B.z0) / S) + 1;
      const ok = (x, z) => { const p = { x, z }; r.collide(p, 0.32); return Math.hypot(p.x - x, p.z - z) < 0.02; };
      const st = new Int8Array(nx * nz).fill(-1), at = (i, k) => st[i * nz + k] < 0 ? (st[i * nz + k] = ok(B.x0 + i * S, B.z0 + k * S) ? 1 : 0) : st[i * nz + k];
      const seen = new Uint8Array(nx * nz), q = []; const L = r.spots.door; let si = Math.round((L.x - B.x0) / S), sk = Math.round((L.z - B.z0) / S);
      for (let tr = 0; tr < 40 && !at(si, sk); tr++) sk--;
      if (at(si, sk)) { seen[si * nz + sk] = 1; q.push([si, sk]); }
      while (q.length) { const [i, k] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i2 = i + a, k2 = k + b; if (i2 < 0 || k2 < 0 || i2 >= nx || k2 >= nz || seen[i2 * nz + k2] || !at(i2, k2)) continue; seen[i2 * nz + k2] = 1; q.push([i2, k2]); } }
      const near = (x, z, rad) => { for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if (seen[i * nz + k] && Math.hypot(B.x0 + i * S - x, B.z0 + k * S - z) <= rad) return true; return false; };
      const miss = []; for (const h of r.hots) if (!h.track && h.x != null && !near(h.x, h.z, Math.max(0.35, h.r - 0.05))) miss.push(h.id);
      let floor = 0; for (let i = 0; i < seen.length; i++) floor += seen[i];
      return { miss, floor: +(floor * S * S).toFixed(1), n: r.hots.filter(h => !h.track).length }; })()`);
    const WALLCHK = `(() => { const r = ${D}.room(); const walls = r.cols.filter(c => /^([pq]\\d|back|f\\d)$/.test(c.id)), B = r.bounds, bad = [];
      for (const q of r.res) {
        const inWall = walls.some(c => q.x > c.x0 - 0.12 && q.x < c.x1 + 0.12 && q.z > c.z0 - 0.12 && q.z < c.z1 + 0.12);
        const out = q.x < B.x0 - 0.3 || q.x > B.x1 + 0.3 || q.z < B.z0 - 0.3 || q.z > B.z1 + 0.3;
        const inFurn = !q.sit && !q.lie && !q.sleep && r.cols.some(c => !walls.includes(c) && q.x > c.x0 + 0.12 && q.x < c.x1 - 0.12 && q.z > c.z0 + 0.12 && q.z < c.z1 - 0.12);
        if (inWall || out || inFurn) bad.push(q.id + (inWall ? " in a wall" : out ? " outside" : " in furniture") + " @" + q.x + "," + q.z);
      }
      return bad; })()`;
    const camIn = () => g(`(() => { const r = ${C}.rt, cam = r.set.camera, B = r.bounds, Lp = r.lulu.obj.position, v = Lp.clone().setY(1).project(cam);
        return { in: cam.position.x > B.x0 - 0.7 && cam.position.x < B.x1 + 0.7 && cam.position.z > B.z0 - 0.7 && cam.position.z < B.z1 + 8,
          seen: Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95 && v.z < 1, wall: r.debugBlocked ? r.debugBlocked() : "",
          behind: (() => { const f = { x: Math.sin(r.lulu.obj.rotation.y), z: Math.cos(r.lulu.obj.rotation.y) }, dx = Lp.x - cam.position.x, dz = Lp.z - cam.position.z, L = Math.hypot(dx, dz) || 1; return +((dx * f.x + dz * f.z) / L).toFixed(2); })() }; })()`);
    const leave = async () => { await g(`(() => { const c = ${C}; if (c) { c.V.exit = "door"; c.rt.leave(); } return true; })()`); return t.until(`__lulu3d.state === "footRun"`, "back outside", 30000); };

    const ids = ["classic", "bubbe", "starter", "bigfamily", "basement", "newbuild", "twofamily"].filter(x => !only.length || only.includes(x));
    // a door per type: one whose own type it is (else the first door with kids, the type pinned)
    const withKids = (mix.keys.find(k => /boy|girl/.test(k[2])) || mix.keys[0])[0];
    let classicCalls = 0;
    for (const id of ids) {
      const own = mix.keys.find(k => k[1] === id);
      const key = own ? own[0] : withKids;
      await g(`${D}.htype(${own ? "null" : JSON.stringify(id)})`);
      const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
      await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
      await t.frames(4);
      await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "door")`);
      if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, `${id}: inside`, 60000)) { t.check(`${id}: went in`, false); continue; }
      await calm(); await t.frames(20);
      const info = await g(`(() => { const V = ${C}.V, r = ${C}.rt; return { htype: V.htype, rooms: V.rooms.map(q => q.type + (q.open ? "~" : "") + ":" + q.w).join(" "), D: V.D, wall: V.wall, door: r.spots.door, doorRoom: V.rooms.find(q => r.spots.door.x >= q.x0 && r.spots.door.x < q.x1).type, windows: V.windows.length, pieces: (V.pieces || []).length, safe: !!(V.safe), moved: V.moved || [] }; })()`);
      const tag = `${id} (${key}, ${h.cast.join("+")}${own ? "" : ", pinned"})`;
      console.log(`    ${tag}: ${info.rooms} · D ${info.D} · ceiling ${info.wall} · door in the ${info.doorRoom} · ${info.windows} windows · ${info.pieces} pieces`);
      t.check(`${tag}: its own type and floor plan`, info.htype === id && info.windows >= 1 && (id !== "twofamily" || info.doorRoom === "porch"), JSON.stringify(info));
      const reach = await flood();
      t.check(`${tag}: every ✋ (${reach.n}: the door, pickups, the peek, windows, usables) reachable from the door`, reach.miss.length === 0, reach.miss.join(","));
      const bad = await g(WALLCHK);
      t.check(`${tag}: nobody in a wall / outside / in furniture`, bad.length === 0, bad.join(" | "));
      // the camera as she comes in (at the door, facing in)
      await g(`(() => { const r = ${C}.rt, d = r.spots.door; r.lulu.obj.position.set(d.x, 0, d.z); r.lulu.obj.rotation.y = d.ry; r.vel.set(0, 0, 0); if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = d.ry; return true; })()`);
      for (let k = 0; k < 3; k++) { await calm(); await t.frames(10); }
      const c0 = await camIn(), p0 = await CJ.probe(t, { room: true });
      t.check(`${tag}: the camera at the door — in the room, she's on screen, behind her, nothing at the lens`, c0 && c0.in && c0.seen && !c0.wall && c0.behind >= 0.3 && p0 && p0.near <= 0.5 && !p0.block, JSON.stringify({ c0, p0 }));
      // the main room's picture + the draw calls
      await g(`(() => { const r = ${C}.rt, V = ${C}.V, L = V.rooms.find(q => q.type === "living"); const p = { x: L.cx + 0.3, z: 1.4 }; r.collide(p, 0.32); r.lulu.obj.position.set(p.x, 0, p.z); r.lulu.obj.rotation.y = Math.PI; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI; return true; })()`);
      for (let k = 0; k < 3; k++) { await calm(); await t.frames(10); }
      // cheap: the type's own look is a handful of meshes (one merged clutter Kit + its swapped pieces), and the whole
      // house stays in the classic house's range (bigger houses have more rooms of kit pieces)
      const dc = await g(`(() => { const r = ${C}.rt; let s = r.lulu.obj; while (s.parent) s = s.parent; let all = 0, own = 0;
        s.traverse(o => { if (o.isMesh && o.visible) all++; }); s.traverse(o => { if (/^House(Type|China|Sideboard|Flatpack|Metal)/.test(o.name)) o.traverse(m => { if (m.isMesh) own++; }); }); return { all, own }; })()`);
      if (id === "classic") classicCalls = dc.all;
      t.check(`${tag}: cheap (its own look ${dc.own} meshes; ${dc.all} in the house, the classic ${classicCalls})`, dc.own <= 8 && (!classicCalls || dc.all <= classicCalls * 1.35 + 20), JSON.stringify(dc));
      await t.shot(`type-${id}`);
      if (!await leave()) { t.check(`${tag}: out the door`, false); break; }
      // in through a window: she lands on free floor
      await t.frames(6);
      await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "window")`);
      if (await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, `${id}: in the window`, 60000)) {
        await t.frames(6);
        const w = await g(`(() => { const r = ${C}.rt, o = r.lulu.obj.position, p = { x: o.x, z: o.z }; r.collide(p, 0.32); return { ok: Math.hypot(p.x - o.x, p.z - o.z) < 0.03, ty: ${C}.V.htype, x: +o.x.toFixed(2), z: +o.z.toFixed(2) }; })()`);
        t.check(`${tag}: in through a window, on free floor (the same house type)`, w.ok && w.ty === id, JSON.stringify(w));
        await leave();
      }
      await t.frames(6);
    }
    await g(`(${D}.htype(null), ${D}.scene(null), true)`);
  },
};
