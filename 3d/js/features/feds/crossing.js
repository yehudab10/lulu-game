// features/feds/crossing.js — 🧳 WHAT GOES OVER THE LINE WITH HER. Every frame on the highway: which state is she in? When it changes under her wheels: a chase →
// the locals stop (handoff.js); and what she had on her decides whether anybody writes it down. Quiet and clean, or quiet and unseen: nothing at all.
import { ctx, on, hook } from "../../core/ctx.js";
import { L } from "../law/cops.js";
import { EASY, HAND_L } from "./data.js";
import { lapWorld } from "../../world.js";
import * as R from "./rules.js";
import { S, live, stateNow, abroad, holy, solo, way, lulu, note, pick, emit, saveSoon } from "./state.js";
import { nearest } from "./stateline.js";
import { stopAtLine } from "./handoff.js";

export const C = { s: null, st: "", car: false, loot: null, easy: 0 };
const federal = list => { try { return ctx.fedprison && ctx.fedprison.on ? ctx.fedprison.federal(list) : []; } catch (e) { return []; } };
const hot = () => { try { return ctx.rob && ctx.rob.live !== false ? ctx.rob.hot | 0 : 0; } catch (e) { return 0; } };
/** A line in the file. → "open" | "more" | "" */
export function fact(k, what, w, o = {}) {
    const ev = R.add(S, Object.assign({ k, what }, o), w); if (!ev) return "";
    saveSoon(); note("fact", { k, what, w, got: ev }); if (ev === "open") emit("feds:stage", { stage: 1, how: "open" }); return ev;
}
/** She is over: from → to, by "road" | "tunnel" | "air". */
export function crossed(from, to, how, at = null) {
    const ch = how === "air" ? null : L.chase || (how === "tunnel" && C.chase && ctx.time - C.chase.t < 2 ? C.chase : null),          // (the town at the other end has already ended it when the tunnel says so)
        charges = ch ? ch.charges.slice() : [], stars = ch ? ch.heat : 0, fed = federal(charges), known = !!ch || (ctx.law && (ctx.law.reported || ctx.law.warrants.length > 0));
    const w = R.weigh({ stars, federal: fed.length > 0, hot: known ? hot() : 0, car: C.car && !!(ctx.foot && ctx.foot.vehicle) });
    S.cross++;
    let ev = ""; const writes = known && !holy() && !abroad() && solo();
    if (writes && w.w > 0) {
        const what = fed[0] || charges[0] || (hot() ? "HOT MONEY" : "A CAR THAT ISN'T HERS");
        C.loot = { t: ctx.time, i: S.facts.length }; ev = fact(ch ? "chase" : hot() >= R.RT.hotMin ? "hot" : "car", what, w.w, { from, to }); C.loot.f = S.facts[S.facts.length - 1];
        if (S.stage && w.serious) C.easy = 7;
    }
    note("cross", { from, to, how, stars, w: w.w, got: ev });
    if (ch && at) stopAtLine(at, way(), to); else if (L.chase) ctx.law.handOver("line", { say: HAND_L.river, grace: 10 });
    emit("feds:cross", { from, to, how, serious: w.serious, stars, charges, opened: ev === "open" });
}
hook("update", dt => {
    if (L.chase) C.chase = { charges: L.chase.charges.slice(), heat: L.chase.heat, t: ctx.time };
    if (!live() || !ctx.car || !lapWorld()) { C.s = null; return; }
    const st = stateNow(), s = ctx.car.s, road = ctx.state === "playing" && !ctx.world.district;
    if (road && C.s != null && C.st && st && st !== C.st && Math.abs(s - C.s) < 40) { const at = nearest(s), was = C.st; C.st = st; C.s = s; crossed(was, st, "road", at); }
    C.s = road ? s : null; C.st = st;
    if (C.car && !(ctx.foot && ctx.foot.vehicle)) C.car = false;
    if (C.easy > 0 && (C.easy -= dt) <= 0 && !(ctx.law && ctx.law.chasing)) lulu(pick(EASY));
}, -50);
// a car she took in front of somebody
on("foot:crime", e => { if (e && e.seen && (e.charges || []).some(c => /GRAND THEFT/.test(c))) C.car = true; });
on("streets:carjack", e => { if (e && e.witnessed) C.car = true; });
// the tunnel under the river from New Jersey, the helicopter: another way over
// (the Hollandaise Tunnel is the one from New Jersey: features/manhattan says which mouth, and which way)
on("manhattan:tunnel", e => { if (live() && e && e.id === "b") crossed(e.dir === "in" ? "NJ" : "NY", e.dir === "in" ? "NY" : "NJ", "tunnel"); });
on("chopper:up", e => { C.air = e && ctx.feds ? stateNow() : ""; });
on("chopper:down", () => { const to = stateNow(); if (live() && C.air && to && to !== C.air) crossed(C.air, to, "air"); C.air = ""; });
// what a job was worth comes a moment after they lose her (heist's own word)
on("heist:job", e => { if (e && e.phase === "escaped" && e.pay && C.loot && C.loot.f && ctx.time - C.loot.t < 3) { C.loot.f.loot = Math.round(e.pay); saveSoon(); note("loot", { n: e.pay }); } });
on("run:start", () => { C.s = null; C.chase = null; C.st = ""; C.car = false; C.easy = 0; });
export const crossDebug = { C, crossed, fact };
