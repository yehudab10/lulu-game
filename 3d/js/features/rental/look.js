// features/rental/look.js — Shuki's paint and the forty-one scratches: the game's own car in a tired cream, and marks laid on its real surface (a ray from
// outside finds the body; each scratch is a thin sliver on it). The same ones every time: scratch 17 is scratch 17, on the road and in her pictures.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function paint(model, map, own) { const done = new Map(); model.traverse(o => { if (!o.isMesh) return; const f = m => { if (!m || !map[m.name]) return m; if (!done.has(m)) { const c = m.clone(); c.color.set(map[m.name]); c.roughness = 0.75; c.metalness = 0; done.set(m, own ? own(c) : c); } return done.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); }); }
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let SPOTS = null;
/** Where scratch i is on the car (its own metres): { p, n, a (its angle), l (length), w } — found once. */
export function spots(model, n = 61) {
    if (SPOTS && SPOTS.length >= n) return SPOTS; SPOTS = []; model.updateMatrixWorld(true); const inv = model.matrixWorld.clone().invert(), R = rnd(4142), ray = new THREE.Raycaster(), o = new THREE.Vector3(), t = new THREE.Vector3(), nm = new THREE.Matrix3();
    const parts = []; model.traverse(q => { if (q.isMesh && [].concat(q.material).some(m => m && /^Body/.test(m.name || ""))) parts.push(q); });
    for (let k = 0; k < 900 && SPOTS.length < n; k++) {
        const a = R() * 6.283, y = 0.35 + R() * 0.75; o.set(Math.sin(a) * 6, y + (R() < 0.15 ? 2.5 : 0), Math.cos(a) * 6); t.set(Math.sin(a) * 0.3 * R(), y, (R() - 0.5) * 3.2); o.applyMatrix4(model.matrixWorld); t.applyMatrix4(model.matrixWorld); ray.set(o, t.sub(o).normalize());
        const h = ray.intersectObjects(parts, false)[0]; if (!h || !h.face) continue; const m = [].concat(h.object.material)[h.face.materialIndex || 0]; if (m && !/^Body/.test(m.name || "")) continue; nm.getNormalMatrix(h.object.matrixWorld); const p = h.point.clone().applyMatrix4(inv), nn = h.face.normal.clone().applyMatrix3(nm).normalize().transformDirection(inv); if (nn.dot(t) > 0) nn.negate(); if (SPOTS.some(q => q.p.distanceTo(p) < 0.17)) continue;
        SPOTS.push({ p, n: nn, a: R() * 3.14, l: 0.1 + R() * 0.2, w: 0.008 + R() * 0.012 });
    }
    return SPOTS;
}
/** The first `n` scratches as one mesh (add it where the model is). */
export function scratchMesh(set, model, n) {
    const L = spots(model).slice(0, n), gs = [], q = new THREE.Quaternion(), Zp = new THREE.Vector3(0, 0, 1), C = new THREE.Color();
    L.forEach((s, i) => { for (let k = 0; k < 2 + (i % 2); k++) { const g = new THREE.PlaneGeometry(s.l * (1 - k * 0.25), s.w * (k ? 0.7 : 1.2)); g.translate(0, k * 0.03 - 0.02, 0); g.rotateZ(s.a); g.applyQuaternion(q.setFromUnitVectors(Zp, s.n)); g.translate(s.p.x + s.n.x * 0.012, s.p.y + s.n.y * 0.012, s.p.z + s.n.z * 0.012); C.set(i >= 41 ? "#C8402E" : ["#6B5F50", "#8C8272", "#4C4A48"][i % 3]); const c = new Float32Array(12); for (let v = 0; v < 4; v++) c.set([C.r, C.g, C.b], v * 3); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); gs.push(g); } });
    const g = gs.length ? mergeGeometries(gs, false) : new THREE.BufferGeometry(); for (const x of gs) x.dispose(); const m = new THREE.Mesh(set.own(g), set.own(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }))); m.name = "Scratches"; return m;
}
