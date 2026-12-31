// features/athome/stillthere.js — WHAT SHE'S BUILT, AND WHAT'S STILL THERE AFTERWARDS (chapter 6, from 6.6 on: "the whole street's gold, the water, both loops of the bow"): the leaf with its beach in the table, the tied bow on it; in the window the sea on the avenue, and over it the big bow.
//     const X = stillThere(u, B, V, { wide, low, bow })     u: fullroom({ apart: true }), B: bigBoard({ loose: true }) and V: windowView({ loose: true }), both hung in u already, nothing done to their materials yet · bow: false: only leaf and sea · X.update(dt) after B's and V's · X.dispose() before B's and V's
import { beachStays } from "./leafbeach.js";
import { sea, STOPS } from "./sea.js";
import { Tie } from "./ribbon.js";
import { ribbonLook } from "./ribbonlook.js";
import { bigBow } from "./bigbow.js";
export function stillThere(u, B, V, { wide = true, low = false, bow = true } = {}) {
    const leaf = beachStays(u, B, { low }), S = sea(V, { low, front: STOPS }); V.dry = STOPS; let T = null, K = null, W = null, t = 0;
    if (bow) { T = new Tie(); T.off(); Object.assign(T, { u: 1, C: 1, M: 1, T: 0.6, tied: true }); for (let i = 0; i < 90; i++) { T.idle = 0; T.update(1 / 30); } K = ribbonLook({ low }); K.obj.position.y = 0.012; u.board.add(K.obj); W = bigBow(V, { wide, low, few: low }); u.obj.updateMatrixWorld(true); K.update(T.P, 0.01, T.c * T.m, T.t); W.sees(T.P, K, T.c * T.m, T.t); }
    const X = { leaf, sea: S, bow: W, small: K, /** the line itself (6.8 undoes it) */ tie: T, update(dt) { t += dt; leaf.update(dt); S.update(dt); if (!T) return; T.idle = 0; T.update(dt); K.update(T.P, dt, T.c * T.m, T.t); W.sees(T.P, K, T.c * T.m, T.t); W.update(dt); }, dispose() { if (W) { W.dispose(); K.dispose(); } S.dispose(); leaf.dispose(); } }; return X;
}
