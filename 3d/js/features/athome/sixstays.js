// features/athome/sixstays.js — WHAT SHE HAS DONE THIS EVENING IS STILL THERE (chapter 6): from 6.5 on, the beach's leaf in the table (6.2), the bow on it and in the window (6.3), and the phone book under the cloth, so Midwood has its hill (6.4). The sea's the window's own business (sea.js): it lies over the hill, as the oilcloth lies over the cloth.
//     const E = sixStays({ u, B, V, wide, low, sea, outs })     u: fullroom({ apart: true }) · B: bigBoard({ loose: true, lamps: LAMPS64 … }), V: windowView({ loose: true, lamps: POSTS }), both in it, and everything that's to stand on the hill, too · sea: the W of sea.js · E.at(x, y, z, v), E.on(x, z, v): out there and on the board, with the ground under it · E.update(dt), after B's and V's · E.dispose(), before theirs
import { HOUSES, WTREES, DEEP } from "./answers.js";
import * as PLAN from "./boardplan.js";
import { Tie } from "./ribbon.js";
import { ribbonLook } from "./ribbonlook.js";
import { bigBow } from "./bigbow.js";
import { beachStays } from "./leafbeach.js";
import { Ground, splits, HOUSE, WALL, LEAF, LAMP, FOOT } from "./ground.js";
import { BOOK, HILL } from "./doagain.js";
import { POSTS } from "./hillroom.js";
const { abs, hypot: hyp, max, min } = Math;
export function sixStays({ u, B, V, wide, low, sea = null, bow = null, posts: ps = POSTS, h = 1, plain = false }) {
    const cuts = [], cut_ = (m, L, f) => cuts.push(splits(m, L, f)), Lf = beachStays(u, B, { low }), T = new Tie(); T.off(); Object.assign(T, { u: 1, C: 1, M: 1, T: 0.6, tied: true }); for (let i = 0; i < 90; i++) { T.idle = 0; T.update(1 / 30); }
    const K = ribbonLook({ low }); K.obj.position.y = 0.012; u.board.add(K.obj); const W = bigBow(V, { wide, low, plain }); if (bow) { W.obj.position.set(...bow.at); W.obj.scale.setScalar(bow.s); } u.obj.updateMatrixWorld(true); K.update(T.P, 0.01, T.c * T.m, T.t); W.sees(T.P, K, T.c * T.m, T.t);
    // ── the two grounds: the same as in 6.4 (doagain.js › grounds), only that nothing closes up here, and nothing blossoms any more
    const G = new Ground(u.board).tall(0.055), O = new Ground(V.st).tall(2.4), near = (l, x, z, r) => { let b = -1, m = r; l.forEach((q, i) => { const d = hyp(q[0] - x, q[1] - z); if (d < m) { m = d; b = i; } }); return b; };
    {
        const off = PLAN.beside(wide), houses = [...PLAN.HOUSES, ...PLAN.ROW.map(([x, z, w, d]) => [x + off, z, w, d])], green = B.obj.getObjectByName("Green"); if (green) cut_(green, 0.085, (a, b) => max(a[0], b[0]) > -0.22 && min(a[0], b[0]) < 0.9 && a[1] < 0.02 && b[1] < 0.02);
        const on = (x, y, z) => { for (const [a, b, w, d] of houses) if (abs(x - a) < w / 2 + 0.012 && abs(z - b) < d / 2 + 0.016) return [a, b, y < 0.012 ? WALL : HOUSE]; let i = near(PLAN.TREES, x, z, 0.036); if (i >= 0) return [...PLAN.TREES[i], y > 0.030 ? LEAF : FOOT, i]; i = near(PLAN.LAMPS, x, z, 0.012); return i >= 0 ? [...PLAN.LAMPS[i], FOOT] : null; };
        for (const n of ["Glued", "Glow", "Row"]) { const m = B.obj.getObjectByName(n); if (m) G.asks(m, on); } { const q = B.parts.shop, x = q.g.position.x, z = q.g.position.z; q.g.traverse(m => { if (m.isMesh) G.asks(m, () => [x, z, FOOT]); }); } G.takes(u.board, true); G.hill(...BOOK.to, BOOK.h, BOOK.r); PLAN.TREES.forEach((_, i) => { G.bloom[i] = 1; });
    } {
        const low_ = (a, b) => a[1] < 0.35 && b[1] < 0.35 && min(a[2], b[2]) < -3 && min(a[2], b[2]) > -21 && !(a[0] < -13 && b[0] < -13) && !(a[0] > 13 && b[0] > 13), st = V.obj.getObjectByName("Street"), posts = [-5.2, 2.4, 8.2, ...ps]; cut_(st, 1.7, low_); if (sea) cut_(sea.m, 1.7, (a, b) => !(a[0] < -13 && b[0] < -13) && !(a[0] > 13 && b[0] > 13) && !(a[2] > -9 && b[2] > -9));
        const out = (x, y, z) => { if (z < DEEP.houses + 0.8 && z > -20.2) { const h = HOUSES.find(h => abs(x - h.x) <= h.w / 2 + 0.01); if (h) return [h.x, DEEP.houses, y < 0.05 ? WALL : HOUSE]; } if (z < -20.2) return [x, -20, FOOT]; let i = near(WTREES, x, z, 1.25); if (i >= 0 && y > 0.1) return [WTREES[i][0], WTREES[i][1], y > 1.2 ? LEAF : FOOT, i]; i = posts.findIndex(q => abs(q - x) < 0.35 && z < -14.8 && y > 0.1); return i >= 0 ? [posts[i], -16.2, FOOT] : null; };
        for (const n of ["Street", "Shine"]) { const m = V.obj.getObjectByName(n); if (m) O.asks(m, out); } O.takes(V.obj); const q = HILL[wide ? "wide" : "up"]; O.hill(...q.to, q.h * h, q.r); WTREES.forEach((_, i) => { O.bloom[i] = 1; });
    }
    const E = {
        G, O, K, W, T, Lf, at: (x, y, z, v) => v.set(x, y + O.up(x, z), z), on: (v) => { v.y += G.up(v.x, v.z); return v; },
        update(dt) { G.looks(); O.looks(); T.idle = 0; T.update(dt); K.update(T.P, dt, T.c * T.m, T.t); W.sees(T.P, K, T.c * T.m, T.t); W.update(dt); Lf.update(dt); },
        dispose() { G.dispose(); O.dispose(); W.dispose(); K.dispose(); Lf.dispose(); cuts.forEach(g => g.dispose()); },
    }; return E;
}
