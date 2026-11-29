// 🚗 LULU'S IMPROVED CAR (ci/animate; the owner, 2026-11-29: "implement the improved car graphics") — her pink
// convertible rebuilt with more care (3d/blender/assets_lulu.py: a rounded body, real wheel arches, proper tyres + rims,
// chrome lights, a grille, bumpers, a dashboard, seats with headrests), same size + same part names, so everything that
// uses her car keeps working: wheels, steering, every paint, dents + dirt, the hubcap, dealer body kits, bling on the
// anchors, Lulu at the wheel, the LULU plate. Every car she can OWN is this model with a paint + a kit, so they all get it.
//
// Which build is drawn — ONE rule, also for the dealers agent's fleet (ctx.carBuild.pick):
//   HIGH (laptops)       "full" for every copy
//   MEDIUM (phones)      "full" for the car she drives, "lite" for every other copy (her parked cars, friends', lots)
//   LOW (weak phones)    "lite" for the car she drives, "base" (today's lulu_car) for every other copy
//   ?look=0              "base" everywhere (the kill switch, with today's Lulu)
// Measured in 3d/docs/looktest/README.md: one full car ≈ +2 % of a frame; twelve full copies more than doubled a weak
// phone's frame — hence the lite build (14.6k triangles vs 26.9k; today's 9.3k) for copies.
import { ctx } from "../../core/ctx.js";
import { models, registerModels } from "../../models.js";
import { PlayerCar } from "../../car.js";

const OFF = new URLSearchParams(location.search).get("look") === "0";
/** live: the improved car is on (the look panel / ?look=2&car=0 flip it) · lite: the lite build everywhere (look test)
 *  · override: () => a template (the look test's Kenney car) or null. */
export const CARS = { live: !OFF, lite: false, override: null };

let real = null, driving = 0;
/** "full" | "lite" | "base" for a copy of her car — `driven` = the car she's driving (PlayerCar). */
export function pick(driven) {
    if (!CARS.live) return "base";
    const tier = ctx.gfx ? ctx.gfx.tier : "high";
    if (CARS.lite) return "lite";
    if (tier === "high") return "full";
    if (tier === "medium") return driven ? "full" : "lite";
    return driven ? "lite" : "base";
}
const TRIS = new Map();
function tris(m) {
    if (!m) return 0;
    if (!TRIS.has(m)) { let n = 0; m.traverse(o => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); TRIS.set(m, n); }
    return TRIS.get(m);
}
/** How many more triangles the build drawn for the car she drives has than today's lulu_car (0 when it IS today's) — the
 *  allowance the town tests add to their scene ceilings, so the town's own budget stays exactly as strict. */
function extraTris() {
    const b = pick(true);
    if (b === "base" || !real) return 0;
    const m = b === "full" ? (models.luluCarFull || models.luluCarLite) : (models.luluCarLite || models.luluCarFull);
    return Math.max(0, Math.round(tris(m) - tris(real)));
}
ctx.carBuild = { pick, extraTris, get on() { return CARS.live; } };

if (!OFF) {
    registerModels({ luluCarFull: "lulu_car_full", luluCarLite: "lulu_car_lite" }, { preload: true });
    // the car she drives is built in PlayerCar.setSkin (car.js) — while it runs, a copy is "driven"
    const setSkin = PlayerCar.prototype.setSkin;
    PlayerCar.prototype.setSkin = function () { driving++; try { return setSkin.apply(this, arguments); } finally { driving--; } };
    // models.lulu hands out the build (the real lulu_car stays underneath as "base")
    Object.defineProperty(models, "lulu", {
        configurable: true, enumerable: true,
        get() {
            if (CARS.override) { const o = CARS.override(); if (o) return o; }
            const b = pick(driving > 0);
            if (b === "full") return models.luluCarFull || models.luluCarLite || real;
            if (b === "lite") return models.luluCarLite || models.luluCarFull || real;
            return real;
        },
        set(v) { real = v; },
    });
}
