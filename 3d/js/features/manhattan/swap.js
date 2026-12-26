// features/manhattan/swap.js — THE TRADE INSIDE THE TUBE: the lap's tube stub and Manhattan's tube are the same model,
// so the world can change under her between two frames with nothing on screen changing. She drives into a lap mouth's
// tube; `swapT` m in, Manhattan (built ahead in slices while she came up to the plaza) takes the lap's place: the same
// depth, lane, heading offset, speed and camera pose. Out the same way: deep in a town tube, heading out, the lap mouth's
// tube takes over (the highway's chunks there were built ahead while she drove the tube).
//
// Depth mapping: a lap tube at depth tL (from its portal) ↔ the town tube at depth T0 − tL (from ITS portal); lateral r
// flips (she faces the other way relative to each tube's way-in); her heading offset from the tube's axis carries.
import { ctx, emit } from "../../core/ctx.js";
import { MOUTHS, MOUTH, TOWN, GRID } from "./data.js";
import { PATHS } from "./inside.js";
import { frameOf, mouthAt, copyNear } from "./mouth.js";
import { ORIGIN } from "./data.js";
import { LAP } from "../../world.js";

const DEPTH = GRID.tunnels.a.portal - GRID.tunnels.a.swap;     // (the town tubes' swap depth from their portals: data.js GRID.tunnels — the same for both)
const T0 = MOUTH.tube.swapT + DEPTH;
const SW = { last: null, n: 0, at: 0, lapN: 0 };
export const SWAP = SW;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const tw = (x, z) => ({ x: ORIGIN.x + x, z: ORIGIN.z + z });

/** A lap tube point (copy F) → the matching town point + heading. */
function lapToTown(id, F, tL, rL, hCar) {
    const P = PATHS[id], tT = T0 - tL, rT = -rL, o = P.P(tT, rT, {}), w = tw(o.x, o.z);
    const dyaw = wrap(hCar - F.hIn(tL));       // her heading off the lap tube's way-in
    const h = wrap(P.h + Math.PI + dyaw);
    return { x: w.x, z: w.z, h };
}
/** A town tube point → the lap copy's matching point + heading. */
function townToLap(id, F, tT, rT, hCar) {
    const P = PATHS[id], tL = T0 - tT, rL = -rT, o = F.P(tL, rL, {});
    const dyaw = wrap(hCar - (P.h + Math.PI));  // her heading off the town tube's way-OUT (toward its far end = the lap's way in… mirrored)
    const h = wrap(F.hIn(tL) + dyaw);
    return { x: o.x, z: o.z, h, tL };
}
/** Her depth + lateral in the town tube `id` (local frame), or null. */
function inTownTube(id, lx, lz) {
    const P = PATHS[id];
    if (id === "a") return { t: P.P(0, 0, {}).z - lz, r: lx - P.P(0, 0, {}).x };
    return { t: P.P(0, 0, {}).x - lx, r: P.P(0, 0, {}).z - lz };
}

/** Is the lens inside one of the tubes — the town's, or the stub at the lap's mouth? (No rain falls in there: it did.) */
export function lensInTube() {
    const car = ctx.car, cam = ctx.camera, town = ctx.town;
    if (!car || !cam || !town || cam.position.y > 7) return false;
    const c = cam.position;
    if (town.active) {
        const def = town.def;
        if (!def || (def.id !== TOWN && !(def.base && def.base.id === TOWN))) return false;
        return ["a", "b"].some(id => { const q = inTownTube(id, c.x - ORIGIN.x, c.z - ORIGIN.z); return q.t > 1 && q.t < T0 + 400 && Math.abs(q.r) < 9.5; });
    }
    const at = mouthAt(car.s), tL = at ? at.u - MOUTH.tube.u0 : -1;
    if (!at || tL < -12 || tL > MOUTH.tube.len + 12) return false;
    const F = frameOf(at.id, Math.round(car.s - at.u * at.m.dir)), axis = F.hIn(Math.max(0, tL)), p = F.P(tL, 0, {});
    const dx = c.x - p.x, dz = c.z - p.z, t = tL + dx * Math.sin(axis) + dz * Math.cos(axis), r = dz * Math.sin(axis) - dx * Math.cos(axis);
    return t > 1 && t < MOUTH.tube.len - 1 && Math.abs(r) < 9.5;
}

function moveCar(to, carry = true) {
    const car = ctx.car, ox = car.pos.x, oz = car.pos.z, oh = car.h, v = car.vF || Math.hypot(car.vx, car.vz);
    car.place(to.x, to.z, to.h);
    // (her velocity turns with her: the same speed along the new heading, the same slip)
    const vx = car.vx, vz = car.vz, d = wrap(to.h - oh), c = Math.cos(d), s = Math.sin(d);
    car.vx = vx * c + vz * s; car.vz = -vx * s + vz * c; car.vF = v;
    if (carry && ctx.cam && ctx.cam.carry) ctx.cam.carry(ox, oz, to.x, to.z, d);
}

/**
 * Each frame (hud): is she at a swap point? → "in" | "out" | null.
 *   on the lap: in a mouth copy's tube, past swapT, heading in → Manhattan (needs prebuildFar done: `ready()`).
 *   in Manhattan: in a town tube, deeper than 430 m, heading out → the lap copy she came from (or the nearest).
 */
export function tickSwap(on, ready) {
    const car = ctx.car, town = ctx.town;
    if (!on() || !car || !town) return null;
    if (!town.active) {
        const at = mouthAt(car.s);
        if (!at) return null;
        const tL = at.u - MOUTH.tube.u0;
        if (tL < MOUTH.tube.swapT || tL > MOUTH.tube.swapT + 30) return null;
        const S = car.s - (at.u * at.m.dir);           // (this copy's anchor lap metre)
        const F = frameOf(at.id, Math.round(S));
        const p = F.P(tL, 0, {}), axisH = F.hIn(tL);
        const fwd = Math.cos(wrap(car.h - axisH));
        if (fwd < 0.3 || (car.vF || 0) < 0.5) return null;     // (heading in, moving)
        if (!ready()) return null;                              // (not built yet: she drives on, the tube is long)
        const rL = (car.pos.x - p.x) * -Math.cos(axisH) + (car.pos.z - p.z) * Math.sin(axisH);
        // (IN the tube, not beside it: the highway runs past at the same lap metres, and everybody who drove by on the way to JFK or
        //  Lakewood was put 50 m off the tube, out on the river)
        if (Math.abs(rL) > 9) return null;
        const to = lapToTown(at.id, F, tL, rL, car.h);
        const ox = car.pos.x, oz = car.pos.z, oh = car.h;
        SW.hLap = oh;
        const tE = performance.now();
        if (!town.enter({ town: TOWN, at: to, speed: car.vF || 0 })) return null;
        SW.enterMs = performance.now() - tE; SW.hIn = { lap: car.h, axis: F.hIn(tL), to: to.h };
        // (enter places her + snaps the camera: put the picture back exactly where it was, moved with her)
        if (ctx.cam && ctx.cam.carry) ctx.cam.carry(ox, oz, to.x, to.z, wrap(to.h - oh), oh);
        SW.last = { dir: "in", id: at.id, S: F.S, tL, at: performance.now() }; SW.n++;
        emit("manhattan:tunnel", { id: at.id, dir: "in" });
        return "in";
    }
    const def = town.def;
    if (!def || (def.id !== TOWN && !(def.base && def.base.id === TOWN))) return null;
    const lx = car.pos.x - ORIGIN.x, lz = car.pos.z - ORIGIN.z;
    for (const id of ["a", "b"]) {
        const q = inTownTube(id, lx, lz);
        if (!q || q.t < DEPTH - 330 || q.t > T0 + 40 || Math.abs(q.r) > 9) continue;
        const fwd = Math.cos(wrap(car.h - PATHS[id].h));
        if (fwd < 0.3) continue;                                // (heading out, deeper into the tube)
        const m = MOUTHS[id], hs = ctx.world.highway;
        // (the lap she came in on: the same lap's copy of this mouth — in at A, out at B is 6.25 km on, never a lap)
        const n = SW.last ? Math.round((SW.last.S - MOUTHS[SW.last.id].lap) / LAP) : SW.lapN;
        const S = n * LAP + m.lap;
        const F = frameOf(id, S);
        if (q.t < T0 - MOUTH.tube.swapT) {
            // (on her way out, 300 m before the swap: the highway round the far mouth streams in, in slices, the way an
            //  attached town keeps it — world.js › update; far off-screen — and that mouth's copy is built, kept a while)
            const D = ctx.world.district, s0 = F.sOf(MOUTH.tube.u0 + MOUTH.tube.swapT);
            if (D && D.highwayS == null) { D.keepHighway = true; D.highwayS = s0; }
            if (!SW.pre || SW.pre.k !== id + S) { SW.pre = { k: id + S }; const c = copyNear(id, S); if (c) c.keepT = performance.now() + 30000; }
            else { const c = copyNear(id, S, false); if (c) c.keepT = performance.now() + 30000; }
            continue;
        }
        if ((car.vF || 0) < 0.5) continue;
        const to = townToLap(id, F, q.t, q.r, car.h);
        // (the highway round the mouth: built now if it isn't — she's 40 m deep in a tube, nothing on screen but tiles)
        if (ctx.world.prebuild) ctx.world.prebuild(F.sOf(MOUTH.tube.u0 + to.tL));
        const ox = car.pos.x, oz = car.pos.z, oh = car.h, v = car.vF || 0;
        town.leave("warp");
        car.place(to.x, to.z, to.h);
        const d = wrap(to.h - oh);
        car.vx = Math.sin(to.h) * v; car.vz = Math.cos(to.h) * v; car.vF = v;
        const nr = hs.nearest(to.x, to.z, F.sOf(MOUTH.tube.u0 + to.tL), {});
        car.s = nr.s; car.d = nr.d;
        if (ctx.G) ctx.G.lastS = nr.s;
        if (ctx.cam && ctx.cam.carry) ctx.cam.carry(ox, oz, to.x, to.z, d, oh);
        SW.last = { dir: "out", id, S, at: performance.now() }; SW.n++;
        emit("manhattan:tunnel", { id, dir: "out" });
        return "out";
    }
    return null;
}
export { lapToTown, townToLap, inTownTube, moveCar };
