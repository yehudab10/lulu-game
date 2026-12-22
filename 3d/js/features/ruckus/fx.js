// features/ruckus — ✨ what a hit throws about: stars / feathers / dust from the world's own particle pool, the big word, and the birds
// round a head (one little instanced mesh for all of them, hidden when nobody's seeing any).
import * as THREE from "three";
import { ctx, css } from "../../core/ctx.js";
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
// the big word: drawn like a comic's, on its own burst (the bubbles layer places it; a pop, a wobble, gone)
const BURST = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120" preserveAspectRatio="none"><path d="M100 4l14 20 26-16 2 24 34-8-14 22 34 6-26 16 24 18-34 0 8 22-32-10-6 20-24-16-20 14-8-20-32 10 6-22-36 0 24-18-26-14 34-8-16-20 34 6 4-24 24 16z" fill="#E53935" stroke="#4A1512" stroke-width="4" stroke-linejoin="round"/></svg>`);
css("ruckusWord", `.ffloat.rk { opacity: 1 !important; font: 900 40px/1 var(--font); } .ffloat.rk > * { display: inline-block; }
.ffloat.rk { color: #FFF176 !important; -webkit-text-stroke: 7px #4A1512; paint-order: stroke fill; padding: 34px 44px; background: url('${BURST}') center / 100% 100% no-repeat; animation: rkPop .85s cubic-bezier(.2, 1.6, .4, 1) both; }
.ffloat.rk.sm { background: none; font-size: 25px; padding: 0; -webkit-text-stroke-width: 5px; color: #FFF8E1 !important; }
@keyframes rkPop { 0% { scale: .2; rotate: -14deg; } 14% { scale: 1.25; rotate: -9deg; } 26% { scale: 1; rotate: -6deg; } 82% { scale: 1; rotate: -4deg; } 100% { scale: 0; rotate: 8deg; } }
@media (max-width: 520px) { .ffloat.rk { font-size: 32px; padding: 28px 34px; } } @media (prefers-reduced-motion: reduce) { .ffloat.rk { animation: none; } }`);
export function word(x, y, z, text, big) {
    if (ctx.skipping) return;
    try { floater(new THREE.Vector3(x, 0, z), text, "#FFF176", big ? 0.85 : 0.7, y); const all = document.querySelectorAll(".ffloat"), el = all[all.length - 1]; if (el) el.classList.add("rk", big ? "big" : "sm"); } catch (e) { /* no layer */ }
}

// ── stars you can count: little solid ones that fly, spin and drop (one instanced mesh, hidden when none are out) ──
const NS = 56; let smesh = null; const stars = [];
function starGeo() {
    const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 0.314, q = i % 2 ? 0.5 : 0.22; sh[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false }); g.translate(0, 0, -0.07); return g;
}
export function starBurst(x, y, z, n, v, pal = "star", flat = 1, dx = 0, dz = 0) {
    if (ctx.skipping) return;
    if (!smesh) { smesh = new THREE.InstancedMesh(starGeo(), new THREE.MeshBasicMaterial({ color: 0xffffff }), NS); smesh.frustumCulled = false; smesh.count = 0; smesh.name = "ruckusStars"; smesh.setColorAt(0, new THREE.Color(1, 1, 1)); }
    if (!smesh.parent) ctx.scene.add(smesh);
    const P = PAL[pal] || PAL.star;
    for (let i = 0; i < n; i++) {
        if (stars.length >= NS) stars.shift();
        const a = Math.random() * 6.283, u = r(-0.3, 1), q = v * r(0.55, 1);
        stars.push({ x, y, z, vx: Math.cos(a) * q + dx * v * 0.6, vy: u * q + 1.5, vz: Math.sin(a) * q + dz * v * 0.6, t: 0, T: r(0.45, 0.85), s: r(0.16, 0.36), f: flat, r: Math.random() * 6, w: r(-14, 14), c: P[i % P.length] });
    }
}
export function tickStars(dt) {
    if (!stars.length) { if (smesh && smesh.visible) { smesh.visible = false; smesh.count = 0; } return; }
    let n = 0; const cam = ctx.camera;
    for (let i = stars.length - 1; i >= 0; i--) { const s = stars[i]; if ((s.t += dt) >= s.T) { stars.splice(i, 1); continue; } s.vy -= 9 * s.f * dt; s.x += s.vx * dt; s.y = Math.max(0.1, s.y + s.vy * dt); s.z += s.vz * dt; s.vx *= 1 - dt * 1.8; s.vz *= 1 - dt * 1.8; s.r += s.w * dt; }
    for (const s of stars) {
        const k = s.t / s.T, z = s.s * Math.min(1, k * 9) * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1);
        _q.copy(cam.quaternion).multiply(_q2.setFromAxisAngle(_z, s.r)); _m.compose(_p.set(s.x, s.y, s.z), _q, _s.set(z * (s.f < 0.6 ? 0.45 : 1), z, z)); smesh.setMatrixAt(n, _m); smesh.setColorAt(n++, _c.setRGB(s.c[0], s.c[1], s.c[2]));
    }
    smesh.count = n; smesh.visible = n > 0; smesh.instanceMatrix.needsUpdate = true; if (smesh.instanceColor) smesh.instanceColor.needsUpdate = true;
}
export const starsOut = () => stars.length;
const _q2 = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), _c = new THREE.Color();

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
export function clearFx() { on = []; stars.length = 0; if (smesh) { smesh.count = 0; smesh.visible = false; if (smesh.parent) smesh.parent.remove(smesh); } if (mesh) { mesh.count = 0; mesh.visible = false; if (mesh.parent) mesh.parent.remove(mesh); } }
