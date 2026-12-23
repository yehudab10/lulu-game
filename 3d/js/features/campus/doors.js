// features/campus/doors.js — 🍊 KUMQUAT PARK's DOORS: each building's doorway is walked into (ci/doors: a door with no
// choice to make is walked through — `walkIn`, warmed from 24 m so the step in is a soft cut), and ✋ works too. The doors
// follow the park's hours (the world's clock: `HOURS.open`) and close on Shabbos / Yom Tov — the door SAYS so (a bubble
// over her, never a pop-up); `walkIn` is a getter, so a shut door is never walked into.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { openAt, holyNow } from "../storefronts/hours.js";
import { VISITOR, KEYNOTE, ATRIUM, CAFE, HOURS } from "./data.js";
import { ROOMS } from "./rooms.js";
import { LIFE } from "./life.js";

/** The doors (model-local): the doorway's middle + its outward normal. */
export const DOORS = [
    { id: "store", room: ROOMS.store, x: VISITOR.door.x, z: VISITOR.door.z, nx: 0, nz: 1, name: "the Visitor Center" },
    { id: "keynote", room: ROOMS.keynote, x: KEYNOTE.door.x, z: KEYNOTE.door.z - 0.6, nx: 0, nz: 1, name: "the Keynote Hall" },
    { id: "atrium", room: ROOMS.atrium, x: ATRIUM.x, z: ATRIUM.z + ATRIUM.r + 0.1, nx: 0, nz: 1, name: "the Atrium" },
    { id: "cafe", room: ROOMS.cafe, x: CAFE.door.x + 0.45, z: CAFE.door.z, nx: -1, nz: 0, name: "the Pith" },
];
export const DOOR_STATE = { force: null, said: 0, warmed: {} };
/** Is the park open now? (its hours on the world's clock; Shabbos / Yom Tov shut) */
export function parkOpen() {
    if (DOOR_STATE.force != null) return !!DOOR_STATE.force;
    if (LIFE.force.shut != null) return !LIFE.force.shut && (LIFE.force.hour == null || (LIFE.force.hour >= 7 && LIFE.force.hour < 20));
    if (holyNow()) return false;
    return openAt(HOURS.open);
}

/** A door with hours of its own (features/appschool's greenhouse: `open()` + `shut` = what its sign says) — the others keep the park's. */
export const doorOpen = D => (D.open ? !!D.open() : parkOpen());
let api = null;            // index.js hands us { nearSpot, local, campusOn }
export function wireDoors(a) { api = a; }
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
/** The door's frame in the world for the copy near her: { x, z, ux, uz, nx, nz, door: {x, z} } (the spot 1.2 m out). */
function frame(D) {
    if (!api) return null;
    const sp = api.nearSpot(260);
    if (!sp) return null;
    const c = Math.cos(sp.rot), s = Math.sin(sp.rot);
    // (model-local +x → world (c, −s); +z → (s, c))
    const nx = D.nx * c + D.nz * s, nz = -D.nx * s + D.nz * c, ux = nz, uz = -nx;
    const w = api.local(sp, D.x, D.z, {});
    return { x: w.x + nx * 1.2, z: w.z + nz * 1.2, ux, uz, nx, nz, door: w, sp };
}
function enter(D) {
    const F = frame(D);
    if (!F || !ctx.foot || ctx.state !== "footRun") return;
    if (!doorOpen(D)) return shutLine(D);
    const road = ctx.world && (ctx.world.highway || ctx.world.road);
    let door = null;
    if (road && road.nearest) { const n = road.nearest(F.x, F.z, F.sp.s, {}); door = { s: n.s, d: n.d + 1.4, side: 1 }; }
    emit("campus:enter", { room: D.room });
    ctx.foot.handoff(D.room, door);
}
function shutLine(D) {
    if (ctx.time < DOOR_STATE.said) return;
    DOOR_STATE.said = ctx.time + 3;
    const holy = (LIFE.force.shut != null ? LIFE.force.shut : holyNow());
    const o = ctx.foot && ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu && ctx.foot.debug.F.lulu.obj;
    const line = D.shut ? D.shut() : holy ? "Locked. A sign: CLOSED FOR SHABBOS / YOM TOV. Even the phones are resting." : "Locked. A sign: OPEN 7 AM – 8 PM. The glass box sleeps.";
    if (o && ctx.foot.say) ctx.foot.say(o, line, 2.6);
    emit("campus:shut", { room: D.room });
}

on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    for (const D of DOORS) {
        const spot = {
            r: 2.6, door: true, short: "ENTER",
            pos: () => (api && api.campusOn() && herPos() ? frame(D) : null),
            label: () => (doorOpen(D) ? `🚪 ${D.name}` : `🔒 ${D.name} — closed`),
            act: () => enter(D),
        };
        // (walked into only while it's open: a getter, read every time — ci/doors' rule)
        Object.defineProperty(spot, "walkIn", { get: () => (doorOpen(D) ? { id: D.room } : null) });
        ctx.foot.addSpot(spot);
    }
});
// warm a room as she walks up to its door (the step in is then a soft cut)
let warmT = 0;
hook("hud", dt => {
    warmT -= dt || 0.033;
    if (warmT > 0 || !api || !api.campusOn()) return;
    warmT = 0.5;
    const p = herPos();
    if (!p) return;
    for (const D of DOORS) {
        const F = frame(D);
        if (!F || Math.hypot(F.x - p.x, F.z - p.z) > 24) continue;
        const reg = ctx.interiors && ctx.interiors[D.room];
        if (reg && reg.warm) { reg.warm(); DOOR_STATE.warmed[D.id] = true; }
    }
});
export const doorsDebug = { DOORS, frame, enter, parkOpen };
