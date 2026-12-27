// features/story/figure.js — the plain gray person every chapter starts with. A chapter's own people (features/story/look) come through chapter.person(spec) and keep the same few
// words: { obj, update(dt), pose(name), talk(on), look(x, y, z | null), hold(thing | null), dispose() }. One unit = one metre, facing +Z, feet at y = 0; obj.userData.speed = how fast it walks.
import * as THREE from "three";
const lerp = (a, b, k) => a + (b - a) * k;
//            hips  lean  legs(front, back, knee) arms  head
const POSE = { stand: [0.86, 0, 0, 0], walk: [0.86, 0.04, 0, 0], sit: [0.5, 0, -1.45, -0.5], kneel: [0.46, 0.1, 0.9, -0.5], crouch: [0.5, 0.5, -0.9, -0.7], carry: [0.86, -0.04, 0, -1.15], bow: [0.86, 0.5, 0, -0.3], lie: [0.86, 0, 0, -0.55], reach: [0.86, 0.12, 0, -1.3], up: [0.86, 0.02, 0, -2.6], reach_low: [0.5, 0.05, -1.45, -1.25], grab: [0.46, 0.42, 0.9, -1.35] };
export function grayPerson({ color = "#8b8780", h = 1.65 } = {}) {
    const obj = new THREE.Group(), body = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color, roughness: 0.95 }), skin = new THREE.MeshStandardMaterial({ color: "#b8aca0", roughness: 0.9 }), k = h / 1.65; obj.add(body); body.scale.setScalar(k);
    const mesh = (g, m, x, y, z, to = body) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; to.add(o); return o; }, joint = (x, y, z, to) => { const o = new THREE.Group(); o.position.set(x, y, z); to.add(o); return o; };
    const hips = joint(0, 0.86, 0, body), torso = joint(0, 0, 0, hips); mesh(new THREE.CapsuleGeometry(0.17, 0.4, 4, 10), cloth, 0, 0.3, 0, torso); const head = joint(0, 0.66, 0, torso); mesh(new THREE.SphereGeometry(0.115, 12, 10), skin, 0, 0.09, 0, head); mesh(new THREE.BoxGeometry(0.05, 0.05, 0.06), skin, 0, 0.08, 0.12, head);
    const limb = (x, y, to, len, r, m) => { const j = joint(x, y, 0, to), g = new THREE.CapsuleGeometry(r, len - r * 2, 3, 8); g.translate(0, -len / 2, 0); mesh(g, m, 0, 0, 0, j); return j; };
    const legs = [limb(-0.09, 0, hips, 0.84, 0.07, cloth), limb(0.09, 0, hips, 0.84, 0.07, cloth)], arms = [limb(-0.22, 0.5, torso, 0.58, 0.05, cloth), limb(0.22, 0.5, torso, 0.58, 0.05, cloth)], hands = joint(0, 0.18, 0.42, torso);
    const now = [...POSE.stand]; let flat = 0, want = "stand", t = 0, says = false, eye = null; const v = new THREE.Vector3();
    return {
        obj, get posed() { return want; }, pose(n) { want = POSE[n] ? n : "stand"; if (n === "lie" && t === 0) flat = 1; }, get flat() { return want === "lie"; }, talk(on) { says = on; }, look(x, y, z) { eye = x == null ? null : [x, y, z]; },
        hold(thing) { hands.clear(); if (thing) { hands.add(thing); thing.position.set(0, 0, 0); } this.held = thing || null; },
        update(dt) {
            const sp = obj.userData.speed || 0, P = POSE[this.held && (want === "stand" || want === "walk") ? "carry" : want], e = 1 - Math.exp(-dt * 7); t += dt * (sp > 0.05 ? sp * 4.2 : 1); for (let i = 0; i < 4; i++) now[i] = lerp(now[i], P[i], e);
            const w = sp > 0.05 ? Math.sin(t) * Math.min(0.55, sp * 0.4) : 0; hips.position.y = now[0] + (sp > 0.05 ? Math.abs(Math.cos(t)) * 0.03 : Math.sin(t * 1.4) * 0.004); torso.rotation.x = now[1];
            legs[0].rotation.x = now[2] + w; legs[1].rotation.x = now[2] - w; const a = this.held ? 0 : w; arms[0].rotation.x = now[3] - a; arms[1].rotation.x = now[3] + a + (says ? Math.sin(t * 3) * 0.16 - 0.35 : 0);
            flat += ((want === "lie" ? 1 : 0) - flat) * Math.min(1, dt * 3); body.rotation.x = -flat * Math.PI / 2; body.position.set(0, flat * 0.17, flat * 0.8); let yaw = 0, pitch = 0; if (eye && want !== "lie") { v.set(eye[0], eye[1], eye[2]); obj.worldToLocal(v); yaw = Math.max(-1.1, Math.min(1.1, Math.atan2(v.x, v.z))); pitch = Math.max(-0.5, Math.min(0.5, Math.atan2(h * 0.93 - v.y, Math.hypot(v.x, v.z)))); }
            head.rotation.y = lerp(head.rotation.y, yaw, e); head.rotation.x = lerp(head.rotation.x, pitch + (says ? Math.sin(t * 5) * 0.04 : 0), e);
        },
        dispose() { hands.clear(); obj.removeFromParent(); const M = new Set(); obj.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) M.add(o.material); }); for (const m of M) m.dispose(); },
    };
}
/** Many of them far off, walking one way: two draws however many. path: [[x, z], …] */
export function grayCrowd({ n = 40, path, speed = 0.7, wide = 2.4, color = "#77736c", seed = 7, y: ground = () => 0 }) {
    const body = new THREE.CapsuleGeometry(0.19, 1.0, 3, 8), head = new THREE.SphereGeometry(0.12, 8, 6), A = new THREE.InstancedMesh(body, new THREE.MeshStandardMaterial({ color, roughness: 1 }), n), B = new THREE.InstancedMesh(head, new THREE.MeshStandardMaterial({ color: "#a89c90", roughness: 1 }), n), g = new THREE.Group(); g.add(A, B); A.frustumCulled = B.frustumCulled = false; A.castShadow = true;
    let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, legs = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), all = legs.reduce((a, b) => a + b, 0), W = Array.from({ length: n }, (_, i) => ({ s: (i + rnd()) / n * all, off: (rnd() - 0.5) * wide, h: 0.86 + rnd() * 0.2, v: 0.85 + rnd() * 0.3, p: rnd() * 6 })), M = new THREE.Matrix4(); let t = 0;
    const put = () => W.forEach((w, i) => { let s = w.s, k = 0; while (k < legs.length - 1 && s > legs[k]) s -= legs[k++]; const a = path[k], b = path[k + 1], q = s / legs[k], dx = (b[0] - a[0]) / legs[k], dz = (b[1] - a[1]) / legs[k], x = a[0] + (b[0] - a[0]) * q - dz * w.off, z = a[1] + (b[1] - a[1]) * q + dx * w.off, y = ground(x, z, 0) + Math.abs(Math.sin(t * 3.4 * w.v + w.p)) * 0.035; M.makeScale(w.h, w.h, w.h); M.setPosition(x, 0.7 * w.h + y, z); A.setMatrixAt(i, M); M.setPosition(x, 1.5 * w.h + y, z); B.setMatrixAt(i, M); });
    put(); return { obj: g, n, /** the nearest of them: { d: metres, dx, dz: which way they go } */ near(x, z) { let best = null; for (const w of W) { let s = w.s, k = 0; while (k < legs.length - 1 && s > legs[k]) s -= legs[k++]; const a = path[k], b = path[k + 1], q = s / legs[k], dx = (b[0] - a[0]) / legs[k], dz = (b[1] - a[1]) / legs[k], d = Math.hypot(a[0] + (b[0] - a[0]) * q - dz * w.off - x, a[1] + (b[1] - a[1]) * q + dx * w.off - z); if (!best || d < best.d) best = { d, dx, dz }; } return best; }, update(dt) { t += dt; for (const w of W) w.s = (w.s + speed * w.v * dt) % all; put(); A.instanceMatrix.needsUpdate = B.instanceMatrix.needsUpdate = true; }, dispose() { g.removeFromParent(); for (const m of [A, B]) { m.geometry.dispose(); m.material.dispose(); m.dispose(); } } };
}
