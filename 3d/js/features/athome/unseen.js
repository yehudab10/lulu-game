// features/athome/unseen.js — WHAT NOBODY CAN SEE ISN'T DRAWN (LOW): out of something that stands still goes every triangle that looks away from the lens wherever the lens ever is, or that lies where the window never shows it. It's worked out, not guessed: the picture stays the same (homeline2.js draws every one both ways and compares them, dot by dot; only the single dots of street that used to shine through the seams of the walls are gone).
//     const U = unseen([mesh …], { views: { name: [[x, y, z], [x, y, z]] … }, hole, lift })     views: two corners of a box the lens doesn't leave, in the world; one box for the whole scene, or one for every place it stands at · hole: [x0, x1, y0, y1, z]: the opening it's seen through (none: only what looks away) · lift: so much higher it may stand than its points say (ground.js lifts it on the graphics card)
//     U.sees(name)     from there now · U.whole(true | false, name)     everything again, and back (for the tests; of one mesh only, by its name)
// The points stay where they are, only the list of triangles gets shorter: whoever moves or paints points goes on doing so.
import * as THREE from "three";
/** so far past the edge, and so far turned away, it has to be */
const PAD = 0.12, SLANT = 0.05;
export function unseen(meshes, { views, hole = null, lift = 0 }) {
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3(), T = [a, b, c], list = []; let now = Object.keys(views)[0], all = false;
    const boxes = Object.entries(views).map(([name, [lo, hi]]) => { const E = []; for (let i = 0; i < 8; i++) E.push([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]); return [name, E]; });
    // beside the opening: seen from there, past its edge (k: 0 x, 1 y; s: which side). Along a straight line, so the corners of the box are enough
    const past = (E, k, edge, s, up) => E.every(e => T.every(p => { const q = k ? p.y + up : p.x, w = e[k] + (edge + s * PAD - e[k]) * (e[2] - p.z) / (e[2] - hole[4]); return s * (q - w) > 0; }));
    for (const m of meshes) {
        if (!m || !m.geometry || m.isInstancedMesh || m.geometry.groups.length || m.geometry.drawRange.count !== Infinity) continue; const g = m.geometry, P = g.attributes.position, was = g.index, N = was ? was.count : P.count, both = m.material.side === THREE.DoubleSide, ask = g.attributes.aAsk, out = boxes.map(() => []); m.updateWorldMatrix(true, false); const M = m.matrixWorld;
        for (let i = 0; i < N; i += 3) {
            const I = [0, 1, 2].map(j => (was ? was.getX(i + j) : i + j)); T.forEach((p, j) => p.fromBufferAttribute(P, I[j]).applyMatrix4(M)); n.subVectors(b, a).cross(d.subVectors(c, a)); const l = n.length(); if (l > 1e-12) n.divideScalar(l);
            // (a wall whose foot goes down with the ground while its top stays with the house can turn round: it isn't asked which way it looks)
            const turns = both || l <= 1e-12 || (ask && (ask.getZ(I[0]) !== ask.getZ(I[1]) || ask.getZ(I[0]) !== ask.getZ(I[2]))), behind = hole && T.every(p => p.z < hole[4] - 0.01);
            boxes.forEach(([, E], j) => {
                const away = !turns && E.every(e => [0, lift].every(u => { d.set(e[0] - a.x, e[1] - a.y - u, e[2] - a.z); return n.dot(d) < -SLANT * d.length(); }));
                if (away || (behind && (past(E, 0, hole[0], -1, 0) || past(E, 0, hole[1], 1, 0) || past(E, 1, hole[2], -1, lift) || past(E, 1, hole[3], 1, 0)))) return; out[j].push(...I);
            });
        }
        list.push({ g, was, name: m.name, less: Object.fromEntries(boxes.map(([name], j) => [name, out[j].length === N ? was : new THREE.BufferAttribute(P.count > 65535 ? new Uint32Array(out[j]) : new Uint16Array(out[j]), 1)])) });
    }
    const puts = only => { for (const q of list) if (!only || q.name === only) q.g.setIndex(all ? q.was : q.less[now]); };
    const U = { sees(name) { if (name !== now && views[name]) { now = name; puts(); } return U; }, whole(on, only) { all = on; puts(only); all = false; return U; }, get names() { return list.map(q => [q.name, (q.was || q.g.attributes.position).count / 3, ...Object.values(q.less).map(l => (l || q.g.attributes.position).count / 3)]); } }; puts(); return U;
}
