// features/subway/far.js — 🚉 THE STATIONS PAST MIDWOOD: Broadway · Gelt St, Times Square-ish (down the stairs), Coney Island's terminal
// (up). The hall is station.js's (a look, an agent, what dress.js stands in it), the platform is track.js's; the trains here run on the
// world's clock: one each way every FAR.every s. ✋ on the street: a train stands there → RIDE, as ever; none → GO IN (qtrain/engine.js
// asks ctx.subway.far). Any line made with makeLine() has its stations here by itself; a new stop = a row in LOOKS + AGENTS.
import * as THREE from "three";
import { ctx, setState } from "../../core/ctx.js";
import { railNow } from "../town/rail.js";
import { LINES, footF } from "../qtrain/engine.js";
import { FAR as F, FSAY, LOOKS } from "./data.js";
import { h01 } from "./car.js";
import { HERE } from "./station.js";
import { ROOM } from "./track.js";
import "./old.js";
import { enabled, enter, leaveTo, STEP } from "./ride.js";

/** The train at far stop `id` going `dir` (−1 home · 1 on) at time t → { n: its number, z: m from where it stands (the way it goes = +),
 *  v: 0…1, here: its doors can open, eta: s till it stands here (0 = now) }. The two directions come half a turn apart. */
export function farAt(id, dir, t = railNow(), o = {}) {
    const T = t + (h01("far" + id) + (dir > 0 ? 0.5 : 0)) * F.every, n = Math.floor(T / F.every), u = T - n * F.every, end = F.come + F.stand;
    o.n = n; o.here = false; o.v = 0; o.on = true; o.z = 0; o.eta = 0;
    if (u < F.come) { const k = 1 - u / F.come; o.z = -F.run * k * k; o.v = k; o.eta = F.come - u; }
    else if (u < end) o.here = true;
    else if (u < end + F.go) { const k = (u - end) / F.go; o.z = F.run * k * k; o.v = k; o.eta = F.every - u + F.come; }
    else { o.on = false; o.z = F.run; o.eta = F.every - u + F.come; }
    return o;
}
export const farKey = (id, dir, t = railNow()) => `h${id}${dir > 0 ? "+" : "-"}${farAt(id, dir, t).n}`;
const lineOf = id => LINES.find(l => l.L.stops.some(s => s.id === id));
const title = s => s[0] + s.slice(1).toLowerCase();

/** The two ways out of stop k of line l: [home, on] (no train on past the last stop: null). */
function waysOf(l, k, hall) {
    const L = l.L, s = L.stops[k - 1];
    return [-1, 1].map(dir => {
        const to = k + dir; if (to > L.stops.length) return null;
        const id = to ? L.stops[to - 1].id : "home", rest = [];
        for (let i = to; i >= 0 && i <= L.stops.length; i += dir) rest.push(i ? L.stops[i - 1].name.split(" · ")[0] : "BROOKLYN");
        const standing = () => farAt(s.id, dir).here, on = () => { STEP.paid = true; l.board(id, farKey(s.id, dir), s.id); };
        return { dir, sign: rest[0], sub: rest.length > 1 ? "then " + rest.slice(1).join(" · ") : dir < 0 ? L.ride.stop : "last stop", standing,
            go: dash => (dash && standing() ? on() : track({ stop: s.name, id: s.id, dir, sign: rest[0], at: (t, o) => farAt(s.id, dir, t, o), on, down: () => hall(true) }, s)) };
    });
}
/** Onto the platform; through the little door at its end and back (old.js). */
function track(visit, s) {
    visit.old = () => enter("subwayOld", { exit: () => { visit.fromOld = true; track(visit, s); } }, () => street(s));
    return enter("subwayTrack", { visit, exit: () => leaveTo(ROOM.v, s, () => street(s)) }, () => street(s));
}
/** Up the stairs (out of the doors) of stop s, onto its own street. */
function street(s) {
    const f = footF(); if (!f || !f.lulu) { if (ctx.state !== "playing") setState("playing"); return; }
    const w = s.at(), o = f.lulu.obj; f.pos.set(w.x, 0, w.z); o.visible = true; o.position.set(w.x, 0, w.z); o.rotation.y = w.h || 0; f.handoff = null;
    if (ctx.state !== "footRun") setState("footRun", { resume: "subway" });
    if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = w.h || 0;
    if (s.up) { try { s.up(); } catch (e) { console.error("[subway] up", e); } }
}
/** Into the hall of the far stop `id`. */
export function farHall(id, inside = false) {
    const l = lineOf(id), f = footF(); if (!l || !f) return false;
    const k = l.L.stops.findIndex(s => s.id === id) + 1, s = l.L.stops[k - 1], under = !!(LOOKS[s.name] || {}).under;
    const v = HERE.v = { stop: s.name, line: l.L.id, leave: null, back: inside, far: true };
    v.ways = waysOf(l, k, back => farHall(id, back));
    v.board = () => v.ways.filter(Boolean).map(w => ({ line: "Q", color: "#FCCC0A", to: w.sign, eta: farAt(id, w.dir).eta })).sort((a, b) => a.eta - b.eta);
    v.next = () => { const r = v.board()[0], T = FSAY.down; return !r ? FSAY.noTrain : (r.eta <= 0 ? T.now : T.next.replace("{to}", title(r.to)).replace("{n}", Math.max(5, Math.round(r.eta / 5) * 5))).replace(/down there/, under ? "down there" : "up there").replace(/Down the stairs/, under ? "Down the stairs" : "Up the stairs"); };
    const w = s.at(); f.pos.set(w.x, 0, w.z);
    return enter("subwayHall", { visit: v, exit: () => leaveTo(v, s, () => street(s)) }, () => street(s));
}
/** What qtrain/engine.js asks on the street of a far stop: has it a station, does a train stand there, in with her. */
export const far = {
    has: s => !!(enabled() && s && LOOKS[s.name]),
    standing: (id, dir) => farAt(id, dir).here, key: farKey,
    enter: id => { warmRooms(); return farHall(id); }, warm: () => warmRooms(),
};
function warmRooms() { for (const id of ["subwayHall", "subwayTrack"]) { const I = ctx.interiors[id]; if (I) I.warm(); } }
