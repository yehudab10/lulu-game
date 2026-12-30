// features/fivemin/hair.js — HAIR THAT HANGS: locks of two bones each on springs. They fall when a head bends, swing when somebody stops, blow when there's wind, lie on shoulders, a back or a table top
// (a pose's `table`: its height) instead of in them. Lulu's sheitel (lulu.js), Ima's, Dina's ponytail.
import * as THREE from "three";
import { Folk } from "./acting.js";
const V = THREE.Vector3, Q = THREE.Quaternion, UP = new V(0, 1, 0), _q0 = new Q(), _q2 = new Q(), _q3 = new Q(), _q4 = new Q(), _q5 = new Q(), [_a, _b, _c, _d, _e, _f, _j, _o, _w, _r1, _r2, _m1, _m2] = Array.from({ length: 13 }, () => new V());

const BACK1 = [0.190, 0.265, -0.085], BACK2 = [0.165, 0.110, -0.150], ease = k => k * k * (3 - 2 * k);          // (behind her shoulder, from the middle of her chest: tuck())
export class Haired extends Folk {
    /** style: { hair: its colour }; how: { k: stiffness, d: how soon it's quiet again, fall: how much it hangs straight down, soft: how much wind and stopping do } */
    constructor(g, def, how) { super(g, def); this.wind = 0; if (how) this.locks = Object.entries(this.info.locks).map(([n, [a, b, c]], i) => this.lock(n, a, b, c, Object.assign({ i }, how))); }
    lock(n, a, b, c, o) { const J = [a, b, c].map(q => new V(...q)), H = this.at0.head, C = this.at0.chest; return Object.assign(o, { name: n, tk: 0, b1: this.B[n + "1"], b2: this.B[n + "2"], a: J[0].clone().sub(H), d1: J[1].clone().sub(J[0]), d2: J[2].clone().sub(J[1]), L1: J[1].distanceTo(J[0]), L2: J[2].distanceTo(J[1]), p1: J[1].clone(), p2: J[2].clone(), v1: new V(), v2: new V(), out: new V(J[0].x, 0, J[0].z - this.info.headc[2]).normalize(), c1: J[1].clone().sub(C), c2: J[2].clone().sub(C), new: true }); }
    /** The front lock on that side ("L", "R") goes behind her shoulder and stays there (false: it falls forward again): when she bends over something, or somebody looks past her. */
    tuck(side = "L", on = true) { for (const l of this.locks || []) if (l.name === `h${side}F`) l.tuck = on; return this; }
    after(dt, o) { this.blow(dt, o.wind === undefined ? this.wind : o.wind, this.world()); }
    /** `.charge` 0 … 1: her hair stands on end, away from her head and up. */
    /** Her hair. wind: metres a second from in front of her, or [x, y, z] the way it blows, in her own metres. */
    blow(dt, wind, W) {
        const O = this.obj, H = W.head, C = W.chest, q = _q0, L = this.locks; if (!L) return; O.updateWorldMatrix(true, false); const at = _a.setFromMatrixPosition(O.matrixWorld), S = this.hs || (this.hs = { p: at.clone(), v: new V(), a: new V() }), yaw = _f.set(0, 0, 1).applyQuaternion(H.q), wy = _q2.setFromAxisAngle(UP, Math.atan2(yaw.x, yaw.z)); O.getWorldQuaternion(q).invert();
        if (dt > 0) { const v = _b.copy(at).sub(S.p).divideScalar(dt); if (v.lengthSq() > 144 || this.still_) v.set(0, 0, 0); v.applyQuaternion(q); S.a.lerp(_c.copy(v).sub(S.v).divideScalar(dt).clampLength(0, 30), 1 - Math.exp(-dt * 20)); S.v.copy(v); } S.p.copy(at); const t = this.t, air = _w; if (Array.isArray(wind)) air.set(...wind); else air.set(0, wind * 0.10, -(wind || 0)); const blow = air.length(); air.addScaledVector(S.v, -1).clampLength(0, 14); const low = this.cur && this.cur.table, steps = Math.min(6, Math.max(1, Math.ceil(dt * 90))), h = dt / steps;
        const up = this.charge || 0;
        for (const l of L) {
            const base = _j.copy(l.a).applyQuaternion(H.q).add(H.p), r1 = _r1.copy(l.d1).applyQuaternion(H.q), r2 = _r2.copy(l.d2).applyQuaternion(H.q); if (l.fall) { r1.lerp(_d.copy(l.d1).applyQuaternion(wy), l.fall * 0.7).setLength(l.L1); r2.lerp(_d.copy(l.d2).applyQuaternion(wy), l.fall).setLength(l.L2); }
<<<<<<< HEAD
            l.tk += ((l.tuck ? 1 : 0) - l.tk) * (dt ? 1 - Math.exp(-dt * 7) : 1); const T1 = r1.add(base), T2 = r2.add(T1), out = _o.copy(l.out).applyQuaternion(C.q), m1 = _m1.copy(l.c1).applyQuaternion(C.q).add(C.p), m2 = _m2.copy(l.c2).applyQuaternion(C.q).add(C.p); if (l.new || dt === 0) { l.p1.copy(T1); l.p2.copy(T2); l.v1.set(0, 0, 0); l.v2.set(0, 0, 0); l.new = false; }
            if (l.tk > 0.01) for (const [T, b] of [[T1, BACK1], [T2, BACK2]]) T.lerp(_d.set(Math.sign(l.a.x) * b[0], b[1], b[2]).applyQuaternion(C.q).add(C.p), ease(l.tk)); if (dt === 0) { l.p1.copy(T1); l.p2.copy(T2); }
            for (let i = 0; i < steps && dt > 0; i++) {
                const gust = blow ? 0.55 + 0.45 * Math.sin(t * 7.1 + l.i * 1.9) + 0.35 * Math.sin(t * 17.3 + l.i * 4.1) + 0.3 * Math.sin(t * 29 + l.i * 2.3) : 1, side = blow ? Math.sin(t * 11 + l.i * 2.7) * 0.35 * blow : 0;
                for (const [p, v, T, e] of [[l.p1, l.v1, T1, 0.55], [l.p2, l.v2, T2, 1]]) { const k = l.k * (e < 1 ? 1.5 : 1); v.x += ((T.x - p.x) * k - v.x * l.d + (air.x * gust + side) * 2.6 * e * l.soft - S.a.x * 0.75 * e * l.soft) * h; v.y += ((T.y - p.y) * k - v.y * l.d + (air.y * gust + 0.10 * blow * gust) * 2.6 * e * l.soft - S.a.y * 0.5 * e) * h; v.z += ((T.z - p.z) * k - v.z * l.d + air.z * gust * 2.6 * e * l.soft - S.a.z * 0.75 * e * l.soft) * h; p.addScaledVector(v, h); if (low !== undefined && p.y < low) { p.y = low; if (v.y < 0) v.y = 0; v.x *= 0.9; v.z *= 0.9; } }
                if (!l.up && low === undefined && l.tk < 0.3) for (const [p, v, m] of [[l.p1, l.v1, m1], [l.p2, l.v2, m2]]) { const e = _d.copy(p).sub(m).dot(out); if (e < -0.004) { p.addScaledVector(out, -0.004 - e); const s = v.dot(out); if (s < 0) v.addScaledVector(out, -s); } }          // (it lies on her shoulders and her back, not in them)
=======
            if (up) { _d.copy(l.out).applyQuaternion(H.q).multiplyScalar(0.8 + 0.3 * Math.sin(l.i * 2.4)); _d.y += 0.62 + 0.25 * Math.sin(l.i * 1.7 + 1) + 0.05 * Math.sin(t * 23 + l.i * 3); _d.normalize(); r1.normalize().lerp(_d, up * 0.75).setLength(l.L1); r2.normalize().lerp(_d, up).setLength(l.L2); }
            const T1 = r1.add(base), T2 = r2.add(T1), out = _o.copy(l.out).applyQuaternion(C.q), m1 = _m1.copy(l.c1).applyQuaternion(C.q).add(C.p), m2 = _m2.copy(l.c2).applyQuaternion(C.q).add(C.p); if (l.new || dt === 0) { l.p1.copy(T1); l.p2.copy(T2); l.v1.set(0, 0, 0); l.v2.set(0, 0, 0); l.new = false; }
            for (let i = 0; i < steps && dt > 0; i++) {
                const gust = blow ? 0.55 + 0.45 * Math.sin(t * 7.1 + l.i * 1.9) + 0.35 * Math.sin(t * 17.3 + l.i * 4.1) + 0.3 * Math.sin(t * 29 + l.i * 2.3) : 1, side = blow ? Math.sin(t * 11 + l.i * 2.7) * 0.35 * blow : 0;
                for (const [p, v, T, e] of [[l.p1, l.v1, T1, 0.55], [l.p2, l.v2, T2, 1]]) { const k = l.k * (e < 1 ? 1.5 : 1); v.x += ((T.x - p.x) * k - v.x * l.d + (air.x * gust + side) * 2.6 * e * l.soft - S.a.x * 0.75 * e * l.soft) * h; v.y += ((T.y - p.y) * k - v.y * l.d + (air.y * gust + 0.10 * blow * gust) * 2.6 * e * l.soft - S.a.y * 0.5 * e) * h; v.z += ((T.z - p.z) * k - v.z * l.d + air.z * gust * 2.6 * e * l.soft - S.a.z * 0.75 * e * l.soft) * h; p.addScaledVector(v, h); if (low !== undefined && p.y < low) { p.y = low; if (v.y < 0) v.y = 0; v.x *= 0.9; v.z *= 0.9; } }
                if (!l.up && !(up > 0.3) && low === undefined) for (const [p, v, m] of [[l.p1, l.v1, m1], [l.p2, l.v2, m2]]) { const e = _d.copy(p).sub(m).dot(out); if (e < -0.004) { p.addScaledVector(out, -0.004 - e); const s = v.dot(out); if (s < 0) v.addScaledVector(out, -s); } }          // (it lies on her shoulders and her back, not in them)
>>>>>>> origin/main
                if (low !== undefined) { const c = _d.set(0, this.info.headc[1] - this.at0.head.y, 0).applyQuaternion(H.q).add(H.p), R = l.L1 * 1.35; for (const [p, v] of [[l.p1, l.v1], [l.p2, l.v2]]) { const e = _e.copy(p).sub(c), d = e.length(); if (d < R) { e.divideScalar(d || 1); p.addScaledVector(e, R - d); const s = v.dot(e); if (s < 0) v.addScaledVector(e, -s); } } }          // (lying down: round her head, not through it)
                l.p1.sub(base).setLength(l.L1).add(base); l.p2.sub(l.p1).setLength(l.L2).add(l.p1);
            }
            // two turns out of two points
            const g1 = _d.copy(l.d1).applyQuaternion(H.q).normalize(), g2 = _e.copy(l.d2).applyQuaternion(H.q).normalize(), Q1 = _q3.setFromUnitVectors(g1, _f.copy(l.p1).sub(base).normalize()).multiply(H.q), Q2 = _q4.setFromUnitVectors(g2, _f.copy(l.p2).sub(l.p1).normalize()).multiply(H.q); l.b1.quaternion.copy(_q5.copy(H.q).invert()).multiply(Q1); l.b2.quaternion.copy(_q5.copy(Q1).invert()).multiply(Q2);
        }
    }
}
