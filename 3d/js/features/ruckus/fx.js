// features/ruckus — ✨ what a hit throws about: stars / feathers / dust from the world's own particle pool, the big word, and the birds
// round a head (one little instanced mesh for all of them, hidden when nobody's seeing any).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { floater } from "../foot/bubbles.js";
import { PAL } from "./data.js";

const r = (a, b) => a + Math.random() * (b - a);
const puff = (x, y, z, vx, vy, vz, s, l, c) => { const fx = ctx.car && ctx.car.fx; if (fx && fx.emit && !ctx.skipping) fx.emit(x, y, z, vx, vy, vz, s, l, c); };
export function burst(x, y, z, pal, n, v, size = 0.5, life = 0.7, up = 1) {
    const P = PAL[pal] || PAL.star;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = v * r(0.4, 1); puff(x, y, z, Math.cos(a) * s, up * r(0.2, 1.4) * v * 0.4, Math.sin(a) * s, size * r(0.6, 1.3), life * r(0.6, 1.2), P[i % P.length]); }
}
/** A flat ring of dust where somebody lands. */
export function ring(x, z, n, v) { for (let i = 0; i < n; i++) { const a = i / n * 6.283; puff(x + Math.cos(a) * 0.3, 0.12, z + Math.sin(a) * 0.3, Math.cos(a) * v, r(0.2, 0.7), Math.sin(a) * v, r(0.5, 0.9), r(0.4, 0.7), PAL.dust[i % 3]); } }
export function word(x, y, z, text, big) { try { floater(new THREE.Vector3(x, 0, z), text, big ? "#FFD54F" : "#FFF3C4", big ? 1.15 : 0.8, y); } catch (e) { /* no layer */ } }

// ── the birds ────────────────────────────────────────────────────────────
const MAX = 24, PER = 3;
let mesh = null, on = [];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function geo() {
    // a round body, a head, a beak, two wings: 60-odd triangles, painted by vertex
    const parts = [[new THREE.IcosahedronGeometry(0.075, 1), [1, 0.86, 0.25], [0, 0, 0], [0.9, 0.85, 1.15]], [new THREE.IcosahedronGeometry(0.052, 0), [1, 0.9, 0.35], [0, 0.065, 0.065]],
        [new THREE.ConeGeometry(0.022, 0.055, 5), [1, 0.5, 0.12], [0, 0.06, 0.13], null, 1.57], [new THREE.BoxGeometry(0.1, 0.012, 0.07), [0.98, 0.72, 0.16], [0.09, 0.03, -0.01]], [new THREE.BoxGeometry(0.1, 0.012, 0.07), [0.98, 0.72, 0.16], [-0.09, 0.03, -0.01]]];
    const pos = [], nor = [], col = [];
    for (const [g0, c, t, sc, rx] of parts) {
        const g = g0.index ? g0.toNonIndexed() : g0;
        if (sc) g.scale(sc[0], sc[1], sc[2]); if (rx) g.rotateX(rx); g.translate(t[0], t[1], t[2]); g.computeVertexNormals();
        pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
        for (let i = 0; i < g.attributes.position.count; i++) col.push(...c);
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    return G;
}
/** Birds round the head at (at() → {x, y, z}) for `secs`. */
export function birds(at, secs) {
    if (!mesh) { mesh = new THREE.InstancedMesh(geo(), new THREE.MeshLambertMaterial({ vertexColors: true }), MAX); mesh.frustumCulled = false; mesh.count = 0; mesh.name = "ruckusBirds"; }
    if (!mesh.parent) ctx.scene.add(mesh);
    if (on.length * PER >= MAX) on.shift();
    on.push({ at, t: 0, T: secs, ph: Math.random() * 6 });
}
export const birdsOut = () => on.length;
export function tickBirds(dt) {
    if (!on.length) { if (mesh && mesh.visible) { mesh.visible = false; mesh.count = 0; } return; }
    let n = 0;
    for (let i = on.length - 1; i >= 0; i--) if ((on[i].t += dt) >= on[i].T) on.splice(i, 1);
    for (const b of on) {
        const c = b.at(), k = Math.min(1, b.t * 5, (b.T - b.t) * 4);
        for (let j = 0; j < PER; j++) {
            const a = b.ph + b.t * 5.2 + j * 6.283 / PER, R = 0.36;
            _m.compose(_p.set(c.x + Math.cos(a) * R, c.y + Math.sin(b.t * 9 + j * 2) * 0.05, c.z + Math.sin(a) * R), _q.setFromEuler(_e.set(0, -a, Math.sin(b.t * 30 + j) * 0.35)), _s.setScalar(k * 1.25));
            mesh.setMatrixAt(n++, _m);
        }
    }
    mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true;
}
export function clearFx() { on = []; if (mesh) { mesh.count = 0; mesh.visible = false; if (mesh.parent) mesh.parent.remove(mesh); } }
