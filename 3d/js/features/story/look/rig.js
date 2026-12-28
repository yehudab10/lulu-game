// THE BODY: numbers in, bones out. Arms and legs are told WHERE the hand or foot should be and find their own bend. All in the person's own space (x her left, y up, z ahead; metres).
import * as THREE from "three";
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), E = new THREE.Euler(), m4 = new THREE.Matrix4(), _x = v(), _y = v(), _z = v(), clamp = (x, a, b) => Math.min(b, Math.max(a, x)); export const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const basis = (d, n, q) => { _x.copy(d).normalize(); _z.copy(n).addScaledVector(_x, -n.dot(_x)).normalize(); _y.crossVectors(_z, _x); return q.setFromRotationMatrix(m4.makeBasis(_x, _y, _z)); };
class Limb {
    constructor(a, b, c, hinge) { Object.assign(this, { a, b, c }); this.d0 = b.userData.rest.clone(); this.d1 = c.userData.rest.clone(); this.l0 = this.d0.length(); this.l1 = this.d1.length(); this.n = v().crossVectors(this.d0, this.d1); if (this.n.length() < 1e-5) this.n.copy(hinge); this.n.normalize(); if (this.n.dot(hinge) < 0) { this.flip = true; } this.i0 = basis(this.d0, this.n, Q()).invert(); this.i1 = basis(this.d1, this.n, Q()).invert(); this.q = Q(); this.q1 = Q(); this.t = v(); this.pole = v(); this.u = v(); this.w = v(); this.e = v(); this.nn = v(); }
    /** the end of the limb to `to`, the elbow / knee toward `pole` (both in the space of the parent of bone a) */
    solve(to, pole) {
        const t = this.t.copy(to).sub(this.a.position); let L = clamp(t.length(), Math.abs(this.l0 - this.l1) + .01, (this.l0 + this.l1) * .9985); t.normalize(); const c = clamp((this.l0 * this.l0 + L * L - this.l1 * this.l1) / (2 * this.l0 * L), -1, 1), s = Math.sqrt(1 - c * c); this.pole.copy(pole).addScaledVector(t, -pole.dot(t)).normalize();
        this.u.copy(t).multiplyScalar(c).addScaledVector(this.pole, s); this.w.copy(t).multiplyScalar(L).addScaledVector(this.u, -this.l0).normalize(); this.nn.crossVectors(this.u, this.w); if (this.nn.length() < 1e-4) this.nn.crossVectors(this.pole, t).negate(); this.nn.normalize();
        basis(this.u, this.nn, this.q).multiply(this.i0); basis(this.w, this.nn, this.q1).multiply(this.i1); this.a.quaternion.copy(this.q); this.b.quaternion.copy(this.q).invert().multiply(this.q1);
    }
}
const FN = ["index", "middle", "ring", "little"];
export class Rig {
    constructor(p) {
        const B = this.B = p.bones, k = this.k = p.meta.k; this.p = p; this.arm = { L: new Limb(B.armL, B.foreL, B.handL, v(1, 0, 0)), R: new Limb(B.armR, B.foreR, B.handR, v(1, 0, 0)) }; this.leg = { L: new Limb(B.legL, B.shinL, B.footL, v(1, 0, 0)), R: new Limb(B.legR, B.shinR, B.footR, v(1, 0, 0)) };
        this.hipY = B.hips.userData.at.y; this.sk = Array.from({ length: 8 }, () => ({ a: v(), va: v(), b: v(), vb: v() })); this.veil = Array.from({ length: 3 }, () => ({ x: 0, z: 0, vx: 0, vz: 0 })); this.lastV = v(); this.o = new THREE.Vector3(); this.first = true;
        this.S = { hip: v(), hipR: v(), spine: v(), chest: v(), neck: v(), head: v(), clavL: v(), clavR: v(), hand: { L: v(.20 * k, .78 * k, .06), R: v(-.20 * k, .78 * k, .06) }, elbow: { L: v(.5, -.1, -1), R: v(-.5, -.1, -1) }, handQ: { L: null, R: null }, foot: { L: v(.095 * k, 0, 0), R: v(-.095 * k, 0, 0) }, footR: { L: v(), R: v() }, knee: { L: v(.12, 0, 1), R: v(-.12, 0, 1) }, grip: { L: .25, R: .25 }, thumb: { L: .2, R: .2 }, spread: { L: 0, R: 0 }, armIn: "chest" };
    }
    set(b, r) { this.B[b].quaternion.setFromEuler(E.set(r.x, r.y, r.z, "YXZ")); }
    apply(dt) {
        const B = this.B, S = this.S, k = this.k; B.hips.position.copy(B.hips.userData.rest).add(S.hip); for (const [b, r] of [["hips", S.hipR], ["spine", S.spine], ["chest", S.chest], ["neck", S.neck], ["head", S.head], ["clavL", S.clavL], ["clavR", S.clavR]]) this.set(b, r);
        B.root.updateMatrixWorld(true); const inv = this.inv || (this.inv = new THREE.Matrix4()); inv.copy(this.p.obj.matrixWorld);
        const T = this.T || (this.T = v()), P = this.P || (this.P = v()), loc = (o, bone, dir) => { if (dir) { P.copy(o).transformDirection(inv); m4b.copy(bone.matrixWorld).invert(); return P.transformDirection(m4b); } T.copy(o).applyMatrix4(inv); return bone.worldToLocal(T); };
        for (const s of ["L", "R"]) {
            const c = B["clav" + s]; loc(S.hand[s], c); loc(S.elbow[s], c, true); this.arm[s].solve(T, P); const h = B["hand" + s]; if (S.handQ[s]) { c.updateMatrixWorld(true); const q = B["fore" + s].getWorldQuaternion(qa).invert(); this.p.obj.getWorldQuaternion(qb); h.quaternion.copy(q.multiply(qb).multiply(S.handQ[s])); } else h.quaternion.set(0, 0, 0, 1);
            const sg = s === "L" ? 1 : -1, g = S.grip[s], sp = S.spread[s]; FN.forEach((f, i) => { const w = 1 + (i - 1.5) * .10, each = S.each && S.each[s], g = each ? each[i] : S.grip[s]; B[f + "1" + s].quaternion.setFromEuler(E.set(-(i - 1.4) * .10 * sp, 0, -sg * (g * 1.45 * w - .12), "ZYX")); B[f + "2" + s].quaternion.setFromEuler(E.set(0, 0, -sg * (g * 2.0 * w - .12), "ZYX")); }); const th = S.thumb[s]; B["thumb1" + s].quaternion.setFromEuler(E.set(th * .30, -sg * th * .95, -sg * th * .10, "YXZ")); B["thumb2" + s].quaternion.setFromEuler(E.set(th * .35, -sg * th * .75, -sg * th * .15, "YXZ"));
            if (B["sla" + s]) this.sleeve(s, sg, dt);
            const f = S.foot[s], an = B["foot" + s].userData.at; T.set(f.x, f.y + an.y, f.z + an.z).applyMatrix4(inv); B.hips.worldToLocal(T); P.copy(S.knee[s]).transformDirection(inv).transformDirection(m4b.copy(B.hips.matrixWorld).invert()); this.leg[s].solve(T, P); this.leg[s].b.updateMatrixWorld(true); const q = B["shin" + s].getWorldQuaternion(qa).invert(); this.p.obj.getWorldQuaternion(qb); B["foot" + s].quaternion.copy(q.multiply(qb)).multiply(qc.setFromEuler(E.set(S.footR[s].x, S.footR[s].y, S.footR[s].z, "YXZ")));
        }
        this.cloth(dt); this.p.tops && this.p.tops();
    }
    /** a wide sleeve: it goes where the arm points, but its loose side hangs toward the ground, whichever way the arm is turned; up a raised arm it slides back a little */
    sleeve(s, sg, dt) {
        const B = this.B, O = _m1.copy(this.p.obj.matrixWorld).invert(), A = this.sl || (this.sl = {}), T = A[s] || (A[s] = { at: [v(), v(), v()], p: [null, null], r: [Q(), Q()] }); B["clav" + s].updateMatrixWorld(true);
        ["arm", "fore", "hand"].forEach((n, i) => T.at[i].setFromMatrixPosition(B[n + s].matrixWorld).applyMatrix4(O));
        for (let i = 0; i < 2; i++) {
            const b = B[(i ? "slf" : "sla") + s], d = _v1.copy(T.at[i + 1]).sub(T.at[i]).normalize(), up = Math.max(0, d.y); if (Math.abs(this.p.obj.rotation.x) > 1.2) _v2.set(-sg * .2, -.35, Math.sign(this.p.obj.rotation.x)); else _v2.set(-sg * (.45 + .3 * up), -1, -.25 * up); _v2.addScaledVector(d, -_v2.dot(d)).normalize(); if (!T.p[i]) { T.p[i] = _v2.clone(); const r0 = v().copy(B[(i ? "hand" : "fore") + s].userData.at).sub(B[(i ? "fore" : "arm") + s].userData.at).normalize(), n0 = v(-sg * .45, -1, 0); n0.addScaledVector(r0, -n0.dot(r0)).normalize(); T.r[i].setFromRotationMatrix(m4.makeBasis(r0, n0, _x.crossVectors(r0, n0))).invert(); b.matrixAutoUpdate = false; }
            const q = T.p[i]; if (this.first) q.copy(_v2); else q.lerp(_v2, 1 - Math.exp(-dt * 9)); q.addScaledVector(d, -q.dot(d)).normalize(); const long = i ? 1 - .42 * up : 1 - .10 * up; qa.setFromRotationMatrix(m4.makeBasis(d, q, _x.crossVectors(d, q))); _m2.makeRotationFromQuaternion(qa); { const c = this.S.tight ? this.S.tight[s] || 0 : 0; /* (an arm in a narrow hole: the wide sleeve is pressed on it) */ _m3.makeScale(long, 1 - .32 * c, 1 - .20 * c); } _m4.makeRotationFromQuaternion(T.r[i]); b.matrix.copy(_m2).multiply(_m3).multiply(_m4).setPosition(T.at[i]); b.matrixWorldNeedsUpdate = true;
        }
    }
    /** the skirt goes where the legs push it, and comes after; the veil lags behind the head */
    cloth(dt) {
        const B = this.B, k = this.k, pr = {}, w = this.p.obj.position, dtv = Math.max(dt, .001), vel = this.vel || (this.vel = v()), ry = this.p.obj.rotation.y; if (this.first) { this.lastP = w.clone(); this.lastR = ry; } const mv = _v1.copy(w).sub(this.lastP).divideScalar(dtv); this.lastP.copy(w); const tr = clamp((ry - this.lastR) / dtv, -4, 4); this.lastR = ry; mv.applyAxisAngle(_v2.set(0, 1, 0), -ry); vel.lerp(mv.clampLength(0, 3), 1 - Math.exp(-dt * 6));
        for (const s of ["L", "R"]) for (const [n, b] of [["k", "shin"], ["f", "foot"]]) { const o = B[b + s], r = o.userData.at, q = pr[n + s] = pr[n + s] || v(); o.getWorldPosition(q); this.p.obj.worldToLocal(q); q.x -= r.x; q.z -= r.z; q.y = r.x; }
        const S_ = this.S, stiff = 95 + 230 * (S_.run || 0), quiet = 13 + 17 * (S_.run || 0), calm = (1 - .72 * (this.p.meta.calm || 0)) * (1 - .55 * (S_.run || 0)); /* (heavy, thick linen: it doesn't fly) */ const room = (this.p.meta.hemOut || 0) * k;          // a narrow dress hangs close behind the calves: it gives way a little more
        for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4, sx = Math.sin(a), cz = Math.cos(a), st = this.sk[i]; for (const [n, key, lag] of [["k", "a", 1], ["f", "b", 1.35]]) {
                let dx = 0, dz = 0, W = 0; for (const s of ["L", "R"]) { const q = pr[n + s], side = s === "L" ? 1 : -1, near = Math.max(.02, .5 + .62 * side * sx), out = q.x * sx + q.z * cz, g = near * near * (out > 0 ? 1.25 : .42); dx += q.x * g; dz += q.z * g; W += near * near; } dx /= W; dz /= W; if (S_.run > .01) { /* whoever runs: the cloth goes as far as the leg goes, in front and behind */ let far = 0; for (const s of ["L", "R"]) { const q = pr[n + s], side = s === "L" ? 1 : -1; far = Math.max(far, (q.x * sx + q.z * cz) * clamp(.72 + .55 * side * sx, 0, 1)); } const o = far * (n === "f" ? .94 : .98) - (dx * sx + dz * cz); if (o > 0) { dx += sx * o * S_.run; dz += cz * o * S_.run; } } if (calm < 1) dz = Math.max(dz, (key === "a" ? -.075 : -.17) * k); dx -= (vel.x * .055 * lag + tr * cz * .03 * lag) * calm; dz -= (vel.z * .055 * lag - tr * sx * .03 * lag) * calm; if (room) { const o = key === "a" ? room * .45 : room; dx += sx * o * 1.3; dz += cz * o * (cz < .3 ? 1.75 : .4); }
                const p = st[key], V = st["v" + key]; if (this.first) p.set(dx, 0, dz); else for (let h = 0; h < 2; h++) { const e = dt / 2; V.x += ((dx - p.x) * stiff - V.x * quiet) * e; V.z += ((dz - p.z) * stiff - V.z * quiet) * e; p.x += V.x * e; p.z += V.z * e; }
            }
            const len = .36 * k; B[`sk${i}a`].quaternion.setFromEuler(E.set(-Math.atan2(st.a.z, len) * .8, 0, Math.atan2(st.a.x, len) * .8, "XYZ")); B[`sk${i}b`].quaternion.setFromEuler(E.set(-Math.atan2(st.b.z - st.a.z * 1.5, len), 0, Math.atan2(st.b.x - st.a.x * 1.5, len), "XYZ"));
        }
        this.lap(this.S.lap || 0);
        const hx = this.S.head.x + this.S.neck.x + this.S.chest.x * .5, hy = this.S.head.y + this.S.neck.y; for (let i = 0; i < 3; i++) { const q = this.veil[i], tx = clamp(clamp(-hx * .2, -.05, .10) + vel.z * .11, -.5, .5), tz = clamp(-vel.x * .1 + (this.lastHy != null ? (hy - this.lastHy) / dtv * .05 : 0), -.4, .4); for (let h = 0; h < 2; h++) { const e = dt / 2; q.vx += ((tx - q.x) * 40 - q.vx * 6) * e; q.vz += ((tz - q.z) * 40 - q.vz * 6) * e; q.x += q.vx * e; q.z += q.vz * e; } B[`v${i}a`].quaternion.setFromEuler(E.set(q.x * .6, 0, q.z * .6, "XYZ")); B[`v${i}b`].quaternion.setFromEuler(E.set(q.x * .8, 0, q.z * .8, "XYZ")); } this.lastHy = hy; this.first = false;
    }
    /** whoever sits or kneels has a lap: the skirt bends with the thighs and again over the knees, and lies flatter than it hangs */
    lap(w) {
        const B = this.B; if (w < .004) { if (this.lapped) { this.lapped = false; for (let i = 0; i < 8; i++) for (const n of "ab") B[`sk${i}${n}`].matrixAutoUpdate = true; } return; } this.lapped = true; const O = _m1.copy(this.p.obj.matrixWorld).invert(), hip = _m2.copy(B.hips.matrixWorld).invert().multiply(this.p.obj.matrixWorld), at = {}, e = Math.min(1, w * 1.6);
        for (const s of ["L", "R"]) at[s] = ["leg", "shin", "foot"].map(n => [B[n + s].userData.at, new THREE.Vector3().setFromMatrixPosition(B[n + s].matrixWorld).applyMatrix4(O)]);
        for (let i = 0; i < 8; i++) {
            const a = B[`sk${i}a`], b = B[`sk${i}b`], l = clamp(.5 + .85 * Math.sin(i * Math.PI / 4), 0, 1), P = at.L.map((q, j) => [_v1.copy(q[0]).lerp(at.R[j][0], 1 - l).clone(), _v2.copy(q[1]).lerp(at.R[j][1], 1 - l).clone()]);
            if (this.S.run > .01) { /* whoever runs: behind, the cloth doesn't go up with the heel as far as the calf does, least of all in the middle: its lower corner is round, and the foot comes out under it */ const K_ = P[1][1], F_ = P[2][1], b_ = Math.max(0, -Math.cos(i * Math.PI / 4)), q = this.S.run * b_ * (.38 + .24 * b_) * clamp((K_.z - F_.z) / (.18 * this.k), 0, 1); const L_ = K_.distanceTo(F_); F_.z += (K_.z - F_.z) * q; F_.y += (K_.y - L_ - F_.y) * q * .8; } const map = (from, to, sq, out) => { const [r, h] = from, [r2, k] = to, th = Math.atan2(k.z - h.z, h.y - k.y) - Math.atan2(r2.z - r.z, r.y - r2.y), c = Math.cos(th), s = Math.sin(th), sh = -((k.x - r2.x) - (h.x - r.x)) / (r.y - r2.y); return out.set(1, sh, 0, h.x - r.x - sh * r.y, 0, c, s * sq, h.y - c * r.y - s * sq * r.z, 0, -s, c * sq, h.z + s * r.y - c * sq * r.z, 0, 0, 0, 1).premultiply(hip); };
            const bk = clamp(-Math.cos(i * Math.PI / 4), 0, 1), A = map(P[0], P[1], this.S.thick || .56, _m3).multiply(_m5.makeTranslation(a.userData.at)), C = map(P[1], P[2], this.S.thick || .60 + .25 * bk, _m4).multiply(_m5.makeTranslation(b.userData.at)); a.updateMatrix(); b.updateMatrix(); _m5.multiplyMatrices(a.matrix, b.matrix); for (let q = 0; q < 16; q++) { a.matrix.elements[q] += (A.elements[q] - a.matrix.elements[q]) * e; _m5.elements[q] += (C.elements[q] - _m5.elements[q]) * e; }
            b.matrix.copy(a.matrix).invert().multiply(_m5); a.matrixAutoUpdate = b.matrixAutoUpdate = false; a.matrixWorldNeedsUpdate = b.matrixWorldNeedsUpdate = true;
        }
    }
}
const _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _m3 = new THREE.Matrix4(), _m4 = new THREE.Matrix4(), _m5 = new THREE.Matrix4();
const m4b = new THREE.Matrix4(), qa = Q(), qb = Q(), qc = Q(), _v1 = v(), _v2 = v();
