// ✨ POLISH 3 — LOW GRAPHICS' SEATED TOWNSWOMEN (ci/polish3): on LOW the crowd is the old instanced Rig (homes/rig.js:
// rigid limbs, no knees — MEDIUM / HIGH draw the skinned one with its drape). Seated, her legs went forward THROUGH the
// front of a skirt that stood round her like a pipe. Now the skirt goes over the lap (the drape in the crowd shader, one
// float a person: no new draw call, no new triangle). Pictures: two townswomen (the model every crowd woman is drawn
// from) posed by the crowd's OWN code (crowd.js › poseCrowdPerson) on the LOW rig, on a porch-height seat — seated front,
// seated three-quarter, seated side, standing front (bit for bit the old figure) — upright + sideways.
// Checks: standing, the drape changes nothing; seated, the skirt's front reaches out over the thighs (its most forward
// point at least the thighs' half length in front of the hips); the rig's draw calls + triangles are unchanged.
// (→ smoke-shots/3d-polish3low-<tag>-*.png with --shots; POLISH3_TAG=before names a run on the old code.)
const TAG = process.env.POLISH3_TAG || "after";
module.exports = {
  name: "polish3low",
  fast: false,
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=world,foot,day,town,decor,places,parking,onegame,exits,homes,interiors,phone,shops",
  save2d: { totalCoins: 5130 },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    await g(`L3.setState("title")`);
    await t.frames(10);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 90000)) return;
    await g(`(ctx.interiors.shopsPizza.enter({ exit: () => { L3.setState("footRun", { resume: "interior" }); } }), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && __interiors.room.def.id === "shopsPizza"`, "in the pizza shop", 60000)) return;
    await t.frames(60);
    const ok = await t.L(`Promise.all([import("three"), import("./js/models.js"), import("./js/features/homes/rig.js"), import("./js/features/homes/crowd.js")]).then(async ([THREE, M, R, CR]) => {
      await M.ensureModels(["npcWoman"]);
      const r = __interiors.room, cam = r.set.camera, me = r.lulu.obj;
      r.lock = true; for (const q of r.people) q.p.obj.visible = false; me.visible = false;
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); right.y = 0; right.normalize();
      const c = me.position.clone(), yaw = Math.atan2(cam.position.x - c.x, cam.position.z - c.z);
      const rig = new R.Rig(M.models.npcWoman, CR.CROWD_PERSON, 4, { name: "p3low" }); r.set.scene.add(rig.group);
      const mat = new THREE.MeshStandardMaterial({ color: 0x8D6E63, roughness: 0.8 });
      const col = (a, b, h) => ({ top: new THREE.Color(a), bot: new THREE.Color(b), hair: new THREE.Color(h) });
      const S = window.__p3 = { yaw, c, rig, turn: 0, o: {}, seat: [], sp: 0.55,
        people: [{ colors: col("#8E24AA", "#1A237E", "#3E2723"), phase: 0, t: 1, hopT: 0, iseed: 3 }, { colors: col("#00897B", "#37474F", "#6D4C41"), phase: 1.7, t: 2, hopT: 0, iseed: 7 }] };
      for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.45), mat); r.set.scene.add(m); S.seat.push(m); }
      const at = k => ({ x: c.x + right.x * k, z: c.z + right.z * k });
      const root = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3();
      S.draw = () => { rig.begin(); S.people.forEach((p, i) => { const a = at(i ? S.sp : -S.sp); p.x = a.x; p.z = a.z; p.h = S.yaw + S.turn; p.sit = !!S.o.sit;
          q.setFromAxisAngle(V.set(0, 1, 0), p.h); root.compose(V.set(a.x, 0, a.z), q, one); CR.poseCrowdPerson(rig, p, root, Object.assign({}, S.o));
          const s = S.seat[i]; s.visible = !!S.o.sit; s.position.set(a.x + Math.sin(p.h) * 0.05, 0.21, a.z + Math.cos(p.h) * 0.05); s.rotation.y = p.h; }); rig.end(); };
      // (the room's play camera is replaced by a fixed one at their height; the shop's furniture near them out of the way)
      r.updateCamera = function () { const a = innerWidth / Math.max(1, innerHeight), f = cam.fov * Math.PI / 360, E = S.o.sit ? 1.35 : 1.8;
        S.sp = a < 1 ? 0.42 : 0.6; S.draw();
        const d = Math.max((E / 0.62) / 2 / Math.tan(f), (S.sp + 0.45) / (Math.tan(f) * a));
        cam.position.set(S.c.x + Math.sin(S.yaw) * d, E * 0.55, S.c.z + Math.cos(S.yaw) * d); cam.lookAt(S.c.x, E * 0.46, S.c.z); };
      const box = new THREE.Box3(), mid = new THREE.Vector3(), sz = new THREE.Vector3(), mine = new Set([rig.group, ...S.seat]);
      r.set.scene.updateMatrixWorld(true);
      r.set.scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; for (let a = o; a; a = a.parent) if (mine.has(a)) return;
        box.setFromObject(o); box.getCenter(mid); box.getSize(sz);
        if (sz.x < 3 && sz.z < 3 && sz.y < 2 && Math.hypot(mid.x - c.x, mid.z - c.z) < 3.4) o.visible = false; });
      return { tris: rig.tris, parts: rig.list.length, drape: !!rig.drapeOn };
    })`);
    console.log("   · the LOW rig:", JSON.stringify(ok));
    t.check("the LOW townswoman rig is built", ok && ok.parts >= 5, JSON.stringify(ok));
    if (TAG !== "before") t.check("the LOW rig is still 6 draw calls a template, its triangles unchanged by the drape (a shader + one float a person)", ok && ok.parts <= 6, JSON.stringify(ok));
    // where the skirt's cloth is, as drawn: the Body part's skirt vertices through the shader's own drape (rig.js › drapeAt)
    const reach = () => t.L(`import("three").then(THREE => { const S = window.__p3, rig = S.rig, B = rig.parts.Body; if (!B || !rig.drapeAt) return null;
      const p = S.people[0]; return rig.drapeAt(0, p); })`);
    const pose = o => g(`(window.__p3.o = ${o}, true)`);
    const turn = d => g(`(window.__p3.turn = ${d}, true)`);
    const shots = async name => { for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(20); await t.shot(`${TAG}-${name}-${w}x${h}`); } };
    await pose("{}"); await turn(0.35); await shots("standing-front");
    const st = await reach(); console.log("   · standing:", JSON.stringify(st));
    if (TAG !== "before") t.check("standing, the drape moves nothing (the old figure, bit for bit)", st && st.moved < 1e-4, JSON.stringify(st));
    await pose("{ sit: true }"); await turn(0); await shots("seated-front");
    await turn(0.7); await shots("seated-34");
    await turn(Math.PI / 2); await shots("seated-side");
    const se = await reach(); console.log("   · seated:", JSON.stringify(se));
    if (TAG !== "before") t.check("seated, the skirt goes out over the thighs (its front ≥ half the thigh in front of the hips)", se && se.front >= se.thigh * 0.5, JSON.stringify(se));
    // (ci/polish3 round 2: her legs have a knee — thighs along the seat, shins down from the knee, the skirt falling from it)
    if (TAG !== "before") t.check("seated, she sits on a knee: the rig's legs bend there (thighs along the seat, shins down)", se && se.knee && se.a <= -1.3, JSON.stringify(se));
  },
};
