// features/athome/bighand.js — LULU'S RIGHT HAND, SEEN FROM VERY NEAR (5.7; docs/next/home/board.md 3). Her own has a few dozen corners, which is plenty for a cup and nothing for a picture that's all hand. This one's
// round all over, with fingernails, in her own skin color, and it holds something thin between thumb and forefinger. It sits on her own wrist, so her own arm carries it, in her own sleeve.
//     const H = bigHand(L, own)      H.at: an Object3D where the two fingertips meet (whatever she holds hangs on it) · H.free(): her own hand's back
// How: a few rounded rods and a palm, melted together (a distance to all of them, the skin's where it's nothing), once, when the scene is made. About 5,000 triangles.
import * as THREE from "three";
const V = THREE.Vector3, HAND = /^(handR|(fg|ix|th)R\d)$/;
// every place in: along the fingers · toward the thumb · out of the palm (meters, from the wrist)
const F = [
    { r: [0.0083, 0.0080, 0.0076, 0.0070], p: [[0.056, 0.0205, -0.001], [0.0905, 0.0215, -0.0035], [0.1085, 0.0180, 0.0095], [0.1060, 0.0150, 0.0235]] },
    { r: [0.0085, 0.0081, 0.0077, 0.0071], p: [[0.060, 0.0050, -0.003], [0.0960, 0.0035, 0.0010], [0.1150, 0.0020, 0.0160], [0.1165, 0.0000, 0.0325]] },
    { r: [0.0082, 0.0078, 0.0074, 0.0068], p: [[0.057, -0.0105, -0.002], [0.0900, -0.0140, 0.0060], [0.1050, -0.0165, 0.0220], [0.1030, -0.0175, 0.0375]] },
    { r: [0.0073, 0.0069, 0.0065, 0.0060], p: [[0.049, -0.0240, 0.001], [0.0750, -0.0300, 0.0090], [0.0880, -0.0330, 0.0220], [0.0875, -0.0340, 0.0350]] },
    { r: [0.0140, 0.0112, 0.0098, 0.0086], p: [[0.016, 0.0160, 0.008], [0.0480, 0.0340, 0.0250], [0.0790, 0.0290, 0.0400], [0.1000, 0.0165, 0.0425]] },
];
/** Where the two fingertips meet */
export const MEET = [0.1035, 0.0155, 0.0335];
const mix = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
function rod(x, y, z, a, b, r, s) { const X = b[0] - a[0], Y = b[1] - a[1], Z = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = Math.min(1, Math.max(0, (px * X + py * Y + pz * Z) / (X * X + Y * Y + Z * Z))); return Math.hypot(px - X * h, py - Y * h, pz - Z * h) - (r + (s - r) * h); }
function skin(x, y, z) {
    let d = 1e9; for (const f of F) { let q = 1e9; for (let i = 0; i < 3; i++) q = mix(q, rod(x, y, z, f.p[i], f.p[i + 1], f.r[i], f.r[i + 1]), 0.003); d = mix(d, q, 0.0025); }
    // the palm: from the wrist to the four knuckles, flat; the ball of the thumb
    let p = 1e9; for (let i = 0; i < 4; i++) p = mix(p, rod(x, y, z, [0.012, 0.010 - i * 0.0068, 0.0005], F[i].p[0], 0.0142, 0.0112), 0.010); p = mix(p, rod(x, y, z, [0.010, 0.012, 0.010], [0.040, 0.026, 0.019], 0.0135, 0.0115), 0.010);
    const w = Math.hypot((y + 0.001) / 1.18, z * 1.06) - 0.0168, a = Math.max(w, x - 0.012, -0.060 - x); return mix(mix(p, a, 0.012), d, 0.0085);
}
/** The skin where the distance is nothing, as a net of small squares */
function net(cell) {
    const lo = [-0.062, -0.050, -0.022], hi = [0.130, 0.050, 0.058], n = lo.map((l, i) => Math.ceil((hi[i] - l) / cell) + 1), at = (i, j, k) => i + n[0] * (j + n[1] * k), D = new Float32Array(n[0] * n[1] * n[2]); for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) D[at(i, j, k)] = skin(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
    const id = new Int32Array(D.length).fill(-1), P = [], ix = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
        const c = []; let m = 0; for (let q = 0; q < 8; q++) { c[q] = D[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (c[q] < 0) m++; } if (!m || m === 8) continue; let x = 0, y = 0, z = 0, w = 0; for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; w++; }
        id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / w) * cell, lo[1] + (j + y / w) * cell, lo[2] + (k + z / w) * cell);
    }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) ix.push(a, b, c, a, c, d); else ix.push(a, c, b, a, d, c); };
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const s = D[at(i, j, k)] < 0; if (s !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s); if (s !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s); if (s !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s); }
    const N = new Float32Array(P.length), e = 0.0008; for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]], a = skin(x + e, y, z) - skin(x - e, y, z), b = skin(x, y + e, z) - skin(x, y - e, z), c = skin(x, y, z + e) - skin(x, y, z - e), l = Math.hypot(a, b, c) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex(ix); return g;
}
/** A fingernail on the back of a fingertip: a small shell, a little arched */
function nail(f, own, mat, thumb) {
    const a = new V(...f.p[2]), b = new V(...f.p[3]), z = b.clone().sub(a).normalize(), r = f.r[3], out = a.clone().sub(new V(...f.p[1])); /* (away from the way it bends) */ let up = out.addScaledVector(z, -out.dot(z)).normalize(); if (thumb) up = new V(0.2, 0.55, 0.62).addScaledVector(z, -new V(0.2, 0.55, 0.62).dot(z)).normalize();
    const m = new THREE.Mesh(own(new THREE.SphereGeometry(1, 20, 14)), mat), x = up.clone().cross(z).normalize(); m.matrixAutoUpdate = false; m.matrix.makeBasis(x.multiplyScalar(r * 0.74), up.clone().multiplyScalar(r * 0.42), z.clone().multiplyScalar(r * 1.02)).setPosition(b.addScaledVector(up, r * 0.70).addScaledVector(z, r * 0.12)); return m;
}
let shape = null;
export function bigHand(L, own, { cell = 0.0026 } = {}) {
    const g = new THREE.Group(), B = L.B.handR, s = shape || (shape = net(cell)), col = new THREE.Color().setRGB(0.6396, 0.3669, 0.2496), mat = own(new THREE.MeshStandardMaterial({ color: col, roughness: 0.62 })), pink = own(new THREE.MeshStandardMaterial({ color: "#EE8FA6", roughness: 0.28 })); g.name = "BigHand";
    // (her bones rest unturned: the arm goes down and out at forty degrees, the palm looks at her, the thumb's in front)
    const a = new V(-0.6428, -0.7660, 0), t = new V(0, 0, 1), p = new V(0.7660, -0.6428, 0); g.matrixAutoUpdate = false; g.matrix.makeBasis(a, t, p);
    const m = new THREE.Mesh(s, mat); m.frustumCulled = false; g.add(m); F.forEach((f, i) => { const q = nail(f, own, pink, i === 4); q.frustumCulled = false; g.add(q); }); const at = new THREE.Object3D(); at.position.set(...MEET); g.add(at); B.add(g);
    // her own hand's put away
    const b = L.bodyMesh, was = b.geometry, J = was.attributes.skinIndex, W = was.attributes.skinWeight, on = b.skeleton.bones.map(q => HAND.test(q.name)), bad = i => { let w = 0, all = 0; for (let k = 0; k < 4; k++) { const x = W.getComponent(i, k); all += x; if (on[J.getComponent(i, k)]) w += x; } return w > all * 0.5; }, ix = [], I = was.index; for (let i = 0; i < I.count; i += 3) { const q = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]; if (!q.every(bad)) ix.push(...q); }
    const n = new THREE.BufferGeometry(); for (const k in was.attributes) n.setAttribute(k, was.attributes[k]); n.boundingSphere = was.boundingSphere; n.setIndex(ix); b.geometry = n;
    return { g, at, mat, mesh: m, tris: s.index.count / 3, free() { if (b.geometry === n) b.geometry = was; n.setIndex(null); g.removeFromParent(); } };
}
