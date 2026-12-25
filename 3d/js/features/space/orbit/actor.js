// features/space/orbit/actor.js: 🎈 somebody up there. A person of the game (spawnPerson) whose limbs are set by hand: strapped in, floating, pulling herself along a rail, reaching for a thing. Every limb goes to its place on a
// soft spring, so no pose ever snaps, and what floats never stands quite still. The numbers are turns in the model's own frame (core/people.js' way): x forward / back, z out to the side.
import * as THREE from "three";
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
const BONES = ["Spine", "Head", "UpperArmL", "UpperArmR", "ForeArmL", "ForeArmR", "ThighL", "ThighR", "ShinL", "ShinR", "FootL", "FootR"];
/** Poses: [spine x z y], [head x z y], arms [x z y] L R, elbows, thighs, knees, feet */
export const POSES = {
    sit: { Spine: [-0.05, 0, 0], Head: [0, 0, 0], UpperArmL: [-0.55, 0.12], UpperArmR: [-0.55, -0.12], ForeArmL: [-0.85, -0.1], ForeArmR: [-0.85, 0.1], ThighL: [-1.42, 0.08], ThighR: [-1.42, -0.08], ShinL: [1.32, 0], ShinR: [1.32, 0], FootL: [0.05, 0], FootR: [0.05, 0] },
    grip: { Spine: [-0.10, 0, 0], Head: [-0.05, 0, 0], UpperArmL: [-0.35, 0.30], UpperArmR: [-0.35, -0.30], ForeArmL: [-1.15, 0], ForeArmR: [-1.15, 0], ThighL: [-1.42, 0.1], ThighR: [-1.42, -0.1], ShinL: [1.35, 0], ShinR: [1.35, 0], FootL: [0, 0], FootR: [0, 0] },
    float: { Spine: [0.10, 0, 0], Head: [-0.10, 0, 0], UpperArmL: [-0.62, 0.62], UpperArmR: [-0.62, -0.62], ForeArmL: [-0.75, 0], ForeArmR: [-0.75, 0], ThighL: [-0.52, 0.10], ThighR: [-0.34, -0.10], ShinL: [0.72, 0], ShinR: [0.92, 0], FootL: [0.45, 0], FootR: [0.45, 0] },
    look: { Spine: [0.16, 0, 0], Head: [-0.12, 0, 0], UpperArmL: [-1.75, 0.45], UpperArmR: [-1.15, -0.55], ForeArmL: [-0.55, 0], ForeArmR: [-0.80, 0], ThighL: [-0.30, 0.08], ThighR: [-0.12, -0.10], ShinL: [0.55, 0], ShinR: [0.80, 0], FootL: [0.5, 0], FootR: [0.5, 0] },
    reach: { Spine: [0.20, 0, 0], Head: [-0.20, 0, 0], UpperArmL: [-1.0, 0.5], UpperArmR: [-1.75, -0.10], ForeArmL: [-0.7, 0], ForeArmR: [-0.12, 0], ThighL: [-0.25, 0.10], ThighR: [-0.05, -0.08], ShinL: [0.50, 0], ShinR: [0.35, 0], FootL: [0.5, 0], FootR: [0.5, 0] },
    fly: { Spine: [0.06, 0, 0], Head: [-0.55, 0, 0], UpperArmL: [-2.75, 0.28], UpperArmR: [-2.75, -0.28], ForeArmL: [-0.18, 0], ForeArmR: [-0.18, 0], ThighL: [-0.10, 0.06], ThighR: [0.06, -0.06], ShinL: [0.22, 0], ShinR: [0.34, 0], FootL: [0.7, 0], FootR: [0.7, 0] },
    catch: { Spine: [0.05, 0, 0], Head: [-0.1, 0, 0], UpperArmL: [-1.45, 0.22], UpperArmR: [-1.45, -0.22], ForeArmL: [-0.55, 0], ForeArmR: [-0.55, 0], ThighL: [-0.7, 0.12], ThighR: [-0.55, -0.12], ShinL: [0.95, 0], ShinR: [1.05, 0], FootL: [0.4, 0], FootR: [0.4, 0] },
    /** pressed into the couch: knees up, a glove on each */
    brace: { Spine: [-0.10, 0, 0], Head: [-0.05, 0, 0], UpperArmL: [-1.52, -0.10], UpperArmR: [-1.52, 0.10], ForeArmL: [-0.22, -0.12], ForeArmR: [-0.22, 0.12], ThighL: [-1.72, 0.10], ThighR: [-1.72, -0.10], ShinL: [1.45, 0], ShinR: [1.45, 0], FootL: [0, 0], FootR: [0, 0] },
    /** the weight has just gone: arms and knees come up by themselves */
    rise: { Spine: [0.02, 0, 0], Head: [-0.10, 0, 0], UpperArmL: [-1.75, 0.40], UpperArmR: [-1.92, -0.30], ForeArmL: [-0.62, 0], ForeArmR: [-0.50, 0], ThighL: [-1.50, 0.12], ThighR: [-1.44, -0.12], ShinL: [0.95, 0], ShinR: [1.08, 0], FootL: [0.3, 0], FootR: [0.3, 0] },
    seat: { Spine: [0.0, 0, 0], Head: [-0.08, 0, 0], UpperArmL: [-0.40, 0.15], UpperArmR: [-0.40, -0.15], ForeArmL: [-0.95, -0.2], ForeArmR: [-0.95, 0.2], ThighL: [-1.30, 0.12], ThighR: [-1.22, -0.12], ShinL: [1.05, 0], ShinR: [1.20, 0], FootL: [0.25, 0], FootR: [0.25, 0] },
};
export class Actor {
    constructor(person, seed = 0) { this.p = person; this.obj = person.obj; this.s = {}; for (const b of BONES) this.s[b] = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }; this.pose = "sit"; this.t = seed * 7.3; this.sway = 0; this.stiff = 26; this.look = { x: 0, y: 0 }; this.add = {}; this.mood = null; this.talkT = 0; this.first = true; person.idleOn = false; this.q = new THREE.Quaternion(); }
    /** Set the pose; sway = how much of a free drift is in the limbs (0 strapped in, 1 floating). */
    set(pose, sway = null, stiff = null) { this.pose = pose; if (sway != null) this.sway = sway; if (stiff != null) this.stiff = stiff; }
    snap() { this.first = true; }
    talk(s) { this.talkT = Math.max(this.talkT, s); }
    /** g: what pushes on her limbs, in her own frame (x forward, y up), in g: her arms lag and lift with it */
    update(dt, g = null) {
        this.t += dt; this.talkT = Math.max(0, this.talkT - dt); const P = POSES[this.pose] || POSES.float, t = this.t, w = this.sway, B = this.p.bones; this.p.update(dt, { sit: this.pose === "sit" || this.pose === "grip" || this.pose === "seat", air: w > 0.5 ? 0.001 : 0, idle: false, talk: this.talkT > 0, mood: this.mood });
        const n = Math.max(1, Math.ceil(dt / 0.034)), h = Math.min(0.034, dt / n);
        for (const b of BONES) {
            const s = this.s[b], a = P[b] || [0, 0, 0], e = this.add[b], i = BONES.indexOf(b), arm = b.includes("Arm"); let x = a[0] + (e ? e[0] : 0), z = (a[1] || 0) + (e ? e[1] || 0 : 0), y = (a[2] || 0) + (e ? e[2] || 0 : 0);
            if (b === "Head") { x += this.look.x; y += this.look.y; } if (w) { x += w * 0.075 * Math.sin(t * (0.62 + i * 0.053) + i * 1.9); z += w * 0.055 * Math.sin(t * (0.47 + i * 0.041) + i * 2.7) * (b === "Head" ? 0.4 : 1); } if (g && arm) x += g.x * 0.12;
            if (this.first) { s.x = x; s.y = y; s.z = z; s.vx = s.vy = s.vz = 0; } else for (let k = 0; k < n; k++) { const K = this.stiff, D = 2 * Math.sqrt(K) * 0.82; s.vx += ((x - s.x) * K - s.vx * D) * h; s.vy += ((y - s.y) * K - s.vy * D) * h; s.vz += ((z - s.z) * K - s.vz * D) * h; s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h; }
            if (B) { const o = B[b]; if (!o || !o.userData.restW) continue; const R = o.userData.restW; _q.setFromEuler(_e.set(s.x, s.y, s.z, "XYZ")); o.quaternion.copy(o.userData.rest).multiply(_q2.copy(R).invert().multiply(_q).multiply(R)); }
        }
        if (B) { const p = this.p; if (p.rig && p.rigBase) { p.rig.position.copy(p.rigBase); p.rig.rotation.z = 0; } p.low = 0; } else { const L = this.p.limbs, S = this.s; for (const [l, b] of [["Arm_L", "UpperArmL"], ["Arm_R", "UpperArmR"], ["Leg_L", "ThighL"], ["Leg_R", "ThighR"]]) if (L[l]) { L[l].position.copy(L[l].userData.basePos); L[l].quaternion.setFromEuler(_e.set(S[b].x, 0, S[b].z)).multiply(L[l].userData.base); } if (L.Body) { L.Body.position.copy(L.Body.userData.basePos); L.Body.quaternion.copy(L.Body.userData.base); } }
        this.first = false;
    }
    /** Her palm in the world. */
    palm(out, left = false) { return this.p.palm(out, left); }
}
