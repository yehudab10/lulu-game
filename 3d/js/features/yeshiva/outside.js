// features/yeshiva/outside.js — 🎓 the campus OUTSIDE looks alive (ci/yeshiva2; it stood empty): bochurim sitting on the
// front steps, a knot by the door, a group on the dorm lawn, two by the minivans in the car park. ONE group of instanced
// meshes (crowd.js › outdoorCrowd: 4 draw calls), placed from the town's own spots (campus · campusDorm · campusLot), built
// when Lakewood is, gone when she leaves. They're Lakewood: their heads turn to follow her as she walks by (L.S.D.).
// Only while she's on foot / in the car out in town — nothing indoors.
import { ctx, on, addActor } from "../../core/ctx.js";
import { outdoorCrowd } from "./crowd.js";

const O = { crowd: null, key: "", actor: null };

/** The people's places (world coords) from a campus spot: along the front (u), toward the building (−n). */
function places() {
    const T = ctx.town, sp = T.spot("campus"), dorm = T.spot("campusDorm"), lot = T.spot("campusLot");
    if (!sp) return [];
    const out = [];
    const at = (s, u, b, o = {}) => out.push(Object.assign({ x: s.x + s.ux * u - s.nx * b, z: s.z + s.uz * u - s.nz * b, ry: Math.atan2(s.nx, s.nz) + (o.turn || 0) }, o));
    // the front steps: four sitting on the edge, facing the street
    for (const u of [-3.0, -2.2, 2.2, 3.1]) at(sp, u, 1.3, { sit: true, y: 0.18 });
    // by the door, a knot of three (facing each other)
    at(sp, 4.6, 0.4, { turn: -1.9 }); at(sp, 5.5, 0.8, { turn: 1.9 }); at(sp, 5.1, -0.1, { turn: Math.PI });
    at(sp, -5.2, 0.5, { turn: 1.4 }); at(sp, -6.0, 0.2, { turn: -1.6 });
    // the dorm lawn: four on the grass
    if (dorm) { at(dorm, -2.0, 2.2, { sit: true, turn: 0.9 }); at(dorm, -1.0, 2.9, { sit: true, turn: Math.PI }); at(dorm, -2.8, 3.0, { sit: true, turn: 2.2 }); at(dorm, 1.2, 1.4, { turn: -0.6 }); }
    // the car park: two by the minivans
    if (lot) { at(lot, 1.5, 3.0, { turn: 1.2 }); at(lot, 2.4, 3.2, { turn: -1.9 }); }
    return out;
}
function clear() { if (O.crowd) { O.crowd.dispose(); O.crowd = null; } O.key = ""; }

function tick(dt) {
    const T = ctx.town;
    if (!T || !T.active || T.id !== "lakewood" || !ctx.scene) { if (O.crowd) clear(); return true; }
    const sp = T.spot("campus");
    if (!sp) return true;
    const key = `${sp.x.toFixed(1)}:${sp.z.toFixed(1)}`;           // (a new copy of the town: build again where it stands)
    if (key !== O.key) { clear(); O.key = key; O.crowd = outdoorCrowd(places()); ctx.scene.add(O.crowd.group); }
    const her = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos) || null;
    const near = her && Math.hypot(her.x - sp.x, her.z - sp.z) < 60;
    O.crowd.group.visible = !!near;
    if (near) O.crowd.tick(dt, her);
    return true;
}
// (an actor runs on foot + driving; a new run clears every actor — so it's added again on each town entry)
on("town:enter", () => { if (!O.actor || !ctx.actors.includes(O.actor)) O.actor = addActor({ foot: true, update: dt => { try { return tick(dt); } catch (e) { console.error("[yeshiva] outside", e); return true; } } }); });
on("town:leave", clear);
export const outsideDebug = { O, places };
