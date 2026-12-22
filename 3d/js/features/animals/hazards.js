// features/animals/hazards.js — 🛑 A CAR ALWAYS STOPS FOR AN ANIMAL. One list of whoever is loose on a road right now: every driver in the game
// reads it (town/cars.js, openworld/towntraffic.js; the highway's through roadevents' blockers), and HER car never touches one, at any speed:
// inside the distance it takes to stop, the car brakes by itself and its speed is held to what still stops short. She drives round, or waits.
import { ctx, hook, emit } from "../../core/ctx.js";

export const HZ = { list: [], stops: 0, near: 1e9, t: 0, saidAt: -99 };      // list: { x, z, r, what }: rebuilt every frame by whoever is loose
export const STOP = { a: 20, gap: 2.9, half: 1.15 };      // m/s² the promise is kept with (her weakest brakes do 22) · m from its edge to her car's middle · her car's half width + a bit
/** The most she may be doing `ahead` m (centre to centre) from an animal of size r. */
export const speedFor = (ahead, r, S = STOP) => Math.sqrt(2 * S.a * Math.max(0, ahead - r - S.gap));
/** The animal in this car's way: { h, ahead } | null. (vx, vz) = where it is going, whatever its nose says. */
export function inWay(x, z, vx, vz, list = HZ.list, half = STOP.half) {
    const v = Math.hypot(vx, vz); if (v < 0.05) return null; const fx = vx / v, fz = vz / v; let best = null;
    for (const h of list) { const dx = h.x - x, dz = h.z - z, ahead = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx); if (ahead > 0 && ahead < 220 && lat < h.r + half && (!best || ahead < best.ahead)) best = { h, ahead }; }
    return best;
}
hook("controls", (ctl, dt) => {
    HZ.t += dt; const c = ctx.car; if (!HZ.list.length || !c || ctx.state !== "playing") return;
    for (const h of HZ.list) HZ.near = Math.min(HZ.near, Math.hypot(h.x - c.pos.x, h.z - c.pos.z));
    const w = inWay(c.pos.x, c.pos.z, c.vx || 0, c.vz || 0); if (!w) return;
    const v = Math.hypot(c.vx, c.vz), max = speedFor(w.ahead, w.h.r);
    if (v > max * 0.92) {
        ctl.throttle = 0; ctl.brake = 1; if (max < 0.8) ctl.hold = true;
        if (v > max) { const k = max / v; c.vx *= k; c.vz *= k; }
        if (v > 9 && HZ.t - HZ.saidAt > 6) { HZ.saidAt = HZ.t; HZ.stops++; emit("animals:brake", { what: w.h.what, v: +v.toFixed(1) }); }
    }
}, -50);
