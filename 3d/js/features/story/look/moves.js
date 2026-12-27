// HOW THEY MOVE. An Actor is a person + a body + a face with a will: stand, walk to somewhere, look at someone, carry, kneel, take a hand.
import * as THREE from "three";
import { Rig, lerp, ease } from "./rig.js";
import { Face } from "./face.js";
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), TAU = Math.PI * 2, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI, _a = v(), _b = v(), _q = new THREE.Quaternion(), E = new THREE.Euler();
/** who moves how: step (× leg), lift, sway, stoop, tempo, how far the arms swing */
export const GAIT = { plain: { step: .72, lift: .055, sway: .018, stoop: .02, arm: .16, bob: .016, toe: .10 }, man: { step: .80, lift: .06, sway: .022, stoop: .02, arm: .20, bob: .02, toe: .2 }, old: { step: .42, lift: .028, sway: .042, stoop: .30, arm: .05, bob: .012, toe: .24 }, child: { step: .86, lift: .085, sway: .02, stoop: 0, arm: .26, bob: .035, toe: .05 }, heavy: { step: .52, lift: .035, sway: .038, stoop: -.06, arm: 0, bob: .022, toe: .22 }, tired: { step: .55, lift: .03, sway: .028, stoop: .14, arm: .08, bob: .014, toe: .12 } };
export class Actor {
    constructor(p, { gait = "plain", seed = Math.random() * 99 } = {}) {
        this.p = p; this.obj = p.obj; this.rig = new Rig(p); this.face = new Face(p); this.g = { ...GAIT[gait] }; this.gN = gait; this.s = seed; this.t = seed; this.ph = 0; this.sp = 0; this.want = 0; this.k = p.meta.k; this.leg = p.meta.J.leg[1] * .01; this.target = null; this.lookAt = null; this.hx = this.hy = this.cy = 0; this.kneel = this.kn = 0; this.wt = 1; this.wtT = 1; this.wtNext = 3; this.arms = { L: { mode: "hang", w: 0 }, R: { mode: "hang", w: 0 } }; this.hand = { L: v(), R: v() }; this.handFrom = { L: v(), R: v() }; this.sh = p.meta.J.arm; this.stoop = this.g.stoop; this.shake = 0; this.lift = 0; this.breath = 1; this.lean = 0; this.sit = 0; this.st = 0; this.warm = 0;
    }
    setGait(n) { this.gT = GAIT[n]; this.gN = n; }
    feel(...a) { this.face.feel(typeof a[0] === "string" ? { [a[0]]: a[1] ?? 1 } : a[0]); return this; }
    say(t) { return this.face.say(t); }
    place(x, z, ry = 0) { this.obj.position.set(x, 0, z); this.obj.rotation.y = ry; this.rig.first = true; return this; }
    /** go there; resolves on arrival. face: the way to stand then */
    go(x, z, { speed = 1.1, face = null } = {}) { return new Promise(r => { this.target = { x, z, speed, face, r }; }); }
    turn(ry) { return new Promise(r => { this.turnTo = ry; this.turned = r; }); }
    /** sits down on something h metres high (they stand right in front of it) */
    sitOn(h) { this.sitH = h; this.sitting = 1; return this; }
    stand() { this.sitting = 0; this.arm("both", "hang"); return this; }
    /** hold: "hang" | "clasp" | "front" (something in front) | "reach" (to: a point in the world, or () => point) | "own" (at: person's space) */
    arm(s, mode, o = {}) { for (const k of s === "both" ? ["L", "R"] : [s]) { const a = this.arms[k]; if (a.mode !== mode || o.at || o.to) { this.handFrom[k].copy(this.hand[k]); a.w = 0; } Object.assign(a, { at: null, to: null, grip: null, q: null, thumb: null, elbow: null }, { mode, ...o }); } return this; }
    /** where the palm of a hand is, in the world */
    palm(s, out = v()) { const B = this.rig.B["hand" + s]; out.copy(this.rig.B["middle1" + s].userData.at).sub(B.userData.at).multiplyScalar(.72); return B.localToWorld(out); }
    update(dt) {
        const o = this.obj, S = this.rig.S, k = this.k, t = this.t += dt; if (this.gT) for (const q in this.g) this.g[q] = damp(this.g[q], this.gT[q], 3, dt); const g = this.g, n = (f, s) => Math.sin(t * f + this.s * s) * .6 + Math.sin(t * f * 1.73 + this.s * s * 2.1) * .4;
        // ---- where to
        let want = 0; if (this.target) { const T = this.target, dx = T.x - o.position.x, dz = T.z - o.position.z, d = Math.hypot(dx, dz), a = wrap(Math.atan2(dx, dz) - o.rotation.y); if (d < .06 || (d < .35 && Math.abs(a) > 1.4)) { this.target = null; this.turnTo = T.face; T.r(); } else { o.rotation.y += clamp(a, -1, 1) * Math.min(1, dt * 5); want = T.speed * clamp(1 - Math.abs(a) * .7, .1) * clamp(d / .45, .3); } } else if (this.turnTo != null) { const a = wrap(this.turnTo - o.rotation.y); if (Math.abs(a) < .02) { this.turnTo = null; const f = this.turned; this.turned = null; f && f(); } else { o.rotation.y += clamp(a, -1, 1) * Math.min(1, dt * 3.2); this.turning = 1; } } if (this.drive != null) want = this.drive;
        this.sp = damp(this.sp, want, 5, dt); if (this.sp < .02 && !want) this.sp = 0; o.position.x += Math.sin(o.rotation.y) * this.sp * dt; o.position.z += Math.cos(o.rotation.y) * this.sp * dt; this.turning = damp(this.turning || 0, 0, 3, dt);
        // ---- feet: planted while they carry, a small arc while they don't
        const kn = this.kn = damp(this.kn, this.kneel, 3.2, dt), run = clamp(this.sp / .5), mv = Math.max(run, clamp(this.turning) * .6), L = this.leg * g.step * clamp(.62 + .36 * this.sp / (1.1 * Math.sqrt(k)), .5, 1.35), ST = .62; const f = this.sp > .02 ? this.sp * ST / L : this.turning * 1.5; this.ph = (this.ph + f * dt) % 1; if (mv < .03) this.ph = damp(this.ph, Math.round(this.ph * 2) / 2, 6, dt);
        const foot = (s, ph, sg) => { ph = (ph % 1 + 1) % 1; let z, y = 0, rx = 0; if (ph < ST) { const u = ph / ST; z = L * (.5 - u); rx = u < .14 ? -.22 * (1 - u / .14) : u > .66 ? .62 * ((u - .66) / .34) ** 1.6 : 0; y = u > .66 ? .085 * k * ((u - .66) / .34) ** 1.7 : 0; } else { const u = (ph - ST) / (1 - ST), e = u * u * (3 - 2 * u); z = L * (-.5 + e); y = .085 * k * (1 - u) ** 2 + g.lift * Math.sin(Math.PI * u); rx = .62 * (1 - u) ** 2 - .22 * u ** 3 + .1; } if (this.sp < .05) z *= .1; const wx = this.sh[0] * .01 * .56; S.foot[s].set(sg * lerp(wx * 1.05 + (this.wt * sg < 0 ? .03 : 0), wx * .74, run), y * mv, lerp(this.wt * sg < 0 ? .055 : -.02, z, run)); S.footR[s].set(rx * mv, sg * (g.toe + .10 * (1 - run) + (this.wt * sg < 0 ? .12 : 0) * (1 - run)), 0); };
        foot("L", this.ph, 1); foot("R", this.ph + .5, -1); const c2 = Math.cos((this.ph + .02) * TAU * 2), s1 = Math.sin((this.ph + .03) * TAU);
        if (kn > .01) { const q = ease(kn); S.foot.L.lerp(_a.set(.11 * k, 0, .20 * k), q); S.foot.R.lerp(_a.set(-.10 * k, .03 * k, -.40 * k), q); S.footR.R.x = lerp(S.footR.R.x, 1.5, q); S.footR.L.x *= 1 - q; }
        const si = this.sit = damp(this.sit, this.sitting || 0, 3.6, dt), sq = ease(clamp(si)); if (si > .004) { const lg = this.leg, kw = this.p.meta.J.leg[0] * .01; S.foot.L.lerp(_a.set(kw * 1.35, 0, .36 * k), sq); S.foot.R.lerp(_a.set(-kw * 1.25, 0, .30 * k), sq); S.footR.L.x *= 1 - sq; S.footR.R.x *= 1 - sq; }
        // ---- weight
        this.wtNext -= dt; if (this.wtNext < 0) { this.wtNext = 4 + 5 * Math.abs(Math.sin(t * 7.7)); if (mv < .1) this.wtT = -this.wtT; } this.wt = damp(this.wt, this.wtT, 1.6, dt); const idle = 1 - run, br = Math.sin(t * 1.55 * this.breath), brk = .5 + .5 * this.breath, st = damp(this.st, g.stoop + this.lean, 3, dt); this.st = st;
        S.hip.set((s1 * g.sway * run * 1.2 + this.wt * .024 * idle) * k, (-.012 - .012 * idle - (.022 + g.bob * c2) * run - .035 * Math.max(st, 0)) * k - ease(kn) * this.leg * .46 - sq * (this.p.meta.J.leg[1] * .01 - (this.sitH || .45) - .085 * k), (-.03 * st * 1.4 + .012 * run) * k + sq * .02); S.hipR.set(.02 * run + st * .16 * (1 - sq * .6), -s1 * 0 + Math.cos(this.ph * TAU) * .10 * run * (g.step), (Math.sin(this.ph * TAU) * -.035 * run - this.wt * .045 * idle)); S.spine.set(st * .42 + .02 * run + br * .006 * brk, -S.hipR.y * .7 + this.cy * .4, -S.hipR.z * .8 + .01 * n(.4, 1)); S.chest.set(st * .50 - .02 + br * .016 * brk + this.face.energy * .02 * n(3.1, 2), -S.hipR.y * .9 + this.cy * .6 + .012 * n(.31, 3), -S.hipR.z * .45); S.clavL.set(0, .02, .015 + br * .016 * brk + this.lift * .12); S.clavR.set(0, -.02, -.015 - br * .016 * brk - this.lift * .12);
        // ---- the look: eyes, then head, then shoulders
        let tx = .05 * n(.23, 5), ty = -.02 + .03 * n(.19, 4); const H = this.rig.B.head; if (this.lookAt) { const q = typeof this.lookAt === "function" ? this.lookAt() : this.lookAt.isVector3 ? this.lookAt : this.lookAt.eyes(); H.getWorldPosition(_a); _a.y += .07 * k; _b.copy(q).sub(_a); const d = Math.hypot(_b.x, _b.z); tx = wrap(Math.atan2(_b.x, _b.z) - o.rotation.y); ty = Math.atan2(_b.y, d); tx = clamp(tx, -2, 2); }
        const shy = this.avert || 0, hxT = clamp(tx, -1.25, 1.25) * (1 - .3 * shy), over = Math.abs(hxT) > .12 ? 1 : .55; this.hx = damp(this.hx, hxT * .86 * over, 5.2, dt); this.hy = damp(this.hy, clamp(ty, -.7, .5) * .8 - shy * .18, 5.2, dt); this.cy = damp(this.cy, clamp(tx * .30, -.35, .35), 2.4, dt); const ha = this.hx - this.cy * .9, en = this.face.energy;
        S.neck.set(-st * .30 - this.hy * .35, ha * .42, .02 * n(.27, 7)); S.head.set(-st * .52 - this.hy * .62 - br * .008 + en * .035 * n(2.7, 6) + .012 * n(.6, 8), ha * .56 + en * .03 * n(1.9, 9), -ha * .07 + .035 * n(.21, 11) + (this.tilt || 0)); this.face.look(tx - this.hx, ty - this.hy);
        // ---- arms
        const sx = this.sh[0] * .01, sy = this.sh[1] * .01, al = (this.rig.arm.L.l0 + this.rig.arm.L.l1); for (const [s, sg] of [["L", 1], ["R", -1]]) {
            const a = this.arms[s], T = _a, sw = Math.sin(this.ph * TAU + (sg > 0 ? Math.PI : 0) + 1.57); a.w = Math.min(1, a.w + dt / (a.slow || .55)); let grip = .22, th = .15, el = [.30 * sg, -.2, -1]; const down = -ease(kn) * this.leg * .46 - st * .10 - (a.mode === "hang" || a.mode === "clasp" ? sq * .36 * k : 0); S.handQ[s] = null;
            if (a.mode === "hang") { T.set(sg * (sx + .018 * k), sy - al * .975 + down, .05 * k + st * .26 + sw * g.arm * run * k); T.y += Math.abs(sw) * .025 * run; T.x += .008 * n(.5, 3 + sg); if (en > .05) { T.y += en * (.10 + .05 * n(1.4, 12 + sg)) * k; T.z += en * (.10 + .06 * n(1.7, 14 + sg)) * k; T.x -= sg * en * .05 * k; } }
            else if (a.mode === "clasp") { T.set(sg * .036 * k + .004, (sg > 0 ? 1.0 : .982) * k * .985 + down + br * .004, (.235 + (sg < 0 ? .012 : 0)) * k * (this.p.meta.belly || 1) + st * .30); grip = .55; th = .5; el = [1 * sg, -.35, -.5]; }
            else if (a.mode === "own") { T.copy(a.at); T.y += br * .003 - ease(kn) * this.leg * .46; }
            else if (a.mode === "reach") { T.copy(typeof a.to === "function" ? a.to() : a.to); o.worldToLocal(T); }
            if (a.grip != null) grip = a.grip; if (a.thumb != null) th = a.thumb; if (a.elbow) el = a.elbow; if (a.q) S.handQ[s] = a.q; const u = ease(a.w); if (a.w < 1) T.lerpVectors(this.handFrom[s], T, u); if (this.shake) { T.x += Math.sin(t * 41 + sg) * .0022 * this.shake; T.y += Math.sin(t * 37 + sg * 2) * .003 * this.shake; } this.hand[s].copy(T); S.hand[s].copy(T); S.elbow[s].set(...el); S.grip[s] = damp(S.grip[s], grip + .03 * n(.7, 15 + sg), 8, dt); S.thumb[s] = damp(S.thumb[s], th, 8, dt);
        }
        this.face.update(dt); this.rig.apply(dt); if (this.onUpdate) this.onUpdate(dt);
    }
    /** the point other people look at */
    eyes(out = this._e || (this._e = v())) { this.rig.B.head.getWorldPosition(out); out.y += .075 * this.k; return out.addScaledVector(_b.set(Math.sin(this.obj.rotation.y), 0, Math.cos(this.obj.rotation.y)), .08); }
}
