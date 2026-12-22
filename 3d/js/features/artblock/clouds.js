// features/artblock — painted clouds: the world's 16 low-poly ones become 16 cards (ONE draw, 32 triangles; the old: 400 each), in the same places, taking the
// hour's tint from the same shared material. They ease in as she nears the block, and out again.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
let C = null;
function picture() {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const g = cv.getContext("2d");
    for (let k = 0; k < 4; k++) {          // four clouds, 256 x 128 each: fat puffs on a flat foot, light on top, a lilac underside
        const ox = (k % 2) * 256, oy = (k >> 1) * 128; let a = k * 97 + 11; const R = () => (a = a * 16807 % 2147483647) / 2147483647, n = 7 + k % 2, P = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, r = 15 + 21 * (1 - u * u) + R() * 7; P.push([128 + u * 84 + R() * 8, 92 - r * 0.72 - (1 - u * u) * 8 * R(), r]); }
        const lay = (dx, dy, s, c) => { g.fillStyle = c; g.beginPath(); for (const [x, y, r] of P) { g.moveTo(ox + x + dx + r * s, oy + y + dy); g.arc(ox + x + dx, oy + y + dy, r * s, 0, 7); } g.fill(); };
        g.save(); g.beginPath(); g.rect(ox + 2, oy + 2, 252, 124); g.clip(); lay(0, 7, 1, "#c9c6e2"); g.beginPath(); g.roundRect(ox + 34, oy + 80, 188, 24, 12); g.fillStyle = "#c9c6e2"; g.fill(); lay(0, 2, 0.98, "#e6e6f4"); lay(-2, -3, 0.90, "#ffffff"); for (const [x, y, r] of P) { g.strokeStyle = "rgba(201,204,232,.55)"; g.lineWidth = 2.5; g.beginPath(); g.arc(ox + x, oy + y, r * 0.72, 0.5, 1.9); g.stroke(); } g.restore();
    }
    const d = g.getImageData(0, 0, 512, 256); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] === 0) { d.data[i] = 214; d.data[i + 1] = 214; d.data[i + 2] = 236; } g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function build(G) {
    const P = [], T = [], I = [], b = new THREE.Box3(), c = new THREE.Vector3(), s = new THREE.Vector3(), r = new THREE.Vector3(); G.children.forEach((m, i) => { m.geometry.computeBoundingBox(); b.copy(m.geometry.boundingBox); b.getCenter(c); b.getSize(s); const w = Math.max(s.x, s.z) * 0.62, h = w * 0.5, k = i % 4, f = i % 3 ? 1 : -1; r.set(-c.z, 0, c.x).normalize().multiplyScalar(f); const at = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(c.x + r.x * x * w, c.y + y * h, c.z + r.z * x * w); T.push((k % 2 + (x + 1) / 2 * 0.98 + 0.01) / 2, 1 - ((k >> 1) + (1 - y) / 2 * 0.98 + 0.01) / 2); } I.push(at, at + 1, at + 2, at, at + 2, at + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: picture(), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, opacity: 0 })); m.name = "artblock:clouds"; m.renderOrder = -4; m.frustumCulled = false; return m;
}
export function cloudsFrame(on, dt) {
    const W = ctx.world, G = W && W.clouds; if (!G) return; if (!C) { if (!on) return; const old = G.children.slice(); C = { G, old, mesh: build(G), k: 0, src: old[0].material }; G.add(C.mesh); }
    C.k = Math.max(0, Math.min(1, C.k + (on ? dt : -dt) / 1.2)); const m = C.mesh.material, s = C.src, hide = C.k >= 1; m.opacity = C.k * (s.transparent ? s.opacity : 1) * 0.96; for (const o of C.old) o.visible = !hide && C.k < 0.99; C.mesh.visible = C.k > 0;
    const li = ctx.lights, sun = li && li.sun ? li.sun.intensity : 1, hemi = li && li.hemi ? li.hemi.intensity : 1, lit = Math.min(1.15, 0.12 + (sun * 0.22 + hemi * 0.24)); m.color.copy(s.color).multiplyScalar(lit); m.color.r += s.emissive.r * s.emissiveIntensity * 0.35; m.color.g += s.emissive.g * s.emissiveIntensity * 0.35; m.color.b += s.emissive.b * s.emissiveIntensity * 0.35;
    if (!on && C.k <= 0) cloudsOff();
}
export function cloudsOff() { if (!C) return; for (const o of C.old) o.visible = true; C.mesh.removeFromParent(); C.mesh.geometry.dispose(); C.mesh.material.map.dispose(); C.mesh.material.dispose(); C = null; }
