// 🔎 The "is this moving car actually DRAWN?" probe (ci/fixes6 — the owner, 2026-12-06: "Some driving npc cars can be
// invisible for some reason. I notice this mainly in the city."). install(t) puts a page-side watcher in: every mesh under a
// traffic car (and the town's instanced LOD / LOW car meshes) records the render frame it was last drawn in (its
// onBeforeRender — the renderer calls it only for what it really draws: in the scene, visible up its chain, in a layer the
// camera sees, not frustum-culled). Every few frames each MOVING car within R m of the camera whose real position is in the
// view is checked: drawn in the last frames (its own meshes, or an instance of the LOD / LOW mesh at its spot)? If not —
// and the town's own line-of-sight rule (plan.js › sightBlocked) doesn't say a house is in the way — it's an offender,
// logged with WHY: which condition failed. report(t) → { checks, cars, bad: [{ kind, why, … }], byWhy }.
const INSTALL = `(async () => {
  const THREE = await import("three");
  const plan = await import("./js/features/town/plan.js").catch(() => null);
  const tcars = await import("./js/features/town/cars.js").catch(() => null);
  const ctx = __lulu3d.ctx;
  if (window.__cv) return true;
  const CV = window.__cv = { checks: 0, cars: 0, bad: [], byWhy: {}, streak: new Map(), seen: new WeakMap(), on: true, R: 80, samples: [] };
  const R = ctx.renderer;
  // (frames = renders of the GAME's scene: bloom / reflection passes are renders too and would age a mesh early)
  CV.mf = 0; CV.watch = new Map();
  const fno = () => CV.mf;
  const rtFrus = new THREE.Frustum(), rtPm = new THREE.Matrix4(), rtS = new THREE.Sphere();
  const prevSB = ctx.scene.onBeforeRender;
  ctx.scene.onBeforeRender = function (r, sc, cam, rt) {
    CV.mf++;
    if (CV.watch.size) {
      // (what the renderer is about to see for the meshes of a car that missed a look: the same tests as its own walk)
      rtPm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); rtFrus.setFromProjectionMatrix(rtPm);
      for (const [n, w] of CV.watch) {
        let hid = ""; for (let p = n; p; p = p.parent) if (!p.visible) { hid = p === ctx.scene ? "ctx.scene" : p === w.root ? "the car's object" : (p.name || p.type); break; }
        let top = n; while (top.parent) top = top.parent;
        if (!n.geometry.boundingSphere) n.geometry.computeBoundingSphere();
        rtS.copy(n.geometry.boundingSphere).applyMatrix4(n.matrixWorld);
        w.rt = { hid, root: top === sc ? "scene" : (top.name || top.type), cam: cam === ctx.camera ? "main" : (cam.name || cam.type), rtgt: !!rt, layer: cam.layers.test(n.layers),
          fr: !n.frustumCulled || rtFrus.intersectsSphere(rtS), at: rtS.center.x.toFixed(1) + "," + rtS.center.z.toFixed(1), r: +rtS.radius.toFixed(1), mf: CV.mf, cp: cam.position.x.toFixed(1) + "," + cam.position.z.toFixed(1) };
      }
    }
    return prevSB.call(this, r, sc, cam, rt);
  };
  const hookMesh = o => {
    if (!o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) return;
    if (o.userData.__cv) return;
    o.userData.__cv = true;
    const prev = o.onBeforeRender;
    o.onBeforeRender = function (a, b, c, d, e, f) { CV.seen.set(this, fno()); return prev.call(this, a, b, c, d, e, f); };
  };
  // (every traffic car's .visible is watched: a change logs the frame + who made it — the report carries the last few)
  function trap(o) {
    if (o.__cvTrap) return; o.__cvTrap = true;
    let val = o.visible;
    Object.defineProperty(o, "visible", { configurable: true, enumerable: true, get() { return val; }, set(x) {
      if (x !== val) { const L = o.userData.__vlog || (o.userData.__vlog = []); const cp0 = ctx.camera.position, op = o.position;
        let sb = ""; if (plan && ctx.town && ctx.town.active) { const a = {}, b = {}; plan.toLocal(cp0.x, cp0.z, a); plan.toLocal(op.x, op.z, b); sb = plan.sightBlocked(a.x, a.z, b.x, b.z) ? " blocked" : " open"; }
        L.push((x ? "show " : "hide ") + CV.mf + " cam " + cp0.x.toFixed(1) + "," + cp0.z.toFixed(1) + " d " + Math.hypot(op.x - cp0.x, op.z - cp0.z).toFixed(1) + sb + " " +String(new Error().stack).split(String.fromCharCode(10)).slice(2, 5).map(z => z.trim().replace(/https?:..[^ ]+?.3d./, "")).join(" < ")); if (L.length > 8) L.shift(); }
      val = x; } });
  }
  trap(ctx.scene);
  const frus = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere(), v = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const inScene = o => { for (let p = o; p; p = p.parent) if (p === ctx.scene) return true; return false; };
  const hiddenBy = o => { for (let p = o; p; p = p.parent) if (!p.visible) return p.name || p.type; return ""; };
  const lodMeshes = () => { const out = []; ctx.scene.traverse(o => { if (o.isInstancedMesh && /^(townLodCars|townLowCars|townAmbient)$/.test(o.name)) out.push(o); }); return out; };
  function instanceAt(im, x, z) {
    for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); v.setFromMatrixPosition(m4); if (Math.hypot(v.x - x, v.z - z) < 1.5) return i; }
    return -1;
  }
  function diagnose(c, cam) {
    const why = [];
    const o = c.obj;
    if (!o) return ["no object"];
    if (!inScene(o)) why.push("not in the scene");
    const hb = hiddenBy(o); if (hb) why.push("visible=false at " + hb);
    if (Math.hypot(o.position.x - c.x, o.position.z - c.z) > 3) why.push("object " + Math.hypot(o.position.x - c.x, o.position.z - c.z).toFixed(1) + " m from the car's real spot");
    let meshes = 0, drawable = 0;
    o.updateWorldMatrix(true, true);
    o.traverse(n => {
      if (!(n.isMesh)) return;
      meshes++;
      if (hiddenBy(n) && !hb) { if (why.length < 6) why.push("mesh " + n.name + " hidden"); return; }
      const ms = [].concat(n.material);
      if (ms.every(m => !m || m.visible === false || (m.transparent && m.opacity <= 0.01))) { if (why.length < 6) why.push("mesh " + n.name + " material invisible"); return; }
      if (!cam.layers.test(n.layers)) { if (why.length < 6) why.push("mesh " + n.name + " layer " + n.layers.mask); return; }
      if (!n.geometry || !n.geometry.attributes.position || n.geometry.attributes.position.count === 0) { if (why.length < 6) why.push("mesh " + n.name + " empty geometry"); return; }
      if (n.frustumCulled) {
        if (!n.geometry.boundingSphere) n.geometry.computeBoundingSphere();
        sph.copy(n.geometry.boundingSphere).applyMatrix4(n.matrixWorld);
        if (!frus.intersectsSphere(sph)) { if (why.length < 6) why.push("mesh " + n.name + " frustum-culled (bounds at " + sph.center.x.toFixed(0) + "," + sph.center.z.toFixed(0) + " r" + sph.radius.toFixed(1) + ")"); return; }
      }
      drawable++;
      if (why.length < 8) why.push("drawable " + n.name + " seen " + (CV.seen.has(n) ? (fno() - CV.seen.get(n)) + " frames ago" : "never") + " mat " + ([].concat(n.material)[0] || {}).name);
    });
    if (!meshes) why.push("no meshes");
    if (meshes && !drawable && !why.length) why.push("no drawable mesh");
    if (!why.length) why.push("drawable but not rendered (" + meshes + " meshes)");
    return why;
  }
  function check() {
    const cam = ctx.camera, T = ctx.traffic;
    if (!cam || !T || !CV.on) return;
    cam.updateMatrixWorld();
    pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    frus.setFromProjectionMatrix(pm);
    const now = fno(), cp = cam.position;
    // (a CUT — the test's own hop puts her by another car, a teleport: the lens jumps metres in one step. What's drawn is
    //  re-judged within a few game steps of it (town/cars.js › lodDrivers: every 3rd); what's missing in those steps is
    //  the jump, not the bug — and between two harness commands the game can sit on one step for many browser frames)
    if (CV.lastCam && Math.hypot(cp.x - CV.lastCam.x, cp.z - CV.lastCam.z) > 8) { CV.streak.clear(); CV.jumpF = ctx.frames; }
    CV.lastCam = { x: cp.x, z: cp.z };
    if (ctx.frames - (CV.jumpF || -99) < 12) return;
    for (const im of lodMeshes()) hookMesh(im);
    const lods = lodMeshes();
    const town = ctx.town && ctx.town.active;
    const cl = {}, ol = {};
    if (town && plan) plan.toLocal(cp.x, cp.z, cl);
    for (const c of T.cars) {
      if (!c.obj) continue;
      c.obj.traverse(hookMesh);
      trap(c.obj);
      const sp = Math.abs(c.speed || 0);
      const d = Math.hypot(c.x - cp.x, c.z - cp.z);
      if (sp < 0.5 || d > CV.R || d < 2) continue;
      sph.center.set(c.x, 1.0, c.z); sph.radius = 1.2;
      if (!frus.intersectsSphere(sph)) continue;
      // the town's own rule hides a car with a building between (a real occlusion, not the bug)
      if (town && plan && d > 45) { plan.toLocal(c.x, c.z, ol); if (plan.sightBlocked(cl.x, cl.z, ol.x, ol.z)) continue; }
      CV.checks++;
      // (the through-traffic corridor cars — data.flowCar, town/cars.js since ci/fixes7c — go into the same instanced builds
      //  past LOD_D / on LOW / past the nearest few full builds, by their own flags: judged the same way as the town's cars)
      const td = c.data && (c.data.town || (c.data.flowCar ? { lod: !!c.data.flowLod, low: !!c.data.flowLow } : null));
      let drawn = false, via = "own";
      if (td && (td.lod || td.low)) {
        via = td.lod ? "lod" : "low";
        drawn = lods.some(im => (now - (CV.seen.get(im) || -9)) <= 3 && instanceAt(im, c.x, c.z) >= 0);
      } else {
        c.obj.traverse(n => { if (!drawn && (n.isMesh) && (now - (CV.seen.get(n) || -9)) <= 3) drawn = true; });
      }
      const key = c.id != null ? c.id : c;
      if (drawn) { CV.streak.delete(key); if (CV.watch.size) c.obj.traverse(m => CV.watch.delete(m)); continue; }
      // (missing for ≥ 9 game steps — three of the town's re-judgements — and ≥ 2 drawn frames: not a car a step late)
      let sk = CV.streak.get(key);
      if (!sk) CV.streak.set(key, sk = { f0: ctx.frames, mf0: now, n: 0 });
      const n = ++sk.n;
      if (n === 1 && via === "own") { if (CV.watch.size > 200) CV.watch.clear(); c.obj.traverse(m => { if (m.isMesh) CV.watch.set(m, { key, root: c.obj }); }); }
      if (sk.done || ctx.frames - sk.f0 < 9 || now - sk.mf0 < 2) continue;
      sk.done = true;
      let why = via !== "own" ? [via + " instance missing (" + lods.map(im => im.name + ":" + im.count + "/" + im.instanceMatrix.count).join(" ") + ")"] : diagnose(c, cam);
      const rec = { kind: c.kind, via, d: +d.toFixed(1), speed: +sp.toFixed(1), why, tier: ctx.gfx && ctx.gfx.tier, town: town ? ctx.town.id : "", state: __lulu3d.state, foot: !!(ctx.foot && ctx.foot.active), data: Object.keys(c.data || {}).join(","),
        rt: via === "own" ? (() => { const o = []; c.obj.traverse(m => { const w = m.isMesh && CV.watch.get(m); if (w && o.length < 4) o.push(m.name + " " + JSON.stringify(w.rt || "no render since")); }); return o; })() : [],
        pos: [c.x.toFixed(1), c.z.toFixed(1), c.obj.position.x.toFixed(1), c.obj.position.z.toFixed(1)].join(" "), objParent: c.obj.parent ? (c.obj.parent.name || c.obj.parent.type) : "none", vlog: (c.obj.userData.__vlog || []).slice(-6), sceneLog: (ctx.scene.userData.__vlog || []).slice(-3),
        inTown: !!(tcars && tcars.C.cars.includes(c)), hit: !!c.hit, objVisible: !!(c.obj && c.obj.visible), lod: !!(td && td.lod), low: !!(td && td.low) };
      CV.bad.push(rec);
      for (const w of why) { const k = w.replace(/[-\\d.,]+/g, "#"); CV.byWhy[k] = (CV.byWhy[k] || 0) + 1; }
    }
  }
  let k = 0;
  const loop = () => { if (++k % 6 === 0) { try { check(); } catch (e) { CV.err = String(e && e.stack || e).slice(0, 300); } } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  return true;
})()`;
module.exports = {
  install: t => t.L(INSTALL),
  reset: t => t.L(`(window.__cv && (window.__cv.bad = [], window.__cv.byWhy = {}, window.__cv.checks = 0, window.__cv.streak.clear()), true)`),
  report: t => t.L(`(() => { const C = window.__cv; return C ? { checks: C.checks, bad: C.bad.slice(0, 20), nBad: C.bad.length, byWhy: C.byWhy, err: C.err || "" } : null; })()`),
};
