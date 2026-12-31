// features/athome/smallstreet.js — 5.7 THE SMALL STREET (season 2, chapter 5; docs/next/home/downthehall.md, board.md 3): storymode.html?storymode=1&athome=small (&k=0 … 1: the move back, standing still at that point; &from=back: from there on). GRAY.
// Her still picture, from where one always sees it, the lamp on. One points at a thing, as always, and it comes up; and there's a hand in the picture. Then back, back, back: the house, the table, and Lulu in front of it with a couch in her hand.
import * as THREE from "three";
import { Stays, V3, PI, cl, lerp, soft } from "./stays.js";
import { shot } from "./still.js";
import { hers } from "./chapter.js";
import { bigHand } from "./bighand.js";
import { Peg } from "./littlestreet.js";
import { smallhouse, K } from "./smallhouse.js";
import { Kit } from "../decor/props.js";
import { pic } from "./front.js";
import * as F from "../fivemin/neighbors.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), QT = THREE.Quaternion, lg = (a, b, k) => Math.exp(lerp(Math.log(a), Math.log(b), k));
/** The table (fullroom.js, board.js): its top, half its width · where the house stands on it · where Lulu stands, bent over it, and how she's turned (upright, sideways) */
const TABLE = { top: 0.745, r: 1.5, house: [[-0.18, -0.12], [-0.14, -0.12]], her: [[-0.49, 1.45, PI - 0.88], [-1.14, 1.04, PI - 1.05]] };
/**
 * THE MOVE BACK, one movement (seconds). Everything that's near goes slowly and everything that's far goes fast: each second the lens is so many times farther from her couch than the second before, never so many meters. All of it stands there the whole time, at its place: her room, the house round it, the table, 76 times as large as hers.
 * Only Lulu grows: she holds the couch the whole way, and she's as large as her hand has to be in the picture (large · from: at the start). Nobody sees it, because at first she's so near that all one sees of her is an arm; the rest of her comes in from the side.
 * f, p: where her fingers point, where her palm looks, at the start · grip: where on the couch they hold it · hold: how it hangs there · tiny: how much too large the couch is at the end
 */
export const BACK = { secs: 6.4, tiny: 2.3, grip: [0.0, 0.985, -0.33], lean: 0.75, look: [
    { from: [1.16, 1.82, 2.72], to: [-0.19, 0.99, 0.76], fov: 58, size: 10.5, at: [0.05, 0.52, 0.10], f: [0.50, -0.80, -0.34], p: [-0.10, -0.42, 0.90] },
    { from: [0.92, 1.70, 2.16], to: [-0.28, 0.96, 0.46], fov: 41, size: 13.5, at: [0, 0.46, 0.0], f: [0.62, -0.74, -0.26], p: [-0.05, -0.36, 0.93] }] };
/** her hand at the end, as she stands there: where the fingers point, where the palm looks */
const END = { f: [0.22, -0.62, 0.75], p: [0.35, -0.72, -0.60] };
export const need = () => import("./settle.js");
export const open = o => hers({ ...o, make: SmallStreet });
export class SmallStreet extends Stays {
    constructor(o) { super({ ...o, hour: 1 }); }
    sets() {
        const own = this.R.own, H = this.H = smallhouse(own, { n: this.flat.plan.n }); this.set.add(H.g); H.open(1); this.sits(); this.L.obj.visible = false; this.wide_ = innerWidth >= innerHeight; for (const q of this.things) if (q.kind === "boxes") q.g.visible = false;
        const T = this.T_ = this.sat_; this.y0 = T.g.position.y; this.peg = new Peg(own, true); this.peg.g.scale.setScalar(8.2); this.peg.dot(-0.34, 0.10); this.peg.dot(0.34, 0.12); this.set.add(this.peg.g); this.big = new THREE.Group(); this.set.add(this.big); this.world(own); this.set.camera.far = 1200; this.set.camera.updateProjectionMatrix();
        this.k_ = Q.has("k") ? +Q.get("k") : Q.get("from") === "back" ? 0 : -1; this.fixed = Q.has("k");
    }
    /** the table and the room round it, K times as large */
    world(own) {
        const w = +this.wide_, H = this.H, B = this.big, k = new Kit(); B.scale.setScalar(K); this.lies();
        k.cyl(TABLE.r, TABLE.r - 0.02, 0.055, "#A98A66", 0, TABLE.top - 0.0285, 0, {}, 72); k.cyl(1.16, 1.16, 0.008, "#8FA878", 0, TABLE.top - 0.0045, 0, {}, 64); k.box(2.2, 0.004, 0.16, "#5F6470", 0, TABLE.top + 0.0002, 0.20); k.box(0.16, 0.004, 2.2, "#5F6470", 0.36, TABLE.top, 0);
        for (const [x, z, a, b, c] of [[0.62, -0.05, 0.12, 0.11, "#C98F6B"], [0.80, -0.05, 0.12, 0.13, "#D8C9A2"], [0.62, 0.40, 0.12, 0.10, "#A9B7A0"], [0.82, 0.42, 0.13, 0.12, "#C98F6B"], [-0.62, 0.42, 0.13, 0.11, "#D8C9A2"], [-0.42, 0.44, 0.12, 0.10, "#C98F6B"], [-0.82, 0.02, 0.12, 0.12, "#A9B7A0"], [-0.60, -0.45, 0.13, 0.11, "#C98F6B"], [0.10, -0.62, 0.13, 0.11, "#D8C9A2"], [0.70, -0.52, 0.13, 0.12, "#C98F6B"]]) { k.box(a, b, 0.09, c, x, TABLE.top + b / 2, z); k.box(a + 0.01, 0.012, 0.10, "#6B4A3A", x, TABLE.top + b, z); }
        for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = 0.55 + 0.034 * i; k.ball(0.030, ["#6F9A4A", "#8AAA4E", "#5F8F55"][i % 3], Math.cos(a) * r, TABLE.top + 0.052, Math.sin(a) * r); k.cyl(0.005, 0.005, 0.05, "#7A5234", Math.cos(a) * r, TABLE.top + 0.022, Math.sin(a) * r); } for (let i = 0; i < 9; i++) { const x = -1.0 + i * 0.25; k.cyl(0.0025, 0.0025, 0.09, "#4A4F55", x, TABLE.top + 0.045, 0.31); k.ball(0.009, "#FFE2A0", x, TABLE.top + 0.092, 0.31, { m: "glow" }); }
        k.box(8, 0.04, 8, "#6E5A4C", 0, -0.02, 0); k.box(8, 3, 0.05, "#5A4C50", 0, 1.5, -2.75); k.box(0.05, 3, 8, "#54474B", -3.6, 1.5, 0); k.box(0.05, 3, 8, "#54474B", 3.6, 1.5, 0); k.box(2.4, 2.1, 0.06, "#27305A", w ? 0 : -0.42, 1.5, -2.73); k.box(1.1, 2.1, 0.06, "#FFCF85", w ? -2.6 : -2.5, 1.05, -2.72, { m: "glow" });
        const o = k.build("TableGray", { shadow: false }); o.traverse(m => m.geometry && own(m.geometry)); B.add(o);
        this.lulu(own);
        { const t = own(pic(64, 64, (x, a) => { const g = x.createRadialGradient(a / 2, a / 2, 0, a / 2, a / 2, a / 2); g.addColorStop(0, "rgba(255,196,110,.75)"); g.addColorStop(0.45, "rgba(255,170,80,.28)"); g.addColorStop(1, "rgba(255,150,60,0)"); x.fillStyle = g; x.fillRect(0, 0, a, a); })), m = this.halo = new THREE.Mesh(own(new THREE.PlaneGeometry(30, 11)), own(new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))); m.position.set(0, 1.4, 3.4); this.set.add(m); const l = this.warm = new THREE.PointLight("#FFD9A0", 0, 16, 1.4); l.position.set(0, 2.0, 1.4); this.set.add(l); }
        // its own light comes up from it, and one lamp's turned down
        const a1 = this.glow_ = new THREE.PointLight("#FFC978", 0, 2.8 * K, 1.2); this.set.add(a1);
    }
    /** (upright and sideways the house stands at another place on the table, and she stands at another place in front of it) */
    lies() { const w = +this.wide_, [hx, hz] = TABLE.house[w], [x, z, a] = TABLE.her[w], H = this.H, B = this.big.position; B.set(H.mid[0] - hx * K, H.foot - TABLE.top * K, H.mid[1] - hz * K); this.end = { p: new V3(B.x + x * K, B.y, B.z + z * K), q: new QT().setFromAxisAngle(new V3(0, 1, 0), a) }; this.shine = new V3(B.x + 0.35 * K, H.foot + 0.42 * K, B.z + 0.55 * K); }
    /** She herself, in a group of her own, bent over a table one doesn't see yet. Her hand is where it'll be at the end, and stays there: it's the whole of her that moves */
    lulu(own) {
        const L = this.her = F.lulu(), G = this.G = new THREE.Group(), w = +this.wide_; this.set.add(G); G.add(L.obj); L.fine = true; L.wear({ bag: false, shades: false });
        const h = w ? [-0.10, 1.045, 0.60] : [-0.10, 1.05, 0.60]; L.def.poses.over = { ...L.def.poses.stand, hips: [0, -0.06, 0.03], spine: [0.30, 0, 0], chest: [0.16, 0, 0], neck: [0.05, 0, 0], head: [0.10, 0, 0], live: S => { const o = this.fp, u = this.u_ || 0, m = (a, b) => (a ? a.map((x, i) => lerp(x, b[i], u)) : b); S.R = { h, e: m(o && [-0.5, 0.5, -0.5], [-1, -0.35, -0.3]), f: m(o && o.f, END.f), p: m(o && o.p, END.p), g: 0.4, ix: 0.4, th: 0.6 }; } }; L.pose("over", 0); this.hold = bigHand(L, own); L.feel("calm");
    }
    /** what's the same all the way: the start and the end, as the lens sees them */
    seams() {
        const c = this.set.camera, S = BACK.look[+this.wide_], L = this.her, G = this.G, B = this.big.position, T = this.T_; G.position.set(0, 0, 0); G.quaternion.identity(); G.scale.setScalar(1); L.update(1 / 30, {}); G.updateMatrixWorld(true);
        const at = this.hold.at.getWorldPosition(new V3()), hang = this.hangs(1), g = new V3(...BACK.grip).applyQuaternion(hang.q).add(hang.p), p1 = at.clone().multiplyScalar(K).applyQuaternion(this.end.q).add(this.end.p);
        const A = this.A = new V3(T.p.x, 1.2, T.p.z), c1 = new THREE.PerspectiveCamera(S.fov, c.aspect, 1, 9), v = q => new V3(B.x + q[0] * K, B.y + q[1] * K, B.z + q[2] * K); c1.position.copy(v(S.from)); c1.lookAt(v(S.to)); const near = (cam, P, q) => { const i = cam.quaternion.clone().invert(); return { v: P.clone().sub(cam.position).applyQuaternion(i), q: i.multiply(q) }; };
        const eye = cam => { const d = cam.position.clone().sub(A), l = d.length(); return { l, d: d.divideScalar(l), q: cam.quaternion.clone(), a: near(cam, A, cam.quaternion).v.normalize(), fov: cam.fov }; }, q1 = this.end.q, h1 = near(c1, p1, q1);
        // (at the start she stands to the lens as she will at the end, only leaned over, so that her arm comes from above; that way the rest of her comes into the picture from the side by itself)
        const q = new QT().setFromAxisAngle(new V3(0, 0, 1), -BACK.lean).multiply(h1.q), q0 = c.quaternion.clone().multiply(q), i0 = q0.clone().invert(), h0 = near(c, g, q0), l = a => new V3(...a).normalize().applyQuaternion(i0).toArray(); this.fp = { f: l(S.f), p: l(S.p) };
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
        const u = k, n = s.h0.v.clone().normalize().lerp(s.h1.v.clone().normalize(), soft(u)).normalize(), near = 1 - 0.70 * soft(k / 0.03) * (1 - soft((k - 0.18) / 0.40)), size = lg(s.s0, K, u) * near, q = c.quaternion.clone().multiply(s.h0.q.clone().slerp(s.h1.q, soft(u))), r = lg(s.h0.v.length(), s.h1.v.length(), u) * near, P = n.multiplyScalar(r).applyQuaternion(c.quaternion).add(c.position);
        this.u_ = soft(u); G.position.set(0, 0, 0); G.quaternion.identity(); G.scale.setScalar(1); G.updateMatrixWorld(true); L.look(v.set(-0.1, 1.0, 0.7)); L.update(this.dt_ || 1 / 30, {}); G.updateMatrixWorld(true); const at = this.hold.at.getWorldPosition(new V3()); G.scale.setScalar(size); G.quaternion.copy(q); G.position.copy(P).sub(at.multiplyScalar(size).applyQuaternion(q));
        // and what she holds
        const z = lg(1, BACK.tiny, soft((k - 0.35) / 0.65)) * near, t = q.clone().multiply(s.t0.clone().slerp(s.t1, soft(u))); T.g.scale.setScalar(z); T.g.quaternion.copy(t); if (!this.lit) { this.lit = true; for (const g of [G, T.g]) g.traverse(o => { o.castShadow = false; }); } T.g.position.copy(P).sub(v.set(...BACK.grip).multiplyScalar(z).applyQuaternion(t));
        { const g = this.glow_, w = soft((k - 0.28) / 0.5), f = (1 - near) / 0.7; v.set(1.1, 0.9, 0.2).multiplyScalar(size * 0.16).applyQuaternion(c.quaternion).add(c.position); g.position.copy(v).lerp(this.shine, w); g.intensity = lg(0.02 + 6.0 * f, 320, w); g.distance = lg(4 * r, 2.8 * K, w); /* (one light: at first it goes along with the lens, so that what she holds stays as bright as it was in the room; then it's the table's own) */ } this.far_ = true;
        // her blouse stays her blouse in that yellow light; her room's the brightest in the house
        const b = this.blue || (this.blue = this.top()), e = 1 - 0.75 * soft((k - 0.2) / 0.6), m = L.clothMesh && L.clothMesh.material; if (m && m.emissive) { m.emissive.copy(b).multiplyScalar(0.26 * e); } this.hold.mat.emissive.copy(this.hold.mat.color).multiplyScalar(0.07 + 0.08 * e); this.warm.intensity = 90 * soft((k - 0.2) / 0.6); this.halo.material.opacity = 0.42 * soft((k - 0.3) / 0.5);
    }
    /** the color of what she has on, as it is on her sleeve */
    top() { const c = new THREE.Color("#2E8FD6"), m = this.her.clothMesh, g = m && m.geometry, C = g && g.attributes.color, J = g && g.attributes.skinIndex; if (!C || !J || !m.skeleton) return c; const on = m.skeleton.bones.map(b => /^(ForeArmR|HangR|UpArmR|foreR)$/.test(b.name)); let n = 0, r = 0, u = 0, b = 0; for (let i = 0; i < J.count; i++) if (on[J.getX(i)]) { r += C.getX(i); u += C.getY(i); b += C.getZ(i); n++; } if (!n) return c; this.top_ = [r / n, u / n, b / n].map(x => +x.toFixed(3)); return c.setRGB(r / n, u / n, b / n); }
    every(dt) {
        const T = this.T_; this.dt_ = dt; const g = this.peg.g; if (this.k_ < 0) { this.G.visible = false; const d = new V3(0.0, 0.47, 0.16).applyAxisAngle(new V3(0, 1, 0), T.ry); g.position.set(T.p.x + d.x, this.y0 + d.y - 0.045 * 8.2, T.p.z + d.z); g.rotation.set(-0.12, T.ry, 0, "YXZ"); return; }
        this.G.visible = true; const wide = innerWidth >= innerHeight; if (!this.s || wide !== this.wide_ || this.set.camera.aspect !== this.asp_) { this.wide_ = wide; this.asp_ = this.set.camera.aspect; this.lies(); this.middle(this.at0 ?? this.life.p.x); shot(this.set.camera, this.mid, 0, wide); this.set.camera.near = 0.1; this.seams(); } g.position.set(T.p.x - 0.35, 0.02 - 0.040 * 8.2, T.p.z + 1.05); g.rotation.set(-0.10, 0.30, 0, "YXZ"); if (!this.fixed) this.k_ = Math.min(1, this.k_ + dt / BACK.secs); this.back(this.fixed ? this.k_ : soft(this.k_));
    }
    away() { this.hold && this.hold.free(); this.her && this.her.free && this.her.free(); }
}
