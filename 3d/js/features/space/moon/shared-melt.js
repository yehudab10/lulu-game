// features/space/moon/shared-melt.js: 🫠 a whole person who isn't her, in as few draws and corners as it takes: every plain colored piece on the same bones (suit, box, face, hair) becomes one skinned mesh, and corners closer together
// than anybody sees from a few steps away become one corner. Colors keep their edges, the bones their weights. What has a picture on it, or can be looked through, stays as it is.
import * as THREE from "three";

/** Cell in metres (small things — eyes, a mouth — keep finer ones) */
export const CELL = { low: 0.068, medium: 0.042, high: 0.028 };
/** Most triangles of a whole person: a hairdo with more in it than the plain one is welded coarser until she costs no more than anybody else (eyes and mouth never) */
export const MOST = { low: 4200, medium: 6000, high: 7000 };
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1);
/** suit = orbit/suit.js' with its bubble out. → { mesh, red: Set of corners from the suit (for her color), tris: [before, after], dispose() } or null (another kind of body: then nothing is changed) */
export function* melt(obj, suit, tier) {
    const S = suit.mesh; if (!S || !S.isSkinnedMesh || !S.skeleton) return null; const cell = CELL[tier] || CELL.medium, L = [], sk = S.skeleton, same = o => o.isSkinnedMesh && (o.skeleton === sk || o.skeleton.bones[0] === sk.bones[0]);
    obj.traverseVisible(o => { if (!o.isMesh || Array.isArray(o.material) || o.name === "LookShadow") return; const m = o.material; if (m.map || m.transparent || m.isShaderMaterial) return; if (same(o) && (o === S || !o.material.userData.U)) L.push({ o, bone: -1 }); });
    if (suit.kit) for (const o of suit.kit.children) if (o.isMesh && !o.material.transparent && o.geometry.attributes.color) { const i = sk.bones.indexOf(suit.kit.parent); if (i >= 0) L.push({ o, bone: i }); }
    yield; let P, N, C, J, W, I, from, before; const most = MOST[tier] || MOST.medium;
    for (let wide = 1; wide < 3; wide *= 1.3) {
    P = []; N = []; C = []; J = []; W = []; I = []; from = []; before = 0; const K = new Map();
    for (const { o, bone } of L) {
        const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, j = g.attributes.skinIndex, w = g.attributes.skinWeight, own = o === S || bone >= 0, tint = o.material.color || WHITE; g.computeBoundingBox(); const b = g.boundingBox, big = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z), q = big < 0.11 ? cell * 0.42 : own ? cell : cell * 0.8 * wide, at = new Int32Array(p.count), id = L.findIndex(k => k.o === o);
        for (let i = 0; i < p.count; i++) {
            _v.fromBufferAttribute(p, i); _n.fromBufferAttribute(n, i); if (c) _c.setRGB(c.getX(i), c.getY(i), c.getZ(i)).multiply(tint); else _c.copy(tint); let bb = bone, bw = -1; if (bone < 0) for (let e = 0; e < 4; e++) { const x = w.getComponent(i, e); if (x > bw) { bw = x; bb = j.getComponent(i, e); } }
            const face = Math.abs(_n.y) > 0.8 ? 1 : 0, key = id + "|" + Math.round(_v.x / q) + "|" + Math.round(_v.y / q) + "|" + Math.round(_v.z / q) + "|" + _c.getHex() + "|" + bb + "|" + face; let k = K.get(key);
            if (k == null) { k = P.length / 3; K.set(key, k); P.push(0, 0, 0); N.push(0, 0, 0); C.push(_c.r, _c.g, _c.b); from.push({ n: 0, own }); if (bone >= 0) { J.push(bone, 0, 0, 0); W.push(1, 0, 0, 0); } else { for (let e = 0; e < 4; e++) { J.push(j.getComponent(i, e)); W.push(w.getComponent(i, e)); } } }
            const f = from[k]; f.n++; P[k * 3] += _v.x; P[k * 3 + 1] += _v.y; P[k * 3 + 2] += _v.z; N[k * 3] += _n.x; N[k * 3 + 1] += _n.y; N[k * 3 + 2] += _n.z; at[i] = k;
        }
        const ix = g.index ? g.index.array : null, m = ix ? ix.length : p.count, seen = new Set(); before += m / 3; for (let t = 0; t < m; t += 3) { const a = at[ix ? ix[t] : t], e = at[ix ? ix[t + 1] : t + 1], d = at[ix ? ix[t + 2] : t + 2]; if (a === e || e === d || a === d) continue; const lo = Math.min(a, e, d), key = lo === a ? a + "," + e + "," + d : lo === e ? e + "," + d + "," + a : d + "," + a + "," + e; if (seen.has(key)) continue; seen.add(key); I.push(a, e, d); } yield;
    }
    if (I.length / 3 <= most) break;
    }
    for (let k = 0; k < from.length; k++) { const f = from[k]; P[k * 3] /= f.n; P[k * 3 + 1] /= f.n; P[k * 3 + 2] /= f.n; _n.set(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]).normalize(); N[k * 3] = _n.x; N[k * 3 + 1] = _n.y; N[k * 3 + 2] = _n.z; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(J, 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(W, 4)); g.setIndex(I); yield;
    const mesh = new THREE.SkinnedMesh(g, S.material); Object.assign(mesh, { name: "Moon_whole", frustumCulled: false, castShadow: false, receiveShadow: false }); const home = S.parent; home.add(mesh); mesh.bind(sk, S.bindMatrix); // (out of the tree, not only hidden: core/warm.js would make shaders for them that nobody ever sees)
    const gone = L.map(k => k.o); obj.traverse(o => { if (o.name === "LookShadow" || (o.isMesh && !o.visible)) gone.push(o); }); for (const o of gone) if (o.parent) { o.visible = false; o.removeFromParent(); }
    return { mesh, own: from.map(f => f.own), tris: [before, I.length / 3], dispose() { mesh.removeFromParent(); g.dispose(); } };
}
