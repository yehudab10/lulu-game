// features/chopper/fly.js — 🚁 THE TRIP, from the foot of the stairs to the ground on the other side: up the stairs behind (in front of) a man with
// his eyes shut, into the seat, the blades, off the roof, along the real road with her hand on the stick, and down — on the letter, beside it, or
// in the wading pool. One foot script (as the coach): F.pos rides along on the ground under her, so the road streams, the towns hand over at their
// lines and her car stays where she left it. index.js says where the sites are; path.js where the air is.
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { choose } from "../../core/dialog.js";
import { input, glyph, rumble } from "../../input.js";
import * as H from "../../hud.js";
import { tone, noise, sfx } from "../interiors/fx.js";
import { FLY, LAND, WASH, HOCH, L } from "./data.js";
import { HELI, STAIRS } from "./model.js";
import { smooth } from "./path.js";
import { chop } from "./sound.js";
import { puffs, white, gone } from "./cloud.js";
import { show, mine, STOOL } from "./show.js";
mine.trip = () => R.on;

export const R = { on: null };                            // the trip she is on, or null
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _l = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, "YXZ"), _o = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const tall = () => ctx.camera.aspect < 1;
/** One voice at a time up here: a line of his takes hers away and the other way round, and the street below isn't heard at all (hush). */
let ours = false;
const say = (who, t, s = 3.4, y = 0) => { const r = R.on; try { if (!who || !t) return; if (r && ctx.foot.clearSay) ctx.foot.clearSay(who === r.hoch.obj ? r.me.obj : r.hoch.obj); ours = true; ctx.foot.say(who, t, s, y ? { own: true, y } : { own: true }); } catch (e) { /* no bubbles here */ } finally { ours = false; } };
/** The town's own lines (a protest, a street she "walks" down) have nothing to say to somebody who is over it: from her seat to her feet on the ground. */
export const hush = () => !!R.on && !ours && R.on.phase !== "walk" && R.on.phase !== "out";

/** o: { from (site), to (site), path, heli, hoch (person), round, wash, done(result) } — a site = { town, kind, group, pad: {x,y,z,h}, w(x, y, z) } */
export function start(o) {
    const F = ctx.foot.debug && ctx.foot.debug.F, me = ctx.foot.person; if (!F || !me || R.on) return false;
    const r = R.on = Object.assign({
        phase: "walk", t: 0, s: 0, sx: 0, sy: 0, vx: 0, vy: 0, view: 0, viewT: 0, yaw: 0, pitch: 0, lean: 0, roll: 0, tiltX: 0, said: new Set(), beat: 0, low: 0, held: 0, hopT: 0, slept: false, how: "", me, F,
        c: new THREE.Vector3(), l: new THREE.Vector3(), snap: true, h: o.heli.obj.rotation.y, footY: 0, home: { x: F.pos.x, z: F.pos.z }, legs: legsOf(o), leg: 0,
    }, o);
    r.scene = "chopperWalk"; if (r.sky) r.slept = true;
    if (r.sky === "in") { const q = r.path.at(FLY.skyIn, {}); r.phase = "fly"; r.s = FLY.skyIn; r.ft = r.path.tAt(r.s); r.h = q.h; r.heli.obj.position.set(q.x, q.y, q.z); r.heli.obj.rotation.set(0, q.h, 0); r.heli.setSpin(1); r.viewT = 99; puffs(r.path, FLY.skyIn - 60); }
    const ok = ctx.foot.script({ get hand() { return !!r.press; }, handWord: L.eyesShort, noPickups: true, get footY() { return Math.min(4, r.footY); }, update: (dt, P) => step(r, dt, P || {}), camera: dt => lens(r, dt), abort: why => stop(r, why || "abort") });
    if (!ok) { R.on = null; return false; }
    r.back = r.hoch.obj.parent; document.body.classList.add("ch-fly"); stick("FLY"); if (r.sky === "in") { if (ctx.town && ctx.town.above) ctx.town.above(true); return true; }
    if (ctx.cutscene) ctx.cutscene.begin(r.scene); emit("chopper:board", { from: r.from.town, to: r.to.town });
    return true;
}
/** Inside the cloud: this walk is over, the trip isn't (index.js begins the other half of it with the same two people in the same seats). */
export function detach(r) { if (R.on !== r) return; R.on = null; H.prompt(""); unring(r); if (ctx.town && ctx.town.above) ctx.town.above(false); }
/** What it says under the stick on a phone (foot writes WALK there). */
function stick(t) { const e = document.querySelector("#stickZone span"); if (e && (t !== "WALK" || e.textContent === "FLY")) e.textContent = t; }
/** The way she walks to the door: [who goes first] a list of world points (y too). In the field it is a few steps. */
function legsOf(o) {
    const S = o.from, out = [];
    if (S.kind === "roof") for (const p of STAIRS) out.push(S.w(p[0], p[1], p[2]));
    return out;
}
/** Where she sits in it: at the stick, or (going along with a friend) on the folding stool. */
const seatOf = (r, s, out) => (s > 0 && r.guest ? out.set(STOOL.x, HELI.floor + 0.04 + STOOL.y, STOOL.z) : out.set(s * HELI.seatX, HELI.floor + 0.04, HELI.seatZ - 0.12));
const doorOf = (r, side, out) => out.set(side * 1.95, 0, side > 0 && r.guest ? -0.5 : HELI.seatZ).applyMatrix4(r.heli.obj.matrixWorld);

// ── one frame ──
function step(r, dt, P) {
    if (R.on !== r) return false; r.t += dt; const o = r.me.obj, F = r.F;
    if (P.camera && (r.phase === "fly" || r.phase === "land")) { r.view = (r.view + 1) % 3; r.viewT = 99; r.snap = true; tone(660, 0.05, "square", 0.04); }
    PH[r.phase](r, dt, P); if (R.on !== r) return false;
    r.heli.pine.visible = r.view !== 2; r.heli.pine.rotation.set(-r.tiltX * 0.8 + Math.sin(r.t * 2.6) * 0.05, 0, -r.lean * 0.9 + Math.sin(r.t * 1.9) * 0.07);
    if (r.phase === "walk" || r.phase === "out") { F.pos.set(o.position.x, 0, o.position.z); r.footY = o.position.y; }
    else anchor(r);
    r.heli.spin(dt); shade(r); show(r.phase === "walk" || r.phase === "board" || r.phase === "out" ? null : r.heli.obj.position.y, !!r.guest); return true;
}
/** Her place on the ground while she is up there: under her — but never on a lane of the highway, or the traffic would brake for a shadow. */
function anchor(r) {
    const p = r.heli.obj.position; let x = p.x, z = p.z; r.footY = p.y;
    if (!(ctx.town && ctx.town.active) && ctx.world.highway) { const n = ctx.world.highway.nearest(x, z, ctx.car.s, _o); if (Math.abs(n.d) < 13) { const q = ctx.world.highway.point(n.s, n.d < 0 ? -14 : 14, {}); x = q.x; z = q.z; } }
    r.F.pos.set(x, 0, z);
}
/** Both of them on their seats, leaning with it. */
function seat(r, dt) {
    const T = r.heli.tilt; r.heli.obj.updateMatrixWorld(true); T.getWorldQuaternion(_q);
    for (const [p, s] of [[r.me, 1], [r.hoch, -1]]) { seatOf(r, s, _v).applyMatrix4(T.matrixWorld); p.obj.position.copy(_v); p.obj.quaternion.copy(_q); p.obj.visible = !(s > 0 && r.view === 2 && (r.phase === "fly" || r.phase === "land")); }
    const talk = r.talkT > 0; r.talkT = Math.max(0, (r.talkT || 0) - dt);
    r.me.update(dt, { sit: true, idle: false }); r.hoch.update(dt, { sit: true, talk, idle: false });
    const L1 = r.me.limbs, H1 = r.hoch.limbs; if (r.phase === "fly" || r.phase === "land" || r.phase === "lift") {
        if (L1 && L1.Arm_R && !r.guest) L1.Arm_R.rotation.set(-0.95 + r.vy * 0.012, 0, 0.12 - r.vx * 0.012);          // (her hand is on the stick, and it goes where the stick goes)
        if (H1 && r.held > 0) { if (H1.Arm_L) H1.Arm_L.rotation.set(-2.9, 0, 0.25); if (H1.Arm_R) H1.Arm_R.rotation.set(-2.9, 0, -0.25); } else if (H1 && H1.Arm_L) { H1.Arm_L.rotation.set(-2.05, 0, -0.62); H1.Arm_R.rotation.set(-2.05, 0, 0.62); }      // (both hands over his eyes; or on the ceiling)
        if (H1 && H1.Head) H1.Head.rotation.x = 0.32;
    }
}
const hoch = (r, t, s = 3.6) => { if (!t) return; r.talkT = Math.min(2.4, s * 0.6); say(r.hoch.obj, t, s, 1.7); };
const lulu = (r, t, s = 3.2) => say(r.me.obj, t, s, 1.7);
const once = (r, id, fn) => { if (r.said.has(id)) return false; r.said.add(id); fn(); return true; };
const go = (r, phase) => { r.phase = phase; r.t = 0; };
function press(r, text) { if (r.press === text) return; r.press = text; H.prompt(text ? `${glyph("interact")} ${text}` : ""); }
function how(r, W) { if (r.howT > ctx.time) return; r.howT = ctx.time + 99; const d = input.device === "gamepad" ? W.pad : input.device === "touch" ? W.touch : W.keys; H.prompt(d.replace(/\{(\w+)\}/g, (_, a) => glyph(a))); r.howEnd = ctx.time + 6; }

/** One walker along a list of points; → true when there. */
function along(p, list, st, v, dt) {
    const o = p.obj; if (st.i >= list.length) { p.update(dt, {}); return true; }
    const q = list[st.i], dx = q.x - o.position.x, dy = q.y - o.position.y, dz = q.z - o.position.z, d = Math.hypot(dx, dy, dz), k = Math.min(1, v * dt / Math.max(0.001, d));
    o.position.x += dx * k; o.position.y += dy * k; o.position.z += dz * k; if (Math.hypot(dx, dz) > 0.05) p.face(q.x, q.z, dt, 9); p.update(dt, { walk: v }); if (d < 0.12) st.i++; return st.i >= list.length;
}
const PH = {
    /** Up the stairs (or over the grass) to her door; he goes to his behind her. */
    walk(r, dt) {
        if (!r.w1) { r.heli.obj.updateMatrixWorld(true); r.w1 = { i: 0 }; r.w2 = { i: 0 }; const a = doorOf(r, 1, new THREE.Vector3()), b = doorOf(r, -1, new THREE.Vector3()), nose = new THREE.Vector3(-0.4, 0, 4.2).applyMatrix4(r.heli.obj.matrixWorld); r.p1 = [...r.legs, a]; r.p2 = [...r.legs, nose, b]; r.hoch.idleOn = false; }
        const a = along(r.me, r.p1, r.w1, 3.5, dt), b = r.t > 1.1 ? along(r.hoch, r.p2, r.w2, r.legs.length ? 3.3 : 2.6, dt) : false;
        if (r.legs.length && r.from.kind === "roof") { if (r.t > 2.6) once(r, "climb", () => hoch(r, pick(L.climb), 4.2)); if (r.w2.i >= 4) once(r, "roof", () => hoch(r, pick(L.roof), 3)); }
        if (r.w1.i >= r.p1.length - 1 && !a) r.near = true;
        if ((a && b) || r.t > 22) { r.b1 = r.me.obj.position.clone(); r.b2 = r.hoch.obj.position.clone(); r.snap = true; go(r, "board"); }
    },
    /** Up on the step and in: seen from the front, level. */
    board(r, dt) {
        const u = smooth(r.t / 1.15), T = r.heli.tilt; T.updateMatrixWorld(true);
        for (const [p, s, from] of [[r.me, 1, r.b1], [r.hoch, -1, r.b2]]) { seatOf(r, s, _v).applyMatrix4(T.matrixWorld); p.obj.position.lerpVectors(from, _v, u); p.obj.position.y += Math.sin(u * Math.PI) * 0.35; p.obj.rotation.set(0, wrap(r.h + (1 - u) * s * -Math.PI / 2), 0); p.update(dt, { sit: u > 0.55, walk: u < 0.5 ? 1.6 : 0 }); }
        once(r, "step", () => tone(300, 0.06, "triangle", 0.06)); if (r.t >= 1.2) { once(r, "seat", () => hoch(r, pick(r.guest ? L.guest.sit : L.seat), 3.4)); if (ctx.cutscene) ctx.cutscene.end(r.scene); go(r, "spool"); }
    },
    spool(r, dt) {
        const k = smooth(r.t / FLY.spool); r.heli.setSpin(k); chop(k * 0.8, k); wash(r, dt, k); seat(r, dt); r.heli.tilt.position.y = Math.sin(r.t * 31) * 0.012 * k;
        if (r.t > 1.6) once(r, "spool", () => { if (Math.random() < 0.7) hoch(r, pick(L.spool), 3); emit("chopper:wind", { x: r.from.pad.x, z: r.from.pad.z, r: WASH.r }); });
        if (r.t > FLY.spool) { r.h0 = r.h; r.h1 = r.path.at(12, {}).h; go(r, "lift"); emit("chopper:up", { from: r.from.town, to: r.to.town }); rumble(0.3, 0.5, 500); }
    },
    /** Straight up, and round to where they're going. */
    lift(r, dt) {
        const u = smooth(r.t / FLY.liftT), p = r.heli.obj.position; p.set(r.from.pad.x, r.from.pad.y + FLY.lift * u, r.from.pad.z); r.h = r.h0 + wrap(r.h1 - r.h0) * smooth((r.t - 0.9) / (FLY.liftT - 0.9)); lean(r, dt, 0, 0, Math.sin(r.t * 1.7) * 0.035); fly(r, dt); wash(r, dt, 1 - u * 0.7);
        if (r.t > 1.3) once(r, "lift", () => hoch(r, pick(L.lift), 3.8)); if (ctx.town && ctx.town.above && r.t > 0.4) ctx.town.above(true);
        if (r.t >= FLY.liftT) { r.s = 0; r.ft = 0; go(r, "fly"); if (!r.guest) how(r, L.howFly); }
    },
    fly(r, dt, P) {
        // (the town ahead has to stand before she comes over it: she waits in the air — a wide breath, not a stop)
        const A = r.path, left = A.len - r.s; if (!r.round) hold(r, left);
        r.ft += dt * (r.wait ? 0.25 : 1) * (r.guest ? follow(r, dt) : 1); r.s = A.sAt(r.ft); const q = A.at(r.s, _o), lim = smooth(Math.min(r.s, A.len - r.s) / 380) * (r.round ? 0.5 : 1);
        // her hand
        const mx = ctx.dialogOpen || r.guest ? 0 : clamp(input.moveX || 0, -1, 1), my = ctx.dialogOpen || r.guest ? 0 : clamp(input.moveY || 0, -1, 1), g = r.held > 0 ? 1.25 : 1;
        r.vx += (mx * FLY.stick * g - r.vx) * Math.min(1, dt * 2.2); r.vy += (my * FLY.stickY - r.vy) * Math.min(1, dt * 2.2);
        beats(r, dt, q);
        r.sx = clamp(r.sx + (r.vx + (r.gust || 0)) * dt, -FLY.side, FLY.side); r.sy = clamp(r.sy + r.vy * dt, -FLY.vert, FLY.vert);
        r.low = Math.max(0, r.low - dt); r.lowK = (r.lowK || 0) + ((r.low > 0 ? 1 : 0) - (r.lowK || 0)) * Math.min(1, dt * 0.9); r.hopT = Math.max(0, r.hopT - dt);
        if (r.sky) { if (through(r, dt, left)) return; }
        const y = q.y + r.sy * lim - Math.max(0, q.y - FLY.low) * r.lowK * lim + (r.hopT > 0 ? Math.sin(r.hopT * 5) * 2.4 * Math.min(1, r.hopT) : 0);
        r.h = q.h; const rx = -Math.cos(q.h), rz = Math.sin(q.h), off = r.sx * lim; r.heli.obj.position.set(q.x + rx * off, Math.max(y, r.to.pad.y + 6), q.z + rz * off);
        lean(r, dt, clamp(0.05 + (A.vAt(r.s) / FLY.v) * 0.12, 0, 0.2), 0, q.bank + r.vx * 0.017 + r.roll + (r.hopT > 0 ? Math.sin(r.hopT * 9) * 0.16 : 0)); fly(r, dt); wash(r, dt, 0);
        // 😌 the long way made short
        const can = !r.guest && !r.rider && !r.slept && !r.round && r.ft > FLY.eyesAt && left > FLY.wake + 700 && r.held <= 0 && !ctx.dialogOpen; if (r.howEnd && ctx.time > r.howEnd) { r.howEnd = 0; H.prompt(""); r.press = ""; }
        if (!r.howEnd) press(r, can ? L.eyes : ""); if (r.press && (r.pressT = (r.pressT || 0) + dt) > 9 && !r.quiet) { r.quiet = true; H.prompt(""); }          // (said once; the ✋ goes on working)
        if (can && P.interact) nap(r);
        if (left < 2) { r.lx = 0; r.lz = 0; r.lvx = 0; r.lvz = 0; press(r, ""); r.howT = 0; r.pt = r.to.pad; r.hy = r.heli.obj.position.y; r.a0 = Math.random() * 7; go(r, "land"); if (!r.guest) how(r, r.to.kind === "ledge" ? L.howRoof : L.how); hoch(r, pick(r.to.kind === "ledge" ? L.hall.land : L.land[r.to.town] || L.land.midwood), 4); }
    },
    /** All white, and nobody can see anything: the other half is being put there (index.js › through). */
    cloud(r, dt) { white(1); fly(r, dt); },
    /** Straight above the letter: she holds it there while it sinks. */
    land(r, dt) {
        const u = clamp(r.t / LAND.t, 0, 1), mx = r.guest ? 0 : clamp(input.moveX || 0, -1, 1), my = r.guest ? 0 : clamp(input.moveY || 0, -1, 1), a = r.a0 + r.t * 0.55, k = r.guest ? 0 : LAND.wind * (0.5 + u);
        // (up on the stick is away from the lens, whichever way it looks)
        const yaw = r.lensYaw == null ? r.h : r.lensYaw, fx = Math.sin(yaw), fz = Math.cos(yaw), ax = (fx * my - fz * mx) * LAND.push + Math.sin(a) * k, az = (fz * my + fx * mx) * LAND.push + Math.cos(a * 1.3) * k;
        r.lvx += (ax - r.lvx * 0.9) * dt; r.lvz += (az - r.lvz * 0.9) * dt; r.lx += r.lvx * dt; r.lz += r.lvz * dt; const d = Math.hypot(r.lx, r.lz), m = r.to.kind === "field" ? LAND.max : r.to.kind === "deck" ? 1.6 : LAND.pad; if (d > m) { r.lx *= m / d; r.lz *= m / d; r.lvx *= 0.5; r.lvz *= 0.5; }
        const base = r.pt.y, y = r.hy + (base - r.hy) * smooth(u) , p = r.heli.obj.position; p.set(r.pt.x + r.lx, Math.max(base, y), r.pt.z + r.lz); r.vx = mx * 10; r.vy = my * 6; lean(r, dt, clamp((fx * r.lvx + fz * r.lvz) * 0.03, -0.12, 0.12), 0, clamp((-Math.cos(r.h) * r.lvx + Math.sin(r.h) * r.lvz) * 0.05, -0.16, 0.16)); fly(r, dt); wash(r, dt, smooth(u * 1.4)); aim(r, u);
        if (r.howEnd && ctx.time > r.howEnd) { r.howEnd = 0; H.prompt(""); } if (u > 0.55) once(r, "wind2", () => emit("chopper:wind", { x: r.pt.x, z: r.pt.z, r: WASH.r }));
        if (u >= 1) touch(r);
    },
    /** Down. The blades run out, everybody looks at where they are. */
    down(r, dt) {
        const k = 1 - smooth((r.t - 0.5) / 2.4); r.heli.setSpin(k); chop(k * 0.8, k); wash(r, dt, k * 0.8); seat(r, dt); lean(r, dt, 0, 0, r.how === "pool" ? 0.09 : 0); r.heli.tilt.position.y *= 0.9;
        if (r.t > 0.7) once(r, "down", () => hoch(r, pick(r.how === "perfect" ? L.perfect : r.how === "pool" ? L.pool : r.how === "laundry" ? L.laundry : r.how === "roof" ? L.hall.down : L.beside), 4)); if (r.t > 2.7) { exitPlan(r); go(r, "out"); }
    },
    /** Out, and to the street (down the stairs, or a few steps over the grass). */
    out(r, dt) {
        const j = smooth(r.t / 0.9); if (r.t < 0.9) { for (const [p, a, b] of [[r.me, r.o1, r.p1[0]], [r.hoch, r.o2, r.p2[0]]]) { p.obj.position.lerpVectors(a, b, j); p.obj.position.y += Math.sin(j * Math.PI) * 0.3; p.obj.rotation.set(0, r.h + (p === r.me ? Math.PI / 2 : -Math.PI / 2), 0); p.update(dt, { walk: j > 0.4 ? 1.4 : 0, sit: j < 0.3 }); } return; }
        const a = along(r.me, r.p1, r.w1, 3.6, dt), b = along(r.hoch, r.p2, r.w2, 3.4, dt); if (a || r.t > 20) { if (r.to.kind === "ledge") { if (!r.off) { r.off = true; const go = () => { const q = r.to.w(...r.to.ladder); r.me.obj.position.copy(q); r.me.obj.rotation.set(0, r.to.pad.h, 0); }; if (ctx.skipping) go(); else dissolve(go, { ms: 600 }); } } end(r, b); }
    },
};
function lean(r, dt, x, y, z) { const k = Math.min(1, dt * 3.2); r.tiltX += (x - r.tiltX) * k; r.lean += (z - r.lean) * k; r.heli.obj.rotation.set(0, r.h, 0); r.heli.tilt.rotation.set(r.tiltX, 0, r.lean); }
function fly(r, dt) { r.heli.setSpin(1); chop(r.view === 0 ? 0.62 : 0.8, 1); r.heli.tilt.position.y = Math.sin(r.t * 2.3) * 0.12; seat(r, dt); }
/** What it throws on the ground from high up (the sun's own shadows only reach a street's height): a soft dark patch, the further up the fainter. */
let SH = null;
function shade(r) {
    const p = r.heli.obj.position, on = r.phase === "fly" && p.y > 12; if (!on) { if (SH) SH.visible = false; return; }
    if (!SH) { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, "rgba(0,0,0,.9)"); q.addColorStop(0.45, "rgba(0,0,0,.6)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); SH = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, name: "ChopperShade" })); SH.name = "ChopperShade"; SH.renderOrder = 1; }
    if (SH.parent !== ctx.scene) ctx.scene.add(SH); SH.visible = true; SH.position.set(p.x, 0.12, p.z); SH.rotation.y = r.h; SH.scale.set(7, 1, 12); SH.material.opacity = 0.5 * (1 - Math.min(0.6, p.y / 120)) * (1 - 0.8 * (ctx.atmos && ctx.atmos.night || 0));
}
function wash(r, dt, k) { const p = r.heli.obj.position, S = r.phase === "land" || r.phase === "down" ? r.to : r.from, g = S.kind === "field" ? 0 : S.pad.y; if (r.wash) r.wash.tick(dt, ctx.time, p.x, p.z, g, p.y - g < WASH.high ? k * clamp(1.25 - (p.y - g) / WASH.high, 0, 1) : 0); }

/** Into the cloud (→ true: she is in it, this half is over), or out of it. */
function through(r, dt, left) {
    if (r.sky === "in") { white(1 - clamp((r.s - FLY.skyIn) / 170, 0, 1)); if (r.s > FLY.skyIn + 420 && !r.clear) { r.clear = true; gone(); } return false; }
    if (left < 760 && !r.puffs) { r.puffs = true; puffs(r.path, r.path.len - FLY.skyB - 20); } white(clamp((FLY.skyA - left) / (FLY.skyA - FLY.skyB), 0, 1)); if (left < FLY.skyA - 60) once(r, "white", () => hoch(r, pick(L.cloudIn), 4));
    if (left > FLY.skyB) return false; r.s = r.path.len - FLY.skyB; r.ft = r.path.tAt(r.s); r.inT = (r.inT || 0) + dt; if (r.inT > 6) once(r, "wait", () => hoch(r, pick(L.cloudWait), 5));
    if (ctx.dialogOpen || (r.inT < 1.4) || (!r.ready && r.inT < FLY.skyWait)) return false; go(r, "cloud"); queueMicrotask(() => { if (R.on === r) r.through(r, !!r.ready); }); return true;
}
/** Along with a friend: it goes where hers goes (her copy, as this screen sees it), and carries on by itself if she is lost on the way. → how fast time runs */
function follow(r, dt) {
    const l = mine.lead; if (!l || ctx.time - l.at > 2) { r.sx *= 1 - Math.min(1, dt * 0.5); return 1; } const s = r.path.near(l.x, l.z, r.s), q = r.path.at(r.s, _o), rx = -Math.cos(q.h), rz = Math.sin(q.h), off = clamp((l.x - q.x) * rx + (l.z - q.z) * rz, -FLY.side, FLY.side);
    r.sx += (off - r.sx) * Math.min(1, dt * 1.2); return clamp(1 + (s - r.s) / 90, 0.5, 1.8);
}
/** The town she is going to must stand before she gets there (and the one she left be let go): build it in slices, slow down if it isn't ready. */
function hold(r, left) {
    r.wait = false; if (r.sky) { if (r.sky === "out" && !r.ready) { try { r.ready = r.ahead(); } catch (e) { r.ready = false; if (!r.err) { r.err = true; console.error("[chopper] ahead", e); } } r.wait = !r.ready && left < 900; } return; } const T = ctx.town, id = r.to.town; if (id === "jfk") { r.wait = left < 700 && !(ctx.airport && ctx.airport.ready && ctx.chopper.site() && ctx.chopper.site().town === "jfk"); return; } if (!T || !T.prebuild) return; if (T.active && T.id === id) return;
    if (left < 5200 && !(T.active)) { const ok = T.prebuild(id, r.to.exitS, left < 1500 ? 9 : 3); r.wait = !ok && left < 700; }
}

// ── what happens on the way ──
function beats(r, dt, q) {
    const u = r.s / r.path.len, t = r.ft; r.gust = 0;
    if (t > 2.2 && r.sky !== "in") once(r, "luluUp", () => lulu(r, pick({ midwood: L.luluUp, manhattan: L.luluHarbor }[r.from.town] || L.luluElse), 4));
    if (r.homeAt && t > 5 && Math.hypot(r.homeAt.x - r.heli.obj.position.x, r.homeAt.z - r.heli.obj.position.z) < 95) once(r, "home", () => lulu(r, pick(L.home), 4));
    if (r.sky === "in") { const w = r.to.town; if (r.s > FLY.skyIn + 150) once(r, "out", () => hoch(r, pick(L.cloudOut[w] || L.cloudOut.manhattan), 4)); if (r.s > FLY.skyIn + 370) once(r, "see", () => lulu(r, pick(L.luluSky[w] || L.luluUp), 4)); }
    else if (!r.round && !r.sky) {
        if (u > 0.17 && !ctx.dialogOpen) once(r, "ask", () => ask(r)); if (u > 0.32) once(r, "traffic", () => hoch(r, pick(L.traffic), 4.4));
        if (r.from.town === "jfk") { if (t > 6) once(r, "jfk", () => hoch(r, pick(L.jfkUp), 4.6)); } const jfk = r.to.town !== "jfk" && r.from.town !== "jfk" && ctx.airport && ctx.airport.at ? airport() : null; if (jfk && Math.hypot(jfk.x - q.x, jfk.z - q.z) < 620) once(r, "jfk", () => hoch(r, pick(L.jfk), 4.6));
        if (u > 0.52 && !r.slept) once(r, "take", () => { r.held = FLY.held; r.roll = 0; r.rv = Math.random() < 0.5 ? -0.1 : 0.1; r.viewT = 0; hoch(r, pick(L.take), 4); r.howT = 0; how(r, L.howHold); });
        if (u > 0.86) once(r, "bus", () => hoch(r, pick(L.bus), 4.4));
    } else if (u > (r.sky ? 0.24 : 0.36) && !ctx.dialogOpen) once(r, "ask", () => ask(r));
    // the stick is hers alone: it wants to lie on its side, she holds it up
    if (r.held > 0) {
        r.held -= dt; const f = Math.sin(ctx.time * 0.9) * 0.24 + Math.sin(ctx.time * 2.1) * 0.12; r.rv += (r.roll * 0.62 + f - (input.moveX || 0) * -0.95 - r.rv * 1.1) * dt; r.roll = clamp(r.roll + r.rv * dt, -FLY.tip - 0.1, FLY.tip + 0.1); r.gust = r.roll * 12;
        if (Math.abs(r.roll) > FLY.tip * 0.62) once(r, "leaning", () => { hoch(r, pick(L.leaning), 3); rumble(0.4, 0.3, 300); });
        if (Math.abs(r.roll) > FLY.tip) { r.held = 0; r.tipped = true; r.hopT = 1.6; hoch(r, pick(L.tip), 4); noise(0.3, 0.12, 500); rumble(0.7, 0.6, 500); }
        else if (r.held <= 0) { r.steady = true; hoch(r, pick(L.held), 4); }
    } else { r.roll *= Math.exp(-dt * 1.6); r.rv = 0; }
}
function airport() { try { const p = ctx.airport.at(0, 0); return p && p.x != null ? p : null; } catch (e) { return null; } }
async function ask(r) {
    r.viewT = 0; const i = await choose(HOCH.name, L.ask.q, L.ask.a, { emoji: "🚁" }); if (R.on !== r) return;
    r.answer = ["lot", "truth", "mother"][i] || "lot"; emit("chopper:said", { what: r.answer });
    if (r.answer === "lot") hoch(r, pick(L.lot), 4.4);
    else if (r.answer === "truth") { hoch(r, pick(L.truth), 3.6); r.low = FLY.lowT; setTimeout(() => { if (R.on === r && r.phase === "fly") hoch(r, pick(L.lower), 4); }, 7000); }
    else { hoch(r, pick(L.mother), 4); r.hopT = 2.4; sfx.womp(); rumble(0.5, 0.5, 400); }
}
/** Eyes shut: the road between is made short, she opens them where the other town comes up. */
function nap(r) {
    r.slept = true; press(r, ""); lulu(r, L.eyesLulu, 2); for (const k of ["ask", "traffic", "jfk", "take"]) r.said.add(k);
    const jump = () => {
        r.s = Math.max(r.s, r.path.len - FLY.wake - 600); r.ft = r.path.tAt(r.s); const q = r.path.at(r.s, {}), n = ctx.world.highway.nearest(q.x, q.z, r.to.s, {}); r.heli.obj.position.set(q.x, q.y, q.z); r.h = q.h; r.F.s = n.s; r.F.d = n.d; anchor(r); ctx.car.s = n.s; ctx.car.d = n.d; ctx.car.pos.copy(r.F.pos); r.snap = true;
        if (ctx.world.prebuild) try { ctx.world.prebuild(ctx.car.s); } catch (e) { /* it streams in */ }
    };
    if (ctx.skipping) jump(); else dissolve(jump, { ms: 900 }); r.wokeT = 1.6; emit("chopper:eyes", {});
}

// ── down ──
/** The ring on the ground that says where the skids will be. */
function aim(r, u) { if (!r.ring) { r.ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.85, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.85, depthWrite: false })); r.ring.renderOrder = 5; ctx.scene.add(r.ring); } const p = r.heli.obj.position, d = Math.hypot(r.lx, r.lz); r.ring.position.set(p.x, r.pt.y + 0.14, p.z); r.ring.scale.setScalar(1.35 - u * 0.35); r.ring.material.color.set(d < LAND.near ? "#69F0AE" : "#FFFFFF"); r.ring.material.opacity = 0.85 * (1 - u * u * u); }
function unring(r) { if (r.ring) { r.ring.removeFromParent(); r.ring.geometry.dispose(); r.ring.material.dispose(); r.ring = null; } }
function touch(r) {
    const d = Math.hypot(r.lx, r.lz); unring(r); H.prompt(""); r.how = r.guest ? "guest" : r.to.kind === "ledge" ? "roof" : d < LAND.near ? "perfect" : r.to.kind === "roof" && d > LAND.sheet ? "laundry" : "beside"; if (r.how === "laundry") sheet(r);
    const pool = r.to.pool && r.to.pool(); if (pool && Math.hypot(pool.x - r.heli.obj.position.x, pool.z - r.heli.obj.position.z) < 3.2) { r.how = "pool"; r.heli.obj.position.set(pool.x, r.pt.y + 0.16, pool.z); sfx.splash(); noise(0.7, 0.2, 700); }
    noise(0.18, 0.16, r.how === "perfect" ? 200 : 120); rumble(r.how === "perfect" ? 0.2 : 0.7, 0.4, r.how === "perfect" ? 160 : 420); if (r.how === "perfect") sfx.fanfare(); r.view = 0; r.viewT = 0; r.snap = false; go(r, "down");
}
function exitPlan(r) {
    r.heli.obj.updateMatrixWorld(true); r.o1 = r.me.obj.position.clone(); r.o2 = r.hoch.obj.position.clone(); const S = r.to, a = doorOf(r, 1, new THREE.Vector3()), b = doorOf(r, -1, new THREE.Vector3()), nose = new THREE.Vector3(0.6, 0, 4.4).applyMatrix4(r.heli.obj.matrixWorld), g = S.pad.y; a.y = b.y = nose.y = g;
    if (S.kind === "roof") { const down = STAIRS.slice().reverse().slice(1).map(p => S.w(p[0], p[1], p[2])); r.p1 = [a, ...down]; r.p2 = [b, nose, ...down]; } else if (S.kind === "ledge") { r.p1 = [a, S.w(-6, g, 9.2)]; r.p2 = [b]; hoch(r, L.hall.stay, 4.4); } else if (S.kind === "deck") { const way = S.post.walk.map(p => S.w(...p)); r.p1 = [a, ...way]; r.p2 = [b, nose, S.w(S.post.hoch[0], S.post.floor, S.post.hoch[1])]; } else { r.p1 = [a, S.w(2.4, 0, 6.6), S.w(1.2, 0, 9.2)]; r.p2 = [b, S.w(-3.4, 0, 6.2)]; }
    r.w1 = { i: 1 }; r.w2 = { i: 1 }; r.me.obj.visible = true; if (ctx.town && ctx.town.above) ctx.town.above(false); r.snap = false;
}
function clean(r) {
    R.on = null; R.last = r.heli; document.body.classList.remove("ch-fly"); stick("WALK"); if (ctx.cutscene) ctx.cutscene.end(r.scene); H.prompt(""); chop(0); gone(); near(NEAR); unring(r); show(null); if (r.sheet) { r.sheet.removeFromParent(); r.sheet.geometry.dispose(); r.sheet.material.dispose(); r.sheet = null; } if (SH) SH.visible = false; if (ctx.town && ctx.town.above) ctx.town.above(false);
    r.heli.setSpin(0); r.heli.tilt.rotation.set(0, 0, 0); r.heli.tilt.position.y = 0; const o = r.me.obj; o.visible = true; o.position.y = 0; o.rotation.set(0, o.rotation.y, 0); const F = r.F; F.pos.set(o.position.x, 0, o.position.z); r.hoch.idleOn = true; r.hoch.obj.visible = true; r.hoch.obj.rotation.set(0, r.hoch.obj.rotation.y, 0);
    if (ctx.cam) { if (ctx.cam.free && ctx.cam.free.reset) ctx.cam.free.reset(o.rotation.y); if (ctx.cam.blend) ctx.cam.blend(0.7); }
}
function end(r) { clean(r); emit("chopper:down", { at: r.to.town, how: r.how, round: !!r.round }); if (r.done) r.done({ how: r.how, to: r.to, slept: r.slept, answer: r.answer, steady: !!r.steady }); }
/** Somebody's sheet over the bubble: he thinks he is a ghost. */
export function sheet(r) { const g = new THREE.SphereGeometry(1, 16, 9, 0, Math.PI, 0.1, Math.PI * 0.42); g.scale(1.5, 1.9, 2.15); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: "#FFFFFF", side: THREE.DoubleSide, transparent: true, opacity: 0.93 })); m.position.set(0, 1.12, 0.36); m.rotation.y = 0; r.heli.tilt.add(m); r.sheet = m; }
/** Where she can stand if it ends in the air: in front of Hoch's place in the town under her, else beside the highway — never in somebody's kitchen. */
function ground(r) {
    const T = ctx.town, S = T && T.active ? [r.to, r.from].find(s => s.town === T.id) : null; if (S) return S.kind === "ledge" ? S.w(...S.ladder) : S.kind === "roof" ? S.w(-2, 0, 12.6) : S.w(1.2, 0, 9.2);
    if (T && T.active) return r.F.pos; const J = [r.to, r.from].find(s => s.town === "jfk" && Math.hypot(s.pad.x - r.F.pos.x, s.pad.z - r.F.pos.z) < 220); if (J) return J.w(1.2, 0, 9.2); const n = ctx.world.highway.nearest(r.F.pos.x, r.F.pos.z, ctx.car.s, {}); return ctx.world.highway.point(n.s, n.d < 0 ? -10 : 10, {});
}
/** Something ended it (another scene, a reset): she stands on the ground under her, at the pad she left if she hadn't gone anywhere. */
function stop(r, why) { if (R.on !== r) return; const o = r.me.obj; if (r.phase === "walk" || r.phase === "board" || r.phase === "spool" || r.phase === "lift") o.position.set(r.home.x, 0, r.home.z); else { const q = ground(r); o.position.set(q.x, 0, q.z); } r.gone = why; clean(r); if (r.done) r.done(null); }
export const abort = why => { if (R.on) stop(R.on, why); };

// ── the lens ──
/** In the field it stands on the open side, never among the trees along the street. */
const OPEN = up => (up ? [-14, 4.4, 1.2] : [-11.5, 3.5, 0.6]);
/** Coming out of the cloud the lens turns some way toward the city, so it is in the picture when she shouts about it (a tall screen is narrow: further). */
function toward(r, dt, up) {
    if (!r.see) return 0; const p = r.heli.obj.position, on = r.s > FLY.skyIn + 60 && r.path.len - r.s > 170, m = up ? 0.85 : 0.4, w = on ? clamp(wrap(Math.atan2(r.see.x - p.x, r.see.z - p.z) - r.h), -m, m) : 0; r.turn = (r.turn || 0) + (w - (r.turn || 0)) * Math.min(1, dt * 0.9); return r.turn;
}
const NEAR = 0.1;
/** From up here the ground is hundreds of meters off, and with the game's own near plane (0.1) the harbor and the land under it fight for the same pixels:
 *  nothing is close to the lens in the air, so the plane moves out — less with her own eyes (the dash) — and comes home with her. */
function near(v) { const c = ctx.camera; if (Math.abs(c.near - v) > 0.001) { c.near = v; c.updateProjectionMatrix(); } }
/** On the ship: from over the water on the side away from the beach. */
const DECK = up => (up ? [14, 10.8, 8.5] : [11.5, 10.2, 8.5]);
function lens(r, dt) {
    near(r.phase === "fly" || r.phase === "cloud" ? (r.view === 2 ? 0.3 : 1) : NEAR);
    const cam = ctx.camera, p = r.heli.obj.position, up = tall(); r.viewT += dt; let fov = up ? 68 : 54, k = 5;
    if (r.phase === "walk") {
        const S = r.from; if (S.kind === "roof") { const o = r.me.obj.position, onRoof = o.y > S.pad.y - 0.6; if (onRoof) { _v.copy(S.w(-7.6, S.pad.y + 3.4, 5.4)); _l.copy(o).lerp(p, 0.4); _l.y += 1.0; } else { _v.copy(S.w(up ? 15.5 : 14.5, 3.4 + o.y * 0.86, up ? 9.5 : 6.4)); _l.set(o.x, o.y + 1.0, o.z); } } else { _v.copy(S.kind === "deck" ? S.w(...DECK(up)) : S.w(...OPEN(up))); _l.copy(r.me.obj.position).lerp(p, 0.3); _l.y += 1.1; }
        k = 2.6;
    } else if (r.phase === "board" || r.phase === "spool") { _v.set(3.4, 2.5, up ? 9.2 : 7.2).applyMatrix4(r.heli.obj.matrixWorld); _l.set(0, 1.75, 0.2).applyMatrix4(r.heli.obj.matrixWorld); fov = up ? 62 : 46; k = 3; }
    else if (r.phase === "lift") { const a = r.h0 + 2.5, d = up ? 21 : 17; if (r.from.kind === "field") _v.copy(r.from.w(up ? -13 : -11, 3.6 + r.t * 1.2, up ? -13 : -10)); else _v.set(p.x + Math.sin(a) * d, r.from.pad.y + 4.5 + r.t * 1.4, p.z + Math.cos(a) * d); _l.copy(p); _l.y += 1.4; k = 2.4; }
    else if (r.phase === "land") { const a = r.lensYaw == null ? (r.lensYaw = r.to.kind === "field" ? r.to.pad.h : r.h) : r.lensYaw, d = up ? 15 : 13;          // (the field: from the open side, never out of the trees)
         if (r.view === 2) return eyes(r, dt); _v.set(r.pt.x - Math.sin(a) * d, p.y + (up ? 12.5 : 10), r.pt.z - Math.cos(a) * d); _l.set(r.pt.x + r.lx * 0.5, r.pt.y + (p.y - r.pt.y) * 0.35, r.pt.z + r.lz * 0.5); fov = up ? 66 : 56; k = 3; }
    else if (r.phase === "down") { if (r.to.kind === "field") { const a = r.downA == null ? (r.downA = clear(r)) : r.downA, d = up ? 10.2 : 8.6; _v.set(p.x + Math.sin(a) * d, p.y + 2.6, p.z + Math.cos(a) * d); } else _v.set(4.2, 2.6, up ? 9.4 : 7.6).applyMatrix4(r.heli.obj.matrixWorld); _l.set(0, 1.6, 0).applyMatrix4(r.heli.obj.matrixWorld); fov = up ? 62 : 48; k = 2.6; }
    else if (r.phase === "out") { const o = r.me.obj.position, S = r.to; if (S.kind === "roof" && o.y < S.pad.y - 0.5) _v.copy(S.w(up ? 15.5 : 14.5, 3.0 + o.y * 0.86, up ? 11 : 8)); else if (S.kind === "deck") _v.copy(S.w(...DECK(up))); else if (S.kind !== "field") _v.copy(S.w(-7.4, S.pad.y + 3.6, S.kind === "ledge" ? -4 : 5.6)); else _v.copy(S.w(...OPEN(up))); _l.set(o.x, o.y + 1.1, o.z); k = 2.4; }
    else {
        if (r.wokeT != null && (r.wokeT -= dt) < 0) { r.wokeT = null; hoch(r, pick(L.woke), 4); }
        // the look around: right stick / drag, coming home when it's let go
        r.yaw += (input.lookDX || 0) - (input.lookX || 0) * dt * 1.9; r.pitch = clamp(r.pitch + (input.lookDY || 0) - (input.lookY || 0) * dt * 1.4, -0.7, 0.9); if (!input.lookDrag && Math.abs(input.lookX || 0) < 0.08 && Math.abs(input.lookY || 0) < 0.08) { r.yaw *= Math.exp(-dt * 0.7); r.pitch *= Math.exp(-dt * 0.7); }
        if (r.view === 2) return eyes(r, dt);
        // (when he has something to say, or the stick is hers, the lens goes in to them by itself — unless she chose a view)
        const inside = r.view === 1 || (r.view === 0 && r.viewT < 6.5 && r.ft > 5) || (r.view === 0 && (r.held > 0 && r.held > FLY.held - 5));
        if (inside !== r.inside) { r.inside = inside; r.cutK = 0; } r.cutK = Math.min(1, (r.cutK || 0) + dt * 0.7);
        if (inside) { _v.set(0.5 + r.yaw * 3.2, 2.35 - r.pitch * 1.6, up ? 7.2 : 5.3).applyMatrix4(r.heli.obj.matrixWorld); _l.set(0.02, 1.62, 0).applyMatrix4(r.heli.obj.matrixWorld); fov = up ? 60 : 50; }
        else { const a = r.h + r.yaw + toward(r, dt, up), d = up ? 16 : 12.5; _v.set(p.x - Math.sin(a) * d - Math.cos(a) * 2.2, p.y + 5.4 + r.pitch * 7, p.z - Math.cos(a) * d + Math.sin(a) * 2.2); _l.set(p.x + Math.sin(a) * 9, p.y + (up ? -1.2 : 0.7) - r.pitch * 3, p.z + Math.cos(a) * 9); fov = up ? 72 : 60; }
        // (it goes at 60 m a second: the lens keeps its place beside it, and only its own moves are eased)
        _w.copy(p); _v.sub(_w); _l.sub(_w); if (r.snap || !r.rel) { r.c.copy(_v); r.l.copy(_l); r.snap = false; r.rel = true; } else { const q = Math.min(1, dt * (1.4 + 5 * r.cutK)); r.c.lerp(_v, q); r.l.lerp(_l, q); }
        cam.position.copy(r.c).add(_w); _l.copy(r.l).add(_w); return put(r, cam, fov, dt);
    }
    if (r.rel) { r.c.add(p); r.l.add(p); r.rel = false; }
    if (r.snap) { r.c.copy(_v); r.l.copy(_l); r.snap = false; } else { r.c.lerp(_v, Math.min(1, dt * k)); r.l.lerp(_l, Math.min(1, dt * k * 1.3)); }
    cam.position.copy(r.c); _l.copy(r.l); return put(r, cam, fov, dt);
}
/** Which way round it to stand so that both of them are seen and no tree is between: the nearest to its nose that keeps to the open side. */
function clear(r) { const S = r.to, p = r.heli.obj.position; for (const k of [0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.1, -2.1, 2.7]) { const a = r.h + k, x = p.x + Math.sin(a) * 9.5 - S.at.x, z = p.z + Math.cos(a) * 9.5 - S.at.z; if (x * Math.sin(S.h) + z * Math.cos(S.h) < 3.5) return a; } return S.h + Math.PI; }
/** Out of her own eyes: over the dash and down. */
function eyes(r, dt) {
    const cam = ctx.camera, up = tall(), land = r.phase === "land"; r.heli.obj.updateMatrixWorld(true); cam.position.set(HELI.seatX * 0.8, HELI.floor + 1.38, HELI.seatZ + 0.5).applyMatrix4(r.heli.tilt.matrixWorld);
    _e.set((land ? -0.82 : up ? -0.42 : -0.3) - r.pitch * 0.9, r.h + Math.PI + r.yaw * 1.6, -r.lean * 0.45, "YXZ"); cam.quaternion.setFromEuler(_e); cam.fov += ((up ? 82 : 66) - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); ctx.cam.snap(); r.snap = true; return true;
}
function put(r, cam, fov, dt) { cam.up.set(0, 1, 0); cam.lookAt(_l); cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); ctx.cam.snap(); return true; }
