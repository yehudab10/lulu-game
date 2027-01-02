// 🎞️ THE ANIMATED LULU — Lulu on foot with a skeleton (3d/blender/assets_lulu.py › lulu_rig*: one model per salon
// hairstyle): three authored cycles (Idle 3 s · Walk 0.8 s · Run 0.5 s) cross-faded by her speed, walk + run kept in
// step (one shared phase, so a speed change never stutters the feet), a lean into turns — and EVERYTHING today's
// people.js Lulu does, so no feature has to know which Lulu it got:
//   · the old poses (wave, cheer, sit, point, stop, clap, facepalm, dance, the jump, talk) laid over the cycles bone by
//     bone with the SAME numbers people.js uses (and now a sit really bends her knees);
//   · the one-shot GESTURES (person.act(): swing, spray, eat, give, toss, wear… — features/houseitems) blended in and
//     out the same way;
//   · the limb nodes features reach for — `limbs.Body / Arm_L / Arm_R / Leg_L / Leg_R` — are small SOCKETS riding her
//     chest, forearms and shins, placed so each one's frame is exactly the old node's frame: whatever a feature hangs on
//     them (a coat, a bag, a held item, a hat) sits where it always did and follows her bones; and whatever a feature
//     TURNS on them (a cutscene raising her arm, a bow at the yeshiva) is handed to the real bones right before the
//     frame is drawn (handOff(), from index.js' prerender hook).
// Kept cheap: a far / off-screen Lulu updates her skeleton less often (or not at all), her shadow is ONE draw, none
// beyond 30 m; index.js keeps a budget of how many skinned Lulus there are at once per graphics level.
import * as THREE from "three";
import { groove } from "../../beats.js";
import { BODY, handsOf, clapped, SAT } from "../../core/bodysound.js";
import { clone as skClone } from "three/addons/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Person, GESTURES, seatedGesture, CUFFED, poseKey, smooth01, actWeight, jumped, sitDrop, SIT_S, POSE_S } from "../../core/people.js";
import { ctx } from "../../core/ctx.js";
import { thin } from "../../core/thin.js";

const WALK = 3.4, RUN = 7.6;                     // features/foot's walking and running speeds (m/s)
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
const matCache = new Map(), _X = new THREE.Vector3(1, 0, 0), _p = new THREE.Vector3(), _s = new THREE.Sphere(), _f = new THREE.Frustum();
const NOOP = () => {};
const LIMBS = ["ThighL", "ThighR", "ShinL", "ShinR", "UpperArmL", "UpperArmR", "ForeArmL", "ForeArmR"], LAPS = ["LapF", "LapL", "LapR", "LapD"], TUCKS = ["TuckL", "TuckR"];
const _hu = new THREE.Quaternion(), _ha = new THREE.Quaternion(), _hp = new THREE.Vector3();          // (reachOut)
const _legs = [0, 0], _armL = [0, 0], _armR = [0, 0], _low = { thigh: 1.4, knee: 1.4 };       // (poses(): scratch, nothing allocated a frame)
const set2 = (o, a, b) => { o[0] = a; o[1] = b; return o; };
const _g = { armR: null, armL: null, armRz: null, armLz: null, lean: 0, sway: 0, turn: 0 };

// 🦶 THE GAIT (ci/lookpass5-feet): how far each clip's planted foot sweeps a cycle at stride k (the thighs' swing × k),
// measured once per model on its own skeleton (gait()). At speed the stride grows until the cadence is GAIT_F cycles a
// second (2 steps a cycle), up to GAIT_K; beyond that the cadence picks up. GAIT_MAX: the quickest it ever steps.
const GAIT = new WeakMap(), GAIT_KS = [1, 1.25, 1.5, 1.75, 2];
const GAIT_F = { walk: 1.7, run: 2.25 }, GAIT_K = { walk: 1.4, run: 1 }, GAIT_MAX = 3.2;
const _gq = new THREE.Quaternion(), _gq2 = new THREE.Quaternion(), _gm = new THREE.Matrix4(), _gv = new THREE.Vector3();
const _ank = { lh: 0, lz: 0, rh: 0, rz: 0 };
/** The thigh's turn from its rest, × k (a longer stride; k = 1 leaves the clip alone). */
function ampThigh(b, k) {
    if (!b || k === 1) return;
    _gq.copy(b.userData.rest).invert().multiply(b.quaternion);
    _gq2.identity().slerp(_gq, k);
    b.quaternion.copy(b.userData.rest).multiply(_gq2);
}
const _ikT = new THREE.Vector3(), _ikG = new THREE.Vector3(), _ikH = new THREE.Vector3(), _ikK = new THREE.Vector3(), _ikA = new THREE.Vector3(), _ikN = new THREE.Vector3(),
    _ikU = new THREE.Vector3(), _ikV = new THREE.Vector3(), _ikQ = new THREE.Quaternion(), _ikP = new THREE.Quaternion(), _ikF = new THREE.Quaternion(), _ikR = new THREE.Quaternion();
/** Turn a bone by a WORLD rotation r (its parent's world turn must be current). */
function turnWorld(b, r) {
    b.parent.getWorldQuaternion(_ikP);
    b.quaternion.premultiply(_ikP).premultiply(r).premultiply(_ikP.invert());
    b.updateMatrixWorld(true);
}
/** Two-bone IK: thigh + shin so the ankle (foot bone) reaches T (world); the foot keeps its world angle. */
function twoBoneIK(thigh, shin, foot, T, sc) {
    thigh.updateMatrixWorld(true);
    _ikH.setFromMatrixPosition(thigh.matrixWorld); _ikK.setFromMatrixPosition(shin.matrixWorld); _ikA.setFromMatrixPosition(foot.matrixWorld);
    foot.getWorldQuaternion(_ikF);
    const l1 = _ikH.distanceTo(_ikK), l2 = _ikK.distanceTo(_ikA);
    if (l1 < 1e-4 || l2 < 1e-4) return;
    const d = THREE.MathUtils.clamp(_ikH.distanceTo(T), Math.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.998);
    // the knee: open / close it about its bend axis until hip → ankle is d long
    _ikU.subVectors(_ikH, _ikK).normalize(); _ikV.subVectors(_ikA, _ikK).normalize();
    const now = Math.acos(THREE.MathUtils.clamp(_ikU.dot(_ikV), -1, 1));
    const want = Math.acos(THREE.MathUtils.clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
    _ikN.crossVectors(_ikV, _ikU);
    if (_ikN.lengthSq() < 1e-8) { thigh.getWorldQuaternion(_ikQ); _ikN.set(1, 0, 0).applyQuaternion(_ikQ); }
    _ikN.normalize();
    if (Math.abs(want - now) > 1e-4) {
        // (which way opens it: the turn that brings the ankle to d from the hip)
        _ikR.setFromAxisAngle(_ikN, want - now);
        const a1 = _ikU.subVectors(_ikA, _ikK).applyQuaternion(_ikR).add(_ikK).distanceTo(_ikH);
        _ikR.setFromAxisAngle(_ikN, now - want);
        const a2 = _ikV.subVectors(_ikA, _ikK).applyQuaternion(_ikR).add(_ikK).distanceTo(_ikH);
        if (Math.abs(a1 - d) < Math.abs(a2 - d)) _ikR.setFromAxisAngle(_ikN, want - now);
        turnWorld(shin, _ikR);
        _ikA.setFromMatrixPosition(foot.matrixWorld);
    }
    // the hip: swing the whole leg so the ankle points at T
    _ikU.subVectors(_ikA, _ikH).normalize(); _ikV.subVectors(T, _ikH).normalize();
    _ikR.setFromUnitVectors(_ikU, _ikV);
    turnWorld(thigh, _ikR);
    // the foot keeps the angle the clip gave it (flat on the ground, not tipped by the leg's new turn)
    shin.getWorldQuaternion(_ikQ);
    foot.quaternion.copy(_ikQ.invert().multiply(_ikF));
    foot.updateMatrixWorld(true);
}
/** The stride (m a cycle) at k, from the measured table. */
function strideAt(T, k) {
    const f = THREE.MathUtils.clamp((k - 1) / 0.25, 0, T.length - 1), i = Math.min(T.length - 2, Math.floor(f));
    return T[i] + (T[i + 1] - T[i]) * (f - i);
}

/** The model-space turn (Euler x, y, z — people.js' convention) as a turn in the bone's own frame → into `out`. */
function local(b, x, z, y, out) {
    const R = b.userData.restW;                               // rest orientation relative to the model root
    _q.setFromEuler(_e.set(x, y, z, "XYZ"));
    return out.copy(R).invert().multiply(_q).multiply(R);
}
/** Pose a bone FROM ITS REST by a model-space turn; `w` < 1 blends from where it is now. */
function poseBone(b, x, z = 0, y = 0, w = 1) {
    if (!b) return;
    local(b, x, z, y, _q2);
    _q3.copy(b.userData.rest).multiply(_q2);
    if (w >= 1) b.quaternion.copy(_q3); else b.quaternion.slerp(_q3, w);
}
// carry(): rad — a run's own lean · per m/s² of speeding up · the most forward / back · the hem's trail at a run / at most
const CARRY = { run: 0.1, acc: 0.018, fwd: 0.24, back: 0.17, trail: 0.3, hem: 0.5 };
/** Turn a bone FROM WHERE IT IS by a model-space turn (a lean / sway on top of the cycle). */
function turnBone(b, x, z = 0, y = 0) {
    if (!b || (!x && !z && !y)) return;
    b.quaternion.multiply(local(b, x, z, y, _q2));
}

// socket name → [the bone it rides, the bone a turn of it moves, its origin in the model (three.js: x, y up, z forward)]
const SOCKETS = {
    Body: ["Chest", "Spine", [0, 0, 0]],
    Arm_L: ["ForeArmL", "UpperArmL", [0.22, 1.30, 0]],
    Arm_R: ["ForeArmR", "UpperArmR", [-0.22, 1.30, 0]],
    Leg_L: ["ShinL", "ThighL", [0.095, 0.80, 0]],
    Leg_R: ["ShinR", "ThighR", [-0.095, 0.80, 0]],
};

export class LookPerson extends Person {
    constructor(obj, clips) {
        super(obj);              // (finds the sockets as this.limbs, with userData.base / basePos — as for any person)
        this.look = true;
        const B = this.bones = {};
        obj.traverse(o => { if (o.isBone) B[o.name] = o; });
        this.rig = B.Hips ? B.Hips.parent : obj;             // the armature node: banks into turns, drops to sit
        this.rigBase = this.rig.position.clone();
        this.mixer = new THREE.AnimationMixer(obj);
        const act = n => { const c = clips.find(c => c.name === n); const a = c ? this.mixer.clipAction(c) : null; if (a) { a.play(); a.setEffectiveWeight(0); } return a; };
        this.idle = act("Idle"); this.walkA = act("Walk"); this.runA = act("Run");
        for (const a of [this.walkA, this.runA]) if (a) a.timeScale = 0;      // (their time is set from the shared phase)
        if (this.idle) this.idle.time = Math.random() * this.idle.getClip().duration;
        this.w = { idle: 1, walk: 0, run: 0 };
        this.cyc = 0;                                          // the walk / run phase, 0..1
        this.kStride = 1;                                      // the stride this frame (the thighs' swing × k — gait())
        this.lastYaw = null; this.bank = 0; this.sitK = 0; this.lapA = 1.4; this.shinA = 0; this.gr = 0; this.airK = 0; this.airU = null; this.cw = null;          // (all from the start: core/people.js › its constructor)
        this.from.q = LIMBS.map(() => new THREE.Quaternion());        // (how far each limb was from the new pose, at the change)
        for (const n of LIMBS) if (B[n]) B[n].userData.blend = new THREE.Quaternion();
        // (what the cycles alone say for every bone the layers below turn. The mixer writes a bone only when its value CHANGED since
        //  the last frame: a head the Idle clip holds still kept every lean laid on it, one on top of the other, until she walked)
        // (a bone's turn is its quaternion, here and in every feature that borrows one: nobody reads its Euler angles, which three.js worked
        //  out again on EVERY write — an arctangent or three a bone, dozens a frame)
        for (const n in B) B[n].quaternion._onChange(NOOP);
        this.driven = ["Spine", "Head", "FootL", "FootR", ...LIMBS].map(n => B[n]).filter(Boolean);
        for (const b of this.driven) b.userData.clip = b.quaternion.clone();
        this.skipT = 0; this.skipN = 0;
        this.socks = [];
        for (const [name, [, moves]] of Object.entries(SOCKETS)) {
            const s = this.limbs[name], b = B[moves];
            if (s && b) this.socks.push({ s, b, name, req: null, off: null });
        }
        this.snap();
    }

    /** How often this one's skeleton is worth updating: every frame near the camera, every 2nd from 18 m, every 4th
     *  from 40 m, never while it's off screen / hidden (its pose catches up when it's seen again). */
    every() {
        // (the camera that DRAWS her: a room / a set has its own — asking the world's camera left her un-posed indoors
        //  whenever the world's lens happened to look elsewhere: she stood at a desk she was sitting at)
        const cam = (ctx.view && ctx.view.camera) || ctx.camera, o = this.obj;
        if (!o.visible || !o.parent || !cam) return 0;
        o.getWorldPosition(_p);
        const d2 = _p.distanceToSquared(cam.position);
        if (d2 > 160 * 160) return 0;
        _s.center.copy(_p); _s.center.y += 0.8; _s.radius = 1.2;
        _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        if (!_f.intersectsSphere(_s)) return 0;
        if (this.shadow) this.shadow.castShadow = d2 < 30 * 30;     // (far people: no shadow at all)
        return d2 < 18 * 18 ? 1 : d2 < 40 * 40 ? 2 : 4;
    }

    update(dt, opts = {}) {
        this.lastOpts = opts;          // (her face goes with it: newlulu.js)
        if (this.onUpdate) this.onUpdate(this);
        // a fresh frame for the sockets, as people.js' update() puts its limbs back before a feature's post() turns them
        for (const k of this.socks) { k.s.quaternion.copy(k.s.userData.base); k.s.position.copy(k.s.userData.basePos); k.req = null; k.off = null; }
        // (animation LOD: a far or off-screen person saves the skinning work; the time it skipped is caught up at once)
        const n = this.every();
        this.skipT += dt;
        if (this.action) { const a = this.action; a.t += dt; if (BODY.hand !== null && dt > 0) handsOf(this, a.name, (a.t - dt) / a.dur, a.t / a.dur); if (a.t >= a.dur) this.action = null; }
        if (n === 0 || ++this.skipN < n) return;
        if (this.over) { opts = Object.assign({}, opts, this.over); this.over = null; }
        const since = this.skipT, unseen = since > 0.6;          // (she wasn't drawn: whatever she did meanwhile is done, not acted out now)
        dt = Math.min(this.skipT, 0.25); this.skipT = 0; this.skipN = 0;
        this.t += dt;
        const was = this.groove.g, beat = this.beat = opts.clap || opts.dance ? groove(this.groove, dt) : (this.groove.g = null, 0);
        if (opts.clap && BODY.hand !== null && dt > 0 && was != null && clapped(was, beat)) BODY.hand(this, "clap");
        const sp = opts.walk || 0;
        // target blend by speed: standing → walking → running
        let ti = 0, tw = 0, tr = 0;
        if (sp < 0.12) ti = 1;
        else if (sp < WALK * 0.55) { const k = sp / (WALK * 0.55); ti = 1 - k; tw = k; }
        else if (sp < WALK * 1.15) tw = 1;
        else if (sp < RUN * 0.8) { const k = (sp - WALK * 1.15) / (RUN * 0.8 - WALK * 1.15); tw = 1 - k; tr = k; }
        else tr = 1;
        if (opts.sit || opts.air) { ti = 1; tw = tr = 0; }
        // the cross-fade: weights glide (starting / stopping never snaps); stopping settles a bit faster than starting
        const W = this.w, rate = (ti > W.idle ? 7 : 9) * dt;
        W.idle += (ti - W.idle) * Math.min(1, rate); W.walk += (tw - W.walk) * Math.min(1, rate); W.run += (tr - W.run) * Math.min(1, rate);
        // one shared phase: the cycle rate follows the speed (each clip's own pace at its own speed)
        const wd = this.walkA ? this.walkA.getClip().duration : 0.8, rd = this.runA ? this.runA.getClip().duration : 0.5;
        // 🦶 (ci/lookpass5-feet) the cycle runs at HER GROUND SPEED: each clip's planted foot sweeps a measured distance a
        // cycle (gait(), once per model); the faster she goes the longer the stride (the thighs' swing × k, up to KW / KR)
        // and the rest is cadence — so a foot on the ground stays where it was put, at any speed, and a stop stops the legs
        const G = this.gait();
        let cr;
        if (G) {
            const kw = THREE.MathUtils.clamp(sp / (GAIT_F.walk * G.walk[0]), 1, GAIT_K.walk), kr = THREE.MathUtils.clamp(sp / (GAIT_F.run * G.run[0]), 1, GAIT_K.run);
            const stride = W.walk * strideAt(G.walk, kw) + W.run * strideAt(G.run, kr);          // m a cycle (the idle share: none)
            cr = Math.min(GAIT_MAX, sp / Math.max(stride, 0.05));
            this.kStride = W.idle + W.walk * kw + W.run * kr;
        } else {
            const sw = W.walk + W.run || 1;
            cr = (THREE.MathUtils.clamp(sp / 2.6, 0.55, 1.6) / wd * W.walk + THREE.MathUtils.clamp(sp / 7.0, 0.7, 1.3) / rd * W.run) / sw;
            this.kStride = 1;
        }
        this.cyc = (this.cyc + dt * cr) % 1;
        if (this.walkA) { this.walkA.time = this.cyc * wd; this.walkA.setEffectiveWeight(W.walk); }
        if (this.runA) { this.runA.time = this.cyc * rd; this.runA.setEffectiveWeight(W.run); }
        if (this.idle) this.idle.setEffectiveWeight(W.idle);
        for (let i = 0; i < this.driven.length; i++) { const b = this.driven[i]; b.quaternion.copy(b.userData.clip); }
        this.mixer.update(dt);
        for (let i = 0; i < this.driven.length; i++) { const b = this.driven[i]; b.userData.clip.copy(b.quaternion); }
        if (this.kStride !== 1) { ampThigh(this.bones.ThighL, this.kStride); ampThigh(this.bones.ThighR, this.kStride); }

        // a lean into turns (from how fast she's turning × how fast she's going)
        const yaw = this.obj.rotation.y;
        let dy = this.lastYaw == null ? 0 : yaw - this.lastYaw;
        while (dy > Math.PI) dy -= Math.PI * 2;
        while (dy < -Math.PI) dy += Math.PI * 2;
        this.lastYaw = yaw;
        const want = THREE.MathUtils.clamp(-(dy / Math.max(dt, 1e-3)) * sp * 0.035, -0.22, 0.22);
        this.bank += (want - this.bank) * Math.min(1, dt * 8);
        this.rig.rotation.z = this.bank;
        // (down / up in SIT_S, eased at both ends; put somewhere else in one frame, or posed with dt 0 = straight into it)
        { const F = this.from, key = poseKey(opts), to = opts.sit ? 1 : 0;
          F.cut = jumped(F, this.obj, since) || unseen || (since <= 0 && key !== F.key);
          const was = F.sit;
          if (F.cut) F.sit = to; else if (F.sit !== to) F.sit = to ? Math.min(1, F.sit + dt / SIT_S) : Math.max(0, F.sit - dt / SIT_S);
          if (!F.cut && was < SAT && F.sit >= SAT && BODY.sit !== null) BODY.sit(this);
          this.sitK = smooth01(F.sit); this.low = sitDrop(this.sitK); }
        this.rig.position.copy(this.rigBase);
        this.rig.position.y -= this.low;
        // (… and the hips sit so the foot she stands on is ON the ground — a longer stride would lift it, the clip's own bob
        //  doesn't know about k; walking only: the run has its moment in the air)
        // (on a slope — a stair's ramp, a pit's step — the floor under each foot isn't hers: trackSlope() learns it from how she moves)
        if (G) this.trackSlope(dt, sp, opts);
        if (G && W.walk > 0.01 && this.sitK < 0.01 && !opts.air) {
            const a = this.ankles(_ank);
            let sf = this.slopeF || 0;
            if (this.groundAt) { const O = this.obj.position, y = this.obj.rotation.y; sf = (this.groundAt(O.x + Math.sin(y) * 0.3, O.z + Math.cos(y) * 0.3) - this.groundAt(O.x - Math.sin(y) * 0.3, O.z - Math.cos(y) * 0.3)) / 0.6; }
            const drop = Math.min(a.lh - sf * a.lz, a.rh - sf * a.rz) - G.rest;
            this.rig.position.y -= THREE.MathUtils.clamp(drop, -0.06, 0.12) * W.walk;
        }
        // (a gesture that goes down to something small: the hips sink and, the feet planted, the knees bend by themselves)
        { const a = this.action; let cr = 0;
          if (a && G && !opts.sit && !opts.air && this.sitK < 0.01) { _g.crouch = 0; a.fn(Math.min(1, a.t / a.dur), this.t, _g, a.low); cr = (_g.crouch || 0) * W.idle; }
          this.crouch = cr; if (cr > 0) { this.rig.position.y -= 0.3 * cr; this.rig.position.z -= 0.1 * cr; } }
        this.plantFeet(dt, G, opts, sp);

        this.poses(opts, dt);
        // 👗 the lap (addLap, below): seated, her skirt goes over her thighs with them, lies flat on them and reaches a
        // little past the knee; standing / walking the Lap bone is the Hips' own — nothing changes
        if (this.bones.Lap) {
            // (crouching: the same cloth over the thighs, as far round as the knees really came up — never a knee through the skirt)
            const L = this.bones.Lap, cr = this.crouch > 0.01 && this.sitK < 0.01, k = cr ? this.crouch : this.sitK, a = cr ? this.thighUp() : (this.lapA || 1.4) * k; poseBone(L, -a);
            // (flattened, and lifted two fingers' width — straight up, in their turned frame — so the knees stay under it)
            // (a low chair: her knees are higher than her hips and nearer the lens → the cloth reaches over and past them)
            const up = k * Math.min(1, Math.max(0, a - 1.42) / 0.3);
            for (const n of LAPS) {
                const b = this.bones[n]; if (!b) continue;
                const p0 = b.userData.p0 || (b.userData.p0 = b.position.clone());
                b.scale.set(1 - 0.25 * k, 1 + 0.16 * up, 1 - 0.62 * k + 0.24 * up);
                b.position.set(0, Math.cos(a), Math.sin(a)).multiplyScalar(0.05 * k).add(p0);
            }
            // (the dip between the knees: the middle of the cloth on top sinks a little — straight down)
            const D = this.bones.LapD; if (D) D.position.add(_dip.set(0, -Math.cos(a), -Math.sin(a)).multiplyScalar(0.075 * k));
            // (past the knee: turned back to hang straight down, a little in at the sides and front-to-back)
            // (… and out in front of the shins, a hand forward of the knees — on the floor itself they slope away: the hem goes with them, or
            //  they came straight through it)
            const H = this.bones.Hem;
            if (H) { const p0 = H.userData.p0 || (H.userData.p0 = H.position.clone()); poseBone(H, a - (cr ? 0 : (this.shinA || 0) * k)); H.scale.set(1 - 0.22 * k, 1 + 0.4 * k, 1 - 0.36 * k + 0.6 * up);
                     H.position.set(0, -Math.sin(a), Math.cos(a)).multiplyScalar(0.05 * k - 0.03 * up).add(p0).add(_dip.set(0, Math.cos(a), Math.sin(a)).multiplyScalar(-0.13 * k - 0.05 * up)); }
            // (her thighs fold away under it, from the first moment: nothing to come out behind, beside or below — core/lap.js' way)
            for (const n of TUCKS) { const b = this.bones[n], w = 1 - 0.92 * Math.min(1, k * 8); if (b) b.scale.set(w, 1, w); }
        }
        this.carry(dt, sp, opts);
        if (this.obj.userData.heavy && this.bones.Head) { const w = Math.sin(this.t * 1.15); turnBone(this.bones.Head, 0.05, 0.15 + w * 0.05); turnBone(this.bones.Spine, 0, 0.045 + w * 0.02); }          // (a tiara too heavy for her head: features/jewels)
        this.blendPose(dt, opts);
        this.gesture();
        if (this.hand !== null) this.reachOut();
        this.snap();
    }

    /** 🤝 (people.js › A HAND TO A POINT) her back leans, the elbow bends as much as the distance leaves over. */
    reachOut(H = this.hand) {
        const B = this.bones, U = H.left ? B.UpperArmL : B.UpperArmR, A = H.left ? B.ForeArmL : B.ForeArmR;
        if (!U || !A || !(H.w > 0)) return;
        if (H.lean) { turnBone(B.Spine, H.lean * H.w); if (B.Head) turnBone(B.Head, -H.lean * H.w * 0.6); }
        (B.Spine || U).updateWorldMatrix(true, true);
        _hu.copy(U.quaternion); _ha.copy(A.quaternion);
        poseBone(U, -0.9, H.left ? 0.12 : -0.12); poseBone(A, -0.5);          // (which way the elbow points: down and out)
        twoBoneIK(U, A, this.palmNode(H.left), _hp.set(H.x, H.y, H.z), 1);
        U.quaternion.copy(_hu.slerp(U.quaternion, H.w)); A.quaternion.copy(_ha.slerp(A.quaternion, H.w));
    }
    /** An empty node in her palm (made the first time a hand is asked for). */
    palmNode(left) {
        const k = left ? "palmL" : "palmR", b = this.bones[left ? "ForeArmL" : "ForeArmR"];
        if (!this[k] && b) { const n = this[k] = new THREE.Object3D(); n.name = left ? "PalmL" : "PalmR"; n.position.set(0, 0.28, 0); b.add(n); }
        return this[k];
    }
    // (her sockets' rests are in their bones' frames, not the model's: asked of the skeleton instead)
    shoulder(out, left = false) { this.obj.updateWorldMatrix(true, false); const p = SOCKETS[left ? "Arm_L" : "Arm_R"][2]; return this.obj.localToWorld(out.set(p[0], p[1] - this.low, p[2])); }
    chest(out) { this.obj.updateWorldMatrix(true, false); return this.obj.localToWorld(out.set(-0.08, 0.98 - this.low, 0.36)); }
    armLen() { return 0.54 * this.obj.scale.x; }
    palm(out, left = false) { const n = this.palmNode(left); if (!n) return super.palm(out, left); n.updateWorldMatrix(true, false); return out.setFromMatrixPosition(n.matrixWorld); }

    /** 🎞️ From one pose into the next (people.js › FROM ONE POSE INTO THE NEXT), bone by bone: at a change, how far each limb
     *  is from the new pose; that difference fades. + the weight going forward over her feet as she sits down / gets up. */
    blendPose(dt, opts) {
        const F = this.from, B = this.bones, key = poseKey(opts), was = F.key, to = opts.sit ? 1 : 0;
        const sat = F.sit > 0 && F.sit < 1 ? Math.sin(Math.PI * F.sit) : 0;
        F.key = key;
        if (F.cut) F.t = F.dur;
        else if (key !== was) {
            // (the legs only when the pose takes them — sit, dance, lie —: a wave mid-stride leaves the planted feet alone)
            const legs = ((key ^ was) & (1 | 2 | 512)) !== 0 || (F.legs && F.t < F.dur), left = F.dur - F.t;
            F.dur = (key ^ was) & 1 ? Math.max(POSE_S, SIT_S * Math.abs(to - F.sit)) : F.sit !== to ? Math.max(POSE_S, left) : POSE_S; F.t = 0; F.legs = legs;
            for (let i = legs ? 0 : 4; i < LIMBS.length; i++) { const b = B[LIMBS[i]]; if (b) F.q[i].copy(b.quaternion).invert().premultiply(b.userData.blend); }
        }
        const on = F.t < F.dur;
        if (on) F.t += dt;
        const r = on ? 1 - smooth01(F.t / F.dur) : 0;
        for (let i = 0; i < LIMBS.length; i++) {
            const b = B[LIMBS[i]]; if (!b) continue;
            if (r > 0 && (i > 3 || F.legs)) b.quaternion.premultiply(_q3.identity().slerp(F.q[i], r));
            b.userData.blend.copy(b.quaternion);
        }
        if (sat) { turnBone(B.Spine, sat * 0.42); if (B.Head) turnBone(B.Head, -sat * 0.25); }
    }

    /** 🏃‍♀️ HER WEIGHT (ci/glowup): from behind — how she's nearly always seen — she started, ran and stopped bolt upright, her
     *  skirt a cone. Two small springs on top of the cycle: her back leans into a start and a run, tips back as she brakes and
     *  settles (feet untouched: it turns the spine only, the head stays level), and the hem trails her speed, swings out in a
     *  turn and swings on past her when she stops. Nothing while she sits, jumps or poses. No allocations. */
    carry(dt, sp, opts) {
        const B = this.bones, c = this.cw || (this.cw = { sp, acc: 0, l: 0, lv: 0, h: 0, hv: 0, r: 0, rv: 0 });
        if (!B.Spine) return;
        const free = !opts.sit && !opts.air && this.sitK < 0.01;
        let acc = (sp - c.sp) / Math.max(dt, 1e-3); c.sp = sp;
        if (Math.abs(acc) > 60) acc = 0;                                   // (a teleport, a cut)
        c.acc += (acc - c.acc) * Math.min(1, dt * 12);
        const run = THREE.MathUtils.clamp((sp - 1) / 5, 0, 1);
        const lw = free ? THREE.MathUtils.clamp(CARRY.run * run + c.acc * CARRY.acc, -CARRY.back, CARRY.fwd) : 0;
        const hw = free ? THREE.MathUtils.clamp(CARRY.trail * Math.min(1, sp / 6) + c.acc * CARRY.acc * 1.6, -CARRY.hem, CARRY.hem) : 0;
        const rw = free ? THREE.MathUtils.clamp(this.bank * -1.5, -CARRY.hem, CARRY.hem) : 0;
        // (sub-steps: the springs stay calm on a slow phone's long frames)
        for (let left = Math.min(dt, 0.25); left > 1e-4;) {
            const h = Math.min(left, 1 / 60); left -= h;
            c.lv += ((lw - c.l) * 130 - c.lv * 13) * h; c.l += c.lv * h;
            c.hv += ((hw - c.h) * 90 - c.hv * 7) * h; c.h += c.hv * h;
            c.rv += ((rw - c.r) * 90 - c.rv * 7) * h; c.r += c.rv * h;
        }
        if (Math.abs(c.l) > 1e-3) { turnBone(B.Spine, c.l); turnBone(B.Head, -c.l * 0.7); }
        if (B.Hem && this.sitK < 0.01 && !(this.crouch > 0.01) && Math.abs(c.h) + Math.abs(c.r) > 1e-3) {
            turnBone(B.Hem, c.h * 0.4, c.r * 0.4);
            const p0 = B.Hem.userData.p0; if (p0) B.Hem.position.copy(p0).add(_dip.set(-c.r * 0.13, 0, -c.h * 0.13));
        }
    }

    /** The slope she's walking on (rise over run, along the way she's going), learnt from her own movement: a stair's
     *  ramp, a pit's step. Flat ground (the street) stays 0; standing still keeps the last one. */
    trackSlope(dt, sp, opts) {
        const P = this.obj.position, L = this.slp || (this.slp = { x: P.x, y: P.y, z: P.z });
        const dx = P.x - L.x, dz = P.z - L.z, dh = Math.hypot(dx, dz), dy = P.y - L.y;
        if (opts.air || opts.sit || dh >= 2 || Math.abs(dy) > 0.12) { this.slope = 0; if (this.sdx == null) { this.sdx = 0; this.sdz = 1; } }   // (a jump, a seat, a teleport, a snap up a step: not a slope)
        else if (dh > 0.02) {
            const s = THREE.MathUtils.clamp(dy / dh, -1.2, 1.2), k = Math.min(1, dt * 10);
            this.slope = (this.slope || 0) + (s - (this.slope || 0)) * k;
            this.sdx = dx / dh; this.sdz = dz / dh;
        } else this.slope = (this.slope || 0) * (1 - Math.min(1, dt * 2));      // (standing: it fades back to level)
        if (this.sdx == null) { this.sdx = 0; this.sdz = 1; }
        // (along her facing — the frame the hips are clamped in)
        const y = this.obj.rotation.y;
        this.slopeF = (this.slope || 0) * (Math.sin(y) * this.sdx + Math.cos(y) * this.sdz);
        L.x = P.x; L.y = P.y; L.z = P.z;
    }

    /** How far forward the higher of her thighs is turned (rad, 0 = hanging straight down), in the frame the armature stands in. */
    thighUp() {
        const B = this.bones; let up = 0;
        _gm.copy(this.rig.parent.matrixWorld).invert();
        for (let i = 0; i < 2; i++) {
            _gv.setFromMatrixPosition((i ? B.ShinR : B.ShinL).matrixWorld).applyMatrix4(_gm); _ikG.setFromMatrixPosition((i ? B.ThighR : B.ThighL).matrixWorld).applyMatrix4(_gm);
            up = Math.max(up, Math.atan2(_gv.z - _ikG.z, _ikG.y - _gv.y));
        }
        return Math.min(up, 1.5);
    }

    /** Where an ankle sits when its foot stands at (x, z): her floor (gr, this frame), tilted by the slope she's on. */
    floorY(x, z) {
        const O = this.obj.position;
        // (a place that knows its floor — a room's ramps + steps: person.groundAt(x, z), set by whoever moves her there — exact)
        if (this.groundAt) return this.groundAt(x, z) + (this.gr - O.y);
        return this.gr + (this.slope || 0) * ((x - O.x) * (this.sdx || 0) + (z - O.z) * (this.sdz || 0));
    }

    /** 🦶 THE PLANTED FOOT (ci/lookpass5-feet): a foot that comes down is pinned where it landed — the knee and the hip
     *  reach for it (two-bone IK, the foot keeps its own angle) until the clip lifts it again. Standing, the feet stay
     *  pinned too: a foot the pose wants somewhere else (she turned, she stopped mid-stride) is lifted and put down
     *  there — a small step, never a slide. Off when seated, in the air, or for a model without the bones. */
    plantFeet(dt, G, opts, sp) {
        const B = this.bones, W = this.w, mov = W.walk + W.run, still = sp < 0.15;      // (standing: by her SPEED — the blend to Idle lags behind it)
        const on = !!G && this.sitK < 0.01 && !opts.air && !opts.sit && !!B.ShinL && !!B.ShinR;
        const L = this.lock || (this.lock = [0, 1].map(() => ({ p: new THREE.Vector3(), q: new THREE.Vector3(), on: false, w: 0, arc: 0 })));
        // (she was moved — a room, a car, a teleport, a long time unseen: nothing she stood on is under her any more)
        const P = this.obj.position, lp = this.lockAt || (this.lockAt = { x: P.x, y: P.y, z: P.z });
        if (Math.hypot(P.x - lp.x, P.y - lp.y, P.z - lp.z) > 1.0) for (const k of L) { k.on = false; k.w = 0; }
        lp.x = P.x; lp.y = P.y; lp.z = P.z;
        // (off the ground: the pinned feet let go in ONE frame, and a leg that had been reaching for its spot — she jumped
        //  mid-step, or off a foot she'd just shifted — sprang 25° straight. Where the legs were is kept: poses() eases out of it)
        const H = this.legWas || (this.legWas = { t: 1, q: [0, 1, 2, 3].map(() => new THREE.Quaternion()) });
        if (!on) { H.t = opts.air ? Math.min(1, H.t + dt * 6) : 1; for (const k of L) { k.on = false; k.w = 0; k.up = 0; } return; }
        this.rig.parent.updateWorldMatrix(true, false);          // (her root AND every node between it and the armature: where she is NOW)
        this.ankles(_ank);
        const sc = this.obj.matrixWorld.getMaxScaleOnAxis() || 1, win = W.run > W.walk ? G.runWin : G.walkWin;
        this.gr = _gv.set(0, G.rest, 0).applyMatrix4(this.rig.parent.matrixWorld).y;
        for (let i = 0; i < 2; i++) {
            const k = L[i], foot = i ? B.FootR : B.FootL;
            _gv.setFromMatrixPosition(foot.matrixWorld);                       // where the clip puts it
            // on the ground: walking / running, the clip's own contact window; standing, always
            const ph = (this.cyc + (i ? 0.5 : 0) - win[0] + 1) % 1, stance = still || ph < win[1];
            if (!k.on) {
                if (stance && k.w < 0.05) { k.on = true; k.w = 1; k.arc = 0; k.p.copy(_gv); k.p.y = this.floorY(k.p.x, k.p.z); if (k.up) { k.up = 0; if (BODY.foot !== null) BODY.foot(this, sp, still ? 0.3 : 1); } }      // (put down ON its floor)
            } else {
                const far = Math.hypot(_gv.x - k.p.x, _gv.z - k.p.z) / sc;
                // lifted · stretched too far · standing and the pose wants it elsewhere → let go (standing: a small step)
                _ikH.setFromMatrixPosition((i ? B.ThighR : B.ThighL).matrixWorld);
                const behind = Math.hypot(k.p.x - _ikH.x, k.p.z - _ikH.z) / sc;     // (toe-off: half a leg behind the hip at most)
                const other = L[1 - i];
                if (!stance || far > 0.45 || behind > (W.run > W.walk ? 0.4 : 0.5) * G.leg || (still && far > 0.08 && other.on && other.w > 0.99)) { k.on = false; k.arc = still ? THREE.MathUtils.clamp(far * 0.5, 0.04, 0.08) * sc : 0; k.q.copy(k.p); }
            }
            if (!stance || k.arc) k.up = 1;          // (it left the ground: the next time it's put down is heard)
            if (!k.on) k.w = Math.max(0, k.w - dt * (k.arc ? 7 : 10));
            k.t = k.t || new THREE.Vector3();
            k.t.copy(_gv).lerp(k.on ? k.p : k.q, k.w);
            if (!k.on && k.arc) k.t.y += k.arc * 4 * k.w * (1 - k.w);
            if (!k.on && !k.arc && !still) k.t.y = Math.max(k.t.y, this.floorY(k.t.x, k.t.z) + 0.07 * sc * (1 - k.w));   // (let go walking: it lifts as it goes)
            { const fl = this.floorY(k.t.x, k.t.z); if (k.t.y < fl) k.t.y = fl; }      // (a lowered hip would put a foot under the ground)
            k.swing = !stance && !still ? (ph - win[1]) / (1 - win[1]) : -1;
        }
        // the hips come down as far as a pinned foot needs to stay in reach (a long stride: the back foot) — never up
        let drop = 0;
        for (let i = 0; i < 2; i++) {
            const k = L[i]; if (k.w < 0.005) continue;
            _ikH.setFromMatrixPosition((i ? B.ThighR : B.ThighL).matrixWorld);
            const reach = 0.985 * G.leg * sc, dxz = Math.hypot(k.t.x - _ikH.x, k.t.z - _ikH.z);
            if (dxz < reach) drop = Math.max(drop, (_ikH.y - k.t.y - Math.sqrt(reach * reach - dxz * dxz)) * k.w);
        }
        if (drop > 0) { this.rig.position.y -= Math.min(drop, (W.run > W.walk ? 0.07 : 0.14) * sc) / sc; this.rig.updateMatrixWorld(true); }
        for (let i = 0; i < 2; i++) {
            const k = L[i], foot = i ? B.FootR : B.FootL;
            if (k.w >= 0.005) twoBoneIK(i ? B.ThighR : B.ThighL, i ? B.ShinR : B.ShinL, foot, k.t, sc);
            else {
                // the foot in the air clears the ground: an arc over the swing (the clip's own toe-scuff, the lowered hips)
                foot.updateWorldMatrix(true, false); _gv.setFromMatrixPosition(foot.matrixWorld);
                const fl = this.floorY(_gv.x, _gv.z), lift = k.swing >= 0 ? fl + 0.09 * sc * Math.min(1, mov) * Math.sqrt(Math.sin(Math.PI * THREE.MathUtils.clamp(k.swing * 0.92, 0, 1))) : fl;     // (high through the step, straight down onto the heel)
                if (_gv.y < lift) { _gv.y = lift; twoBoneIK(i ? B.ThighR : B.ThighL, i ? B.ShinR : B.ShinL, foot, _ikG.copy(_gv), sc); }
            }
        }
        H.t = 0; H.q[0].copy(B.ThighL.quaternion); H.q[1].copy(B.ThighR.quaternion); H.q[2].copy(B.ShinL.quaternion); H.q[3].copy(B.ShinR.quaternion);
    }

    /** Her ankles in the frame the armature stands in (model metres): heights + how far forward. */
    ankles(o) {
        const B = this.bones, P = this.rig.parent;
        if (!B.FootL || !B.FootR || !P) { o.lh = o.rh = 0; o.lz = o.rz = 0; return o; }
        this.rig.updateMatrixWorld(true);
        _gm.copy(P.matrixWorld).invert();
        _gv.setFromMatrixPosition(B.FootL.matrixWorld).applyMatrix4(_gm); o.lh = _gv.y; o.lz = _gv.z;
        _gv.setFromMatrixPosition(B.FootR.matrixWorld).applyMatrix4(_gm); o.rh = _gv.y; o.rz = _gv.z;
        return o;
    }

    /** 🦶 The gait table for this model (see GAIT): played through once on this skeleton, then put back as it was. */
    gait() {
        const wc = this.walkA && this.walkA.getClip();
        if (!wc || !this.runA || !this.idle || !this.bones.ThighL || !this.bones.ThighR || !this.bones.FootL) return null;
        let G = GAIT.get(wc);
        if (G) return G;
        G = { rest: 0, leg: 0, walk: [], run: [] };
        const acts = [this.idle, this.walkA, this.runA], wts = acts.map(a => a.getEffectiveWeight()), times = acts.map(a => a.time);
        const keep = this.rig.position.clone(), keepZ = this.rig.rotation.z;
        this.rig.position.copy(this.rigBase); this.rig.rotation.z = 0;
        const only = a => { for (const x of acts) x.setEffectiveWeight(x === a ? 1 : 0); };
        only(this.idle); this.idle.time = 0; this.mixer.update(0);
        const a0 = this.ankles(_ank); G.rest = Math.min(a0.lh, a0.rh);
        { const B = this.bones, P = this.rig.parent; _gm.copy(P.matrixWorld).invert();
          const h = _gv.setFromMatrixPosition(B.ThighL.matrixWorld).applyMatrix4(_gm).clone(), k = new THREE.Vector3().setFromMatrixPosition(B.ShinL.matrixWorld).applyMatrix4(_gm), f = new THREE.Vector3().setFromMatrixPosition(B.FootL.matrixWorld).applyMatrix4(_gm);
          G.leg = h.distanceTo(k) + k.distanceTo(f); }
        const N = 40, S = [];
        for (const [name, act] of [["walk", this.walkA], ["run", this.runA]]) {
            only(act);
            const d = act.getClip().duration;
            for (const k of GAIT_KS) {
                S.length = 0;
                for (let i = 0; i < N; i++) {
                    act.time = i / N * d; this.mixer.update(0);
                    ampThigh(this.bones.ThighL, k); ampThigh(this.bones.ThighR, k);
                    const a = this.ankles(_ank), drop = name === "walk" ? Math.min(a.lh, a.rh) - G.rest : 0;
                    S.push([a.lh - drop, a.lz, a.rh - drop, a.rz]);
                }
                // the foot on the ground: the lower one, near the lowest it gets — how fast it goes back (m a cycle)
                let lo = Infinity; for (const x of S) lo = Math.min(lo, x[0], x[2]);
                let sum = 0, n = 0;
                for (let i = 0; i < N; i++) {
                    const p = S[(i + N - 1) % N], c = S[i], q = S[(i + 1) % N];
                    for (const j of [0, 2]) {
                        const o = 2 - j;
                        const v = -(q[j + 1] - p[j + 1]) / (2 / N);
                        if (c[j] <= c[o] && c[j] < lo + 0.03 && v > 0) { sum += v; n++; }
                    }
                }
                G[name].push(Math.max(0.2, n ? sum / n : 1));
                // (k = 1: WHEN the left foot is on the ground — the longest run of samples where it's the lower one, low,
                //  and going back; the right foot is the same half a cycle on)
                if (k === 1) {
                    const dn = []; for (let i = 0; i < N; i++) { const p = S[(i + N - 1) % N], c = S[i], q = S[(i + 1) % N]; dn.push(c[0] <= c[2] + 0.004 && c[0] < lo + 0.04 && q[1] < p[1]); }
                    let best = [0, 0];
                    for (let i = 0; i < N; i++) { if (!dn[i] || dn[(i + N - 1) % N]) continue; let n2 = 0; while (n2 < N && dn[(i + n2) % N]) n2++; if (n2 > best[1]) best = [i, n2]; }
                    // (a walk is on the ground more than half the time — the clip's own contact is too short and would float
                    //  her between steps; a run keeps a moment in the air)
                    const len = Math.max(best[1] / N, name === "walk" ? 0.56 : 0.3);
                    G[name + "Win"] = [(best[0] / N - (len - best[1] / N) * 0.35 + 1) % 1, len];
                }
            }
        }
        acts.forEach((a, i) => { a.setEffectiveWeight(wts[i]); a.time = times[i]; });
        this.mixer.update(0);
        for (const b of this.driven) b.userData.clip.copy(b.quaternion);
        this.rig.position.copy(keep); this.rig.rotation.z = keepZ;
        GAIT.set(wc, G);
        return G;
    }

    /** The bones' pose after this update — what a socket turn is laid on (handOff stays the same every frame until the
     *  next update, so a far Lulu that skips updates doesn't keep turning). */
    snap() { for (const k of this.socks) (k.b.userData.anim || (k.b.userData.anim = new THREE.Quaternion())).copy(k.b.quaternion); }

    /** The old people.js poses, over the cycles: only the limbs a pose uses are taken over. */
    poses(o, dt = 0) {
        const B = this.bones;
        // 🦘 (ci/lookpass5-jump) the jump pose EASES: in over ~0.2 s on take-off, out over ~0.17 s on landing, and the arms
        // go from up (rising) to out (falling) through the top instead of switching on the sign of her vertical speed
        const air = o.air ? 1 : 0;
        this.airK = THREE.MathUtils.clamp((this.airK || 0) + (air ? dt * 4.5 : -dt * 5.5), 0, 1);   // (a steady ramp: ~0.22 s in, ~0.18 s out)
        if (o.air) this.airU = this.airU == null ? (o.air > 0 ? 1 : 0) : this.airU + ((o.air > 0 ? 1 : 0) - this.airU) * Math.min(1, dt * 7);
        if (this.airK < 0.01) { this.airK = 0; this.airU = null; }
        if (!(o.sit || o.dance || o.cheer || o.wave || o.point || o.stop || o.clap || o.facepalm || o.air || o.talk || o.cuffed || this.airK > 0)) return;
        let legs = null, armL = null, armR = null;
        if (o.sit) { legs = set2(_legs, -1.4, -1.4); armL = set2(_armL, -0.5, 0.06); armR = set2(_armR, -0.5, -0.06); }
        if (o.dance) { const d = Math.cos(Math.PI * this.beat) * this.lead; armL = set2(_armL, -2.4 + d * 0.4, 0.4); armR = set2(_armR, -2.4 - d * 0.4, -0.4); legs = set2(_legs, d * 0.25, -d * 0.25); }
        if (o.cheer) { const c = -2.7 + Math.sin(this.t * 10) * 0.15; armL = set2(_armL, c, 0.25); armR = set2(_armR, c, -0.25); }
        if (o.wave) armR = set2(_armR, -2.6, -0.35 + Math.sin(this.t * 9) * 0.45);
        if (o.point) armR = set2(_armR, -1.5, -0.05);
        if (o.stop) { armL = set2(_armL, -1.55, 0.18); armR = set2(_armR, -1.55, -0.18); }
        if (o.clap) { const c = 0.5 + Math.cos(2 * Math.PI * this.beat) * 0.5; armL = set2(_armL, -1.25, 0.3 - c * 0.5); armR = set2(_armR, -1.25, -(0.3 - c * 0.5)); }
        if (o.facepalm) armR = set2(_armR, -2.55, 0.55);
        if (o.cuffed) { armL = set2(_armL, CUFFED.up, -CUFFED.z); armR = set2(_armR, CUFFED.up, CUFFED.z); }
        let airW = 1;
        if (this.airK > 0 && !o.sit && !o.dance) { const u = this.airU == null ? 0 : this.airU; legs = set2(_legs, -0.95, 0.35); const a = -1.6 - 0.9 * u, z = 0.9 - 0.6 * u; armL = set2(_armL, a, z); armR = set2(_armR, a, -z); airW = this.airK; }
        let knee = 1.4;
        if (o.sit && !o.dance && !o.air) { const f = this.lowSeat(o.seatDrop || 0); legs = set2(_legs, -f.thigh, -f.thigh); knee = f.knee; }
        if (o.sit && legs) { this.lapA = -legs[0]; this.shinA = Math.max(0, this.lapA - knee); } else if (this.sitK < 0.01) { this.lapA = 1.4; this.shinA = 0; }          // (getting up from a low seat: the skirt comes up from where it lay)
        const jw = this.airK > 0 && !o.sit && !o.dance ? airW : 1, jumping = this.airK > 0 && !o.sit && !o.dance;
        if (legs) {
            poseBone(B.ThighL, legs[0], 0, 0, jw); poseBone(B.ThighR, legs[1], 0, 0, jw);
            // knees that bend (the old model had none): a sit folds them, the jump tucks the front one
            poseBone(B.ShinL, o.sit ? knee : jumping ? 1.1 : 0.1, 0, 0, jw); poseBone(B.ShinR, o.sit ? knee : jumping ? 0.4 : 0.1, 0, 0, jw);
            const H = this.legWas;      // (just off the ground: out of where the planted feet had them — plantFeet)
            if (o.air && jumping && H && H.t < 1) { const u = 1 - smooth01(H.t); B.ThighL.quaternion.slerp(H.q[0], u); B.ThighR.quaternion.slerp(H.q[1], u); B.ShinL.quaternion.slerp(H.q[2], u); B.ShinR.quaternion.slerp(H.q[3], u); }
        }
        if (armL) { poseBone(B.UpperArmL, armL[0], armL[1], 0, jw); poseBone(B.ForeArmL, o.cuffed ? CUFFED.fore : o.clap || o.stop ? -0.25 : -0.12, 0, 0, jw); }
        if (armR) { poseBone(B.UpperArmR, armR[0], armR[1], 0, jw); poseBone(B.ForeArmR, o.cuffed ? CUFFED.fore : o.facepalm && !jumping ? -1.2 : o.clap || o.stop ? -0.25 : -0.12, 0, 0, jw); }
        if (o.talk && B.Head) { _q.setFromAxisAngle(_X, Math.sin(this.t * 6) * 0.05); B.Head.quaternion.multiply(_q); }
    }

    /** 🪑 A LOW seat (ci/polish1: the Kollege's tiny chairs, the rug — the room sits her `drop` m lower than a chair):
     *  the old pose kept her thighs level and pushed her feet through the floor. The knees come up instead, shins
     *  upright, the feet on the floor; lower still (on the floor itself) the thighs stop at 2.1 and the feet go forward.
     *  → { thigh, knee } (shared; the turns, a chair's 1.4 / 1.4 at drop 0). */
    lowSeat(drop) {
        if (drop < 0.01) { _low.thigh = _low.knee = 1.4; return _low; }
        if (!this.legLen) {
            const B = this.bones, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), s = new THREE.Vector3();
            this.obj.updateMatrixWorld(true); this.obj.getWorldScale(s);
            const ok = B.ThighL && B.ShinL && B.FootL;
            if (ok) { B.ThighL.getWorldPosition(a); B.ShinL.getWorldPosition(b); B.FootL.getWorldPosition(c); }
            this.legLen = ok ? { T: a.distanceTo(b) / (s.y || 1), S: b.distanceTo(c) / (s.y || 1) } : { T: 0.36, S: 0.355 };
        }
        const { T, S } = this.legLen, c0 = T * Math.cos(1.4) + S;              // (the hip over the floor, on a chair)
        const thigh = Math.min(2.1, Math.acos(THREE.MathUtils.clamp(Math.cos(1.4) - drop / T, -1, 1)));
        const shin = Math.acos(THREE.MathUtils.clamp((c0 - drop - T * Math.cos(thigh)) / S, -1, 1));
        _low.thigh = thigh; _low.knee = thigh - shin; return _low;
    }

    /** A one-shot gesture (act()) on top — people.js' GESTURES, blended in over the first 10 % and out over the last 16 %. */
    gesture() {
        const a = this.action, B = this.bones;
        if (!a) return;
        const k = a.t / a.dur;
        if (k >= 1) return;
        const w = actWeight(a.t, a.dur), g = _g;
        g.armR = g.armL = g.armRz = g.armLz = null; g.lean = g.sway = g.turn = 0;
        a.fn(k, this.t, g, a.low);
        if (this.sitK > 0.5) seatedGesture(g);
        if (g.armR != null || g.armRz != null) poseBone(B.UpperArmR, g.armR != null ? g.armR : 0, g.armRz != null ? g.armRz : -0.06, 0, w);
        if (g.armL != null || g.armLz != null) poseBone(B.UpperArmL, g.armL != null ? g.armL : 0, g.armLz != null ? g.armLz : 0.06, 0, w);
        if (g.armR != null) poseBone(B.ForeArmR, -0.15, 0, 0, w);
        if (g.armL != null) poseBone(B.ForeArmL, -0.15, 0, 0, w);
        turnBone(B.Spine, g.lean * w, g.sway * w, g.turn * w);
        // (eating: the hand really goes to her mouth, a little down and up again with every bite)
        if (a.name === "eat" && this.hand === null) {
            const M = this.mouth || (this.mouth = { x: 0, y: 0, z: 0, w: 0, lean: 0 }), bite = Math.max(0, Math.sin(k * Math.PI * 6 - 0.6));
            this.obj.updateWorldMatrix(true, false);
            this.obj.localToWorld(_hp.set(-0.05, 1.3 + bite * 0.07 - this.low, 0.33 - bite * 0.05));
            M.x = _hp.x; M.y = _hp.y; M.z = _hp.z; M.w = w; this.reachOut(M);
        }
    }

    /** Right before the frame is drawn (index.js): whatever a feature turned / moved on a socket since update() goes to
     *  the real bone (the socket itself goes back to its rest, so what hangs on it isn't turned twice). A turn set once
     *  and left (a cutscene that doesn't call update) keeps holding. */
    handOff() {
        for (const k of this.socks) {
            const s = k.s, base = s.userData.base;
            if (!s.quaternion.equals(base)) { k.req = (k.req || new THREE.Quaternion()).copy(base).invert().multiply(s.quaternion); s.quaternion.copy(base); }
            if (k.name === "Body" && !s.position.equals(s.userData.basePos)) { k.off = (k.off || new THREE.Vector3()).copy(s.position).sub(s.userData.basePos); s.position.copy(s.userData.basePos); }
            const anim = k.b.userData.anim;
            if (k.req && anim) {
                // the socket's frame IS the model frame at rest: the same turn, in the bone's own frame
                const R = k.b.userData.restW;
                _q2.copy(R).invert().multiply(k.req).multiply(R);
                k.b.quaternion.copy(anim).multiply(_q2);
            }
            if (k.off) this.rig.position.copy(this.rigBase).add(k.off).setY(this.rigBase.y + k.off.y - this.low);
        }
    }
}

// ── 👗 THE LAP (ci/polish1) ────────────────────────────────────────────────────────────────────
// Her skirt's hem is skinned 55 % to the thighs, 45 % to the hips: seated, it went only half way and her thighs lay ON
// it. Once per model, in code (no new .glb): a "Lap" bone under the Hips, at the hips, unturned in the model frame —
// and the HIPS' share of every Bottom vertex below the waist moves to it. At rest Lap ≡ Hips, so standing, walking and
// running are bit for bit what they were; update() turns it with the thighs when she sits.
const LAPPED = new WeakSet(), _dip = new THREE.Vector3();
function addLap(template) {
    if (LAPPED.has(template)) return;
    LAPPED.add(template);
    try {
        template.updateMatrixWorld(true);
        const B = {}, meshes = [];
        template.traverse(o => { if (o.isBone) B[o.name] = o; else if (o.isSkinnedMesh) meshes.push(o); });
        if (!B.Hips || !B.ThighL || !B.ThighR || B.Lap || !meshes.length) return;
        const inv = new THREE.Matrix4().copy(template.matrixWorld).invert();
        const a = new THREE.Vector3().setFromMatrixPosition(B.ThighL.matrixWorld), b = new THREE.Vector3().setFromMatrixPosition(B.ThighR.matrixWorld);
        const mid = a.add(b).multiplyScalar(0.5).applyMatrix4(inv);                       // the hips, model frame
        const lap = new THREE.Bone(); lap.name = "Lap";
        const W = new THREE.Matrix4().multiplyMatrices(template.matrixWorld, new THREE.Matrix4().makeTranslation(mid.x, mid.y, mid.z));
        new THREE.Matrix4().copy(B.Hips.matrixWorld).invert().multiply(W).decompose(lap.position, lap.quaternion, lap.scale);
        B.Hips.add(lap); lap.updateMatrixWorld(true);
        // (+ LapL / LapR: the same for the THIGHS' share — a bone on each thigh at its joint, unturned in the model frame;
        //  it rides the thigh exactly, so only the seated flattening (update) ever tells it apart: without it the 55 %
        //  the thighs carry kept its round shape, a ~40 cm tube round the knees — "a shapeless bag")
        const side = (T, name) => {
            const b = new THREE.Bone(); b.name = name;
            const p = new THREE.Vector3().setFromMatrixPosition(T.matrixWorld).applyMatrix4(inv);
            const M = new THREE.Matrix4().multiplyMatrices(template.matrixWorld, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
            new THREE.Matrix4().copy(T.matrixWorld).invert().multiply(M).decompose(b.position, b.quaternion, b.scale);
            T.add(b); b.updateMatrixWorld(true); return b;
        };
        const lapL = side(B.ThighL, "LapL"), lapR = side(B.ThighR, "LapR"), tuckL = side(B.ThighL, "TuckL"), tuckR = side(B.ThighR, "TuckR");          // (Tuck: the thighs themselves, thinner under the cloth)
        // (+ LapF: the hips' share flattened — a child of Lap, so Lap itself only TURNS and HEM below hangs cleanly ·
        //  + Hem: the cloth past the knee, a child of Lap at the knee — seated it turns back the other way, so the skirt
        //  falls from the knees instead of ending in a round disc out in front of them)
        const thighLen = B.ShinL ? new THREE.Vector3().setFromMatrixPosition(B.ShinL.matrixWorld).distanceTo(new THREE.Vector3().setFromMatrixPosition(B.ThighL.matrixWorld)) / (new THREE.Vector3().setFromMatrixScale(template.matrixWorld).y || 1) : 0.36;
        const under = (name, y) => { const b = new THREE.Bone(); b.name = name; b.position.set(0, y, 0); lap.add(b); b.updateMatrixWorld(true); return b; };
        const lapF = under("LapF", 0), lapD = under("LapD", 0), hem = under("Hem", 0);
        { const M = new THREE.Matrix4().multiplyMatrices(template.matrixWorld, new THREE.Matrix4().makeTranslation(mid.x, mid.y - thighLen, mid.z));
          new THREE.Matrix4().copy(lap.matrixWorld).invert().multiply(M).decompose(hem.position, hem.quaternion, hem.scale); hem.updateMatrixWorld(true); }
        const ADD = [lap, lapL, lapR, lapF, hem, lapD, tuckL, tuckR];
        const skels = new Map(), v = new THREE.Vector3();
        for (const m of meshes) {
            const old = m.skeleton; let nw = skels.get(old);
            if (!nw) { nw = new THREE.Skeleton(old.bones.concat(ADD), old.boneInverses.map(x => x.clone()).concat(ADD.map(b => new THREE.Matrix4().copy(b.matrixWorld).invert()))); skels.set(old, nw); }
            m.bind(nw, m.bindMatrix);
            const mat = Array.isArray(m.material) ? m.material[0] : m.material;
            if (mat && mat.name === "Tights") {
                const si = m.geometry.attributes.skinIndex, at = new Map([[nw.bones.indexOf(B.ThighL), nw.bones.indexOf(tuckL)], [nw.bones.indexOf(B.ThighR), nw.bones.indexOf(tuckR)]]);
                for (let i = 0; i < si.count; i++) for (let c = 0; c < 4; c++) { const to = at.get(si.getComponent(i, c)); if (to != null) si.setComponent(i, c, to); }
                si.needsUpdate = true;
            }
            if (!mat || mat.name !== "Bottom") continue;
            const g = m.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
            const hips = nw.bones.indexOf(B.Hips), li = nw.bones.indexOf(lap), toModel = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
            const tl = nw.bones.indexOf(B.ThighL), tr = nw.bones.indexOf(B.ThighR), ll = nw.bones.indexOf(lapL), lr = nw.bones.indexOf(lapR);
            const fi = nw.bones.indexOf(lapF), hi = nw.bones.indexOf(hem), di = nw.bones.indexOf(lapD), kneeY = mid.y - thighLen + 0.015;
            for (let i = 0; i < pos.count; i++) {
                const y = v.fromBufferAttribute(pos, i).applyMatrix4(toModel).y;
                const t = Math.min(1, Math.max(0, (mid.y + 0.1 - y) / 0.14)), k = t * t * (3 - 2 * t);
                if (k <= 0) continue;
                for (let c = 0; c < 4; c++) { const j = si.getComponent(i, c); if (sw.getComponent(i, c) > 0 && (j === tl || j === tr)) si.setComponent(i, c, j === tl ? ll : lr); }
                if (y < kneeY) { for (let c = 0; c < 4; c++) { si.setComponent(i, c, c ? 0 : hi); sw.setComponent(i, c, c ? 0 : 1); } continue; }
                let hs = -1, free = -1;
                for (let c = 0; c < 4; c++) { const w = sw.getComponent(i, c); if (w > 0 && si.getComponent(i, c) === hips) hs = c; else if (w <= 1e-6 && free < 0) free = c; }
                if (hs < 0 || free < 0) continue;
                const wh = sw.getComponent(i, hs);
                sw.setComponent(i, hs, wh * (1 - k)); sw.setComponent(i, free, wh * k); si.setComponent(i, free, fi);
                // (the front's middle — what lies on top between the knees, seated — partly on LapD: the dip)
                const fx = Math.abs(v.x - mid.x), f = v.z > mid.z ? Math.max(0, 1 - fx / 0.11) * k : 0;
                if (f > 0) {
                    let sum = 0, slot = -1;
                    for (let c = 0; c < 4; c++) { const j = si.getComponent(i, c), w = sw.getComponent(i, c); if (w > 0 && (j === fi || j === ll || j === lr)) { sum += w * f; sw.setComponent(i, c, w * (1 - f)); } else if (w <= 1e-6 && slot < 0) slot = c; }
                    if (slot >= 0) { sw.setComponent(i, slot, sum); si.setComponent(i, slot, di); }
                    else for (let c = 0; c < 4; c++) { const j = si.getComponent(i, c); if (j === fi || j === ll || j === lr) sw.setComponent(i, c, sw.getComponent(i, c) / (1 - f)); }
                }
            }
            si.needsUpdate = sw.needsUpdate = true;
        }
    } catch (e) { console.error("[lulu] lap", e); }
}

/** skClone gives EVERY skinned part (~11) its own copy of the one skeleton: 11 × the bone maths and 11 bone textures sent to
 *  the graphics card a frame. The parts that shared a skeleton in the model share one here too. */
function oneSkeleton(template, obj) {
    const src = [], by = new Map(); let i = 0;
    template.traverse(o => { if (o.isSkinnedMesh) src.push(o.skeleton); });
    obj.traverse(o => {
        if (!o.isSkinnedMesh) return;
        const s = src[i++], k = by.get(s);
        if (k) o.bind(k, o.bindMatrix); else by.set(s, o.skeleton);
    });
}
/** She's gone for good (off the scene): her bone texture goes too, and the new Lulu (doll.js) lets go of what she wore (geometries + the old one's materials are shared, they stay). */
export function freeSkeleton(obj) { if (!obj) return; if (obj.userData.doll) obj.userData.doll.free(); obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); }
/** A skinned Lulu: cloned with her skeleton, recoloured, given the sockets, dressed, wrapped. */
export function lookPerson(template, clips, { colors = null, scale = 1, outfit, doll = false } = {}, dresser = null) {          // (doll: the new Lulu, newlulu.js: one mesh that throws its own shadow, a skirt with bones of its own)
    if (!doll) addLap(template);
    const obj = skClone(template);
    oneSkeleton(template, obj);
    obj.scale.setScalar(1);
    if (colors) obj.traverse(o => {
        if (!o.isMesh) return;
        const hex = colors[o.material.name];
        if (!hex) return;
        const key = o.material.uuid + hex;
        let m = matCache.get(key);
        if (!m) { m = o.material.clone(); m.color.set(hex); matCache.set(key, m); }
        o.material = m;
    });
    obj.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert();
    obj.traverse(o => {
        if (!o.isBone) return;
        o.userData.rest = o.quaternion.clone();
        const w = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
        o.userData.restW = new THREE.Quaternion().setFromRotationMatrix(w);
    });
    // the sockets (see the top): each at the old node's pivot, unrotated in the model frame, riding its bone
    const B = {}; obj.traverse(o => { if (o.isBone) B[o.name] = o; });
    for (const [name, [rides, , at]] of Object.entries(SOCKETS)) {
        const bone = B[rides];
        if (!bone) continue;
        const s = new THREE.Object3D();
        s.name = name;
        const target = new THREE.Matrix4().makeTranslation(at[0], at[1], at[2]);
        const loc = new THREE.Matrix4().multiplyMatrices(new THREE.Matrix4().multiplyMatrices(inv, bone.matrixWorld).invert(), target);
        loc.decompose(s.position, s.quaternion, s.scale);
        bone.add(s);
    }
    obj.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; o.frustumCulled = false; } });
    const shadow = doll ? null : shadowCaster(template, obj);
    obj.scale.setScalar(scale);
    if (dresser && outfit !== false && !(colors && colors.Top)) { try { dresser(obj, outfit); } catch (e) { console.error("[lulu] dress", e); } }
    const p = new LookPerson(obj, clips);
    p.shadow = shadow;
    return p;
}

// ── her shadow in ONE draw ────────────────────────────────────────────────────────────────────────────────────────
// Her model is ~11 skinned parts (one per material); casting each would be 11 shadow draws a person (today's people
// share ONE batched shadow draw — lod.js — which can't bend with a skeleton). So every skinned Lulu gets one extra,
// shadow-only skinned mesh: all her parts merged (positions + skin weights only). Its material is INVISIBLE, so no
// camera draws it — except during the shadow pass, when index.js turns it visible (it wraps renderer.shadowMap.render;
// three.js tests a shadow caster's layers against the MAIN camera, so a layer trick can't do this). 11 → 1 shadow draw a person.
const SHADOW_GEO = new WeakMap();
export const SHADOW_MAT = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
SHADOW_MAT.visible = false; SHADOW_MAT.userData.shadowOnly = true;
function shadowCaster(template, obj) {
    const parts = [];
    obj.traverse(o => { if (o.isSkinnedMesh) parts.push(o); });
    if (!parts.length) return null;
    let g = SHADOW_GEO.get(template);
    if (!g) {
        const gs = parts.map(m => {
            const x = new THREE.BufferGeometry();
            for (const k of ["position", "skinIndex", "skinWeight"]) x.setAttribute(k, m.geometry.attributes[k]);
            if (m.geometry.index) x.setIndex(m.geometry.index);
            return x;
        });
        try { const all = mergeGeometries(gs, false); g = all && thin(all, 0.045, { by: "bone" }); if (all) all.dispose(); } catch (e) { g = null; }      // (a dot of the shadow map is 0.045 m at best: 6,700 triangles → 2,000)
        SHADOW_GEO.set(template, g || false);
    }
    if (!g) { for (const m of parts) m.castShadow = true; return null; }      // (couldn't merge: each part casts, as before)
    const first = parts[0];
    const sm = new THREE.SkinnedMesh(g, SHADOW_MAT);
    sm.name = "LookShadow";
    sm.position.copy(first.position); sm.quaternion.copy(first.quaternion); sm.scale.copy(first.scale);
    sm.bind(first.skeleton, first.bindMatrix);
    sm.castShadow = true; sm.receiveShadow = false; sm.frustumCulled = false;
    first.parent.add(sm);
    return sm;
}
export { GESTURES };
