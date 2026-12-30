// scripts/homerun/her.js — SHE, RUNNING, and what's the same in every run: her poses in the air, her shadow, what's on her head after a miss, the lens behind her. The logic is column.js › Over.
import * as THREE from "three";
import * as FOLK from "../../3d/js/features/fivemin/people.js";
import { Particles } from "../../3d/js/features/interiors/fx.js";
import { shape } from "./box.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
/** behind her, above her feet, field of view: upright, lying down · how far the lens goes along sideways */
export const LENS = [[5.7, 3.5, 66], [5.1, 2.5, 47]];
export class Her {
    constructor(set, mat, low) {
        this.set = set; this.cam = set.camera; this.cam.near = 0.2; const L = this.L = FOLK.lulu(); set.add(L.obj); L.def = { ...L.def, poses: { ...L.def.poses }, step: { ...(L.def.step || { stride: 0.62, lift: 0.05, bob: 0.012, sway: 0.02, roll: 0.03 }), stride: 1.05, lift: 0.09, bob: 0.022 } }; const P = L.def.poses, me = this; this.foot = 1; this.air = 0; this.big = 0; this.min = 9;
        P.runAir = { ...P.stand, stiff: true, live: S => { const k = me.air, q = me.foot, up = cl(k), dn = cl(-k), B = me.big; S.turn = [0.10 + 0.10 * dn - 0.12 * B * up, 0, 0]; S.spine = [0.05, 0, 0]; S.head = [-0.10 - 0.12 * up, 0, 0]; const a = [0.075, 0.30 + 0.10 * up, 0.34, 0, -0.25], b = [-0.075, 0.26 - 0.14 * dn, -0.30 + 0.34 * dn, 0, 0.7 - 0.5 * dn]; S.fL = q > 0 ? a : [-b[0], ...b.slice(1)]; S.fR = q > 0 ? b : [-a[0], ...a.slice(1)]; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * (0.46 + 0.05 * dn), 1.16 + 0.24 * dn + 0.06 * up + 0.22 * B * up, 0.10 * g * q], e: [g, -0.6, -0.4], g: 0.12 }; } };
        P.runDuck = { ...P.crouch, live: null, hips: [0, -0.34, -0.05] };
        const add = (g, m = mat) => { const o = new THREE.Mesh(set.own(g), m); o.frustumCulled = false; return o; }; this.mat = add(shape([[0, 0, 0, 0.44, 0.05, 0.56, "#3C4048"], [0, 0.05, 0, 0.36, 0.012, 0.48, "#575C66"], [0, -0.09, 0.27, 0.42, 0.12, 0.04, "#3C4048"]])); this.leaves = add(shape([[0.1, 0, 0.05, 0.13, 0.02, 0.1, "#7E9A46"], [-0.12, 0.01, -0.02, 0.12, 0.02, 0.09, "#99A44E"], [0, 0.04, -0.12, 0.1, 0.02, 0.13, "#6B8A3F"], [0.02, 0.06, 0.12, 0.1, 0.02, 0.1, "#8A9C48"]]));
        for (const o of [this.mat, this.leaves]) { o.position.set(0, o === this.mat ? 0.47 : 0.44, 0); o.visible = false; L.B.head.add(o); }
        this.spot = add(new THREE.CircleGeometry(0.42, 18).rotateX(-Math.PI / 2), set.own(new THREE.MeshBasicMaterial({ color: "#0c0a14", transparent: true, opacity: 0.34, depthWrite: false }))); this.spot.renderOrder = 1; set.add(this.spot); this.fx = new Particles(set); this.cx = 0; this.cy = 0; this.cw = 0; this.dip = 0; this.pop = 0; this.off = new THREE.Vector3(); this.low = low;
    }
    at(r) { this.cx = r.x; this.cy = r.y; this.cw = r.w; }
    fly(big = 0) { this.big = big; this.L.pose("runAir", 0.12); }
    land() { this.L.pose("stand", 0.1); this.foot = -this.foot; this.pop = 1; }
    puff(r, v, c = "#D8D2C6", n = 6) { for (let i = 0; i < n; i++) { const a = i / n * 6.28; this.fx.emit(r.x + Math.cos(a) * 0.25, r.y + 0.06, -r.w + Math.sin(a) * 0.25, Math.cos(a) * 1.3, 0.4 + v * 0.05, Math.sin(a) * 1.3 - 1.5, 0.05 + 0.03 * (i % 3), 0.4, c, 3); } }
    draw(dt, r, O, end = 0) {
        const o = this.L.obj, yaw = end ? 0.4 : Math.PI - cl(r.vx / 9, -0.7, 0.7); o.position.set(r.x, r.y, -r.w); o.rotation.y += Math.atan2(Math.sin(yaw - o.rotation.y), Math.cos(yaw - o.rotation.y)) * (1 - Math.exp(-dt * (end ? 5 : 12))); this.air = cl(r.vy / 6, -1, 1);
        if (O && r.on && !end) { if (O.duck && !this.ducked) { this.ducked = true; this.L.pose("runDuck", 0.12); } else if (!O.duck && this.ducked) { this.ducked = false; this.L.pose("stand", 0.12); } }
        this.L.update(dt, { walk: r.sitting || r.air || end ? 0 : r.speed * r.slow, mood: r.sitting ? "gasp" : end || this.big ? "laugh" : "calm" }); const h = O && O.head; this.mat.visible = h === "mat"; this.leaves.visible = h === "leaves"; if (h) this.mat.rotation.z = 0.12 + 0.08 * Math.sin(O.t * 9);
        const T = r.under(r.x, r.w, r.y + 0.1), y = T ? T.y(cl((r.w - T.w + T.hl) / (2 * T.hl)), T) : 0; this.spot.visible = !r.sitting; this.spot.position.set(r.x, y + 0.04, -r.w); this.spot.scale.setScalar(1 / (1 + (r.y - y) * 0.4)); this.fx.update(dt);
    }
    /** roll, pitch: off level, in radians · far: how much further back (a big jump, the end) */
    lens(dt, r, { wide, roll = 0, pitch = 0, floor = 1.6, close = 0, speed = 0 } = {}) {
        const [back, up, fov0] = LENS[+wide], f = k => 1 - Math.exp(-dt * k), c = this.cam, low = !close && (r.sitting || (r.flying || !r.on) && r.y < 1.3); const big = this.big && r.vy > -9 && !r.on ? 1 : 0; this.wide_ = (this.wide_ || 0) + (big - (this.wide_ || 0)) * f(big ? 5 : 2.5); const fov = fov0 + this.wide_ * 7; if (Math.abs(c.fov - fov) > 0.05) { c.fov = fov; c.updateProjectionMatrix(); }
        this.cx += (r.x * (wide ? 0.6 : 0.62) - this.cx) * f(6); this.cy += ((low ? floor : r.y) - this.cy) * f(r.on ? 4 : low ? 6 : this.big ? (wide ? 6 : 3.4) : 2.4); if (!low) this.cy = Math.min(this.cy, r.y + (wide ? 0.8 : 1.5)); this.dip += ((low ? 1 : 0) - this.dip) * f(low ? 8 : 4); this.cw += (r.w - this.cw) * f(14); void speed;
        c.up.set(0, 1, 0); c.position.set(this.cx, this.cy + lerp(up, 1.8, close) + this.wide_ * 0.5, -this.cw + lerp(back, 3.6, close) - this.dip * 1.5); c.lookAt(this.off.set(this.cx, this.cy + lerp(0.8, 1.0, close) - this.dip * 2.2 - this.wide_ * 0.6, -this.cw - 6)); if (pitch) c.rotateX(pitch); if (roll) c.rotateZ(-roll); c.updateMatrixWorld(); this.min = Math.min(this.min, this.L.B.head.getWorldPosition(this.off).distanceTo(c.position) - 0.24);
    }
}
