// A CROWD LINEUP (ci/animate): townspeople posed by the crowd's OWN code (features/homes/crowd.js › poseCrowdPerson)
// on today's instanced Rig or the skinned one (homes/skinrig.js), in front of Lulu, the real crowd stopped — the same
// people, the same poses, either way: the owner's before / after clip (crowdclip.js) and luluperf's town-crowd case.
//   page code: LINEUP({ skin, n }) → window.__lineup = { rigs, people, skin }   (a "tick" hook walks them)
// n = 0: the clip's cast (4 walkers at different speeds, a runner, a stroller push, a wave, a reader, a cheer, a sit)
// n > 0: n walkers in rows (perf)
const LINEUP = ({ skin, n = 0, base = "", spread = 1 }) => `(async () => {
  const CR = await import("${base}/3d/js/features/homes/crowd.js"), R = await import("${base}/3d/js/features/homes/rig.js"), SK = await import("${base}/3d/js/features/homes/skinrig.js");
  const M = await import("${base}/3d/js/models.js"), C = await import("${base}/3d/js/core/ctx.js"), THREE = await import("three");
  const c = __lulu3d.ctx, F = c.foot.debug.F;
  if (c.homes && c.homes.debug && c.homes.debug.stopCrowd) c.homes.debug.stopCrowd();
  const keys = { man: "npcMan", woman: "npcWoman", kid: "npcKid", bochur: "town_bochur" };
  await M.ensureModels(Object.values(keys));
  if (window.__lineup) { for (const r of Object.values(__lineup.rigs)) r.dispose(); __lineup.off = true; }
  const grp = new THREE.Group(); c.scene.add(grp);
  const rigs = {};
  for (const [k, key] of Object.entries(keys)) { rigs[k] = ${skin} ? new SK.SkinRig(M.models[key], 40, { name: "lineup-" + k }) : new R.Rig(M.models[key], CR.CROWD_PERSON, 40, { name: "lineup-" + k }); grp.add(rigs[k].group); }
  const col = (t, b, h) => ({ top: new THREE.Color(t), bot: new THREE.Color(b), hair: new THREE.Color(h) });
  const me = F.lulu.obj, h = me.rotation.y, fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h), ox = me.position.x, oz = me.position.z;
  const people = [];
  const add = (look, x, d, o, walk, colors, dir = 1) => people.push({ look, x0: x * ${spread}, d, o, walk, dir, colors, phase: people.length * 1.7, t: people.length, hopT: 0 });
  if (${n} > 0) {
    const looks = ["man", "woman", "kid", "bochur"];
    for (let i = 0; i < ${n}; i++) add(looks[i % 4], -10 + (i * 3.7) % 20, 4 + Math.floor(i / 6) * 2.2, {}, i % 5 === 0 ? 3.8 : 1.3, col(["#3949AB", "#8E24AA", "#43A047", "#212121"][i % 4], "#263238", "#4E342E"), i % 2 ? 1 : -1);
  } else {
    add("woman", -7, 5.5, {}, 1.3, col("#8E24AA", "#1A237E", "#3E2723"), 1);
    add("man", 6, 7.5, {}, 1.5, col("#1565C0", "#263238", "#212121"), -1);
    add("kid", -4, 9.5, {}, 3.8, col("#E53935", "#1E88E5", "#5D4037"), 1);
    add("bochur", 2, 11, {}, 1.2, col("#FFFFFF", "#111111", "#111111"), -1);
    add("woman", -2, 4.2, { push: true }, 1.0, col("#00897B", "#37474F", "#6D4C41"), 1);
    add("man", 3.2, 4.6, { wave: true }, 0, col("#F9A825", "#3E2723", "#212121"));
    add("bochur", -3.6, 6.8, { read: true }, 0, col("#FFFFFF", "#111111", "#111111"));
    add("kid", 1.4, 8.6, { cheer: true }, 0, col("#FB8C00", "#5E35B1", "#3E2723"));
    add("man", 5.0, 3.6, { sit: true, talk: true }, 0, col("#6D4C41", "#212121", "#9E9E9E"));
  }
  const L = window.__lineup = { rigs, people, skin: ${skin}, grp, off: false, frame: { fx, fz, rx, rz } };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
  C.hook("tick", dt => {
    if (L.off) return;
    for (const r of Object.values(rigs)) r.begin();
    for (const p of people) {
      if (L.only != null && people[L.only] !== p) continue;     // (a still of one person: the others step out)
      p.t += dt;
      if (p.walk > 0.05) { p.phase += dt * (2.2 + p.walk * 2.4); p.x0 += dt * p.walk * p.dir; const W = 11 * ${spread}; if (p.x0 > W) p.x0 = -W; if (p.x0 < -W) p.x0 = W; }
      const x = ox + rx * p.x0 + fx * p.d, z = oz + rz * p.x0 + fz * p.d; p.wx = x; p.wz = z;
      const face = p.walk > 0.05 ? h + (p.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : h + Math.PI;
      _m.compose(_v.set(x, 0.05, z), _q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), face), _s.setScalar(p.look === "kid" ? 1 : 1));
      CR.poseCrowdPerson(rigs[p.look], p, _m, Object.assign({ walk: p.walk }, p.o));
    }
    for (const r of Object.values(rigs)) r.end();
  });
  return { people: people.length, skin: ${skin}, skinned: Object.values(rigs).every(r => !!r.skinned) };
})()`;
module.exports = { LINEUP };
