// features/artblock — lift today's pieces off the block WITHOUT touching the town's files: every merged cluster keeps its own
// geometry; only its INDEX is swapped for one without the triangles that stand inside the given places. TODAY puts it back.
import * as THREE from "three";
import { reindexed } from "../town/detail.js";
/** meshes: merged town meshes (town-local). inside(x, y, z) → true (all three corners) = take it away.
 *  A generator (yields every ~30k triangles) → [{ mesh, was, now }]. */
export function* cutSteps(meshes, box, inside) {
    const out = []; let n = 0;
    for (const mesh of meshes) {
        const g = mesh.geometry; if (!g || !g.index || mesh.isInstancedMesh) continue;
        if (!g.boundingBox) g.computeBoundingBox();
        if (!g.boundingBox.intersectsBox(box)) continue;
        const P = g.attributes.position, I0 = g.index.array, I = g.userData.real ? I0.subarray(0, g.userData.real) : I0, keep = [];      // (real: town/detail.js keeps lighter lists behind the block's own)
        for (let t = 0; t < I.length; t += 3) {
            const a = I[t], b = I[t + 1], c = I[t + 2];
            if (!(inside(P.getX(a), P.getY(a), P.getZ(a)) && inside(P.getX(b), P.getY(b), P.getZ(b)) && inside(P.getX(c), P.getY(c), P.getZ(c)))) keep.push(a, b, c);
            if (++n % 30000 === 0) yield;
        }
        if (keep.length < I.length) out.push({ mesh, was: I === I0 ? g.index : new THREE.BufferAttribute(I.slice(), 1), now: new THREE.BufferAttribute(I.constructor.from(keep), 1), empty: !keep.length, took: (I.length - keep.length) / 3 });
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
