// ─────────────────────────────────────────────────────────────────────────
//  features/broadway — 🎭 THE SCHMALTZ THEATER (roadmap 85 C, ci/broadway; the plan with the owner's words: 3d/docs/next/ci-timessq.md › C). A real
//  theater behind the Schmaltz's front on Times Square-ish, with shows that are really played: people act, sing and change the scenery for four
//  minutes, at curtain times on the world's clock, the same second for everybody in the house.
//
//  data.js switch + prices + words · clock.js the timetable · room.js the room, tickets, her seat · house.js the building + the audience · stage.js
//  the stage manager · dance.js · wardrobe.js · sound.js · watch.js what she sees and does from her seat · shows/ the shows (data).
//
//  ctx.broadway = { on, now() → { show, title, t, on, inS, at }, enter(), ticket(kind), debug }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, setState } from "../../core/ctx.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH, ROOM, L, PERFS } from "./data.js";
import * as C from "./clock.js";
import { SHOWS, score } from "./shows/index.js";
import * as Room from "./room.js";
import * as Town from "./town.js";
import * as Stage_ from "./onstage.js";
import * as Street from "./street.js";
import * as Career from "./career.js";
import * as Producer from "./producer.js";
import * as Known from "./known.js";

const dina = () => !!(ctx.G && ctx.G.mode === "dina");
export const broadwayOn = () => SWITCH.on && !dina() && !!(ctx.timessq && ctx.timessq.on);
const roadDoor = p => { try { const n = ctx.world.road.nearest(p.x, p.z, ctx.car.s, {}); return { id: ROOM, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } catch (e) { return null; } };
const F = { shut: null }, shut = () => (F.shut != null ? F.shut : holyNow());
const door = () => { const M = ctx.manhattan, T = ctx.timessq && ctx.timessq.theater; if (!broadwayOn() || !M || !M.in() || !T) return null; const w = M.toWorld(T.x + T.nx * 0.5, T.z + T.nz * 0.5); return { x: w.x, z: w.z, nx: T.nx, nz: T.nz }; };
function enter(from = "foot") {
    const I = ctx.interiors[ROOM]; if (!I || dina()) return false; const p = door(); if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") { ctx.foot.handoff(ROOM, p ? roadDoor(p) : null); return true; }
    I.enter({ exit: () => setState("footRun", { resume: "interior" }), door: ROOM, from }); return true;
}
on("boot", () => {
    if (ctx.wallst && ctx.wallst.addRoomHook) ctx.wallst.addRoomHook("grill", rt => Known.grill(rt));
    if (!ctx.foot || !ctx.foot.addSpot) return; const spot = { r: 2.6, door: true, short: "ENTER", pos: door, label: () => (shut() ? "🔒 The Schmaltz — closed" : L.door), act: () => { if (shut()) { const o = ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu; if (o && ctx.foot.say) ctx.foot.say(o.obj, "The marquee says: " + L.shut, 3); return; } enter(); } };
    Object.defineProperty(spot, "walkIn", { get: () => (broadwayOn() && !shut() ? { id: ROOM } : null) }); ctx.foot.addSpot(spot);
});
ctx.broadway = {
    get on() { return broadwayOn(); },
    now() { const o = Room.state(); return o ? { show: o.P.show, title: SHOWS[o.P.show].title, t: o.t, on: o.on, inS: o.t < 0 ? -o.t : 0, at: PERFS[o.P.k].at, n: o.P.n } : null; },
    /** 🌟 How known she is, 0 … 100 (career.js): the ads, the town and the marquee read it. seen(gain, cap) = somebody saw her · rung = career.js › RUNGS */
    fame() { return SWITCH.on ? Math.round(Stage_.fame() * 10) / 10 : 0; }, seen: Stage_.seen, get rung() { return Stage_.car().r; }, get rungName() { return Career.RUNGS[Stage_.car().r].name; },
    /** 🎬 her own show while it runs: { id, stars … } | null · extras = Bluma's rows (producer.js) */
    get show() { return Producer.running(); }, extras: Producer.extras,
    /** 👮 somebody in uniform saw her (known.js): what he makes of it */
    cop: second => (broadwayOn() ? Known.cop(second) : null), fine: () => (broadwayOn() ? Known.ticket() : null),
    enter, ticket(kind) { const o = Room.state(); Room.giveTicket(o.P.n, kind, "debug"); if (Room.R.rt) { const B = Room.R.rt.data.bw; B.seat = Room.seatFor(Room.R.rt, kind); } },
    debug: { SWITCH, F, Known, Producer, Stage: Stage_, Street, Career, C, Room, Town, SHOWS, score, get B() { return Room.R.rt && Room.R.rt.data.bw; }, err: () => Room.R.err,
        /** Tonight's disaster, by name (mishaps.js › KINDS); undefined = by the dice again. */
        mishap(k) { Room.R.mishap = k; const B = Room.R.rt && Room.R.rt.data.bw; if (B) B.id = null; },
        /** Hold the stage at second t of a show (tests, pictures); null = let it run. */
        at(show, t) { C.force.t = show ? { show, t, n: (C.force.n = (C.force.n || 0)) } : null; } },
};
