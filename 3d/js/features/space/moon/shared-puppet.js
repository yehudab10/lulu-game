// features/space/moon/shared-puppet.js: 🧍 somebody else's body on the moon. What comes over the wire is a place five times a second (shared-net.js › Walker makes one smooth way of it); here the ground's own way of walking goes along it:
// the same steps, the same boots that stay where they come down, the same long jump as hers (ground-walk.js), so two people beside each other move alike. And what somebody does who sits, eats, plants a flag, waves.
import { POSES } from "../orbit/actor.js";
import { LOW } from "./moon-data.js";
import { Stepper, Walker as Legs } from "./ground-walk.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), T0 = [0, 0];
const P = (o, rest = {}) => Object.assign({ Spine: [0.02, 0, 0], Head: [0, 0, 0], UpperArmL: [0.02, 0.24], UpperArmR: [0.02, -0.24], ForeArmL: [-0.35, 0], ForeArmR: [-0.35, 0], ThighL: [0, 0.03], ThighR: [0, -0.03], ShinL: [0.05, 0], ShinR: [0.05, 0], FootL: T0, FootR: T0 }, rest, o);
const DOWN = { ThighL: [-1.42, 0.26], ThighR: [-1.36, -0.24], ShinL: [0.42, 0], ShinR: [0.60, 0], FootL: [0.1, 0], FootR: [0.1, 0], Spine: [-0.06, 0, 0] };
Object.assign(POSES, {
    mSit: P({ UpperArmL: [-0.62, 0.20], UpperArmR: [-0.62, -0.20], ForeArmL: [-0.55, 0], ForeArmR: [-0.55, 0] }, DOWN), mEat: P({ UpperArmL: [-0.55, 0.22], ForeArmL: [-0.6, 0], UpperArmR: [-1.05, -0.05], ForeArmR: [-1.75, 0], Head: [0.10, 0, 0] }, DOWN),
    mPlant: P({ Spine: [0.34, 0, 0], Head: [0.12, 0, 0], UpperArmL: [-1.02, 0.02], UpperArmR: [-1.22, -0.02], ForeArmL: [-0.55, 0], ForeArmR: [-0.42, 0], ThighL: [-1.18, 0.10], ThighR: [0.12, -0.08], ShinL: [1.22, 0], ShinR: [1.42, 0], FootR: [0.5, 0] }),
    mShake: P({ Spine: [0.10, 0, 0], UpperArmL: [-1.42, 0.16], UpperArmR: [-1.42, -0.16], ForeArmL: [-0.22, 0], ForeArmR: [-0.22, 0] }), mPhone: P({ Head: [0.05, -0.10, 0], UpperArmR: [-0.95, -0.52], ForeArmR: [-2.02, 0] }), mLook: P({ Spine: [-0.10, 0, 0], Head: [-0.32, 0, 0], UpperArmR: [-1.95, -0.42], ForeArmR: [-1.35, 0] }),
    mCatch: P({ Spine: [0.52, 0, 0], Head: [-0.22, 0, 0], UpperArmL: [-1.35, 0.30], UpperArmR: [-1.35, -0.30], ForeArmL: [-0.30, 0], ForeArmR: [-0.30, 0], ThighL: [-0.86, 0.14], ThighR: [-0.52, -0.14], ShinL: [1.05, 0], ShinR: [0.95, 0] }), mReach: P({ Spine: [0.12, 0, 0], Head: [-0.12, 0, 0], UpperArmR: [-1.75, -0.08], ForeArmR: [-0.18, 0] }),
    mChair: P({ UpperArmL: [-0.42, 0.10], UpperArmR: [-0.42, -0.10], ForeArmL: [-0.75, 0], ForeArmR: [-0.75, 0], ThighL: [-1.42, 0.08], ThighR: [-1.40, -0.08], ShinL: [1.30, 0], ShinR: [1.24, 0] }), mTea: P({ Spine: [0.16, 0, 0], UpperArmR: [-1.0, -0.08], ForeArmR: [-1.35, 0], UpperArmL: [-0.6, 0.12], ForeArmL: [-0.9, 0] }),      // (the town's: a chair, tea)
    mClimb: P({ Spine: [0.06, 0, 0], Head: [-0.15, 0, 0], UpperArmL: [-2.1, 0.12], UpperArmR: [-1.7, -0.12], ForeArmL: [-0.7, 0], ForeArmR: [-1.0, 0], ThighL: [-0.75, 0.05], ThighR: [-0.15, -0.05], ShinL: [1.0, 0], ShinR: [0.35, 0] }),
});
export const POSE = { sit: "mSit", eat: "mEat", plant: "mPlant", shake: "mShake", phone: "mPhone", catch: "mCatch", reach: "mReach", look: "mLook", ladder: "mClimb", chair: "mChair", tea: "mTea" };
/** The eight of the wheel (party/emotes.js, the same order): where the arms go, t = seconds into it. → what is added to arms that hang; s = seconds it lasts */
export const EM = [
    { s: 2.6, a: t => ({ UpperArmR: [-2.55, -0.30], ForeArmR: [-0.35, 0.55 * Math.sin(t * 9)] }) }, { s: 2.4, a: () => ({ UpperArmR: [-1.45, -0.05], ForeArmR: [0.2, 0] }) }, { s: 2.4, a: () => ({ UpperArmR: [-1.35, -0.05], ForeArmR: [-0.85, 0] }) },
    { s: 2.6, a: t => ({ UpperArmL: [-2.6 + 0.2 * Math.sin(t * 8), 0.35], UpperArmR: [-2.6 - 0.2 * Math.sin(t * 8), -0.35] }) }, { s: 4, a: t => ({ UpperArmL: [-1.3 + 0.9 * Math.sin(t * 5), 0.5], UpperArmR: [-1.3 - 0.9 * Math.sin(t * 5), -0.5], Spine: [0, 0.16 * Math.sin(t * 5), 0.25 * Math.sin(t * 2.5)] }) },
    { s: 2.4, a: () => ({ UpperArmR: [-1.15, 0.05], ForeArmR: [-1.75, 0], Head: [0.22, 0, 0] }) }, { s: 2.6, a: t => ({ UpperArmR: [-2.05, -0.1], ForeArmR: [-0.3 - 0.2 * Math.sin(t * 5), 0] }) }, { s: 2.4, a: t => ({ UpperArmL: [-1.05, -0.12 - 0.1 * Math.sin(t * 11)], UpperArmR: [-1.05, 0.12 + 0.1 * Math.sin(t * 11)], ForeArmL: [-0.75, 0], ForeArmR: [-0.75, 0] }) },
];

/** The ground's walker, led along a way instead of by a stick. mark(x, z, yaw, left, deep) hears where a boot came down */
export class Puppet extends Legs {
    constructor(G, at, mark) { super({ h: G.h, n: G.n, near: G.near, get ship() { return G.ship; }, dust: G.dust, prints: { add: mark } }, at); this.far = 0; this.jump = 0; }
    /** N = shared-net.js › Walker */
    follow(dt, N) {
        if (dt <= 0) return; const dx = N.x - this.x, dz = N.z - this.z, d = Math.hypot(dx, dz), ex = this.nx == null ? 0 : (N.x - this.nx) / dt, ez = this.nz == null ? 0 : (N.z - this.nz) / dt, k = Math.min(1, dt * 8); this.nx = N.x; this.nz = N.z; this.ex = (this.ex || 0) + (ex - (this.ex || 0)) * k; this.ez = (this.ez || 0) + (ez - (this.ez || 0)) * k; this.far = d;
        if (d > 5) { this.place(N.x, N.z, N.yaw); this.ex = this.ez = 0; return; }
        // a jump: up and down exactly as she did it, her legs as in any jump
        if (N.y > 0.55 && !this.jump) { this.jump = 1; this.y1 = N.y; this.v1 = 1; if (this.mode !== "air") this.lift(1, true); this.leap = true; this.airT = 0.1; this.high = Math.max(0, this.high); }
        if (this.jump) {
            const v = (N.y - this.y1) / dt; this.y1 = N.y; this.v1 += (v - this.v1) * k; const f = this.floor(this.x, this.z), g = LOW.g, u = Math.min(1, dt * 10), was = this.sp; this.t += dt; this.t2 = (this.t2 || 0) + dt; this.x += (N.x - this.x) * u; this.z += (N.z - this.z) * u; this.vx = this.ex; this.vz = this.ez; this.sp += (Math.hypot(this.ex, this.ez) - was) * k; this.push();
            this.high += (N.y - this.high) * Math.min(1, dt * 14); this.y = f + this.high; this.vy = this.v1; this.airT += dt; this.left = Math.max(0, (this.v1 + Math.sqrt(Math.max(0, this.v1 * this.v1 + 2 * g * this.high))) / g); this.u = clamp(1 - this.left / Math.max(0.05, this.airT + this.left)); this.yaw = wrap(this.yaw + wrap(N.yaw - this.yaw) * Math.min(1, dt * 3)); this.w = 0;
            if (N.y < 0.06) { this.jump = 0; this.vy = Math.min(-1, this.v1); this.leap = true; this.land(f); } return;
        }
        let vx = this.ex + dx * 1.8, vz = this.ez + dz * 1.8, v = Math.hypot(vx, vz); const rest = Math.hypot(this.ex, this.ez) < 0.25 && d < 0.16; if (rest || v < 0.1) v = 0; const m = v ? clamp(0.15 + 0.8 * clamp((v - 0.7) / (LOW.lope - 0.7)) ** (1 / 1.2), 0.16, 1) : 0; if (m) { vx *= m / v; vz *= m / v; } else vx = vz = 0;
        this.step(dt, vx, vz); if (!m && this.mode === "stand") this.yaw = wrap(this.yaw + wrap(N.yaw - this.yaw) * Math.min(1, dt * 5));
    }
}
/** Her body: the steps, or a pose, or a wave over either */
export class Body extends Stepper {
    constructor(person, seed) { super(person, seed); this.pt = 0; }
    /** N = who it is (act, em), W is this.W; → sets her model where it belongs */
    show(dt, N, now) {
        const W = this.W, o = this.obj, name = W.air ? null : POSE[N.act], e = N.em && now - N.em.at < EM[N.em.g].s ? EM[N.em.g].a(now - N.em.at) : null, t = this.t; this.add = {}; if (e) for (const k in e) this.add[k] = e[k]; if (N.act === "carry" && !e) { this.add.UpperArmL = this.add.UpperArmR = [-0.92, 0]; this.add.ForeArmL = this.add.ForeArmR = [-0.70, 0]; }
        if (name) { this.free = true; if (this.pose !== name) { this.set(name, 0.18, 34); this.pt = 0; } this.pt += dt; if (N.act === "eat") { const u = 0.5 + 0.5 * Math.sin(t * 1.7); this.add.ForeArmR = [0.9 * u, 0]; this.add.UpperArmR = [0.35 * u, 0]; } else if (N.act === "shake") { const u = Math.sin(t * 3.1) * 0.35; this.add.UpperArmL = [u, 0]; this.add.UpperArmR = [u, 0]; } else if (N.act === "ladder") { const u = Math.sin(t * 4); this.add.UpperArmL = [0.35 * u, 0]; this.add.UpperArmR = [-0.35 * u, 0]; this.add.ThighL = [0.3 * u, 0]; this.add.ThighR = [-0.3 * u, 0]; } }
        else if (this.free) { this.free = false; this.set("moon"); }
        this.update(dt); o.position.set(W.x, W.y, W.z); o.rotation.set(0, W.yaw, 0);
        // whatever is lowest of her (a sole, a knee, where one sits) lies on the ground
        let low = 0; if (name) { const s = this.s, c = Math.cos, leg = (a, b) => Math.max(0.37 * c(a) + 0.06, 0.37 * c(a) + 0.35 * c(a + b) + 0.08); low = 0.80 - Math.max(0.17, leg(s.ThighL.x, s.ShinL.x), leg(s.ThighR.x, s.ShinR.x)); if (N.act === "chair") low = N.low == null ? 0 : Math.max(-0.4, Math.min(0.8, N.low)); } this.low = (this.low || 0) + (low - (this.low || 0)) * Math.min(1, dt * 9); o.position.y -= this.low; if (N.act === "ladder") o.position.y += N.y;
    }
}
