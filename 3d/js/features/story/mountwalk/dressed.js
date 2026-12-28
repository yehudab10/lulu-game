// features/story/mountwalk/dressed.js — HAR HABAYIS IN ITS STONE AND LIGHT for the stage: the same ground, walls and spots as in gray (mount.json), and over them look/mount.js with its people (look/throng.js, look/mountlife.js).
//   pieces: { mount: dressed(false), night: dressed(true) } · draw: drawMount (the chapter's own `draw`: it finds the piece that is up; without one it draws as always)
import * as THREE from "three";
import { standing } from "./ground.js";
import { again } from "../net.js";
const AT = new URL("../../../../assets/story/", import.meta.url).href, D = new THREE.Vector3();
const picture = (n, low) => new Promise((ok, no) => new THREE.TextureLoader().load(AT + "mountwalk/" + n, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = low ? 2 : 6; ok(t); }, undefined, no));
async function dress(night, low, T, gone) {
    const [L, C_, H, F, a, b] = await Promise.all([again(() => import("../look/mount.js")), again(() => import("../look/crowd.js")), again(() => import("../look/throng.js")), again(() => import("../look/mountlife.js")), picture("marble_c.webp", low), picture("marble_n.webp", low)]);
    const [m, C] = await Promise.all([L.loadMount(`${AT}mountwalk/mount_${night ? "night" : "day"}.bin`, { low, marble: [a, b] }), C_.loadCrowd(AT + "people/crowd_mount.crowd", { max: low ? night ? 900 : 460 : night ? 1340 : 680, defines: { FOLDS: 1 } })]), t = H.makeThrong(C, T, { night, low, ground: standing(T.zones), more: night ? [] : F.dayPeople(T) }); if (night) F.nightPeople(t, T, m); m.moment(); m.crowd(C);
    const all = { m, C, t, clock: 0, was: 0, dispose() { C.dispose(); m.dispose(); a.dispose(); b.dispose(); } }; if (gone()) all.dispose(); return all;
}
export const dressed = night => ({ files: ["mount.json"], *build({ piece: P, models, low }) {
    const T = models.mount.json, ground = standing(T.zones), spots = {}; let all = null, err = null, dead = false; dress(night, low, T, () => dead).then(q => { all = q; }, e => { err = e; }); P.dispose = () => { dead = true; if (all) all.dispose(); };
    while (!all && !err) yield; if (err) throw err; P.root.add(all.m.obj, all.C.obj); P.root.userData.mount = all; for (const s of T.spots) spots[s.id] = [s.x, s.z, s.facing, .05, s.y]; return { solids: T.solids, spots, height: ground, dispose: P.dispose };
} });
export function drawMount(r, scene, cam) {
    if (cam.far < 1000) { cam.near = .12; cam.far = 1400; cam.updateProjectionMatrix(); } const root = scene.children.find(o => o.visible && o.userData.mount), q = root && root.userData.mount; if (!q) return r.render(scene, cam);
    const now = performance.now(), dt = Math.min(.1, (now - q.was) / 1000); q.was = now; q.clock += dt; q.m.update(q.clock); cam.updateMatrixWorld(); cam.getWorldDirection(D); D.y = 0; D.normalize(); if (q.t.follow(cam.position, D)) q.m.sun && q.m.sun.again(); q.t.update(q.clock, Math.max(.001, dt)); q.m.render(r, scene, cam);
}
