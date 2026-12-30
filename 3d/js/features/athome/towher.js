// features/athome/towher.js — LULU, RUNNING OVER THE COLUMN: her poses in the air, her shadow, what's on her head after a miss, and the lens behind her. The logic is towline.js › Over; where w and x are in the town, its Way says.
import * as THREE from "three";
import * as FOLK from "../fivemin/people.js";
import { Particles } from "../interiors/fx.js";
import { build } from "./towtruck.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _o = {}, _p = {};
const PI = Math.PI, NAPKIN = [0, 0.16, 0.135];
/** behind her, above her feet, field of view: upright, lying down */
export const LENS = [[5.7, 3.5, 66], [5.1, 2.5, 47]];
export class Her {
    constructor(root, way, own, mat) {
        this.way = way; this.root = root; const L = this.L = FOLK.lulu(); root.add(L.obj); L.def = { ...L.def, poses: { ...L.def.poses }, step: { ...(L.def.step || { stride: 0.62, lift: 0.05, bob: 0.012, sway: 0.02, roll: 0.03 }), stride: 1.05, lift: 0.09, bob: 0.022 } }; const P = L.def.poses, me = this; this.foot = 1; this.air = 0; this.big = 0; this.roll = 0; this.t = 0; this.st = 0; this.v2 = new THREE.Vector3(); this.rise = 0; this.min = 9; this.yaw = null;
        P.runAir = { ...P.stand, stiff: true, live: S => { const k = me.air, q = me.foot, up = cl(k), dn = cl(-k), B = me.big; S.turn = [0.10 + 0.10 * dn - 0.12 * B * up, 0, 0]; S.spine = [0.05, 0, 0]; S.head = [-0.10 - 0.12 * up, 0, 0]; const a = [0.075, 0.30 + 0.10 * up, 0.34, 0, -0.25], b = [-0.075, 0.26 - 0.14 * dn, -0.30 + 0.34 * dn, 0, 0.7 - 0.5 * dn]; S.fL = q > 0 ? a : [-b[0], ...b.slice(1)]; S.fR = q > 0 ? b : [-a[0], ...a.slice(1)]; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * (0.46 + 0.05 * dn), 1.16 + 0.24 * dn + 0.06 * up + 0.22 * B * up, 0.10 * g * q], e: [g, -0.6, -0.4], g: 0.12 }; } };
        P.runSeat = { ...P.sit, live: S => { S.head = [-0.10, 0.12 * Math.sin(me.t * 1.6), 0.05]; for (const [q, g] of [["L", 1], ["R", -1]]) S[q] = { h: [g * 0.50, 1.02, -0.10], e: [g, -0.5, -0.6], f: [g, 0, 0.1], p: [0, -1, 0], g: 0.15 }; } };          // (her arms along the back of the back seat)
        P.runMint = { ...P.stand, stiff: true, live: S => { const k = cl((me.st - 0.35) / 0.35), u = cl((me.st - 1.05) / 0.30) * (1 - cl((me.st - 1.75) / 0.3)); S.head = [0.24 * k * (1 - u) - 0.14 * u, -0.10 * k, 0]; S.L = { h: [0.17, 1.06, 0.25], e: [1, -0.6, -0.4], f: [-0.7, 0, 0.7], p: [-0.1, 1, 0], g: 0.3 }; S.R = { h: [lerp(-0.12, -0.05, u), lerp(1.10 - 0.05 * k, 1.42, u), lerp(0.27, 0.21, u)], e: [-1, -0.6, -0.2], f: [0.5, lerp(-0.6, 0.6, u), 0.5], p: [0.3, 0, -1], g: 0.45, ix: 0.2, th: 0.6 }; } };
        P.runWash = { ...P.stand, stiff: true, live: S => { const a = Math.sin(me.t * 9); S.turn = [0.03 * a, 0.10 * Math.sin(me.t * 5), 0]; S.head = [0.14, 0.12 * a, 0.05 * a]; for (const [q, g] of [["L", 1], ["R", -1]]) S[q] = { h: [g * (0.20 + 0.03 * a * g), 1.30 + 0.05 * a * g, 0.20], e: [g, -0.9, 0], f: [-g * 0.3, 0.95, 0], p: [0, 0, 1], g: 0.05 }; } };
        P.runPat = { ...P.crouch, live: S => { S.R = { h: [-0.30, 0.10 + 0.10 * Math.abs(Math.sin(me.st * 9)), 0.24], e: [-1, 0.2, -0.6], f: [-0.1, -0.1, 1], p: [0, -1, 0], g: 0.02 }; S.head = [-0.02, -0.25, 0]; } };
        P.runDuck = { ...P.crouch, live: null, hips: [0, -0.34, -0.05] };
        const on = (g, y) => { const o = new THREE.Mesh(own(g), mat); o.frustumCulled = false; o.position.y = y; o.visible = false; L.B.head.add(o); return o; };
        this.mat = on(build([["box", 0, 0.025, 0, 0.44, 0.05, 0.56, "#3C4048"], ["box", 0, 0.056, 0, 0.36, 0.012, 0.48, "#575C66"], ["box", 0, -0.03, 0.27, 0.42, 0.12, 0.04, "#3C4048"]]), 0.47); this.leaves = on(build([[0.1, 0.01, 0.05, 0.13, 0.1, "#7E9A46"], [-0.12, 0.02, -0.02, 0.12, 0.09, "#99A44E"], [0, 0.05, -0.12, 0.1, 0.13, "#6B8A3F"], [0.02, 0.07, 0.12, 0.1, 0.1, "#8A9C48"]].map(([x, y, z, w, d, c]) => ["box", x, y, z, w, 0.02, d, c, 1, 0.2, x])), 0.44);
        this.foam = on(build([[0, 0.06, 0, 0.15], [0.13, 0.0, 0.05, 0.11], [-0.13, 0.01, 0.03, 0.12], [0.04, 0.0, -0.13, 0.12], [-0.05, 0.10, 0.06, 0.09], [0.07, 0.02, 0.12, 0.09]].map(([x, y, z, r], i) => ["ball", x, y, z, r, i % 2 ? "#FFFFFF" : "#EAF3FA", 1.15])), 0.40); this.napkin = new THREE.Mesh(own(build([["slab", 0, 0.012, [[-0.095, 0], [0.095, 0], [0.12, -0.20], [0, -0.27], [-0.12, -0.20]], "#F8F5EE", 1.7, 0]]).rotateY(PI / 2)), mat); this.napkin.position.set(...NAPKIN); this.napkin.rotation.x = -0.16; this.napkin.visible = false; L.B.chest.add(this.napkin);          // (still in her collar)
        this.spot = new THREE.Mesh(own(new THREE.CircleGeometry(0.42, 18).rotateX(-Math.PI / 2)), own(new THREE.MeshBasicMaterial({ color: "#0c0a14", transparent: true, opacity: 0.34, depthWrite: false }))); this.spot.renderOrder = 1; root.add(this.spot); this.fx = new Particles({ own, add: o => root.add(o) }); this.cx = this.cy = this.cw = this.dip = this.wide_ = 0; this.v = new THREE.Vector3(); this.q = new THREE.Vector3();
    }
    at(r) { this.cx = r.x * 0.6; this.cy = r.y; this.cw = r.w; this.yaw = null; }
    fly(big = 0) { this.big = big; this.L.pose("runAir", 0.12); }
    land() { this.L.pose("stand", 0.1); this.foot = -this.foot; this.big = 0; }
    puff(r, v, c = "#D8D2C6", n = 6) { const o = this.way.at(r.w + this.roll, r.x, _p), bx = -Math.sin(o.h) * 1.5, bz = -Math.cos(o.h) * 1.5; for (let i = 0; i < n; i++) { const a = i / n * 6.28, s = Math.sin(a), k = Math.cos(a); this.fx.emit(o.x + k * 0.25, r.y + 0.06, o.z + s * 0.25, k * 1.3 + bx, 0.4 + v * 0.05, s * 1.3 + bz, 0.026 + 0.016 * (i % 3), 0.35, c, 3); } }
    /** She stays somewhere: in the convertible, the sunroof, the car wash; on her own */
    stays(kind) { this.st = 0; this.stay = kind; this.L.pose({ open: "runSeat", roof: "runMint", wash: "runWash", hers: "runPat" }[kind], kind === "wash" ? 0.12 : 0.18); if (kind === "wash") this.foam.visible = true; }
    goes(kind) { this.stay = null; this.foam.visible = false; this.L.pose("stand", 0.12); void kind; }
    suds(dt, r) { this.sud = (this.sud || 0) + dt; while (this.sud > 0.045) { this.sud -= 0.045; const o = this.way.at(r.w + this.roll + 0.6 * (Math.random() - 0.3), r.x + 1.6 * (Math.random() - 0.5), _p); this.fx.emit(o.x, r.y + 0.5 + 1.3 * Math.random(), o.z, 2 * (Math.random() - 0.5), 0.6, 2 * (Math.random() - 0.5) - 2, 0.03 + 0.05 * Math.random(), 0.7, Math.random() < 0.6 ? "#FFFFFF" : "#BFE0F2", 3); } }
    draw(dt, r, O, end = 0) {
        const o = this.L.obj, at = this.way.at(r.w + this.roll, r.x, _o), yaw = at.h - cl(r.vx / 9, -0.7, 0.7) + (end ? 2.7 : 0); this.t += dt; this.st += dt; const S = this.stay; o.position.set(at.x, r.y - (S === "open" ? 0.36 : 0), at.z); this.yaw = this.yaw == null ? yaw : this.yaw + wrap(yaw - this.yaw) * (1 - Math.exp(-dt * (end ? 5 : 12))); o.rotation.y = this.yaw; this.air = cl(r.vy / 6, -1, 1);
        if (O && r.on && !end && !S) { if (O.duck && !this.ducked) { this.ducked = true; this.L.pose("runDuck", 0.12); } else if (!O.duck && this.ducked) { this.ducked = false; this.L.pose("stand", 0.12); } }
        this.L.update(dt, { walk: r.sitting || r.air || end || S ? 0 : r.speed * r.slow, mood: r.sitting ? "gasp" : end || this.big || S === "open" || S === "hers" ? "laugh" : S === "wash" ? "strain" : "calm" }); const h = O && O.head; this.mat.visible = h === "mat"; this.leaves.visible = h === "leaves"; if (h) this.mat.rotation.z = 0.12 + 0.08 * Math.sin(O.t * 9);
        const T = r.under(r.x, r.w, r.y + 0.1), y = T ? T.y(cl((r.w - T.w + T.hl) / (2 * T.hl)), T) : 0; this.spot.visible = !r.sitting && !S; this.spot.position.set(at.x, y + 0.04, at.z); this.spot.scale.setScalar(1 / (1 + (r.y - y) * 0.4)); this.fx.update(dt);
    }
    /** The lens rides the same line as she does: so many meters behind her, round the bend too */
    lens(dt, r, c, wide) {
        const [back, up, fov0] = LENS[+wide], f = k => 1 - Math.exp(-dt * k), low = r.sitting || (r.flying || !r.on) && r.y < 1.3, big = this.big && r.vy > -9 && !r.on ? 1 : 0; this.wide_ += (big - this.wide_) * f(big ? 5 : 2.5); const fov = fov0 + this.wide_ * 7; if (Math.abs(c.fov - fov) > 0.05) { c.fov = fov; c.updateProjectionMatrix(); }
        const W = this.way, s = r.w + this.roll, up_ = ((x, a, b) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }), hi = this.rise = up_(s, W.s - 72, W.s - 30) * (1 - up_(s, W.s + W.arc + 6, W.s + W.arc + 48)); this.cx += (r.x * (wide ? 0.3 : 0.6) - this.cx) * f(6); this.cy += ((low ? 1.6 : r.y) - this.cy) * f(r.on ? 4 : low ? 6 : this.big ? (wide ? 6 : 3.4) : 2.4); if (!low) this.cy = Math.min(this.cy, r.y + (wide ? 0.8 : 1.5)); this.dip += ((low ? 1 : 0) - this.dip) * f(low ? 8 : 4); this.cw += (r.w - this.cw) * f(14);
        // (round the bend from higher up and from outside: the whole column lies there like a necklace)
        const a = W.at(this.cw + this.roll - back - hi * (wide ? 3.6 : 4.6) + this.dip * 1.5, this.cx - hi * (wide ? 2.6 : 1.6), _o); this.v.set(a.x, this.cy + up + this.wide_ * 0.5 + hi * (wide ? 3.6 : 4.8), a.z); const b = W.at(this.cw + this.roll + 6 + hi * 9, this.cx + hi * 1.5, _p); this.q.set(b.x, this.cy + 0.8 - this.dip * 2.2 - this.wide_ * 0.6 - hi * 1.2, b.z); this.aim(c);
        this.min = Math.min(this.min, this.L.B.head.getWorldPosition(this.v).distanceTo(c.position) - 0.24);
    }
    /** from v to q, in the town's own meters */
    aim(c) { this.root.localToWorld(this.v); this.root.localToWorld(this.q); c.up.set(0, 1, 0); c.position.copy(this.v); c.lookAt(this.q); c.updateMatrixWorld(); }
}
