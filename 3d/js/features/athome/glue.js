// features/athome/glue.js — SEVERAL THINGS THAT DON'T MOVE AGAINST EACH OTHER, DRAWN IN ONE GO. The things themselves stay where they are (who looks for them finds them), they just aren't drawn any more.
//     const g = glue(parent, [meshes])     the same kind of material, points of the same kind; parent: what they all move with · g.mesh · g.dispose(): each for itself again
//     glueAll(parent, roots, skip) → [g, …]     everything in there that can be drawn together, by itself
import * as THREE from "three";
const none = { mesh: null, dispose() {} }, count = m => (m.geometry.index || m.geometry.attributes.position || { count: 0 }).count;
export function glue(parent, list) {
    const L = list.filter(m => m && m.isMesh && !m.isInstancedMesh && count(m) && m.layers.isEnabled(0)); if (L.length < 2) return none;
    parent.updateWorldMatrix(true, true); const inv = parent.matrixWorld.clone().invert(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3(), names = Object.keys(L[0].geometry.attributes), size = names.map(k => L[0].geometry.attributes[k].itemSize), n = L.reduce((a, m) => a + count(m), 0), out = size.map(s => new Float32Array(n * s)); let at = 0;
    for (const m of L) { m.updateWorldMatrix(true, false); const q = m.geometry, ix = q.index, A = names.map(k => q.attributes[k]), c = count(m); M.multiplyMatrices(inv, m.matrixWorld); N.getNormalMatrix(M); const flip = M.determinant() < 0;
        for (let i = 0; i < c; i++) { const j = flip && i % 3 ? i - i % 3 + (3 - i % 3) : i, k = ix ? ix.getX(j) : j; names.forEach((w, a) => { const s = size[a], o = (at + i) * s; if (w === "position") v.fromBufferAttribute(A[a], k).applyMatrix4(M).toArray(out[a], o); else if (w === "normal") v.fromBufferAttribute(A[a], k).applyMatrix3(N).normalize().toArray(out[a], o); else for (let e = 0; e < s; e++) out[a][o + e] = A[a].getComponent(k, e); }); } at += c; }
    const g = new THREE.BufferGeometry(); names.forEach((k, i) => g.setAttribute(k, new THREE.BufferAttribute(out[i], size[i]))); const mesh = new THREE.Mesh(g, L[0].material); mesh.name = "Glue"; mesh.renderOrder = L[0].renderOrder; mesh.castShadow = L.some(m => m.castShadow); mesh.receiveShadow = L.some(m => m.receiveShadow); parent.add(mesh); for (const m of L) m.layers.disable(0);
    return { mesh, dispose() { g.dispose(); mesh.removeFromParent(); for (const m of L) m.layers.enable(0); } };
}
/** the same material, or two that look the same (every part makes its own wood); and points with the same things on them */
const kind = m => { const c = m.material, A = m.geometry.attributes; if (Array.isArray(c)) return null; const plain = c.isMeshStandardMaterial && c.vertexColors && !c.map && !c.transparent && !c.emissive.getHex() && c.onBeforeCompile === THREE.Material.prototype.onBeforeCompile; return (plain ? `wood ${c.roughness} ${c.metalness} ${c.side}` : c.uuid) + " " + m.renderOrder + " " + Object.keys(A).map(k => k + A[k].itemSize).join(); };
export function glueAll(parent, roots, skip = []) {
    const by = new Map(), empty = [], walk = q => { if (skip.includes(q) || skip.includes(q.name) || !q.visible) return; if (q.isMesh && !q.isInstancedMesh && !q.isSkinnedMesh && q.layers.isEnabled(0)) { if (!count(q)) { q.layers.disable(0); empty.push(q); } else { const k = kind(q); if (k) (by.get(k) || by.set(k, []).get(k)).push(q); } } q.children.forEach(walk); };
    roots.forEach(walk); const G = [...by.values()].filter(L => L.length > 1).map(L => glue(parent, L)); return [...G, { mesh: null, dispose() { empty.forEach(m => m.layers.enable(0)); } }];
}
