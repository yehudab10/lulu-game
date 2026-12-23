// features/lulu/cape.js — THE SALON'S CAPE ON THE NEW LULU: the salon's own is a stiff cone, and her skirt (or her coat) came through it where her knees are. This one is laid over what she has on:
// round her neck, straight to the farthest thing under it on every side (her lap, her knees), and down from there. Her arms stay out, as ever, and her hands
// rest on it. Laid once, when she sits; it hangs on her body after that.
import * as THREE from "three";
const COLS = 48, ROWS = 16, LONG = 0.80, NECK = 0.105, AIR = 0.034, BINS = 40, SEAT = [0.30, 0.28], ARMS = [4, 9], _v = new THREE.Vector3(), _m = new THREE.Matrix4();          // (bones 5…8 are her arms: person.js' order)
/** cape: the salon's prop on her body (its cone's mesh gets the new shape) → true, or false: she isn't dressed yet */
export function drapeCape(p, cape) {
    const d = p.doll, geo = d && d.look && d.g && d.g.geo; if (!geo) return false; let cone = null; cape.traverse(o => { if (o.isMesh && o.material && o.material.name === "Cape") cone = o; }); if (!cone) return false;
    p.obj.updateWorldMatrix(true, true); cape.updateWorldMatrix(true, true); d.mesh.skeleton.update(); _m.copy(cape.matrixWorld).invert().multiply(d.mesh.matrixWorld);
    const far = Array.from({ length: COLS }, () => new Float32Array(BINS)), A = geo.attributes, J = A.skinIndex, used = new Set(geo.index.array);
    for (const i of used) {
        const b = J.getX(i); if (b > ARMS[0] && b < ARMS[1]) continue; _v.fromBufferAttribute(A.position, i); d.mesh.applyBoneTransform(i, _v); _v.applyMatrix4(_m); const k = Math.floor(-_v.y / LONG * BINS); if (k < 3 || k >= BINS) continue;          // (her head and hair are above it)
        const r = Math.hypot(_v.x, _v.z), a = (Math.atan2(_v.x, _v.z) / (Math.PI * 2) + 1) * COLS, w = Math.max(1, Math.round(0.05 / Math.max(0.1, r) / (Math.PI * 2) * COLS)); for (let q = -w; q <= w; q++) { const c = (Math.round(a) + q + COLS) % COLS; if (r > far[c][k]) far[c][k] = r; }
    }
    // (the chair's seat, under her: nothing else would keep the cloth clear of its corners)
    for (let c = 0; c < COLS; c++) { const a = c / COLS * Math.PI * 2, r = Math.min(SEAT[0] / Math.max(1e-3, Math.abs(Math.sin(a))), SEAT[1] / Math.max(1e-3, Math.abs(Math.cos(a)))); for (let k = Math.floor(BINS * 0.62); k < BINS; k++) far[c][k] = Math.max(far[c][k], r); }
    // each side: a cloth held at the neck and pulled over the bumps (the hull of what is under it), never coming in again further down
    const R = far.map(f => { const H = [[0, NECK]]; let top = 0; for (let k = 0; k < BINS; k++) { top = Math.max(top, f[k] ? f[k] + AIR : 0); const q = [(k + 0.5) / BINS, Math.max(top, NECK + 0.26 * (k / BINS))]; while (H.length > 1 && (H.at(-1)[1] - H.at(-2)[1]) * (q[0] - H.at(-2)[0]) <= (q[1] - H.at(-2)[1]) * (H.at(-1)[0] - H.at(-2)[0])) H.pop(); H.push(q); } let i = 0; return Array.from({ length: ROWS + 1 }, (_, j) => { const t = j / ROWS; while (i < H.length - 2 && H[i + 1][0] < t) i++; const [a, b] = [H[i], H[i + 1]]; return a[1] + (b[1] - a[1]) * Math.min(1, (t - a[0]) / (b[0] - a[0])); }); });
    const P = [], I = []; for (let j = 0; j <= ROWS; j++) for (let c = 0; c <= COLS; c++) { const at = q => R[(c + q + COLS) % COLS][j], t = j / ROWS, a = c / COLS * Math.PI * 2, r = Math.max(at(0), (at(-2) + 2 * at(-1) + 2 * at(0) + 2 * at(1) + at(2)) / 8) + 0.016 * t * t * (1 + Math.cos(a * 10)); P.push(Math.sin(a) * r, -t * LONG, Math.cos(a) * r); if (j && c) { const w = COLS + 1, q = j * w + c; I.push(q - w - 1, q - 1, q, q - w - 1, q, q - w); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= ROWS; j++) { const a = j * (COLS + 1), b = a + COLS; _v.fromBufferAttribute(N, a).add(new THREE.Vector3().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, _v.x, _v.y, _v.z); N.setXYZ(b, _v.x, _v.y, _v.z); }
    // (the cone may sit turned or moved in the prop: the new shape is in the prop's own metres)
    cone.updateWorldMatrix(true, false); g.applyMatrix4(_m.copy(cone.matrixWorld).invert().multiply(cape.matrixWorld)); if (cone.userData.draped) cone.geometry.dispose(); else { cone.material = cone.material.clone(); cone.material.side = THREE.DoubleSide; cone.material.shadowSide = THREE.BackSide; }          /* (its own shade fell on it in specks) */ cone.userData.draped = true; cone.geometry = g;
    const on = (c, j) => _v.fromArray(P, (j * (COLS + 1) + (c + COLS) % COLS) * 3).clone(); cape.userData.hands = [5, -5].map(c => { const q = on(c, 9), r = Math.hypot(q.x, q.z); return q.multiply(new THREE.Vector3((r + 0.03) / r, 1, (r + 0.03) / r)).add(new THREE.Vector3(0, 0.02, 0)); }); return true;
}
const H = [{ left: true, lean: 0 }, { left: false, lean: 0 }];
/** …after her update: her hands on the cape, on her lap, as far as `w` says (0 = where her pose has them) */
export function restHands(p, cape, w) { const L = cape.userData.hands; if (!L || !(w > 0)) return; cape.updateWorldMatrix(true, false); H.forEach((h, i) => { _v.copy(L[i]).applyMatrix4(cape.matrixWorld); h.x = _v.x; h.y = _v.y; h.z = _v.z; h.w = w; p.reachOut(h); }); p.snap(); }
