// features/space/moon/live-fig.js: 👩‍🚀 one walker in the little picture: her own figure (hair and all) in the flight suit with the bubble on, moved by hand from where she is and what she does, and her long hard shadow.
import * as THREE from "three";
import { spawnPerson } from "../../../core/people.js";
import { models } from "../../../models.js";
import { suitSteps } from "../orbit/suit.js";
import { Actor, POSES } from "../orbit/actor.js";
import { newLight } from "../orbit/room.js";
import { PAINT } from "../data.js";

const BASE = POSES.float, B = Object.keys(BASE), S = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
/** The shadow on the ground: her suit pressed flat along the sun, onto the slope she stands on. One draw, alive as she is. */
export const shadowMat = () => { const U = { uSun: { value: new THREE.Vector3(0, 1, 0) }, uN: { value: new THREE.Vector3(0, 1, 0) }, uP: { value: new THREE.Vector3() } }, m = new THREE.MeshBasicMaterial({ color: "#171a24", fog: false, depthTest: false, depthWrite: false, side: THREE.DoubleSide }); m.userData.U = U;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 uSun, uN, uP;").replace("#include <project_vertex>", "vec4 wp = modelMatrix * vec4(transformed, 1.0); wp.xyz -= uSun * (dot(wp.xyz - uP, uN) / max(0.08, dot(uSun, uN))); vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;"); }; m.customProgramCacheKey = () => "moonshadow"; return m; };

/** o = { colors: { Hair }, hers } → a figure, a piece at a time. */
export function* figSteps({ tier = "medium", o = {}, light = null }) {
    const L = light || newLight(), key = o.style && models["luluPerson_" + o.style] ? "luluPerson_" + o.style : "luluPerson", col = o.colors && Object.keys(o.colors).length ? o.colors : null;
    const p = o.hers ? spawnPerson("luluPerson") : spawnPerson(key, { colors: col, outfit: false }); p.obj.name = "MoonLive_walker"; p.obj.rotation.order = "YXZ"; yield;
    const suit = yield* suitSteps(p, L, tier === "high" ? "medium" : "low"); suit.out(true); yield; const act = new Actor(p, 2), own = []; act.stiff = 60; act.set("float", 0);
    const sm = shadowMat(), U = sm.userData.U; own.push(sm); const dark = new THREE.Group();
    if (suit.mesh && suit.mesh.isSkinnedMesh) {
        const q = new THREE.SkinnedMesh(suit.mesh.geometry, sm); q.bind(suit.mesh.skeleton, suit.mesh.bindMatrix); q.frustumCulled = false; q.renderOrder = 2.5; suit.mesh.parent.add(q);
        const ball = new THREE.SphereGeometry(0.25, 10, 8), b = new THREE.Mesh(ball, sm), bone = p.bones && p.bones.Head; own.push(ball); b.frustumCulled = false; b.renderOrder = 2.5; if (bone) { b.position.set(0, 0.14, 0); bone.add(b); dark.userData.drop = () => { q.removeFromParent(); b.removeFromParent(); }; }
    } else { const g = new THREE.CylinderGeometry(0.17, 0.15, 1.6, 8).translate(0, 0.85, 0), q = new THREE.Mesh(g, sm); own.push(g); q.frustumCulled = false; q.renderOrder = 2.5; p.obj.add(q); dark.userData.drop = () => q.removeFromParent(); }
    suit.kit.traverse(q => { if (q.isMesh && q.material.name === "bubble") q.material.uniforms = Object.assign({}, q.material.uniforms, { uREarth: { value: new THREE.Vector3(1.1, 1.5, 2.2) } }); });          // (from the far side of a square one must see that there is glass round her head)
    p.obj.traverse(q => { if (q.isMesh && !q.renderOrder) q.renderOrder = 3; });
    const X = { ph: 0, air: 0, sq: 0, v: 0, lx: null, lz: 0, ly: 0, lean: 0, t: 0 }, T = {}, n = new THREE.Vector3(); for (const b of B) T[b] = [0, 0, 0];
    const set = (b, x, z = 0, y = 0) => { const q = T[b]; q[0] = x; q[1] = z; q[2] = y; };
    return {
        p, suit, act, L, X, obj: p.obj,
        /** w = { x, y (over the ground), z, yaw, act }, G the ground: puts her there, dt seconds on. */
        put(w, G, dt, sun) {
            const gy = G.h(w.x, w.z), fresh = X.lx == null || Math.hypot(w.x - X.lx, w.z - X.lz) > 6; if (fresh) { X.v = 0; X.air = w.y > 0.12 ? 1 : 0; act.snap(); } else { const v = Math.hypot(w.x - X.lx, w.z - X.lz) / Math.max(0.01, dt); X.v += (Math.min(6, v) - X.v) * Math.min(1, dt * 5); }
            const down = X.ly > 0.12 && w.y <= 0.12; if (down) X.sq = 1; X.sq = Math.max(0, X.sq - dt * 2.2); X.lx = w.x; X.lz = w.z; const up = w.y > 0.12; X.air += ((up ? 1 : 0) - X.air) * Math.min(1, dt * 9); X.ly = w.y; X.t += dt;
            const go = Math.min(1, X.v / 1.3) * (1 - X.air), run = S((X.v - 1.8) / 1.6); X.ph += X.v / (1.5 + 0.55 * X.v) * Math.PI * 2 * dt; const s = Math.sin(X.ph), c = Math.cos(X.ph), A = X.air, q = S(X.sq), t = X.t, f = w.act || "";
            // standing · the lope (long, floating, arms out) · in the air · coming down on bent knees
            const th = (0.34 + 0.24 * run) * go, kn = (0.42 + 0.5 * run) * go;
            set("Spine", 0.05 + 0.13 * go - 0.06 * A + 0.42 * q, 0.03 * Math.sin(t * 0.8) * (1 - go)); set("Head", -0.03 - 0.08 * go - 0.12 * A - 0.2 * q, 0, 0.12 * Math.sin(t * 0.4) * (1 - go));
            const out = 0.22 + 0.20 * go + 0.62 * A + 0.25 * q; set("UpperArmL", s * 0.42 * go - 0.12 - 0.55 * A - 0.35 * q, out); set("UpperArmR", -s * 0.42 * go - 0.12 - 0.55 * A - 0.35 * q, -out); set("ForeArmL", -0.32 - 0.35 * go - 0.15 * A, 0); set("ForeArmR", -0.32 - 0.35 * go - 0.15 * A, 0);
            set("ThighL", -s * th - 0.10 * go - 0.42 * A - 0.62 * q, 0.05 + 0.05 * A); set("ThighR", s * th - 0.10 * go - 0.18 * A - 0.62 * q, -0.05 - 0.05 * A); set("ShinL", 0.05 + kn * Math.max(0, c) + 0.62 * A + 1.05 * q); set("ShinR", 0.05 + kn * Math.max(0, -c) + 0.44 * A + 1.05 * q); set("FootL", 0.35 * A - 0.4 * q); set("FootR", 0.35 * A - 0.4 * q);
            if (!up && f) {
                const k = Math.sin(t * 2.1), g2 = (l, r) => { set("UpperArmL", l[0], l[1] || 0.15); set("ForeArmL", l[2] || -0.3); set("UpperArmR", r[0], r[1] || -0.15); set("ForeArmR", r[2] || -0.3); };
                if (f === "sit" || f === "eat") { set("Spine", -0.10 + 0.03 * k); set("ThighL", -1.45, 0.12); set("ThighR", -1.40, -0.12); set("ShinL", 0.35); set("ShinR", 0.5); set("FootL", 0.1); set("FootR", 0.1); if (f === "eat") g2([-0.6, 0.2, -0.9], [-1.25 - 0.25 * Math.max(0, k), -0.05, -1.35 - 0.3 * Math.max(0, k)]); else g2([-0.35, 0.3, -0.7], [-0.35, -0.3, -0.7]); }
                else if (f === "plant") { set("Spine", 0.30 + 0.12 * k); g2([-1.1 + 0.18 * k, -0.05, -0.7], [-1.3 + 0.18 * k, 0.05, -0.6]); }
                else if (f === "shake") g2([-1.25 + 0.35 * k, 0.25, -0.25], [-1.25 + 0.35 * k, -0.25, -0.25]);
                else if (f === "phone") g2([-0.2, 0.2, -0.4], [-1.5, -0.35, -1.6]);
                else if (f === "catch" || f === "reach") { set("Spine", 0.35); g2([-1.5, 0.12, -0.2], [-1.6, -0.12, -0.15]); }
                else if (f === "look") g2([-0.1, 0.25, -0.3], [-1.9, -0.25, -1.4]);
                else if (f === "wave") g2([-0.2, 0.3, -0.4], [-2.75, -0.35 + 0.35 * Math.sin(t * 6), -0.35]);
            }
            for (const b of B) { const a = act.add[b] || (act.add[b] = [0, 0, 0]), z = BASE[b]; a[0] = T[b][0] - z[0]; a[1] = T[b][1] - (z[1] || 0); a[2] = T[b][2] - (z[2] || 0); }
            act.update(dt); const e = act.s, ext = (h, k) => 0.40 * Math.cos(e[h].x) + 0.38 * Math.cos(e[h].x + e[k].x), drop = Math.max(0, 0.78 - Math.max(ext("ThighL", "ShinL"), ext("ThighR", "ShinR")));          // (the lower foot stands on the ground, whatever the knees do)
            p.obj.position.set(w.x, gy + w.y - drop * (f === "sit" || f === "eat" ? 0.92 : 1) * (1 - A) + 0.10 * run * go * Math.abs(c), w.z); p.obj.rotation.set(0, w.yaw, 0);
            U.uSun.value.copy(sun); U.uN.value.copy(G.n(w.x, w.z, n)); U.uP.value.set(w.x, gy + 0.02, w.z);
        },
        /** Head, chest: for the lens. */
        dispose() { const bones = new Set(); p.obj.traverse(q => { if (q.isSkinnedMesh) bones.add(q.skeleton); }); if (suit.mesh && suit.mesh.skeleton) bones.add(suit.mesh.skeleton); dark.userData.drop && dark.userData.drop(); suit.dispose(); own.forEach(x => x.dispose()); p.obj.removeFromParent(); if (p.dispose) p.dispose(); bones.forEach(b => b.dispose()); },
    };
}

/** The Kneidel on its four short legs, and her flag: two small things of our own, one draw each. */
export function kneidel(L, paint) {
    const { cream, tomato, teal, mustard, steel, ink } = PAINT, G = [], c = new THREE.Color(); const add = (g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); const P = g.attributes.position, K = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i += 3) { const m = f => (f.call(P, i) + f.call(P, i + 1) + f.call(P, i + 2)) / 3; c.set(typeof col === "function" ? col(m(P.getX), m(P.getY), m(P.getZ)) : col); for (let k = 0; k < 3; k++) c.toArray(K, (i + k) * 3); } g.setAttribute("color", new THREE.BufferAttribute(K, 3)); G.push(g); };
    add(new THREE.SphereGeometry(2.6, 24, 18), (x, y, z) => (y > 4.6 ? tomato : y > 2.85 && y < 3.75 ? ((Math.floor((Math.atan2(x, z) + 3.1416) / 6.2832 * 24) + (y > 3.3 ? 1 : 0)) % 2 ? tomato : cream) : y < 2 ? teal : cream), 0, 3.3); add(new THREE.CylinderGeometry(0.5, 0.75, 0.6, 14), mustard, 0, 5.95); add(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 18), ink, 0, 4.2, 2.42, Math.PI / 2 - 0.35); add(new THREE.TorusGeometry(0.66, 0.1, 8, 20), mustard, 0, 4.2, 2.46, -0.35);
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, s = Math.sin(a), k = Math.cos(a); add(new THREE.CylinderGeometry(0.11, 0.14, 2.3, 8), steel, s * 2.45, 1.15, k * 2.45, -k * 0.38, 0, s * 0.38); add(new THREE.CylinderGeometry(0.55, 0.62, 0.16, 14), tomato, s * 2.9, 0.08, k * 2.9); }
    return stick(G, L, paint);
}
export function flag(L, paint) { const c = new THREE.Color(), pole = new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6).toNonIndexed().translate(0, 1.25, 0), cloth = new THREE.PlaneGeometry(1.5, 1.0, 12, 8).toNonIndexed(); const P = cloth.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, 0.07 * Math.sin(P.getX(i) * 5)); cloth.translate(0.77, 1.95, 0); const back = cloth.clone(); { const q = back.attributes.position.array; for (let i = 0; i < q.length; i += 9) for (let k = 0; k < 3; k++) { const a = q[i + 3 + k]; q[i + 3 + k] = q[i + 6 + k]; q[i + 6 + k] = a; } }
    for (const [g, f] of [[pole, () => "#B98A4A"], [cloth, 0], [back, 0]]) { const Q = g.attributes.position, K = new Float32Array(Q.count * 3); for (let i = 0; i < Q.count; i += 3) { const x = (Q.getX(i) + Q.getX(i + 1) + Q.getX(i + 2)) / 3, y = (Q.getY(i) + Q.getY(i + 1) + Q.getY(i + 2)) / 3; c.set(f ? f() : (Math.floor((x - 0.02) / 0.25) + Math.floor((y - 1.45) / 0.25)) % 2 ? PAINT.tomato : PAINT.cream); for (let k = 0; k < 3; k++) c.toArray(K, (i + k) * 3); } g.setAttribute("color", new THREE.BufferAttribute(K, 3)); g.computeVertexNormals(); }
    return stick([pole, cloth, back], L, paint); }
function stick(G, L, paint) { const n = G.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry(); for (const [k, w] of [["position", 3], ["normal", 3], ["color", 3]]) { const A = new Float32Array(n * w); let o = 0; for (const g of G) { A.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(A, w)); } out.setAttribute("aFx", new THREE.BufferAttribute(new Float32Array(n * 2), 2)); G.forEach(g => g.dispose()); const m = new THREE.Mesh(out, paint(L)); m.renderOrder = 2.6;          // (after the ground (2) and the shadows on it (2.5))
     return m; }
