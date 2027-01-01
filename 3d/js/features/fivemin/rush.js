// features/fivemin/rush.js — WHAT RUSHES PAST on the way down to the water (5.4; ride.js): cars parked at both curbs as far as the ramp, little posts with a reflector along the sea, and leaves on the road, which the gold throws up.
//   const Q = makeRush(H, low); scene.add(Q.obj); Q.tick(dt, { s, d, v, n }): where the cart is (downhill.js), how fast, how many coins are out. H.free(s): how far over one may go before one is in somebody's door
import * as THREE from "three";
import * as P from "./props.js";
import { DH, cl, lerp, step } from "./downhill.js";
/** cars: from, to (m); how far over they stand, one every so many metres, and how far over one may go there · posts: one every so many metres, so far off the asphalt · leaves: how many (low), how far ahead and behind of the cart */
export const RU = { cars: [[-30, DH.stop - 11], [DH.stop + 25, DH.ramp[0] - 8]], at: 8.72, every: 5.9, free: 7.5, posts: [7, 0.95], leaves: [110, 50], far: [52, 24] };
const PI = Math.PI, V3 = THREE.Vector3;
/** How far over one may go: as far as the asphalt, or as far as the parked cars. */
export const free = (H, s) => { let k = 0; for (const [a, b] of RU.cars) k = Math.max(k, step(a - 8, a - 2, s) * (1 - step(b + 2, b + 8, s))); return lerp(H.half(s), RU.free, k); };
/** A car of today, looking toward +z; what's white is its paint. */
function car() {
    const side = (pts, w, x = 0) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(s, { depth: w - 0.14, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 1, steps: 1 }).translate(0, 0, -(w - 0.14) / 2).rotateY(-PI / 2).translate(x, 0, 0); }, L = [], B = (w, h, d, x, y, z, c) => L.push([new THREE.BoxGeometry(w, h, d).translate(x, y, z), c]);
    L.push([side([[-2.2, 0.34], [-2.27, 0.70], [-2.12, 0.94], [-1.42, 1.0], [1.02, 0.98], [2.02, 0.84], [2.2, 0.62], [2.14, 0.34]], 1.78), "#ffffff"], [side([[-1.52, 0.98], [-1.02, 1.40], [0.12, 1.43], [0.98, 0.98]], 1.46), "#10151e"]); B(1.30, 0.06, 1.16, 0, 1.48, -0.45, "#ffffff"); for (const x of [-0.62, 0.62]) { B(0.36, 0.13, 0.05, x, 0.76, -2.28, "#d8281c"); B(0.38, 0.12, 0.06, x, 0.68, 2.22, "#e8e4d4"); } B(0.50, 0.11, 0.03, 0, 0.62, -2.31, "#d9b64a");
    for (const x of [-0.82, 0.82]) for (const z of [-1.38, 1.36]) { L.push([new THREE.CylinderGeometry(0.33, 0.33, 0.20, 10).rotateZ(PI / 2).translate(x, 0.33, z), "#14161b"]); L.push([new THREE.CylinderGeometry(0.18, 0.18, 0.02, 8).rotateZ(PI / 2).translate(x + Math.sign(x) * 0.11, 0.33, z), "#8d93a0"]); } return L;
}
export function makeRush(H, low = false) {
    const obj = new THREE.Group(); obj.name = "smRush"; let seed = 23; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new V3(), k = new V3(1, 1, 1), C = new THREE.Color(), all = [];
    const many = (parts, mat, L) => { const f = P.fuse(parts), I = new THREE.InstancedMesh(f.geometry, mat, L.length); L.forEach((o, i) => { const w = H.way(o.s, {}); M.compose(H.at(o.s, o.d, o.y || 0, p), q.setFromEuler(e.set(Math.atan(w.p) * (o.back ? -1 : 1), w.h + (o.back ? PI : 0) + (o.h || 0), 0, "YXZ")), k); I.setMatrixAt(i, M); if (o.c) I.setColorAt(i, C.set(o.c)); }); I.frustumCulled = false; obj.add(I); all.push(I); return I; };
    { const L = [], cs = ["#8f9aa8", "#39424f", "#b9bcc0", "#5b2a2c", "#2c3f5c", "#d5d2c8", "#4a5a4c", "#22252c"]; for (const [a, b] of RU.cars) for (const g of [1, -1]) for (let s = a + (g > 0 ? 0 : 2.4); s < b; s += RU.every) if (rnd() > (low ? 0.55 : 0.28)) L.push({ s: s + rnd() * 0.7, d: g * (RU.at + rnd() * 0.14), h: (rnd() - 0.5) * 0.03, back: g > 0, c: cs[Math.floor(rnd() * cs.length)] }); const I = many(car(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15 }), L); I.name = "smParked"; }
    { const L = []; for (let s = DH.ramp[0] + 12; s < DH.end + 70; s += RU.posts[0]) { if (s > DH.under[0] - 3 && s < DH.under[1] + 3) continue; for (const g of [1, -1]) L.push({ s, d: g * (H.half(s) + RU.posts[1]) }); } const b = (w, h, d, y, z, c) => [new THREE.BoxGeometry(w, h, d).translate(0, y, z), c]; const I = many([b(0.13, 0.86, 0.06, 0.43, 0, "#8d94a4"), b(0.131, 0.16, 0.061, 0.70, 0, "#20242c"), b(0.08, 0.10, 0.075, 0.70, 0, "#ff9d3c")], new THREE.MeshBasicMaterial({ vertexColors: true }), L); I.name = "smPosts"; }
    // ── leaves: each lies somewhere before the cart, is thrown up when the gold comes, and lies somewhere further on then ──
    const n = RU.leaves[low ? 1 : 0], g = new THREE.BufferGeometry(); { const a = 0.13; g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -a, a * 0.62, 0.035, 0, 0, 0, a * 1.15, 0, 0, -a, 0, 0, a * 1.15, -a * 0.62, 0.035, 0], 3)); g.computeVertexNormals(); } const I = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, side: THREE.DoubleSide }), n); I.frustumCulled = false; I.name = "smRoadLeaves"; obj.add(I); all.push(I);
    const lies = (o, s) => { o.s = s; o.d = (rnd() * 2 - 1) * (H.half(s) - 0.6); o.y = 0; o.vy = o.vs = o.vd = 0; o.a = rnd() * 6; o.w = 2 + rnd() * 7; o.t = 0; o.up = false; }, L = Array.from({ length: n }, (_, i) => { const o = { k: 0.8 + rnd() * 0.7 }; lies(o, -30 + (i + rnd()) / n * (RU.far[0] + RU.far[1])); I.setColorAt(i, C.set(["#c98b2e", "#b5602a", "#8d8a38", "#d2a63e"][i % 4])); return o; });
    return { obj, tick(dt, c) {
        for (let i = 0; i < n; i++) {
            const o = L[i]; if (o.s < c.s - RU.far[1]) lies(o, c.s + 26 + rnd() * (RU.far[0] - 26)); const near = o.s < c.s + 1.5 && o.s > c.s - 16;
            if (!o.up && near && c.v > 2 && (c.n > 8 && rnd() < dt * 3.2 || Math.abs(o.s - c.s) < 1.2 && Math.abs(o.d - c.d) < 1.1)) { o.up = true; o.vy = 1.3 + rnd() * 2.0; o.vs = c.v * (0.25 + 0.35 * rnd()); o.vd = (rnd() - 0.5) * 3.4; }
            if (o.up) { o.t += dt; o.vy -= (o.vy > 0 ? 4.2 : 1.5) * dt; o.vy = Math.max(o.vy, -0.8); o.vs *= 1 - Math.min(1, dt * 1.1); o.y += o.vy * dt; o.s += o.vs * dt; o.d += (o.vd + 0.7 * Math.sin(o.t * 5 + o.a)) * dt; if (o.y <= 0) { o.y = 0; o.up = false; } }
            const f = o.up ? 1 : 0; M.compose(H.at(o.s, o.d, 0.035 + o.y, p), q.setFromEuler(e.set(f * Math.sin(o.t * o.w) * 1.3, o.a + o.t * 2, f * Math.cos(o.t * o.w * 0.8) * 1.1, "YXZ")), k.setScalar(o.k)); I.setMatrixAt(i, M);
        } k.setScalar(1); I.instanceMatrix.needsUpdate = true;
    }, dispose() { obj.removeFromParent(); for (const m of all) { m.geometry.dispose(); m.material.dispose(); m.dispose(); } } };
}
