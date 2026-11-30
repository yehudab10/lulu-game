// The animated Lulu's "nothing is broken" sweep (ci/animate): rows of skinned Lulus in front of one camera — every
// hairstyle, a sample of outfits (coats, bags, the wrap, shades, pearls, the robe…), the prison jumpsuit + a disguise,
// a held thing + a worn thing, and every pose / gesture — photographed for a person to LOOK at (missing parts, things
// floating off her, knees through skirts). → 3d/docs/qa/lulu-sweep-*.jpg
//   NODE_PATH=/opt/node-tools/node_modules node scripts/looktest/sweep.js
const fs = require("fs");
const path = require("path");
const L = require("./lib.js");
const OUT = path.join(L.ROOT, "3d", "docs", "qa");

const ROWS = {
  styles: [
    ["sheitel", "luluPerson", {}, {}], ["bouncy", "luluPerson_bouncy", {}, {}], ["avigail", "luluPerson_avigail", {}, {}],
    ["camel coat + it-bag", "luluPerson", { outfit: { outer: "mw_camel", acc: "mw_itbag" } }, {}],
    ["robe + pocketbook", "luluPerson_bouncy", { outfit: { outer: "lk_robe", acc: "lk_pocketbook" } }, {}],
    ["puffer + shades", "luluPerson_avigail", { outfit: { outer: "mw_puffer", acc: "mw_shades" } }, {}],
  ],
  outfits: [
    ["trench + wrap", "luluPerson", { outfit: { outer: "jfk_trench", acc: "jfk_wrap" } }, {}],
    ["cardigan + pearls", "luluPerson", { outfit: { outer: "lk_cardigan", acc: "lk_pearls" } }, {}],
    ["headband", "luluPerson", { outfit: { acc: "mw_headband" } }, {}],
    ["coffee (in hand)", "luluPerson", { outfit: { acc: "mw_coffee" } }, {}],
    ["prison jumpsuit", "luluPerson", { colors: { Top: "#FF6F00", Bottom: "#E65100" } }, {}],
    ["disguise: old lady", "luluPerson", { colors: { Hair: "#CFCFCF", Top: "#C2185B", Bottom: "#8D6E63" } }, {}],
  ],
  poses1: [
    ["walk", "luluPerson", { outfit: { outer: "mw_camel", acc: "mw_itbag" } }, { walk: 3.4 }],
    ["run", "luluPerson", { outfit: { outer: "mw_camel", acc: "mw_itbag" } }, { walk: 7.6 }],
    ["sit", "luluPerson", { outfit: { outer: "mw_camel" } }, { sit: true }],
    ["wave", "luluPerson_bouncy", {}, { wave: true }],
    ["cheer", "luluPerson_avigail", {}, { cheer: true }],
    ["jump", "luluPerson", {}, { air: 1 }],
  ],
  poses2: [
    ["dance", "luluPerson", {}, { dance: true }], ["point", "luluPerson", {}, { point: true }], ["facepalm", "luluPerson", {}, { facepalm: true }],
    ["clap", "luluPerson", {}, { clap: true }], ["act: swing", "luluPerson", {}, { act: "swing", at: 0.45 }], ["act: eat", "luluPerson", {}, { act: "eat", at: 0.3 }],
  ],
  held: [
    ["held + worn: stand", "luluPerson", {}, { held: true }], ["held + worn: walk", "luluPerson", {}, { held: true, walk: 3.4 }],
    ["held + worn: run", "luluPerson", {}, { held: true, walk: 7.6 }], ["held + worn: sit", "luluPerson", {}, { held: true, sit: true }],
    ["act: give", "luluPerson", {}, { held: true, act: "give", at: 0.5 }], ["act: toss", "luluPerson", {}, { held: true, act: "toss", at: 0.3 }],
  ],
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const s = await L.open({ viewport: { width: 1280, height: 520 }, scale: 1.5 });
  await L.toMidwood(s, ["Avenue J", 120, 1.75]);
  await L.timeOfDay(s, "noon");
  await L.clean(s);
  await s.L(`import("/3d/js/models.js").then(M => M.ensureModels(["luluRig", "luluRigBouncy", "luluRigAvigail"]))`);
  await L.pinCamera(s, { pos: [0, 1.5, 9.5], look: [0, 1.0, 0], fov: 40, hideCar: true });
  for (const [row, list] of Object.entries(ROWS)) {
    const res = await s.L(`(async () => {
      const P = await import("/3d/js/core/people.js"), THREE = await import("three");
      const c = __lulu3d.ctx, car = c.car, h = car.h, fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h);
      for (const o of window.__sweep || []) o.parent && o.parent.remove(o);
      window.__sweep = [];
      const list = ${JSON.stringify(list)}, info = [];
      list.forEach(([label, key, opts, pose], i) => {
        const p = P.spawnPerson(key, opts);
        const lane = (i - (list.length - 1) / 2) * 1.15;
        p.obj.position.set(car.pos.x + rx * lane, 0.05, car.pos.z + rz * lane);
        p.obj.rotation.y = h;                                  // facing the camera (it sits in front of the car)
        c.scene.add(p.obj); window.__sweep.push(p.obj);
        if (pose.held) {
          const hand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), new THREE.MeshStandardMaterial({ color: "#7B5537" }));
          hand.position.set(0, -0.47, 0.06); p.limbs.Arm_R.add(hand);
          const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 16), new THREE.MeshStandardMaterial({ color: "#111" }));
          hat.position.set(0, 1.86, 0); p.limbs.Body.add(hat);
        }
        if (pose.act) p.act(pose.act);
        const steps = pose.act ? Math.round((pose.at || 0.4) * 30 * (P.GESTURES[pose.act].dur)) : 24;
        for (let k = 0; k < steps; k++) p.update(1 / 30, pose);
        p.obj.updateMatrixWorld(true);
        info.push({ label, look: !!p.look });
      });
      return info;
    })()`);
    await s.frames(3);
    await L.shot(s, path.join(OUT, `lulu-sweep-${row}.jpg`));
    console.log(row, res.map(r => `${r.label}${r.look ? "" : " (STIFF)"}`).join(" · "));
  }
  console.log("errors:", s.errors.slice(0, 3));
  await s.close();
})().catch(e => { console.error(e); process.exit(1); });
