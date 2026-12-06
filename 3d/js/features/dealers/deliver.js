// features/dealers/deliver.js — 🔑 A CAR BOUGHT HERE STANDS HERE (ci/fixes6 — the owner, 2026-12-06: "I bought a tushla
// and the car kinda never came into my possession … It didn't show up in the highway next to the shop either (which I
// think makes the most sense when buying a car there)").
//   Before: buying "repainted" the car she came in (ctx.foot.repaintCar) — with no car of hers parked there (a borrowed
//   ride, Ima's minivan, on foot after a wreck, her car impounded) nothing was repainted, while features/cars recorded the
//   new car as "with her": it stood nowhere, not even at home.
//   Now (features/cars on): the new car is one of her parked cars on the dealer's own forecourt (the pull-off in front of
//   the showroom) — ✋ GET IN at once; the car she came in stays where it is (hers stays hers, a borrowed one an ordinary
//   parked car — cars' getIn). No forecourt to put it on → delivered home. The Map lists it either way.
import { ctx } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { SKINS } from "../../car.js";

/** features/cars is keeping records right now (else: the old way — she's simply in the new car). */
export const carsLive = () => !!(ctx.cars && ctx.cars.delivered && ctx.enabled("cars") && ctx.cars.live);

/** The forecourt in front of showroom spot `sp` (a places.js spot: s + place.side), slot n along it → { x, z, h }. */
export function forecourt(sp, n = 0) {
    const rd = ctx.world && (ctx.world.highway || ctx.world.road);
    if (!sp || !rd || !Number.isFinite(sp.s)) return null;
    const side = (sp.place && sp.place.side) || 1, p = rd.point(sp.s - 6 + n * 6, side * 14, {});
    return Number.isFinite(p.x) ? { x: p.x, z: p.z, h: p.h } : null;
}

/** The next free forecourt slot at dealer `name` (her cars already waiting there stand in slots 0, 1, …). */
export function slotFor(id, name) {
    let n = 0;
    try { n = ctx.cars.list().filter(c => c.kind === "dealer" && c.name === name && c.key !== id).length; } catch (e) { /* none */ }
    return n % 4;
}

/** Car `id` was just bought at showroom spot `sp` (name: the dealer's) → it stands on the forecourt (or goes home). Says
 *  where in one line. → "dealer" | "home" | "" (features/cars off: nothing done — the caller does the old thing). */
export function deliverBought(id, sp, name, at = null) {
    if (!carsLive()) return "";
    const w = at || forecourt(sp, slotFor(id, name));
    const where = ctx.cars.delivered(id, w ? Object.assign({ name }, w) : null);
    const nm = (SKINS[id] && SKINS[id].name) || "Your new car";
    if (where === "dealer") H.toast(`🔑 Your ${nm} is parked out front at ${name} — ✋ get in. (📱 🗺️ Map › Your cars)`, "gold", { prio: 2, key: "dealersHere" });
    else if (where === "home") H.toast(`🏠 Your ${nm} was delivered home — it's waiting in the driveway. (📱 🗺️ Map › Your cars)`, "gold", { prio: 2, key: "dealersHere" });
    return where;
}

/** An owned car that's at HOME (features/cars) can't be summoned to a showroom by a tablet / a card: the line saying so
 *  ("" when it isn't at home, or features/cars is off). (Before: it was "repainted" onto the car she came in — or onto
 *  nothing — and recorded as with her.) */
export function homeLine(id) {
    if (!carsLive()) return "";
    const w = ctx.cars.where(id);
    return w && w.kind === "home" ? "Yours — it's at home. Go get it there. (📱 🗺️ Map › Your cars)" : "";
}
