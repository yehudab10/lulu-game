// features/careers/fleet.js — 🚓🚑 ON DUTY, ON WHEELS (plan §13 stage 1b, ci/careers-world; the owner 2026-12-20: "expand
// these things to be more immersive around the game"). A role with a `vehicle` in its row (roles/cop.js: the cruiser from
// Officer; roles/nurse.js: the ambulance from Paramedic) finds it waiting at the kerb in front of her place when she
// clocks in: one ✋ TAKE YOUR CRUISER and she's in it (foot's hopInto — the door swings, her own car stays where she
// left it), driving to the calls on the beacon with the ride's own siren (features/rides: the cop car's / the
// ambulance's horn, handling and light bar). At a call she gets out like from any car: the ride waits where she left
// it (foot's parked car), back in with the same ✋ GET IN. Clocked out, it stays parked at the precinct.
// It pays nothing and decides nothing: the shift is the engine's. On duty the rides' "real cops might notice" doesn't
// apply (ctx.careers.onDuty(vtype) — rides/vehicles.js asks).
// Other players (golden rule 11 (b)): the waiting car + the one she parked are puppets on her own update
// (ctx.mp.showMine("career_cruiser" / "career_amb"), 0 messages); the one she drives is her ride on everyone's screen.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { ensureModels, models, cloneWithColors } from "../../models.js";
import { kerbAt } from "../places/out.js";
import { ROLES } from "./roles/index.js";
import { S, live, rank } from "./engine.js";
import { kerbClear } from "./scene.js";

/** How near the place she has to be for the car to be out at the kerb (built while she's still inside / down the block). */
const NEAR = 110;
export const FL = { car: null, seed: null, taken: null, loading: false, stats: { taken: 0, built: 0 } };

/** The vehicle her current shift comes with (her rank in that role reaches it) | null. */
export function shiftVehicle() {
    const sh = live() ? S().shift : null, r = sh && ROLES[sh.role], v = r && r.vehicle;
    if (!v || rank(sh.role) < (v.from || 1)) return null;
    return v;
}
/** On duty in a role whose vehicle is `vtype` ("cop" | "ambulance"): the rides' impostor checks stand down. */
export function onDuty(vtype) {
    const v = shiftVehicle();
    return !!v && (!vtype || v.vtype === vtype);
}
const townOk = sh => !!(ctx.town && ctx.town.active && (!sh.town || ctx.town.id === sh.town));
const herPos = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car && ctx.car.pos);
/** The parking lane in front of her place, in a gap between the street's own parked cars. */
function kerbFor(r, v) {
    const sp = ctx.town && ctx.town.spot ? ctx.town.spot(r.home.spot) : null;
    if (!sp || !ctx.world || !ctx.world.road) return null;
    const base = v.ahead != null ? v.ahead : 6;
    for (const a of [0, 3, -3, 6, -6, 9, -9, 12, -12, 15, -15]) {
        const k = kerbAt(sp, base + a);
        if (kerbClear(k, k.h)) return k;
    }
    return kerbAt(sp, base);
}
function build(sh, v) {
    const tpl = models[v.key];
    if (!tpl) {
        if (!FL.loading) { FL.loading = true; ensureModels([v.key]).then(() => { FL.loading = false; }, () => { FL.loading = false; }); }
        return;
    }
    const k = kerbFor(ROLES[sh.role], v);
    if (!k) return;
    const obj = cloneWithColors(tpl, v.colors || null);
    obj.position.set(k.x, 0, k.z);
    obj.rotation.y = k.h;
    obj.name = "CareerVehicle";
    obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    ctx.scene.add(obj);
    FL.car = { obj, x: k.x, z: k.z, h: k.h, v, role: sh.role };
    FL.seed = sh.seed;
    FL.stats.built++;
}
function drop() { if (FL.car) { FL.car.obj.removeFromParent(); FL.car = null; } }
/** Is the car of this shift already hers (driving it, or parked where she got out)? */
function hers(v) {
    const f = ctx.foot;
    if (!f) return false;
    if (f.vehicle && f.vehicle.kind === v.key) return true;
    const pk = f.active ? f.parkedCar : null;
    return !!(pk && pk.key === v.key && !pk.wrecked);
}
/** ✋ she takes it: into the driver's seat (the door swings), the parked copy leaves the street as she lands. */
export function take() {
    const c = FL.car, f = ctx.foot, sh = live() ? S().shift : null;
    if (!c || !f || !f.hopInto || !sh) return false;
    FL.taken = sh.seed;
    FL.stats.taken++;
    f.hopInto({ vtype: c.v.vtype, key: c.v.key, colors: c.v.colors || null, x: c.x, z: c.z, h: c.h, obj: c.obj, how: "careers" }, { before() { drop(); } });
    if (c.v.line && f.say) try { f.say(f.obj || c.obj, c.v.line, 3); } catch (e) { /* */ }
    emit("careers:vehicle", { role: sh.role, key: c.v.key });
    return true;
}
const spot = {
    r: 3.4, short: "DRIVE",
    pos() {
        const c = FL.car, p = ctx.state === "footRun" && ctx.foot && ctx.foot.active ? ctx.foot.pos : null;
        return c && p && Math.hypot(c.x - p.x, c.z - p.z) < 5 ? { x: c.x, z: c.z } : null;
    },
    label() { return FL.car ? FL.car.v.label : null; },
    act() { take(); },
};
/** What other players are shown of `vtype`: the car waiting at the kerb, or parked where she got out (her ride on her
 *  update while she drives it). → [{ x, z, h }] | null */
export function shown(vtype) {
    const v = shiftVehicle();
    if (!v || v.vtype !== vtype) return null;
    if (FL.car && FL.car.obj.parent) return [{ x: FL.car.x, z: FL.car.z, h: FL.car.h }];
    const pk = ctx.foot && ctx.foot.active ? ctx.foot.parkedCar : null;
    return pk && pk.key === v.key ? [{ x: pk.x, z: pk.z, h: pk.h }] : null;
}
on("boot", () => {
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot);
    if (!ctx.mp || !ctx.mp.showMine) return;
    try {
        ctx.mp.showMine("career_cruiser", { model: "cop", source: () => shown("cop") });
        ctx.mp.showMine("career_amb", { model: "foot_ambulance", source: () => shown("ambulance") });
    } catch (e) { /* offline */ }
});

let tickT = 0;
hook("hud", dt => {
    if ((tickT -= dt) > 0) return;
    tickT = 0.4;
    const v = shiftVehicle(), sh = v ? S().shift : null;
    if (!v || !townOk(sh) || ctx.state === "title") { drop(); if (!v) FL.taken = null; return; }
    if (FL.car && FL.seed !== sh.seed) drop();
    if (FL.taken === sh.seed || hers(v)) { drop(); return; }
    const p = herPos(), sp = ctx.town.spot ? ctx.town.spot(ROLES[sh.role].home.spot) : null;
    const near = !!(sp && (ctx.state === "interior" || (p && Math.hypot(sp.x - p.x, sp.z - p.z) < NEAR)));
    if (near && !FL.car) build(sh, v);
    else if (!near && FL.car) drop();
});
on("town:leave", drop);
on("careers:shift", e => { if (e && !e.on) { drop(); FL.taken = null; } });

export const fleetDebug = { FL, take, shiftVehicle, onDuty, kerbFor, drop, shown, spot };
