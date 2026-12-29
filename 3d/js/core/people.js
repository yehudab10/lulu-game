// People: runtime animation for the characters built by 3d/blender/lib_people.py.
// (The poses double as the party's emotes — features/party/emotes.js — so a new one shows on friends' puppets too.)
//
// Every person .glb has a root with these parts (origin = the joint):
//   Body (torso + head, baked) · Arm_L / Arm_R (pivot at the shoulder)
//   Leg_L / Leg_R (pivot at the hip)  — the person faces +Z in three.js.
//
//   const bubbe = spawnPerson("bubbe2", { scale: 1 });   // clone of models.bubbe2
//   scene.add(bubbe.obj);
//   bubbe.update(dt, { walk: speed_m_s, wave: true, talk: true, cheer: false, sit: false });
import * as THREE from "three";
import { BODY, handsOf, clapped, SAT } from "./bodysound.js";
import { groove } from "../beats.js";
import { models, cloneWithColors, findNodes } from "../models.js";
import { shadowBatch } from "../lod.js";
import { oneDraw } from "./onedraw.js";
import { ctx } from "./ctx.js";
import { SeatedSkirt } from "./lap.js";
import { IDLES, IDLE, LIVE as IDLE_LIVE, ROLE_LOOPS, nextIdle, idleFar, h01 } from "./idles.js";

const PARTS = ["Arm_L", "Arm_R", "Leg_L", "Leg_R", "Body", "Head"];
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _lq = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
const ARMS = ["Arm_L", "Arm_R"];

// ── 🎞️ FROM ONE POSE INTO THE NEXT (ci/glowup2) ───────────────────────────
// Sitting, waving, pointing, talking with the hands… used to switch on and off within one frame, for everyone. Now a pose
// change keeps where the limbs really were and lets that difference fade (so what moves inside a pose is never slowed):
// an arm in ~0.24 s, a sit / a stand in SIT_S with the weight going forward over the feet first. STRAIGHT into the pose, as
// before: the first update, someone put somewhere else in one frame (a room built with people seated, a cut: jumped()), another
// parent, and update(0, pose) — "be in this pose now" (a pose laid over the frame's own update, or someone posed once and left).
// Someone posed once with a real dt would stop half-way: pose them with 0. No allocations a frame.
export const SIT_S = 0.42, POSE_S = 0.24;
/** Which pose the options ask for (a number: compare, never read). The jump eases by itself; a walk is no pose. */
export const poseKey = o => (o.sit ? 1 : 0) | (o.dance ? 2 : 0) | (o.cheer ? 4 : 0) | (o.wave ? 8 : 0) | (o.point ? 16 : 0) | (o.stop ? 32 : 0) | (o.clap ? 64 : 0) | (o.facepalm ? 128 : 0) | (o.talk ? 256 : 0) | (o.lie ? 512 : 0) | (o.cuffed ? 1024 : 0);
/** 🚶 The whole-body walk (ci/glowup6); ?bodywalk=0 = the legs and arms alone, as before. */
export const WALK = { on: !(typeof location !== "undefined" && /[?&]bodywalk=0\b/.test(location.search)) };
/** poseKey's bits. */
const SIT = 1, DANCE = 2, CHEER = 4, WAVE = 8, POINT = 16, STOP = 32, CLAP = 64, FACEPALM = 128, TALK = 256, CUFFS = 1024;
export const WALKS = 2048;          // (people.js' own legs switch between standing and a stride: that eases too; the skinned Lulu blends her cycles)
/** Moved further in one frame than legs could take her (a teleport, a seat she's put into, a new parent)? Remembers where she is. */
export function jumped(F, obj, dt) {
    const P = obj.position, up = obj.parent ? obj.parent.id : 0, d = Math.abs(P.x - F.x) + Math.abs(P.z - F.z);
    const j = F.key < 0 || up !== F.up || d > 0.2 + 12 * dt;
    F.x = P.x; F.z = P.z; F.up = up;
    return j;
}
/** 👣 How fast the legs go round at `walk` m/s so that the foot on the ground stands still under her: a step is twice the leg times the sine of the
 *  swing. (It was one line for everybody: children slid along, a stroll skated by a fifth.) ?steps=0 = that line. */
const STEPS = !(typeof location !== "undefined" && /[?&]steps=0\b/.test(location.search));
export const stepRate = (walk, swing, leg) => (STEPS && leg > 0.1 ? Math.max(1.6, Math.min(17, Math.PI * walk / (2 * leg * Math.sin(swing)))) : 2.2 + walk * 2.4);
/** …and at an even pace, turning round only at the ends of a step (a plain sine raced through the middle: the foot slid there by half). −1…1 */
export const stride = ph => (STEPS ? Math.asin(0.993 * Math.sin(ph)) / 1.4524 : Math.sin(ph));
/** How far the hips are down (m) when a sit is `s` of the way (0…1, the thighs' share of their turn): the feet stay on the floor. */
export const sitDrop = s => (s <= 0 ? 0 : s >= 1 ? 0.35 : 0.35 * (1 - Math.cos(1.4 * s)) / 0.830033);
export const smooth01 = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
/** How much of a gesture shows at time t of dur: in over 0.13 s, out over 0.2 s (shorter ones: a third each). */
export const actWeight = (t, dur) => smooth01(Math.min(1, t / Math.min(0.13, dur / 3), (dur - t) / Math.min(0.2, dur / 3)));

/** 🔗 Hands together in front of her (`cuffed: true`, walking or standing): where the wrists meet (`at`, the rings 7 cm either
 *  side). `arm` / `z`: a straight arm; `up` / `fore`: the skinned Lulu's upper arm + elbow. Measured on both rigs (posemotion). */
export const CUFFED = { arm: -0.42, z: 0.3, up: -0.2, fore: -0.35, at: [0, 0.86, 0.2] };

// ── one-shot GESTURES (person.act(name)) ─────────────────────────────────
// A short gesture played ON TOP of whatever update() is asked for (walking, standing, a room's pose): using the thing
// in her hand (features/houseitems, features/homes), a reaction (a bonked cop sees stars). Each is fn(k, t, g): k = 0..1
// through the gesture, t = the person's clock; it writes what it wants into g — armR / armL (− = forward and up,
// −π = straight up), armRz / armLz (the right arm: − = out to her side, + = across her body; the left arm mirrored),
// lean (+ = forward), sway (side to side), turn (twist). A part it leaves alone keeps doing what it was doing.
const lerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export const GESTURES = {
    // overhead and DOWN (a frying pan, a rolling pin): the hit lands at `beat`
    swing: { dur: 0.6, beat: 0.33, fn(k, t, g) {
        if (k < 0.4) { const u = ease(k / 0.4); g.armR = lerp(-0.5, -3.1, u); g.lean = -0.16 * u; }
        else if (k < 0.56) { const u = (k - 0.4) / 0.16; g.armR = lerp(-3.1, -0.7, u * u); g.lean = lerp(-0.16, 0.32, u); }
        else { const u = (k - 0.56) / 0.44; g.armR = -0.7 - Math.sin(u * Math.PI) * 0.3 * (1 - u); g.lean = 0.32 * (1 - ease(u)); }
        g.armRz = -0.04;
    } },
    // a wide sideways swat (a pillow)
    swat: { dur: 0.6, beat: 0.3, fn(k, t, g) {
        g.armR = -1.45;
        if (k < 0.38) { const u = ease(k / 0.38); g.armRz = lerp(-0.1, -1.25, u); g.turn = -0.35 * u; }
        else if (k < 0.58) { const u = (k - 0.38) / 0.2; g.armRz = lerp(-1.25, 0.75, u * u); g.turn = lerp(-0.35, 0.45, u); }
        else { const u = (k - 0.58) / 0.42; g.armRz = 0.75 * (1 - ease(u)); g.turn = 0.45 * (1 - ease(u)); }
        g.lean = 0.1;
    } },
    // arm straight out, a little recoil (a spray bottle, the seltzer, the pepper spray)
    spray: { dur: 0.95, beat: 0.15, fn(k, t, g) { g.armR = -1.5 + Math.sin(t * 46) * 0.035; g.armRz = -0.03; g.lean = -0.06; } },
    // two hands on something that kicks (the leaf blower)
    blow: { dur: 1.25, beat: 0.15, fn(k, t, g) {
        const j = Math.sin(t * 52) * 0.04;
        g.armR = -1.3 + j; g.armL = -1.2 - j; g.armRz = 0.28; g.armLz = -0.3; g.lean = -0.14 + j * 0.5; g.sway = Math.sin(t * 9) * 0.03;
    } },
    // hand to her mouth, three bites
    eat: { dur: 1.35, beat: 0.3, fn(k, t, g) {
        const bite = Math.max(0, Math.sin(k * Math.PI * 6 - 0.6));
        g.armR = -2.2 + bite * 0.12; g.armRz = 0.62; g.lean = 0.05 + bite * 0.1;
    } },
    // holds it out to someone
    give: { dur: 0.9, beat: 0.32, fn(k, t, g) { const u = ease(k / 0.3); g.armR = lerp(-0.4, -1.5, u); g.armRz = -0.02; g.lean = 0.2 * u; } },
    // an overarm throw: back behind her head, then forward — let go at `beat`
    toss: { dur: 0.62, beat: 0.3, fn(k, t, g) {
        if (k < 0.36) { const u = ease(k / 0.36); g.armR = lerp(-0.6, -3.55, u); g.lean = -0.2 * u; g.turn = -0.25 * u; }
        else if (k < 0.54) { const u = (k - 0.36) / 0.18; g.armR = lerp(-3.55, -1.15, u); g.lean = lerp(-0.2, 0.3, u); g.turn = lerp(-0.25, 0.2, u); }
        else { const u = ease((k - 0.54) / 0.46); g.armR = lerp(-1.15, -0.5, u); g.lean = 0.3 * (1 - u); g.turn = 0.2 * (1 - u); }
        g.armRz = -0.1;
    } },
    // bends and sets it down
    place: { dur: 0.75, beat: 0.36, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.9) * Math.PI); g.lean = 0.55 * u; g.armR = -0.75 * u; g.armL = -0.3 * u; } },
    // up to her head (a lampshade, a hat, a pan)
    wear: { dur: 0.75, beat: 0.36, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.92) * Math.PI); g.armR = lerp(-0.4, -2.95, ease(u)); g.armRz = 0.34 * u; g.lean = -0.04 * u; } },
    // held up high: "behold"
    show: { dur: 1.35, beat: 0.3, fn(k, t, g) { g.armR = -3.02 + Math.sin(t * 5) * 0.05; g.armRz = -0.14; g.armL = 0.25; g.armLz = 0.5; g.lean = -0.09; g.sway = Math.sin(t * 5) * 0.04; } },
    // two hands, side to side, twice (a broom)
    sweep: { dur: 1.15, beat: 0.28, fn(k, t, g) {
        const w = Math.sin(k * Math.PI * 4);
        g.armR = -0.9; g.armL = -0.8; g.armRz = 0.18 + w * 0.5; g.armLz = -0.2 + w * 0.5; g.lean = 0.24; g.turn = w * 0.3; g.sway = w * 0.07;
    } },
    // both hands, a squeeze or two (the rubber chicken)
    squeeze: { dur: 0.7, beat: 0.16, fn(k, t, g) { const c = Math.abs(Math.sin(k * Math.PI * 2)); g.armR = g.armL = -1.3; g.armRz = 0.2 + c * 0.3; g.armLz = -0.2 - c * 0.3; g.lean = 0.06 * c; } },
    // arm straight out to a slot / a button at chest height, held there (a mailbox, an ATM, a lift button, a vending slot)
    reach: { dur: 0.8, beat: 0.35, fn(k, t, g) { const u = ease(k / 0.35); g.armR = lerp(-0.3, -1.35, u); g.armRz = -0.03; g.lean = 0.12 * u; } },
    // ── a hand in somebody's till (features/robbery/tillplay.js) ── over the counter on one arm, the other down in the drawer
    lurk: { dur: 1.2, beat: 0.2, fn(k, t, g) { const u = ease(k * 8); g.lean = 0.42 * u; g.armR = -1.25 * u + Math.sin(t * 9) * 0.03; g.armRz = 0.1 * u; g.armL = -0.95 * u; g.armLz = -0.12 * u; g.sway = Math.sin(t * 2.6) * 0.02; } },
    // …a fistful: down, scrabble, up and into the bag
    rummage: { dur: 0.42, beat: 0.45, fn(k, t, g) { const d = Math.sin(Math.min(1, k / 0.6) * Math.PI); g.lean = 0.42 + 0.14 * d; g.armR = k < 0.6 ? -1.25 + 0.3 * d + Math.sin(t * 60) * 0.06 : lerp(-1.25, 0.1, (k - 0.6) / 0.4); g.armRz = k < 0.6 ? 0.1 : -0.2; g.armL = -0.95; g.armLz = -0.12; } },
    // both hands at a lock, small and busy, an ear to the door
    fiddle: { dur: 1.2, beat: 0.2, fn(k, t, g) { const u = ease(k * 6); g.armR = -1.3 * u + Math.sin(t * 17) * 0.05; g.armL = -1.2 * u + Math.sin(t * 13) * 0.05; g.armRz = 0.3 * u; g.armLz = -0.32 * u; g.lean = 0.2 * u; g.turn = 0.14 * u; } },
    // hands behind her back, up on her toes, looking at the ceiling: nobody is doing anything here
    innocent: { dur: 1.2, beat: 0.15, fn(k, t, g) { const u = ease(k * 7); g.armR = 0.5 * u; g.armL = 0.5 * u; g.armRz = 0.3 * u; g.armLz = -0.3 * u; g.lean = -0.1 * u; g.sway = Math.sin(t * 5) * 0.07 * u; g.turn = Math.sin(t * 2.5) * 0.12 * u; } },
    // down, under whatever is coming
    duck: { dur: 0.7, beat: 0.1, fn(k, t, g) { const u = k < 0.2 ? ease(k / 0.2) : k > 0.7 ? 1 - ease((k - 0.7) / 0.3) : 1; g.lean = 0.85 * u; g.armR = g.armL = -2.5 * u; g.armRz = 0.5 * u; g.armLz = -0.5 * u; } },
    // leaning on something at her side (a fence, a lamp post, a counter): weight over, the near arm resting on it, the
    // other hand on her hip — `dur` holds it longer
    lean: { dur: 1.6, beat: 0.25, fn(k, t, g) { const u = ease(k / 0.25); g.sway = -0.14 * u; g.armR = -0.55 * u; g.armRz = -0.62 * u; g.armL = 0.15 * u; g.armLz = 0.55 * u; g.lean = 0.04 * u; } },
    // ── reactions (whoever it was used on) ──
    flinch: { dur: 0.75, beat: 0, fn(k, t, g) { const u = 1 - ease(k); g.armR = g.armL = -2.35; g.armRz = 0.42; g.armLz = -0.42; g.lean = -0.34 * u; } },
    dizzy: { dur: 1.8, beat: 0, fn(k, t, g) { g.sway = Math.sin(t * 6.5) * 0.24; g.lean = Math.cos(t * 5) * 0.1; g.armR = -0.5 + Math.sin(t * 7) * 0.3; g.armL = -0.5 - Math.sin(t * 7) * 0.3; g.armRz = -0.55; g.armLz = 0.55; } },
    thanks: { dur: 0.9, beat: 0, fn(k, t, g) { g.armR = g.armL = -1.35; g.armRz = 0.3; g.armLz = -0.3; g.lean = 0.12 * Math.sin(k * Math.PI); } },
    // ── a line's *stage direction* played instead of written (core/showit.js › VERBS): big enough to read on a phone ──
    wave: { dur: 1.25, beat: 0.2, fn(k, t, g) { const u = ease(k / 0.18); g.armR = lerp(-0.3, -2.75, u); g.armRz = -0.3 + Math.sin(k * Math.PI * 7) * 0.5 * u; g.sway = 0.05 * u; } },
    shrug: { dur: 1.0, beat: 0.3, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.85) * Math.PI); g.armR = g.armL = -0.55 * u; g.armRz = -0.85 * u; g.armLz = 0.85 * u; g.lean = -0.08 * u; g.sway = 0.06 * u; } },
    nod: { dur: 0.9, beat: 0.2, fn(k, t, g) { g.lean = Math.abs(Math.sin(k * Math.PI * 3)) * 0.2 * (1 - k * 0.5); } },
    no: { dur: 0.95, beat: 0.2, fn(k, t, g) { g.turn = Math.sin(k * Math.PI * 5) * 0.32 * (1 - k * 0.6); g.armR = -0.35; g.armRz = -0.35; g.armL = -0.35; g.armLz = 0.35; } },
    bow: { dur: 1.2, beat: 0.4, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.9) * Math.PI); g.lean = 0.7 * u; g.armR = -0.2 * u; g.armRz = 0.5 * u; g.armL = 0.25 * u; g.armLz = 0.4 * u; } },
    hop: { dur: 0.85, beat: 0.25, fn(k, t, g) { const b = Math.abs(Math.sin(k * Math.PI * 2)); g.armR = g.armL = -2.5 - b * 0.4; g.armRz = -0.4; g.armLz = 0.4; g.lean = -0.18 * b; g.sway = Math.sin(k * Math.PI * 2) * 0.05; } },
    flop: { dur: 1.15, beat: 0.35, fn(k, t, g) { const u = k < 0.3 ? ease(k / 0.3) : k > 0.72 ? 1 - ease((k - 0.72) / 0.28) : 1; g.lean = -0.42 * u; g.armR = -2.2 * u; g.armL = -2.2 * u; g.armRz = -1.05 * u; g.armLz = 1.05 * u; } },
    dig: { dur: 1.4, beat: 0.25, fn(k, t, g) { const w = Math.sin(k * Math.PI * 7); g.lean = 0.62 * ease(Math.min(1, k / 0.2)) * (k > 0.85 ? (1 - k) / 0.15 : 1); g.armR = -0.95 + w * 0.45; g.armL = -0.95 - w * 0.45; g.armRz = 0.15; g.armLz = -0.15; g.turn = w * 0.08; } },
    sniff: { dur: 1.0, beat: 0.2, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.9) * Math.PI); g.lean = 0.3 * u + Math.sin(k * Math.PI * 8) * 0.04; g.turn = Math.sin(k * Math.PI * 2) * 0.2; g.armR = -0.3; g.armL = -0.3; } },
    look: { dur: 1.35, beat: 0.25, fn(k, t, g) { const u = ease(Math.min(1, k / 0.2)); g.armR = -2.45 * u; g.armRz = 0.62 * u; g.lean = 0.16 * u; g.turn = Math.sin(k * Math.PI * 2) * 0.38; } },
    point: { dur: 1.0, beat: 0.25, fn(k, t, g) { const u = ease(k / 0.22); g.armR = lerp(-0.3, -1.65, u) + Math.sin(k * Math.PI * 6) * 0.06; g.armRz = -0.08; g.lean = 0.1 * u; g.armL = 0.15; g.armLz = 0.45 * u; } },
    laugh: { dur: 1.2, beat: 0.15, fn(k, t, g) { const b = Math.abs(Math.sin(k * Math.PI * 7)); g.lean = -0.16 + b * 0.16 + (k > 0.55 ? 0.25 * Math.sin((k - 0.55) / 0.45 * Math.PI) : 0); g.armR = g.armL = -0.75; g.armRz = 0.6; g.armLz = -0.6; g.sway = Math.sin(k * Math.PI * 7) * 0.03; } },
    panic: { dur: 1.3, beat: 0.1, fn(k, t, g) { const f = Math.sin(t * 22); g.armR = -2.8 + f * 0.45; g.armL = -2.8 - f * 0.45; g.armRz = -0.55 - f * 0.2; g.armLz = 0.55 - f * 0.2; g.sway = Math.sin(t * 14) * 0.08; g.lean = -0.12; } },
    tiptoe: { dur: 1.5, beat: 0.2, fn(k, t, g) { const s = Math.sin(k * Math.PI * 4); g.armR = g.armL = -1.15; g.armRz = 0.5; g.armLz = -0.5; g.lean = 0.12; g.sway = s * 0.07; g.turn = s * 0.1; } },
    clap: { dur: 1.0, beat: 0.15, fn(k, t, g) { const c = 0.5 + Math.sin(k * Math.PI * 10) * 0.5; g.armR = g.armL = -1.4; g.armRz = -0.3 + c * 0.62; g.armLz = 0.3 - c * 0.62; g.lean = 0.05; } },
    pat: { dur: 1.0, beat: 0.25, fn(k, t, g) { const b = Math.abs(Math.sin(k * Math.PI * 4)); g.armR = -1.05 + b * 0.32; g.armRz = 0.05; g.lean = 0.2; } },
    pocket: { dur: 0.85, beat: 0.45, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.9) * Math.PI); g.armR = lerp(-1.2, 0.35, ease(k / 0.5)) * (k < 0.5 ? 1 : u + 0.2); g.armRz = -0.25; g.turn = -0.22 * u; g.lean = 0.06 * u; } },
    sigh: { dur: 1.3, beat: 0.3, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.92) * Math.PI); g.lean = -0.12 * Math.sin(Math.min(1, k / 0.3) * Math.PI) + 0.28 * (k > 0.3 ? u : 0); g.armR = g.armL = 0.12; g.armRz = -0.02; g.armLz = 0.02; } },
    yawn: { dur: 1.4, beat: 0.3, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.9) * Math.PI); g.armR = g.armL = -3.0 * u; g.armRz = -0.45 * u; g.armLz = 0.45 * u; g.lean = -0.22 * u; } },
    hug: { dur: 1.2, beat: 0.35, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.92) * Math.PI); g.armR = g.armL = -1.45 * u; g.armRz = 0.75 * u; g.armLz = -0.75 * u; g.lean = 0.12 * u; g.sway = Math.sin(k * Math.PI * 3) * 0.06 * u; } },
    drink: { dur: 1.2, beat: 0.4, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.92) * Math.PI); g.armR = -2.35 * u; g.armRz = 0.55 * u; g.lean = -0.2 * u * u; } },
    whisper: { dur: 1.2, beat: 0.2, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.9) * Math.PI); g.armR = -2.15 * u; g.armRz = 0.78 * u; g.lean = 0.24 * u; g.sway = 0.12 * u; } },
    facepalm: { dur: 1.1, beat: 0.25, fn(k, t, g) { const u = ease(Math.min(1, k / 0.2)); g.armR = -2.55 * u; g.armRz = 0.58 * u; g.lean = 0.2 * u; g.sway = Math.sin(k * Math.PI * 4) * 0.04; } },
    hide: { dur: 1.2, beat: 0.15, fn(k, t, g) { const u = ease(Math.min(1, k / 0.15)); g.armR = g.armL = -2.3 * u; g.armRz = 0.55 * u; g.armLz = -0.55 * u; g.lean = 0.22 * u; g.turn = -0.25 * u; } },
    dance: { dur: 1.5, beat: 0.1, fn(k, t, g) { const d = Math.sin(k * Math.PI * 6); g.armR = -2.5 + d * 0.4; g.armL = -2.5 - d * 0.4; g.armRz = -0.4; g.armLz = 0.4; g.turn = Math.sin(k * Math.PI * 3) * 0.45; g.sway = d * 0.09; } },
    write: { dur: 1.2, beat: 0.2, fn(k, t, g) { g.armR = -1.0 + Math.sin(t * 24) * 0.05; g.armRz = 0.35 + Math.sin(t * 17) * 0.08; g.armL = -0.9; g.armLz = -0.25; g.lean = 0.24; } },
    stir: { dur: 2.2, beat: 0.25, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.95) * Math.PI), c = k * Math.PI * 7; g.armR = (-1.05 + Math.sin(c) * 0.12) * u; g.armRz = (0.28 + Math.cos(c) * 0.14) * u; g.armL = -0.35 * u; g.armLz = 0.2 * u; g.lean = 0.14 * u; g.turn = Math.sin(c) * 0.04 * u; } },
    wipe: { dur: 1.0, beat: 0.4, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.9) * Math.PI); g.armR = -2.7 * u; g.armRz = lerp(0.6, -0.4, k) * u; g.lean = -0.06 * u; } },
    cry: { dur: 1.4, beat: 0.2, fn(k, t, g) { const s = Math.sin(t * 18) * 0.05; g.armR = g.armL = -2.25 + s; g.armRz = 0.68; g.armLz = -0.68; g.lean = 0.25 + s; } },
    rock: { dur: 1.6, beat: 0.2, fn(k, t, g) { const s = Math.sin(k * Math.PI * 4); g.armR = g.armL = -1.2; g.armRz = 0.45; g.armLz = -0.45; g.sway = s * 0.11; g.lean = 0.08 + Math.abs(s) * 0.06; } },
    take: { dur: 0.9, beat: 0.4, fn(k, t, g) { const out = ease(Math.min(1, k / 0.38)), back = ease(Math.max(0, (k - 0.45) / 0.4)); g.armR = lerp(-0.3, -1.45, out) + back * 0.55; g.armRz = -0.05 + back * 0.45; g.lean = 0.24 * out * (1 - back); } },
    open: { dur: 1.0, beat: 0.4, fn(k, t, g) { const out = ease(Math.min(1, k / 0.35)), pull = ease(Math.max(0, (k - 0.4) / 0.35)); g.armR = lerp(-0.3, -1.4, out); g.armRz = -0.05 - pull * 0.95; g.turn = -0.3 * pull; g.lean = 0.14 * out - pull * 0.1; } },
    gab: { dur: 0.95, beat: 0.2, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.9) * Math.PI); g.armR = -1.1 * u; g.armRz = -0.45 * u + Math.sin(k * Math.PI * 4) * 0.12 * u; g.armL = -0.55 * u; g.armLz = 0.4 * u; g.lean = 0.06 * u; } },
};
const _wv = new THREE.Vector3();
/** A gesture played SEATED (a chair, a couch, a pew — ci/showit): she stays in the seat — a small lean only (a big
 *  bow / flop would put her head through the table or the chair back), a little sway, the arms kept above the lap. */
export function seatedGesture(g) {
    g.lean = Math.max(-0.12, Math.min(0.22, g.lean)); g.sway *= 0.5; g.turn *= 0.6;
    if (g.armR != null && g.armR > -0.6 && g.armR < 0.4) g.armR = Math.min(g.armR, -0.6);
    if (g.armL != null && g.armL > -0.6 && g.armL < 0.4) g.armL = Math.min(g.armL, -0.6);
}
const _g = { armR: null, armL: null, armRz: null, armLz: null, lean: 0, sway: 0, turn: 0 };

// Every person alive, weakly (core/portrait.js finds the one who's speaking in a dialogue — ci/icons). No cost per frame.
const LIVE = [];
export function livePeople() {
    const out = [];
    for (let i = LIVE.length - 1; i >= 0; i--) { const p = LIVE[i].deref(); if (p) out.push(p); else LIVE.splice(i, 1); }
    return out;
}
/** A limb's turn on top of its rest: _r = [x, z, y] (numbers handed over in a typed array: as arguments each would be boxed, garbage every
 *  frame for every person — poseperf). */
const _r = new Float64Array(3);
function rot(node) {
    if (node) node.quaternion.copy(node.userData.base).multiply(_q.setFromEuler(_e.set(_r[0], _r[2], _r[1], "XYZ")));
}
export class Person {
    constructor(obj) {
        this.obj = obj;
        this.over = null;          // a pose laid over the NEXT update's own (an emote): set it every frame it lasts, update() takes it
        this.hand = null;          // a hand held out to a point: { x, y, z (world), w 0…1, lean } (core/handover.js, a door's handle)
        this.low = 0;              // how far the hips are down in a seat right now (m)
        // (the pose she's coming from: its key, how long into the change, how far each limb was from the new pose: `o`)
        this.from = { key: -1, t: 1, dur: 1, x: 0, z: 0, up: 0, sit: 0, cut: true, a: new Float64Array(9), o: new Float64Array(9), q: null };
        if (typeof WeakRef === "function") { LIVE.push(new WeakRef(this)); if (LIVE.length > 600) livePeople(); }
        this.limbs = {};
        for (const p of PARTS) {
            const n = findNodes(obj, p)[0];
            if (n) { this.limbs[p] = n; n.userData.base = n.quaternion.clone(); n.userData.basePos = n.position.clone(); }
        }
        this.phase = Math.random() * 6;
        this.groove = { g: null }; this.lead = Math.random() < 0.5 ? -1 : 1;          // (dancing: where on the beat · which arm first)
        this.t = Math.random() * 10;
        this.waveT = 0;
        this.action = null;        // a gesture in progress: { name, fn, t, dur } (act())
        // (the way back from a bubble's anchor to its person — core/showit.js plays a line's *direction* on her. Not
        //  enumerable: a clone of the obj copies userData through JSON, and this points back at the obj.)
        Object.defineProperty(obj.userData, "person", { value: this, enumerable: false, configurable: true, writable: true });
        // 🎞️ the idle layer (core/idles.js): seed + role pick the clips, so two people side by side never move in step
        this.idleSeed = "p" + Math.floor(Math.random() * 1e9);
        this.idleRole = null;          // ROLES key ("clerk", "guard", "wait", "seat", "study", "parent", "fan", "listen")
        this.idleOn = true;        // false = stands still (a statue, a puppet)
        this.idleA = null;         // the idle clip playing: { name, fn, t, dur }
        this.idleWait = 1 + Math.random() * 5;
        this.gaze = null;          // { x, z, t } — head + shoulders toward a point (parent space)
        this.lookTurn = 0;
        this.idleLodT = Math.random() * 0.4; this.idleNear = true;
        this.idleSit = false; this.seenAt = 0; this.seenN = 0; this.inLive = false;
        // 🙂 A HEAD THAT TURNS BY ITSELF + A FACE THAT LIVES (ci/glowup6; only a figure whose skin can do it says so: `headOwn`, lulu/npc.js):
        // vis[0 / 1] = the head's turn / nod now, [2] = a smoothed walking speed, [3] = seconds she still speaks (speak()), [4] = mouth open 0…1
        this.headOwn = false; this.vis = new Float64Array(5);
        this.idleCalm = false;     // true = only the gentlest layer (a shul, the beis medrash — nothing holy as a joke)
        // (every field update() ever sets is here from the start, in this order: added later, one by one as each person first did a thing, 52 people were
        //  11 shapes of object, and past four an engine puts every number it reads or writes on them in a box: 140 bytes a person a frame in Chrome 141)
        this.idleLookT = 0; this.idleLookN = 0; this.idleLookTo = 0; this.idleLookAt = 0; this.idleN = 0; this.idleLast = ""; this.lap = undefined;
    }

    /** Turn head + shoulders toward (x, z) for `secs` (parent space; `world` = a world point). */
    lookAt(x, z, secs = 2, world = false) {
        if (world && this.obj.parent) { _v.set(x, 0, z); this.obj.parent.worldToLocal(_v); x = _v.x; z = _v.z; }
        if (!this.gaze) this.gaze = { x, z, t: secs };
        else { this.gaze.x = x; this.gaze.z = z; this.gaze.t = secs; }
    }
    /** A short look toward (x, z) — only when it isn't already looking somewhere. */
    glance(x, z, secs = 1.5) { if (!this.gaze || this.gaze.t <= 0) this.lookAt(x, z, secs); }
    /** A line of hers is up for `secs` (foot/bubbles.js): her mouth moves, whatever the rest of her does. */
    speak(secs = 2) { this.vis[3] = Math.min(6, secs); }
    /** Start an idle clip now (core/idles.js IDLES) → false if there's no such clip. */
    idleClip(name) {
        const I = IDLES[name];
        if (!I) return false;
        this.idleA = { name, fn: I.fn, t: 0, dur: I.dur };
        IDLE.stats.clips++;
        return true;
    }
    /** Where it stands in the world (a shared vector — copy it if you keep it). */
    worldXZ() { this.obj.getWorldPosition(_wv); return _wv; }

    /** Play a one-shot gesture on top of whatever she's doing (GESTURES above) → false if there's no such gesture.
     *  `dur` overrides its length (a longer daze). A new one replaces the one that's playing. */
    act(name, dur = 0, low = null) {
        const G = GESTURES[name];
        if (!G) return false;
        this.action = { name, fn: G.fn, t: 0, dur: dur > 0 ? dur : G.dur, low: low == null ? undefined : low };
        return true;
    }
    /** The gesture that's playing (its name) or null. */
    get acting() { return this.action ? this.action.name : null; }

    /**
     * opts: walk (m/s, 0 = idle), wave (bool), talk (bool), cheer (bool, both arms up),
     *       sit (bool), point (bool, right arm forward), dance (bool), air (0 = on the ground, > 0 rising, < 0 falling),
     *       facepalm (bool, hand to the forehead), clap (bool), stop (bool, both palms out: "wait up!")
     */
    update(dt, opts = {}) {
        if (this.over) { opts = Object.assign({}, opts, this.over); this.over = null; }
        this.t += dt;
        const L = this.limbs;
        const walk = opts.walk || 0;
        const swing = walk > 0.05 ? Math.min(0.75, 0.25 + walk * 0.22) : 0;
        if (swing) {
            const was = this.phase; this.phase += dt * stepRate(walk, swing, L.Leg_L ? L.Leg_L.userData.basePos.y * this.obj.scale.y : 0.8);
            // (a foot comes down where the leg is furthest forward: a quarter turn and every half one after it)
            if (BODY.foot !== null && dt > 0 && !opts.air && !opts.sit && Math.floor(this.phase / Math.PI + 0.5) !== Math.floor(was / Math.PI + 0.5)) BODY.foot(this, walk, 1);
        }
        const s = Math.sin(this.phase);
        const breathe = Math.sin(this.t * 2.2) * 0.015;
        const leg = swing ? stride(this.phase) * swing : 0;
        let legL = leg, legR = -leg, armL = -s * swing * 0.8, armR = s * swing * 0.8, armLz = 0.06, armRz = -0.06;
        const pk = poseKey(opts), air = opts.air, talk = (pk & TALK) !== 0;          // (what's asked, read once: options come in many shapes, each look costs)
        const was = this.groove.g, beat = pk & (DANCE | CLAP) ? groove(this.groove, dt) : (this.groove.g = null, 0);          // (what's playing sets the pace: beats.js)
        if (pk & SIT) { legL = legR = -1.4; armL = armR = -0.5; }
        if (pk & DANCE) {
            const d = Math.cos(Math.PI * beat) * this.lead;          // (an arm's height, a foot, on every beat)
            armL = -2.4 + d * 0.4; armR = -2.4 - d * 0.4; armLz = 0.4; armRz = -0.4;
            legL = d * 0.25; legR = -d * 0.25;
        }
        if (pk & CHEER) { armL = armR = -2.7 + Math.sin(this.t * 10) * 0.15; armLz = 0.25; armRz = -0.25; }
        if (pk & WAVE) { armR = -2.6; armRz = -0.35 + Math.sin(this.t * 9) * 0.45; }
        if (pk & POINT) { armR = -1.5; armRz = -0.05; }
        if (pk & STOP) { armL = armR = -1.55; armLz = 0.18; armRz = -0.18; }
        if (pk & CLAP) { const c = 0.5 + Math.cos(2 * Math.PI * beat) * 0.5; armL = armR = -1.25; armLz = 0.3 - c * 0.5; armRz = -armLz; }
        if (pk & FACEPALM) { armR = -2.55; armRz = 0.55; }
        if (pk & CUFFS) { armL = armR = CUFFED.arm; armLz = -CUFFED.z; armRz = CUFFED.z; }
        if (air) {
            // in the air (a jump): knees tucked, arms flung up on the way up, out wide coming down
            const up = air > 0;
            legL = -0.95; legR = 0.35; armL = armR = up ? -2.5 : -1.6; armLz = up ? 0.3 : 0.9; armRz = -armLz;
        }
        // 🎞️ the idle layer (core/idles.js): standing / sitting with nothing else asked of it → weight shift, a slow look
        //    around, hands that talk, an idle clip every few seconds, a turn toward whatever it's looking at
        let lean = 0, sway = 0, turn = 0, headY = 0, headP = 0;
        const own = this.headOwn, H6 = this.vis;
        // 🚶 a walk uses the whole body: the shoulders go against the legs, the weight over the foot she stands on, a little forward
        //    with the speed — and more while she sets off, back while she stops
        if (WALK.on && dt > 0) { const was = H6[2], v = was + (walk - was) * Math.min(1, dt * 5); H6[2] = v; if (walk > 0.05 || v > 0.05) lean += Math.max(-0.07, Math.min(0.09, (walk - v) * 0.09)); }
        if (WALK.on && walk > 0.05 && !air) {
            const amp = Math.min(1.25, swing / 0.55), tw = -s * 0.11 * amp;
            turn += tw; headY -= tw * 0.85; sway -= Math.cos(this.phase) * 0.035 * amp; lean += Math.min(0.1, 0.012 + walk * 0.022);
            headP -= Math.min(0.06, walk * 0.018);
        }
        if (!this.inLive || --this.seenN <= 0) {          // (the clock read every 8th update: alive / idles.js ask "seen this last second?")
            this.seenAt = performance.now(); this.seenN = 8;
            if (!this.inLive) { this.inLive = true; IDLE_LIVE.list.push(this); }
        }
        if (pk & CLAP && BODY.hand !== null && dt > 0 && was != null && clapped(was, beat)) BODY.hand(this, "clap");
        const posed = (pk & ~(SIT | TALK)) !== 0 || air;
        this.idleSit = (pk & SIT) !== 0;
        if (IDLE.on && this.idleOn !== false && opts.idle !== false && walk <= 0.05 && !posed) {
            if ((this.idleLodT -= dt) <= 0) {
                this.idleLodT = 0.4 + Math.random() * 0.2;
                const cam = ctx.view && ctx.view.camera || ctx.camera;
                if (cam && this.obj.parent) { this.obj.getWorldPosition(_wv); const f = idleFar(); this.idleNear = _wv.distanceToSquared(cam.position) < f * f; }
            }
            if (this.idleNear) {
                const T0 = turn, L0 = lean, ph = this.phase, sit = this.idleSit, t = this.t, calm = this.idleCalm, role = this.idleRole;
                if (calm) {
                    // (a shul / the beis medrash: the gentle layer of before — ci/alive's weight shift + drift only)
                    const wsh = Math.sin(t * 0.83 + ph);
                    sway += wsh * (sit ? 0.012 : 0.03);
                    turn += Math.sin(t * 0.37 + ph * 2) * 0.05;
                    if (!sit) { legL += wsh * 0.035; legR -= wsh * 0.035; }
                    armR += Math.sin(t * 1.07 + ph) * 0.04; armL += Math.sin(t * 0.93 + ph * 3) * 0.04;
                } else {
                    // 🎞️ (ci/idlelife) the base layer, big enough to read on a phone: weight from foot to foot (two
                    // slow waves, so it settles on one hip for a while), the chest rising with the breath, the head
                    // drifting + a small look somewhere new every few seconds, the hands never quite still
                    const wsh = Math.sin(t * 0.83 + ph) * 0.7 + Math.sin(t * 0.31 + ph * 1.7) * 0.5;
                    sway += wsh * (sit ? 0.02 : 0.045);
                    if (!sit) { legL += wsh * 0.055; legR -= wsh * 0.055; }
                    lean += Math.sin(t * 2.2) * (sit ? 0.025 : 0.018);
                    if ((this.idleLookT = (this.idleLookT || 0) - dt) <= 0) {
                        this.idleLookN = (this.idleLookN || 0) + 1;
                        this.idleLookT = 2.6 + h01(this.idleSeed + ":l" + this.idleLookN) * 3.5;
                        this.idleLookTo = (h01(this.idleSeed + ":a" + this.idleLookN) - 0.5) * 0.6;
                    }
                    this.idleLookAt = (this.idleLookAt || 0) + ((this.idleLookTo || 0) - (this.idleLookAt || 0)) * Math.min(1, dt * 3);
                    const busyLook = this.gaze && this.gaze.t > 0 ? 0.3 : 1;
                    turn += (Math.sin(t * 0.29 + ph * 2) * 0.12 + Math.sin(t * 0.71 + ph) * 0.05 + this.idleLookAt) * busyLook * (sit ? 0.85 : 1);
                    armR += Math.sin(t * 1.07 + ph) * 0.085; armL += Math.sin(t * 0.93 + ph * 3) * 0.085;
                    // the job's own loop between clips (core/idles.js ROLE_LOOPS): a clerk types, a guard rocks + scans…
                    const RL = ROLE_LOOPS[role];
                    if (RL && !talk) {
                        const g = _g;
                        g.armR = g.armL = g.armRz = g.armLz = null; g.lean = g.sway = g.turn = 0;
                        RL(t, ph, g, sit);
                        if (g.armR != null) armR = g.armR + (armR - (sit ? -0.5 : s * swing * 0.8));
                        if (g.armL != null) armL = g.armL + (armL - (sit ? -0.5 : -s * swing * 0.8));
                        if (g.armRz != null) armRz = g.armRz; if (g.armLz != null) armLz = g.armLz;
                        lean += g.lean; sway += g.sway; turn += g.turn;
                    }
                }
                if (talk && !sit) {
                    // hands that talk (+ a nod now and then on the words that matter)
                    const a = Math.sin(this.t * 3.3 + ph), b = Math.sin(this.t * 2.1 + ph * 2);
                    armR = -0.55 + a * 0.3; armRz = -0.08 + b * 0.22; armL = -0.35 - b * 0.22; armLz = 0.1 - a * 0.12;
                    if (!calm) lean += Math.max(0, Math.sin(this.t * 2.6 + ph)) * 0.05;
                }
                // an idle clip every few seconds (not while talking or gesturing; nobody asleep)
                if (!this.action && !talk && role !== "sleep") {
                    if (!this.idleA && (this.idleWait -= dt) <= 0) this.idleClip(nextIdle(this, sit));
                    const A = this.idleA;
                    if (A) {
                        A.t += dt;
                        const k = A.t / A.dur;
                        if (k >= 1) { this.idleA = null; this.idleWait = (this.idleCalm ? 2.5 : 1.5) + h01(this.idleSeed + ":w" + (this.idleN || 0)) * (this.idleCalm ? 6 : 4); }
                        else {
                            const w = Math.min(1, k / 0.12, (1 - k) / 0.16), g = _g;
                            g.armR = g.armL = g.armRz = g.armLz = null; g.lean = g.sway = g.turn = 0;
                            A.fn(k, this.t, g);
                            if (g.armR != null) armR += (g.armR - armR) * w;
                            if (g.armL != null) armL += (g.armL - armL) * w;
                            if (g.armRz != null) armRz += (g.armRz - armRz) * w;
                            if (g.armLz != null) armLz += (g.armLz - armLz) * w;
                            lean += g.lean * w; sway += g.sway * w; turn += g.turn * w;
                        }
                    }
                }
                // (looking about is the head's: the shoulders follow a third of the way; what leans her over a counter or a book bows it)
                if (own) { const q = turn - T0; headY += q * 0.72; turn = T0 + q * 0.36; headP += Math.max(-0.15, Math.min(0.32, (lean - L0) * 1.3)); }
            }
            // head + shoulders toward what it's looking at (Lulu walking by, a honk, the one talking)
            let want = 0;
            const LK = this.gaze;
            if (LK && LK.t > 0 && this.idleRole !== "sleep") {
                LK.t -= dt;
                let d = Math.atan2(LK.x - this.obj.position.x, LK.z - this.obj.position.z) - this.obj.rotation.y;
                while (d > Math.PI) d -= Math.PI * 2;
                while (d < -Math.PI) d += Math.PI * 2;
                if (Math.abs(d) < 2.4) { want = Math.max(-0.7, Math.min(0.7, d)); if (own) headY += Math.max(-0.95, Math.min(0.95, d)) * 0.68; }
            }
            this.lookTurn += (want - this.lookTurn) * Math.min(1, dt * 5);
            turn += own ? this.lookTurn * 0.4 : this.lookTurn;
        } else if (own && walk > 0.05 && !posed && this.gaze && this.gaze.t > 0) {          // (a look in passing: the head alone, the walk goes on)
            const K = this.gaze; K.t -= dt; let d = Math.atan2(K.x - this.obj.position.x, K.z - this.obj.position.z) - this.obj.rotation.y;
            while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
            if (Math.abs(d) < 1.9) headY += Math.max(-0.75, Math.min(0.75, d));
            this.lookTurn *= Math.max(0, 1 - dt * 6); turn += this.lookTurn * 0.4;
        } else if (this.lookTurn) { this.lookTurn *= Math.max(0, 1 - dt * 6); if (Math.abs(this.lookTurn) < 1e-3) this.lookTurn = 0; turn += this.lookTurn; }
        // a gesture on top (act()): blended in and out, so it works mid-stride and over any pose
        if (this.action) {
            const a = this.action;
            a.t += dt;
            const k = a.t / a.dur;
            if (BODY.hand !== null && dt > 0) handsOf(this, a.name, k - dt / a.dur, k);
            if (k >= 1) this.action = null;
            else {
                const w = actWeight(a.t, a.dur), g = _g;
                g.armR = g.armL = g.armRz = g.armLz = null; g.lean = g.sway = g.turn = 0;
                a.fn(k, this.t, g, a.low);
                if (pk & SIT) seatedGesture(g);
                if (g.armR != null) armR += (g.armR - armR) * w;
                if (g.armL != null) armL += (g.armL - armL) * w;
                if (g.armRz != null) armRz += (g.armRz - armRz) * w;
                if (g.armLz != null) armLz += (g.armLz - armLz) * w;
                lean = lean * (1 - w) + g.lean * w; sway = sway * (1 - w) + g.sway * w; turn = turn * (1 - w) + g.turn * w;
            }
        }
        if (this.hand !== null) lean += this.hand.lean * this.hand.w;
        if (own) {
            const says = talk || H6[3] > 0; if (H6[3] > 0) H6[3] -= dt;
            if (says) { const t = this.t, p = this.idleCalm ? 0.5 : 1; headP += (Math.max(0, Math.sin(t * 2.6 + 1)) * 0.07 + Math.sin(t * 5.3) * 0.022) * p; headY += Math.sin(t * 1.7) * 0.05 * p; }
            if (pk & FACEPALM) headP += 0.3; if (pk & CHEER) headP -= 0.12;
            const k = dt > 0 ? Math.min(1, dt * 9) : 1;
            H6[0] += (Math.max(-0.85, Math.min(0.85, headY)) - H6[0]) * k; H6[1] += (Math.max(-0.3, Math.min(0.42, headP)) - H6[1]) * k;
            const m = says ? Math.max(0, Math.sin(this.t * 15.7) * 0.55 + Math.sin(this.t * 9.1 + 2) * 0.45 + 0.12) : 0; H6[4] += (m - H6[4]) * (dt > 0 ? Math.min(1, dt * 22) : 1);
        }
        // from the pose before into this one (see FROM ONE POSE INTO THE NEXT)
        const F = this.from, A = F.a, O = F.o, to = pk & SIT, key = pk | (walk > 0.05 ? WALKS : 0);
        const away = jumped(F, this.obj, dt);
        if (away || (dt <= 0 && key !== F.key)) { F.t = F.dur; F.sit = to; }
        else if (key !== F.key) {
            F.dur = (key ^ F.key) & 1 ? Math.max(POSE_S, SIT_S * Math.abs(to - F.sit)) : F.sit !== to ? Math.max(POSE_S, F.dur - F.t) : POSE_S; F.t = 0;
            O[0] = A[0] - legL; O[1] = A[1] - legR; O[2] = A[2] - armL; O[3] = A[3] - armR; O[4] = A[4] - armLz; O[5] = A[5] - armRz; O[6] = A[6] - lean; O[7] = A[7] - sway; O[8] = A[8] - turn;
        }
        F.key = key;
        if (F.t < F.dur) {
            F.t += dt;
            const r = 1 - smooth01(F.t / F.dur);
            legL += O[0] * r; legR += O[1] * r; armL += O[2] * r; armR += O[3] * r; armLz += O[4] * r; armRz += O[5] * r; lean += O[6] * r; sway += O[7] * r; turn += O[8] * r;
        }
        A[0] = legL; A[1] = legR; A[2] = armL; A[3] = armR; A[4] = armLz; A[5] = armRz; A[6] = lean; A[7] = sway; A[8] = turn;
        if (F.sit !== to) {
            const was = F.sit; F.sit = to ? Math.min(1, was + dt / SIT_S) : Math.max(0, was - dt / SIT_S);
            if (was < SAT && F.sit >= SAT && BODY.sit !== null && dt > 0) BODY.sit(this);
            lean += Math.sin(Math.PI * F.sit) * 0.34;          // (down or up: her weight goes forward over her feet)
            this.low = sitDrop(smooth01(F.sit));
        } else if (this.low !== (to ? 0.35 : 0)) this.low = to ? 0.35 : 0;
        const low = this.low;
        _r[0] = legL; _r[1] = 0; _r[2] = 0; rot(L.Leg_L); _r[0] = legR; rot(L.Leg_R);
        // 👗 a skirt goes over her lap with her knees, whoever she is (core/lap.js; undefined: not looked at yet, null: no skirt)
        if (low > 0 || this.lap) { if (this.lap === undefined) this.lap = SeatedSkirt.of(L); if (this.lap) this.lap.pose(low > 0 && legL < 0 && legR < 0 ? Math.max(legL, legR) : 0, sitDrop, low); }
        _r[0] = armL; _r[1] = armLz; rot(L.Arm_L); _r[0] = armR; _r[1] = armRz; rot(L.Arm_R);
        if (L.Body) {
            const bob = walk > 0.05 ? Math.abs(Math.cos(this.phase)) * 0.035 * Math.min(1, walk) : 0;
            L.Body.position.copy(L.Body.userData.basePos);
            L.Body.position.y += bob + breathe + (talk && !own ? Math.abs(Math.sin(this.t * 12)) * 0.01 : 0) - low;
            _r[0] = pk & FACEPALM ? 0.2 : talk && !own ? Math.sin(this.t * 6) * 0.03 : 0; _r[1] = pk & DANCE ? Math.cos(Math.PI * beat) * this.lead * 0.12 : pk & FACEPALM ? Math.sin(this.t * 5) * 0.06 : 0;
            rot(L.Body);
        }
        // arms ride along with the body's sit offset
        for (const k of ARMS) {
            const n = L[k];
            if (n) { const b = n.userData.basePos; n.position.set(b.x, b.y - low, b.z); }
        }
        // a gesture's lean / sway / twist: the torso bends at the HIPS and the shoulders (the arms) go with it
        if (lean || sway || turn) {
            const sh = L.Arm_R || L.Arm_L, hipY = sh ? sh.userData.basePos.y * 0.6 : 0.78;
            _lq.setFromEuler(_e.set(lean, turn, sway, "YXZ"));
            if (L.Body) {
                const B = L.Body;
                _v.set(0, hipY - B.userData.basePos.y, 0); _v2.copy(_v).applyQuaternion(_lq);
                B.position.add(_v).sub(_v2);
                B.quaternion.premultiply(_lq);
            }
            for (const k of ARMS) {
                const n = L[k];
                if (!n) continue;
                _v.copy(n.position); _v.y -= hipY; _v.applyQuaternion(_lq);
                n.position.set(_v.x, _v.y + hipY, _v.z);
                n.quaternion.premultiply(_lq);
            }
        }
        if (this.lap) this.lap.hold();
        if (this.hand !== null) this.reachOut();
    }

    // ── 🤝 A HAND TO A POINT (this.hand, over any pose): what a hand-over and a door's handle are made of ──
    /** The arm that reaches turns to the point (the skinned Lulu bends hers: lulu/person.js). */
    reachOut() {
        const H = this.hand, n = this.limbs[H.left ? "Arm_L" : "Arm_R"];
        if (!n || !(H.w > 0)) return;
        this.obj.updateWorldMatrix(true, false);
        _v.set(H.x, H.y, H.z); this.obj.worldToLocal(_v).sub(n.position);
        if (_v.lengthSq() < 1e-4) return;
        n.quaternion.slerp(_lq.setFromUnitVectors(_v2.set(0, -1, 0), _v.normalize()).multiply(n.userData.base), H.w);
    }
    /** Her palm / her shoulder / the spot in front of her middle where she draws a thing in, in the world → out. */
    palm(out, left = false) {
        const n = this.limbs[left ? "Arm_L" : "Arm_R"];
        if (!n) { this.obj.getWorldPosition(out); out.y += 1; return out; }
        n.updateWorldMatrix(true, false);
        return n.localToWorld(out.set(0, -0.42 * n.userData.basePos.y, 0));
    }
    shoulder(out, left = false) {
        const n = this.limbs[left ? "Arm_L" : "Arm_R"];
        this.obj.updateWorldMatrix(true, false);
        if (n) out.copy(n.userData.basePos); else out.set(0, 1.3, 0);
        out.y -= this.low;
        return this.obj.localToWorld(out);
    }
    chest(out) { const n = this.limbs.Arm_R, y = n ? n.userData.basePos.y : 1.3; this.obj.updateWorldMatrix(true, false); return this.obj.localToWorld(out.set(-0.05 * y, y * 0.74 - this.low, y * 0.3)); }
    armLen() { const n = this.limbs.Arm_R; return 0.42 * (n ? n.userData.basePos.y : 1.3) * this.obj.scale.x; }

    /** Turn to face a world point (on the ground plane). */
    face(x, z, dt = 1, rate = 8) {
        const want = Math.atan2(x - this.obj.position.x, z - this.obj.position.z);
        let d = want - this.obj.rotation.y;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        this.obj.rotation.y += d * Math.min(1, dt * rate);
    }
}

// Lulu's clothes (features/clothes): every Lulu model ("luluPerson*") is dressed by the dresser — HER outfit by
// default, `outfit: {…}` for a friend's, `outfit: false` for none. A Lulu whose `colors` set her Top (the jumpsuit,
// the ER gown, a disguise, a stranger's ghost) is left as it is.
let dresser = null;
export function setDresser(fn) { dresser = fn; }

// The look test (features/looktest, only with ?look=2) may build a person its own way (a skinned Lulu with real walk /
// run / idle cycles). Unset = today's people, exactly.
// ── readable skirts (ci/homedress, the coordinator 2026-12-05): many women's models (and some rooms' explicit colours) give
//    the long skirt a near-black Bottom that reads as a flat black cone under room light ("standing in a bin"). For a
//    skirt / dress wearer (her legs don't wear the Bottom material) whose Bottom is that dark, a dark-but-lit colour from a
//    small palette, picked by her name / id so she's the same every visit and on every friend's screen. Men's trousers,
//    kids and anyone with a lighter colour stay as they are. Used by the rooms (interiors engine › person).
const SKIRTS = ["#6A4C93", "#3D6E92", "#3F7A55", "#8E3A50", "#7A5440"];       // plum · slate-blue · forest · burgundy · chocolate
const _skirtKey = new Map(), _sk = new THREE.Color();
/** The model's own Bottom colour (#rrggbb) when its wearer has a skirt / dress, else null (cached per model key). */
function skirtDefault(key) {
    if (_skirtKey.has(key)) return _skirtKey.get(key);
    let out = null;
    const M = models[key];
    if (M) {
        let bottom = null, legsBottom = false;      // (…nor a man: homes_dad's Bottom is one wide piece too — every father had a plum or a green skirt)
        M.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) if (m && /^(Beard|Kippah)$/.test(m.name || "")) legsBottom = true; else if (m && m.name === "Bottom") { if (!bottom) bottom = m.color; } });
        for (const nm of ["Leg_L", "Leg_R"]) { const leg = findNodes(M, nm)[0]; if (leg) leg.traverse(o => { if (o.isMesh) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m && m.name === "Bottom") legsBottom = true; }); }
        if (bottom && !legsBottom) out = "#" + bottom.getHexString();
    }
    _skirtKey.set(key, out);
    return out;
}
/** colors for a room person: a near-black skirt → a readable one (else the colours as given). */
export function readableSkirt(key, colors, seed) {
    const def = skirtDefault(key);
    if (!def) return colors;
    const cur = (colors && colors.Bottom) || def;
    _sk.set(cur);
    if (Math.max(_sk.r, _sk.g, _sk.b) >= 0.34 * 0.34 * 0.9) return colors;      // (linear ≈ sRGB 0.34: lit enough already)
    return Object.assign({}, colors || {}, { Bottom: SKIRTS[Math.floor(h01(String(seed || key)) * SKIRTS.length) % SKIRTS.length] });
}

let factory = null;
export function setPersonFactory(fn) { factory = fn; }

/** Clone a person model (optionally recolouring materials by name) and wrap it. */
/** (plain: the five-limb rig itself, never the skinned one — features/broadway sews its costumes into the limbs) */
export function spawnPerson(key, { colors = null, scale = 1, outfit, role = null, plain = false } = {}) {
    if (factory && !plain) { const p = factory(key, { colors, scale, outfit }, dresser); if (p) { if (p.obj) { p.obj.userData.personKey = key; oneDraw(p.obj); } if (role) p.idleRole = role; if (key.startsWith("luluPerson")) p.idleOn = false; return p; } }
    if (!models[key]) throw new Error(`spawnPerson: model "${key}" isn't loaded (ensureModels first)`);
    const obj = cloneWithColors(models[key], colors);
    obj.scale.setScalar(scale);
    obj.userData.personKey = key;
    if (dresser && outfit !== false && key.startsWith("luluPerson") && !(colors && colors.Top)) {
        try { dresser(obj, outfit); } catch (e) { console.error("[people] dress", e); }
    }
    oneDraw(obj);              // (her parts in one draw: core/onedraw.js)
    shadowBatch(obj);          // (MEDIUM / HIGH: its parts cast in the people's one shadow draw — lod.js)
    const p = new Person(obj);
    if (role) p.idleRole = role;
    if (key.startsWith("luluPerson")) p.idleOn = false;        // (a Lulu — hers or a friend's — is driven by a player)
    return p;
}
