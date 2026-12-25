// features/bigshot/crew.js — 🕴️ HER PEOPLE ON THEIR FEET. Up to five real figures (one draw each: lulu/npc.js), only while she walks.
//   beside her   each has his place (data.js › side / ahead): never between her and the lens, which is behind her
//   no room      (a wall, a parked car, a shop front) → he drops back into single file on the crumbs of HER path, behind the lens: she fitted
//                through there, so he does. No collisions and no pathfinding; nobody ever stands in her thumb's way
//   she turns round and walks into them → they jump aside and apologize
//   a room       big enough and public: one or two come in; the others wait outside (nothing is drawn of them)
//   the road     whoever of them is on it goes on the list every driver stops for (animals/hazards.js)
// Costs nothing while nobody is hired: the tick leaves on its first line.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { current } from "../interiors/engine.js";
import { HZ } from "../animals/hazards.js";
import { TUNE, PEOPLE, CHAT, SORRY, STREET } from "./data.js";
import { S, along, carries, live, note, pick, herPos } from "./state.js";
import * as R from "./rules.js";
import { prop } from "./props.js";

const TAU = Math.PI * 2, wrap = a => ((a + Math.PI * 3) % TAU) - Math.PI;
export const C = { figs: new Map(), crumbs: [], fh: null, still: 0, room: null, off: new Set(), busy: null, shyT: 0, chatT: 14, streetT: 40, t: 0, from: null, rt: null, hold: null, others: [] };
const _p = new THREE.Vector3(), _q = new THREE.Vector3();
/** (Berish's own bodyguard: five foot one, and angry.) */
const MOTTEL = { key: "npcMan", colors: { Top: "#262A35", Bottom: "#1E212A", Hair: "#6D3B1F" }, scale: 0.74 };
const lookOf = id => (id === "mottel" ? MOTTEL : PEOPLE[id].look);
const placeOf = id => (id === "mottel" ? { side: PEOPLE.berish.side - 0.62, ahead: PEOPLE.berish.ahead - 0.85 } : PEOPLE[id]);
/** Who should be walking now. */
export const want = () => { if (C.off.size) return []; const L = along(); return S.mottel && L.includes("berish") ? L.concat("mottel") : L; };

// ── a figure and what it holds ──
function dress(f) {
    const L = f.p.limbs, body = L.Head || L.Body, put = (name, on, x, y, z, k = 1) => { const m = prop(name); m.position.set(x, y, z); m.scale.setScalar(k); on.add(m); f.props.push(m); return m; };
    for (const m of f.props) m.removeFromParent(); f.props.length = 0; f.cup = null;
    // (the body's own frame: its joint may be the hips or the ground: measured from the arm's, which hangs at the shoulder)
    const sh = L.Arm_R ? L.Arm_R.userData.basePos : { x: -0.3, y: 1.3, z: 0 }, bp = body && body.userData.basePos ? body.userData.basePos : { x: 0, y: 0, z: 0 }, at = y => y - bp.y;
    if (f.id === "berish" || f.id === "mottel") { if (body) { put("glasses", body, -bp.x, at(sh.y + 0.225), 0.205 - bp.z, 0.96); put("tie", body, -bp.x, at(sh.y - 0.14), 0.172 - bp.z, 1).rotation.x = -0.16; } }
    if (f.id === "lemel") {
        if (S.hat && body) put("hat", body, -bp.x, at(sh.y + 0.56), -bp.z, 1);
        else if (L.Arm_R) f.cup = put("cup", L.Arm_R, 0, -0.62, 0.02, 1);
        if (S.cup2 && L.Arm_L) f.cup2 = put("cup2", L.Arm_L, 0, -0.6, 0.02, 1);
    }
    if (f.id === "nobody" && L.Arm_R) {
        const c = f.carry = carries();
        if (c === "ladder") { const m = put("ladder", L.Arm_R, -0.16, -0.18, 0, 1); m.rotation.x = Math.PI / 2 - 0.12; }
        else if (c === "umbrella") put("umbrella", L.Arm_R, 0, -0.72, 0.04, 1);
        else f.held = put(c, L.Arm_R, 0.06, -0.62, 0.1, c === "clipboard" ? 1.15 : 0.95);
    }
}
function make(id) {
    const k = lookOf(id), p = spawnPerson(k.key, { colors: k.colors, scale: k.scale });
    const f = { id, p, x: 0, z: 0, h: 0, v: 0, placed: false, ok: true, clear: true, probeT: Math.random() * TUNE.probe, props: [], hopT: 0, sx: 0, sz: 0, mode: "side", hand: { x: 0, y: 0, z: 0, w: 1, lean: 0 } };
    p.obj.name = "bigshot:" + id; dress(f); C.figs.set(id, f);
    return f;
}
export function dropFig(id) { const f = C.figs.get(id); if (!f) return; f.p.obj.removeFromParent(); C.figs.delete(id); }
export function clear() { for (const id of [...C.figs.keys()]) dropFig(id); C.crumbs.length = 0; C.fh = null; }
/** The hat, a second cup, tomorrow's ladder: dressed again. */
export function redress() { for (const f of C.figs.values()) dress(f); }
export const figOf = id => C.figs.get(id) || null;

// ── the crumbs of her path ──
function crumb(x, z) {
    const L = C.crumbs, a = L[L.length - 1];
    if (a) { const d = Math.hypot(a.x - x, a.z - z); if (d > 7) { L.length = 0; for (const f of C.figs.values()) f.placed = false; } else if (d < TUNE.crumb) return; }
    L.push({ x, z }); if (L.length > TUNE.trail) L.shift();
}
/** The point `m` metres back along her path (the oldest crumb if it's shorter). */
function back(m, out) {
    const L = C.crumbs; let i = L.length - 1; if (i < 0) return null;
    let x = C.hx, z = C.hz;
    for (; i >= 0; i--) { const d = Math.hypot(L[i].x - x, L[i].z - z); if (m <= d) { const k = d ? m / d : 0; out.x = x + (L[i].x - x) * k; out.z = z + (L[i].z - z) * k; return out; } m -= d; x = L[i].x; z = L[i].z; }
    out.x = x; out.z = z; return out;
}
/** Room for a man at (x, z)? unstuck's "surely normal", but a car is its body, not a wide circle round it: a sidewalk beside parked cars is a sidewalk. */
export function free(x, z) {
    let w = null; try { w = ctx.unstuck ? ctx.unstuck.normal(x, z, "foot") : null; } catch (e) { return true; }
    if (w === null) return true; if (w !== "car" && w !== "parked") return false;
    const hit = c => { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz > 40) return false; const s = Math.sin(c.h || 0), k = Math.cos(c.h || 0), l = c.kind === "truck" || /bus/.test(c.kind || "") ? 5.4 : 2.7; return Math.abs(dx * s + dz * k) < l && Math.abs(dx * k - dz * s) < 1.35; };
    if (ctx.traffic.cars.some(hit)) return false; const F = ctx.foot.debug && ctx.foot.debug.F; return !(F && F.parked && F.parked.some(hit));
}
/** Where he may walk, best first: his own place · close in, a bit ahead of her (a narrow sidewalk) · the other side of her. */
const SLOT = [[1, 0], [0.42, 1.5], [-0.75, 0.4], [0.12, 2.6]];
/** In the road (while she's on the sidewalk): four men in a lane stop the whole avenue. */
const _n = {}, inRoad = (x, z) => { try { const n = ctx.world.road.nearest(x, z, ctx.car ? ctx.car.s : 0, _n), c = n && n.street ? n.street.curb || 5.5 : 0; return c > 0 && Math.abs(n.d) < c - 0.15; } catch (e) { return false; } };

function step(f, tx, tz, vmax, dt, stop = 0.1) {
    const dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz), w = d < stop ? 0 : Math.min(vmax, d * 3 + 0.2);
    f.v += (w - f.v) * Math.min(1, dt * (w > f.v ? 6 : 10));
    if (d > 1e-3 && f.v > 0.02) { const k = Math.min(1, f.v * dt / d); f.x += dx * k; f.z += dz * k; if (f.v > 0.3) f.h += wrap(Math.atan2(dx, dz) - f.h) * Math.min(1, dt * 9); }
    return d;
}
/** Nobody inside her, nobody inside each other. */
function apart(f, hx, hz) {
    let dx = f.x - hx, dz = f.z - hz, d = Math.hypot(dx, dz);
    if (d < TUNE.near) { if (d < 1e-3) { dx = 1; dz = 0; d = 1; } f.x = hx + dx / d * TUNE.near; f.z = hz + dz / d * TUNE.near; }
    for (const o of C.others) { const ex = f.x - o.x, ez = f.z - o.z, e = Math.hypot(ex, ez); if (e > 1e-3 && e < 1.05) { f.x += ex / e * (1.05 - e); f.z += ez / e * (1.05 - e); } }
    for (const o of C.figs.values()) { if (o === f || !o.placed) continue; const ex = f.x - o.x, ez = f.z - o.z, e = Math.hypot(ex, ez); if (e > 1e-3 && e < 0.62) { f.x += ex / e * (0.62 - e) * 0.5; f.z += ez / e * (0.62 - e) * 0.5; } }
}
/** Arms and what is in them, after his pose is set: the cup always upright, in front of him. */
function carry(f, dt) {
    const s = Math.sin(f.h), c = Math.cos(f.h), k = f.p.obj.scale.y;
    const P = f.p.obj.position, hold = (side, y, out) => { f.hand.x = P.x + s * out - c * side; f.hand.z = P.z + c * out + s * side; f.hand.y = P.y + y * k; f.hand.w = 1; f.hand.lean = 0; f.p.hand = f.hand; };
    if (f.sipping > 0) { f.sipping -= dt; f.p.hand = null; return; }
    if (f.id === "lemel" && f.cup) hold(0.2, 1.12, 0.62);
    else if (f.id === "nobody" && f.held) hold(0.16, 1.05, 0.5);
    else f.p.hand = null;
}
/** The cup and the plant stand up straight, whatever the arm does. */
const _w = new THREE.Quaternion();
const levelOne = f => { for (const m of [f.cup, f.cup2, f.held]) if (m && m.parent && f.carry !== "clipboard") { m.parent.getWorldQuaternion(_w); m.quaternion.copy(_w.invert()); } };
export function level() { for (const f of C.figs.values()) levelOne(f); }

// ── on the street ──
function onFoot(dt) {
    const F = ctx.foot, pos = F.pos, v = F.vel, hs = v ? Math.hypot(v.x, v.z) : 0; C.hx = pos.x; C.hz = pos.z;
    crumb(pos.x, pos.z);
    const face = F.facing || 0;
    if (C.fh == null) C.fh = face;
    C.still = hs > 0.4 ? 0 : C.still + dt;
    // (their places turn with where she's going, not with every look round: slower than she does, and not at all while she stands)
    if (hs > 0.4) C.fh += wrap(Math.atan2(v.x, v.z) - C.fh) * Math.min(1, dt * 2.6);
    const fx = Math.sin(C.fh), fz = Math.cos(C.fh), rx = -fz, rz = fx;
    let i = 0; if (C.shyT > 0) C.shyT -= dt;
    for (const f of C.figs.values()) {
        const K = placeOf(f.id), n = i++;
        const Q = SLOT[f.slot || 0], sd = K.side * Q[0], ah = K.ahead + Q[1], tx = pos.x + fx * ah + rx * sd, tz = pos.z + fz * ah + rz * sd;
        if (!f.placed) {
            const at = C.from || back(TUNE.file + n * TUNE.fileGap, _p) || pos;      // (out of their car, or up the street behind her: never out of the air in the picture)
            f.x = at.x + (C.from ? (n % 2 ? 1 : -1) * (1.1 + (n >> 1) * 0.5) : 0); f.z = at.z + (C.from ? (n >> 1) * 0.7 : 0); f.h = C.fh; f.v = 0; f.placed = true;
            if (f.p.obj.parent !== ctx.scene) ctx.scene.add(f.p.obj);
        }
        const dHer = Math.hypot(f.x - pos.x, f.z - pos.z);
        if (dHer > TUNE.away) { f.placed = false; continue; }
        if ((f.probeT -= dt) <= 0) {
            f.probeT = TUNE.probe;
            f.ok = false; if (!n) C.road = inRoad(pos.x, pos.z);
            for (let q = 0; q < SLOT.length && !f.ok; q++) { const j = q ? q : 0, s2 = K.side * SLOT[j][0], a2 = K.ahead + SLOT[j][1], x2 = pos.x + fx * a2 + rx * s2, z2 = pos.z + fz * a2 + rz * s2; if ((C.road || !inRoad(x2, z2)) && free(x2, z2) && free(pos.x + (x2 - pos.x) * 0.55, pos.z + (z2 - pos.z) * 0.55)) { f.ok = true; f.slot = j; } }
            const d = Math.hypot(tx - f.x, tz - f.z), al = (f.x - pos.x) * fx + (f.z - pos.z) * fz, s0 = Math.sign(sd) || 1;
            // (behind her: which side of her is there room to come round?)
            if (al < 0.1) f.via = [s0, -s0].find(q => free(pos.x + rx * q * 1.2 - fx * 0.3, pos.z + rz * q * 1.2 - fz * 0.3) && free(pos.x + rx * q * 1.2 + fx * 0.9, pos.z + rz * q * 1.2 + fz * 0.9)) || 0;
            f.clear = al < 0.1 ? f.via !== 0 : d < 1.2 || free(f.x + (tx - f.x) / d, f.z + (tz - f.z) / d);
        }
        const run = Math.min(TUNE.vmax, Math.max(hs * 1.25 + 1.3, dHer * 1.5));
        // she walks right at him: he hops aside, and he's sorry
        if (f.hopT > 0) { f.hopT -= dt; step(f, f.sx, f.sz, 4.5, dt); f.mode = "shy"; }
        else if (C.busy && C.busy.move && C.busy.move(f, dt, step)) f.mode = "busy";
        else {
            if (hs > 0.8 && dHer < TUNE.shy + 0.75) {
                const ux = v.x / hs, uz = v.z / hs, ax = f.x - pos.x, az = f.z - pos.z, al = ax * ux + az * uz, la = ax * uz - az * ux;
                if (al > 0.2 && Math.abs(la) < 0.6) { const s = la >= 0 ? 1 : -1; f.sx = f.x + uz * s * 1.1 + ux * 0.2; f.sz = f.z - ux * s * 1.1 + uz * 0.2; f.hopT = 0.7; if (C.shyT <= 0) { C.shyT = TUNE.shyGap; f.p.act("hop", 0.5); say(f, pick(SORRY), 2.2); note("sorry", { id: f.id }); } }
            }
            if (f.ok && f.clear) {
                f.mode = "side";
                // (coming up from behind he goes round her, not through the picture between her and the lens)
                const ax = f.x - pos.x, az = f.z - pos.z, al = ax * fx + az * fz, la = ax * rx + az * rz, sg = f.via || Math.sign(sd) || 1;
                if (al < 0.1 && la * sg < 0.95 && !(C.still > 1.5 && hs < 0.2 && Math.abs(la) > 0.9)) step(f, pos.x + rx * sg * 1.25 + fx * Math.min(al, -0.2), pos.z + rz * sg * 1.25 + fz * Math.min(al, -0.2), run, dt, 0.1);
                else step(f, tx, tz, run, dt, hs > 0.4 ? 0.1 : 0.2);
            }
            else { f.mode = "file"; const b = back(TUNE.file + n * TUNE.fileGap, _q); if (b) step(f, b.x, b.z, run, dt, 0.2); }
        }
        apart(f, pos.x, pos.z);
        const o = f.p.obj; o.position.set(f.x, F.height && dHer < 2 ? 0 : 0, f.z);
        if (f.v < 0.25 && f.hopT <= 0 && f.mode !== "busy") idle(f, dt, pos);
        o.rotation.y = f.h; o.visible = true;
        f.p.update(dt, { walk: f.v > 0.15 ? f.v : 0, talk: !!f.talkT && (f.talkT -= dt) > 0 });
        if (!(f.talkT > 0)) f.talkT = 0;
        carry(f, dt);
        // (whoever stands in the road: every driver stops for him, hers too)
        if (dHer > 1.2) HZ.list.push({ x: f.x, z: f.z, r: 0.35, what: "bigshot" });
    }
    C.from = null;
}
/** Standing: Berish looks outward, the other two at her, the fourth one at the sidewalk. */
function idle(f, dt, pos) {
    const to = Math.atan2(pos.x - f.x, pos.z - f.z);
    if (f.id === "berish" || f.id === "mottel") { if ((f.lookT = (f.lookT || 0) - dt) <= 0) { f.lookT = 2 + Math.random() * 2.5; f.lookH = to + Math.PI + (Math.random() - 0.5) * 2.4; } f.h += wrap(f.lookH - f.h) * Math.min(1, dt * 3); }
    else if (f.id === "nobody") f.h += wrap(C.fh + 0.6 - f.h) * Math.min(1, dt * 2);
    else f.h += wrap(to - f.h) * Math.min(1, dt * 5);
}
export function say(f, text, sec) { if (!f) return null; f.talkT = Math.max(1.6, text.length / 18); if (C.rt) return C.rt.bubble(text, f.p.obj, sec || Math.max(2.4, text.length / 16)); return ctx.foot.say(f.p.obj, text, sec || Math.max(2.4, text.length / 16)); }

// ── they talk by themselves, one line at a time (foot's bubbles share one budget: a line that doesn't fit the moment isn't said) ──
function chatter(dt) {
    if (ctx.dialogOpen || C.busy || C.quiet || (ctx.engaged && ctx.engaged())) return;
    if ((C.chatT -= dt) > 0) return;
    C.chatT = TUNE.chatter[0] + Math.random() * (TUNE.chatter[1] - TUNE.chatter[0]);
    const L = [...C.figs.values()].filter(f => CHAT[f.id] && f.mode !== "file"); if (!L.length) return;
    const f = pick(L), K = CHAT[f.id], rain = ctx.atmos && ctx.atmos.wet > 0.4;
    let set = C.rt ? (Math.random() < 0.6 && K.room) || K.any : f.id === "lemel" && rain ? K.rain : f.id === "berish" && !(S.crew.berish.done || []).includes("pigeons") && Math.random() < 0.3 ? K.pigeon : f.id === "berish" && ctx.pets && ctx.pets.active && ctx.pets.active() && Math.random() < 0.3 ? K.pet : K.any;
    say(f, pick(set || K.any)); note("chat", { id: f.id });
}
function street(dt) {
    if ((C.streetT -= dt) > 0 || C.figs.size < 3 || ctx.dialogOpen || C.busy) return;
    C.streetT = 55 + Math.random() * 60; const h = herPos();
    try { const who = h && ctx.homes && ctx.homes.pedNear ? ctx.homes.pedNear(h.x, h.z, 9, q => q.look !== "kid" && !/dog/.test(q.type || "")) : null; if (who) { who.face(h.x, h.z, 3); who.say(pick(STREET), 3, "nice"); note("street"); } } catch (e) { /* no crowd here */ }
}

// ── rooms: one of them comes in where there's floor for it ──
const PUBLIC = /^(bank|shopsPizza|police|cityhall|courthouse|lanes|arcade|casino|hotelLobby|marketStore|dmv|terminal|wallstExchange|corpOffice|bar|ilLobby|benGurion|realty|clothesShop)$/;
export function roomPlan(rt) { const B = rt.bounds, a = B ? (B.x1 - B.x0) * (B.z1 - B.z0) : 0; return R.roomFor(a, !PUBLIC.test(rt.def.id) && !(rt.def.bigshot === true)); }
on("interior:enter", () => {
    const rt = current(); C.rt = null; C.room = null;
    if (!rt || !along().length || C.off.size) return;
    if (rt.opts && rt.opts.from !== "foot") return;
    const n = roomPlan(rt), ids = ["berish", "lemel", "feitel", "nobody"].filter(id => S.crew[id] && want().includes(id)).slice(0, n);
    clear(); if (!ids.length) return;
    C.rt = rt; C.room = { rt, L: [] };
    const L = rt.lulu.obj.position, out = rt.out || { x: 0, z: 1 };
    ids.forEach((id, i) => {
        const k = lookOf(id), rec = rt.person("bigshot:" + id, k.key, { x: L.x + out.x * (0.5 + i * 0.4), z: L.z + out.z * (0.5 + i * 0.4), ry: Math.atan2(-out.x, -out.z) }, { colors: k.colors, scale: k.scale, collide: false, faceLulu: false, name: PEOPLE[id].short });
        const f = { id, p: rec.p, rec, x: rec.p.obj.position.x, z: rec.p.obj.position.z, h: rec.p.obj.rotation.y, v: 0, placed: true, props: [], hand: { x: 0, y: 0, z: 0, w: 1, lean: 0 }, mode: "side" };
        rec.post = () => { if (!rt.disposed) levelOne(f); };
        dress(f); C.figs.set(id, f); C.room.L.push(f);
    });
    C.chatT = Math.min(C.chatT, 7); note("room", { id: rt.def.id, n: ids.length });
});
on("interior:leave", () => { C.figs.clear(); C.rt = null; C.room = null; C.crumbs.length = 0; C.fh = null; });
function inRoom(dt) {
    const rt = C.rt; if (!rt || rt.disposed || !rt.ready || current() !== rt) return;
    const L = rt.lulu.obj, v = rt.vel, hs = v ? Math.hypot(v.x, v.z) : 0; C.hx = L.position.x; C.hz = L.position.z;
    if (hs > 0.4 && v) C.fh = Math.atan2(v.x, v.z); if (C.fh == null) C.fh = L.rotation.y;
    const fx = Math.sin(C.fh), fz = Math.cos(C.fh), rx = -fz, rz = fx;
    for (const f of C.figs.values()) {
        const side = (f.id === "berish" || f.id === "feitel" ? -1 : 1) * (ctx.camera.aspect < 1 ? 0.95 : 1.25);
        const tx = L.position.x + rx * side + fx * 0.45, tz = L.position.z + rz * side + fz * 0.45, d = Math.hypot(tx - f.x, tz - f.z);
        if (C.hold === rt) f.v = 0;      // (a scene in this room told them where to stand)
        else if (d > 0.9 || f.v > 0.3) step(f, tx, tz, Math.max(hs * 1.1, 2.6), dt, 0.25); else f.v = 0;
        apart(f, L.position.x, L.position.z);
        _p.set(f.x, 0, f.z); try { rt.collide(_p, 0.26); } catch (e) { /* a room without walls */ } f.x = _p.x; f.z = _p.z;
        if (f.v < 0.25) idle(f, dt, L.position);
        const y = rt.groundAt ? rt.groundAt(f.x, f.z) || 0 : 0;
        f.p.obj.position.set(f.x, y, f.z); f.p.obj.rotation.y = f.h; f.rec.pose = { walk: f.v > 0.15 ? f.v : 0, talk: f.talkT > 0 }; if (f.talkT > 0) f.talkT -= dt;
        carry(f, dt);
    }
    chatter(dt);
}

let loading = false;
hook("tick", dt => {
    if (ctx.paused || (!C.figs.size && !(live() && Object.keys(S.crew).length))) return;
    C.t += dt;
    if (ctx.state === "interior") { if (C.rt) inRoom(dt); return; }
    const w = ctx.state === "footRun" && ctx.foot && ctx.foot.active && ctx.foot.pos && ctx.foot.obj && ctx.foot.phase !== "getin" ? want() : [];
    if (!w.length) { if (C.figs.size && !(ctx.state === "footRun" && C.busy)) clear(); return; }
    if (!models.npcMan) { if (!loading) { loading = true; ensureModels(["npcMan"]).catch(() => null).then(() => { loading = false; }); } return; }
    for (const id of [...C.figs.keys()]) if (!w.includes(id)) dropFig(id);
    for (const id of w) if (!C.figs.has(id)) make(id);
    onFoot(dt); chatter(dt); street(dt);
});
hook("prerender", () => { if (C.figs.size && !C.rt) level(); });
for (const e of ["title", "run:start"]) on(e, clear);
on("town:leave", () => { C.crumbs.length = 0; for (const f of C.figs.values()) f.placed = false; });
