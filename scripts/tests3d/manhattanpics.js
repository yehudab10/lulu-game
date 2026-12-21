// 🌆 MANHATTAN — THE LOOK, PHOTOGRAPHED + CHECKED (ci/tunnel; the coordinator's switch-on list, 2026-12-21):
//   the slip road + the plaza with Marv in his booth · inside the lap tube with her car · inside the town tube after the
//   swap · out into Dead Battery Park · Gelt St by day from behind her car (+ at dusk) · the Hollandaise mouth · the merge
//   before Lakewood. Every picture: her car is in front of the lens and on screen; in a tube: nothing green on the floor.
//   MH_SHOTS=1 [MH_UPRIGHT=1] writes 3d/docs/qa/manhattan-look-<name>-<side|upright>.png (deviceScaleFactor 2).
const path = require("path");
const SHOTS = !!process.env.MH_SHOTS, UPRIGHT = !!process.env.MH_UPRIGHT;
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const tag = UPRIGHT ? "upright" : "side";
module.exports = {
  name: "manhattanpics",
  fast: !SHOTS,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=world,foot,town,homes,atmos,manhattan,banter,highwaylook,horizon",
  save2d: { totalCoins: 300, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const time = (when = "noon") => g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("${when}"), ctx.atmos.debug.freeze(true), true)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    // (no invT here: an invincible car blinks — every other frame it isn't drawn)
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 0, ctx.G.tutorial = false, true)`);
    // what the lens sees: her car's place on screen + the share of grass-green pixels in the lower middle of the picture
    await g(`(window.__look = () => new Promise(res => { const r = ctx.renderer, cam = ctx.camera, car = ctx.car;
        const v = new (cam.position.constructor)(car.pos.x, 0.8, car.pos.z).project(cam); const inFront = (() => { const dx = car.pos.x - cam.position.x, dz = car.pos.z - cam.position.z, f = cam.getWorldDirection(new (cam.position.constructor)()); return dx * f.x + dz * f.z > 0; })();
        const T3 = window.__THREE; let blocked = null;
        if (T3) { const to = new T3.Vector3(car.pos.x, 0.9, car.pos.z), dir = to.clone().sub(cam.position), dist = dir.length(); dir.normalize();
          const rc = new T3.Raycaster(cam.position.clone(), dir, cam.near, dist - 1.6); rc.camera = cam; let hitsAll = []; try { hitsAll = rc.intersectObjects(ctx.scene.children.filter(o => !o.isSprite), true); } catch (e) { hitsAll = []; } const hits = hitsAll.filter(h => { for (let a = h.object; a; a = a.parent) { if (a === car.obj) return false; if (!a.visible) return false; } return h.object.isMesh && !h.object.isSkinnedMesh && h.object.material && !h.object.material.transparent; });
          blocked = hits.length ? (hits[0].object.name || hits[0].object.parent && hits[0].object.parent.name || "mesh") + "@" + hits[0].distance.toFixed(1) : ""; }
        r.render(ctx.scene, cam); const url = r.domElement.toDataURL("image/png"); const im = new Image();
        im.onload = () => { const c = document.createElement("canvas"); c.width = 160; c.height = 90; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 160, 90);
          const d = x.getImageData(40, 55, 80, 35).data; let gr = 0, n = 0; for (let i = 0; i < d.length; i += 4) { n++; if (d[i + 1] > d[i] + 25 && d[i + 1] > d[i + 2] + 25) gr++; }
          const o = car.obj; let vis = !!o; for (let a = o; a; a = a.parent) if (!a.visible) vis = false; let meshes = 0; if (o) o.traverseVisible(m => { if (m.isMesh) meshes++; });
          res({ blocked, vis, meshes, inScene: !!(o && (() => { let a = o; while (a.parent) a = a.parent; return a === ctx.scene; })()), sx: +v.x.toFixed(2), sy: +v.y.toFixed(2), front: inFront, green: +(gr / n).toFixed(3), camD: +Math.hypot(cam.position.x - car.pos.x, cam.position.z - car.pos.z).toFixed(1) }); };
        im.src = url; }), true)`);
    const look = async (name, opts = {}) => {
      await t.frames(45);
      const L = await t.L(`window.__look()`);
      const on = L.blocked === "" && L.vis && L.inScene && L.meshes > 3 && L.front && Math.abs(L.sx) < 0.9 && Math.abs(L.sy) < 0.95 && L.camD < 16;
      t.check(`${name}: her car is in front of the lens and on screen`, on, JSON.stringify(L));
      if (opts.lap) { const pv = await t.L(`import("./js/world.js").then(m => { const c = __lulu3d.ctx.car; return Math.abs(c.d) <= 8.8 ? 3 : m.pavedAt(c.s, c.d); })`); t.check(`${name}: her wheels are on asphalt`, pv >= 2, String(pv)); }
      if (opts.tube) t.check(`${name}: nothing green on the tube's floor`, L.green < 0.02, JSON.stringify(L));
      if (SHOTS) await t.page.screenshot({ path: path.join(QA, `manhattan-look-${name}-${tag}.png`) });
    };
    const lapAt = (id, u, d, v = 0, back = false) => g(`(() => { const c = ctx.manhattan.debug.copyNear("${id}", ctx.manhattan.mouths.${id}.lap), m = c.m, p = c.F.pt(${u}, ${d}, {});
      const h = p.h + (m.dir > 0 ? 0 : Math.PI) + (${back} ? Math.PI : 0), car = ctx.car; car.place(p.x, p.z, h); car.vx = Math.sin(h) * ${v}; car.vz = Math.cos(h) * ${v}; car.vF = ${v};
      const n = ctx.world.road.nearest(p.x, p.z, c.S + ${u} * m.dir, {}); car.s = n.s; car.d = n.d; ctx.world.prebuild && ctx.world.prebuild(n.s); ctx.cam.snap(); return true; })()`);
    const townAt = async (x, z, h, v = 0) => {
      if (!await g(`ctx.manhattan.in()`)) { await g(`(window.__mhIn = null, ctx.manhattan.debug.go("a", 0).then(r => (window.__mhIn = r)), true)`); await t.until(`window.__mhIn === true`, "in Manhattan", 90000); }
      await g(`(() => { const O = ctx.manhattan.origin, car = ctx.car, x = O.x + ${x}, z = O.z + ${z}, h = ${h}; car.place(x, z, h); car.vx = Math.sin(h) * ${v}; car.vz = Math.cos(h) * ${v}; car.vF = ${v}; const n = ctx.world.road.nearest(x, z, null, {}); car.s = n.s; car.d = n.d; ctx.cam.snap(); return true; })()`);
    };
    await t.L(`import("three").then(m => (window.__THREE = m, true))`);
    // THE ROAD IS ONE SMOOTH RIBBON (the plaza "zigzag", 2026-12-21: the highway's lane-painted texture stretched over a
    // widening ribbon drew a stepped phantom yellow): her centre line + both edges, sampled every 0.5 m from the slip to the
    // portal, may not jump sideways (Δ lateral ≤ 0.3 m a sample, no kink: 2nd difference ≤ 3 cm); and the mouths' asphalt
    // carries no painted lines of its own (its map is not the highway's lane texture).
    const SM = await g(`(() => { const D = ctx.manhattan.debug, out = {};
      for (const id of ["a", "b"]) { const c = D.copyNear(id, ctx.manhattan.mouths[id].lap), F = c.F, dir = c.m.dir;
        const lines = { mid: u => (u < 20 ? D.slipD(u) : 50), lo: u => (u < 20 ? D.slipD(u) - D.slipHalf(u) : D.roadEdges(u, dir)[0]), hi: u => (u < 20 ? D.slipD(u) + D.slipHalf(u) : D.roadEdges(u, dir)[1]) };
        for (const [k, fn] of Object.entries(lines)) { let jump = 0, kink = 0, prev = null, pts = [];
          for (let u = -76; u <= 140; u += 0.5) { const d = fn(u); if (prev != null) jump = Math.max(jump, Math.abs(d - prev)); prev = d; const p = F.pt(u, d, {}); pts.push([p.x, p.z]); }
          for (let i = 1; i < pts.length - 1; i++) kink = Math.max(kink, Math.hypot((pts[i - 1][0] + pts[i + 1][0]) / 2 - pts[i][0], (pts[i - 1][1] + pts[i + 1][1]) / 2 - pts[i][1]));
          out[id + "." + k] = [+jump.toFixed(3), +kink.toFixed(3)]; }
        const road = c.group && c.group.children.find(o => o.isMesh && o.material && o.material.map && o.material.roughness > 0.9);
        out[id + ".plainAsphalt"] = !!road && road.material.map.image.width === 256; }
      return out; })()`);
    t.check("the slip + approach are smooth curves: no sideways jump (≤ 0.3 m / 0.5 m) or kink (≤ 3 cm), plain asphalt under the paint", Object.entries(SM).every(([k, v]) => k.endsWith("plainAsphalt") ? v === true : v[0] <= 0.3 && v[1] <= 0.03), JSON.stringify(SM));
    await time();
    // the slip road, then the plaza (stopped at Marv's booth — he takes the toll and says so)
    await lapAt("a", -40, 9 + 41 * ((x => x * x * (3 - 2 * x))(60 / 120)), 0); await look("slip", { lap: true });
    await lapAt("a", 28, 51.75, 0); await t.frames(30); await look("plaza", { lap: true }); await lapAt("a", 55, 51.75, 0); await t.frames(30); await look("booth", { lap: true });
    const marv = await g(`(() => { const c = [...ctx.manhattan.debug.MOUTH_STATE.copies.values()].find(c => c.m.id === "a"); return c ? c.people.length : -1; })()`);
    t.check("the collectors sit in their booths (people, not boxes)", marv >= 2, String(marv));
    // inside the lap tube, moving
    await lapAt("a", 160, 51.75, 8); await look("tube-lap", { tube: true, lap: true });
    // inside the town tube after the swap (heading north toward the park), then out into Dead Battery Park
    await townAt(-161.75, -1200, 0, 8); await time(); await look("tube-town", { tube: true });
    await townAt(-161.75, -330, 0, 0); await time(); await look("park");
    // Gelt St by day from behind her car, then at dusk
    await townAt(-150, -101.75, Math.PI / 2, 0); await time(); await look("gelt-day");
    await time("dusk"); await look("gelt-dusk"); await time();
    // leave: the Hollandaise mouth from the approach (looking back at the portal), the merge before Lakewood
    await g(`(ctx.town.leave("warp"), true)`);
    await lapAt("b", 92, 48.25, 0); await time(); await look("hollandaise", { lap: true });
    await g(`(window.__slipD = u => 9 + 41 * (x => x * x * (3 - 2 * x))(Math.max(0, Math.min(1, (u + 60) / 80))), true)`);
    await lapAt("b", -40, 9 + 41 * ((x => x * x * (3 - 2 * x))(60 / 120)), 6, true); await look("merge", { lap: true });

  },
};
