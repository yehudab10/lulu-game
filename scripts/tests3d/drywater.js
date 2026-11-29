// 🌊 "The map floor can turn into water sometimes" (owner, 2026-11-29). Cause: on the one world's lap the Story Trip's
// coast (features/journey/env.js — wet sand, foam and a 340 m ocean band right of the highway, lap metres ≈ 11.3–20.8 km)
// was still built where Lakewood (exit ≈ 12 km), lap 2's Midwood (≈ 19.6 km) and the 14.2 km rest area stand. A town has
// no ground of its own (its lawns are the world's grass at y 0), so the sea (y 0.013) drew over every lawn wherever the
// highway's chunks were visible — and they're shown / hidden with her line of sight, hence "sometimes". Now the shore
// steps back behind every town footprint and rest area (env.js › dryPlaces / shoreDry).
// Checks: rays straight down over a grid on each town's footprint and each rest area in the coast stretch hit no
// ocean (`journeyOcean`), while the open coast between them still has its sea (the control); the QA watchdog's new
// "water" check stays quiet on the road and fires on the sea.
//   DRYWATER_SHOTS=<dir>: also save a top-down picture of each place there (3d/docs/qa before / after).
const path = require("path");
const W = require("../lib/qawatch.js");
module.exports = {
  name: "drywater",
  query: "&enable=town,exits",
  async run(t) {
    const G = code => t.game(code);
    await G(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a Cruise run (the one world's lap)", 30000)) return;
    await G(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await t.L(`import("three").then(T => (window.__T = T, 0))`);
    // park her at lap metre s (the world streams the chunks around her) and wait for the chunks to stand
    const goTo = async s => {
      await G(`(() => { const p = ctx.world.road.point(${s}, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; return true; })()`);
      await t.frames(40);
      await t.until(`!__lulu3d.ctx.world.pending`, "the chunks around her are built", 60000);
      await t.frames(10);
    };
    // rays down at world points → how many hit the ocean
    // (every ocean mesh in the scene, drawn or not — a chunk's visibility follows her line of sight)
    const oceanHits = pts => t.L(`(() => { const T = __T, rc = new T.Raycaster(), dn = new T.Vector3(0, -1, 0), o = new T.Vector3(), sea = []; let n = 0;
      __lulu3d.ctx.scene.traverse(m => { if (m.isMesh && m.material && m.material.name === "journeyOcean") sea.push(m); });
      for (const [x, z] of ${JSON.stringify(pts)}) { o.set(x, 80, z); rc.set(o, dn); rc.far = 200; if (rc.intersectObjects(sea, false).length) n++; }
      return n; })()`);
    const shots = process.env.DRYWATER_SHOTS;
    const topShot = async (name, x, z) => {
      if (!shots) return;
      await G(`(() => { const c = ctx.camera; ctx.__camHold = true; return true; })()`);
      await t.L(`(() => { const L3 = __lulu3d, c = L3.ctx.camera; c.position.set(${x}, 420, ${z} + 260); c.lookAt(${x}, 0, ${z}); c.updateMatrixWorld(); L3.renderer.render(L3.ctx.scene, c); return 0; })()`);
      await t.page.screenshot({ path: path.join(shots, `drywater-${name}.png`) });
    };

    // drive the coast stretch in steps (the way she'd come — exits and rest areas are planned ahead of her as she goes)
    // and check each place as she reaches it: the towns' exits (Lakewood lap 1, Midwood lap 2) and the rest areas
    const coast = [11263, 20792];
    const done = new Set(), towns = [], rests = [];
    let checked = 0;
    const townPts = e => G(`(() => { const P = ctx.town.debug.placeAt("${e.id}", ${e.s}, ${e.k}); if (!P) return []; const { at, box: b } = P, co = Math.cos(at.rot), si = Math.sin(at.rot), out = [];
        for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const lx = b.x0 + (b.x1 - b.x0) * i / 12, lz = b.z0 + (b.z1 - b.z0) * j / 12; out.push([at.x + lx * co + lz * si, at.z - lx * si + lz * co]); }
        return out; })()`);
    for (let s = coast[0] - 800; s < coast[1] + 300; s += 400) {
      await goTo(s);
      for (const e of await G(`ctx.town.exits.map(e => ({ s: e.s, id: e.id, k: e.branch || 0 }))`)) {
        const key = "t" + e.id + Math.round(e.s);
        if (done.has(key) || e.s < coast[0] - 600 || e.s > coast[1] + 600 || Math.abs(e.s - s) > 250) continue;
        done.add(key); towns.push(e);
        const pts = await townPts(e), n = await oceanHits(pts);
        t.check(`${e.id} at ${Math.round(e.s)} m stands on dry land (no sea under its ${pts.length} footprint points)`, pts.length > 0 && n === 0, `${n} on the sea`);
        checked++;
        const mid = pts[Math.floor(pts.length / 2)];
        if (mid) await topShot(e.id + "-" + Math.round(e.s), mid[0], mid[1]);
      }
      for (const o of await G(`ctx.exits && ctx.exits.spans ? ctx.exits.spans() : []`)) {
        const sMid = (o.a + o.b) / 2, key = "r" + Math.round(sMid);
        if (done.has(key) || o.b < coast[0] || o.a > coast[1] || Math.abs(sMid - s) > 250) continue;
        done.add(key); rests.push(o);
        const pts = await G(`(() => { const r = ctx.world.road, out = []; for (let s = ${o.a}; s <= ${o.b}; s += 20) for (let d = 10; d <= 150; d += 14) { const p = r.point(s, d, {}); out.push([p.x, p.z]); } return out; })()`);
        const n = await oceanHits(pts);
        t.check(`the rest area at ${Math.round(sMid)} m stands on dry land`, n === 0, `${n} of ${pts.length} on the sea`);
        checked++;
        const p = await G(`(() => { const q = ctx.world.road.point(${sMid}, 70, {}); return [q.x, q.z]; })()`);
        await topShot("rest-" + Math.round(sMid), p[0], p[1]);
      }
    }
    t.check("the coast stretch has Lakewood's town (lap 1)", towns.some(e => e.id === "lakewood"), JSON.stringify(towns));
    t.check("…every place in the coast stretch was checked (towns + rest areas)", checked >= 2, `${towns.map(e => e.id + "@" + Math.round(e.s)).join(", ")} · rests ${rests.map(o => Math.round((o.a + o.b) / 2)).join(", ")}`);
    // the control: the open coast away from every place still has its sea
    const places = towns.map(e => [e.s - 1500, e.s + 1500]).concat(rests.map(o => [o.a - 700, o.b + 700]));
    let open = null;
    for (let s = coast[0] + 400; s < coast[1] - 400; s += 100) if (!places.some(([a, b]) => s > a && s < b)) { open = s; break; }
    if (open != null) {
      await goTo(open);
      const pts = await G(`(() => { const r = ctx.world.road, out = []; for (let d = 120; d <= 300; d += 30) { const p = r.point(${open}, d, {}); out.push([p.x, p.z]); } return out; })()`);
      t.check(`(control) the open coast at ${open} m still has its sea`, (await oceanHits(pts)) > 0);
      // the QA watchdog's "water" check (scripts/lib/qawatch.js): quiet with the car on the road, it fires with the car
      // put down on that sea (so the qa sweeps would have caught the towns standing in it)
      await W.install(t);
      await t.frames(40);
      let r = await W.report(t);
      t.check("the watchdog's water check is quiet on the highway", !r.issues.some(i => i.kind === "water"), JSON.stringify(r.issues.filter(i => i.kind === "water").slice(0, 2)));
      await G(`(() => { const p = ctx.world.road.point(${open}, 200, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; return true; })()`);
      await t.frames(40);
      r = await W.report(t);
      t.check("(control) …and fires with the car put down on the sea", r.issues.some(i => i.kind === "water"), JSON.stringify(r.counts));
    } else t.check("(control) an open stretch of coast to check", false);
  },
};
