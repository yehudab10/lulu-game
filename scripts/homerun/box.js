// scripts/homerun/box.js — a list of boxes, balls and drums becomes one geometry with its colors in it (a color above 1 shines). [x, foot y, z, w, h, d, color, shine, turn about x] · ["o", x, y, z, r, color, shine] · ["c", x, foot y, z, r, h, color, shine]
import * as THREE from "three";
const C = new THREE.Color();
export function shape(parts) {
    const P = [], N = [], K = [], I = []; for (const p of parts) {
        const m = new THREE.Matrix4(); let g, c, s; if (p[0] === "o") { g = new THREE.IcosahedronGeometry(p[4], 1); m.setPosition(p[1], p[2], p[3]); c = p[5]; s = p[6]; } else if (p[0] === "c") { g = new THREE.CylinderGeometry(p[4], p[4], p[5], 10); m.setPosition(p[1], p[2] + p[5] / 2, p[3]); c = p[6]; s = p[7]; } else { g = new THREE.BoxGeometry(p[3], p[4], p[5]); m.makeRotationX(p[8] || 0); m.setPosition(p[0], p[1] + p[4] / 2, p[2]); c = p[6]; s = p[7]; }
        g.applyMatrix4(m); C.set(c).multiplyScalar(s || 1); const a = g.attributes.position, n = g.attributes.normal, b = P.length / 3; for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(C.r, C.g, C.b); } if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < a.count; i++) I.push(b + i); g.dispose();
    }
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(K, 3)); o.setIndex(I); return o;
}
/** a soft light: one plane that always faces the lens, many times, added to the picture */
export function glows(n) {
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.18, "rgba(255,255,255,.62)"); q.addColorStop(0.5, "rgba(255,255,255,.13)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }), n); m.frustumCulled = false; m.count = 0; m.renderOrder = 4; m.setColorAt(0, C.set("#fff")); const M = new THREE.Matrix4(), s = new THREE.Vector3(), p = new THREE.Vector3();
    return { mesh: m, clear() { m.count = 0; }, put(x, y, z, size, color, cam) { if (m.count >= n) return; m.setMatrixAt(m.count, M.compose(p.set(x, y, z), cam.quaternion, s.setScalar(size))); m.setColorAt(m.count++, color); }, done() { m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }, free() { t.dispose(); m.geometry.dispose(); m.material.dispose(); m.dispose(); } };
}
export const paint = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
