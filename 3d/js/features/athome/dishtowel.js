// features/athome/dishtowel.js — LULU'S DISH TOWEL OVER THE KUGEL (chapter 5: 5.6 lastbutton.js, 5.7 smalltable.js): mustard yellow with small rose dots. const T = towel(own): T.obj (its origin is the pan's foot), T.lay(k): 0 a folded bit of cloth … 1 it lies over the pan and hangs down all round.
import * as THREE from "three";
import { pic } from "./front.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), N = 26, S = 0.50;
export function towel(own) {
    const g = own(new THREE.PlaneGeometry(S, S * 0.86, N, N).rotateX(-Math.PI / 2)), P = g.attributes.position, A = P.array.slice(), m = new THREE.Mesh(g, own(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95, map: own(pic(256, 256, (x, w, h) => { x.fillStyle = "#e3ab3c"; x.fillRect(0, 0, w, h); x.fillStyle = "#c65a63"; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { x.beginPath(); x.arc((i + (j % 2) / 2 + 0.25) * w / 10, (j + 0.5) * h / 10, 4.2, 0, 7); x.fill(); } })) }))); m.name = "DishTowel"; m.castShadow = true;
    const lay = k => {
        for (let i = 0; i < P.count; i++) { const x = A[i * 3], z = A[i * 3 + 2], r = Math.hypot(x, z), a = Math.atan2(z, x), over = Math.max(0, r - 0.150), R = 0.150 + over * 0.36, q = r > 0.150 ? R / r : 1, y = 0.116 - 0.010 * cl(r / 0.15) + 0.002 * Math.sin(x * 60) * Math.cos(z * 47) - over * 0.88 + cl(over / 0.05) * 0.010 * Math.sin(a * 9 + 1), f = 1 + cl(over / 0.05) * 0.055 * Math.sin(a * 9); P.setXYZ(i, x * (0.30 + (q * f - 0.30) * k), y * k + 0.012 * (1 - k) + (1 - k) * 0.004 * Math.sin(x * 90), z * (0.22 + (q * f - 0.22) * k)); }
        P.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    }; lay(1); return { obj: m, lay };
}
