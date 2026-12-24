// features/bigjobs/overcar.js — 🫱 SOMEBODY WHO WAITS FOR HER, BEHIND A PARKED CAR. The cars along a kerb stand between the street and whoever is on the sidewalk, and the ✋
// offered the car. A spot's reach from this: as ever, and across a parked car's width when one is right beside her (its `first` then wins over the car).
import { ctx } from "../../core/ctx.js";

export const ACROSS = 3.3;
export function overCar(r) {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; if (!F || !F.parked || r >= ACROSS) return r;
    for (const c of F.parked) if (!c.busted && Math.abs(c.x - F.pos.x) < 3.4 && Math.abs(c.z - F.pos.z) < 3.4) return ACROSS;
    return r;
}
