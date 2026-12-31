// features/keepsakes/home.js — IN FRONT OF WHEREVER HER DAY STARTS, AND ON HER CAR (fetched only for whoever has them: index.js)
//   the cart    against the porch, on the way to the car (another house: against the wall by the door), empty, one wheel crooked. ✋ it rolls off a step, squeaking, and comes back by itself
//   the lamp    on the front of her own car, lit, for good, whatever she paints it or drives instead of the pink one
//   the coat    belted into the passenger seat until she puts it on (✋ at that door): then it's a piece of hers like any other, in every closet. Whoever needs the seat gets it; the coat is back when they're gone
// On Shabbos and Yom Tov nobody pushes a cart or takes anything out of a car: no ✋ then.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { addGlowSource } from "../atmos/lights.js";
import { findNodes } from "../../models.js";
import * as P from "./props.js";

export const COAT = "st_coat";
/** The family house's own metres (+z: the street): where the cart stands and which way it looks. Any other house: beside the front door (spotBy). */
export const AT = { x: -3.8, z: 5.85, ry: 0 };
/** The lamp, from the front anchor of whatever car she drives · the coat, from the passenger's */
export const HANG = { y: 0.18, z: 0.12 }, SEAT = [0, -0.33, 0.02];
const TIP = 0.17, OFF = 0.62;          // (how far it leans, how far it rolls: m)
const D = { ok: false, how: "", S: null, cart: null, lamp: null, coat: null, key: "", at: null, push: null, holy: false, rest: false, tries: 0, bright: 1 };
const sm = k => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k)), _v = new THREE.Vector3(), _w = new THREE.Vector3();

// ── where it stands ──
const solo = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
function family() {
    const H = ctx.home && ctx.home.debug && ctx.home.debug.home; if (!H || !H.ready || !H.house) return null; const h = H.house, r = h.rotation.y, c = Math.cos(r), s = Math.sin(r);
    return { key: "f:" + h.uuid + h.position.x.toFixed(1) + h.position.z.toFixed(1), x: h.position.x + AT.x * c + AT.z * s, z: h.position.z - AT.x * s + AT.z * c, y: 0, ry: r + AT.ry, lean: true };
}
const _ray = new THREE.Raycaster(); let _bad = 0;
/** Another house she starts at: door { x, z } is her front step, face looks at the door. The cart goes by the wall beside it, on the first side that has one */
function spotBy(a) {
    const f = { x: Math.sin(a.face || 0), z: Math.cos(a.face || 0) }, l = { x: f.z, z: -f.x }, key = "h:" + a.key + a.door.x.toFixed(1) + a.door.z.toFixed(1); if (D.key === key && D.at) return D.at;
    const pos = ctx.foot && ctx.foot.pos; if (!pos || Math.hypot(pos.x - a.door.x, pos.z - a.door.z) > 40 || _bad > 6) return null; _bad++;
    const hit = (o, d, far) => { _ray.set(o, d); _ray.far = far; _ray.camera = ctx.camera; for (const h of _ray.intersectObjects(ctx.scene.children, true)) { if (h.object.isSprite || !h.object.visible || !h.object.isMesh || h.object.isSkinnedMesh || (h.object.material && h.object.material.transparent)) continue; return h; } return null; };
    for (const side of [-1, 1]) for (const u of [1.7, 2.4, 3.1]) {
        const x = a.door.x + l.x * side * u, z = a.door.z + l.z * side * u, w = [-0.45, 0, 0.45].map(e => hit(new THREE.Vector3(x + l.x * e, 0.7, z + l.z * e), new THREE.Vector3(f.x, 0, f.z), 3.2)); if (!w.every(Boolean) || Math.max(...w.map(h => h.distance)) - Math.min(...w.map(h => h.distance)) > 0.06 || w[1].distance < 0.35) continue;
        const k = w[1].distance - 0.42, g = hit(new THREE.Vector3(x + f.x * k, 1.6, z + f.z * k), new THREE.Vector3(0, -1, 0), 2.2), y = g ? g.point.y : 0; if (y > 0.35) continue;
        return { key, x: x + f.x * k, z: z + f.z * k, y: Math.max(0, y), ry: (a.face || 0) - Math.PI / 2, lean: true, wall: Math.atan2(f.x, f.z) };
    }
    return null;
}
function place() {
    const a = ctx.home && ctx.home.startAt, at = a && a.door ? spotBy(a) : family(), o = D.cart.obj, c = ctx.camera && ctx.camera.position; if (at && D.key !== at.key) { D.key = at.key; D.at = at; if (!o.parent) ctx.scene.add(o); o.rotation.set(0, at.ry, 0); o.position.set(at.x, at.y, at.z); D.push = null; rest(1); soft(); }
    o.visible = !!at && !!c && Math.hypot(c.x - at.x, c.z - at.z) < 90; if (o.visible && !col) solid(at);
}
/** (she walks round it, not through. A town that was built anew has forgotten it) */
let col = null; const soft = () => { if (col) col.off = true; col = null; };
function solid(at) { const T = ctx.town; if (!T || !T.active || !T.addCollider) return; col = { x: at.x, z: at.z, r: 0.34, kind: "prop" }; try { col = T.addCollider(col) || col; } catch (e) { /* no town there: she walks through it */ } }
on("town:built", soft); on("town:enter", soft); on("town:leave", soft);
function rest(k) { D.cart.lean(TIP * k * (D.at.lean ? 1 : 0)); D.cart.crook(0.45 + 0.35 * k); }
function push() {
    if (D.push) return; const L = ctx.foot.lulu; D.push = { t: 0, d: 0, n: 0, y0: L ? L.obj.rotation.y : 0 }; if (L) { L.act("reach"); D.push.turn = Math.atan2(D.at.x - ctx.foot.pos.x, D.at.z - ctx.foot.pos.z); }
}
/** 0.25 s: it comes down on its wheels · off it goes, a turn and a bit of the red wheel · it thinks · and back, slower · over against the wall */
function rolling(dt) {
    const q = D.push, c = D.cart, was = q.t, a = 0.35, b = 1.15, e = 1.6, f = 2.75, z = 3.05; q.t += dt; const L = ctx.foot && ctx.foot.lulu; if (L && was < 0.3 && q.turn != null) { const y = L.obj.rotation.y, d = Math.atan2(Math.sin(q.turn - y), Math.cos(q.turn - y)); L.obj.rotation.y = y + d * Math.min(1, dt * 14); }
    const out = q.t < a ? 0 : q.t < b ? OFF * Math.sin(Math.PI / 2 * (q.t - a) / (b - a)) : q.t < e ? OFF : OFF * (1 - sm((q.t - e) / (f - e))); c.roll(out - q.d); q.d = out;
    rest(q.t < a ? 1 - sm(q.t / a) : q.t < f ? 0 : sm((q.t - f) / (z - f))); c.obj.position.set(D.at.x + Math.sin(D.at.ry) * out, D.at.y, D.at.z + Math.cos(D.at.ry) * out);
    for (const [i, [s, k, r]] of [[a + 0.05, 1, 1.02], [a + 0.5, 0.8, 0.95], [e + 0.25, 0.75, 0.9], [e + 0.8, 0.6, 0.86]].entries()) if (q.n === i && q.t > s) { q.n++; P.squeak(k, r); }
    if (was < f + 0.2 && q.t >= f + 0.2) c.rattle(); if (q.t >= z) { D.push = null; rest(1); c.obj.position.set(D.at.x, D.at.y, D.at.z); }
}

// ── on the car ──
/** The coat's hers to be put on: it's still on the seat */
const waiting = () => !D.S.coat && !(ctx.clothes && ctx.clothes.owns && ctx.clothes.owns(COAT)), riders = () => { try { const p = ctx.party; return !!(p && p.active && ctx.openworld && ctx.openworld.seats && ctx.openworld.seats(p.uid).riders.length); } catch (e) { return false; } };
/** The car one sees: on foot it's another object (foot's own copy, standing where she left it), at the wheel ctx.car itself. → { front, seat } or null */
const seen = new WeakMap();
function host() {
    const car = ctx.car; if (!car || !car.anchors) return null; const F = ctx.foot && ctx.foot.active && ctx.foot.debug ? ctx.foot.debug.F : null, c = F && F.car; if (!F) return { front: car.anchors.front, seat: car.anchors.passenger, car: true };
    const o = c && c.key === "lulu" && !c.wrecked && c.stub && c.stub.obj; if (!o || !o.parent) return null; let h = seen.get(o); if (!h) seen.set(o, h = { front: findNodes(o, "Anchor_front")[0] || null, seat: findNodes(o, "Anchor_passenger")[0] || null, car: false }); return h;
}
/** Every frame, and nearly always nothing to do: the lamp and the coat are on the car one sees */
function dressCar() {
    const car = ctx.car; if (!car || !D.coat) return; if (!D.lamp || D.lamp.how !== D.how) { if (!D.how) { if (D.lamp) D.lamp.visible = false; } else { if (D.lamp) D.lamp.free(); D.lamp = P.lamp(D.how); } }
    const h = host(), f = D.how && h && h.front; if (D.lamp && D.how) { D.lamp.visible = !!f; if (f && D.lamp.parent !== f) { f.add(D.lamp); D.lamp.position.set(0, HANG.y, HANG.z); } }
    // (at the wheel the seat is one place for everybody: ctx.car.attach. Parked, nobody sits in it)
    const has = car.attached && car.attached.passenger, on = !!D.how && waiting() && h && h.seat, free = on && h.car && (!has || has === D.coat) && !riders() && !ctx.keepsakes.front; if (has === D.coat && !free) car.attach("passenger", null); if (!on) { if (D.coat.parent) D.coat.removeFromParent(); return; }
    if (h.car) { if (free && has !== D.coat) car.attach("passenger", D.coat); } else if (D.coat.parent !== h.seat) h.seat.add(D.coat);
}
/** beside the passenger's door of her own car, wherever she left it (null: no coat in it, or it isn't hers she came in) */
function door() {
    const k = solo() && !D.holy && D.coat && D.coat.parent && waiting() ? ctx.foot.parkedCar : null; if (!k || k.key !== "lulu" || k.wrecked) return null;
    return { x: k.x - Math.cos(k.h) * 1.35 - Math.sin(k.h) * 0.15, z: k.z + Math.sin(k.h) * 1.35 - Math.cos(k.h) * 0.15 };
}
function putOn() {
    if (!waiting() || D.on_) return; D.on_ = true; const L = ctx.foot.lulu; if (L) L.act("reach");
    setTimeout(() => {
        D.on_ = false; const C = ctx.clothes; if (!waiting() || !C || !C.give) return; C.give(COAT); D.S.coat = 1; if (C.owns(COAT)) C.wear(Object.assign(C.current(), { outer: COAT }), "coat"); saveSoon(); dressCar();
    }, 420);
}
let spots = false; function hands() {
    if (spots || !ctx.foot || !ctx.foot.addSpot) return; spots = true;
    ctx.foot.addSpot({ r: 1.45, short: "PUSH", pos: () => (D.cart && D.at && solo() && !D.push && !D.holy && D.how && D.cart.obj.visible ? { x: D.at.x, z: D.at.z } : null), label: () => "🛒 PUSH IT", act: push });
    ctx.foot.addSpot({ r: 1.3, short: "COAT", first: true, pos: () => (D.how ? door() : null), label: () => "PUT ON THE COAT", act: putOn });
}
/** At night it's a light: a small halo at the flame (no lamp of three.js: one more of those, and every shader in the game is made again) */
addGlowSource(gl => {
    if (!D.how || !D.lamp || !D.lamp.visible || !D.lamp.parent) return; for (let o = D.lamp; o; o = o.parent) if (!o.visible) return; const n = (ctx.atmos && ctx.atmos.night) || 0; D.lamp.at.getWorldPosition(_v); const k = D.bright * (0.35 + 0.65 * n);
    // (the halo is drawn a little nearer than it is, straight at the screen: close by it would sit beside the flame, so it starts from a point that ends up on it)
    const C = ctx.camera, d = -_w.copy(_v).applyMatrix4(C.matrixWorldInverse).z; if (d < 0.5) return; const pull = Math.min(0.6, d * 0.5); _w.copy(_v).sub(C.position).multiplyScalar((d - pull) / d); C.getWorldDirection(_v).multiplyScalar(pull).add(_w).add(C.position);
    gl.add(_v.x, _v.y, _v.z, 0.2 + 0.12 * n, 1, 0.70, 0.34, 0.55 * k);
});

export function look(how, S) {
    D.S = S; D.how = how;
    if (!D.ok) { if (D.tries || !how) return; D.tries = 1; P.ready().then(() => { D.cart = P.cart(); const g = D.coat = new THREE.Group(), c = P.coat(); g.name = "KeepSeat"; c.position.set(...SEAT); g.add(c); D.ok = true; }).catch(e => { console.error("[keepsakes]", e); setTimeout(() => { D.tries = 0; }, 20000); }); return; }
    try { D.holy = D.rest || !!holyNow(); } catch (e) { D.holy = false; } hands(); if (!how) dressCar(); if (!how) { D.cart.obj.visible = false; return; }
    const p = ctx.foot && ctx.foot.pos; if (ctx.state !== "footRun" || ctx.G.mode === "dina") _bad = 0; place(); if (p && D.at && Math.hypot(p.x - D.at.x, p.z - D.at.z) < 12) P.hear();
}
export function tick(dt) {
    if (!D.ok || !D.how) return; if (D.lamp) { D.bright = D.lamp.flicker(dt); const v = ctx.car && !(ctx.foot && ctx.foot.active) ? Math.min(1, (ctx.car.speed || 0) / 20) : 0; D.lamp.rotation.x = Math.sin(ctx.time * 3.1) * 0.03 * (0.4 + v) + 0.22 * v; }
    dressCar(); if (D.push) rolling(dt); D.cart.tick(dt);
}
export const debug = { D, push, putOn, door, AT, HANG, SEAT, TIP, P };
