// features/athome/smallstreet.js — 5.7 THE SMALL STREET (season 2, chapter 5; docs/next/home/downthehall.md, board.md 3): storymode.html?storymode=1&athome=small (&from=hand | back). GRAY: two pictures.
// Her still picture, from where one always sees it, the lamp on. One points at a thing, as always, and it comes up; and there's a hand in the picture. Then back, back, back: the house, the table, and Lulu in front of it with a couch in her hand.
import * as THREE from "three";
import { Stays, V3, PI } from "./stays.js";
import { hers } from "./chapter.js";
import { Hand } from "./hand.js";
import { Peg } from "./littlestreet.js";
import { smallhouse, K } from "./smallhouse.js";
import { Kit } from "../decor/props.js";
import * as F from "../fivemin/neighbors.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
/** The table (fullroom.js, board.js): its top, half its width · where the house stands on it · where Lulu stands, bent over it, and how she's turned */
const TABLE = { top: 0.745, r: 1.5, house: [[-0.18, -0.12], [-0.14, -0.12]], her: [[-0.46, 1.36, PI - 0.88], [-1.14, 1.04, PI - 1.05]] };
export const need = () => import("./settle.js");
export const open = o => hers({ ...o, make: SmallStreet });
export class SmallStreet extends Stays {
    constructor(o) { super({ ...o, hour: 1 }); }
    // (upright, sideways)
    h_ = [{ at: [-0.12, 0.42, 0.0], tip: new V3(-0.10, 0.90, -0.32), size: 11.5, f: new V3(-0.80, -0.58, -0.10), p: new V3(0.40, -0.66, 0.62), fore: new V3(0.92, 0.30, 0.22), up: new V3(0.6, 0.5, 0.6), grip: { g: 0.62, ix: 0.45, th: 0.7 }, peg: [-0.30, 1.15] },
        { at: [0, 0.42, 0.0], tip: new V3(0.18, 0.93, -0.32), size: 15, f: new V3(-0.80, -0.55, -0.24), p: new V3(0.38, -0.66, 0.62), fore: new V3(0.86, 0.32, 0.36), up: new V3(0.6, 0.5, 0.6), grip: { g: 0.62, ix: 0.45, th: 0.7 }, peg: [-0.30, 1.15] }];
    c_ = [{ from: [1.0, 1.82, 2.62], to: [-0.10, 0.98, 0.77], fov: 58 }, { from: [0.9, 1.68, 2.12], to: [-0.25, 0.96, 0.46], fov: 41 }];
    sets() {
        const own = this.R.own, H = this.H = smallhouse(own, { n: this.flat.plan.n }); this.set.add(H.g); H.open(1); this.sits(); this.L.obj.visible = false; this.wide_ = innerWidth >= innerHeight;
        // the couch is in her hand; whoever sat on it sits on the floor
        const T = this.T_ = this.sat_; this.peg = new Peg(own); this.peg.g.scale.setScalar(8.2); this.peg.g.position.set(T.p.x - 0.75, 0.02, T.p.z + 0.35); this.peg.g.rotation.set(-0.95, 0.5, 0, "YXZ"); this.set.add(this.peg.g);
        this.big = new THREE.Group(); this.set.add(this.big); this.world(own); this.hand_ = new Hand({ size: 22, sleeve: 40 }); this.set.add(this.hand_.g); this.back_ = Q.get("from") === "back" ? 1 : 0; this.set.camera.far = 1200; this.set.camera.updateProjectionMatrix();
    }
    /** the table and the room round it, K times as large */
    world(own) {
        const w = +this.wide_, [hx, hz] = TABLE.house[w], H = this.H, B = this.big, k = new Kit(); B.scale.setScalar(K); B.position.set(H.mid[0] - hx * K, H.foot - TABLE.top * K, H.mid[1] - hz * K);
        k.cyl(TABLE.r, TABLE.r - 0.02, 0.055, "#A98A66", 0, TABLE.top - 0.0285, 0, {}, 72); k.cyl(1.16, 1.16, 0.008, "#8FA878", 0, TABLE.top - 0.0045, 0, {}, 64); k.box(2.2, 0.004, 0.16, "#5F6470", 0, TABLE.top + 0.0002, 0.20); k.box(0.16, 0.004, 2.2, "#5F6470", 0.36, TABLE.top, 0);
        for (const [x, z, a, b, c] of [[0.62, -0.05, 0.12, 0.11, "#C98F6B"], [0.80, -0.05, 0.12, 0.13, "#D8C9A2"], [0.62, 0.40, 0.12, 0.10, "#A9B7A0"], [0.82, 0.42, 0.13, 0.12, "#C98F6B"], [-0.62, 0.42, 0.13, 0.11, "#D8C9A2"], [-0.42, 0.44, 0.12, 0.10, "#C98F6B"], [-0.82, 0.02, 0.12, 0.12, "#A9B7A0"], [-0.60, -0.45, 0.13, 0.11, "#C98F6B"], [0.10, -0.62, 0.13, 0.11, "#D8C9A2"], [0.70, -0.52, 0.13, 0.12, "#C98F6B"]]) { k.box(a, b, 0.09, c, x, TABLE.top + b / 2, z); k.box(a + 0.01, 0.012, 0.10, "#6B4A3A", x, TABLE.top + b, z); }
        for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = 0.55 + 0.034 * i; k.ball(0.030, ["#6F9A4A", "#8AAA4E", "#5F8F55"][i % 3], Math.cos(a) * r, TABLE.top + 0.052, Math.sin(a) * r); k.cyl(0.005, 0.005, 0.05, "#7A5234", Math.cos(a) * r, TABLE.top + 0.022, Math.sin(a) * r); } for (let i = 0; i < 9; i++) { const x = -1.0 + i * 0.25; k.cyl(0.0025, 0.0025, 0.09, "#4A4F55", x, TABLE.top + 0.045, 0.31); k.ball(0.009, "#FFE2A0", x, TABLE.top + 0.092, 0.31, { m: "glow" }); }
        k.box(8, 0.04, 8, "#6E5A4C", 0, -0.02, 0); k.box(8, 3, 0.05, "#5A4C50", 0, 1.5, -2.75); k.box(0.05, 3, 8, "#54474B", -3.6, 1.5, 0); k.box(0.05, 3, 8, "#54474B", 3.6, 1.5, 0); k.box(2.4, 2.1, 0.06, "#27305A", w ? 0 : -0.42, 1.5, -2.73); k.box(1.1, 2.1, 0.06, "#FFCF85", w ? -2.6 : -2.5, 1.05, -2.72, { m: "glow" });
        const o = k.build("TableGray", { shadow: false }); o.traverse(m => m.geometry && own(m.geometry)); B.add(o);
        const L = this.her = F.lulu(), [x, z, a] = TABLE.her[w]; L.wear({ bag: false, shades: false }); L.obj.position.set(x, 0, z); L.obj.rotation.y = a; B.add(L.obj); L.def.poses.over = { ...L.def.poses.stand, hips: [0, -0.06, 0.03], spine: [0.30, 0, 0], chest: [0.16, 0, 0], neck: [0.05, 0, 0], head: [0.10, 0, 0], live: S => { const v = this.at_(new V3()); L.obj.updateWorldMatrix(true, false); L.obj.worldToLocal(v); S.R = { h: [v.x - 0.02, v.y + 0.075, v.z - 0.075], e: [-1, -0.5, -0.3], f: [0.15, -0.55, 0.8], p: [0.6, -0.6, -0.3], g: 0.62, ix: 0.52, th: 0.75 }; } }; L.pose("over", 0);
        // its own light comes up from it, and one lamp's turned down
        const a1 = this.glow_ = new THREE.PointLight("#FFC978", 0, 2.8 * K, 1.2); a1.position.set(B.position.x + 0.35 * K, H.foot + 0.42 * K, B.position.z + 0.55 * K); this.set.add(a1);
    }
    /** where the tiny couch is when one sees all of it (on the table's own measure) */
    at_(v) { const w = +this.wide_, p = [[0.10, 0.99, 0.92], [-0.52, 1.0, 0.68]][w], B = this.big.position; return v.set(B.x + p[0] * K, B.y + p[1] * K, B.z + p[2] * K); }
    every(dt) {
        const T = this.T_, b = this.back_, t = this.t, w = +(innerWidth >= innerHeight), H = this.h_[w], c = this.set.camera, v = new V3(); this.hand_.g.visible = !b; this.her.obj.visible = !!b;
        for (const q of this.things) if (q.kind === "boxes") q.g.visible = false;
        if (!b) {
            // it's come up, and hangs there; what holds it is as big as it is
            T.g.position.set(T.p.x + H.at[0], H.at[1], T.p.z + H.at[2]); T.g.rotation.set(0.12, T.ry + 0.05 * Math.sin(t * 2), -0.16 + 0.03 * Math.sin(t * 3.1)); v.copy(T.g.position).add(H.tip); this.hand_.size = H.size; this.hand_.grip = H.grip; this.hand_.put(v, H.f.clone().normalize(), H.p.clone().normalize(), H.fore.clone().normalize(), H.up.clone().normalize(), dt); this.peg.g.position.set(T.p.x + H.peg[0], 0.02, T.p.z + H.peg[1]); return;
        }
        this.at_(v); T.g.position.copy(v); T.g.scale.setScalar(2.2); T.g.rotation.set(0.15, 0.5, -0.2); this.her.feel("calm"); this.her.look(v); this.her.update(dt, {}); this.glow_.intensity = 320;
        const B = this.big.position, C = this.c_[w], p = q => new V3(B.x + q[0] * K, B.y + q[1] * K, B.z + q[2] * K); c.near = 1; c.fov = C.fov; c.position.copy(p(C.from)); c.updateProjectionMatrix(); c.lookAt(p(C.to)); c.updateMatrixWorld();
    }
    away() { this.hand_.free(); this.her.free && this.her.free(); }
}
