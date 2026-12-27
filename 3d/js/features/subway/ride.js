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
import { saveSoon, wallet } from "../../core/save.js";
import { input, glyph, addTouchButton } from "../../input.js";
import { registerState } from "../../core/ctx.js";
import { addUse } from "../useit/index.js";
import { hourNow } from "../../core/daytime.js";
import * as H from "../../hud.js";
import * as SFX from "../town/sfx.js";
import { trainSound, trainQuiet } from "./sound.js";
import { icon } from "../../core/icons.js";
import { railAt, railEta, railNext, railNow, railProfile, railRun, weekday } from "../town/rail.js";
import { LINES } from "../qtrain/engine.js";
import { SWITCH, CAR as C, RIDE, SAY, LABEL, FARE, FSAY, FLABEL } from "./data.js";
import { S as S3, holy, coins } from "./fare.js";
import { HERE } from "./station.js";
import { UP } from "./platform.js";
import { shell, crowd, cards, lens, hold } from "./car.js";
import { liveWindow } from "./window.js";
import { stage, rideStarts } from "./acts.js";
import { NEXTCAR } from "./acts-data.js";

export { S3 };
export const enabled = () => SWITCH.on && !!(ctx.enabled && ctx.enabled("useit")) && !(ctx.dina && ctx.dina.active);
const ST = () => ctx.useit && ctx.useit.debug && ctx.useit.debug.station;
const footF = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
const chased = () => !!((ctx.law && ctx.law.chasing) || (ctx.foot && ctx.foot.chasing));
const winter = () => { const m = (ctx.worldDate ? ctx.worldDate() : new Date()).getMonth(); return m >= 10 || m <= 2; };
export const STEP = { lost: null, paid: false };
/** The ride now: { tr, i, from, to, ahead, key } | null. */
export const RIDING = { now: null, rt: null, err: null, last: null };
const _r = {};
const warm = () => { const I = ctx.interiors.subwayCar; if (I) I.warm(); };

/** The stations after s on train tr's way, nearest first. */
function after(tr, s) { const S = ST(), out = []; for (let o = S.nextStop(tr, s); o; o = S.nextStop(tr, o)) out.push(o); return out; }
/** A line that goes on past s (Coney Island, Manhattan), when it runs → its table | null. */
const beyond = (tr, s) => (ST().nextStop(tr, s) ? null : LINES.find(l => l.L.on() && l.L.ride.stop === s.name) || null);

/** A ride about to begin: on train q.tr (the i-th) at station `from`. */
function begin(from, q) {
    const tr = q.tr, ahead = after(tr, from), R = tr.prof || (tr.prof = railProfile(tr)), F = footF();
    const N = RIDING.now = { tr, i: q.i, from, first: from, car: 0, to: q.to || ahead[0], ahead, key: `m${q.i}.${railRun(tr, railNow())}`, F, inRoom: false };
    ST().ST.riding = { from: from.i, to: N.to.i, tr, ahead };
    emit("useit:train", { from: from.name, to: N.to.name });
    rideStarts();
    if (ctx.earn && ctx.earn.first) ctx.earn.first("qTrain", "Your first ride on the Q");
    return N;
}
/** The fare on the run: the card taps, two coins; with none in her pocket the agent waves her through, and remembers. */
function payOnTheRun(where) {
    if (holy()) return;
    if (coins() >= FARE.price && wallet.spend(FARE.price)) { H.toast(`−${FARE.price} 💰`, "red"); emit("subway:fare", { stop: where, how: "paid" }); return; }
    S3.owes++; saveSoon();
    const F = footF(); if (F && F.lulu && ctx.state === "footRun" && ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(FSAY.broke).replace("*sigh* ", ""), 2.4);
    emit("subway:fare", { stop: where, how: "owes" });
}
// (the lines that leave town begin in features/qtrain: the same fare, unless she has paid it — up from a platform, or staying on)
/** ✋ at a station's door while her train stands there: straight through — the card taps on the way — up the stairs and on. Then the car is
 *  round her as soon as it's ready. (With time to spare she goes IN instead: the hall, the platform, below.) */
export function board({ s: from, q }) {
    const F = footF(), L = F && F.lulu;
    if (!L || RIDING.now) return false;
    if (chased()) { if (ctx.foot.say) ctx.foot.say(L.obj, SAY.chased, 2.8); emit("useit:train", { from: from.name, to: null, refused: true }); return false; }
    payOnTheRun(from.name);
    warm();
    const N = begin(from, q), tr = N.tr;
    let t = 0;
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
            if (t > 0.6 && ctx.interiors.subwayCar.ready()) { Promise.resolve().then(() => { if (RIDING.now === N && ctx.state === "footRun") inside(N); else if (RIDING.now === N) { o.visible = true; done(); } }); return false; }
            if (t > 0.7) { o.visible = false; const r = railAt(tr, railNow(), _r); if (!r.on || (r.dwell && Math.abs(r.z - N.to.zc) < 1)) { out(N); return false; } }
            return true;
        },
        abort() { if (RIDING.now === N && !N.inRoom) { L.obj.visible = true; done(); } },
    });
    return true;
}
function done() { const S = ST(); if (S) S.ST.riding = null; RIDING.now = null; RIDING.rt = null; }

// (from one room straight into the next: the state between them — a room can't open while the one before it is still the state)
registerState("subwayStep", { hud: true, touch: false, pausable: false, world: false, driving: false, update() { if (STEP.lost && ctx.stateT > 0.5) { STEP.lost(); } } });
/** Into room `id` from the street or from another room of ours. `lost`: it couldn't be opened → back to the street. */
export function enter(id, opts, lost) {
    const F = footF(); if (!F) return false;
    F.lulu.obj.visible = false; F.script = null; F.phase = "walk"; F.handoff = "interior";
    H.prompt("");
    if (ctx.state === "interior") setState("subwayStep");
    STEP.lost = null;
    try { if (!ctx.interiors[id].enter(Object.assign({ from: "subway" }, opts))) throw new Error("no room " + id); return true; }
    catch (e) { RIDING.err = String(e && e.stack || e); console.error("[subway] " + id, e); if (lost) lost(); return false; }
}
function inside(N) {
    // (friends in the car: the same train is the same door, whichever station each of them came in by — together/rooms.js)
    const T = ctx.town.debug.S.T, w = N.tr.obj.parent.localToWorld(new THREE.Vector3(T.rail.x, 0, 0));
    N.F.pos.set(w.x, 0, w.z); N.inRoom = true;
    enter("subwayCar", { ride: N, exit: () => out(N) }, () => out(N));
}
/** Out of station s's doors, on foot. */
function street(s, line) {
    const F = footF(); if (!F) { if (ctx.state !== "playing") setState("playing"); return; }
    const o = F.lulu.obj, x = s.door.x + Math.sin(s.face) * 1.2, z = s.door.z + Math.cos(s.face) * 1.2;
    F.pos.set(x, 0, z); o.visible = true; o.position.set(x, 0, z); o.rotation.y = s.face; F.handoff = null;
    if (ctx.state !== "footRun") setState("footRun", { resume: "subway" });
    if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = s.face;
    if (line && ctx.foot.say) ctx.foot.say(o, line, 2.2);
}
/** Off the train: out of the doors of the station it stands in. */
function out(N) {
    if (RIDING.now !== N) return;
    if (N.hop) { N.hop = false; inside(N); return; }           // (into the next car)
    const { to } = N;
    done(); RIDING.last = to.name;
    street(to, Math.random() < 0.7 ? pick(SAY.off) : null);
    emit("useit:trainOff", { at: to.name });
}

// ── the room ──
function build(rt) {
    rt.root.visible = false;
    const d = rt.data, N = rt.opts.ride, tr = N.tr, flip = tr.cfg.dir < 0, S = ST();
    const hour = hourNow ? hourNow() : 12, dark = ((ctx.atmos && ctx.atmos.night) || 0) > 0.5, names = [N.first, ...N.ahead].map(s => s.name), end = beyond(tr, N.ahead[N.ahead.length - 1]);
    if (end) names.push(end.L.stops[end.L.stops.length - 1].name.split(" · ")[0]);
    Object.assign(d, { t: 0, v: 0, up: false, stay: false, said: 0, leaving: 0, N, names });
    d.car = shell(rt, { strip: names, ads: cards(N.key, SAY.ads), dark });
    const key = N.key + (N.car ? "c" + N.car : ""), G = d.stage = stage(rt, d, { key, hour, holy: holy(), u: () => d.u || 0, next: () => { N.car++; N.hop = true; rt.leave(); } });
    d.riders = crowd(rt, { seed: key, hour, cold: winter(), clear: G.clear, fill: G.act && G.act.fill });
    if (G.build) G.build(); G.stand = () => stand(rt, true); G.sit = () => sit(rt);
    d.talker = d.riders[0] && d.riders[0].p.obj;
    d.seat = { x: C.W - 0.36, z: C.seats[0], ry: -Math.PI / 2 };
    rt.lulu.obj.position.set(d.seat.x, 0, d.seat.z); rt.lulu.obj.rotation.y = d.seat.ry; rt.luluPose = { sit: true };
    rt.bounds = { x0: -C.W + 0.68, x1: C.W - 0.68, z0: -C.LEN + 0.5, z1: C.LEN - 0.5 };
    if (N.car) { d.up = true; rt.luluPose = null; rt.lulu.obj.position.set(0, 0, C.LEN - 1.5); rt.lulu.obj.rotation.y = Math.PI; d.said = 1; rt.timers.push({ once: true, t: 0.7, gate: false, fn: () => rt.bubble(pick(NEXTCAR.say), rt.lulu.obj, 2.4) }); }
    const base = new THREE.Matrix4().makeRotationY(flip ? Math.PI : 0).setPosition(0, C.floor, C.at * (flip ? -1 : 1));
    d.win = liveWindow(rt, { place: m => { tr.obj.updateWorldMatrix(true, false); return m.multiplyMatrices(tr.obj.matrixWorld, base); }, hide: tr.obj, open: () => d.car.open });
    const offer = () => { const k = N.ahead.indexOf(N.to); return !d.leaving && d.u > RIDE.stayFrom && k >= 0 && k < N.ahead.length - 1 ? N.ahead[k + 1] : null; };
    d.offer = offer;
    // (past the last station in town the line's own "stay on" has the ✋: features/qtrain)
    const line = () => N.to === N.ahead[N.ahead.length - 1] && !!beyond(tr, N.to) && !chased();
    d.hot = rt.hot({ id: "seat", x: d.seat.x, z: d.seat.z, r: 1.3, enabled: () => !d.leaving && !line() && !(d.stage.open() && !d.up),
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
function stand(rt, quiet = false) { const d = rt.data; d.up = true; rt.luluPose = null; rt.lulu.obj.position.set(C.W - 0.75, 0, d.seat.z); if (!quiet && Math.random() < 0.5) rt.bubble(pick(SAY.stand), rt.lulu.obj, 2.4); }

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
    d.wasHere = here; d.car.doors(k); trainSound(d.snd = d.snd || {}, { k, v: r.on ? r.v : 0, z: r.z, inside: true });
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
    if (!d.win.out) d.stage.tick(dt); const act = d.stage.act;
    if (!d.said && d.u > 0.18 && !act && !ctx.dialogOpen) { d.said = 1; rt.bubble(pick(SAY.ride), rt.lulu.obj, 2.8); }
    if (d.said === 1 && !act && d.u > 0.62 && d.talker && !ctx.dialogOpen) { d.said = 2; rt.bubble(rt.seeded("say", () => pick(SAY.rider)).replace("{to}", title(N.to.name)), d.talker, 3); }
    // there: she stays on (the train goes on to the stop after), or the doors open and she's out
    const there = !r.on || (r.dwell && Math.abs(r.z - N.to.zc) < 1);
    // (in the middle of a word at her stop: the doors wait as long as the train does, then it's the next one)
    if (there && r.on && !d.leaving && (d.stage.busy || ctx.dialogOpen)) { d.held = true; return; }
    if (!there && d.held && !d.leaving) { d.held = false; const n = N.ahead[N.ahead.indexOf(N.to) + 1]; if (n) { N.from = N.to; N.to = n; d.stay = false; ST().ST.riding.to = n.i; emit("useit:train", { from: N.from.name, to: n.name }); rt.bubble(pick(SAY.missed), rt.lulu.obj, 2.6); return; } d.leaving = 0.001; rt.leave(); return; }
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
    id: "subwayCar", needs: o => !!o.ride, name: "the Q", short: "the Q", emoji: "🚇", title: "THE Q", tagline: null,
    model: "homesKit", models: ["npcMan", "npcWoman", "npcKid", "town_bochur"],
    music: "../story-relax.mp3", light: "indoor", sky: "#BFE3F7",
    cam: { fixed: true }, walkSpeed: 1.9, noWalkOut: true, sharedLife: false,
    build, tick,
    luluPost(rt, dt) { const d = rt.data, o = rt.lulu.obj; if (d.seat && !d.up) { o.position.set(d.seat.x, 0, d.seat.z); o.rotation.y = d.seat.ry; rt.vel.set(0, 0, 0); return; }
        // (standing still by a row of straps while it moves: a hand goes up)
        const near = d.up && Math.abs(o.position.x) > 0.3 && Math.hypot(rt.vel.x, rt.vel.z) < 0.25 && d.v > 0.12 && !d.leaving;
        d.holdK = (d.holdK || 0) + ((near ? 1 : 0) - (d.holdK || 0)) * Math.min(1, dt * 6);
        hold(rt.lulu, d.holdK); },
    dispose(rt) { const d = (rt && rt.data) || (RIDING.rt && RIDING.rt.data); if (d) trainQuiet(d.snd || {}); if (d && d.win) d.win.dispose(); RIDING.rt = null; },
});
SHARED.subwayCar = () => (RIDING.now ? RIDING.now.key + (RIDING.now.car ? "c" + RIDING.now.car : "") : null);

// ── 🚉 going in: the hall, the platform, the train ──
/** The two ways out of station s: each a train's direction, what's down that way, and how she gets there. */
function waysOf(s, v) {
    const S = ST(), trs = S.trains();
    return [-1, 1].map(dir => {
        const next = () => railNext(trs, dir, s.zc, railNow()), tr = next(); if (!tr) return null;          // (two Qs run that way: whichever comes first)
        const ahead = after(tr, s), line = beyond(tr, ahead.length ? ahead[ahead.length - 1] : s);
        if (!ahead.length && !line) return null;
        const names = ahead.map(q => q.name).concat(line ? line.L.stops.map(o => o.name.split(" · ")[0]) : []);
        const standing = () => { const r = railAt(next(), railNow(), _r); return !!(r.on && r.dwell && Math.abs(r.z - s.zc) < 1); };
        const on = (tr = next()) => {          // (tr: the one whose doors she walked through, also if they shut behind her)
            if (ahead.length) { const N = begin(s, { tr, i: trs.indexOf(tr), to: ahead[0] }); inside(N); return; }
            STEP.paid = true; line.board(line.L.id, line.L.id[0] + railRun(tr, railNow()));           // (this train leaves town: the line's own ride)
        };
        const way = { dir, sign: names[0], sub: names.length > 1 ? "then " + names.slice(1).join(" · ") : "last stop", standing,
            go: dash => (dash && standing() ? on() : enter("subwayPlatform", { visit: { stop: s.name, zc: s.zc, dir, sign: names[0], tr, next, on, down: () => hall(s, true) }, exit: () => leaveTo(UP.v, s) }, () => street(s))) };
        return way;
    });
}
/** Where a room of the station lets her out: where she asked to go (up, down, on the train), or the street. */
export function leaveTo(v, s, out = () => street(s)) { const go = v && v.leave; if (v) v.leave = null; if (go) go(); else out(); }
export function hall(s, inside = false) {
    const F = footF(); if (!F) return false;
    const v = HERE.v = { stop: s.name, line: "midwood", leave: null, back: inside };
    v.ways = waysOf(s, v);
    v.board = () => { const t = railNow(), rows = []; for (const w of v.ways) if (w) { const tr = railNext(ST().trains(), w.dir, s.zc, t); rows.push({ line: "Q", color: "#FCCC0A", to: w.sign, eta: railEta(tr, s.zc, t) }); }
        const b = ST().trains().find(x => !x.cfg.local); if (b && weekday()) { const e = railEta(b, s.zc, t); if (isFinite(e)) rows.push({ line: "B", color: "#FF6319", to: "express. it waves", eta: e }); } return rows.sort((a, b2) => a.eta - b2.eta); };
    v.next = () => { const r = v.board()[0]; return !r ? FSAY.noTrain : r.eta <= 0 ? `It's up there NOW, mamaleh. Why are you talking to me?` : `${r.to[0] + r.to.slice(1).toLowerCase()}, in ${Math.max(5, Math.round(r.eta / 5) * 5)} seconds. I've been here forty years, I know.`; };
    F.pos.set(s.door.x, 0, s.door.z);
    return enter("subwayHall", { visit: v, exit: () => leaveTo(v, s) }, () => street(s));
}
const doorSpot = () => {
    const S = ST(); if (!enabled() || own() || RIDING.now || !ctx.town || ctx.town.id !== "midwood" || !S || !S.ensure()) return null;
    const P = ctx.foot.pos; for (const s of S.ST.list) if (Math.hypot(s.door.x - P.x, s.door.z - P.z) < 3) {
        if (S.qIn(s, false)) return null;             // (a train stands there: RIDE is the ✋ — station.js, features/qtrain)
        ctx.interiors.subwayHall.warm(); return { x: s.door.x, z: s.door.z, s };
    }
    return null;
};
addUse({ id: "subwayHall", short: "GO IN", label: () => FLABEL.enter, find: doorSpot, act(c) {
    if (chased()) { ctx.foot.say(footF().lulu.obj, FSAY.chased, 2.8); return; }
    hall(c.s);
} });
const own = () => ctx.town && ctx.town.def && ctx.town.def.rail && ctx.town.def.rail.ride;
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
    if (ctx.town && ctx.town.allowState) for (const s of ["interior", "subwayStep"]) ctx.town.allowState(s);
    const b = addTouchButton({ id: "subwayLook", emoji: "🎥", label: LABEL.outside, action: "camera", visible: () => !!(RIDING.rt && !RIDING.rt.disposed && RIDING.rt.data.win) });
    if (b) paintButton(b, S3.outside);
    for (const l of LINES) on(l.L.event, e => {
        if (!e || e.phase !== "on" || !enabled()) return;
        rideStarts();
        if (RIDING.now) done(); else if (!STEP.paid) payOnTheRun(l.Q.from === "home" ? l.L.ride.stop : l.L.id);
        STEP.paid = false;
    });
    const T = ST() && ST().TRAIN;
    if (!T) return;
    // (the in-town ride of Midwood's Q is ours; another town's own line — Jerusalem's tram — keeps station.js's)
    const old = T.act, find = T.find;
    T.act = c => (enabled() && !own() ? board(c) : old(c));
    T.find = () => { const c = find(); if (c && enabled() && !own()) warm(); return c; };
});
// (a new day / the title: a ride broken off is over)
const reset = () => { if (RIDING.now) done(); STEP.lost = null; };
on("title", reset); on("run:start", reset);
export { warm, current, stand, sit };
