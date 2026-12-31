// features/athome/outfolk.js — THE REAL PEOPLE, SEEN FROM THE EIGHTH FLOOR (chapter 5; answers.js puts them outside the window). Bubbe with the cart, the small man with his clock, Ima with the pot: the same figures as everywhere, in their own poses and with their own walk, but read off once, step by step, and out there each of them is ONE mesh with its light painted on. It goes softly from one step to the next; no bones, no springs, one draw.
//     await readyOutside()          (their models; whoever builds the window without that gets them as soon as they're there)
//     const p = bubbeOut(bake) | manOut(bake) | imaOut(bake)
//         p.mesh · p.walks(d): as after d meters of its parent's way · p.is(a, b, k): between two pictures it has, by name · p.stays(matrix | null): what it had in its hands stands there now (a place in the mesh's parent) · p.dispose()
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import { everybody } from "../fivemin/acting.js";
import { trolley, grips } from "../fivemin/homethings.js";
import { clockman, readyClockman } from "../fivemin/clockman.js";
import { Bag } from "../fivemin/guests.js";
const V3 = THREE.Vector3, STEPS = 8;
/** what the figures' material makes out of a point's color (acting.js › material: hair and cloth that take a color are drawn in a gray of 0.62); without its patterns, nobody sees those from up here */
function dyes(style) { const S = { hair: "", skin: "#ffffff", a: "#ffffff", b: "#ffffff", c: "#ffffff", d: "#ffffff", ...style }, C = (q, k = 1.61) => new THREE.Color(...[].concat(q)).multiplyScalar(k), a = C(S.a), b = C(S.b), hair = S.hair ? C(S.hair) : C("#ffffff", 1), two = (p, q, k) => p.clone().lerp(q, k), K = { 1: hair, 11: hair, 10: C(S.skin, 1), 12: a, 13: a, 18: a, 16: C(S.d), 14: two(b, C(S.c), 0.11), 15: two(b, a, 0.5) }; return (kd, c) => K[kd] ? c.multiply(K[kd]) : c; }
export const readyOutside = () => Promise.all([PP.ready("bubbe", "ima", "homeThings"), readyClockman()]);
/** f: the figure; things: an Object3D of what it has with it, in its own meters · yaw: which way it looks most of the time (the light's painted on for that) · size · walk: { pose, speed } · looks: { name: { pose, sit, …wear } } */
function reads(f, bake, { name, things, yaw, size, walk, looks, mood = "calm" }) {
    const v = new V3(), n = new V3(), turn = new THREE.Matrix4().makeRotationY(yaw), parts = []; f.look(null); f.feel(mood); things && things.updateMatrixWorld(true);
    // which points one sees at all (what she isn't wearing isn't there)
    for (const m of [f.bodyMesh, f.faceMesh]) { const at = new Map(), ix = m.geometry.index; for (let i = 0; i < ix.count; i++) { const q = ix.getX(i); if (!at.has(q)) at.set(q, at.size); } parts.push({ m, ids: [...at.keys()], ix: Array.from(ix.array, q => at.get(q)) }); }
    const held = []; if (things) things.traverse(m => { if (m.isMesh) held.push(m); }); const N = parts.reduce((s, p) => s + p.ids.length, 0), all = N + held.reduce((s, m) => s + m.geometry.attributes.position.count, 0), col = new Float32Array(all * 3), nor = new Float32Array(all * 3), pos = new Float32Array(all * 3), index = []; let o = 0;
    const see = to => { f.obj.updateMatrixWorld(true); let i = 0; for (const { m, ids } of parts) { m.skeleton.update(); for (const q of ids) { m.getVertexPosition(q, v).applyMatrix4(m.matrixWorld).toArray(to, i); i += 3; } } return to; };
    // the pictures: standing in some way or other, and one round of its walk
    const pics = {}, go = (s, how) => { for (let i = 0; i < s * 60; i++) f.update(1 / 60, how); }; for (const [k, { pose, sit }] of Object.entries(looks)) { f.pose(pose, 0); go(1.2, { sit: !!sit }); pics[k] = see(new Float32Array(N * 3)); }
    f.pose(walk.pose, 0); go(1.5, { walk: walk.speed }); const round = new Array(STEPS); let had = 0, last = Math.floor(f.ph * STEPS), time = 0, t0 = 0; while (had <= STEPS && time < 12) { f.update(1 / 120, { walk: walk.speed }); time += 1 / 120; const i = Math.floor(f.ph * STEPS); if (i !== last) { last = i; if (!had) t0 = time; if (had < STEPS) round[i] = see(new Float32Array(N * 3)); had++; } } const way = walk.speed * (time - t0) * size;
    // colors and light, once
    const first = Object.values(pics)[0], dye = dyes(f.def.style), tint = new THREE.Color(); pos.set(first); for (const { m, ids, ix } of parts) { const c = m.geometry.attributes.color, a = m.geometry.attributes.normal, b = m.geometry.attributes.position, w = new V3(); ids.forEach((q, i) => { const j = (o + i) * 3; dye(Math.floor(m.geometry.attributes.stuff.getY(q) + 0.5), tint.setRGB(c.getX(q), c.getY(q), c.getZ(q))).toArray(col, j); v.fromBufferAttribute(b, q); w.fromBufferAttribute(a, q).multiplyScalar(0.01).add(v); m.applyBoneTransform(q, v); m.applyBoneTransform(q, w); n.copy(w).sub(v).normalize().transformDirection(turn).toArray(nor, j); }); for (const q of ix) index.push(q + o); o += ids.length; }
    const has = new Float32Array((all - N) * 3); for (const m of held) { const g = m.geometry, c = g.attributes.color, p = g.attributes.position, a = g.attributes.normal; for (let i = 0; i < p.count; i++) { const j = (o + i) * 3; v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).toArray(has, j - N * 3); n.fromBufferAttribute(a, i).transformDirection(m.matrixWorld).transformDirection(turn).toArray(nor, j); col[j] = c.getX(i); col[j + 1] = c.getY(i); col[j + 2] = c.getZ(i); } const ix = g.index; for (let i = 0; i < (ix ? ix.count : p.count); i++) index.push((ix ? ix.getX(i) : i) + o); o += p.count; } pos.set(has, N * 3);
    everybody().delete(f); f.obj.traverse(q => { if (q.isSkinnedMesh) q.skeleton.dispose(); }); f.own.dispose(); f.dispose && f.dispose();
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(index); bake(g); g.deleteAttribute("normal"); const mesh = new THREE.Mesh(g); mesh.name = name; mesh.frustumCulled = false; mesh.scale.setScalar(size); mesh.rotation.y = yaw;
    const A = g.attributes.position, inv = new THREE.Matrix4(); let stay = null, was = "", now = ""; const mix = (a, b, k) => { for (let i = 0; i < N * 3; i++) pos[i] = a[i] + (b[i] - a[i]) * k; A.needsUpdate = true; };
    const p = { mesh, way, pics, walks(d) { const q = ((d / way) % 1 + 1) % 1 * STEPS, i = Math.floor(q) % STEPS; was = ""; mix(round[i], round[(i + 1) % STEPS], q - Math.floor(q)); return p; }, is(a, b = a, k = 0) { const s = a + b + k.toFixed(3); if (s !== was) { was = s; mix(pics[a], pics[b], k); } return p; },
        /** out of its hands: every time the mesh has moved, the thing's put back to where it stands */
        stays(M) { if (!M && !stay) return p; mesh.updateMatrix(); const s = M ? M.elements.join() + mesh.matrix.elements.join() : ""; if (s === now) return p; now = s; stay = M; if (!M) pos.set(has, N * 3); else { inv.copy(mesh.matrix).invert().multiply(M); for (let i = 0; i < has.length; i += 3) v.fromArray(has, i).applyMatrix4(inv).toArray(pos, N * 3 + i); } A.needsUpdate = true; return p; },
        dispose() { mesh.removeFromParent(); g.dispose(); } }; return p;
}
const more = (f, poses) => { f.def = { ...f.def, poses: { ...f.def.poses, ...poses } }; return f; }, both = f => ({ L: f("L", 1), R: f("R", -1) });
/** "That's my Bubbe. Why's she WALKING?" In her coat, both hands on the cart */
export function bubbeOut(bake) {
    const b = PP.bubbe().outside(true), S = b.def.poses.stand, hs = b.info.hs, bar = { y: 0.905, z: 0.300 }, cart = { ...S, spine: [0.05, 0, 0], chest: [0.10, 0, 0], ...both((s, g) => grips(s, [g * 0.082, bar.y, bar.z], [-g, 0.04, 0], [0, -0.96, 0.10], hs, { e: [g, -0.3, -0.9] })) }, t = trolley(); t.position.z = bar.z + 0.172; const things = new THREE.Group(); things.add(t);
    more(b, { cart, cartup: { ...cart, chest: [-0.02, 0, 0], neck: [-0.12, 0, 0], head: [-0.42, 0, 0] }, cartdown: { ...cart, chest: [0.16, 0, 0], neck: [0.10, 0, 0], head: [0.28, 0, 0] } });
    return reads(b, bake, { name: "Bubbe", things, yaw: -Math.PI / 2, size: 1.55, walk: { pose: "cart", speed: 0.52 }, looks: { cart: { pose: "cart" }, up: { pose: "cartup" }, down: { pose: "cartdown" }, stand: { pose: "stand" }, sit: { pose: "sit", sit: true } } });
}
/** the small man: he runs, and holds it in both arms */
export function manOut(bake) {
    const m = clockman().holds("clock"), k = m.obj.getObjectByName("clock"); m.update(0, {}); m.obj.updateMatrixWorld(true); const things = k.clone(); things.matrixWorld.copy(k.matrixWorld); things.matrixWorld.decompose(things.position, things.quaternion, things.scale); k.visible = false;
    return reads(m, bake, { name: "Clockman", things, yaw: 0, size: 1.45, mood: "glad", walk: { pose: "clock", speed: 1.5 }, looks: { hug: { pose: "clock" } } });
}
/** Ima: ringing, the pot on her other arm; and going away with nothing in her hands, at her own pace */
export function imaOut(bake) {
    const m = PP.ima().wear({ towel: false }), S = m.def.poses.stand, b = new Bag(); b.cyl(0.135, 0.120, 0.150, "#4f8f96", 0, 0.075, 0, 0, 0, 0, 18).cyl(0.142, 0.142, 0.014, "#e9ecea", 0, 0.152, 0, 0, 0, 0, 18).ball(0.140, 0.045, 0.140, "#e6cf8c", 0, 0.158, 0, 12).ball(0.030, 0.026, 0.030, "#e6cf8c", 0, 0.212, 0, 7); for (const g of [-1, 1]) b.box(0.045, 0.018, 0.060, "#3d747a", g * 0.150, 0.115, 0).box(0.075, 0.012, 0.030, "#d9bf78", g * 0.040, 0.214, 0.012 * g, 0, g * 0.5, g * 0.5); const pot = b.done("Pot"), things = new THREE.Group(); things.add(pot); pot.position.set(0.075, 0.900, 0.270);
    more(m, { rings: { ...S, chest: [0.08, 0.08, 0], head: [0.06, -0.10, 0.03], L: { h: [0.120, 0.880, 0.235], e: [1, -0.4, -0.5], f: [-0.72, 0.05, 0.68], p: [-0.05, 1, 0.05], g: 0.15 }, R: { h: [-0.190, 1.150, 0.330], e: [-0.9, -0.7, -0.2], f: [0.05, 0.25, 0.96], p: [0.2, -0.95, 0.1], g: 0.70, ix: 0.02 } } });
    const p = reads(m, bake, { name: "Ima", things, yaw: -0.3, size: 1.42, walk: { pose: "walk", speed: 0.95 }, looks: { rings: { pose: "rings" }, stand: { pose: "stand" } } }); p.dish = () => { pot.geometry.dispose(); }; p.dish(); return p;
}
