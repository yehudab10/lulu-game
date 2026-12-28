// features/story/look/shoes.js — sandals on somebody's own feet: a sole cut after the foot that stands on it, a band over the instep and one round the heel. They hang on the two foot bones, so they walk, sit and kneel with them.
//   const s = sandals(actor, "#8a6c3e"); s.obj (for dress), s.show(true), s.dispose()
import * as THREE from "three";
const hull = P => { P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = L => { const o = []; for (const p of L) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...half(P), ...half([...P].reverse())]; };
/** a band over the points of a slice: from one side of the sole over the top to the other. P = [x, y] of the skin there, z0..z1 = where it lies */
function band(P, z0, z1, off) {
    const over = hull(P.map(p => [...p])).filter(p => p[1] > 0.004).sort((a, b) => a[0] - b[0]); if (over.length < 2) return null; const l = over[0], r = over.at(-1), line = [[l[0] - off, 0.002], ...over.filter(p => p[1] >= Math.min(l[1], r[1]) - 0.004).map(p => [p[0] + Math.sign(p[0] - (l[0] + r[0]) / 2) * off, p[1] + off]), [r[0] + off, 0.002]], V = [], I = [];
    line.forEach(([x, y], i) => { V.push(x, y, z0, x, y, z1); if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function sandals(actor, color = "#9a7a48", strap = "#6b4c2c") {
    const p = actor.p, g = p.g, pos = g.attributes.pos4, bones = p.bones, sole = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }), tie = new THREE.MeshStandardMaterial({ color: strap, side: THREE.DoubleSide }), all = [];
    for (const n of ["footL", "footR"]) {
        const B = bones[n], at = B.userData.at, pts = []; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) / 15000 - at.x, y = pos.getY(i) / 15000, z = pos.getZ(i) / 15000 - at.z; if (Math.round(pos.getW(i)) === 0 && y < 0.1 && Math.abs(x) < 0.09 && Math.abs(z) < 0.26) pts.push([x, y, z]); }
        if (pts.length < 12) continue; const o = new THREE.Group(); o.position.y = -at.y; o.visible = false;
        // the sole: the foot's print, a finger's breadth wider
        const print = hull(pts.filter(q => q[1] < 0.035).map(q => [q[0], q[2]])), cx = print.reduce((s, q) => s + q[0], 0) / print.length, cz = print.reduce((s, q) => s + q[1], 0) / print.length, wide = print.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz) || 1; return new THREE.Vector2(x + (x - cx) / l * 0.008, -(z + (z - cz) / l * 0.008)); }), e = new THREE.ExtrudeGeometry(new THREE.Shape(wide), { depth: 0.013, bevelEnabled: false, steps: 1 }); e.rotateX(-Math.PI / 2); e.translate(0, -0.004, 0); o.add(new THREE.Mesh(e, sole));
        const z0 = Math.min(...pts.filter(q => q[1] < 0.035).map(q => q[2])), z1 = Math.max(...pts.map(q => q[2])), L = z1 - z0; for (const t of [0.5, 0.7]) { const z = z0 + L * t, cut = pts.filter(q => Math.abs(q[2] - z) < 0.02).map(q => [q[0], q[1]]), b = cut.length > 4 && band(cut, z - 0.009, z + 0.009, 0.0065); if (b) o.add(new THREE.Mesh(b, tie)); }
        B.add(o); all.push(o);
    }
    return { objs: all, show(on) { for (const o of all) o.visible = on; }, dispose() { for (const o of all) { o.removeFromParent(); o.traverse(m => m.geometry && m.geometry.dispose()); } } };
}
