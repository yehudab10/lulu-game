// features/space/moon/ground-walk.js: 🌙🦶 how she goes up there. The same legs, a sixth of the weight. Every step is a push, a long quiet way through nothing, and a boot that comes down and STAYS where it came down until she is over it and
// past it: the feet are put in the world and her legs reach for them (two bones and a knee, worked out), never the other way round, so nothing can skate. In the air nobody can push off anything: she goes where she was going.
//  Walker: where she is (the ground's metres). Stepper: how her body does it (orbit/actor.js with legs of its own).
import * as THREE from "three";
import { Actor, POSES } from "../orbit/actor.js";
import { LOW, PRINTS, SPOT } from "./moon-data.js";
import { WALK } from "./ground-data.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, sm = u => { u = clamp(u); return u * u * (3 - 2 * u); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), V3 = THREE.Vector3;
/** What one step is like at a speed: how long a boot is down, how long none is */
export const stride = v => ({ down: Math.min(0.42, 0.86 / Math.max(0.5, v)), up: clamp(0.10 + 0.145 * v, 0.12, 0.64) });

export class Walker {
    /** G = the ground (h, n, near, dust, prints); on(what, k) hears: step, jump, land, edge */
    constructor(G, at = {}, on = () => {}) {
        this.G = G; this.on = on; this.x = 0; this.y = 0; this.z = 0; this.vx = this.vy = this.vz = 0; this.yaw = 0; this.w = 0; this.mode = "stand"; this.t = 0; this.T = 1; this.dip = 0; this.vd = 0; this.sink = 0; this.charge = 0; this.air = false; this.airT = 0; this.high = 0; this.top = 0; this.buf = 0; this.back = 0; this.side = 1; this.steps = 0; this.jumps = 0; this.best = 0; this.path = 0; this.last = null; this.up0 = 0; this.up = 1; this.still = 9; this.sp = 0; this.s0 = 0;
        this.foot = [1, -1].map(s => ({ s, x: 0, y: 0, z: 0, yaw: 0, down: true, k: 1, from: null, nx: 0, ny: 1, nz: 0 })); this.place(at.x ?? SPOT.out.x, at.z ?? SPOT.out.z, at.yaw ?? at.h ?? SPOT.out.h);
    }
    /** What is under a boot there: the dust, or the top of a boulder she is over already */
    floor(x, z, y = this.y) { let h = this.G.h(x, z); this.rock = null; for (const b of this.G.near(x, z, 3, _near)) if (b.r > 0.5) { const u = Math.hypot(x - b.x, z - b.z) / (b.r * 0.98); if (u < 0.86) { const t = b.y + b.r * b.flat * Math.sqrt(1 - u * u) * 0.97; if (t > h && y > t - 0.34) { h = t; this.rock = b; } } } return h; }
    place(x, z, yaw = 0) { this.x = x; this.z = z; this.yaw = yaw; this.vx = this.vy = this.vz = 0; this.y = 1e3; this.y = this.floor(x, z); this.mode = "stand"; this.air = false; this.sink = this.dip = this.vd = this.charge = 0; for (const f of this.foot) this.plant(f, x + Math.cos(yaw) * f.s * 0.11, z - Math.sin(yaw) * f.s * 0.11, false); }
    plant(f, x, z, mark = true, deep = 1, push = 0) {
        f.x = x; f.z = z; f.y = this.floor(x, z, this.y + 0.3); f.yaw = this.yaw + f.s * 0.07; f.down = true; f.k = 1; const n = this.rock ? _up : this.G.n(x, z, _n, 0.2); f.nx = n.x; f.ny = n.y; f.nz = n.z;
        if (mark && !this.rock) { const L = this.last; if (!L || Math.hypot(x - L.x, z - L.z) > PRINTS.step * 0.55 || deep > 2) { this.G.prints.add(x, z, f.yaw, f.s > 0, deep); this.last = { x, z }; } if (push > 0) this.G.dust(x, z, push, { x: this.vx + Math.sin(this.yaw) * 0.2, z: this.vz + Math.cos(this.yaw) * 0.2 }); }
    }
    /** Where this boot wants to come down next, `ahead` seconds of way in front of her */
    spot(f, ahead) { const w = 0.105, c = Math.cos(this.yaw), s = Math.sin(this.yaw); return [this.x + this.vx * ahead + c * f.s * w, this.z + this.vz * ahead - s * f.s * w]; }
    /** She leaves the ground. v = how fast upward */
    lift(v, leap) { this.vy = v; this.y0 = this.y; this.mode = "air"; this.air = true; this.leap = leap; this.airT = 0; this.top = this.y; this.dip = 0; const y1 = this.floor(this.x + this.vx * 0.4, this.z + this.vz * 0.4); this.T = Math.max(0.1, (v + Math.sqrt(Math.max(0, v * v + 2 * LOW.g * (this.y - y1)))) / LOW.g); for (const f of this.foot) { f.s0 = f.down ? 0 : f.k; f.down = false; } }
    /** mx, mz = where she wants to go (the ground's own axes, length ≤ 1); jump = pressed now, held = still down */
    step(dt, mx = 0, mz = 0, jump = false, held = false) { const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) this.one(h, mx, mz, jump && !i, held); this.t2 = (this.t2 || 0) + dt; }
    one(dt, mx, mz, jump, held) {
        const G = this.G, d0 = Math.hypot(this.x, this.z), out = d0 > 1 ? (mx * this.x + mz * this.z) / d0 : 0; this.t += dt; this.buf = jump ? 0.25 : this.buf > 0 && (held || (this.air && !this.leap)) ? this.buf : Math.max(0, this.buf - dt);      // (pressed in the middle of a stride: it waits for the next boot, most of her way is in the air)
        // the end of it: she turns round by herself
        if (d0 > WALK.turnAt + 3 && out > 0.1 && !this.back) { this.back = 1.5; this.on("edge"); } if (this.back > 0) { this.back = Math.max(0, this.back - dt); mx = -this.x / d0 * 0.6; mz = -this.z / d0 * 0.6; if (d0 < WALK.turnAt - 1) this.back = 0; }
        let m = Math.min(1, Math.hypot(mx, mz)); if (m < 0.06) m = 0; const dx = m ? mx / Math.hypot(mx, mz) : 0, dz = m ? mz / Math.hypot(mx, mz) : 0; let want = m ? mix(0.7, LOW.lope, clamp((m - 0.15) / 0.8) ** 1.2) : 0;
        // uphill is work, downhill isn't
        if (m && !this.air) { const e = 0.7, g = (G.h(this.x + dx * e, this.z + dz * e) - G.h(this.x, this.z)) / e; if (g > 0) want *= clamp(1 - g * 0.85, 0.35, 1); if (g > WALK.slope) want *= clamp(1 - (g - WALK.slope) * 6); }
        const ax = dx * want - this.vx, az = dz * want - this.vz, al = Math.hypot(ax, az), hold = this.mode === "gather" ? (held ? 3.2 : 0) : this.mode === "crouch" ? 5 : this.air ? (m ? WALK.air : 0) : m ? 6.5 : 7.5; if (al > 1e-4) { const k = Math.min(1, hold * dt / al); if (this.mode === "gather") { const q = Math.max(0, 1 - hold * dt / Math.max(0.3, Math.hypot(this.vx, this.vz))); this.vx *= q; this.vz *= q; } else { this.vx += ax * k; this.vz += az * k; } }
        this.sp = Math.hypot(this.vx, this.vz); { const to = this.sp > 0.35 && (!this.air || m > 0) ? Math.atan2(this.vx, this.vz) : m ? Math.atan2(dx, dz) : this.yaw, d = turn(this.yaw, to), W = this.air ? 2.6 : this.mode === "stand" ? 6 : 8; this.w += (d * W * W - 2 * W * this.w) * dt; this.yaw += this.w * dt; }
        this.x += this.vx * dt; this.z += this.vz * dt; this.path += this.sp * dt; this.push(); const y = this.floor(this.x, this.z);
        // her knees: a spring that gives when she comes down
        { const W = 9.5; this.vd += (-this.sink * W * W - 2 * W * 0.8 * this.vd) * dt; this.sink = clamp(this.sink + this.vd * dt, -0.05, 0.42); }
        const v = this.sp, [A, B] = this.foot, st = this.side > 0 ? A : B, sw = this.side > 0 ? B : A; this.still = v < 0.15 && this.mode === "stand" ? this.still + dt : 0;
        if (this.mode === "air") {
            this.airT += dt; this.vy -= LOW.g * dt; this.y += this.vy * dt; this.top = Math.max(this.top, this.y); this.high = this.y - y; const left = this.vy <= 0 || this.y > y ? Math.max(0, (this.vy + Math.sqrt(Math.max(0, this.vy * this.vy + 2 * LOW.g * Math.max(0, this.y - y)))) / LOW.g) : 0; this.left = left; const u = clamp(1 - left / Math.max(0.05, this.airT + left)); this.u = u;
            if (this.y <= y && this.vy < 0) this.land(y); return;
        }
        this.high = 0; this.y += (y - this.y) * Math.min(1, dt * 24); if (Math.abs(this.y - y) > 0.5) { this.lift(0, false); return; }
        if (this.mode === "crouch" || this.mode === "gather") {      // both boots down, going into her knees
            this.charge = clamp((this.t - WALK.quick) / (WALK.push - WALK.quick)); this.dip = mix(0.10, 0.34, this.charge) * sm(this.t / 0.16); const off = Math.hypot(this.x - (A.x + B.x) / 2, this.z - (A.z + B.z) / 2) * Math.sign((this.x - (A.x + B.x) / 2) * this.vx + (this.z - (A.z + B.z) / 2) * this.vz || 1); if (held && off > 0.34) this.charge = Math.max(this.charge, 0.85);      // (a run-up is worth what the knees had no time for)
            if ((!held && this.t >= WALK.quick) || this.t >= WALK.push || off > 0.34) { const up = mix(WALK.hop, WALK.leap, this.charge ** 0.85); this.jumps++; this.up0 = up; for (const f of this.foot) G.dust(f.x, f.z, 0.12 + 0.12 * this.charge, { x: -this.vx, z: -this.vz }); this.on("jump", up / WALK.leap); this.lift(up, true); } return;
        }
        if (this.buf > 0 && (this.mode === "stand" || (this.mode === "step" && this.t > this.T * 0.25))) { this.buf = 0; this.charge = 0; if (this.mode === "step") { this.mode = "gather"; if (!sw.down) this.plant(sw, ...this.spot(sw, 0.13), true, 2); } else this.mode = "crouch"; this.t = 0; return; }
        if (this.mode === "land") { this.dip *= Math.exp(-dt * 6); const ready = this.t > (m ? 0.24 : 0.36); if (this.buf > 0 && this.t > 0.14) { this.buf = 0; this.mode = "crouch"; this.t = 0; return; } if (!ready && this.over(A, B) < 0.30) return; this.mode = "stand"; }
        if (this.mode === "stand") {
            this.dip *= Math.exp(-dt * 7); if (v > 0.22 || this.over(A, B) > 0.16) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), fa = (A.x - this.x) * s + (A.z - this.z) * c, fb = (B.x - this.x) * s + (B.z - this.z) * c; this.side = v > 0.22 ? (Math.abs(fa - fb) > 0.05 ? (fa > fb ? 1 : -1) : -this.side) : Math.hypot(A.x - this.x, A.z - this.z) <= Math.hypot(B.x - this.x, B.z - this.z) ? 1 : -1;      // (standing: the boot that is further off comes in)
                this.mode = "step"; this.t = 0; this.T = 0.26; this.up0 = 0.5; const q = this.side > 0 ? B : A; q.down = false; q.k = 0.12; q.from = { x: q.x, y: q.y, z: q.z }; this.s0 = 0.12; }
            else if (Math.abs(turn(A.yaw - 0.07, this.yaw)) > 0.55) { const q = (this.side = -this.side) > 0 ? A : B; this.plant(q, ...this.spot(q, 0), false); }
            return;
        }
        // one boot down, she goes over it
        const S = stride(v), k = clamp(this.t / this.T); this.dip = mix(this.up0 * this.T * 0.9, 0.02, this.t < this.T * 0.2 ? 0 : 0) * 4 * k * (1 - k) * 0.25 + 0.012; sw.k = mix(this.s0, 0.62, k);
        const past = (this.x - st.x) * Math.sin(this.yaw) + (this.z - st.z) * Math.cos(this.yaw); if (k >= 1 || past > 0.44) {
            if (!m && v < 0.62) { sw.down || this.plant(sw, ...this.spot(sw, 0.10), true, 0); this.mode = "stand"; this.t = 0; this.vx *= 0.3; this.vz *= 0.3; return; }
            const T = m ? S.up : S.up * 0.55, q = this.x + this.vx * T, w = this.z + this.vz * T, up = clamp((this.floor(q, w) - this.y) / T + LOW.g * T / 2, 0.06, 1.3); this.up0 = up; st.k = 0; st.s0 = 0; G.dust(st.x, st.z, 0.04 + 0.05 * v / LOW.lope, { x: -this.vx * 0.4, z: -this.vz * 0.4 }); const s1 = sw.k; this.lift(up, false); st.s0 = 0; sw.s0 = s1; }
    }
    /** How far she is from over her two boots */
    over(A, B) { return Math.hypot(this.x - (A.x + B.x) / 2, this.z - (A.z + B.z) / 2); }
    land(y) {
        const hit = -this.vy, big = this.leap || hit > 1.9, [A, B] = this.foot; this.y = y; this.air = false; this.high = 0; this.t = 0; this.vy = 0;
        if (big) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), a = clamp(this.sp * 0.11, 0, 0.34); for (const f of this.foot) { const e = f.s > 0 ? a + 0.07 : a - 0.05; this.plant(f, this.x + s * e + c * f.s * 0.13, this.z + c * e - s * f.s * 0.13, true, 3); } this.last = { x: this.x, z: this.z }; this.vd = clamp(hit * 1.55, 1.6, 7.4); this.mode = "land"; this.best = Math.max(this.best, this.top - (this.y0 ?? y)); this.G.dust(this.x + s * a, this.z + c * a, clamp(hit / WALK.leap, 0.25, 1), null); this.vx *= 0.72; this.vz *= 0.72; this.leap = false; this.on("land", clamp(hit / WALK.leap)); return; }
        this.side = -this.side; const st = this.side > 0 ? A : B, sw = this.side > 0 ? B : A, S = stride(this.sp); this.mode = "step"; this.T = S.down; this.s0 = sw.k; this.up0 = hit; this.vd = Math.max(this.vd, hit * 0.55); this.plant(st, ...this.spot(st, S.down * 0.42), true, this.sp > 2.4 ? 2 : 1, 0.05 + 0.08 * this.sp / LOW.lope); this.steps++; this.on("step", clamp(this.sp / LOW.lope));
    }
    /** Out of what stands in the way: boulders lower than she is don't, the ship always does */
    push() {
        for (const b of this.G.near(this.x, this.z, 3, _near)) { if (b.r < 0.3 || this.y > b.top - 0.3) continue; this.off(b.x, b.z, b.r * 0.92 + WALK.r * 0.75); } if (this.G.ship) this.off(SPOT.pod.x, SPOT.pod.z, SPOT.pod.r); const d = Math.hypot(this.x, this.z); if (d > WALK.far) { this.off2(-this.x / d, -this.z / d, d - WALK.far); }
        // a wall of dust too steep to go up
        if (!this.air) { const n = this.G.n(this.x, this.z, _n), g = Math.hypot(n.x, n.z) / n.y; if (g > WALK.slope + 0.12) { const l = Math.hypot(n.x, n.z), o = (this.vx * n.x + this.vz * n.z) / l; if (o < 0) { this.vx -= n.x / l * o * 0.5; this.vz -= n.z / l * o * 0.5; } this.vx += n.x / l * 0.02; this.vz += n.z / l * 0.02; } }
    }
    off(x, z, r) { const dx = this.x - x, dz = this.z - z, d = Math.hypot(dx, dz); if (d < r) this.off2(d > 1e-4 ? dx / d : 1, d > 1e-4 ? dz / d : 0, r - d); }
    off2(nx, nz, d) { this.x += nx * d; this.z += nz * d; const o = this.vx * nx + this.vz * nz; if (o < 0) { this.vx -= nx * o; this.vz -= nz * o; } }
}
const _near = [], _n = { x: 0, y: 1, z: 0 }, _up = { x: 0, y: 1, z: 0 };

// ── her body ──
const P0 = POSES.moon = { Spine: [0, 0, 0], Head: [0, 0, 0], UpperArmL: [0, 0], UpperArmR: [0, 0], ForeArmL: [0, 0], ForeArmR: [0, 0], ThighL: [0, 0], ThighR: [0, 0], ShinL: [0, 0], ShinR: [0, 0], FootL: [0, 0], FootR: [0, 0] };
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, "YXZ"), _t = new V3(), _u = new V3(), _d = new V3(), _a = new V3(), _b = new V3(), X = new V3(1, 0, 0), DOWN = new V3(0, -1, 0), _r = new THREE.Quaternion(), _nv = new V3();
export class Stepper extends Actor {
    constructor(person, seed = 1) {
        super(person, seed); this.pose = "moon"; this.sway = 0.22; this.stiff = 60; this.W = null; this.free = false; this.lean = 0; this.vl = 0; this.on = 1; this.legsAt = [new V3(), new V3()]; const B = person.bones; this.leg = null;
        // where her hips, knees and ankles are when she just stands: asked of the skeleton, so it fits whichever Lulu this device draws
        if (B && B.ThighL && B.ShinL && B.FootL) { const rig = person.rig, at = b => { const p = new V3(), q = new THREE.Quaternion(), l = []; for (let o = b; o && o !== rig; o = o.parent) l.unshift(o); for (const o of l) { p.add(_t.copy(o.position).applyQuaternion(q)); q.multiply(o.userData.rest || o.quaternion); } return p; }; this.leg = ["L", "R"].map(s => { const h = at(B["Thigh" + s]), k = at(B["Shin" + s]), a = at(B["Foot" + s]); return { s, h, a: k.clone().sub(h), b: a.clone().sub(k), an: a, T: B["Thigh" + s], S: B["Shin" + s], F: B["Foot" + s] }; }); }
    }
    /** From the Walker's numbers to her limbs */
    update(dt, g = null) {
        const W = this.W; if (!W || this.free) { if (this.pose === "moon") for (const k in P0) P0[k].fill(0); super.update(dt, g); const R = this.p.rig; if (R) { _q.identity(); R.quaternion.slerp(_q, Math.min(1, dt * 8)); } this.lean = this.vl = 0; return; } const air = W.mode === "air", big = air && W.leap, v = W.sp, k = clamp(v / LOW.lope), A = W.foot[0], B = W.foot[1], swing = (A.down ? 0.5 - 0 : 0) - (B.down ? 0.5 : 0), c = this.t, low = clamp((W.dip + W.sink) / 0.34); this.pose = "moon";
        // which arm is forward: the one across from the leg that is
        const rel = f => { const s = Math.sin(W.yaw), q = Math.cos(W.yaw); return (this.legsAt[f].x - W.x) * s + (this.legsAt[f].z - W.z) * q; }, cross = clamp((rel(0) - rel(1)) * 1.1, -1, 1) * (big ? 0.2 : 1); void swing; const up = big ? sm(W.airT / 0.5) * (W.vy > 0 ? 1 : mix(1, 0.75, sm(-W.vy / 3))) : 0, fall = big ? sm(1 - (W.left ?? 1) / 0.9) : 0;
        const paddle = big ? 0.16 * Math.sin(c * 2.1) * (1 - fall) : 0; P0.UpperArmL[0] = 0.10 + 0.62 * cross * (0.35 + 0.65 * k) - 0.55 * up + paddle - 0.5 * low * (air ? 0 : 1); P0.UpperArmR[0] = 0.10 - 0.62 * cross * (0.35 + 0.65 * k) - 0.55 * up - paddle - 0.5 * low * (air ? 0 : 1); if (W.mode === "crouch" || W.mode === "gather") { P0.UpperArmL[0] = P0.UpperArmR[0] = 0.75 * sm(W.t / 0.2); }
        const wide = 0.20 + 0.16 * k + 0.95 * up - 0.25 * fall + 0.35 * low; P0.UpperArmL[1] = wide; P0.UpperArmR[1] = -wide; P0.ForeArmL[0] = P0.ForeArmR[0] = -0.32 - 0.42 * k - 0.15 * up - 0.3 * low;
        const ln = air ? (big ? mix(0.02, 0.10, k) + 0.12 * fall : 0.05 + 0.16 * k) : 0.03 + 0.17 * k + 0.30 * low; { const w = 7; this.vl += ((ln - this.lean) * w * w - 2 * w * this.vl) * Math.min(dt, 0.04); this.lean += this.vl * Math.min(dt, 0.04); } P0.Spine[0] = this.lean * 0.45; P0.Spine[2] = -0.14 * cross * k; P0.Head[0] = -this.lean * 0.9 + 0.22 * fall + (W.mode === "crouch" ? -0.15 : 0); P0.Head[2] = 0.10 * cross * k; this.stiff = big ? 22 : 70; this.sway = big ? 0.5 : W.mode === "stand" ? 0.25 : 0.12;
        super.update(dt, g); this.body(dt, W);
    }
    body(dt, W) {
        const p = this.p, rig = p.rig, base = p.rigBase, tilt = this.lean * 0.55, low = (W.air ? 0 : W.dip + W.sink) + 0.022, hipY = this.leg ? this.leg[0].h.y : 0.8; const bank = clamp(-W.w * v0(W) * 0.05, -0.16, 0.16); this.bank = (this.bank || 0) + (bank - (this.bank || 0)) * Math.min(1, dt * 6);
        // over her feet while she stands; the hips go back a little as she goes down
        if (rig && base) { _r.setFromEuler(_e.set(tilt, 0, this.bank)); rig.quaternion.copy(_r); _t.set(0, hipY, 0); _u.copy(_t).applyQuaternion(_r); rig.position.copy(base).add(_t).sub(_u); rig.position.y -= low; rig.position.z -= low * 0.34; }
        const c = Math.cos(W.yaw), s = Math.sin(W.yaw), inv = _q3.copy(_r).invert();
        for (let i = 0; i < 2; i++) {
            const f = W.foot[i], L = this.leg && this.leg[i], an = L ? L.an.y + base.y : 0.08, side = f.s * (L ? Math.abs(L.an.x) : 0.1); let fx, fy, fz, pitch = 0, yaw = 0, nx = 0, ny = 1, nz = 0;
            if (f.down) { const dx = f.x - W.x, dz = f.z - W.z; fx = dx * c - dz * s; fz = dx * s + dz * c; fy = f.y - W.y; yaw = turn(W.yaw, f.yaw); nx = f.nx * c - f.nz * s; nz = f.nx * s + f.nz * c; ny = f.ny; const back = clamp((-fz - 0.12) / 0.32); pitch = 0.95 * back * back; if (fz > 0.12 && W.mode === "step") pitch = -0.35 * clamp((fz - 0.12) / 0.3) * clamp(1 - W.t / 0.08); f.r = { x: fx, y: fy, z: fz, p: pitch }; }
            else {
                // through the air: from where it left to where it will come down
                const v = W.sp, S = stride(v), a = f.r || { x: side, y: 0, z: 0, p: 0 }; let e;
                if (W.leap && W.air) { const u = sm(W.airT / 0.9), dn = sm(1 - (W.left ?? 1) / 0.75), hang = i ? 0.20 : -0.12; e = { x: side * 1.25, y: mix(0.02, 0.17 + (i ? 0.13 : 0), u) * (1 - dn) + 0.03 * dn, z: mix(-0.10, hang, u) * (1 - dn) + dn * clamp(v * 0.11, 0, 0.34) - 0.16 * u * (1 - dn), p: mix(0.75, 0.55, u) * (1 - dn) }; const q = 1 - Math.exp(-dt * 9); f.r = { x: mix(a.x, e.x, q), y: mix(a.y, e.y, q), z: mix(a.z, e.z, q), p: mix(a.p, e.p, q) }; }
                else { if (W.air) { const u = W.u || 0; f.k = f === (W.side > 0 ? W.foot[0] : W.foot[1]) ? mix(0, 0.38, u) : mix(f.s0 ?? 0.62, 1, u); } const q = sm(f.k), z0 = -clamp(v * S.down * 0.6, 0.05, 0.44), z1 = clamp(v * S.down * 0.42, 0.04, 0.36), lift = (0.10 + 0.17 * clamp(v / LOW.lope)) * Math.sin(Math.PI * clamp(f.k * 0.97 + 0.03)) ** 1.2; e = { x: side, y: lift, z: mix(z0, z1, q), p: mix(0.95, -0.30, sm(f.k * 1.15)) }; const r = 1 - Math.exp(-dt * 26); f.r = { x: mix(a.x, e.x, r), y: mix(a.y, e.y, r), z: mix(a.z, e.z, r), p: mix(a.p, e.p, r) }; }
                fx = f.r.x; fy = f.r.y; fz = f.r.z; pitch = f.r.p; { const gx = W.x + fx * c + fz * s, gz = W.z - fx * s + fz * c, h = W.G.h(gx, gz) + 0.015 - W.y; if (fy < h) fy = h; }
            }
            this.legsAt[i].set(W.x + fx * c + fz * s, W.y + fy, W.z - fx * s + fz * c); if (!L) { const l = p.limbs[i ? "Leg_R" : "Leg_L"]; if (l) { const b = l.userData.basePos; _d.set(fx, fy, fz).sub(b).normalize(); l.position.copy(b); l.position.y -= low * 0.5; l.quaternion.setFromUnitVectors(DOWN, _d).multiply(l.userData.base); } continue; }
            // the sole's own turn: which way it points, the slope it stands on, heel or toe; the ankle over it, turned about the toe or the heel
            _q.setFromUnitVectors(_nv.set(0, 1, 0), _d.set(nx, ny, nz).normalize()).multiply(_q2.setFromEuler(_e.set(pitch, yaw, 0))); const pz = pitch > 0 ? 0.15 : -0.05; _t.set(0, an, -pz).applyQuaternion(_q); _u.set(0, 0, pz).applyQuaternion(_q2.setFromEuler(_e.set(0, yaw, 0))); _t.add(_u).add(_d.set(fx, fy, fz)); this.reach(L, _t, _q, rig, inv);
        }
    }
    /** Hip, knee, ankle: T = where the ankle goes, Q = how the sole is turned, both in her own frame */
    reach(L, T, Q, rig, inv) {
        _d.copy(T).sub(rig.position).applyQuaternion(inv).sub(L.h); const { a, b } = L, A = a.x * b.x, Bk = a.y * b.y + a.z * b.z, C = a.z * b.y - a.y * b.z, aa = a.lengthSq(), bb = b.lengthSq(), max = Math.sqrt(aa) + Math.sqrt(bb); let d = _d.length(); if (d > max * 0.9985) { _d.multiplyScalar(max * 0.9985 / d); d = max * 0.9985; } d = Math.max(d, 0.28);
        // |a + Rx(κ) b|² = aa + bb + 2 (A + B cos κ − C' sin κ): the knee's own turn, always forward
        const M = Math.hypot(Bk, C), ph = Math.atan2(C, Bk), cs = clamp(((d * d - aa - bb) / 2 - A) / M, -1, 1), kn = Math.max(0, Math.acos(cs) + ph); _q2.setFromAxisAngle(X, kn); _b.copy(b).applyQuaternion(_q2).add(a); _a.copy(_b).normalize(); _d.normalize(); const th = _tq.setFromUnitVectors(_a, _d);
        bone(L.T, th); bone(L.S, _q2); /* the foot: whatever is left to the turn it should have */ _fq.copy(th).multiply(_q2).invert().multiply(_iq.copy(inv).multiply(Q)); bone(L.F, _fq);
    }
}
const _tq = new THREE.Quaternion(), _fq = new THREE.Quaternion(), _iq = new THREE.Quaternion(), _rw = new THREE.Quaternion(), v0 = W => W.sp;
/** A turn in her own frame → into the bone (orbit/actor.js' way) */
function bone(o, q) { const R = o.userData.restW; if (R) o.quaternion.copy(o.userData.rest).multiply(_rw.copy(R).invert().multiply(q).multiply(R)); }
