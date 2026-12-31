// features/athome/coldtable.js — THE TABLE AS CHAPTER 6 LEAVES IT (chapter 7: 7.1 to 7.3): the beach leaf in on the left, the last leaf in front of the green awning, and no leg on the long end. GRAY: what stands on the last leaf is only as big as what'll be there (6.8).
//     const C = coldtable(u, B, { low, sea })      u: fullroom({ apart: true }), B: bigBoard, already in u.board · sea: 0 … 1, how far up the avenue the oilcloth lies
//         C.tip(k): 0 level … 1 the end with the sand is down, and the right-hand legs hang in the air. It tips over its left legs; whatever hangs on the table goes along
//         C.on: a group on the table, for whoever puts something on it: x, z as everywhere on the board, y 0 the wood · C.at(x, z, v, y = 0): such a place in the room (u.obj's meters), tipped as it is now · C.past(z): where something is that stood at z before the last leaf came
//         C.update(): after B.update() (the cars beyond the leaf) · C.dispose()
//     LAST: how wide the last leaf is · FRONTS: so far toward us the wood goes now · LONG: so far to the left
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import { tableLeaf } from "./leaf.js";
import { leafBeach, LEAF } from "./leafbeach.js";
import { SEAMS, WOOD } from "./boardplan.js";
import { TOP } from "./fullroom.js";
export const LAST = 0.42, FRONTS = WOOD + LAST, LONG = -(WOOD + LEAF), TIPS = 6.5 * Math.PI / 180;
/** the legs it tips over */
const LEG = [-0.742, TOP - 0.06];
export function coldtable(u, B, { low = false, sea = 1 } = {}) {
    const mine = [], own = q => { mine.push(q); return q; }, T = tableLeaf(u, B, { cut: "x", w: LEAF }).open(1).lies(1).shuts(1), Be = leafBeach(T, { low }); Be.push(sea).update(0); B.update(0); T.update();
    const Z = tableLeaf(u, B, { cut: "z", w: LAST }).open(1).lies(1).shuts(1), L = Z.L;
    // ── the last leaf: a long, straight street, a row of stoops on either side; and the bit of it that lies between the two ends of the beach
    { const b = new Bag(), HUE = ["#d9c4a6", "#cfae94", "#c7b9a0", "#d8b7a0", "#bfae9c"]; b.box(LEAF, 0.055, LAST, "#c2a274", -(L + LEAF / 2) + 0.01, -0.0285, LAST / 2).box(LEAF, 0.0125, LAST, "#ecd49a", SEAMS.x - LEAF / 2, 0.00625, LAST / 2).box(2 * L, 0.010, LAST - 0.004, "#a9bd92", 0, 0.005, LAST / 2).box(L - SEAMS.x, 0.003, 0.115, "#8f8a88", (L + SEAMS.x) / 2, 0.0112, LAST / 2); for (const z of [-0.078, 0.078]) b.box(L - SEAMS.x, 0.005, 0.034, "#cfc8bb", (L + SEAMS.x) / 2, 0.012, LAST / 2 + z);
        for (let i = 0; i < 22; i++) for (const s of [-1, 1]) { const x = -1.36 + i * 0.13 + (s > 0 ? 0.03 : 0), h = 0.070 + 0.012 * ((i * 7 + (s > 0 ? 3 : 0)) % 3), z = LAST / 2 + s * 0.150; if (x > L - 0.05 || x < SEAMS.x + 0.05 || s > 0 && Math.abs(x - 0.10) < 0.30) continue; b.box(0.108, h, 0.080, HUE[(i * 3 + (s > 0 ? 1 : 0)) % 5], x, 0.010 + h / 2, z).box(0.114, 0.008, 0.086, "#8a6a5e", x, 0.012 + h, z).box(0.026, 0.014, 0.022, "#e6dfd0", x, 0.017, z - s * 0.050); for (const q of [-0.03, 0.03]) b.box(0.018, 0.022, 0.003, "#ffe2a0", x + q, 0.014 + h * 0.62, z - s * 0.041); if (i % 3 === 1) b.rod([x + 0.06, 0.012, LAST / 2 + s * 0.085], [x + 0.06, 0.050, LAST / 2 + s * 0.085], 0.003, "#7a5a3a", 5).ball(0.020, 0.022, 0.020, "#7f9f62", x + 0.06, 0.062, LAST / 2 + s * 0.085, 7); }
        const m = b.done("LastLeaf"); own(m.geometry); m.castShadow = false; Z.leaf.add(m); }
    // ── all of it on one group that tips over its left legs
    const g = new THREE.Group(), inn = new THREE.Group(), on = new THREE.Group(), v0 = new THREE.Vector3(); g.name = "Tips"; g.position.set(LEG[0], LEG[1], 0); inn.position.set(-LEG[0], -LEG[1], 0); g.add(inn); u.obj.add(g); const wood = u.obj.getObjectByName("TableGray"); if (wood) inn.add(wood); inn.add(u.board); on.position.y = TOP; inn.add(on); let k = 0;
    const cars = B.parts.cars, C = { T, Z, Be, on, tips: g, get k() { return k; }, past: z => z > SEAMS.z ? z + LAST : z,
        tip(q) { k = Math.min(1, Math.max(0, q)); g.rotation.z = TIPS * k; return C; },
        at(x, z, v, y = 0) { v.set(x - LEG[0], TOP + y - LEG[1], z).applyAxisAngle(v0.set(0, 0, 1), TIPS * k); v.x += LEG[0]; v.y += LEG[1]; return v; },
        update() { if (!cars || !cars.count) return C; const a = cars.instanceMatrix.array; for (let i = 0; i < cars.count; i++) if (a[i * 16 + 14] > SEAMS.z) a[i * 16 + 14] += LAST; T.update(); cars.instanceMatrix.needsUpdate = true; return C; },
        dispose() { Be.dispose(); Z.dispose(); T.dispose(); mine.forEach(q => q.dispose()); g.removeFromParent(); } };
    return C.tip(0);
}
