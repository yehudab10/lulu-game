// ✨ POLISH 2 — THE SKIRTS, close up (ci/polish1, "2b"): a townswoman (the model Mrs. Adler wears), Lulu and a mother (the
// homes' mom), side by side, the camera close and at their height: standing front, walking side, seated front, seated side
// and seated on a LOW chair (the Kollege's tiny chairs: the seat 0.3 m up, the figure 0.14 lower — knees above hips), in
// both screen shapes. Plus what must hold: the standing skirt is an A-line (narrower at the waist than at the hem) in the
// model every townswoman is drawn from, and seated on the low chair Lulu's feet stay on the floor.
// (→ smoke-shots/3d-polish2skirt-*.png with --shots; POLISH2_TAG=before names a run on the old code.)
const TAG = process.env.POLISH2_TAG || "after";
module.exports = {
  name: "polish2skirt",
  fast: false,
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=world,foot,day,town,decor,places,parking,onegame,exits,homes,interiors,phone,shops",
  save2d: { totalCoins: 5130 },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    await g(`L3.setState("title")`);
    await t.frames(10);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 90000)) return;
    await g(`(ctx.interiors.shopsPizza.enter({ exit: () => { L3.setState("footRun", { resume: "interior" }); } }), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && __interiors.room.def.id === "shopsPizza"`, "in the pizza shop", 60000)) return;
    await t.frames(90);
    await t.L(`import("./js/models.js").then(m => m.ensureModels(["npcWoman", "homesMom"])).then(() => true)`);
    // the shape the townswomen are drawn from: the skirt's radius at its top ring vs its hem
    const shape = await t.L(`import("./js/models.js").then(M => { const T = M.models.npcWoman; let r = null;
      T.traverse(o => { if (!o.isMesh || r || !o.material || o.material.name !== "Bottom") return; const p = o.geometry.attributes.position; let lo = 1e9, hi = -1e9;
        for (let i = 0; i < p.count; i++) { lo = Math.min(lo, p.getY(i)); hi = Math.max(hi, p.getY(i)); }
        let rl = 0, rh = 0; for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getZ(i)); if (p.getY(i) < lo + 0.01) rl = Math.max(rl, d); else if (p.getY(i) > hi - 0.01) rh = Math.max(rh, d); }
        r = { waist: +rh.toFixed(3), hem: +rl.toFixed(3), top: +hi.toFixed(2), low: +lo.toFixed(2), tris: (o.geometry.index ? o.geometry.index.count : p.count) / 3 }; });
      return r; })`);
    console.log("   · the townswoman's skirt:", JSON.stringify(shape));
    if (TAG !== "before") t.check("the standing skirt is an A-line (fitted at the waist, wider at the hem)", shape && shape.waist < shape.hem * 0.85, JSON.stringify(shape));
    // three in a row, where she stands, facing the lens; the camera close and at their height
    const ok = await t.L(`import("three").then(THREE => { const r = __interiors.room, cam = r.set.camera, me = r.lulu.obj;
      r.lock = true; for (const q of r.people) q.p.obj.visible = false;
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); right.y = 0; right.normalize();
      const c = me.position.clone(), yaw = Math.atan2(cam.position.x - c.x, cam.position.z - c.z);
      const mat = new THREE.MeshStandardMaterial({ color: 0xC9A27A, roughness: 0.8 });
      const at = k => ({ x: c.x + right.x * k, z: c.z + right.z * k, ry: yaw });
      const S = window.__sk = { yaw, c, list: [], stools: [], E: 1.8, low: null };
      for (const [id, key, k] of [["p2a", "npcWoman", -0.8], ["p2m", "homesMom", 0.8]]) S.list.push(r.person(id, key, at(k), { pose: {}, faceLulu: false, collide: false, name: id }));
      for (const k of [-0.8, 0, 0.8]) { const s = new THREE.Group(), a = at(k); s.position.set(a.x, 0, a.z); r.set.add(s); s.visible = false; S.stools.push(s); }
      S.stool = h => { for (const s of S.stools) { s.clear(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, 0.4), mat); m.position.y = h / 2; s.add(m); s.visible = h > 0; } };
      // (the room's play camera is replaced by a fixed one for these pictures)
      const mine = new Set([me, ...S.list.map(q => q.p.obj), ...S.stools]);
      // (upright, the three stand closer — shoulder to shoulder — so they still fill the frame; a wall between the lens
      //  and them is hidden)
      const ray = new THREE.Raycaster(), hidden = []; ray.camera = cam;
      r.updateCamera = function () { const a = innerWidth / Math.max(1, innerHeight), f = cam.fov * Math.PI / 360, E = S.E, sp = a < 1 ? 0.52 : 0.8;
        S.list.forEach((q, i) => { const p = at(i ? sp : -sp); q.p.obj.position.x = p.x; q.p.obj.position.z = p.z; });
        S.stools.forEach((s, i) => { const p = at(i === 0 ? -sp : i === 1 ? 0 : sp); s.position.x = p.x; s.position.z = p.z; });
        me.position.x = c.x; me.position.z = c.z;
        const d = S.solo ? Math.max(0.78 / Math.tan(f), 0.42 / (Math.tan(f) * a)) : Math.max((E / 0.6) / 2 / Math.tan(f), (sp + 0.3) / (Math.tan(f) * a));
        const cy = S.solo ? 0.78 : E * 0.52, ly = S.solo ? 0.66 : E * 0.48;
        cam.position.set(S.c.x + Math.sin(S.yaw) * d, cy, S.c.z + Math.cos(S.yaw) * d); cam.lookAt(S.c.x, ly, S.c.z);
        const key = Math.round(d * 100); if (S.rayKey === key) return; S.rayKey = key;
        for (const o of hidden.splice(0)) o.visible = true;
        const from = new THREE.Vector3(S.c.x, E * 0.5, S.c.z), dir = cam.position.clone().sub(from); const far = dir.length(); dir.normalize();
        for (const y of [0.3, 0.9, 1.5]) { from.y = y; ray.set(from, dir); ray.far = far + 0.3;
          for (const h of ray.intersectObjects(r.set.scene.children, true)) { let m = false; for (let o = h.object; o; o = o.parent) if (mine.has(o)) m = true; if (!m && h.object.visible) { h.object.visible = false; hidden.push(h.object); } } } };
      const post = r.def.luluPost; r.def = Object.assign(Object.create(r.def), { luluPost: (rt, dt) => { if (post) post(rt, dt); if (S.low != null) rt.lulu.obj.position.y = S.low; } });
      // (the shop's chairs + tables near them out of the way: nothing between them and the lens)
      const box = new THREE.Box3(), mid = new THREE.Vector3(), sz = new THREE.Vector3();
      r.set.scene.updateMatrixWorld(true);
      r.set.scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; for (let a = o; a; a = a.parent) if (mine.has(a)) return;
        box.setFromObject(o); box.getCenter(mid); box.getSize(sz);
        if (sz.x < 3 && sz.z < 3 && sz.y < 2 && Math.hypot(mid.x - c.x, mid.z - c.z) < 3.2) o.visible = false; });
      me.rotation.y = yaw; r.faceTo = null;
      return S.list.map(q => q.p.constructor.name).join(",") + " + " + r.lulu.constructor.name; })`);
    console.log("   · drawn as:", ok);
    const pose = (p, low) => g(`(() => { const r = __interiors.room, S = window.__sk; S.low = ${low ? -0.14 : "null"};
      for (const q of S.list) { q.pose = ${p}; q.p.obj.position.y = ${low ? -0.14 : 0}; }
      r.luluPose = Object.keys(${p}).length ? ${p} : null; S.E = ${p}.sit ? 1.45 : 1.8; S.stool(${p}.sit ? (${low} ? 0.3 : 0.44) : 0); return true; })()`);
    const turn = d => g(`(() => { const r = __interiors.room, S = window.__sk; for (const q of S.list) q.p.obj.rotation.y = S.yaw + ${d}; r.lulu.obj.rotation.y = S.yaw + ${d}; return true; })()`);
    const shots = async name => { for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(30); await t.shot(`${TAG}-${name}-${w}x${h}`); } };
    await pose("{}", false); await turn(0.35); await shots("standing-front");
    await pose("{ walk: 2.6 }", false); await turn(Math.PI / 2); await shots("walking-side");
    await pose("{ sit: true }", false); await turn(0); await shots("seated-front");
    await turn(Math.PI / 2); await shots("seated-side");
    await pose("{ sit: true }", true); await turn(0); await shots("lowchair-front");
    await turn(Math.PI / 2); await shots("lowchair-side");
    // Lulu alone, seated, from the front and close: the skirt over two thighs (the others out of the picture)
    await g(`(() => { const S = window.__sk; for (const q of S.list) q.p.obj.visible = false; S.stools[0].visible = S.stools[2].visible = false; S.solo = true; return true; })()`);
    const solo = async name => { for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await g(`(window.__sk.E = 1.0, true)`); await t.frames(30); await t.shot(`${TAG}-${name}-${w}x${h}`); } };
    await turn(0); await solo("lulu-lowchair-front");
    await pose("{ sit: true }", false); await g(`(() => { const S = window.__sk; for (const q of S.list) q.p.obj.visible = false; S.stools[0].visible = S.stools[2].visible = false; return true; })()`);
    await turn(0); await solo("lulu-seated-front");
    await turn(0.6); await solo("lulu-seated-34");
    await pose("{ sit: true }", true);
    // on the low chair her feet stay on the floor (not through it)
    const feet = await t.L(`import("three").then(THREE => { const L = __interiors.room.lulu, v = new THREE.Vector3(); let lo = 1e9;
      L.obj.updateMatrixWorld(true); L.obj.traverse(o => { if (o.isBone && /Foot|Toe/.test(o.name)) { o.getWorldPosition(v); lo = Math.min(lo, v.y); } });
      return lo < 1e8 ? +lo.toFixed(3) : null; })`);
    console.log("   · on the low chair, her lowest foot bone at y =", feet);
    if (TAG !== "before" && feet != null) t.check("on the low chair her feet are on the floor", feet > -0.04, "foot y " + feet);
    t.check("the pictures were taken", true);
  },
};
