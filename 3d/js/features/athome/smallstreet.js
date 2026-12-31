// features/athome/smallstreet.js — 5.7 THE SMALL STREET (season 2, chapter 5; docs/next/home/downthehall.md, board.md 3): storymode.html?storymode=1&athome=small (&k=0 … 1: the move back, standing still at that point; &from=back: from there on). GRAY.
// Her still picture, from where one always sees it, the lamp on. One points at a thing, as always, and it comes up; and there's a hand in the picture. Then back, back, back: the house, the table, and Lulu in front of it with a couch in her hand.
import * as THREE from "three";
import { Stays, V3, PI, cl, lerp, soft } from "./stays.js";
import { shot } from "./still.js";
import { hers } from "./chapter.js";
import { tone, noise } from "./sound.js";
import { bigHand } from "./bighand.js";
import { Peg } from "./littlestreet.js";
import { smallhouse, lies, K } from "./smallhouse.js";
import { fullroom, needEmpty, TOP } from "./fullroom.js";
import { bigBoard, Y } from "./board.js";
import { HOUSE } from "./boardplan.js";
import { about, before, after, needTable } from "./smalltable.js";
import { ctx } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import * as F from "../fivemin/neighbors.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), QT = THREE.Quaternion, lg = (a, b, k) => Math.exp(lerp(Math.log(a), Math.log(b), k));
/** The table (fullroom.js, board.js): its top, half its width · where the house stands on it · where Lulu stands, bent over it, and how she's turned (upright, sideways) */
export const TABLE = { top: TOP + Y, house: [HOUSE.up, HOUSE.wide], her: [[-0.70, 1.35, 1.75], [-1.36, 1.23, PI - 1.05]] };
/**
 * THE MOVE BACK, one movement (seconds). Everything that's near goes slowly and everything that's far goes fast: each second the lens is so many times farther from her couch than the second before, never so many meters. All of it stands there the whole time, at its place: her room, the house round it, the table, 76 times as large as hers.
 * Only Lulu grows: she holds the couch the whole way, and she's as large as her hand has to be in the picture (large · from: at the start). Nobody sees it, because at first she's so near that all one sees of her is an arm; the rest of her comes in from the side.
 * lean, turn: how far she leans over at the start, and how far she stands behind the lens (the arm comes in over our shoulder, and the rest of her, a blue curtain over half the picture, stays out of it until she's smaller) · f, p: where her fingers point, where her palm looks, at the start · grip: where on the couch they hold it · hold: how it hangs there · tiny: how much too large the couch is at the end · up, under: the table's light on her face: how strong, and where it is, from her head · eye: where in the picture her left eye is when she looks in (x, y: halves of the picture from its middle), how far she's turned · glow: the light that goes along with the lens, so that the couch stays as bright as it was beside her lamp
 */
export const BACK = { tiny: 3.5, glow: 11, up: 180, under: [0.02, -0.30, 0.42], eye: [{ yaw: 0.36, x: 0.74, y: 0.16, size: 2.5 }, { yaw: 0.38, x: 0.66, y: 0.14, size: 3.2 }], grip: [0.0, 0.985, -0.33], hand: [-0.13, 1.06, 0.62], elbow: [-0.4, -1, 0.3], tall: [0.17, 0.08], look: [
    { from: [1.0, 1.56, 2.7], to: [-0.33, 0.94, 0.76], fov: 61, lean: 0.75, turn: 0.86, size: 10.5, at: [0.05, 0.52, 0.10], f: [0.50, -0.80, -0.34], p: [-0.10, -0.42, 0.90] },
    { from: [0.94, 1.63, 2.20], to: [-0.31, 0.93, 0.46], fov: 41, lean: 0.88, turn: 0.85, size: 11, at: [0, 0.38, 0.0], f: [0.62, -0.74, -0.26], p: [-0.05, -0.36, 0.93] }] };
/** Seconds. first: how long nothing comes up, however soon one points · up: it comes up and wobbles as always, and there's nothing else · takes: a hand comes down · holds: she has it, and nothing moves any more · back: the move, the last `rest` of them to come to a stop · there: then it stands still, whoever presses what · eye: nobody has pointed at anything: she looks in from the side · alone: then her hand comes by itself */
export const T_ = { first: 1.2, up: 1.0, takes: 0.75, holds: 1.35, back: 7.0, rest: 1.5, there: 2.0, eye: 5.0, looks: 4.4, alone: 4.0 };
/** 5.9, seconds: it stands · she lets go · her hand is out of the picture · it's over */
export const DOWN = { lands: 0.80, lets: 1.15, gone: 1.75, all: 2.5 };
/** the move back: slow at first (that's when the edge of the floor shows), faster and faster, and then a second and a half to come to rest. t in seconds → k, 0 … 1 */
export const pace = t => { const a = T_.back - T_.rest, p = 0.8, A = a ** (p + 1) / (p + 1), v = a ** p, u = cl((t - a) / T_.rest); return (t < a ? Math.max(0, t) ** (p + 1) / (p + 1) : A + v * T_.rest * (u - u ** 3 + u ** 4 / 2)) / (A + v * T_.rest / 2); };
/** her hand at the end, as she stands there: where the fingers point, where the palm looks */
const END = { f: [0.22, -0.62, 0.75], p: [0.35, -0.72, -0.60] };
export const need = () => Promise.all([import("./settle.js"), needEmpty(), needTable()]);
export const open = o => hers({ ...(Q.has("puts") ? { puts: true } : {}), ...o, make: SmallStreet });
/** 5.9, inside another scene: her real room, and she sets the couch down in it. await needCrooked() · const C = await crooked() (early: it's built and drawn once, unseen) → C.set, C.update(dt) → true when it's over (DOWN.all seconds), C.at(seconds), C.dispose() (only when nobody's saying anything: it ends their line). Its camera is its own business, held upright and sideways */
export const needCrooked = need;
export async function crooked(o = {}) { const N = await hers({ ...o, make: SmallStreet, puts: true }); for (let i = 0; i < 60 && !N.her.dressed; i++) await new Promise(r => setTimeout(r, 50)); if (!N.first_) { N.first(); ctx.repaint(); } return { set: N.set, N, update(dt) { N.update(dt, null); return N.pt >= DOWN.all; }, at(t) { N.pt = t; N.knocked = t >= DOWN.lands; return this; }, dispose() { N.free(); } }; }
export class SmallStreet extends Stays {
    constructor(o) { super({ ...o, hour: 1 }); }
    sets() {
        const own = this.R.own, n = this.flat.plan.n, H = this.H = this.o.puts ? lies(n) : smallhouse(own, { n }); if (H.g) { this.set.add(H.g); H.open(1); } this.sits(); this.L.obj.visible = false; this.wide_ = innerWidth >= innerHeight; for (const q of this.things) if (q.kind === "boxes") q.g.visible = false;
        const T = this.T_ = this.sat_ || this.things.filter(q => q.body && !q.flat && !q.wall).sort((a, b) => b.heavy - a.heavy)[0] || this.things[0]; if (T.p.z > 0.2) { T.p.z = -0.55; T.ry = T.ryTo = 0; T.g.position.set(T.p.x, T.g.position.y, T.p.z); T.g.rotation.set(0, 0, 0); if (T.body) Object.assign(T.body, { x: T.p.x, z: T.p.z, ry: 0 }); } /* (right under the lens one couldn't see who sits on it) */ this.y0 = T.g.position.y; this.peg = new Peg(own, true); this.peg.g.scale.setScalar(8.2); for (const d of (this.o.knows && this.o.knows("herpeg")) || [[-0.34, 0.10], [0.34, 0.12]]) this.peg.dot(...d); /* (herpeg: as she made them, 3.6) */ this.set.add(this.peg.g); this.big = new THREE.Group(); this.set.add(this.big); this.world(own); this.set.camera.far = 1200; this.set.camera.updateProjectionMatrix();
this.k_ = Q.has("k") ? +Q.get("k") : -1; this.fixed = Q.has("k"); this.ph = "quiet"; this.pt = 0; this.still.on.floor = () => this.points(); this.life.me.off = true; const b = T.box; this.grip = T.id === "velvet" ? BACK.grip : [T.kind === "spin" ? 0.42 : T.kind === "boat" || T.kind === "tub" ? b.max.x * 0.45 * (Math.cos(T.ry) < 0 ? -1 : 1) : 0, b.max.y - 0.02, Math.max(b.min.z + 0.08, -0.33)]; this.seat = [0, T.piece && T.piece.seat || 0.47, T.id === "velvet" ? 0.16 : 0.10]; if (T.kind === "spin") this.seat[0] = 0.42; this.floor_ = () => { const w = innerWidth >= innerHeight ? 1.6 : 0.50; return cl(T.p.x - 0.35, this.mid - w, this.mid + w); }; if (this.o.puts) { this.ph = "down"; this.still.open = false; this.seams(); } else if (!this.fixed && !Q.has("from")) this.table = TABLE; else if (Q.get("from") === "back") { this.seams(); this.G.visible = true; this.go("back"); }
    }
    /** the table and the room round it, K times as large: the same room, the same board as in the scene after this (fullroom.js, board.js); nobody's in it */
    world(own) {
        this.big.scale.setScalar(K); this.lies(); if (!this.o.puts) this.room5();
        this.lulu(own);
        { this.reds = []; const flat = (w, h, c, f) => { const o = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, fog: false }))); f(o); o.visible = false; o.renderOrder = 1 + this.reds.length; this.set.add(o); this.reds.push(o); }; flat(6.0, 2.62, "#EBA548", o => o.position.set(this.H.room(1), 1.33, -2.70)); { const C = this.get("carpet"), b = C && C.box, x = C ? C.p.x : 0, z = C ? C.p.z : 0.6, a = C ? Math.max(b.max.x - b.min.x, 2.4) : 2.6, d = C ? Math.max(b.max.z - b.min.z, 1.6) : 1.7; for (const [p, c, y] of [[0.30, "#E9A23B", 0.050], [0, "#C4101C", 0.056]]) flat(a + p, d + p, c, o => { o.position.set(x, y, z); o.rotation.set(-PI / 2, 0, C ? C.ry : 0); }); } const l = this.warm = new THREE.PointLight("#FFD9A0", 0, 16, 1.4); l.position.set(0, 2.0, 1.4); this.set.add(l); }
        // its own light comes up from it, and one lamp's turned down
        const a1 = this.glow_ = new THREE.PointLight("#FFC978", 0, 2.8 * K, 1.2); this.set.add(a1);
        // (the lit table shines up at her: her face is what one looks at in the last picture) · and what she holds is a little brighter than anything on the lawn behind it
        this.up_ = new THREE.PointLight("#FFCB8A", 0, 1.25 * K, 1.2); this.set.add(this.up_); this.mats = new Map(); this.T_.g.traverse(o => { if (o.isMesh && o.material.emissive) { if (!this.mats.has(o.material)) this.mats.set(o.material, own(o.material.clone())); o.material = this.mats.get(o.material); } }); this.mats = [...this.mats.values()].map(m => [m, m.color.clone()]);
    }
    /** the full room without anybody, the kitchen door shut. Its own lamps aren't lit: a light more or less, and everything there is has to be got ready again */
    room5() {
        const wide = this.wide_; this.gone5(); const U = this.U = fullroom({ wide, people: false }); U.door(1); U.obj.getObjectByName("KitchenLight").visible = true; U.board.children[0].visible = false; const B = this.B = bigBoard({ wide, low: gfx.tier === "low", house: false }); B.front(1); U.board.add(B.obj); this.big.add(U.obj); U.obj.traverse(o => { o.castShadow = o.receiveShadow = false; }); U.wide = wide;
    }
    gone5() { if (this.B) this.B.dispose(); if (this.U) this.U.dispose(); this.B = this.U = null; }
    /** (upright and sideways the house stands at another place on the table, and she stands at another place in front of it) */
    lies() { const w = +this.wide_, [hx, hz] = TABLE.house[w], [x, z, a] = TABLE.her[w], H = this.H, B = this.big.position; B.set(H.mid[0] - hx * K, H.foot - TABLE.top * K, H.mid[1] - hz * K); this.end = { p: new V3(B.x + x * K, B.y, B.z + z * K), q: new QT().setFromAxisAngle(new V3(0, 1, 0), a) }; this.shine = new V3(B.x + 0.35 * K, H.foot + 0.42 * K, B.z + 0.55 * K); }
    /** She herself, in a group of her own, bent over a table one doesn't see yet. Her hand is where it'll be at the end, and stays there: it's the whole of her that moves */
    lulu(own) {
        const L = this.her = F.lulu(), G = this.G = new THREE.Group(), w = +this.wide_; this.set.add(G); G.add(L.obj); L.fine = true; L.wear({ bag: false, shades: false });
        const w0 = w, h = w ? [-0.10, 1.045, 0.60] : BACK.hand; L.def.poses.over = { ...L.def.poses.stand, hips: [0, -0.06, 0.03], spine: [0.30, 0, 0], chest: [0.16, 0, 0], neck: [0.05, 0, 0], head: [0.10, 0, 0], live: S => { const o = this.fp, u = this.u_ || 0, w = this.fing_ || 0, m = (a, b) => (a ? a.map((x, i) => lerp(x, b[i], u)) : b); if (!w0) { S.spine[0] -= BACK.tall[0] * u; S.head[0] -= BACK.tall[1] * u; } S.R = { h, e: m(o && [-0.5, 0.5, -0.5], w0 ? [-1, -0.35, -0.3] : BACK.elbow), f: m(o && o.f, END.f), p: m(o && o.p, END.p), g: 0.4 - 0.26 * w, ix: 0.4 - 0.3 * w, th: 0.6 - 0.35 * w }; } }; L.pose("over", 0); L.def.poses.peek = { ...L.def.poses.stand }; this.hold = bigHand(L, own); L.feel("calm");
    }
    /** what's the same all the way: the start and the end, as the lens sees them */
    seams() {
        const c = this.set.camera, S = BACK.look[+this.wide_], L = this.her, G = this.G, B = this.big.position, T = this.T_; G.position.set(0, 0, 0); G.quaternion.identity(); G.scale.setScalar(1); L.update(1 / 30, {}); G.updateMatrixWorld(true);
        const at = this.hold.at.getWorldPosition(new V3()), hang = this.hangs(1), g = new V3(...this.grip).applyQuaternion(hang.q).add(hang.p), p1 = at.clone().multiplyScalar(K).applyQuaternion(this.end.q).add(this.end.p);
        const A = this.A = new V3(T.p.x, 1.2, T.p.z), c1 = new THREE.PerspectiveCamera(S.fov, c.aspect, 1, 9), v = q => new V3(B.x + q[0] * K, B.y + q[1] * K, B.z + q[2] * K); c1.position.copy(v(S.from)); c1.lookAt(v(S.to)); const near = (cam, P, q) => { const i = cam.quaternion.clone().invert(); return { v: P.clone().sub(cam.position).applyQuaternion(i), q: i.multiply(q) }; };
        const eye = cam => { const d = cam.position.clone().sub(A), l = d.length(); return { l, d: d.divideScalar(l), q: cam.quaternion.clone(), a: near(cam, A, cam.quaternion).v.normalize(), fov: cam.fov }; }, q1 = this.end.q, h1 = near(c1, p1, q1);
        // (at the start she stands to the lens as she will at the end, only leaned over, so that her arm comes from above; that way the rest of her comes into the picture from the side by itself)
        const q = new QT().setFromAxisAngle(new V3(0, 1, 0), S.turn).multiply(new QT().setFromAxisAngle(new V3(0, 0, 1), -S.lean)).multiply(h1.q), q0 = c.quaternion.clone().multiply(q), i0 = q0.clone().invert(), h0 = near(c, g, q0), l = a => new V3(...a).normalize().applyQuaternion(i0).toArray(); this.fp = { f: l(S.f), p: l(S.p) };
        this.s = { c0: eye(c), c1: eye(c1), h0, h1, s0: S.size, t0: i0.clone().multiply(hang.q), t1: q1.clone().invert().multiply(new QT().setFromEuler(new THREE.Euler(0.10, 0.35, -0.10))) };
    }
    /** the couch in the air, k: 0 on the floor … 1 as she holds it */
    hangs(k) { const T = this.T_, a = BACK.look[+this.wide_].at; return { p: new V3(T.p.x + a[0] * k, this.y0 + a[1] * k, T.p.z + a[2] * k), q: new QT().setFromEuler(new THREE.Euler(0.12 * k, T.ry, -0.13 * k)) }; }
    /** k: 0 the still picture … 1 all of it */
    back(k) {
        const s = this.s, c = this.set.camera, T = this.T_, L = this.her, G = this.G, v = new V3();
        // the lens: so many times farther; her couch's place wanders from where it was in the picture to where it'll be
        const l = lg(s.c0.l, s.c1.l, k), d = s.c0.d.clone().lerp(s.c1.d, soft(k)).normalize(), a = s.c0.a.clone().lerp(s.c1.a, soft(k)).normalize(); c.position.copy(this.A).addScaledVector(d, l);
        { const q = s.c0.q.clone().slerp(s.c1.q, soft(k)), to = d.clone().negate(), is = a.clone().applyQuaternion(q); c.quaternion.setFromUnitVectors(is, to).multiply(q); const e = new THREE.Euler().setFromQuaternion(c.quaternion, "YXZ"); e.z *= Math.min(1, 0); c.quaternion.setFromEuler(e); } c.fov = lerp(s.c0.fov, s.c1.fov, soft(k)); c.near = lg(0.1, 4, cl(k * 1.4)); c.updateProjectionMatrix(); c.updateMatrixWorld();
        // she: her hand in the lens's own space, near it for as long as it takes to be out of the room
        // (near: at the beginning all of it is a third as large and a third as far away, which looks the same and stays on this side of the ceiling)
        const u = k, n = s.h0.v.clone().normalize().lerp(s.h1.v.clone().normalize(), soft(u)).normalize(), near = 1 - 0.70 * soft(k / 0.03) * (1 - soft((k - 0.52) / 0.36)), size = lg(s.s0, K, u) * near, q = c.quaternion.clone().multiply(s.h0.q.clone().slerp(s.h1.q, soft(u))), r = lg(s.h0.v.length(), s.h1.v.length(), u) * near, P = n.multiplyScalar(r).applyQuaternion(c.quaternion).add(c.position);
        this.u_ = soft(u); this.puts(P, q, size);
        // and what she holds
        const z = lg(1, BACK.tiny, soft((k - 0.35) / 0.65)) * near, t = q.clone().multiply(s.t0.clone().slerp(s.t1, soft(u))); T.g.scale.setScalar(z); T.g.quaternion.copy(t); if (!this.lit) { this.lit = true; this.cast = []; for (const g of [G, T.g]) g.traverse(o => { if (o.castShadow) { this.cast.push(o); o.castShadow = false; } }); } T.g.position.copy(P).sub(v.set(...this.grip).multiplyScalar(z).applyQuaternion(t));
        { const g = this.glow_, w = soft((k - 0.28) / 0.5), f = (1 - near) / 0.7; v.set(1.1, 0.9, 0.2).multiplyScalar(size * 0.16).applyQuaternion(c.quaternion).add(c.position); g.position.copy(v).lerp(this.shine, w); g.intensity = lg(0.02 + BACK.glow * near ** 1.2 * soft(f / 0.12), 320, w); g.distance = lg(4 * r, 2.8 * K, w); /* (one light: at first it goes along with the lens, so that what she holds stays as bright as it was in the room; then it's the table's own) */ } this.far_ = true;
        { const u = soft((k - 0.5) / 0.42), l = this.up_; l.intensity = BACK.up * u * (size / K) ** 1.2; if (u > 0) { G.updateMatrixWorld(true); const h = L.B.head.getWorldPosition(new V3()), sz = size; l.position.copy(new V3(...BACK.under).multiplyScalar(sz).applyQuaternion(q)).add(h); } for (const [m, col] of this.mats) m.color.copy(col).multiplyScalar(1 + 1.3 * u); }
        this.shine_(k);
    }
    /** her blouse stays her blouse in that yellow light; and her room's the brightest in the house: red carpet, warm light, that's mine (stronger than true, from far away) */
    shine_(k) {
        const m = this.her.clothMesh && this.her.clothMesh.material, b = this.blue || (this.blue = this.top()), e = 1 - 0.75 * soft((k - 0.2) / 0.6); if (m && m.emissive) m.emissive.copy(b).multiplyScalar(0.26 * e); this.hold.mat.emissive.copy(this.hold.mat.color).multiplyScalar(0.07 + 0.08 * e + 0.14 * soft((k - 0.6) / 0.3)); const f = soft((k - 0.42) / 0.35); this.warm.intensity = 26 * soft((k - 0.2) / 0.6); for (const o of this.reds) { o.visible = f > 0; o.material.opacity = f; }
    }
    /** Once, in the first moments, while one still only sees her room and nothing moves in it: the beginning and the end are drawn and not shown, so that everything's there when it starts (else the first step of the move back stood still for a second) */
    first() {
        if (!this.o.puts && !this.fixed) this.about_ = this.about_ || about(this); this.first_ = true; const T = this.T_, c = this.set.camera, g = T.g, was = [c.position.clone(), c.quaternion.clone(), c.fov, c.near, g.position.clone(), g.quaternion.clone(), g.scale.clone()]; this.G.visible = true; this.seams();
        for (const k of this.o.puts ? [0] : [1, 0]) { this.back(k); ctx.drawPicture(this.set.scene, c); }
        c.position.copy(was[0]); c.quaternion.copy(was[1]); c.fov = was[2]; c.near = was[3]; c.updateProjectionMatrix(); c.updateMatrixWorld(); g.position.copy(was[4]); g.quaternion.copy(was[5]); g.scale.copy(was[6]); for (const [m, col] of this.mats) m.color.copy(col); for (const o of this.cast) o.castShadow = true; this.lit = false; this.s = null; this.warm.intensity = this.glow_.intensity = this.up_.intensity = 0; for (const o of this.reds) o.visible = false; this.G.visible = false; ctx.drawPicture(this.set.scene, c);
    }
    /** the color of what she has on, as it is on her sleeve */
    top() { const c = new THREE.Color("#2E8FD6"), m = this.her.clothMesh, g = m && m.geometry, C = g && g.attributes.color, J = g && g.attributes.skinIndex; if (!C || !J || !m.skeleton) return c; const on = m.skeleton.bones.map(b => /^(ForeArmR|HangR|UpArmR|foreR)$/.test(b.name)); let n = 0, r = 0, u = 0, b = 0; for (let i = 0; i < J.count; i++) if (on[J.getX(i)]) { r += C.getX(i); u += C.getY(i); b += C.getZ(i); n++; } if (!n) return c; this.top_ = [r / n, u / n, b / n].map(x => +x.toFixed(3)); return c.setRGB(r / n, u / n, b / n); }
    // ── what happens, and when ──
    /** one points at something, as always (a finger, a button, no matter what at): it's the couch that comes up. It counts once, and only while it's quiet: whoever holds or hammers afterwards changes nothing */
    points() { if (this.ph === "quiet" || this.ph === "eye") this.pointed = true; }
    taps(T) { if (this.ph === "quiet" && T !== this.T_ && !T.person) super.taps(T); this.points(); }
    go(ph) { this.ph = ph; this.pt = 0; const T = this.T_, st = this.still; if (ph === "up") { st.open = false; st.sel = null; st.mute = false; st.drop(T); st.lift(T); st.mute = true; } else if (ph === "takes") { if (!this.s) this.seams(); for (const o of this.hands()) o.castShadow = false; } else if (ph === "holds") { this.held_ = { p: T.g.position.clone(), q: T.g.quaternion.clone() }; this.at0_ = null; } }
    hands() { const l = []; this.G.traverse(o => { if (o.isMesh) l.push(o); }); return l; }
    /** her peg: on the edge of the couch, whatever that does · f 0 … 1: it slides off and sits on the floor */
    pegs(f) {
        const T = this.T_, g = this.peg.g, U = this.seat, d = new V3(U[0], U[1] - 0.045 * 8.2, U[2]); if (f <= 0) { T.g.updateMatrixWorld(true); g.position.copy(T.g.localToWorld(d)); g.quaternion.copy(T.g.quaternion).multiply(new QT().setFromEuler(new THREE.Euler(-0.12, 0, 0))); this.from_ = null; return; }
        const o = this.from_ || (this.from_ = { p: g.position.clone(), q: g.quaternion.clone() }), y0 = 0.02 - 0.040 * 8.2, e = cl(f / 0.8), b = f > 0.8 ? Math.sin((f - 0.8) / 0.2 * PI) * 0.035 : 0; const a = 1 - (1 - e) ** 2, n = cl((e - 0.22) / 0.78); /* (off the edge first, and then down) */ g.position.set(lerp(o.p.x, this.floor_(), a), lerp(o.p.y, y0, n * n) + b, lerp(o.p.z, T.p.z + 1.05, a)); g.quaternion.copy(o.q).slerp(new QT().setFromEuler(new THREE.Euler(-0.10, 0.30, 0, "YXZ")), soft(e));
    }
    /** all of her, so that thumb and finger meet at P · q: how she's turned · open 0 … 1: her fingers */
    puts(P, q, size, open = 0) { const G = this.G, L = this.her; this.fing_ = open; G.position.set(0, 0, 0); G.quaternion.identity(); G.scale.setScalar(1); G.updateMatrixWorld(true); L.look(new V3(-0.1, 1.0, 0.7)); L.update(this.dt_ || 1 / 30, {}); G.updateMatrixWorld(true); const at = this.hold.at.getWorldPosition(new V3()); G.scale.setScalar(size); G.quaternion.copy(q); G.position.copy(P).sub(at.multiplyScalar(size).applyQuaternion(q)); }
    /** nobody has pointed at anything: a big eye looks in, from where the window ought to be. k 0 … 1: how far in */
    eye(k) {
        const G = this.G, L = this.her, c = this.set.camera, w = innerWidth >= innerHeight, d = 1.7, h = Math.tan(c.fov * PI / 360) * d, a = h * c.aspect, sz = BACK.eye[+w].size; if (!this.peek_) { this.peek_ = true; L.pose("peek", 0); } G.visible = k > 0; if (k <= 0) return;
        const E = BACK.eye[+w], q = c.quaternion.clone().multiply(new QT().setFromEuler(new THREE.Euler(0.06, E.yaw, 0, "YXZ"))), P = new V3(-a * (E.x + 1.9 * (1 - soft(k))), h * E.y, -d).applyQuaternion(c.quaternion).add(c.position), g = this.peg.g.position.clone(); g.y += 0.098 * 8.2;
        G.position.set(0, 0, 0); G.quaternion.identity(); G.scale.setScalar(1); G.updateMatrixWorld(true); const W = L.world().head.p, H = new V3(W.x + 0.036, W.y + 0.105, W.z + 0.11); L.look(g.sub(P).applyQuaternion(q.clone().invert()).divideScalar(sz).add(H)); L.update(this.dt_ || 1 / 30, {}); G.scale.setScalar(sz); G.quaternion.copy(q); G.position.copy(P).sub(H.multiplyScalar(sz).applyQuaternion(q)); const l = this.glow_; l.position.copy(c.position); l.distance = 6; l.intensity = 0.9 * soft(k);
    }
    /** 5.9: she puts it back, a little crooked. The hand comes down with it, a small knock, the hand lets go and is gone; the peg still sits where it fell */
    down(t) {
        if (!this.s) this.seams(); const T = this.T_, g = T.g, c = this.set.camera, s = this.s, D = DOWN, h = this.hangs(1), e = 1 - (1 - cl(t / D.lands)) ** 2, q1 = new QT().setFromEuler(new THREE.Euler(0, T.ry + 0.13, 0)), p1 = new V3(T.p.x + 0.12, this.y0, T.p.z + 0.10), up = new V3(0, 1, 0).applyQuaternion(c.quaternion), after = cl((t - D.lands) / 0.35); this.u_ = 0; this.G.visible = true; for (const o of this.hands()) o.castShadow = false;
        h.p.y += 0.45; g.position.copy(h.p).lerp(p1, e); g.position.y = lerp(h.p.y, p1.y, soft(cl(t / D.lands))); g.quaternion.copy(h.q).slerp(q1, soft(cl(t / D.lands))); if (after > 0 && after < 1) g.rotateZ(0.018 * Math.sin(after * 14) * (1 - after)); if (!this.knocked && t >= D.lands) { this.knocked = true; tone(210, 0.08, "triangle", 0.17, 110); noise(0.05, 0.12, 700); }
        this.her.B.head.scale.setScalar(0.001); /* (only her hand is in this picture; a strand of hair hung into it at the top) */
        this.pegs(0); this.pegs(1); const P = new V3(...this.grip).applyQuaternion(g.quaternion).add(g.position), o = cl((t - D.lets) / (D.gone - D.lets)); P.addScaledVector(up, o * o * s.h0.v.length() * 0.75); this.puts(P, c.quaternion.clone().multiply(s.h0.q), s.s0, soft((t - D.lets + 0.18) / 0.2)); this.shine_(0); this.G.visible = o < 1;
    }
    /** the small front has swung open, and it's her still picture, from where one always sees it */
    home() { this.over_ = true; this.pre.dispose(); const c = this.set.camera; this.H.open(1); this.G.visible = false; this.her.pose("over", 0); this.her.look(null); this.her.feel("calm"); this.warm.intensity = this.glow_.intensity = this.up_.intensity = 0; shot(c, this.mid, 0, this.wide_); c.near = 0.1; c.updateProjectionMatrix(); c.updateMatrixWorld(); this.s = null; this.ph = "quiet"; this.pt = 0; this.pointed = false; }
    noeye() { if (this.peek_) { this.peek_ = false; this.G.visible = false; this.her.pose("over", 0); this.glow_.intensity = 0; } }
    every(dt, use) {
        const T = this.T_, g = T.g, c = this.set.camera, wide = innerWidth >= innerHeight; this.dt_ = dt; if (!this.first_ && this.her.dressed) this.first();
        if (wide !== this.wide_ || c.aspect !== this.asp_) { this.wide_ = wide; this.asp_ = c.aspect; if (this.U && this.U.wide !== wide) this.room5(); this.lies(); this.middle(this.at0 ?? this.life.p.x); shot(c, this.mid, 0, wide); c.near = 0.1; c.updateProjectionMatrix(); this.s = null; if (this.ph !== "quiet" && this.ph !== "up" && this.ph !== "eye") this.seams(); }
        if (this.post) { if (use) this.post.press(); this.post.update(dt); if (this.post.over) this.ends(); return; }
        if (this.table && !this.first_) return; if (this.table && !this.over_) { const P = this.pre || (this.pre = before(this)); this.pointed = false; if (!P.over) { P.update(dt); if (!P.over) return; } this.home(); }
        if (this.fixed) { if (this.k_ < 0) { this.G.visible = false; this.pegs(0); } else { if (!this.s) this.seams(); this.G.visible = true; this.pegs(0); this.pegs(1); this.back(this.k_); this.B.update(dt); } return; }
        if (!this.lamp_ && this.ph !== "down") this.set.hemi.intensity += 0.55 * (1 - soft(Math.max(0, this.k_))); /* (no lamp at all: one sees the room even so) */ if (use || this.still.drag) this.points(); this.pt += dt; const t = this.pt; T.rest = 9;
        if (this.ph === "quiet") { this.pegs(0); this.eyed = Math.max(0, (this.eyed || 0) - dt / 0.5); if (this.peek_) { if (this.eyed > 0) this.eye(this.eyed); else this.noeye(); } if (this.pointed && t >= (this.seen_ ? 0 : T_.first) || this.seen_ && t > T_.alone) this.go("up"); else if (!this.seen_ && t > T_.eye) { this.seen_ = true; this.go("eye"); } }
        else if (this.ph === "eye") { this.pegs(0); this.eyed = Math.min(1, t / 1.1, this.pointed ? this.eyed : 9); if (!this.pointed) this.eye(this.eyed); if (this.pointed || t > T_.looks) this.go("quiet"); }
        else if (this.ph === "up") { if (this.peek_) { this.eyed = Math.max(0, this.eyed - dt / 0.4); if (this.eyed > 0) this.eye(this.eyed); else this.noeye(); } this.pegs(0); if (t >= T_.up) { this.noeye(); this.go("takes"); } }
        else if (this.ph === "takes" || this.ph === "holds") {
            const hold = this.ph === "holds", s = this.s, e = hold ? soft(t / 0.55) : 0, h = this.hangs(1); this.u_ = 0; this.G.visible = true;
            if (hold) { g.position.copy(this.held_.p).lerp(h.p, e); g.quaternion.copy(this.held_.q).slerp(h.q, e); } this.pegs(hold ? (t - 0.12) / 0.42 : 0); if (hold && !this.tock && t > 0.12 + 0.42 * 0.8) { this.tock = true; tone(640, 0.05, "triangle", 0.15, 400); noise(0.03, 0.09, 1900); }
            const u = hold ? 1 : 1 - (1 - cl(t / T_.takes)) ** 3, q = c.quaternion.clone().multiply(s.h0.q), P = new V3(...this.grip).applyQuaternion(g.quaternion).add(g.position); P.addScaledVector(new V3(0, 1, 0).applyQuaternion(c.quaternion), (1 - u) * s.h0.v.length() * 0.62); this.puts(P, q, s.s0, 1 - soft((u - 0.8) / 0.2)); this.shine_(0);
            if (!hold && t >= T_.takes) this.go("holds"); else if (hold && t >= T_.holds) this.go("back");
        }
        else if (this.ph === "down") this.down(t);
        else { if (!this.s) this.seams(); this.pegs(1); this.k_ = this.ph === "back" ? pace(t) : 1; this.back(this.k_); this.B.update(dt); if (this.ph === "back" && t >= T_.back) this.go("there"); else if (this.ph === "there" && t >= T_.there) { this.free_look = true; if (!Q.has("stays")) { this.ph = "looks"; this.post = after(this); } } }
    }
    away() { if (this.pre) this.pre.dispose(); if (this.post) this.post.dispose(); this.gone5(); this.hold && this.hold.free(); this.her && this.her.free && this.her.free(); }
}
