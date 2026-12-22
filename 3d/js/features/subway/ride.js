// features/subway/ride.js — 🚇 BETWEEN MIDWOOD'S STATIONS, FROM INSIDE. useit/station.js finds the Q she can get on (its ✋, its boards);
// from there the ride is ours: a step into the station house, then the car (car.js) on the real train, the real Midwood in its windows
// (window.js), out of the next station's doors when the train stands there. The timetable is the train's own — the world's clock — so the
// ride takes exactly as long as it always did, and friends who got on the same train are in the same car.
//   ✋ sit / stand (or just push the stick) · near a stop, while there's another one on this train's way: STAY ON
//   the look button (C · △/Y · the button by the thumb): inside ↔ outside; the last choice is kept
import * as THREE from "three";
import { ctx, on, emit, setState, pick } from "../../core/ctx.js";
import { defineInterior, current } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { store, saveSoon } from "../../core/save.js";
import { input, glyph, addTouchButton } from "../../input.js";
import { hourNow } from "../../core/daytime.js";
import * as H from "../../hud.js";
import * as SFX from "../town/sfx.js";
import { icon } from "../../core/icons.js";
import { railAt, railNow, railProfile } from "../town/rail.js";
import { LINES } from "../qtrain/engine.js";
import { SWITCH, CAR as C, RIDE, SAY, LABEL } from "./data.js";
import { shell, crowd, lens } from "./car.js";
import { liveWindow } from "./window.js";

export const S3 = store("subway", { outside: false });
export const enabled = () => SWITCH.on && !!(ctx.enabled && ctx.enabled("useit")) && !(ctx.dina && ctx.dina.active);
const ST = () => ctx.useit && ctx.useit.debug && ctx.useit.debug.station;
const footF = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
const chased = () => !!((ctx.law && ctx.law.chasing) || (ctx.foot && ctx.foot.chasing));
const winter = () => { const m = (ctx.worldDate ? ctx.worldDate() : new Date()).getMonth(); return m >= 10 || m <= 2; };
/** The ride now: { tr, i, from, to, ahead, key } | null. */
export const RIDING = { now: null, rt: null, err: null, last: null };
const _r = {};
const warm = () => { const I = ctx.interiors.subwayCar; if (I) I.warm(); };

/** The stations after s on train tr's way, nearest first. */
function after(tr, s) { const S = ST(), out = []; for (let o = S.nextStop(tr, s); o; o = S.nextStop(tr, o)) out.push(o); return out; }
/** A line that goes on past s (Coney Island, Manhattan), when it runs → its table | null. */
const beyond = (tr, s) => (ST().nextStop(tr, s) ? null : LINES.find(l => l.L.on() && l.L.ride.stop === s.name) || null);

/** ✋ at a station's door: she goes in (a street moment, as before), and the car is round her as soon as it's ready. */
export function board({ s: from, q }) {
    const F = footF(), L = F && F.lulu, S = ST();
    if (!L || RIDING.now) return false;
    if (chased()) { if (ctx.foot.say) ctx.foot.say(L.obj, SAY.chased, 2.8); emit("useit:train", { from: from.name, to: null, refused: true }); return false; }
    warm();
    const tr = q.tr, ahead = after(tr, from), R = tr.prof || (tr.prof = railProfile(tr));
    const N = RIDING.now = { tr, i: q.i, from, to: q.to, ahead, key: `m${q.i}.${Math.floor((railNow() + R.off) / R.P)}`, F, inRoom: false };
    S.ST.riding = { from: from.i, to: q.to.i, tr, ahead };
    let t = 0;
    emit("useit:train", { from: from.name, to: q.to.name });
    if (ctx.earn && ctx.earn.first) ctx.earn.first("qTrain", "Your first ride on the Q");
    ctx.foot.script({
        update(dt) {
            t += dt;
            const o = L.obj;
            if (o.visible) {
                o.position.x += (from.door.x - o.position.x) * Math.min(1, dt * 5); o.position.z += (from.door.z - o.position.z) * Math.min(1, dt * 5);
                L.face(from.door.x, from.door.z, dt, 10); L.update(dt, { walk: 1.3 });
            }
            F.pos.set(o.position.x, 0, o.position.z);
            // (not loaded yet, a slow line: she's up on the train already, seen from the street, until it is)
            if (t > 0.6 && ctx.interiors.subwayCar.ready()) { Promise.resolve().then(() => inside(N)); return false; }
            if (t > 0.7) { o.visible = false; const r = railAt(tr, railNow(), _r); if (!r.on || (r.dwell && Math.abs(r.z - N.to.zc) < 1)) { out(N); return false; } }
            return true;
        },
        abort() { if (RIDING.now === N && !N.inRoom) { L.obj.visible = true; done(); } },
    });
    return true;
}
function done() { const S = ST(); if (S) S.ST.riding = null; RIDING.now = null; RIDING.rt = null; }

function inside(N) {
    if (RIDING.now !== N || ctx.state !== "footRun") { if (RIDING.now === N) { N.F.lulu.obj.visible = true; done(); } return; }
    const { F } = N;
    // (friends in the car: the same train is the same door, whichever station each of them came in by — together/rooms.js)
    const T = ctx.town.debug.S.T, w = N.tr.obj.parent.localToWorld(new THREE.Vector3(T.rail.x, 0, 0));
    N.street = F.pos.clone(); F.pos.set(w.x, 0, w.z);
    F.lulu.obj.visible = false; F.script = null; F.phase = "walk"; F.handoff = "interior"; N.inRoom = true;
    H.prompt("");
    try { if (!ctx.interiors.subwayCar.enter({ from: "subway", ride: N, exit: () => out(N) })) throw new Error("no room"); }
    catch (e) { RIDING.err = String(e && e.stack || e); console.error("[subway] car", e); out(N); }
}
/** Off the train: out of the doors of the station it stands in. */
function out(N) {
    if (RIDING.now !== N) return;
    const { F, to } = N;
    done(); RIDING.last = to.name;
    if (footF() !== F || !F) { if (ctx.state === "interior") setState("playing"); return; }
    const o = F.lulu.obj, x = to.door.x + Math.sin(to.face) * 1.2, z = to.door.z + Math.cos(to.face) * 1.2;
    F.pos.set(x, 0, z); o.visible = true; o.position.set(x, 0, z); o.rotation.y = to.face; F.handoff = null;
    if (ctx.state !== "footRun") setState("footRun", { resume: "subway" });
    if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = to.face;
    if (ctx.foot.say && Math.random() < 0.7) ctx.foot.say(o, pick(SAY.off), 2.2);
    emit("useit:trainOff", { at: to.name });
}

// ── the room ──
function build(rt) {
    rt.root.visible = false;
    const d = rt.data, N = rt.opts.ride, tr = N.tr, flip = tr.cfg.dir < 0, S = ST();
    const hour = hourNow ? hourNow() : 12, dark = ((ctx.atmos && ctx.atmos.night) || 0) > 0.5, names = [N.from, ...N.ahead].map(s => s.name), end = beyond(tr, N.ahead[N.ahead.length - 1]);
    if (end) names.push(end.L.stops[end.L.stops.length - 1].name.split(" · ")[0]);
    Object.assign(d, { t: 0, v: 0, up: false, stay: false, said: 0, leaving: 0, N, names });
    d.car = shell(rt, { strip: names, ads: SAY.ads, dark });
    d.riders = crowd(rt, { seed: N.key, hour, cold: winter() });
    d.talker = d.riders[0] && d.riders[0].p.obj;
    d.seat = { x: C.W - 0.36, z: C.seats[0], ry: -Math.PI / 2 };
    rt.lulu.obj.position.set(d.seat.x, 0, d.seat.z); rt.lulu.obj.rotation.y = d.seat.ry; rt.luluPose = { sit: true };
    rt.bounds = { x0: -C.W + 0.62, x1: C.W - 0.62, z0: -C.LEN + 0.5, z1: C.LEN - 0.5 };
    const base = new THREE.Matrix4().makeRotationY(flip ? Math.PI : 0).setPosition(0, C.floor, C.at * (flip ? -1 : 1));
    d.win = liveWindow(rt, { place: m => { tr.obj.updateWorldMatrix(true, false); return m.multiplyMatrices(tr.obj.matrixWorld, base); }, hide: tr.obj, open: () => d.car.open });
    const offer = () => { const k = N.ahead.indexOf(N.to); return !d.leaving && d.u > RIDE.stayFrom && k >= 0 && k < N.ahead.length - 1 ? N.ahead[k + 1] : null; };
    d.offer = offer;
    // (past the last station in town the line's own "stay on" has the ✋: features/qtrain)
    const line = () => N.to === N.ahead[N.ahead.length - 1] && !!beyond(tr, N.to) && !chased();
    d.hot = rt.hot({ id: "seat", x: d.seat.x, z: d.seat.z, r: 1.3, enabled: () => !d.leaving && !line(),
        label: () => { const n = offer(); return n ? (d.stay ? LABEL.off + N.to.name : LABEL.stay + n.name) : d.up ? LABEL.sit : LABEL.stand; },
        action: () => { if (offer()) d.stay = !d.stay; else if (d.up) sit(rt); else stand(rt); } });
    rt.hintHtml = () => `${glyph("move")} walk · ${glyph("interact")} use · ${glyph("camera")} outside`;
    rt.askLeave = async () => { rt.bubble(SAY.moving, rt.lulu.obj, 2.6); };
    rt.updateCamera = (dt, snap) => lens(rt, d, dt, snap);
    RIDING.rt = rt;
    d.win.tick(0);
    if (S3.outside) d.win.outside(true);
}
function sit(rt) { const d = rt.data; d.up = false; rt.luluPose = { sit: true }; }
function stand(rt) { const d = rt.data; d.up = true; rt.luluPose = null; rt.lulu.obj.position.set(C.W - 0.75, 0, d.seat.z); if (Math.random() < 0.5) rt.bubble(pick(SAY.stand), rt.lulu.obj, 2.4); }

function tick(rt, dt) {
    const d = rt.data, N = d.N;
    if (!N || !d.win) return;
    const tr = N.tr, r = railAt(tr, railNow(), _r);
    d.t += dt;
    if (input.pressed && input.pressed.camera && ctx.time !== d.lookT) { d.lookT = ctx.time; flip(); }
    d.win.tick(dt);
    if (rt.disposed) return;
    const span = N.to.zc - N.from.zc;
    d.u = r.on ? (r.z - N.from.zc) / (span || 1) : 1;
    d.v += ((r.on ? r.v / 14 : 0) - d.v) * Math.min(1, dt * 3);
    // the doors: open while it stands in a station, shut before it goes
    const here = r.on && r.dwell, want = here ? 1 : 0, k = d.car.open + Math.max(-dt / RIDE.doors, Math.min(dt / RIDE.doors, want - d.car.open));
    if (want && !d.wasHere) SFX.chime(0.7);
    d.wasHere = here; d.car.doors(k);
    const at = N.ahead.findIndex(s => Math.abs(s.zc - r.z) < 1), idx = here && at >= 0 ? at + 1 : here ? 0 : N.ahead.indexOf(N.to) + 1;
    d.car.stripAt(idx, here);
    // the stick stands her up; a friend on her seat: she slides along to the next free one
    if (!d.up && !d.leaving && !ctx.dialogOpen && d.t > 0.8 && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.5) stand(rt);
    if (!d.up && (d.shuffle = (d.shuffle || 0.4) - dt) < 0) {
        d.shuffle = 0.5 + Math.random();
        const others = ctx.together && ctx.together.mates ? ctx.together.mates() : [], taken = z => others.some(m => Math.abs(m.z - z) < 0.5 && m.x > 0.5);
        if (taken(d.seat.z) && Math.random() < 0.6) { const f = C.seats.find(z => !taken(z)); if (f != null) d.seat.z = f; }
    }
    { const P = d.offer() && d.up ? rt.lulu.obj.position : d.seat; d.hot.x = P.x; d.hot.z = P.z; }
    if (!d.said && d.u > 0.18 && !ctx.dialogOpen) { d.said = 1; rt.bubble(pick(SAY.ride), rt.lulu.obj, 2.8); }
    if (d.said === 1 && d.u > 0.62 && d.talker && !ctx.dialogOpen) { d.said = 2; rt.bubble(rt.seeded("say", () => pick(SAY.rider)).replace("{to}", title(N.to.name)), d.talker, 3); }
    // there: she stays on (the train goes on to the stop after), or the doors open and she's out
    const there = !r.on || (r.dwell && Math.abs(r.z - N.to.zc) < 1);
    if (there && !d.leaving) {
        const n = r.on && d.stay && d.offer();
        if (n) { N.from = N.to; N.to = n; d.stay = false; d.said = 0; ST().ST.riding.to = n.i; emit("useit:train", { from: N.from.name, to: n.name }); return; }
        d.leaving = 0.001;
        if (!d.up) stand(rt);
    }
    if (d.leaving) { d.leaving += dt; if (d.leaving > (r.on ? RIDE.doors * 0.8 : 0) && !rt.leaving) rt.leave(); }
}
const title = s => s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

defineInterior({
    id: "subwayCar", name: "the Q", short: "the Q", emoji: "🚇", title: "THE Q", tagline: null,
    model: "homesKit", models: ["npcMan", "npcWoman", "npcKid", "town_bochur"],
    music: "../story-relax.mp3", light: "indoor", sky: "#BFE3F7",
    cam: { fixed: true }, walkSpeed: 1.9, noWalkOut: true, sharedLife: false,
    build, tick,
    luluPost(rt) { const d = rt.data, o = rt.lulu.obj; if (d.seat && !d.up) { o.position.set(d.seat.x, 0, d.seat.z); o.rotation.y = d.seat.ry; rt.vel.set(0, 0, 0); } },
    dispose(rt) { const d = (rt && rt.data) || (RIDING.rt && RIDING.rt.data); if (d && d.win) d.win.dispose(); RIDING.rt = null; },
});
SHARED.subwayCar = () => (RIDING.now ? RIDING.now.key : null);

// ── the look button: inside ↔ outside, on every ride where there's an outside to see ──
export function flip(to = null) {
    const rt = RIDING.rt, w = rt && !rt.disposed && rt.data.win;
    if (!w || ctx.dialogOpen) return false;
    w.outside(to == null ? !w.out : !!to);
    S3.outside = w.out; saveSoon();
    const b = document.getElementById("tx_subwayLook"); if (b) paintButton(b, w.out);
    emit("subway:look", { outside: w.out });
    return true;
}
const paintButton = (b, isOut) => { b.innerHTML = `${icon(isOut ? "window" : "video", { size: 24 })}<small>${isOut ? LABEL.inside : LABEL.outside}</small>`; };
on("boot", () => {
    const b = addTouchButton({ id: "subwayLook", emoji: "🎥", label: LABEL.outside, action: "camera", visible: () => !!(RIDING.rt && !RIDING.rt.disposed && RIDING.rt.data.win) });
    if (b) paintButton(b, S3.outside);
    const T = ST() && ST().TRAIN;
    if (!T) return;
    // (the in-town ride of Midwood's Q is ours; another town's own line — Jerusalem's tram — keeps station.js's)
    const old = T.act, find = T.find, own = () => ctx.town && ctx.town.def && ctx.town.def.rail && ctx.town.def.rail.ride;
    T.act = c => (enabled() && !own() ? board(c) : old(c));
    T.find = () => { const c = find(); if (c && enabled() && !own()) warm(); return c; };
});
// (a new day / the title: a ride broken off is over)
const reset = () => { if (RIDING.now) done(); };
on("title", reset); on("run:start", reset);
export { warm, current, stand, sit };
