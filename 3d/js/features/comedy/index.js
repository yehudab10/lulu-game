// ─────────────────────────────────────────────────────────────────────────
//  features/comedy — 🥔🎤 THE POTATO CELLAR (roadmap 85, ci/midtown): the comedy room under Times Square-ish. Five comics with sets of their own on the
//  world's clock, a two-drink minimum, hecklers, an open mic she can kill at or die at.
//
//  data.js every word · show.js the timetable + her set's rules (pure) · room.js the room, the drinks, her chair, her five minutes · street.js the door + Yanky
//  ctx.comedy = { on, enter(), debug }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, setState } from "../../core/ctx.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH, ROOM } from "./data.js";
import * as Show from "./show.js";
import * as Room from "./room.js";
import "./street.js";

const F = { shut: null };
export const comedyOn = () => SWITCH.on && !(ctx.G && ctx.G.mode === "dina") && !!(ctx.timessq && ctx.timessq.on);
export const shut = () => (F.shut != null ? F.shut : holyNow());
export function enter(at = null) {
    const I = ctx.interiors[ROOM]; if (!I || !comedyOn() || shut()) return false; let door = null; if (at) try { const n = ctx.world.road.nearest(at.x, at.z, ctx.car.s, {}); door = { id: ROOM, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } catch (e) { /* no road here */ }
    if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") { ctx.foot.handoff(ROOM, door); return true; } I.enter({ exit: () => setState("footRun", { resume: "interior" }), door: ROOM, from: "foot" }); return true;
}
ctx.comedy = { get on() { return comedyOn(); }, enter, debug: { F, Show, Room, err: () => Room.R.err } };

