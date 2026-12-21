// 🌙 NIGHT LIFE (ci/nightlife — the owner: "make the towns feel different after dark", the SAME for every player off the
// shared day clock). In each town, by the sky's hour (atmos' clock) and the real calendar (seasons/calendar.js setDate):
//   1. the shops close: a closed shop's window shutters are down, an open (late) one's rolled up and its windows lit
//   2. who's out: at noon nobody night-only; at 10 pm the night shift (hi-vis) + the late crowd at the pizza shop are out,
//      strollers / scooters / shoppers / the mail have gone home; Friday night (Shabbos) the late crowd stays in
//   3. a night picture that still reads on a phone + the town's draw budget at night on the phone tier (LOW and MEDIUM)
// Budgets: the towns' (240 draw calls / 120k triangles in a busy view).
const Q = "&enable=town,world,foot,atmos,discover,life,homes,seasons";
const LIMIT = { calls: 240, tris: 120000 };
const RAIL_AT = 1795575600;        // (the trains' timetable during the budget: a fixed second — 2026-11-24 22:00 New York)

module.exports = {
  name: "nightlife",
  viewport: { width: 844, height: 390 },
  query: Q,
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    const hour = async h => { await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(${h})), ctx.atmos.debug.freeze(true), true)`); await t.frames(12); };
    const town = async id => {
      if (await g(`ctx.town.active && ctx.town.id === ${JSON.stringify(id)}`)) return true;
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), L3.setState("playing"), true)`); await t.frames(6); }
      await g(`ctx.town.load(${JSON.stringify(id)})`);
      await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(id)})`, `${id} models`, 90000);
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0 }), true)`);
      return t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === ${JSON.stringify(id)} && __lulu3d.ctx.storefronts.fronts().length > 0 && __lulu3d.ctx.homes.crowd().on`, `in ${id}`, 60000);
    };
    // (settle: frames that run before the count starts — under the fast clock the whole window is one exact run of steps)
    const perf = async (frames, settle = 0) => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P || __lulu3d.frames < P.from || __lulu3d.frames >= P.to) return; P.n++; P.calls += r.info.render.calls; P.tris += r.info.render.triangles; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; }
        window.__pf = { n: 0, calls: 0, tris: 0, maxCalls: 0, maxTris: 0, from: __lulu3d.frames + ${settle}, to: __lulu3d.frames + ${settle + frames} }; })()`);
      await t.frames(settle + frames);
      return t.L(`(() => { const P = window.__pf; window.__pf = null; return { frames: P.n, calls: Math.round(P.calls / P.n), maxCalls: P.maxCalls, tris: Math.round(P.tris / P.n), maxTris: P.maxTris }; })()`);
    };
    const quality = q => t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = ${JSON.stringify(q)}; __lulu3d.ctx.applySettings(); return true; })`);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a run")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);

    for (const id of ["lakewood", "midwood"]) {
      await step(`${id}: the shops and who's out, by the clock`, async () => {
        if (!await town(id)) return;
        await setDate("2026-11-24T12:00");          // a Tuesday
        await hour(12);
        await t.until(`__lulu3d.ctx.atmos.night < 0.05 && __lulu3d.ctx.homes.crowd().night.out === 0`, "…the night has gone", 15000);
        let N = await g(`ctx.homes.crowd().night`);
        t.check(`${id} at noon: nobody night-only is out, nobody's gone home for the night (${JSON.stringify(N)})`, N.out === 0 && N.home === 0 && N.shift === 2 && N.late >= 4);
        await hour(22);
        await t.until(`__lulu3d.ctx.atmos.night > 0.9`, "…full night", 15000);
        await t.frames(4);
        await g(`ctx.storefronts.debug.shutters(true)`);
        N = await g(`ctx.homes.crowd().night`);
        t.check(`${id} at 10 pm: the night shift + the late crowd at the pizza shop are out, strollers / scooters / shoppers / the mail have gone home (${JSON.stringify(N)})`, N.out === N.shift + N.late && N.home > 0);
        const sh = await g(`(() => { const L = ctx.storefronts.debug.F.list.filter(f => f.shut); return { down: L.filter(f => f.shutDown).length, up: L.filter(f => !f.shutDown).length }; })()`);
        t.check(`${id} at 10 pm: most shops have rolled their shutters down, a few late ones are open (${JSON.stringify(sh)})`, sh.down > 0 && sh.up > 0 && sh.down > sh.up);
        await setDate("2026-11-27T22:00");          // Friday night: Shabbos
        await t.frames(12);
        N = await g(`ctx.homes.crowd().night`);
        await g(`ctx.storefronts.debug.shutters(true)`);
        const sf = await g(`ctx.storefronts.debug.F.list.filter(f => f.shut && !f.shutDown).length`);
        t.check(`${id} on Friday night (Shabbos): nobody hangs round a shut pizza shop, every shutter's down (${JSON.stringify(N)}; ${sf} open)`, N.out === 0 && sf === 0);
        await setDate("2026-11-24T22:00");
        await t.frames(6);
      });
    }

    // ── 🌙 the night moments (features/life/night.js): a raccoon in a garbage-night can, a motion-sensor porch light, the bakery's
    //    ovens before dawn — and none of it on Shabbos ──
    await step("night moments", async () => {
      if (!await town("lakewood")) return;
      await setDate("2026-11-24T22:00");
      await hour(22);
      await t.until(`__lulu3d.ctx.atmos.night > 0.9`, "…full night", 15000);
      await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
      const put = (x, z, lx, lz, off = 0) => g(`(() => { const F = ctx.foot.pos; F.set(${x}, 0.05, ${z}); ctx.foot.vel.set(0, 0, 0); ctx.foot.obj.position.copy(F); const C = ctx.cam.free; C.yaw = Math.atan2(${lx} - ${x}, ${lz} - ${z}) + ${off}; C.pitch = 0.22; return true; })()`);
      // walk the town's front paths until garbage night shows up near her
      const homes = await g(`ctx.homes.homes().filter(h => h.ap && h.ap.nx != null).map(h => ({ x: h.ap.x, z: h.ap.z }))`);
      let cans = 0;
      for (let i = 0; i < homes.length && !cans; i += 6) { await put(homes[i].x + 3, homes[i].z + 3, homes[i].x, homes[i].z); await t.frames(30); cans = (await g(`ctx.life.info().night`)).cans; }
      t.check(`garbage night: a few houses have their can out near her (${cans})`, cans > 0);
      // a raccoon: walk up to the cans one by one
      const list = await g(`ctx.life.debug.NT.list.map(c => ({ x: c.x, z: c.z, nx: c.nx, nz: c.nz }))`);
      let coon = false;
      for (const c of list) {
        // (beside it along the front walk, not street-side: the parked cars stood between the lens and the can)
        await put(c.x + c.nz * 2.3, c.z - c.nx * 2.3, c.x, c.z);
        await t.frames(8);
        if (await g(`ctx.life.info().night.raccoonOut`)) { coon = true; await t.until(`__lulu3d.ctx.life.debug.NT.act && __lulu3d.ctx.life.debug.NT.act.t > 0.6`, "…it stares at her", 5000); await t.shot("night-raccoon"); break; }
      }
      t.check(`🦝 walking up to the cans: a raccoon pops out of one (${JSON.stringify(await g(`ctx.life.info().night`))})`, coon);
      // a motion-sensor porch light
      const ls = await g(`(ctx.life.debug.NT.lightSpots || []).map(s => ({ x: s.ap.x, z: s.ap.z, dx: s.door.x, dz: s.door.z }))`);
      const l0 = (await g(`ctx.life.info().night`)).lights;
      if (ls.length) { await put(ls[0].x, ls[0].z, ls[0].dx, ls[0].dz); await t.frames(10); }
      const N1 = await g(`ctx.life.info().night`);
      t.check(`💡 walking up a front path: its porch light clicks on (${l0} → ${N1.lights}; ${N1.porchOn} on)`, ls.length > 0 && N1.lights > l0 && N1.porchOn > 0);
      if (ls.length) { await put(ls[0].x + (ls[0].x - ls[0].dx) * 2, ls[0].z + (ls[0].z - ls[0].dz) * 2, ls[0].dx, ls[0].dz); await t.frames(10); await t.shot("night-porch-light"); }
      // the bakery's ovens before dawn (Midwood's) — the hour, not the town, decides (puffs.js reads it)
      await hour(5);
      await t.frames(6);
      const bake5 = (await g(`ctx.life.info().night`)).baking;
      await hour(22);
      await t.frames(6);
      const bake22 = (await g(`ctx.life.info().night`)).baking;
      t.check(`🍞 the bakery fires its ovens before dawn (5 am: ${bake5}), not at 10 pm (${bake22})`, bake5 === true && bake22 === false);
      // Shabbos: no garbage night, the motion lights are off, the ovens are cold
      await setDate("2026-11-27T22:00");
      await t.frames(20);
      const sh = await g(`ctx.life.info().night`);
      await hour(5); await t.frames(6);
      const shBake = (await g(`ctx.life.info().night`)).baking;
      t.check(`Friday night (Shabbos): no cans out, no porch lights clicking on, no baking (${JSON.stringify({ draws: sh.draws, on: sh.porchOn, bake: shBake })})`, sh.draws === 0 && sh.porchOn === 0 && shBake === false);
      await setDate("2026-11-24T22:00"); await hour(22);
      await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(6);
    });

    // ── a night picture that reads on a phone + the budget at night (Midwood's Avenue M, the shopping street) ──
    await step("night picture + budget", async () => {
      if (!await town("midwood")) return;
      await setDate("2026-11-24T22:00");
      await hour(22);
      await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
      await g(`ctx.storefronts.debug.shutters(true)`);
      const spot = await g(`(() => { const L = ctx.storefronts.debug.F.list.filter(f => f.shut && f.facade);
        let best = null; for (const f of L) { const near = L.filter(x => Math.hypot(x.facade.x - f.facade.x, x.facade.z - f.facade.z) < 26); const c = near.filter(x => x.shutDown).length, o = near.length - c; const s = Math.min(c, o) * 2 + near.length; if (!best || s > best.s) best = { s, f }; }
        const f = best.f; return { x: f.facade.x + f.nx * 11, z: f.facade.z + f.nz * 11, lx: f.facade.x, lz: f.facade.z }; })()`);
      await g(`(() => { const F = ctx.foot.pos; F.set(${spot.x}, 0.05, ${spot.z}); ctx.foot.vel.set(0, 0, 0); ctx.foot.obj.position.copy(F); const C = ctx.cam.free; C.yaw = Math.atan2(${spot.lx} - ${spot.x}, ${spot.lz} - ${spot.z}); C.pitch = 0.05; C.release && C.release(); return true; })()`);
      await t.L(`__lulu3d.H && __lulu3d.H.hideBanner && __lulu3d.H.hideBanner()`);
      await t.frames(30);
      // (readable on a phone: the picture's average brightness isn't a black screen)
      // (read right after a render — a WebGL canvas reads back black otherwise)
      await t.L(`(() => { const r = __lulu3d.renderer; if (window.__lumWrap) return true; window.__lumWrap = true; const o = r.render.bind(r);
        r.render = (sc, c) => { o(sc, c); if (!window.__lumWant) return; window.__lumWant = false; const gl = r.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4);
          gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); let s = 0, n = 0; for (let i = 0; i < px.length; i += 4 * 17) { s += px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11; n++; } window.__lum = +(s / n / 255).toFixed(3); }; return true; })()`);
      await t.L(`(window.__lumWant = true, window.__lum = null, true)`);
      await t.until(`window.__lum != null`, "…a frame drawn", 15000);
      const lum = await t.L(`window.__lum`);
      t.check(`the night street still reads on a phone (average brightness ${lum}, not a black screen)`, lum > 0.08);
      await t.shot("night-avenue-m");
      const out = {};
      for (const q of ["low", "medium"]) {
        await quality(q);
        // THE SAME PICTURE EVERY RUN (the coordinator: the measure must not depend on who wandered past or which train
        // was due). Two things moved it between runs: the crowd's dice (Math.random offline) + how long the game had
        // been walking them, and the trains' timetable (offline: the device's own clock — town/rail.js › railNow). So,
        // with the game HELD (the fast clock's gate: no step runs between these commands), the crowd is built again
        // for this graphics level — as a player who set it would load the town — from pinned dice
        // (homes/crowd.js › crowdSeed — kept through the count: crossings + respawns roll them too), the timetable is put on a fixed second, and the count is one exact run of steps.
        const held = await t.L(`!!(__lulu3d.fast && __lulu3d.setGate && (__lulu3d.setGate({ code: "true" }), true))`);
        // (NIGHT_NOMID=1: without the far figures — the before / after of homes/skinrig.js › thinSkin)
        if (process.env.NIGHT_NOMID) await t.L(`import("./js/features/homes/skinrig.js").then(m => (m.FAR.force = false, true))`);
        await t.L(`Promise.all([import("./js/features/homes/crowd.js"), import("./js/features/town/rail.js")]).then(([m, R]) => {
          m.crowdSeed(71); __lulu3d.ctx.homes.debug.stopCrowd(); __lulu3d.ctx.homes.debug.startCrowd();
          R.railSkip(${RAIL_AT} - R.railNow()); return true; })`);
        out[q] = await perf(40, 20);
        out[q].held = held;
        await t.L(`import("./js/features/homes/crowd.js").then(m => (m.crowdSeed(null), true))`);
        if (process.env.NIGHT_DEBUG) console.log("budget-why", q, JSON.stringify(await t.L(`(() => { const by = {}; __lulu3d.ctx.scene.traverse(o => { if (!o.visible || !(o.isMesh || o.isInstancedMesh) || !o.geometry) return; let p = o, vis = true; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; } if (!vis) return; const g = o.geometry, tri = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); const k = (o.name || (o.parent && o.parent.name) || o.type).slice(0, 30); by[k] = (by[k] || 0) + Math.round(tri); }); return Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 14); })()`)), JSON.stringify(await g(`({ night: ctx.life.info().night, crowd: ctx.homes.crowd().night, stats: ctx.homes.crowd() && ctx.homes.crowd().peds, near: ctx.homes.crowd().near, nearTris: ctx.homes.crowd().nearTris, rigs: ctx.homes.crowd().rigs, crowdDraw: { calls: ctx.homes.crowd().calls, tris: ctx.homes.crowd().tris } })`)), JSON.stringify(await t.L(`(() => { const out = [], cam = __lulu3d.ctx.camera.position; __lulu3d.ctx.scene.traverse(o => { if (o.name !== "NpcSkin" || !o.visible) return; let p = o, path = []; while (p && p.parent && p.parent !== __lulu3d.ctx.scene) { if (p.name) path.push(p.name); p = p.parent; } path.push(p.name || p.type); const w = o.getWorldPosition(new o.position.constructor()); out.push({ path: path.slice(-3).join("<"), d: +w.distanceTo(cam).toFixed(1), u: JSON.stringify(p.userData || {}).slice(0, 80) }); }); return out; })()`)));
        // (the average view: a passing B / Q train adds ~5.6k triangles to single frames on Midwood's Avenue M — town content,
        //  not the night's; the peak is in the log + the report)
        t.check(`night on ${q.toUpperCase()}: the town's budget holds (${out[q].calls} draw calls ≤ ${LIMIT.calls}, ${Math.round(out[q].tris / 1000)}k triangles ≤ ${LIMIT.tris / 1000}k; peak ${out[q].maxCalls} / ${Math.round(out[q].maxTris / 1000)}k)`, out[q].calls <= LIMIT.calls && out[q].tris <= LIMIT.tris, JSON.stringify(out[q]));
        t.check(`…the night's own pieces stay small on ${q.toUpperCase()} (cans + raccoon + porch lamps: ≤ 3 draw calls)`, (await g(`ctx.life.info().night.draws`)) <= 3);
        // 🔭 (ci/insides) the townspeople spawned one by one far down the street are the far figure (features/lulu/npc.js › lod)
        if (!process.env.NIGHT_NOMID) {
          const far = await t.L(`import("./js/features/lulu/npc.js").then(m => { const cam = __lulu3d.ctx.camera.position, out = { n: 0, ok: 0 }; for (const p of m.NPC.live) { if (!p.shown || !p.obj.parent) continue; const d = p.obj.getWorldPosition(cam.clone()).distanceTo(cam); if (d < m.NPC.lod.far + 3) continue; out.n++; if (p.tier === "far") out.ok++; } return out; })`);
          t.check(`…people far down the street (${far.n} past 63 m) are drawn as the far figure (${far.ok})`, far.ok === far.n, JSON.stringify(far));
        }
      }
      console.log("nightlife budget", JSON.stringify(out));
      await quality("auto");
    });
    await setDate(null);
  },
};
