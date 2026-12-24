// features/bigjobs/guests.js — 🥘 THE FAR TABLES. A guest somebody can count the buttons of is the town's own person (serve.js › sit); one across the hall is this
// figure: the same size, the same clothes, about 200 triangles instead of 2,248. Four instanced meshes for all of them, however many there are.
import * as THREE from "three";

/** Parts [geometry, color | null (null: the instance's own color)] → one geometry with its colors in the corners. */
function melt(parts) {
    const P = [], N = [], C = [], c = new THREE.Color();
    for (const [g, col] of parts) { const q = g.index ? g.toNonIndexed() : g; c.set(col || "#FFFFFF"); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b); if (q !== g) q.dispose(); g.dispose(); }
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); return o;
}
const put = (g, x, y, z, rx = 0, rz = 0) => g.rotateX(rx).rotateZ(rz).translate(x, y, z), cap = (r, seg, a) => new THREE.SphereGeometry(r, seg, 4, 0, Math.PI * 2, 0, a);
const top = () => melt([[put(new THREE.CylinderGeometry(0.15, 0.2, 0.48, 9, 1, true), 0, 1.14, 0), null], [put(cap(0.155, 9, 1.57).scale(1, 0.35, 1), 0, 1.37, 0), null], ...[-1, 1].map(s => [put(new THREE.CylinderGeometry(0.062, 0.056, 0.42, 6, 1, true), s * 0.21, 1.2, 0.15, 1.05, s * 0.1), null])]);
const rest = () => melt([[put(new THREE.SphereGeometry(0.2, 10, 6), 0, 1.53, 0), "#FFD2B0"], ...[-1, 1].map(s => [put(new THREE.CircleGeometry(0.036, 6), s * 0.075, 1.56, 0.192), "#1B1B1B"]), [put(new THREE.CircleGeometry(0.03, 5).scale(1, 0.45, 1), 0, 1.465, 0.19), "#B23A48"], ...[-1, 1].map(s => [put(new THREE.OctahedronGeometry(0.065), s * 0.19, 1.1, 0.36), "#FFD2B0"]), [put(new THREE.BoxGeometry(0.38, 0.17, 0.5), 0, 0.86, 0.2), "#263238"]]);
// (hair: a cap that sits back on the head; his with a kippah on it, hers down to the shoulders)
const hairM = () => melt([[put(cap(0.216, 10, 1.45), 0, 1.535, -0.012, -0.42), null], [put(cap(0.1, 7, 1.3).scale(1, 0.55, 1), 0, 1.718, -0.05, -0.3), "#3A4A9A"]]);
const hairW = () => melt([[put(cap(0.222, 10, 1.5), 0, 1.535, -0.012, -0.42), null], [put(new THREE.CylinderGeometry(0.2, 0.17, 0.34, 9, 1, true, 1.7, 2.9).scale(1.1, 1, 0.95), 0, 1.36, -0.02), null]]);

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, "YXZ"), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
/** → { begin(), sit(colors { top, hair }, woman, x, z, ry, lean, side), end() } for up to `max` of them. */
export function farGuests(rt, max) {
    const mat = rt.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide })), mk = (g, n) => { const m = new THREE.InstancedMesh(rt.own(g), mat, max); m.name = "FarGuests_" + n; m.frustumCulled = false; m.count = 0; rt.own(m); rt.add(m); return m; };
    const T = mk(top(), "top"), R = mk(rest(), "rest"), H = [mk(hairM(), "him"), mk(hairW(), "her")], white = new THREE.Color("#FFFFFF"); for (const m of [T, R, ...H]) for (let i = 0; i < max; i++) m.setColorAt(i, white);
    return {
        begin() { for (const m of [T, R, ...H]) m.count = 0; },
        sit(c, woman, x, z, ry, lean = 0, side = 0) { if (T.count >= max) return; const h = H[woman ? 1 : 0]; _m.compose(_p.set(x, -0.4, z), _q.setFromEuler(_e.set(lean, ry, side)), _s); T.setMatrixAt(T.count, _m); T.setColorAt(T.count++, c.top); R.setMatrixAt(R.count++, _m); h.setMatrixAt(h.count, _m); h.setColorAt(h.count++, c.hair); },
        end() { for (const m of [T, R, ...H]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m !== R) m.instanceColor.needsUpdate = true; } },
    };
}
