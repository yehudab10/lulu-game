// features/artblock — WHAT STANDS ON THE PAVEMENT IS SOLID: each of the block's own street things gets what the town's equal has (features/town:
// landmarks.js tree 0.45, bench 0.7 · build.js lamp / pole 0.22), only while NEW stands. The town's own colliders are never touched: ours join
// its grid once a town and are switched with `off`, the flag everybody who asks about a collider already honours.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
/** piece → [kind, radius, places along the piece (its own x, z)] */
export const SOLID = { tree: ["tree", 0.45, [[0, 0]]], tree2: ["tree", 0.45, [[0, 0]]], bench: ["bench", 0.7, [[0, 0]]], mailbox: ["pole", 0.34, [[0, 0]]], basket: ["pole", 0.3, [[0, 0]]], hydrant: ["pole", 0.22, [[0, 0]]], crates: ["prop", 0.45, [[-0.55, 0.1], [0, 0.1], [0.55, 0.1]]] };
const _v = new THREE.Vector3();
/** props: [piece, x, z, turn, …] (town-local) · m: the town's matrix → { list, frame(on), drop() } */
export function takeSolid(T, props, m) {
    let L = T.abSolid; if (!L) {
        L = T.abSolid = []; for (const [n, x, z, rot] of props) { const S = SOLID[n]; if (!S) continue; for (const [a, b] of S[2]) { const c = Math.cos(rot), s = Math.sin(rot); _v.set(x + a * c + b * s, 0, z - a * s + b * c).applyMatrix4(m); L.push(T.addCollider({ x: _v.x, z: _v.z, r: S[1], kind: S[0], off: true, artblock: n })); } }
    }
    // (never round somebody: a thing only turns solid once she, her car and whoever drives by are clear of it)
    const clear = c => { const f = ctx.foot && ctx.foot.active && ctx.foot.pos, k = ctx.car && ctx.car.pos; return !(f && Math.hypot(f.x - c.x, f.z - c.z) < c.r + 0.6) && !(k && Math.hypot(k.x - c.x, k.z - c.z) < c.r + 2.6); };
    return { list: L, frame(on) { for (const c of L) if (c.off === on) { if (!on) c.off = true; else if (clear(c)) c.off = false; } }, drop() { for (const c of L) c.off = true; } };
}
