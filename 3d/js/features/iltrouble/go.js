// features/iltrouble/go.js — 🚗 in and out of the station: Mizrahi's car (the travel card), back to where she was picked up, the shuk, the plane.
import { ctx, setState, emit } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { transit, enterRoom, arrive, cardHide } from "../abroad/kit.js";
import { PL } from "../town/plan.js";
import { LOT, RIDE, CAKE, OUT, SCRUB } from "./data.js";
import { S, V, save, pick, putHer, herSay, W } from "./state.js";

const ROOM = "ilstation";
export const placeName = id => { const x = ctx.abroad.destinations().find(q => q.id === id); return x ? x.name : ""; };
const at = id => { const A = ctx.abroad.debug.S; if (A.at !== id) { A.at = id; save(); } };
const door = () => ({ x: LOT.door.x + 3.3, z: LOT.door.z - 1.2, h: Math.PI });
/** Leave whatever she's in, then f (from behind the card). */
function leaveThen(f) { const r = current(); if (r && !r.disposed) { r.opts.exit = f; if (!r.leaving) r.leave(); } else f(); }
/** (a town puts her down climbing out of nothing for a second: a spot of her own counts once she's on her feet) */
const walking = () => new Promise(res => { const t0 = performance.now(), k = () => (ctx.state === "footRun" && ctx.foot.active && ctx.foot.phase === "walk") || performance.now() - t0 > 15000 ? res() : setTimeout(k, 50); k(); });
/** Down on foot in a destination, at a spot of its own (local) or where it puts everybody. */
function land(dest, spot, line, sub, hold = 1.4, after = null) {
    transit(() => arrive(async () => { const d = ctx.abroad.destinations().find(q => q.id === dest); at(dest); const ok = d ? await d.go() : false; if (ok === false) return false; if (spot) { await walking(); putHer(spot.x, spot.z, spot.h || 0); } return true; })
        .then(ok => { if (!ok) ctx.abroad.startAbroad(); else if (after) after(); }), line, sub, hold);
}
/** Mizrahi's car, from anywhere over there. */
export function goStation(line, sub) { V.going = 1; leaveThen(() => transit(() => { at("jerusalem"); enterRoom(ROOM, { exit: toStreet }).then(ok => { if (!ok) { cardHide(); ctx.abroad.startAbroad(); } }); }, line, sub, 2.4)); }
/** Out of the front door onto Yaffo. */
export function toStreet() { out(door()); }
function out(p, say = "") {
    const T = ctx.town, F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, done = () => { emit("iltrouble:street", {}); if (say) setTimeout(() => herSay(say, 3.4), 500); };
    if (T && T.active && T.id === LOT.town && F && F.pos && ctx.foot.active) { setState("footRun", { resume: "interior" }); putHer(p.x, p.z, p.h); return done(); }
    land("jerusalem", p, "🚓 Yaffo Street", "out the door", 0.8, done);
}
/** …and out of the back one, round the side. */
export function goAlley(rt) { rt.opts.exit = () => out({ x: LOT.door.x + 2.4, z: LOT.door.z - 9, h: Math.PI }, CAKE.hers[1]); rt.leave(); void OUT; }
/** The lift back to where she was picked up. */
export function goBack(rt, back) { rt.opts.exit = () => land(back.dest, back.x != null ? { x: back.x, z: back.z, h: back.h || 0 } : null, `🚓 → ${placeName(back.dest)}`, pick(RIDE.again)[1], 2); rt.leave(); }
/** Round to the shuk, where the crates are. */
export function goCrates(rt) { rt.opts.exit = () => { const p = SPOT; out({ x: p.x + p.nx * 1.7, z: p.z + p.nz * 1.7, h: Math.atan2(-p.nx, -p.nz) }); setTimeout(() => emit("iltrouble:crates", {}), 700); }; rt.leave(); void SCRUB; }
export function goPlane(rt) { rt.opts.exit = () => ctx.abroad.deport("station"); rt.leave(); }
/** Shimon's corner, behind the stalls, off the sidewalk (local; n = out toward whoever stands before it). */
export const SPOT = { x: -21, z: -161.6, nx: 1, nz: 0 };
export const spotWorld = () => { const p = W(SPOT.x, SPOT.z), q = W(SPOT.x + SPOT.nx, SPOT.z + SPOT.nz); return { x: p.x, z: p.z, nx: q.x - p.x, nz: q.z - p.z, yaw: Math.atan2(SPOT.nx, SPOT.nz) + PL.ROT }; };
void S;
