// features/artblock — lift today's pieces off the block WITHOUT touching the town's files: every merged cluster keeps its own
// geometry; only its INDEX is swapped for one without the triangles that stand inside the given places. TODAY puts it back.
import * as THREE from "three";
import { reindexed } from "../town/detail.js";
/** meshes: merged town meshes (town-local). inside(x, y, z) → true (all three corners) = take it away.
 *  `inside.box` [x0, x1, z0, z1], if it has one: the ground everything it takes away stands on, asked first (nearly every triangle of the town is
 *  somewhere else). A generator (yields every ~2k triangles: ~1 ms; at 30k each was 70–130 ms of ONE frame whenever Midwood came up) → [{ mesh, was, now }]. */
export function* cutSteps(meshes, box, inside) {
    const out = [], [x0, x1, z0, z1] = inside.box || [-1e9, 1e9, -1e9, 1e9]; let n = 0;
    for (const mesh of meshes) {
        const g = mesh.geometry; if (!g || !g.index || mesh.isInstancedMesh) continue;
        if (!g.boundingBox) g.computeBoundingBox();
        if (!g.boundingBox.intersectsBox(box)) continue;
        const P = g.attributes.position, I0 = g.index.array, I = g.userData.real ? I0.subarray(0, g.userData.real) : I0, keep = new I0.constructor(I.length); let K = 0;      // (real: town/detail.js keeps lighter lists behind the block's own)
        for (let t = 0; t < I.length; t += 3) {
            const a = I[t], b = I[t + 1], c = I[t + 2];
            const ax = P.getX(a), az = P.getZ(a);
            if (!(ax >= x0 && ax <= x1 && az >= z0 && az <= z1 && inside(ax, P.getY(a), az) && inside(P.getX(b), P.getY(b), P.getZ(b)) && inside(P.getX(c), P.getY(c), P.getZ(c)))) { keep[K++] = a; keep[K++] = b; keep[K++] = c; }
            if (++n % 2000 === 0) yield;
        }
        if (K < I.length) out.push({ mesh, was: I === I0 ? g.index : new THREE.BufferAttribute(I.slice(), 1), now: new THREE.BufferAttribute(keep.slice(0, K), 1), empty: !K, took: (I.length - K) / 3 });
    }
    return out;
}
/** Swap: on = the block's NEW look (today's pieces gone). (setIndex frees nothing: three keeps one GPU buffer per attribute, so the one put aside is let go.) */
export function applyCut(cuts, on) {
    for (const c of cuts) {
        const g = c.mesh.geometry, to = on ? c.now : c.was;
        if (!!c.on === !!on) continue; c.on = !!on; const old = g.index;
        if (on && c.empty) { c.mesh.userData.abLayers = c.mesh.layers.mask; c.mesh.layers.mask = 0; }          // (nothing left in it: not even a draw)
        else if (!on && c.empty && c.mesh.userData.abLayers) c.mesh.layers.mask = c.mesh.userData.abLayers;
        g.setIndex(to); reindexed(c.mesh, old);      // (town/detail.js puts it in order again)
    }
}
