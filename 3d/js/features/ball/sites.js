// features/ball — 🏀 EVERY HOOP IN THE WORLD, one shape for all of them. A site is one hoop and the ground in front of it:
//   { id, x, z, rot (world: under the rim's middle, +z out to the court), floor, h (the rim), off (the board's face behind the rim's middle), bw, bh, by,
//     mark (the chalk 21) · rest (where the ball lies) · stand (where the local waits)
//     ax (half the playing ground's width), z0, z1 (behind / in front), arc (one-on-one's 2), line (21's), rim (we hang it) , board (we draw it too), who (a local) }
//   Lakewood's half-court (useit/play.js) · the hoop over Lulu's garage · the garages with a hoop on Lakewood's townhouses · the harbor park's four painted courts
import { ctx } from "../../core/ctx.js";
import { home } from "../world/home.js";
import { toWorld, wH } from "../town/plan.js";
import { COURTS } from "../chopper/data.js";
import { ORIGIN } from "../manhattan/data.js";
import { store } from "../../core/save.js";

const HOME = store("worldHome");
const LIST = []; let key = null, at = -1;
const near = (x, z, P, r) => Math.abs(x - P.x) < r && Math.abs(z - P.z) < r;
const garage = (id, x, z, rot, h, more) => Object.assign({ id, x, z, rot, floor: 0.045, h, off: 0.29, bw: 1.1, bh: 0.75, by: h + 0.27, ax: 3.1, z0: -0.25, z1: 6.3, arc: 4.7, line: 4.0, place: "block", mark: [-1.4, 5.5], rest: [-0.9, 3.0] }, more);

/** The hoops within r m of P (world) — asked twice a second, nothing kept between towns. */
export function sitesNear(P, r = 60) {
    LIST.length = 0;
    const T = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T;
    // her own garage
    if (home.house && home.ready && home.house.visible && near(home.house.position.x, home.house.position.z, P, r + 12)) {
        home.house.updateWorldMatrix(true, false);
        const e = home.house.matrixWorld.elements, x = e[0] * -7.7 + e[8] * 3.39 + e[12], z = e[2] * -7.7 + e[10] * 3.39 + e[14];
        if (+HOME.drives > 0) LIST.push(garage("home", x, z, Math.atan2(e[8], e[10]), 3.25, { off: 0.33, bw: 1.2, bh: 0.8, by: 3.6, ax: 3.6, z1: 8, arc: 5.0, line: 4.2, mark: [2.6, 6.0], rest: [2.3, 3.4], place: "home" }));          // (never before her first drive: a new player who walks to her car, as she's told to, isn't handed a ball)
    }
    if (T) {
        const C = ctx.useit && ctx.useit.debug && ctx.useit.debug.play && ctx.useit.debug.play.P.court;
        if (C && C.F && near(C.F.x, C.F.z, P, r)) { const w = ctx.useit.debug.play.at(C.F, 0, -6.1); LIST.push({ id: "court:" + ctx.town.id, x: w.x, z: w.z, rot: C.F.rot, floor: 0.05, h: 3.05, off: 0.32, bw: 1.8, bh: 1.05, by: 3.35, ax: 5.8, z0: -0.7, z1: 12.4, arc: 5.75, line: 5.4, place: "court", mark: [-4.4, 6.8], rest: [1.4, 3.2], stand: [4.3, 4.6], who: true }); }
        if (T.hoops) for (const q of T.hoops) { const w = toWorld(q.x, q.z, {}); if (near(w.x, w.z, P, r)) LIST.push(garage(`g${Math.round(q.x)}_${Math.round(q.z)}`, w.x, w.z, wH(q.rot), q.y, { board: true })); }
        if (ctx.town.id === "manhattan") COURTS.forEach(([cx, cz], i) => { for (const s of [-1, 1]) { const x = ORIGIN.x + cx, z = ORIGIN.z + cz + s * 9.94; if (near(x, z, P, r)) LIST.push({ id: `harbor${i}${s < 0 ? "a" : "b"}`, x, z, rot: s > 0 ? Math.PI : 0, floor: 0.06, h: 3.05, off: 0.32, bw: 1.7, bh: 1.1, by: 3.4, ax: 7.6, z0: -1.5, z1: 10.6, arc: 5.75, line: 5.4, place: "harbor", mark: [-5.6, 6.6], rest: [1.4, 3.2], stand: [5.4, 5.2], rim: true, who: i % 2 === 0 && s > 0 }); } });
    }
    return LIST;
}
/** The nearest hoop whose ground she's on or beside (m from its middle), or null. */
export function nearest(P, r = 45) {
    let best = null, bd = r;
    for (const S of sitesNear(P, r)) { const mz = (S.z0 + S.z1) / 2, d = Math.hypot(S.x + Math.sin(S.rot) * mz - P.x, S.z + Math.cos(S.rot) * mz - P.z); if (d < bd) { bd = d; best = S; } }
    if (best) best.d = bd;
    return best;
}
