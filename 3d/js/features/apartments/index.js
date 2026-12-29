// features/apartments — 🏢 THE PARKWAY ARMS, 280 Ocean Parkway: the apartment house in Midwood. An apartment is a home like any other (features/realestate)
// behind a door on a floor. data.js numbers, ids, names · model.js + place.js the building on the street · parts.js the lobby, the hallways, the cab ·
// elevator.js the ride · inside.js the room they stand in · lines.js what people say.
//
//   ctx.apartments = { on, enter(opts), elevator: { stopAt(floor) }, floors(), parse(id), debug }
import { ctx, on, setState, registerState } from "../../core/ctx.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH, HOUSE, FLOORS, floorList, parse, idOf } from "./data.js";
import * as IN from "./inside.js";
import { E } from "./elevator.js";

let OUT = null;          // the way out: the sidewalk she came from
const dina = () => !!(ctx.G && ctx.G.mode === "dina");
export const aptOn = () => SWITCH.on && !dina();
const spot = () => (aptOn() && ctx.town && ctx.town.active && ctx.town.spot ? ctx.town.spot("apartments") : null);
IN.HOST.shabbos = () => holyNow();
IN.HOST.open = (rt, a) => { if (!IN.debug.anyDoor) return false; toFlat(rt, a); return true; };

// (from one room straight into the next: the state between them — a room can't open while the one before it is still the state; as features/subway does it)
registerState("aptStep", { hud: true, touch: false, pausable: false, world: false, driving: false, update() { if (ctx.stateT > 0.6 && OUT) OUT(); } });
function through(id, opts) { if (ctx.state === "interior") setState("aptStep"); let ok = false; try { ok = ctx.interiors[id].enter(opts) !== false; } catch (e) { console.error("[apartments] " + id, e); } if (!ok && OUT) OUT(); return ok; }
/** Into the building (opts: place, unit). The way out is always the sidewalk she came from. */
export function enter(opts = {}) {
    const I = ctx.interiors[IN.ROOM]; if (!I || dina()) return false;
    if (!opts.again) OUT = null; const back = OUT || (OUT = () => setState("footRun", { resume: "interior" }));
    return through(IN.ROOM, { exit: back, door: IN.ROOM, from: "foot", place: opts.place, unit: opts.unit });
}
/** From the hallway through a door: the apartment is features/realestate's own room, and its door leads back here. */
export function toFlat(rt, a, mode = "owner") {
    const H = ctx.interiors.realestateHouse; if (!H || !ctx.realestate || !ctx.realestate.nameHome) return false;
    ctx.realestate.nameHome({ id: a.id, town: "midwood", address: a.address, label: "an apartment", rooms: a.front ? 3 : 2, kind: "apartment", price: 0 }, mode);
    rt.opts.exit = () => through("realestateHouse", { door: "realestateHouse", from: "apt", exit: () => enter({ again: true, place: a.floor, unit: a.unit }) }); H.warm(); rt.leave(); return true;
}
on("boot", () => {
    if (ctx.town && ctx.town.allowState) ctx.town.allowState("aptStep");
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ r: 2.6, door: true, room: IN.ROOM, short: "ENTER", pos: spot, label: () => `🏢 ENTER ${HOUSE.name}`, walkIn: { id: IN.ROOM }, act: () => enter() });
});
ctx.apartments = { get on() { return aptOn(); }, enter, elevator: { stopAt: f => E.stopAt(f), get riding() { return E.phase === "ride"; } }, floors: () => floorList(), top: FLOORS.top, parse, idOf, debug: Object.assign(IN.debug, { IN, E, toFlat, spot, anyDoor: false }) };
