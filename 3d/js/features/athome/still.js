// features/athome/still.js — THE STILL PICTURE: a room seen from one place, and the hand that plays in it. It knows no story and no Lulu: whoever uses it gives it things, places and
// a camera, and is told what happened (o.on). Every picture of this kind goes through here, so all of them are taken from the same spot to the centimeter.
//     const st = new Still({ camera, el, stops: [x …], places: [{ x, z, ry }], push: "swap" | "slide", on: { pick, land, floor, room, hold } });
//     (frame: an Object3D in whose own meters everything here is said, e.g. a table on which 1 is 2 cm · unit: how many of those a "hand's breadth" is made of)
//     st.add({ id, at: [x, y, z], ry, looks: [() => Object3D …], i, wall, flat, person, place, pull });     pull: { start(D), move(p, dt, D), end(D) }: this one isn't swapped and doesn't slide, it does something of its own when it's pushed; low: it stays on the floor, and tap(D) is asked for when it was only touched; the thing's free: whoever pushes it says where it is (push.js)
//                                                                                                     p is where the finger is, at the height it was taken hold of.      every frame: st.update(dt, P)
// FINGER / MOUSE  on a thing: it comes up and wobbles · push "swap": a push left / right, and the next one takes its place · push "slide": it goes along the floor with the finger, to the nearest place
//                 on the floor: somebody goes there · a push beside the things: the picture leans, and then the next half of the apartment comes along
// CONTROLLER, KEYS  stick / arrows: from thing to thing · L1 R1 / Q R: the next one · A / Enter: pick up; then the stick pushes it; A: down · X / C: somebody goes there · right stick: lean
import { works } from "../fivemin/lap.js";
import * as THREE from "three";
import { input, rumble } from "../../input.js";
import { tone, noise } from "./sound.js";

/** THE NUMBERS, all of them, in meters and degrees. The room is 6.2 wide, 5.6 deep (its front edge at z = +2.8), 2.7 high.
 *  y: above the floor · z: where the lens stands (2.8 = the front wall) · down · fov (from top to bottom) · step: how far the apartment goes at one push.
 *  Why these: the upper edge of the picture is level (down = fov / 2) and the lens is lower than the walls (y < 2.7), so no wall's cut upper edge can ever come into it, on any screen;
 *  and what's below is chosen so that the floor's front edge stays under the picture. Whoever changes one of the three has to change the others. */
export const STILL = {
    up: { y: 2.52, z: 4.2, down: 28, fov: 56, step: 3.1 },
    wide: { y: 2.52, z: 4.9, down: 20, fov: 40, step: 6.2 },
    lean: 7, about: -0.4,          // (how far it leans, and the line it leans round: z)
};
export const FEEL = { lift: 0.17, swapPx: 34, roomPx: 58, slidePx: 26, settle: 0.9, her: 0.2 };          // (settle, her: how long a thing stays up once it's let go of, and Lulu: she comes down right away, or somebody who taps her again and again would keep her in the air)
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = clamp(k); return 1 - (1 - k) ** 3; }, RAD = Math.PI / 180;
export const isWide = () => innerWidth >= innerHeight;
/** Puts a camera where the still picture is taken from: x = the middle of what one sees, lean in degrees. */
export function shot(cam, x, lean = 0, wide = isWide()) {
    const S = wide ? STILL.wide : STILL.up, a = lean * RAD, r = S.z - STILL.about; cam.position.set(x + Math.sin(a) * r, S.y, STILL.about + Math.cos(a) * r); cam.rotation.set(-S.down * RAD, a, 0, "YXZ");
    if (cam.fov !== S.fov) { cam.fov = S.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); return cam;
}

export class Still {
    constructor({ camera, el = document.getElementById("scene"), stops, places = [], push = "swap", on = {}, scene, mute = false, frame = null, unit = 1, keep = false, last = 0, glide = false }) {
        Object.assign(this, { camera, el, stops, places, push, on, scene, mute, frame, unit, keep, last, glide }); this.gone_ = 0; this.things = []; this.ghosts = []; this.x = 0; this.from = 0; this.to = 0; this.k = 1; this.lean = 0; this.leanTo = 0; this.t = 0; this.drag = null; this.sel = null; this.held = null; this.nav = { x: 0, y: 0, t: 0 }; this.open = true; this.wide = null; this.count = { pick: 0, swap: 0, slide: 0, room: 0, floor: 0 };
        this.ray = new THREE.Raycaster(); this.q = new THREE.Vector2(); const d = e => this.down(e), m = e => this.move(e), u = e => this.up(e); el.addEventListener("pointerdown", d); el.addEventListener("pointermove", m); el.addEventListener("pointerup", u); el.addEventListener("pointercancel", u);
        this.free = () => { el.removeEventListener("pointerdown", d); el.removeEventListener("pointermove", m); el.removeEventListener("pointerup", u); el.removeEventListener("pointercancel", u); }; this.stop(0);
    }
    // ── the camera ──
    /** The places it can stand at: every half room upright, every room lying down. */
    get marks() { return this.wide ? this.stops : this.stops.flatMap((x, i, l) => [x - STILL.up.step / 2, x + STILL.up.step / 2 + (i === l.length - 1 ? this.last : 0)]); }          // (last: the farthest one to the right stands a little farther out: her kitchen is along that wall)
    stop(x) { this.wide = isWide(); const M = this.marks; let i = 0; M.forEach((m, j) => { if (Math.abs(m - x) < Math.abs(M[i] - x) - 1e-6) i = j; }); this.at = i; this.x = this.from = this.to = M[i]; this.k = 1; if (!this.frame) shot(this.camera, this.x, this.lean, this.wide); return this; }
    /** the next half (or whole) room. false: there's none, it only gives a little */
    room(dir) { const M = this.marks, off = this.glide && !this.wide; let i = this.at + dir; if (off) { i = dir > 0 ? M.findIndex(m => m > this.x + 0.8) : M.filter(m => m < this.x - 0.8).length - 1; if (dir > 0 && i < 0) i = M.length; } this.from = this.x; this.k = 0; this.gone_ = 0; this.count.room++; if (i < 0 || i >= M.length) { this.to = off ? this.x : M[this.at]; this.from = this.to + dir * 0.16; this.snd("end"); return false; } this.at = i; this.to = M[i]; this.snd("wood"); if (this.on.room) this.on.room(i, this.to); return true; }

    /** Upright the picture is no wider than a couch, and she goes about in the whole apartment (glide: it may come along). l: what has to stay in it, the most important first → [{ x, y, z, r: half as wide as it is, in: how far out it may get, 0 … 1 }].
     *  As long as they're all well inside, nothing moves. Then it goes along, softly, no farther than it has to; and it never comes to a stand right before a wall between two rooms. A finger that has hold of a thing at the picture's edge takes the picture with it. */
    minds(dt, l) {
        if (!this.glide || this.wide || this.keep || this.k < 1 || !(dt > 0)) { this.gone_ = 0; return; } const S = STILL.up, a = S.down * RAD, t = Math.tan(S.fov / 2 * RAD) * this.camera.aspect, M = this.marks, half = q => t * ((S.z - q.z) * Math.cos(a) + (S.y - q.y) * Math.sin(a)), far = Math.max(S.step / 2, S.step - 1.5 * t - 0.1), D = this.drag, n = this.stops.length - 1; let v = 0, max = 2.6;
        if (D) { const s = D.T && D.side ? D.side * D.deep * clamp((this.t - D.since) / 0.5) : 0; v = s * 1.4; if (s && this.screen(D.T).x * D.side < 0.12 /* (it's caught on something: it doesn't go on without it) */ || this.x + v * dt < Math.min(M[0], this.stops[0] - far) || this.x + v * dt > Math.max(M[M.length - 1], this.stops[n] + far)) v = 0; this.gone_ += (v - this.gone_) * (1 - Math.exp(-dt * 9)); }
        else {
            const span = k => { let lo = -1e9, hi = 1e9; for (const q of l) { const m = Math.max(0, half(q) * q.in * k - Math.min(q.r || 0, half(q) * 0.5)); [lo, hi] = [clamp(q.x - m, lo, hi), clamp(q.x + m, lo, hi)]; } if (l.length) { const i = this.stops.reduce((b, c, j, s) => (Math.abs(c - l[0].x) < Math.abs(s[b] - l[0].x) ? j : b), 0), c = this.stops[i], x0 = c - far, x1 = i === n ? Math.max(M[M.length - 1], c + far) : c + far; lo = clamp(lo, x0, x1); hi = clamp(hi, x0, x1); } return clamp(this.x, lo, hi); };
            if (!this.goes && Math.abs(span(1) - this.x) > 0.01) this.goes = true; const to = this.goes ? span(0.55) : this.x; if (this.goes && Math.abs(to - this.x) < 0.02 && Math.abs(this.gone_) < 0.05) this.goes = false;
            const w = 4.2, e = Math.exp(-w * dt), d = this.x - to, q = (this.gone_ + w * d) * dt; this.gone_ = clamp((this.gone_ - w * q) * e, -max, max);
        }
        this.x += this.gone_ * dt; this.from = this.to = this.x; let i = 0; M.forEach((m, j) => { if (Math.abs(m - this.x) < Math.abs(M[i] - this.x)) i = j; }); this.at = i;
    }

    // ── things ──
    add(o) {
        const T = Object.assign({ i: 0, ry: 0, looks: [], made: [], y: 0, vy: 0, wob: 0, ph: Math.random() * 6, sq: 0, vs: 0, up: false, rest: 0 }, o); T.g = new THREE.Group(); T.g.name = "Thing_" + T.id; T.in = new THREE.Group(); T.g.add(T.in); T.p = new V(...o.at); if (T.place != null) { const q = this.places[T.place]; T.p.set(q.x, T.p.y, q.z); T.ry = q.ry || 0; } T.to = T.p.clone(); T.ryTo = T.ry; T.box = new THREE.Box3(); if (T.obj) { T.box.copy(o.box); } else this.show(T, T.i); this.scene.add(T.g); this.things.push(T); this.put(T); return T;
    }
    show(T, i) { if (T.look) T.look.visible = false; const L = T.made[i] || (T.made[i] = T.looks[i]()); if (L.parent !== T.in) T.in.add(L); L.position.copy(L.userData.home || (L.userData.home = L.position.clone())); L.scale.setScalar(1); L.visible = true; T.look = L; T.i = i; T.box.copy(L.userData.box); }
    put(T) { const a = T.wob * Math.sin(T.ph), b = T.wob * 0.7 * Math.sin(T.ph * 0.83 + 1); T.g.position.set(T.p.x, T.p.y + T.y, T.p.z); if (T.wall) { T.g.position.y = T.p.y; T.g.position.z = T.p.z + T.y; T.g.rotation.set(0, b * 0.6, (T.tilt || 0) + a, "YXZ"); } else T.g.rotation.set(b + (T.lx || 0), T.ry, a + (T.lz || 0), "YXZ"); T.in.scale.set(1 + T.sq * 0.5, 1 - T.sq, 1 + T.sq * 0.5); }
    /** What is under this point of the screen → { T, at } or { floor: point } */
    pick(x, y, past = false) {
        const r = this.el.getBoundingClientRect(); this.q.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); this.camera.updateMatrixWorld(); this.ray.setFromCamera(this.q, this.camera); let best = null, bd = 1e9; const all = [], m = new THREE.Matrix4(), R = new THREE.Ray(), h = new V(), B = new THREE.Box3();
        for (const T of this.things) { if (T.off || past && T.person) continue; T.g.updateMatrixWorld(); m.copy(T.g.matrixWorld).invert(); R.copy(this.ray.ray).applyMatrix4(m); B.copy(T.box).expandByScalar(T.flat ? 0 : 0.07 * (this.frame ? this.unit : 1)); if (!R.intersectBox(B, h)) continue; const d = h.applyMatrix4(T.g.matrixWorld).distanceTo(this.ray.ray.origin) + (T.flat ? 0.4 : 0) + (T.shy || 0); all.push({ T, d, at: h.clone() }); if (d < bd) { bd = d; best = all[all.length - 1]; } }
        // (one box before the other: what's really there counts, not the air over the arm of a couch)
        if (this.push === "free" && all.length > 1 && !best.T.person) { let q = null, qd = 1e9; for (const o of all) { let d = o.T.person ? o.d : 1e9; if (!o.T.person) { const l = this.ray.intersectObject(o.T.in, true).find(i => i.object.visible); if (l) d = l.distance + (o.T.flat ? 0.4 : 0); } if (d < qd) { qd = d; q = o; } } if (q) best = q; }
        const f = this.floorAt(); return best ? { T: best.T, at: best.at } : { floor: f };
    }
    /** where the finger's line meets the floor (or a level h above it) */
    floorAt(h = 0) { let R = this.ray.ray; if (this.frame) { this.frame.updateWorldMatrix(true, false); R = R.clone().applyMatrix4(this.frame.matrixWorld.clone().invert()); } const o = R.origin, d = R.direction; if (d.y > -0.02) return null; return o.clone().addScaledVector(d, (h - o.y) / d.y); }
    /** Up it comes, and wobbles. */
    lift(T, k = 1) { if (!T) return; const was = T.up; T.up = true; T.rest = T.person ? FEEL.her : FEEL.settle; T.high = k; if (!was) { T.wob = 0.075 * (T.flat ? 0.4 : 1); T.ph = 0; T.vy = 0.6 * this.unit; this.count.pick++; this.snd("up", T); rumble(0.12, 0.25, 70); if (this.on.pick) this.on.pick(T); } }
    drop(T) { if (T && T.up) { T.up = false; T.vy = 0; } }
    /** Another one takes its place. dir: which way the old one was pushed */
    swap(T, dir) {
        const n = T.looks.length; if (n < 2 || this.held && this.held !== T) return false; const old = T.look; T.g.updateMatrixWorld(); const G = { o: old, k: 0, dir, x: old.position.x, y: old.position.y, T }; this.ghosts.push(G); T.look = null; this.show(T, (T.i + (dir > 0 ? 1 : n - 1)) % n); old.visible = true;          // (the old one goes off to the side while the new one comes down)
        T.y = Math.max(T.y, T.wall ? 0.35 : 0.5); T.vy = 0; T.up = false; T.wob = 0.05; T.new = true; this.count.swap++; this.snd("whoosh"); return true;
    }
    /** To place n. Whatever stands there comes to where this one was. */
    toPlace(T, n) {
        const o = this.things.find(q => q !== T && q.place === n), was = T.place, P = this.places[n]; T.place = n; T.to.set(P.x, T.p.y, P.z); T.ryTo = P.ry || 0; T.moved = true; if (o && was != null) { const Q = this.places[was]; o.place = was; o.to.set(Q.x, o.p.y, Q.z); o.ryTo = Q.ry || 0; o.moved = true; o.wob = 0.05; } if (n !== was) { this.count.slide++; this.snd("slide"); } return n !== was;
    }
    nearest(x, z, T) { let b = 0, d = 1e9; this.places.forEach((q, i) => { const e = Math.hypot(q.x - x, (q.z - z) * 0.9) - (T && T.place === i ? 0.12 : 0); if (e < d) { d = e; b = i; } }); return b; }

    // ── a finger, a mouse ──
    down(e) { if (!this.open || this.drag) return; const h = this.pick(e.clientX, e.clientY); this.sel = null; for (const T of this.things) if (T.up) this.drop(T); this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: this.t, T: h.T || null, floor: h.floor, h: h.at ? clamp(this.frame ? this.frame.worldToLocal(h.at.clone()).y : h.at.y, 0, 1.6 * this.unit) : 0, off: null, far: 0 }; try { this.el.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } if (h.T && h.T.pull) { if (!h.T.pull.low) this.lift(h.T); this.start(h.T, this.floorOf(e, this.drag.h), h.at); } else if (h.T) { this.drag.off = this.floorOf(e, this.drag.h).sub(h.T.p); this.lift(h.T); } if (this.on.touch) this.on.touch(h); }
    /** (along the floor a thing goes at the height it was taken hold of: so it stays under the finger, however far away it is) */
    floorOf(e, h = 0) { const r = this.el.getBoundingClientRect(); this.q.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); this.ray.setFromCamera(this.q, this.camera); return this.floorAt(h) || new V(this.x, 0, -2.4); }
    move(e) {
        const D = this.drag; if (!D || D.id !== e.pointerId || !this.open) return; const dx = e.clientX - D.x0, dy = e.clientY - D.y0; D.x = e.clientX; D.y = e.clientY; D.far = Math.max(D.far, Math.hypot(dx, dy)); const T = D.T;
        if (!T) { this.leanTo = -clamp(dx / 110, -1, 1) * STILL.lean; if (Math.abs(dx) > FEEL.roomPx && !D.done) { D.done = true; this.room(dx < 0 ? 1 : -1); this.leanTo = 0; } return; }
        T.rest = T.person ? FEEL.her : FEEL.settle; if (T.pull) { if (this.pulled === T) this.at_.copy(this.floorOf(e, D.h)); if (T.pull.low) this.edge(e, D); return; }
        // (she stands in front of it: a tap means her, a push means what's behind her)
        if (T.person) { if (this.push !== "free" || D.past || D.far < 10) return; D.past = true; const h = this.pick(D.x0, D.y0, true), o = { clientX: D.x0, clientY: D.y0 }; if (!h.T || !h.T.pull) return; this.drop(T); D.T = h.T; D.h = clamp(this.frame ? this.frame.worldToLocal(h.at.clone()).y : h.at.y, 0, 1.6 * this.unit); if (!h.T.pull.low) this.lift(h.T); this.start(h.T, this.floorOf(o, D.h), h.at); this.at_.copy(this.floorOf(e, D.h)); return; }
        if (this.push === "swap" || T.wall || T.place == null) { const q = dx - (D.used || 0); if (Math.abs(q) > (D.used ? 90 : FEEL.swapPx)) { D.used = dx; this.swap(T, Math.sign(q)); } return; }
        // (along the floor: it goes with the finger, from the first moment. Whether that was a quick push or a slow one is settled when the finger's up)
        if (D.far > 8) { const f = this.floorOf(e, D.h).sub(D.off), x0 = this.stops[0] - 2.4, x1 = this.stops[this.stops.length - 1] + 2.4; T.to.set(clamp(f.x, x0, x1), T.p.y, clamp(f.z, -2.2, 1.6)); T.follow = true; this.edge(e, D); }
    }
    /** A thing in hand, and the finger at the picture's edge: the next half of the apartment comes along */
    edge(e, D) { const r = this.el.getBoundingClientRect(), k = (e.clientX - r.left) / r.width; if (this.glide && !this.wide) { const o = Math.min(k, 1 - k), s = o < 0.15 ? (k < 0.5 ? -1 : 1) : 0; if (s !== D.side) D.since = this.t; D.side = s; D.deep = clamp((0.15 - o) / 0.10); return; } D.side = 0; const m = this.wide ? 0.05 : 0.08; if (k >= m && k <= 1 - m && (D.sideW = null, true) || this.wide && !(D.T.pull && D.T.pull.low)) return; D.side = k < 0.5 ? -1 : 1; if (D.T.pull) { const w = D.sideW || (D.sideW = { s: 0, t: 0 }); if (w.s !== D.side) { w.s = D.side; w.t = this.t; } if (this.t - w.t < 0.35) return; } if (this.k >= 1 && this.t - (D.roomT || -9) > 0.9 && this.marks[this.at + D.side] != null) { D.roomT = this.t; this.room(D.side); } }
    up(e) {
        const D = this.drag; if (!D || D.id !== e.pointerId) return; this.drag = null; this.leanTo = 0; const T = D.T; if (T && T.pull) { const tap = T.pull.tap && D.far < 12 && this.t - D.t < 0.45; this.stop_(T, tap); T.rest = 0; if (tap) T.pull.tap(D); return; }
        if (!T) { if (D.far < 12 && D.floor && this.on.floor) { this.count.floor++; this.snd("tap"); this.on.floor(D.floor.x, D.floor.z); } return; }
        if (T.follow) { T.follow = false; this.toPlace(T, this.nearest(T.to.x, T.to.z, T)); T.rest = 0.3; return; }
        T.rest = Math.min(T.rest, 0.8);
    }

    /** Somebody has taken hold of a thing that does something of its own; and lets go of it. (The same for a finger and a stick.) */
    start(T, p, hit = null) { this.pulled = T; this.at_ = p.clone(); if (T.pull.start) T.pull.start(p, hit); }
    stop_(T, tap = false) { if (this.pulled !== T) return; this.pulled = null; if (T.pull.end) T.pull.end(this.at_, tap); }

    // ── a stick, keys ──
    screen(T, v = new V()) { v.copy(T.p); v.y += (T.box.min.y + T.box.max.y) / 2; if (this.frame) v.applyMatrix4(this.frame.matrixWorld); return v.project(this.camera); }
    hop(dx, dy) {
        const cur = this.sel, S = this.things.filter(T => !T.off && !T.person).map(T => ({ T, p: this.screen(T) })), o = cur ? this.screen(cur) : new V(0, -0.2, 0); let best = null, bd = 1e9; const asp = innerWidth / innerHeight;
        for (const { T, p } of S) { if (T === cur || Math.abs(p.x) > 1 || p.z > 1 || p.y < -1) continue; const a = (p.x - o.x) * asp, b = p.y - o.y, along = a * dx - b * dy, side = Math.abs(a * dy + b * dx); if (cur && along < 0.05) continue; const d = cur ? along + side * 2.2 : Math.hypot(a, b); if (d < bd) { bd = d; best = T; } }
        if (!best && dx) { if (!this.room(dx)) return; this.sel = null; if (cur) this.drop(cur); this.then = dx; return; } if (!best) return; if (cur) this.drop(cur); this.sel = best; this.lift(best, 0.6);
    }
    pad(dt, P) {
        this.leanTo = this.drag ? this.leanTo : Math.abs(input.lookX) > 0.05 ? clamp(input.lookX, -1, 1) * STILL.lean : 0; const n = this.nav, X = Math.abs(input.moveX) > 0.55 ? Math.sign(input.moveX) : 0, Y = Math.abs(input.moveY) > 0.55 ? Math.sign(input.moveY) : 0; let gx = 0, gy = 0; if (X !== n.x || Y !== n.y) { if (X && X !== n.x) gx = X; else if (Y && Y !== n.y) gy = Y; n.x = X; n.y = Y; n.t = 0.45; } else if (X || Y) { n.t -= dt; if (n.t <= 0) { n.t = 0.28; if (X) gx = X; else gy = Y; } }
        if (this.then && this.k >= 1) { const d = this.then; this.then = 0; const S = this.things.filter(T => !T.off && !T.person && Math.abs(this.screen(T).x) < 0.95).sort((a, b) => d * (a.p.x - b.p.x)); if (S[0]) { this.sel = S[0]; this.lift(S[0], 0.6); } }
        const s = this.sel; if (s) s.rest = FEEL.settle; if (P.confirm || P.interact) { if (this.held) { if (s && s.pull) this.stop_(s); this.held = null; if (s) s.high = 0.6; } else if (s) { this.held = s; s.high = 1; s.wob = 0.075; this.snd("up", s); if (s.pull) this.start(s, s.p); } else this.hop(0, 0); }
        if (this.held && this.held.pull) { works(this.at_.x + this.at_.z, 0.1); if (this.pulled !== this.held) { this.held = null; return; } this.at_.x += input.moveX * dt * 7 * this.unit * 0.17; this.at_.z += input.moveY * dt * 7 * this.unit * 0.17; if (P.back) { this.stop_(this.held); this.held = null; } return; }
        if (s && (P.tabNext || P.tabPrev)) { this.swap(s, P.tabNext ? 1 : -1); this.again = 0.45; }
        if (this.again > 0 && (this.again -= dt) <= 0 && this.sel) this.lift(this.sel, this.held ? 1 : 0.6);
        if ((P.roll || P.camera) && s && this.on.floor) this.on.floor(s.p.x, s.p.z + 0.9);
        if (gx || gy) { if (!this.held) this.hop(gx, gy); else if (this.push === "swap" || s.wall || s.place == null) { if (gx) { this.swap(s, gx); this.again = 0.45; } } else { let b = -1, bd = 1e9; this.places.forEach((q, i) => { if (i === s.place) return; const a = q.x - this.places[s.place].x, c = q.z - this.places[s.place].z, al = a * gx + c * gy, sd = Math.abs(a * gy) + Math.abs(c * gx); if (al < 0.3) return; const d = al + sd * 1.4; if (d < bd) { bd = d; b = i; } }); if (b >= 0) { this.toPlace(s, b); if (!this.wide) { const M = this.marks, x = this.places[b].x; let i = 0; M.forEach((m, j) => { if (Math.abs(m - x) < Math.abs(M[i] - x)) i = j; }); if (i !== this.at) this.room(Math.sign(i - this.at)); } } else this.snd("end"); } }
        if (P.back && this.held) { this.held = null; }
    }

    update(dt, P = null) {
        this.t += dt; if (this.wide !== isWide()) this.stop(this.x); if (P && this.open && input.device !== "touch") this.pad(dt, P); else if (!this.drag) this.leanTo = 0;
        if (this.k < 1) { this.k = Math.min(1, this.k + dt / 0.5); this.x = this.from + (this.to - this.from) * ease(this.k); } this.lean += (this.leanTo - this.lean) * (1 - Math.exp(-dt * 9)); if (Math.abs(this.lean) < 0.004 && !this.leanTo) this.lean = 0; if (!this.keep) shot(this.camera, this.x, this.lean, this.wide);
        if (this.pulled && this.pulled.pull.low && this.drag && this.drag.T === this.pulled) { const D = this.drag; this.at_.copy(this.floorOf({ clientX: D.x, clientY: D.y }, D.h)); if (D.side) this.edge({ clientX: D.x, clientY: D.y }, D); }          // (the picture slides under a finger that keeps still)
        if (this.pulled && this.pulled.pull.move) this.pulled.pull.move(this.at_, dt);
        for (const T of this.things) this.step(T, dt);
        this.ghosts = this.ghosts.filter(G => { G.k += dt / 0.17; const k = clamp(G.k), o = G.o; o.position.x = G.x + G.dir * 0.85 * k * Math.cos(G.T.ry); o.position.y = G.y + 0.25 * Math.sin(k * 2.2); o.scale.setScalar(Math.max(0.02, 1 - k * k)); if (G.k < 1) return true; o.position.copy(o.userData.home); o.scale.setScalar(1); if (G.T.look !== o) o.visible = false; return false; });
    }
    step(T, dt) {
        const U = this.unit, held = this.drag && this.drag.T === T, lift = FEEL.lift * U * (T.high || 1) * (T.wall ? 0.7 : T.flat ? 0.6 : 1); T.ph += dt * 15; const base = T.up ? 0.013 : 0; T.wob += (base - T.wob) * (1 - Math.exp(-dt * (T.up ? 3.2 : 9))); if (T.up && !held && this.sel !== T) { T.rest -= dt; if (T.rest <= 0) this.drop(T); }
        for (let i = 0; i < 2; i++) { const h = dt / 2; if (T.up) { T.vy += ((lift - T.y) * 420 - T.vy * 21) * h; T.y += T.vy * h; } else if (T.y > 0 || T.vy > 0) { T.vy -= (T.wall ? 9 : 17) * U * h; T.y += T.vy * h; if (T.y <= 0) { const v = -T.vy / U; T.y = 0; T.vy = v > 1.6 && !T.flat ? v * 0.22 * U : 0; if (v > 0.5) this.land(T, v); } } T.vs += (-T.sq * 520 - T.vs * 17) * h; T.sq += T.vs * h; }
        if (!T.free && (T.p.x !== T.to.x || T.p.z !== T.to.z || T.ry !== T.ryTo)) { const k = 1 - Math.exp(-dt * (T.follow ? 16 : 9)), dx = T.to.x - T.p.x, dz = T.to.z - T.p.z; T.p.x += dx * k; T.p.z += dz * k; let a = T.ryTo - T.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); T.ry += a * k; T.wob = Math.max(T.wob, Math.min(0.05, Math.hypot(dx, dz) * 0.05)); if (Math.hypot(dx, dz) < 0.004 && Math.abs(a) < 0.004) { T.p.x = T.to.x; T.p.z = T.to.z; T.ry = T.ryTo; if (T.moved && !T.follow) { T.moved = false; if (!T.up && T.y <= 0) this.land(T, 1); else T.rest = 0; } } }
        this.put(T);
    }
    land(T, v) { T.vs += Math.min(3.2, v * 1.1) * (T.wall ? 0.3 : 1); const big = v > 1.2; this.snd(T.wall ? "knock" : "thump", T, v); rumble(clamp(v * 0.16, 0, 0.6), 0.1, 90); if (this.on.land) this.on.land(T, { swapped: !!T.new, hard: big }); T.new = false; }
    snd(n, T, v = 1) {
        if (this.mute) return; const w = T && T.heavy || 1;
        if (n === "up") { tone(190 / w, 0.09, "triangle", 0.09, 330 / w); noise(0.05, 0.05, 900); } else if (n === "thump") { const a = clamp(v / 3, 0.25, 1); tone(92 / w, 0.17, "sine", 0.30 * a, 42); noise(0.10, 0.20 * a, 260); noise(0.03, 0.12 * a, 1400); } else if (n === "knock") { tone(320, 0.05, "triangle", 0.12, 180); noise(0.04, 0.10, 1100); } else if (n === "whoosh") noise(0.16, 0.06, 700);
        else if (n === "wood") { for (let i = 0; i < 5; i++) noise(0.035, 0.07 - i * 0.008, 520 - i * 40, i * 0.075); tone(120, 0.12, "sine", 0.10, 70, 0.36); } else if (n === "end") tone(110, 0.09, "sine", 0.14, 70); else if (n === "slide") for (let i = 0; i < 4; i++) noise(0.05, 0.05, 360, i * 0.05); else if (n === "tap") tone(520, 0.04, "sine", 0.05);
    }
}
