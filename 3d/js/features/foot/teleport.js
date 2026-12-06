// features/foot/teleport.js — 🚕 WHICH CAR GOES WITH HER on a teleport (🏠 GO THERE to a home she owns, the TKA Hotel's
// cab, friends' JOIN): ONE rule for all of them (ci/fixes6 — the owner, 2026-12-06: "teleporting to one's home or a place
// and it says to return a car she borrowed first when that seems practically impossible").
//
//   Going somewhere is never refused because of which car she has (the chase / wanted / job / arrest checks are each
//   caller's own and stay). Only what comes along changes:
//   • her own car in play and fine (driving it, or parked beside her) → it comes to the kerb, as before;
//   • a borrowed ride (under her, or left beside her) → it stays where it stands as an ordinary parked car
//     (ctx.foot.leaveRide) and she goes without it — one short line;
//   • her own car wrecked / left behind / impounded → it stays wherever features/cars says it is (ctx.cars.leaveBehind:
//     the same record a new day makes); going HOME she uses what's at home — the very pick a new day makes
//     (ctx.cars.pickHome: a car at the house / at home, else Ima's minivan); going anywhere else she arrives on foot.
import { ctx } from "../../core/ctx.js";
import * as H from "../../hud.js";

export const TP = { n: 0, last: null };
export const LEFT_LINE = "Left the car you borrowed back there.";

/** Call INSIDE the cut, before ctx.foot.end(). opts.home: she's going home — the house's door id ("town:lx:lz"), or true
 *  for Ima's. → { car, left, pick }: car true = a car of hers comes to the kerb (place ctx.car there, foot.start drivable);
 *  false = she arrives on foot with no car (foot.start(…, { noCar: true })). left: the borrowed car left standing. */
export function teleportCar(opts = {}) {
    const F = ctx.foot, own = F ? F.ownCar : "ok";
    const C = ctx.cars && ctx.enabled && ctx.enabled("cars") ? ctx.cars : null;
    const ride = !!(F && (F.vehicle || (F.parkedCar && F.parkedCar.key !== "lulu")));
    // her own car isn't coming: features/cars records where it is FIRST (while it can still tell a borrowed ride from hers)
    if (ride || (own !== "ok" && own !== "parked")) { try { if (C && C.leaveBehind) C.leaveBehind("teleport"); } catch (e) { console.error("[foot] teleport: leave behind", e); } }
    const left = F && F.leaveRide ? F.leaveRide() : null;
    // (a ride she got out of — even Ima's minivan on a no-car day — is never "her own car in play")
    let car = !left && (own === "ok" || own === "parked");
    let pick = "";
    if (!car) {
        if (opts.home) {
            // (with features/cars off a new day simply hands her her car: the same here)
            try { pick = C && C.pickHome ? C.pickHome(typeof opts.home === "string" ? opts.home : null) : ""; } catch (e) { console.error("[foot] teleport: pick", e); }
            car = true;
        }
    }
    if (left) H.toast(LEFT_LINE);
    TP.n++;
    TP.last = { car, left: left ? { key: left.key, x: left.x, z: left.z } : null, own, pick, home: !!opts.home };
    return { car, left, pick };
}
