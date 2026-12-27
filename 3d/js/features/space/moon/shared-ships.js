// features/space/moon/shared-ships.js: 🛸 the others' ships. Everybody's own Kneidel stands in the middle on her own screen; the others' stand round it on the ring (shared-rules.js › berth), the same place on every screen.
// One draw for all of them (far-ship.js › lightShip). The one she stands beside is drawn finely instead: the same ship, site/rocket.js › capsuleGeo's lines and colors, far-ship.js' legs, bell and ladder.
import * as THREE from "three";
import { paint } from "../orbit/room.js";
import { Parts } from "../site/parts.js";
import { CAPSULE } from "../site/rocket.js";
import { PAINT, SHIP } from "../data.js";
import { HIGH, RUNGS, lightShip } from "./far-ship.js";
import { RING } from "./moon-data.js";
import { berth } from "./shared-rules.js";
import { Cut } from "./shared-shade.js";

/** Metres to the one that is drawn finely, and to let go of it again */
const CLOSE = { medium: [12, 15], high: [14, 18] };
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _r = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), _n = new THREE.Vector3(), R = SHIP.capsuleR, TAU = Math.PI * 2, T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const on = (a, y, out) => new THREE.Matrix4().makeRotationY(a).multiply(T(0, y, Math.sqrt(R * R - y * y))).multiply(new THREE.Matrix4().makeRotationX(-Math.asin(y / R))).multiply(T(0, 0, out));
const HULL = [[-2.72, "teal"], [-2.3, "teal"], [-1.72, "mustard"], [-1.4, "cream"], [-0.8, "cream"], [0, "cream"], [0.8, "cream"], [1.5, "cream"], [2.05, "tomato"], [2.6, "tomato"], [3.05, "tomato"], [3.36, null]];
/** The one beside her. Feet at y = 0, the ladder toward +z */
function* fineShip() {
    const q0 = Parts.q, B = new Parts(), n = 24, P = PAINT, steel = "#B9C1C6", lid = Math.sqrt(R * R - 2.05 * 2.05), full = fn => { Parts.q = 1; try { fn(); } finally { Parts.q = q0; } };
    full(() => { B.round([[-3.82, 1.4], [-3.74, 2.75], [-3.3, 2.98], [-2.7, 2.62], [-2.4, 2.4]], n, i => (i === 2 ? "#6E4A35" : steel), { gloss: 0.35 }); B.round(HULL.map(([y]) => [y, Math.sqrt(R * R - y * y)]), n, i => P[HULL[i][1]], { gloss: 0.85 }); B.add(new THREE.TorusGeometry(lid + 0.03, 0.13, 5, n), P.mustard, { y: 2.05, rx: Math.PI / 2 }); B.round([[3.3, 0.62], [3.78, 0.36], [4.0, 0.34]], 10, "#D9A441"); B.add(new THREE.SphereGeometry(0.66, 14, 9), P.mustard, { y: 4.62, gloss: 0.95 }); }); yield;
    full(() => { for (const w of CAPSULE.windows) { const big = w.r > 0.5, s = big ? 18 : 10; B.add(new THREE.TorusGeometry(w.r, w.r * 0.15 + 0.04, 5, s), P.mustard, { m: on(w.a, w.y, -w.r * w.r / (2 * R) + 0.03), gloss: 0.9 }); B.add(new THREE.CircleGeometry(w.r, s), "#3A6076", { m: on(w.a, w.y, 0.06), gloss: 1, glow: 0.5 }); }
        // the door she came out of stands open: a warm little room
        const h = CAPSULE.hatch, D = (w, t, o, c, g) => B.add(new THREE.CircleGeometry(1, 20).scale(w / 2, t / 2, 1), c, { m: on(h.a, h.y, o), glow: g }); D(h.w + 0.42, h.h + 0.42, 0.14, P.mustard, 0); D(h.w + 0.06, h.h + 0.06, 0.17, "#6B4530", 1.2); B.round([[-4.50, 1.02], [-4.42, 1.04], [-3.70, 0.52]], 14, (i, j, y) => (y < -4.3 ? "#D9A441" : "#6B5A54"), { gloss: 0.6 }); }); yield;
    const f = [0, -2.52, 2.55], at = k => [0, f[1] * k, f[2] * k]; for (let i = 0; i < 4; i++) {
        full(() => { const l = B.l.length; B.beam(at(0), at(0.62), 0.42, P.cream, { round: 7, gloss: 0.7 }); B.beam(at(0.5), at(0.97), 0.27, steel, { round: 7, gloss: 0.9 }); B.beam(at(0.42), at(0.60), 0.52, P.teal, { round: 7, gloss: 0.8 }); for (const s of [-1, 1]) B.beam([s * 0.95, 0.10, -0.25], [s * 0.10, f[1] * 0.55, f[2] * 0.55], 0.13, P.mustard, { round: 4 });
            B.round([[-0.13, 0.44], [-0.11, 0.70], [0.02, 0.80], [0.05, 0.76], [-0.02, 0.62], [0.16, 0.13]], 12, k => (k < 3 ? P.tomato : k < 4 ? P.mustard : P.cream), { m: T(0, f[1], f[2]), gloss: 0.8 }); _m.makeRotationY((i + 0.5) / 4 * TAU).multiply(T(0, -2.35, 2.35)); for (let k = l; k < B.l.length; k++) B.l[k].applyMatrix4(_m); }); yield; }
    full(() => { const [x0, y0] = RUNGS.top, [x1, y1] = RUNGS.foot; for (const s of [-1, 1]) B.beam([x0, y0 + 0.12, s * 0.27], [x1, y1, s * 0.27], 0.07, P.mustard, { round: 5 }); for (let i = 0; i < RUNGS.n; i++) { const u = (i + 0.35) / RUNGS.n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; B.beam([x, y, -0.27], [x, y, 0.27], 0.055, i % 2 ? P.cream : P.tomato, { round: 4 }); } for (const g of B.l) g.translate(0, HIGH, 0).rotateY(-Math.PI / 2); }); yield; return yield* B.slices();
}
/** far-ship.js › lightShip once more, for the lightest phones: the same lines and colors, half its corners */
function leanShip() {
    const q0 = Parts.q, B = new Parts(), P = PAINT; Parts.q = 1; try {
        B.round([[-3.55, 1.0], [-2.9, 2.0], [-1.95, 2.72], [-1.0, 3.12], [0.7, 3.12], [1.75, 2.62], [2.75, 1.5], [3.25, 0.001]], 8, i => (i < 1 ? "#6B5A54" : i === 2 ? P.teal : i < 5 ? P.cream : P.tomato)); B.add(new THREE.OctahedronGeometry(0.5), P.mustard, { y: 3.8 }); B.round([[-4.5, 1.02], [-3.5, 0.5]], 5, "#6B5A54");
        for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU, s = Math.sin(a), c = Math.cos(a), at = (r, y) => [s * r, y, c * r]; B.beam(at(2.35, -2.35), at(4.85, -4.82), 0.36, P.cream, { round: 3 }); B.add(new THREE.ConeGeometry(0.80, 0.22, 5, 1, true), P.tomato, { x: s * 4.9, y: -4.86, z: c * 4.9 }); }
        for (const z of [-1, 1]) { B.add(new THREE.CircleGeometry(1.0, 7), P.mustard, { y: 0.30, z: z * 3.14, ry: z < 0 ? Math.PI : 0 }); B.add(new THREE.CircleGeometry(0.78, 7), "#5F8FB4", { y: 0.30, z: z * 3.18, ry: z < 0 ? Math.PI : 0 }); } B.add(new THREE.PlaneGeometry(1.3, 2.1), "#5A3B2A", { x: 3.2, y: -0.75, ry: Math.PI / 2 });
        const [x0, y0] = RUNGS.top, [x1, y1] = RUNGS.foot; for (const s of [-1, 1]) B.beam([x0, y0 + 0.12, s * 0.27], [x1, y1, s * 0.27], 0.11, P.mustard, { round: 3 }); return B.build().rotateY(-Math.PI / 2).translate(0, HIGH, 0);
    } finally { Parts.q = q0; }
}
/** Its shadow, all of it, on the ground. M = where it stands */
function cut(G, S, M, tier) {
    const C = new Cut(), v = (x, y, z) => _p.set(x, y + HIGH, z).applyMatrix4(M).toArray(); C.disc(v(0, 0, 0), R, S, ...{ low: [10, 2], medium: [12, 3], high: [16, 4] }[tier]); C.disc(v(0, 4.5, 0), 0.62, S, tier === "high" ? 9 : 6, 1); C.strip(v(0, 3.2, 0), v(0, 4.2, 0), 0.8, S, 1); C.strip(v(0, -3.7, 0), v(0, -2.3, 0), 5.5, S, 2); C.strip(v(0, -4.5, 0), v(0, -3.7, 0), 1.6, S, 1);
    for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU, s = Math.sin(a), c = Math.cos(a); C.strip(v(s * 4.9, -4.85, c * 4.9), v(s * 2.35, -2.35, c * 2.35), 0.34, S, 1); C.strip(v(s * 4.15, -4.87, c * 4.15), v(s * 5.65, -4.87, c * 5.65), 1.3, S, 1); } return C.down(G, S);
}
/** → generator → { set([{ slot, k }]) who has landed (k 0 up in the black … 1 down), step(me), dispose } */
export function* shipSteps(G, tier, shade) {
    const geo = tier === "low" ? leanShip() : lightShip(), mat = paint(G.L, { id: "ships" }), mesh = new THREE.InstancedMesh(geo, mat, RING.n), at = [], near = CLOSE[tier] || null; let fine = null, job = null, which = -1, last = []; Object.assign(mesh, { name: "Moon_ships", count: 0, frustumCulled: false, visible: false }); G.obj.add(mesh); const spare = near ? new THREE.Mesh(new THREE.BufferGeometry().copy(geo), mat) : null; if (spare) { spare.visible = false; G.obj.add(spare); } yield;          // (spare: the shader of the fine one, made with all the others)
    // each stands with all four feet on its ground: the slope under them, not in the middle
    for (let i = 0; i < RING.n; i++) { const b = berth(i), r = 3.47, h = (x, z) => G.h(b.x + x, b.z + z), n = { x: (h(-r, 0) - h(r, 0)) / (2 * r), y: 1, z: (h(0, -r) - h(0, r)) / (2 * r) }, l = Math.hypot(n.x, 1, n.z); let y = -1e9; for (let k = 0; k < 4; k++) { const a = b.yaw + Math.PI / 4 + k * Math.PI / 2, x = Math.sin(a) * 4.9, z = Math.cos(a) * 4.9; y = Math.max(y, h(x, z) + n.x * x + n.z * z); } at.push({ x: b.x, y: y - 0.05, z: b.z, yaw: b.yaw, n: { x: n.x / l, y: 1 / l, z: n.z / l } }); }
    const place = (a, up, out) => { _q.setFromUnitVectors(UP, _n.copy(a.n)).multiply(_r.setFromEuler(_e.set(0, a.yaw, 0))); return out.compose(_p.set(a.x + a.n.x * up, a.y + up, a.z + a.n.z * up), _q, _s); }, M = at.map(a => place(a, 0, new THREE.Matrix4()));
    const lay = () => { let c = 0; for (const { slot, k } of last) { const a = at[slot]; if (!a || c >= RING.n || (slot === which && fine)) continue; const u = 1 - Math.max(0, Math.min(1, k)); mesh.setMatrixAt(c++, place(a, u * u * 160, _m)); } mesh.count = c; mesh.visible = c > 0; mesh.instanceMatrix.needsUpdate = true; };
    return { mesh, at, tris: geo.index.count / 3, get near() { return fine && fine.visible ? which : -1; }, get n() { return last.length; },
        set(L) { last = L.filter((q, i) => at[q.slot] && L.findIndex(p => p.slot === q.slot) === i); lay(); shade.set("ships", last.filter(q => q.k > 0.97).map(q => ({ key: "s" + q.slot, make: () => cut(G, shade.S, M[q.slot], tier) }))); },
        /** Every frame: is she beside one of them? */
        step(me) {
            if (!near) return; let w = which, b = near[0]; if (w >= 0 && (!last.some(q => q.slot === w && q.k > 0.97) || Math.hypot(at[w].x - me.x, at[w].z - me.z) > near[1])) w = -1; if (w < 0) for (const q of last) { const a = at[q.slot], e = q.k > 0.97 ? Math.hypot(a.x - me.x, a.z - me.z) : 1e9; if (e < b) { b = e; w = q.slot; } }
            if (w >= 0 && !fine) { if (!job) job = fineShip(); const t = performance.now(); let r; do { r = job.next(); } while (!r.done && performance.now() - t < 2); if (!r.done) return; fine = new THREE.Mesh(r.value, mat); Object.assign(fine, { name: "Moon_ship_near", frustumCulled: false, matrixAutoUpdate: false }); G.obj.add(fine); }
            if (w !== which) { which = w; if (fine) { fine.visible = w >= 0; if (w >= 0) { fine.matrix.copy(M[w]); fine.matrixWorldNeedsUpdate = true; } } lay(); }
        },
        dispose() { mesh.removeFromParent(); if (spare) { spare.removeFromParent(); spare.geometry.dispose(); } geo.dispose(); mat.dispose(); mesh.dispose(); if (fine) { fine.removeFromParent(); fine.geometry.dispose(); } } };
}
