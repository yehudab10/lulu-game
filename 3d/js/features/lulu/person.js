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
import { clone as skClone } from "three/addons/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Person, GESTURES, seatedGesture } from "../../core/people.js";
import { ctx } from "../../core/ctx.js";

const WALK = 3.4, RUN = 7.6;                     // features/foot's walking and running speeds (m/s)
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
const matCache = new Map(), _X = new THREE.Vector3(1, 0, 0), _p = new THREE.Vector3(), _s = new THREE.Sphere(), _f = new THREE.Frustum();
const _g = { armR: null, armL: null, armRz: null, armLz: null, lean: 0, sway: 0, turn: 0 };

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
        this.lastYaw = null; this.bank = 0; this.sitK = 0;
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
        if (this.onUpdate) this.onUpdate(this);
        // a fresh frame for the sockets, as people.js' update() puts its limbs back before a feature's post() turns them
        for (const k of this.socks) { k.s.quaternion.copy(k.s.userData.base); k.s.position.copy(k.s.userData.basePos); k.req = null; k.off = null; }
        // (animation LOD: a far or off-screen person saves the skinning work; the time it skipped is caught up at once)
        const n = this.every();
        this.skipT += dt;
        if (this.action) { this.action.t += dt; if (this.action.t >= this.action.dur) this.action = null; }
        if (n === 0 || ++this.skipN < n) return;
        dt = Math.min(this.skipT, 0.25); this.skipT = 0; this.skipN = 0;
        this.t += dt;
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
        const sw = W.walk + W.run || 1;
        const rateW = THREE.MathUtils.clamp(sp / 2.6, 0.55, 1.6) / wd, rateR = THREE.MathUtils.clamp(sp / 7.0, 0.7, 1.3) / rd;
        this.cyc = (this.cyc + dt * (rateW * W.walk + rateR * W.run) / sw) % 1;
        if (this.walkA) { this.walkA.time = this.cyc * wd; this.walkA.setEffectiveWeight(W.walk); }
        if (this.runA) { this.runA.time = this.cyc * rd; this.runA.setEffectiveWeight(W.run); }
        if (this.idle) this.idle.setEffectiveWeight(W.idle);
        this.mixer.update(dt);

        // a lean into turns (from how fast she's turning × how fast she's going)
        const yaw = this.obj.rotation.y;
        let dy = this.lastYaw == null ? 0 : yaw - this.lastYaw;
        while (dy > Math.PI) dy -= Math.PI * 2;
        while (dy < -Math.PI) dy += Math.PI * 2;
        this.lastYaw = yaw;
        const want = THREE.MathUtils.clamp(-(dy / Math.max(dt, 1e-3)) * sp * 0.035, -0.22, 0.22);
        this.bank += (want - this.bank) * Math.min(1, dt * 8);
        this.rig.rotation.z = this.bank;
        this.sitK += ((opts.sit ? 1 : 0) - this.sitK) * Math.min(1, dt * 10);
        this.rig.position.copy(this.rigBase);
        this.rig.position.y -= 0.35 * this.sitK;

        this.poses(opts, dt);
        // 👗 the lap (addLap, below): seated, her skirt goes over her thighs with them, lies flat on them and reaches a
        // little past the knee; standing / walking the Lap bone is the Hips' own — nothing changes
        if (this.bones.Lap) {
            const L = this.bones.Lap, k = this.sitK, a = (this.lapA || 1.4) * k; poseBone(L, -a);
            // (flattened, and lifted two fingers' width — straight up, in their turned frame — so the knees stay under it)
            for (const n of ["LapF", "LapL", "LapR", "LapD"]) {
                const b = this.bones[n]; if (!b) continue;
                const p0 = b.userData.p0 || (b.userData.p0 = b.position.clone());
                b.scale.set(1 - 0.25 * k, 1, 1 - 0.62 * k);
                b.position.set(0, Math.cos(a), Math.sin(a)).multiplyScalar(0.05 * k).add(p0);
            }
            // (the dip between the knees: the middle of the cloth on top sinks a little — straight down)
            const D = this.bones.LapD; if (D) D.position.add(_dip.set(0, -Math.cos(a), -Math.sin(a)).multiplyScalar(0.075 * k));
            // (past the knee: turned back to hang straight down, a little in at the sides and front-to-back)
            // (… and out in front of the shins, a hand forward of the knees)
            const H = this.bones.Hem;
            if (H) { const p0 = H.userData.p0 || (H.userData.p0 = H.position.clone()); poseBone(H, a); H.scale.set(1 - 0.28 * k, 1 + 0.4 * k, 1 - 0.42 * k);
                     H.position.set(0, -Math.sin(a), Math.cos(a)).multiplyScalar(0.06 * k).add(p0).add(_dip.set(0, Math.cos(a), Math.sin(a)).multiplyScalar(0.05 * k)); }
        }
        this.gesture();
        this.snap();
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
        if (!(o.sit || o.dance || o.cheer || o.wave || o.point || o.stop || o.clap || o.facepalm || o.air || o.talk || this.airK > 0)) return;
        let legs = null, armL = null, armR = null;
        if (o.sit) { legs = [-1.4, -1.4]; armL = [-0.5, 0.06]; armR = [-0.5, -0.06]; }
        if (o.dance) { const d = Math.sin(this.t * 7); armL = [-2.4 + d * 0.4, 0.4]; armR = [-2.4 - d * 0.4, -0.4]; legs = [d * 0.25, -d * 0.25]; }
        if (o.cheer) { const c = -2.7 + Math.sin(this.t * 10) * 0.15; armL = [c, 0.25]; armR = [c, -0.25]; }
        if (o.wave) armR = [-2.6, -0.35 + Math.sin(this.t * 9) * 0.45];
        if (o.point) armR = [-1.5, -0.05];
        if (o.stop) { armL = [-1.55, 0.18]; armR = [-1.55, -0.18]; }
        if (o.clap) { const c = 0.5 + Math.sin(this.t * 15) * 0.5; armL = [-1.25, 0.3 - c * 0.5]; armR = [-1.25, -(0.3 - c * 0.5)]; }
        if (o.facepalm) armR = [-2.55, 0.55];
        let airW = 1;
        if (this.airK > 0 && !o.sit && !o.dance) { const u = this.airU == null ? 0 : this.airU; legs = [-0.95, 0.35]; const a = -1.6 - 0.9 * u, z = 0.9 - 0.6 * u; armL = [a, z]; armR = [a, -z]; airW = this.airK; }
        let knee = 1.4;
        if (o.sit && !o.dance && !o.air) { const f = this.lowSeat(o.seatDrop || 0); legs = [-f.thigh, -f.thigh]; knee = f.knee; }
        this.lapA = o.sit && legs ? -legs[0] : 1.4;
        const jw = this.airK > 0 && !o.sit && !o.dance ? airW : 1, jumping = this.airK > 0 && !o.sit && !o.dance;
        if (legs) {
            poseBone(B.ThighL, legs[0], 0, 0, jw); poseBone(B.ThighR, legs[1], 0, 0, jw);
            // knees that bend (the old model had none): a sit folds them, the jump tucks the front one
            poseBone(B.ShinL, o.sit ? knee : jumping ? 1.1 : 0.1, 0, 0, jw); poseBone(B.ShinR, o.sit ? knee : jumping ? 0.4 : 0.1, 0, 0, jw);
        }
        if (armL) { poseBone(B.UpperArmL, armL[0], armL[1], 0, jw); poseBone(B.ForeArmL, o.clap || o.stop ? -0.25 : -0.12, 0, 0, jw); }
        if (armR) { poseBone(B.UpperArmR, armR[0], armR[1], 0, jw); poseBone(B.ForeArmR, o.facepalm && !jumping ? -1.2 : o.clap || o.stop ? -0.25 : -0.12, 0, 0, jw); }
        if (o.talk && B.Head) { _q.setFromAxisAngle(_X, Math.sin(this.t * 6) * 0.05); B.Head.quaternion.multiply(_q); }
    }

    /** 🪑 A LOW seat (ci/polish1: the Kollege's tiny chairs, the rug — the room sits her `drop` m lower than a chair):
     *  the old pose kept her thighs level and pushed her feet through the floor. The knees come up instead, shins
     *  upright, the feet on the floor; lower still (on the floor itself) the thighs stop at 2.1 and the feet go forward.
     *  → { thigh, knee } (the turns, a chair's 1.4 / 1.4 at drop 0). */
    lowSeat(drop) {
        if (drop < 0.01) return { thigh: 1.4, knee: 1.4 };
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
        return { thigh, knee: thigh - shin };
    }

    /** A one-shot gesture (act()) on top — people.js' GESTURES, blended in over the first 10 % and out over the last 16 %. */
    gesture() {
        const a = this.action, B = this.bones;
        if (!a) return;
        const k = a.t / a.dur;
        if (k >= 1) return;
        const w = Math.min(1, k / 0.1, (1 - k) / 0.16), g = _g;
        g.armR = g.armL = g.armRz = g.armLz = null; g.lean = g.sway = g.turn = 0;
        a.fn(k, this.t, g);
        if (this.sitK > 0.5) seatedGesture(g);
        if (g.armR != null || g.armRz != null) poseBone(B.UpperArmR, g.armR != null ? g.armR : 0, g.armRz != null ? g.armRz : -0.06, 0, w);
        if (g.armL != null || g.armLz != null) poseBone(B.UpperArmL, g.armL != null ? g.armL : 0, g.armLz != null ? g.armLz : 0.06, 0, w);
        if (g.armR != null) poseBone(B.ForeArmR, -0.15, 0, 0, w);
        if (g.armL != null) poseBone(B.ForeArmL, -0.15, 0, 0, w);
        turnBone(B.Spine, g.lean * w, g.sway * w, g.turn * w);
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
            if (k.off) this.rig.position.copy(this.rigBase).add(k.off).setY(this.rigBase.y + k.off.y - 0.35 * this.sitK);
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
        const lapL = side(B.ThighL, "LapL"), lapR = side(B.ThighR, "LapR");
        // (+ LapF: the hips' share flattened — a child of Lap, so Lap itself only TURNS and HEM below hangs cleanly ·
        //  + Hem: the cloth past the knee, a child of Lap at the knee — seated it turns back the other way, so the skirt
        //  falls from the knees instead of ending in a round disc out in front of them)
        const thighLen = B.ShinL ? new THREE.Vector3().setFromMatrixPosition(B.ShinL.matrixWorld).distanceTo(new THREE.Vector3().setFromMatrixPosition(B.ThighL.matrixWorld)) / (new THREE.Vector3().setFromMatrixScale(template.matrixWorld).y || 1) : 0.36;
        const under = (name, y) => { const b = new THREE.Bone(); b.name = name; b.position.set(0, y, 0); lap.add(b); b.updateMatrixWorld(true); return b; };
        const lapF = under("LapF", 0), lapD = under("LapD", 0), hem = under("Hem", 0);
        { const M = new THREE.Matrix4().multiplyMatrices(template.matrixWorld, new THREE.Matrix4().makeTranslation(mid.x, mid.y - thighLen, mid.z));
          new THREE.Matrix4().copy(lap.matrixWorld).invert().multiply(M).decompose(hem.position, hem.quaternion, hem.scale); hem.updateMatrixWorld(true); }
        const ADD = [lap, lapL, lapR, lapF, hem, lapD];
        const skels = new Map(), v = new THREE.Vector3();
        for (const m of meshes) {
            const old = m.skeleton; let nw = skels.get(old);
            if (!nw) { nw = new THREE.Skeleton(old.bones.concat(ADD), old.boneInverses.map(x => x.clone()).concat(ADD.map(b => new THREE.Matrix4().copy(b.matrixWorld).invert()))); skels.set(old, nw); }
            m.bind(nw, m.bindMatrix);
            const mat = Array.isArray(m.material) ? m.material[0] : m.material;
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

/** A skinned Lulu: cloned with her skeleton, recoloured, given the sockets, dressed, wrapped. */
export function lookPerson(template, clips, { colors = null, scale = 1, outfit } = {}, dresser = null) {
    addLap(template);
    const obj = skClone(template);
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
    const shadow = shadowCaster(template, obj);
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
SHADOW_MAT.visible = false;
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
        try { g = mergeGeometries(gs, false); } catch (e) { g = null; }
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
