// ✨ POLISH 1 — THE SEATED SKIRT, in pictures (ci/polish1): a townswoman (the model Mrs. Adler wears), a mother (the homes'
// mom) and Lulu, seated on plain stools the test puts under them, from the front and from the side, upright and sideways,
// at the room's play camera — then the two townswomen standing and mid-stride (nothing may change there).
// (→ smoke-shots/3d-polish1skirt-*.png with --shots; POLISH1_TAG=before names a run on the old code.)
const TAG = process.env.POLISH1_TAG || "after";
module.exports = {
  name: "polish1skirt",
  fast: false,
  viewport: { width: 390, height: 844 },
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
    // three in a row across the picture, where she stands: a stool under each
    const ok = await t.L(`import("three").then(THREE => { const r = __interiors.room, cam = r.set.camera, me = r.lulu.obj;
      r.lock = true; for (const q of r.people) q.p.obj.visible = false;
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); right.y = 0; right.normalize();
      const c = me.position.clone(), yaw = Math.atan2(cam.position.x - c.x, cam.position.z - c.z);
      const mat = new THREE.MeshStandardMaterial({ color: 0xC9A27A, roughness: 0.8 });
      const at = k => ({ x: c.x + right.x * k, z: c.z + right.z * k, ry: yaw });
      window.__sk = { yaw, list: [] };
      for (const [id, key, k] of [["p1a", "npcWoman", -0.95], ["p1m", "homesMom", 0.95]]) { const q = r.person(id, key, at(k), { pose: { sit: true }, faceLulu: false, collide: false, name: id }); window.__sk.list.push(q); }
      for (const k of [-0.95, 0, 0.95]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), mat); const a = at(k); s.position.set(a.x, 0.21, a.z); r.set.add(s); }
      me.rotation.y = yaw; r.luluPose = { sit: true }; r.faceTo = null;
      return window.__sk.list.map(q => q.p.constructor.name).join(","); })`);
    console.log("   · the two townswomen are drawn as:", ok);
    const turn = d => g(`(() => { const r = __interiors.room; for (const q of window.__sk.list) q.p.obj.rotation.y = window.__sk.yaw + ${d}; r.lulu.obj.rotation.y = window.__sk.yaw + ${d}; return true; })()`);
    const shots = async name => { for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(24); await t.shot(`${TAG}-${name}-${w}x${h}`); } };
    await turn(0); await shots("seated-front");
    await turn(Math.PI / 2); await shots("seated-side");
    // on their feet, then mid-stride: the same figures as before this change
    await g(`(() => { const r = __interiors.room; r.luluPose = null; for (const q of window.__sk.list) q.pose = {}; return true; })()`);
    await turn(0.5); await shots("standing");
    await g(`(() => { for (const q of window.__sk.list) q.pose = { walk: 2.6 }; return true; })()`);
    await turn(Math.PI / 2); await shots("walking");
    t.check("the pictures were taken", true);
  },
};
