// features/space/moon/shared-ships.js: 🛸 the others' ships. Everybody's own Kneidel stands in the middle on her own screen; the others' stand round it on the ring (shared-rules.js › berth), the same place on every screen. One small
// shape, one draw for all of them, and one more for what they and the flags throw on the ground: the sun stands low and never moves, so a shadow here is the thing itself, laid flat along the light.
import * as THREE from "three";
import { paint } from "../orbit/room.js";
import { Parts } from "../site/parts.js";
import { PAINT } from "../data.js";
import { RING } from "./moon-data.js";
import { berth } from "./shared-rules.js";

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _r = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), _n = new THREE.Vector3();
/** The shadow of an InstancedMesh, drawn from the same shape and the same places. Lies on the slope each one stands on (setSlope) */
export function shadeOf(mesh, sun, o = {}) {
    const N = new THREE.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count * 3).fill(0), 3); for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, 1, 0); const g = new THREE.BufferGeometry(); for (const k in mesh.geometry.attributes) g.setAttribute(k, mesh.geometry.attributes[k]); g.setIndex(mesh.geometry.index); g.setAttribute("aSlope", N);
    const m = new THREE.ShaderMaterial({ name: "moonshade", uniforms: { uS: { value: sun } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, stencilWrite: true, stencilRef: 7, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
        vertexShader: `uniform vec3 uS; attribute vec3 aSlope; ${o.head || ""} void main() { vec4 p = instanceMatrix * vec4(position, 1.0); vec3 b = instanceMatrix[3].xyz; ${o.vert || ""} float h = dot(p.xyz - b, aSlope); p.xyz -= uS * max(0.0, h) / max(0.12, dot(uS, aSlope)); p.xyz += aSlope * 0.05; gl_Position = projectionMatrix * modelViewMatrix * vec4(p.xyz, 1.0); }`,
        fragmentShader: "void main() { gl_FragColor = vec4(0.012, 0.013, 0.018, 0.86); }" });
    const s = new THREE.InstancedMesh(g, m, 1); s.instanceMatrix = mesh.instanceMatrix; s.count = mesh.count; s.frustumCulled = false; s.renderOrder = 2; s.name = (o.name || mesh.name) + "_shade"; return { mesh: s, slope(i, n) { N.setXYZ(i, n.x, n.y, n.z); N.needsUpdate = true; }, dispose() { g.dispose(); m.dispose(); s.dispose(); } };
}
function* shape(tier) {
    const P = new Parts(), { cream, tomato, teal, mustard, steel, ink } = PAINT, n = tier === "low" ? 20 : 32, R = 3.4, C = 4.75, line = [], belt = 7;
    for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + 0.30 + i / 14 * (Math.PI - 0.62), r = Math.cos(a) * R, y = Math.sin(a) * R * 0.94; line.push([C + y, r * (y < 0 ? 1 : 0.985)]); }
    P.round(line, n, (i, j, y) => (Math.abs(i - belt) < 1.1 ? ((i + (j >> 0)) & 1 ? tomato : cream) : i < 3 ? teal : i === 3 ? mustard : i > 12 ? tomato : cream)); yield;
    P.cyl(0, 1.25, 1.62, 0, 1.15, 0.8, ink, { n: 16 }); P.cyl(0, C + R * 0.92, C + R * 0.92 + 0.5, 0, 0.75, 0.55, steel, { n: 14 }); P.beam([0.3, C + R, 0], [0.55, C + R + 1.5, 0.1], 0.05, steel); P.ball(0.55, C + R + 1.55, 0.1, 0.12, mustard);
    // four legs with plates for feet, bent a little outward: it sits down like somebody's aunt
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); P.beam([s * 2.3, 2.7, c * 2.3], [s * 3.75, 0.22, c * 3.75], 0.2, steel, { round: 6 }); P.beam([s * 1.5, 1.9, c * 1.5], [s * 3.1, 1.25, c * 3.1], 0.11, steel); P.cyl(s * 3.75, 0, 0.16, c * 3.75, 0.62, 0.42, mustard, { n: 14 }); yield; }
    // the door on the side of the ladder, and the ladder; round windows with a lamp behind them
    P.slab(0, C - 0.45, R * 0.955, 1.15, 1.75, 0.22, teal); P.slab(0, C - 0.45, R * 0.985, 0.9, 1.45, 0.22, ink); for (const s of [-1, 1]) P.beam([s * 0.36, 3.45, 3.45], [s * 0.36, 0.05, 4.45], 0.07, mustard); for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7; P.beam([-0.36, 3.45 - 3.4 * u, 3.45 + u], [0.36, 3.45 - 3.4 * u, 3.45 + u], 0.055, mustard); }
    yield; for (const a of [0.75, -0.75, 2.4, -2.4]) { const s = Math.sin(a), c = Math.cos(a), y = C + 1.15, r = Math.sqrt(R * R - 1.3 * 1.3) * 0.985; const g = (t, d) => new THREE.CylinderGeometry(t, t, d, 16).rotateX(Math.PI / 2).applyMatrix4(_m.makeRotationY(a)); P.add(g(0.60, 0.26), mustard, { x: s * r, y, z: c * r }); P.add(g(0.46, 0.30), "#FFD98A", { x: s * r, y, z: c * r, glow: 0.8 }); }
    yield; return yield* P.slices();
}
/** → generator → { set([{ slot, k }]) who has landed (k 0 up in the black … 1 down), dispose } */
export function* shipSteps(G, tier) {
    const geo = yield* shape(tier), mat = paint(G.L, { id: "ships" }), mesh = new THREE.InstancedMesh(geo, mat, RING.n), sh = shadeOf(mesh, G.L.uRSun.value, { name: "Moon_ships" }), at = []; mesh.name = "Moon_ships"; mesh.count = sh.mesh.count = 0; mesh.frustumCulled = false; G.obj.add(mesh, sh.mesh); mesh.visible = sh.mesh.visible = false; yield;
    // each stands with all four feet on its ground: the slope under them, not in the middle
    for (let i = 0; i < RING.n; i++) { const b = berth(i), r = 3.75, h = (x, z) => G.h(b.x + x, b.z + z), n = { x: (h(-r, 0) - h(r, 0)) / (2 * r), y: 1, z: (h(0, -r) - h(0, r)) / (2 * r) }, l = Math.hypot(n.x, 1, n.z); let y = -1e9; for (let k = 0; k < 4; k++) { const a = b.yaw + Math.PI / 4 + k * Math.PI / 2, x = Math.sin(a) * r, z = Math.cos(a) * r; y = Math.max(y, h(x, z) + n.x * x + n.z * z); } at.push({ x: b.x, y: y - 0.03, z: b.z, yaw: b.yaw, n: { x: n.x / l, y: 1 / l, z: n.z / l } }); }
    return { mesh, at, tris: geo.index ? geo.index.count / 3 : 0,
        set(L) { let c = 0; for (const { slot, k } of L) { const a = at[slot]; if (!a || c >= RING.n) continue; const u = 1 - Math.max(0, Math.min(1, k)), up = u * u * 160; _q.setFromUnitVectors(UP, _n.copy(a.n)).multiply(_r.setFromEuler(_e.set(0, a.yaw, 0))); mesh.setMatrixAt(c, _m.compose(_p.set(a.x + a.n.x * up, a.y + up, a.z + a.n.z * up), _q, _s)); sh.slope(c, up > 25 ? { x: 0, y: 1, z: 0 } : a.n); c++; } mesh.count = sh.mesh.count = c; mesh.visible = c > 0; sh.mesh.visible = c > 0 && L.every(q => q.k > 0.97); mesh.instanceMatrix.needsUpdate = true; },
        dispose() { mesh.removeFromParent(); sh.mesh.removeFromParent(); geo.dispose(); mat.dispose(); mesh.dispose(); sh.dispose(); } };
}
