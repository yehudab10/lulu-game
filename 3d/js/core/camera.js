// Camera rigs for the driving scene: chase, far chase, Lulu's eyes, the
// title-screen orbit, plus helpers features use for cutscenes and on-foot.
//
//   ctx.cam.cinematic(fromVec3, lookVec3, dt, lerp = 2)  — ease toward a shot
//   ctx.cam.follow(object3D, { dist, height, look, yaw }, dt) — 3rd-person follow behind a yaw (a friend's car)
//   ctx.cam.orbit(object3D, { dist, look, fov, y, auto: { yaw, k } }, dt) — the FREE camera on foot: the player
//                      turns it (right stick, a mouse / finger drag) and it STAYS there; `auto` eases it toward
//                      a yaw only while the player leaves the look alone. ctx.cam.free = its state (yaw, pitch…).
// The LOOK controls (right stick + drag, invert-look, Settings › 🎥 Look speed) live here: in the car the look is
// HELD (it stays where the stick leaves it for a moment, then drifts back behind the car); R3 / V looks behind.
//   ctx.cam.snap()   — jump instead of easing on the next frame
//   ctx.cam.blend(s) — like snap() for the rigs, but the PICTURE glides from where the camera is now to wherever
//                      the next rig puts it, over s seconds (car ↔ on foot, into and out of a roadside cutscene).
//                      A jump of more than BLEND_MAX metres is a teleport: that one stays a cut.
// A state can own the camera by defining camera(dt) → true in registerState.
import * as THREE from "three";
import { ctx, wrapAngle, runHooks, claimHooks } from "./ctx.js";
import { save3d, saveSoon } from "./save.js";
import { input } from "../input.js";
import { SEE } from "./seethrough.js";
import { bigClip, withBig, lineBox } from "./bigthings.js";
import { lensFolk } from "./lensfolk.js";

export const CAMS = [
    { name: "Chase cam", dist: 7.4, height: 2.7, look: 1.2, fov: 60 },
    { name: "Far chase", dist: 11.5, height: 4.4, look: 1.6, fov: 56 },
    { name: "Lulu's eyes", fp: true, fov: 72 },
];

// 📱 UPRIGHT ON THE ROAD (ci/lookpass2-upright2): a phone held upright drove with ~45% of the screen empty sky above a
// thin band of road ahead. Upright only, the chase cam frames the road AHEAD: a little higher and further back, a little
// narrower (it was +16° of fov), looking further up the road, + a small lens shift — the car stays just above the
// pedals, the horizon ~30% from the top, the road ahead between them. Sideways is untouched. (tests tune `cam.upright`)
export const UPRIGHT = { dist: 1.1, height: 2.1, fov: 4, ahead: 4, look: 0, shift: -0.02 };
// (in a town — streets between houses, kerbs, driveways — the upright chase keeps its old lower framing: up there the
//  lens was held in by the houses far more often. The switch at the town line eases: the lens glides, the fov eases.)
export const UPRIGHT_TOWN = { dist: 1.25, height: 1.25, fov: 16, ahead: 4, look: 0, shift: 0 };
const st = { mode: save3d.cam || 0, shift: 0, shiftOn: false, yaw: 0, lookYaw: 0, lookPitch: 0, pos: new THREE.Vector3(), orbit: 0, snap: true, look: new THREE.Vector3() };
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _axis = new THREE.Vector3();
// a running blend (cam.blend): the pose the picture is leaving, and how far along it is
const BLEND_MAX = 70;
const bl = { clip: 1e9, soft: false, on: false, fresh: false, arc: 0, ab: null, sg: 0, t: 0, dur: 0.6, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), fov: 60, focus: null, look0: new THREE.Vector3(), fo0: new THREE.Vector3() };
const ease = k => k * k * (3 - 2 * k);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ── the look controls ──────────────────────────────────────────────────
/** rate: rad/s at full stick · hold: s the car's look stays put after you let go · back: its drift-back rate */
export const LOOK = { rate: 2.9, pitchRate: 1.8, hold: 1.4, back: 1.6, carPitch: [-0.35, 0.55],
    // the free camera on foot: pitch = the camera's elevation round her shoulders (rad)
    pitch: 0.29, pitchMin: -0.28, pitchMax: 1.05, autoAfter: 1.2, pitchBackAfter: 3.5 };
const _li = { yaw: 0, pitch: 0, active: false };
/** This frame's look input (radians to turn): the right stick (a rate) + a mouse / finger drag (a delta). */
function lookInput(dt) {
    const S = save3d.settings, inv = S.invertLook ? -1 : 1, k = S.lookSens || 1;
    // (ci/hangout's emote wheel is aimed with the right stick: no look while it's open)
    if (document.body.classList.contains("emote-wheel")) { _li.yaw = _li.pitch = 0; _li.active = false; return _li; }
    const sx = input.lookX || 0, sy = input.lookY || 0, dx = input.lookDX || 0, dy = input.lookDY || 0;
    _li.yaw = (-sx * LOOK.rate * dt - dx) * k;
    _li.pitch = (sy * LOOK.pitchRate * dt + dy) * inv * k;
    _li.active = !!(sx || sy || dx || dy || input.lookDrag);
    return _li;
}
// the free camera's state (on foot)
/** m/s: how fast the free camera comes in to this side of a wall (out again: the slower ease below). */
const CLIP_IN = 30;
const FREE = { yaw: 0, pitch: LOOK.pitch, idle: 9, frame: -9, reT: 0, reYaw: 0, tgt: new THREE.Vector3(), n: 0, dist: 6.6, look: 1.2, clipD: 99, seenL: 0, seenT: 0, wasYaw: 0, wasX: 0, wasZ: 0, swing: 0, swingTo: 0, swingN: 0 };
/** THE SWING (ci/lookpass): the boom behind her shorter than `short` m → try the yaws `steps` (rad) round her, nearest first,
 *  and ease there (≤ `rate` rad/s) once one gives `want` m (or `gain` m more than straight behind); re-checked every `every`
 *  frames; clear behind her again → back to 0. `lift`: the most the lens climbs over her head pressed against a wall. */
export const SWING = { short: 2.2, want: 3.4, gain: 1.2, steps: [0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6], every: 4, rate: 2.2, lift: 1.0, tight: 1.3, head: 1.2, headUp: 0.4 };
// (lookpass6 G: `tight` — a clip's noSwing (her own lot's tuned shots) still lets the lens swing round her when it's pinned
//  closer than this behind her (walked into the hedge / her car: it sat in her hair); `head` — the lens never nearer her
//  pivot than this: the lift over her head grows past `lift` just enough to keep it)
const limAt = (clip, yaw, cp, sp, D) => { const r = clip(FREE.tgt, -Math.sin(yaw) * cp, sp, -Math.cos(yaw) * cp, D); return typeof r === "number" ? r : r.d; };
/** A swung lens at yaw, l m out: not inside a house front (the clip's solidAt, when it has one — foot's town blocks). */
const lensOk = (clip, yaw, cp, l) => !clip.solidAt || ![l, l * 0.5].some(k => clip.solidAt(FREE.tgt.x - Math.sin(yaw) * cp * k, FREE.tgt.z - Math.cos(yaw) * cp * k));
function swingTick(dt, looking, cut, D0, cp, sp, clip) {
    // the player turns the camera: the swing becomes part of where they put it (no jump), then it's theirs
    if (looking) { if (FREE.swing) { FREE.yaw = wrapAngle(FREE.yaw + FREE.swing); FREE.swing = FREE.swingTo = 0; } return; }
    // (her own lot's shots stay straight behind her while there's room THERE. It asked about the swung place instead: clear, so back it went,
    //  pinned, so out it swung again: the picture rocked every five frames and ended in her hair; ci/polish-engine)
    if (clip.noSwing && clip.noSwing(FREE.tgt) && limAt(clip, FREE.yaw, cp, sp, D0) >= SWING.tight + (FREE.swingTo ? 0.5 : 0)) FREE.swingTo = 0;
    else if (cut || ++FREE.swingN >= SWING.every) {
        FREE.swingN = 0;
        const want = Math.min(D0, SWING.want), lim0 = limAt(clip, FREE.yaw, cp, sp, D0);
        if (lim0 >= SWING.short) FREE.swingTo = 0;
        // (already swung somewhere clear and it's still clear: stay — no hunting back and forth)
        else if (!(FREE.swingTo && limAt(clip, FREE.yaw + FREE.swingTo, cp, sp, D0) >= want)) {
            let to = 0, bestL = lim0 + SWING.gain, bestO = 0;
            for (const o of SWING.steps) {
                const l = limAt(clip, FREE.yaw + o, cp, sp, D0);
                if (l < bestL && l < want) continue;
                if (!lensOk(clip, FREE.yaw + o, cp, Math.min(l, D0))) continue;
                if (l >= want) { to = o; break; }
                bestL = l; bestO = o;
            }
            FREE.swingTo = to || bestO;
        }
    }
    const d = FREE.swingTo - FREE.swing;
    FREE.swing = cut ? FREE.swingTo : FREE.swing + Math.sign(d) * Math.min(Math.abs(d), SWING.rate * dt);
}
const _t = new THREE.Vector3();
/** The frame the free / chase rig last placed the camera + what it framed (her pivot / the car): the see-through line. */
const SEEF = { f: -9, who: new THREE.Vector3(), piv: new THREE.Vector3(), clip: null };

export const cam = {
    get mode() { return st.mode; },
    get name() { return CAMS[st.mode].name; },
    cycle() {
        st.mode = (st.mode + 1) % CAMS.length;
        save3d.cam = st.mode;
        saveSoon();
        cam.snap();
        return CAMS[st.mode].name;
    },
    // (a snap is a CUT: it also ends a glide still running — one left running across a teleport swooped the picture
    //  from the old place to the new one, through whatever stood between; blend() starts its own glide after this)
    snap() { st.snap = true; bl.on = false; if (ctx.car) st.yaw = ctx.car.h; st.lookYaw = 0; st.lookPitch = 0; },
    /** The world moved under her (features/manhattan's tunnel swap: the lap's tube ↔ the town's): carry the picture
     *  rigidly — rotate by `dyaw` round (ox, oz), then move to (nx, nz) — so the frame after looks exactly like the one
     *  before. Not a cut, not a glide. */
    carry(ox, oz, nx, nz, dyaw, yaw0 = null) {
        const c = Math.cos(dyaw), sn = Math.sin(dyaw);
        const mv = v => { const x = v.x - ox, z = v.z - oz; v.x = nx + x * c + z * sn; v.z = nz - x * sn + z * c; };
        if (ctx.camera) { mv(ctx.camera.position); ctx.camera.rotation.y += dyaw; ctx.camera.updateMatrixWorld(); }
        mv(st.pos); mv(st.look); st.yaw = (yaw0 != null ? yaw0 : st.yaw) + dyaw;
        bl.on = false; st.snap = false;
    },
    /** A soft cut: the rigs jump (as with snap), the picture glides there over `sec` seconds. */
    blend(sec = 0.6, focus = null) {
        const camera = ctx.camera;
        cam.snap();
        if (!camera || ctx.view || ctx.skipping || !(sec > 0)) { bl.on = false; return; }
        // (a blend already running: leave from the pose on screen, which is what camera holds right now)
        startBlend(sec);
        // (focus: a point — her — that stays in the picture the whole glide: the look point moves from where the old
        //  picture looked at her distance to where the new one does, instead of turning the lens on its own — a swing of
        //  ~90° (the door shot → the chase cam) otherwise panned her off the side of a phone for a few frames; ci/camfix)
        if (focus && (focus.isVector3 || typeof focus === "function")) bl.focus = focus;
    },
    get blending() { return bl.on; },
    /** Tests: the running glide (on, t, dur, focus?). */
    get blendInfo() { return { on: bl.on, t: +bl.t.toFixed(3), dur: bl.dur, focus: !!bl.focus }; },
    /** Ease the camera toward a shot (cutscenes, arrivals). */
    cinematic(from, look, dt, rate = 2, fov = 50, opts = null) {
        const camera = ctx.camera;
        // a new scene (no shot in the last moment) begins with what the lens sees NOW. The look point used to be the last scene's, or the
        // world's middle: the crash scene, straight from driving, looked up the empty road for a second and a half. (Too far to glide: a cut)
        const now = ctx.time || 0;
        if (!st.snap && !(Math.abs(now - st.cineAt) < 0.3)) {
            const far = camera.position.distanceTo(from);
            if (far > BLEND_MAX) st.snap = true;
            else { st.pos.copy(camera.position); camera.getWorldDirection(st.look).multiplyScalar(Math.max(2, camera.position.distanceTo(look))).add(camera.position); }
        }
        st.cineAt = now;
        if (st.snap) { st.pos.copy(from); st.look.copy(look); st.snap = false; }
        st.pos.lerp(from, Math.min(1, dt * rate));
        st.look.lerp(look, Math.min(1, dt * rate * 1.5));
        camera.position.copy(st.pos);
        // (a scene's shot is placed off her / the car — in a town it could stand inside the houses behind the kerb: the same
        //  walls as the chase cam (cam.carClip, set by foot in a town / her home street) bring it in to this side; ci/sweep-camera)
        const fn = carLine();
        if (fn) {
            _v.subVectors(camera.position, st.look);
            const D = _v.length();
            let r = null;
            if (D > 1) try { r = fn(st.look, _v.x / D, _v.y / D, _v.z / D, D); } catch (e) { r = null; }
            const lim = r == null ? D : typeof r === "number" ? r : r.d;
            if (lim < D) camera.position.copy(st.look).addScaledVector(_v, Math.max(0.9, lim) / D);
        }
        camera.lookAt(st.look);
        camera.fov += (fov - camera.fov) * Math.min(1, dt * 2);
        camera.updateProjectionMatrix();
        // (opts.see: the point the shot is about — her chest: leaves / hedges / poles between the lens and it are cut, as
        //  behind the free camera — core/seethrough.js; ci/camfix's door shot)
        if (opts && opts.see) { SEEF.f = ctx.frames; SEEF.who.copy(opts.see); SEEF.piv.copy(opts.see); SEEF.clip = null; SEEF.free = false; SEEF.cast = opts.cast || null; SEEF.castF = ctx.frames; }
    },
    /** How far a lens can stand from `look` toward `from` before a town's wall is in the way (m; all the way where there are none). */
    clear(look, from) {
        _w.subVectors(from, look); const D = _w.length(), fn = carLine(); if (!fn || D < 0.01) return D;
        let r = null; try { r = fn(look, _w.x / D, _w.y / D, _w.z / D, D); } catch (e) { r = null; }
        return r == null ? D : Math.min(D, typeof r === "number" ? r : r.d);
    },
    /** Third-person follow behind an object (on foot). yaw defaults to the object's heading. */
    follow(obj, { dist = 5.5, height = 2.6, look = 1.3, yaw = null, fov = 58 } = {}, dt = 1 / 60) {
        const camera = ctx.camera;
        const want = (yaw == null ? obj.rotation.y : yaw) + st.lookYaw;
        st.yaw += wrapAngle(want - st.yaw) * Math.min(1, dt * 4);
        const portrait = camera.aspect < 1;
        const D = dist * (portrait ? 1.3 : 1), Hh = height * (portrait ? 1.2 : 1) + st.lookPitch * 2;
        _v.set(obj.position.x - Math.sin(st.yaw) * D, obj.position.y + Hh, obj.position.z - Math.cos(st.yaw) * D);
        if (st.snap) { st.pos.copy(_v); st.snap = false; } else st.pos.lerp(_v, Math.min(1, dt * 7));
        camera.position.copy(st.pos);
        // (nor in a train passing behind them)
        _t.set(obj.position.x, obj.position.y + look, obj.position.z); _w.subVectors(st.pos, _t);
        const far = _w.length(), big = far > 0.5 ? bigClip(_t, _w.x / far, _w.y / far, _w.z / far, far) : null;
        if (big != null && big < far) camera.position.copy(_t).addScaledVector(_w, big / far);
        _w.set(obj.position.x + Math.sin(st.yaw) * 2, obj.position.y + look, obj.position.z + Math.cos(st.yaw) * 2);
        camera.lookAt(_w);
        camera.fov += (fov + (portrait ? 14 : 0) - camera.fov) * Math.min(1, dt * 3);
        camera.updateProjectionMatrix();
    },
    /** The FREE third-person camera (on foot): it orbits obj at the player's yaw / pitch and stays where they leave it.
     *  opts: dist (m), look (pivot height over her feet), fov, y (her height to frame — default obj.position.y),
     *  feet (the ground she stands on: the lens never goes lower than 0.4 m over it),
     *  auto { yaw, k } (ease toward that yaw while the look is left alone — foot: down the road / the street),
     *  clip(tgt, dx, dy, dz, D) → the farthest the camera may sit from the pivot along that direction (walls), or
     *  { d, noLift } (noLift: don't rise over her head when that close — she's under a tree). */
    orbit(obj, { dist = 6.6, look = 1.2, fov = 58, y = null, auto = null, clip = null, camera: own = null, up = 0, maxY = Infinity, aim = "mid", feet = 0 } = {}, dt = 1 / 60) {
        // (opts.camera: a room's own camera — features/interiors, ci/doors: the SAME rig + look indoors; no world glide)
        const camera = own || ctx.camera;
        // the rig wasn't running last frame (a cutscene's shot, a script's camera): its follow point jumps to her at
        // once and the PICTURE glides from what was on screen (a blend), so nothing swoops in from a stale spot
        const fresh = FREE.frame < ctx.frames - 1;
        // (a glide already running — getting out of the car starts a 0.7 s one, and she's walking after ~0.5 s — is
        //  restarted from the picture on screen: letting it run on toward the NEW rig jumped the picture by metres)
        if (fresh && !st.snap && !ctx.skipping && !own) startBlend(bl.on ? Math.max(0.45, bl.dur - bl.t) : 0.45);
        FREE.frame = ctx.frames;
        const L = lookInput(dt);
        if (L.active) { FREE.idle = 0; FREE.reT = 0; FREE.n++; } else FREE.idle += dt;
        FREE.yaw = wrapAngle(FREE.yaw + L.yaw);
        FREE.pitch = clamp(FREE.pitch + L.pitch, LOOK.pitchMin, LOOK.pitchMax);
        if (FREE.reT > 0) {
            FREE.reT -= dt;
            FREE.yaw += wrapAngle(FREE.reYaw - FREE.yaw) * Math.min(1, dt * 9);
            FREE.pitch += (LOOK.pitch - FREE.pitch) * Math.min(1, dt * 6);
        } else if (auto && FREE.idle > LOOK.autoAfter) {
            FREE.yaw = wrapAngle(FREE.yaw + wrapAngle(auto.yaw - FREE.yaw) * Math.min(1, dt * (auto.k || 0.8)));
        }
        if (FREE.idle > LOOK.pitchBackAfter) FREE.pitch += (LOOK.pitch - FREE.pitch) * Math.min(1, dt * 0.5);
        const portrait = camera.aspect < 1;
        if (clip && !own) clip = withBig(clip);
        // (a closer framing — at a car, hotwiring — eases in rather than jumping)
        if (st.snap || fresh) { FREE.dist = dist; FREE.look = look; }
        else { FREE.dist += (dist - FREE.dist) * Math.min(1, dt * 4); FREE.look += (look - FREE.look) * Math.min(1, dt * 4); }
        const D0 = FREE.dist * (portrait ? 1.3 : 1);
        _t.set(obj.position.x, (y == null ? obj.position.y : y) + FREE.look, obj.position.z);
        if (st.snap || fresh) FREE.tgt.copy(_t);
        else if (Math.hypot(_t.x - FREE.tgt.x, _t.z - FREE.tgt.z) > 2.5) {
            // she was moved a few metres at once (a scene put her somewhere): the rig follows now, the picture glides —
            // from what's on screen (even mid-glide); moved farther than a glide may go (a teleport), it's a cut
            if (own) { /* (a room's camera: no world glide — the rig just follows) */ }
            else if (Math.hypot(_t.x - FREE.tgt.x, _t.z - FREE.tgt.z) > BLEND_MAX) bl.on = false;
            else if (!ctx.skipping) startBlend(0.35);
            FREE.tgt.copy(_t);
        } else { FREE.tgt.x += (_t.x - FREE.tgt.x) * Math.min(1, dt * 12); FREE.tgt.z += (_t.z - FREE.tgt.z) * Math.min(1, dt * 12); FREE.tgt.y += (_t.y - FREE.tgt.y) * Math.min(1, dt * 7); }
        const snapped = st.snap;
        st.snap = false;
        const cp = Math.cos(FREE.pitch), sp = Math.sin(FREE.pitch);
        // (ci/lookpass: boxed in — a wall / a house right behind her — the lens swings ROUND her to where the boom is clear
        //  rather than climbing over her head and looking straight down; the player's own look always wins)
        if (clip && !own) swingTick(dt, L.active, snapped || fresh, D0, cp, sp, clip);
        else FREE.swing = 0;
        const yawP = FREE.yaw + FREE.swing, fx = Math.sin(yawP), fz = Math.cos(yawP);
        let D = D0;
        // (feet: how high she stands. On the red steps, on a car's roof, the lens went by the street: a whole metre under her feet)
        if (FREE.tgt.y + sp * D < feet + 0.4) D = Math.max(1.6, (FREE.tgt.y - feet - 0.4) / -sp);      // looking up: slide in along the ground
        // a wall / a house between her and the camera (opts.clip — foot's: the same colliders she bumps into): the camera
        // comes in to this side of it at once, and eases back out once it's clear (no popping in and out at a corner)
        if (clip) {
            const r = clip(FREE.tgt, -fx * cp, sp, -fz * cp, D), lim = typeof r === "number" ? r : r.d;
            FREE.noLift = typeof r === "object" && !!r.noLift;
            FREE.craneW = typeof r === "object" && !!r.crane ? 1 : 0;
            // (in: at once — unless the camera's own spot is already past what's in the way (the clip's r.out: where the line
            //  leaves it), i.e. clear of it. Then it's a quick glide, ≤ CLIP_IN m/s: walking up to a car's door beside a house,
            //  the line to the camera grazed the edge of the house's padded circle and "at once" put the camera 1.7 m nearer in
            //  ONE frame (home's hop-in). A cut / a snap / the camera's own spot inside something still comes in at once)
            const soft = typeof r === "object" && r.out != null && r.out <= Math.min(FREE.clipD, D), was = Math.min(FREE.clipD, D);
            if (snapped || fresh || (lim < FREE.clipD && !soft)) FREE.clipD = lim;
            else if (lim < FREE.clipD) FREE.clipD = Math.max(lim, Math.min(FREE.clipD, D) - CLIP_IN * dt);
            else FREE.clipD = Math.min(lim, FREE.clipD + Math.min((D - FREE.clipD) * Math.min(1, dt * 4), dt * 7) + dt * 1.5);     // (≤ ~8.5 m/s: a slow frame can't pop it back out in one go — ci/doors)
            // (…and before it's there: the boom swinging round behind her, or she walking past a corner, brings a wall between them — the
            //  lens came in 3–4 m in ONE frame. So look where both will be over the next third of a second and come in on the way:
            //  as fast as that needs, no faster; ci/polish-engine)
            if (snapped || fresh) FREE.seenT = FREE.turn = 0;
            else if (!own && dt > 0) {
                const w1 = clamp(wrapAngle(yawP - FREE.wasYaw) / dt, -4, 4), vx = clamp((FREE.tgt.x - FREE.wasX) / dt, -9, 9), vz = clamp((FREE.tgt.z - FREE.wasZ) / dt, -9, 9);
                // (a turn is still a turn when one frame of it stands still — the swing off a wall nudges the lens back every fourth: it forgot
                //  the wall on that frame and met it unprepared)
                const w = FREE.turn = Math.abs(w1) >= Math.abs(FREE.turn || 0) ? w1 : (FREE.turn || 0) + (w1 - (FREE.turn || 0)) * Math.min(1, dt * 7);
                let rate = 0;
                // (something narrow falls between two of the looks for a frame or two: what was seen coming still is, till its time)
                if ((FREE.seenT -= dt) > 0.02 && was > FREE.seenL) rate = (was - FREE.seenL) / FREE.seenT;
                if (Math.abs(w) > 0.1 || Math.hypot(vx, vz) > 0.5) for (const k of AHEAD_S) {
                    const a = yawP + w * k; _ah.set(FREE.tgt.x + vx * k, FREE.tgt.y, FREE.tgt.z + vz * k);
                    const q = clip(_ah, -Math.sin(a) * cp, sp, -Math.cos(a) * cp, D), l = typeof q === "number" ? q : q.d;
                    if (l < was) { const v = (was - l) / k; if (v > rate) { rate = v; FREE.seenL = l; FREE.seenT = k; } }
                } else { rate = 0; FREE.seenT = 0; }
                if (rate) FREE.clipD = Math.min(FREE.clipD, was - Math.min(rate, AHEAD_MPS) * dt);
            }
            D = Math.min(D, FREE.clipD);
            FREE.goD = Math.min(lim, FREE.seenT > 0 ? FREE.seenL : 99);      // (where it's going)
        } else { FREE.goD = 99; FREE.clipD = 99; FREE.noLift = false; FREE.craneW = 0; }
        FREE.wasYaw = yawP; FREE.wasX = FREE.tgt.x; FREE.wasZ = FREE.tgt.z;
        // (ci/polish3: the clip asked to CRANE — stopped close at a house's front: up to 1.3 m higher the shorter the boom,
        //  eased, looking on ahead and down: her whole body + where she's going)
        FREE.crane = FREE.crane || 0;
        const craneTo = FREE.craneW ? Math.min(1.3, Math.max(0, D0 - D) * 0.3) : 0;
        FREE.crane = snapped || fresh ? craneTo : FREE.crane + (craneTo - FREE.crane) * Math.min(1, dt * 4);
        const crane = FREE.crane;
        // (pressed right up against a wall: rather than sit in it, the camera rises over her head and looks down)
        // (ci/lookpass: at most SWING.lift — over that the lens looked straight down at the top of her head)
        const liftAt = D => {
        let lift = D < 1.5 && !FREE.noLift ? Math.min(SWING.lift, (1.5 - D) * 1.4) : 0;
        // (never in her hair: the lens at least SWING.head from her pivot — up over her, not into her)
        // (measured from her HEAD — the pivot sits ~SWING.headUp below the top of it)
        if (clip && !own && !FREE.noLift) { const hz = cp * D, vy = sp * D + lift - SWING.headUp; if (hz * hz + vy * vy < SWING.head * SWING.head) lift = Math.max(lift, SWING.headUp + Math.sqrt(Math.max(0, SWING.head * SWING.head - hz * hz)) - sp * D); }
        return lift; };
        let lift = liftAt(D);
        // (…and it rises on the way in, for where the wall will have it a moment from now: it went up over her a whole metre in ONE frame,
        //  at some angles of a turn and not at others — "1.4 m, one run in five"; ci/polish-engine)
        if (clip && !own) {
            // (…but not when that place is under a roof the lens has to stay below: up first and pushed down again was a step of its own)
            let ahead1 = FREE.goD < D ? liftAt(FREE.goD) : 0;
            if (ahead1 > lift && clip.maxYAt) {
                let my = null; try { my = clip.maxYAt(FREE.tgt.x - fx * cp * FREE.goD, FREE.tgt.z - fz * cp * FREE.goD); } catch (e) { my = null; }
                if (my != null) ahead1 = Math.min(ahead1, Math.max(lift, my - FREE.tgt.y - sp * D));
            }
            const to = Math.max(lift, ahead1), d = to - (FREE.lift || 0);
            let up1 = snapped || fresh ? lift : (FREE.lift || 0) + clamp(d, -LIFT_MPS * dt, LIFT_MPS * dt);
            // (on its way up it still keeps HEAD_MIN from her head)
            const hz = cp * D, vy = sp * D + up1 - SWING.headUp;
            if (up1 < lift && hz * hz + vy * vy < HEAD_MIN * HEAD_MIN) up1 = Math.min(lift, SWING.headUp + Math.sqrt(Math.max(0, HEAD_MIN * HEAD_MIN - hz * hz)) - sp * D);
            lift = FREE.lift = up1;
        } else FREE.lift = lift;
        // (opts.up: a room's lens sits this much higher, looking down a little over her shoulder — ci/talkcam step 3 — and
        //  never over opts.maxY, the room's ceiling less a margin)
        const upNow = up > 0 ? Math.max(0, Math.min(up, maxY - (FREE.tgt.y + sp * D + lift))) : 0;
        camera.position.set(FREE.tgt.x - fx * cp * D, FREE.tgt.y + sp * D + lift + upNow + crane, FREE.tgt.z - fz * cp * D);
        // (a clip may cap the lens's height where it stands — foot's: under / by the family porch roof, so the roof stays
        //  above the picture; eased, so walking past the porch the lens dips + rises smoothly; lookpass6 G)
        if (clip && clip.maxYAt && !own) {
            let my = null; try { my = clip.maxYAt(camera.position.x, camera.position.z); } catch (e) { my = null; }
            // (pinned in close behind her the "never in her hair" lift wins: the cap would bring the lens down into her head)
            // (…and so does the rise that's on its way: left out of the cap, the lens went up through the porch roof coming in past it. What the
            //  cap holds back lets go slowly, so it never brings the lens nearer than HEAD_MIN to her head)
            const cut = my != null && camera.position.y > my && D >= SWING.head ? camera.position.y - my : 0;
            FREE.capY = snapped || fresh ? cut : (FREE.capY || 0) + (cut - (FREE.capY || 0)) * Math.min(1, dt * (cut > (FREE.capY || 0) ? 14 : 5));      // (down quickly, up gently)
            // (the rise over her goes faster than the cap eases in: over the limit already, or about to be, the lens at least never climbs)
            if (cut > 0 && !snapped && !fresh && FREE.wasY != null) FREE.capY = Math.max(FREE.capY, Math.min(cut, camera.position.y - FREE.wasY));
            if (FREE.capY > 1e-3) {
                const hz = cp * D, y0 = camera.position.y, clear = hz < HEAD_MIN ? FREE.tgt.y + SWING.headUp + Math.sqrt(HEAD_MIN * HEAD_MIN - hz * hz) : -Infinity;
                camera.position.y = Math.max(FREE.tgt.y - 0.2, Math.min(y0, clear), y0 - FREE.capY);
            }
        } else FREE.capY = 0;
        if (!own) FREE.wasY = camera.position.y;
        // the look point sits a little ahead of her (she stands a touch low in the frame, the way she's going)
        // (risen over her head against a wall / a room's door: the look point comes in toward her, so she stays in frame)
        // (a ROOM's camera — opts.camera — aims nearer and at her middle: 1.8 m ahead at chest height, a raised lens in a small
        //  room dropped her to the bottom of a phone with her feet cut off; ci/camfix)
        //  (opts.aim "ahead": a room's camera at someone's ✋ looks on past her toward them, as the street camera does)
        const mid = own && aim !== "ahead";
        const ahead = mid ? Math.max(0.5, 1.1 - Math.min(0.6, lift * 1.2) - upNow * 0.25) : 1.8 - Math.min(own ? 1.5 : 0.6, lift * 1.2);
        const lookY = mid ? FREE.tgt.y - FREE.look + 0.95 - lift * 0.2 : FREE.tgt.y - 0.05 - lift * 0.3 + upNow * 0.15 - crane * (portrait ? 0.2 : 0.6);
        camera.lookAt(FREE.tgt.x + fx * ahead, lookY, FREE.tgt.z + fz * ahead);
        camera.fov += (fov + (portrait ? 14 : 0) - camera.fov) * Math.min(1, dt * 3);
        camera.updateProjectionMatrix();
        if (own) return;
        st.pos.copy(camera.position);
        st.yaw = FREE.yaw;
        // (her leaves-see-through line this frame: core/seethrough.js; + the walls a glide must not pass through)
        SEEF.f = ctx.frames; SEEF.who.copy(FREE.tgt); SEEF.piv.copy(FREE.tgt); SEEF.clip = clip; SEEF.free = true;
    },
    /** The free camera's state: yaw / pitch (rad), idle (s since the player last looked), looks (how many frames they did). */
    free: {
        // (the yaw ON SCREEN: the player's + the swing round a wall — "up" walks away from what she sees; setting it ends a swing)
        get yaw() { return wrapAngle(FREE.yaw + FREE.swing); }, set yaw(v) { FREE.yaw = wrapAngle(v); FREE.swing = 0; FREE.swingTo = 0; },
        /** How far the lens has swung round her off a wall (rad; ci/lookpass) — tests. */
        get swing() { return FREE.swing; },
        get pitch() { return FREE.pitch; }, set pitch(v) { FREE.pitch = clamp(v, LOOK.pitchMin, LOOK.pitchMax); },
        get idle() { return FREE.idle; },
        get looks() { return FREE.n; },
        /** How far the walls let it sit right now (m; 99 = nothing in the way) — tests. */
        get clipD() { return FREE.clipD; },
        /** How far it has craned up (m; ci/polish3) — tests. */
        get crane() { return FREE.crane || 0; },
        /** Is the free camera the one on screen (it ran last frame)? */
        get on() { return FREE.frame >= ctx.frames - 1; },
        /** Start from where the camera is looking right now (no swing when the rig takes over). */
        fromCamera(c = ctx.camera) {
            if (!c) return;
            c.getWorldDirection(_t);
            if (Math.hypot(_t.x, _t.z) > 1e-3) FREE.yaw = Math.atan2(_t.x, _t.z);
            FREE.pitch = LOOK.pitch; FREE.idle = 9; FREE.reT = 0;
        },
        /** A room let go of the rig (ci/doors): the next orbit() starts fresh (its follow point jumps to her). */
        release() { FREE.frame = -9; },
        /** Swing it back behind a yaw (R3 / V on foot), over a moment. */
        recentre(yaw) { FREE.reYaw = yaw; FREE.reT = 0.45; },
        reset(yaw = 0, pitch = LOOK.pitch) { FREE.yaw = wrapAngle(yaw); FREE.pitch = pitch; FREE.idle = 9; FREE.reT = 0; FREE.swing = FREE.swingTo = 0; },
    },
    update(dt) {
        updateCamera(dt); applyBlend(dt);
        // 🎥 a conversation on foot outdoors: the two-shot sits on top of the free rig's pose (core/talkcam.js)
        let tw = 0;
        if (cam.post && SEEF.f === ctx.frames && SEEF.free && ctx.camera) { try { tw = cam.post(ctx.camera, dt, SEEF.clip) || 0; } catch (e) { console.error("[talkcam]", e); } }
        // a tree's leaves between the lens and her (on foot) / the car (the chase cam) thin out — core/seethrough.js;
        // off for every other shot (cutscenes, the title, Lulu's eyes). In a talk shot: toward the middle of the pair (ci/camfix)
        if (SEEF.f === ctx.frames && ctx.camera) { const ps = (tw > 0.3 || cam.postSeeOn) && cam.postSee; SEE.set(ctx.camera.position, ps ? cam.postSee : SEEF.who, ps ? cam.postSeeR || 0 : 0); } else SEE.off();
        // (ci/lookpass: a passer-by right at the lens on foot is left out of the picture — core/lensfolk.js; never a talk shot)
        //  (…and, a scripted shot that names its people — opts.cast —: nobody walks through between the lens and them)
        const cast = SEEF.castF === ctx.frames ? SEEF.cast : null;
        lensFolk(SEEF.f === ctx.frames && (SEEF.free || cast) && ctx.camera && !(tw > 0.3 || cam.postSeeOn) ? ctx.camera.position : null, SEEF.who, cast);
    },
    /** (camera, dt, clip) → a post-step on the free rig's picture outdoors (core/talkcam.js sets it). */
    post: null,
    /** (talkcam) what its shot is about — the middle of the pair: the see-through tube's far end while it's on. */
    postSee: null, postSeeR: 0, postSeeOn: false,
    /** (a, b) → how badly trees / poles / parked cars stand on the line a → b (0 clear) — foot sets it (ci/camfix). */
    lineBlock: null,
    /** (tgt, dx, dy, dz, D) → how far the CHASE cam may sit from the car (walls) | null — foot sets it in a town. */
    carClip: null,
    /** How far the walls let the chase cam sit right now (m; 99 = nothing in the way) — tests. */
    get carClipD() { return CAR.clipD; },
    /** The upright lens shift on the picture this frame (a share of its height; 0 sideways / off the chase cam). */
    get shift() { return st.shiftOn ? st.shift : 0; },
    /** The upright chase framing (tunables: dist / height factors, fov added, ahead + look of the aim point, shift). */
    upright: UPRIGHT,
    /** The chase lens's swing round the car off a wall right now (rad; 0 = behind her) — tests. */
    get carSwing() { return CAR.swing; },
    /** The last frame the camera cut on its own (a glide that would have gone through a wall) — tests. */
    get cutFrame() { return CUT.f; },
    /** Who held the lens this frame + how the chase cam stood (qawatch: what a flat picture was made of). */
    get rig() { return { who: st.who, yaw: st.yaw, lookYaw: st.lookYaw, back: !!input.lookBack, clip: CAR.clipD, tv: CAR.tvT, over: CAR.over, swing: CAR.swing, rise: CAR.rise, glide: !!bl.on, at: { x: st.pos.x, y: st.pos.y, z: st.pos.z } }; },
    state: st,
};
ctx.cam = cam;

function startBlend(sec) {
    const camera = ctx.camera;
    if (!camera) return;
    // (a blend already running: leave from the pose on screen, which is what camera holds right now)
    bl.pos.copy(camera.position); bl.quat.copy(camera.quaternion); bl.fov = camera.fov;
    bl.on = true; bl.fresh = true; bl.t = 0; bl.dur = sec; bl.focus = null;
}

/** After the rig has placed the camera: ease the picture from the pose cam.blend() captured to that placement. */
function applyBlend(dt) {
    if (!bl.on) return;
    const camera = ctx.camera;
    if (bl.fresh) {
        bl.fresh = false;
        if (camera.position.distanceTo(bl.pos) > BLEND_MAX) { bl.on = false; return; }      // a teleport: cut
        // (round her the short way if that's clear of walls — checked once, against where the rig stands now —, else the
        //  long way, else the straight chord)
        // (no focus given and a wall on the straight way: round her then — ci/polish-road)
        bl.clip = 1e9; bl.soft = true;
        if (!bl.focus && chordBlocked(camera.position)) bl.focus = whoNow;
        const fo = bl.focus ? (typeof bl.focus === "function" ? bl.focus() : bl.focus) : null;
        bl.arc = 0;
        if (fo) { bl.fo0.copy(fo); rigBearing(camera, fo); for (const w of [1, -1]) { bl.sg = 0; if (arcClear(fo, camera.position, w)) { bl.arc = w; break; } } }
        if (!bl.arc) bl.sg = 0;
        // (a long swing takes longer — at most ~0.6 m a 30 fps frame at its fastest, never over 3 s (half round her) — not a whip pan)
        if (fo) bl.dur = Math.max(bl.dur, Math.min(ARC_MAX_S, (bl.arc ? arcLength(fo, camera.position, bl.arc) : camera.position.distanceTo(bl.pos)) / ARC_MPS));
    }
    bl.t += dt;
    const k = bl.t / bl.dur;
    if (k >= 1) { bl.on = false; return; }
    const e = ease(k);
    _rig.copy(camera.position);
    const fo = bl.arc && bl.focus ? (typeof bl.focus === "function" ? bl.focus() : bl.focus) : null;
    if (fo) { rigBearing(camera, fo); arcAt(fo, _rig, e, bl.arc, camera.position).lerp(_rig, Math.pow(e, 8)); }
    else camera.position.lerpVectors(bl.pos, camera.position, e);
    // (a glide that would pass through a wall — the title's street shot to her on her lot, through the neighbours' house:
    //  one flat colour for 8 frames — ends there: a cut to the rig's own pose, which is clear of the walls; ci/sweep-camera)
    if (SEEF.f === ctx.frames && SEEF.clip) {
        _v.subVectors(camera.position, SEEF.piv);
        const D = _v.length();
        if (D > 0.6) {
            let r = null;
            try { r = SEEF.clip(SEEF.piv, _v.x / D, _v.y / D, _v.z / D, D); } catch (err) { r = null; }
            const lim = r == null ? D : typeof r === "number" ? r : r.d != null ? r.d : D;
            // (ci/polish-road: held in on her side of the wall and let out again as it clears, the glide goes on. It used to CUT to
            //  the rig, 6–22 m in one frame: her let out of a friend's car as he's arrested. Only a wall right at her, or one far
            //  off from a picture that never was of her, still cuts)
            if (lim < D - 0.3 && (lim < 1.3 || D - lim > 9)) { bl.on = false; camera.position.copy(_rig); st.pos.copy(_rig); CUT.f = ctx.frames; return; }
            const want = lim < D - 0.3 ? lim : D;
            // (the picture on screen was already behind something when the glide set off — her first step beside her wreck: 6 m in ONE frame.
            //  Then it comes in fast, not at once; a wall that only turns up on the way still holds it at once)
            if (bl.soft) { bl.clip = Math.max(want, Math.min(D, bl.clip) - AHEAD_MPS * dt); if (bl.clip <= want) bl.soft = false; }
            else bl.clip = want < bl.clip ? want : Math.min(want, bl.clip + dt * 12);
            if (bl.clip < D) camera.position.copy(SEEF.piv).addScaledVector(_v, bl.clip / D);
        }
    }
    if (bl.focus) {
        // (the rig's look point at her distance, and the old picture's: the glide looks along the line between them)
        // (focus: a point, or a function → one — where she is THIS frame)
        const f = typeof bl.focus === "function" ? bl.focus() : bl.focus;
        if (f) {
            _w.set(0, 0, -1).applyQuaternion(camera.quaternion);
            _t.copy(_rig).addScaledVector(_w, Math.max(1, _rig.distanceTo(f)));
            _w.set(0, 0, -1).applyQuaternion(bl.quat);
            bl.look0.copy(bl.pos).addScaledVector(_w, Math.max(1, bl.pos.distanceTo(bl.arc ? bl.fo0 : f)));
            if (bl.arc) bl.look0.add(f).sub(bl.fo0);      // (round her: the old picture's look rides along with her too)
            _t.lerpVectors(bl.look0, _t, e);
            camera.lookAt(_t);
        }
    } else {
    _q.copy(camera.quaternion);
    camera.quaternion.slerpQuaternions(bl.quat, _q, e);
    }
    camera.fov = bl.fov + (camera.fov - bl.fov) * e;
    camera.updateProjectionMatrix();
}
const LIFT_MPS = 18, HEAD_MIN = 1.0;      // (how fast the lens may rise over her head / come down again)
const AHEAD_MPS = 36;      // (…and at most this fast: a turn that starts right beside a wall gives no warning)
const AHEAD_S = [0.11, 0.22, 0.33], _ah = new THREE.Vector3();
const _q = new THREE.Quaternion(), _rig = new THREE.Vector3(), _arc = new THREE.Vector3();
// (round her, not through her: with a focus the glide swings round it — the distance, the bearing and the height each ease
//  on their own — where the straight chord from the door shot to the chase cam dipped to ~3 m off the car and back out, two
//  moves in one; ci/fixes7)
function arcAt(fo, to, e, way, out) {
    // (the old picture's place is held relative to her as she drives off: a swing ROUND her, not toward a spot she left)
    const ax = bl.pos.x - bl.fo0.x, az = bl.pos.z - bl.fo0.z, ra = Math.hypot(ax, az), rb = Math.hypot(to.x - fo.x, to.z - fo.z), aa = Math.atan2(ax, az);
    const sw = swing(bl.ab - aa, way), r = ra + (rb - ra) * e, an = aa + sw * e;
    return out.set(fo.x + Math.sin(an) * r, bl.pos.y + (to.y - bl.pos.y) * e, fo.z + Math.cos(an) * r);
}
/** The swing (rad) to the rig's bearing: the short way (way 1) or the long way (−1), round the same side all glide long
 *  (the side is fixed when the glide starts — a target near the far side of her would otherwise flip it mid-swing). */
function swing(d, way) {
    let sw = wrapAngle(d);
    if (!bl.sg) bl.sg = (way > 0 ? 1 : -1) * (Math.sign(sw) || 1);
    if (bl.sg > 0 && sw < 0) sw += Math.PI * 2;
    else if (bl.sg < 0 && sw > 0) sw -= Math.PI * 2;
    return sw;
}
/** The side of her the rig's lens is on, from where it LOOKS (steady even when a wall has pulled the lens in over her,
 *  where its own bearing from her swings about). */
function rigBearing(camera, fo) {
    _w.set(0, 0, -1).applyQuaternion(camera.quaternion);
    const h = Math.hypot(_w.x, _w.z);
    if (h > 0.2) bl.ab = Math.atan2(-_w.x, -_w.z);
    else if (bl.ab == null) bl.ab = Math.atan2(camera.position.x - fo.x, camera.position.z - fo.z);
}
const ARC_MPS = 8.4, ARC_MAX_S = 3;      // (9 was 0.63 m a frame on the long way round to her passenger door)
/** About how far (m) the lens travels swinging round `fo` to `to` the `way` way. */
function arcLength(fo, to, way) {
    const ax = bl.pos.x - bl.fo0.x, az = bl.pos.z - bl.fo0.z, ra = Math.hypot(ax, az), rb = Math.hypot(to.x - fo.x, to.z - fo.z);
    const sw = swing(bl.ab - Math.atan2(ax, az), way);
    return Math.hypot(Math.abs(sw) * (ra + rb) / 2, Math.abs(rb - ra), Math.abs(to.y - bl.pos.y));
}
/** Is the swing round `fo` to `to` clear of the walls the rig knows this frame (no clip known: yes)? */
function arcClear(fo, to, way) {
    if (SEEF.f !== ctx.frames || !SEEF.clip) return true;
    for (const e of [0.2, 0.4, 0.6, 0.8]) {
        _v.subVectors(arcAt(fo, to, e, way, _arc), SEEF.piv);
        const D = _v.length();
        if (D < 0.6) continue;
        let r = null;
        try { r = SEEF.clip(SEEF.piv, _v.x / D, _v.y / D, _v.z / D, D); } catch (err) { r = null; }
        const lim = r == null ? D : typeof r === "number" ? r : r.d;
        if (lim < D - 0.3) return false;
    }
    return true;
}
const whoNow = () => SEEF.who;
/** A wall on the straight way from the old picture to `to`, as seen from her? */
function chordBlocked(to) {
    if (SEEF.f !== ctx.frames || !SEEF.clip) return false;
    for (const e of [0.2, 0.4, 0.6, 0.8]) {
        _v.lerpVectors(bl.pos, to, e).sub(SEEF.piv);
        const D = _v.length();
        if (D < 0.6) return true;          // (straight through her)
        let r = null;
        try { r = SEEF.clip(SEEF.piv, _v.x / D, _v.y / D, _v.z / D, D); } catch (err) { r = null; }
        if ((r == null ? D : typeof r === "number" ? r : r.d != null ? r.d : D) < D - 0.3) return true;
    }
    return false;
}
/** The last frame the camera CUT on its own (a glide stopped at a wall) — tests: a declared cut, not a glitch. */
const CUT = { f: -9 };

// ── the chase cam's walls (cam.carClip — set by foot while she's in a TOWN; null on the highway: no cost there) ──
// Like the free camera on foot: a house / a block / the circle's statue / a tree's leaves between the car and the camera
// brings it in at once to this side (rising a little when it's very close), then it eases back out.
const CAR = { clipD: 99, rise: 0, lift: 0, tvT: 0, tvIn: false, hold: 0, swing: 0, swingTo: 0, swingT: 0, over: 0, overTo: 0 }, _cp = new THREE.Vector3();
// 🎥 (ci/lookpass2-carcam — every session's first in-car frame: her car stands nose-out in the driveway, the garage right
//  behind it; the lens was held in and climbed over to look straight down, upright the car cut off.) Stopped (or crawling)
//  with a wall behind, the lens first SWINGS round the car to the open side at its normal height — the smallest turn
//  that's clear — and swings back behind her once she drives off; it climbs (camfix2) only when no side is open. Moving,
//  the climb is capped: never a top-down at speed.
const SWING_TRY = [0.6, -0.6, 1.0, -1.0, 1.4, -1.4, 1.85, -1.85], SWING_SLOW = 3, SWING_EVERY = 0.25;
const MOVE_LIFT = 1.6, MOVE_RISE = 0.35;
// (ci/polish6-carcam: driving off with the lens swung round, the look stayed 4 m AHEAD along the swung line — upright, the
//  car broadside close up slid half out of the picture as the swing unwound. While the swing is big the look is drawn onto
//  the car itself (SWING_AIM rad = all of it). Unwinding faster is no cure: the lens comes back behind her while the garage
//  still is, and the wall pulls it in close and high)
const SWING_AIM = 0.6;
/** The walls the driving camera knows: foot's (a town, a rest area, the airport) + the big things (core/bigthings.js). */
const NONE = () => null;
const carLine = () => { const w = withBig(cam.carClip || NONE); return w === NONE ? null : w; };
/** The chase lens's swing round the car this frame (rad), from the walls the clip knows (cam.carClip). */
function carSwing(dt, yaw, dist, height, sp, looking, snapped) {
    const fn = carLine(), car = ctx.car;
    // (out on the highway only for a big thing: spun round by the train, the lens goes to the open side of the car)
    _cp.set(car.pos.x, 1.4, car.pos.z);
    const town = (!!(ctx.town && ctx.town.active) && !(ctx.exits && ctx.exits.inside)) || CAR.swingTo !== 0 || bigClip(_cp, -Math.sin(yaw) * 0.98, 0.17, -Math.cos(yaw) * 0.98, dist) != null;
    if (!fn || !town || looking || Math.abs(sp) > SWING_SLOW) CAR.swingTo = 0;
    else if (snapped || (CAR.swingT -= dt) <= 0) {
        CAR.swingT = SWING_EVERY;
        _cp.set(car.pos.x, 1.4, car.pos.z);
        const dy = height - 1.4, D = Math.hypot(dist, dy);
        const lim = o => { const a = yaw + o, r = fn(_cp, -Math.sin(a) * dist / D, dy / D, -Math.cos(a) * dist / D, D); return r == null ? 99 : typeof r === "number" ? r : r.leaves != null ? 99 : r.d; };
        if (lim(CAR.swingTo) >= D * 0.85) { /* the current swing is still clear: keep it (no hunting) */ }
        else if (lim(0) >= D * 0.8) CAR.swingTo = 0;
        else { let best = CAR.swingTo; for (const o of SWING_TRY) if (lim(o) >= D * 0.85) { best = o; break; } CAR.swingTo = best; }
    }
    CAR.swing = snapped ? CAR.swingTo : CAR.swing + (CAR.swingTo - CAR.swing) * Math.min(1, dt * (CAR.swingTo ? 2.5 : 1.5));
    return CAR.swing;
}
// (ci/fixes7 — the owner: "on Ocean Parkway's service road the camera cuts back and forth". The lens is pulled in by what
//  ENCLOSES it — a wall, a block, the garage, a big trunk, a vehicle the lens would sit in — never by what merely passes:
//  a tree's leaves (the see-through cuts them: foot/jump.js camClip's `leaves`), a car crossing the line for a moment
//  (it has to stay there TV_DWELL s first, unless the lens is inside it). Once in, the lens waits OUT_HOLD s of clear
//  line before it eases back out while she's moving, and its climb over a wall (camfix2) eases instead of jumping.)
const CAR_GRAZE = 2.5, CAR_IN = 30;      // (m: a shorter way in than this glides · m/s)
const TV_DWELL = 0.3, OUT_HOLD = 0.7, TV_CLOSE = 2.5;
// (ci/polish-road: in a CHASE there is always a cruiser on her bumper, and each one squeezed the lens in onto the back of her
//  head — at 72 mph, when she most needs to see the road. Something as low as a car is looked OVER: the lens rises just
//  enough, up to OVER_MAX m; a truck / a bus still brings it in)
const OVER_MAX = 1.8;
/** The first traffic vehicle on the line from the pivot to the lens (an upright box per car, padded) → its distance
 *  along the line (≥ 1 m: one touching her bumper still leaves the lens on her side) | null. A handful of cars near her. */
function trafficClip(p, dx, dy, dz, D) {
    const T = ctx.traffic;
    CAR.tvIn = false; CAR.overTo = 0;
    if (!T || !T.cars || !T.cars.length) return null;
    let best = null;
    for (const c of T.cars) {
        const o = c.obj, sp = c.spec;      // (the boxes: core/bigthings.js lineBox)
        if (!o || !sp || !o.parent || !o.visible) continue;
        const cx = o.position.x - p.x, cz = o.position.z - p.z, reach = D + sp.len * 0.5 + 1;
        if (cx * cx + cz * cz < 1) continue;      // (her other car, left on the very spot a new run starts from: not behind her, and the lens sat in her hair for the countdown)
        if (cx * cx + cz * cz > reach * reach) continue;
        const hit = lineBox(p, dx, dz, D, o.position.x, o.position.z, Number.isFinite(c.h) ? c.h : o.rotation.y, sp.len * 0.5 + 0.35, (sp.halfW || 1) + 0.35);
        if (!hit) continue;
        const [t0, t1] = hit;
        const top = (sp.mass || 1) >= 2.5 || sp.len > 6.5 ? 3.8 : (sp.mass || 1) >= 1.7 ? 2.5 : 2.1;     // (a truck / a bus / an ambulance · a big SUV · a car)
        if (p.y + dy * t0 > top) continue;      // (the line passes over its roof)
        const up = (top + 0.12 - p.y) * D / Math.max(t0, 0.5) - dy * D;
        if (top < 3 && up <= OVER_MAX) { CAR.overTo = Math.max(CAR.overTo, up); continue; }
        // (the lens itself is inside it — or right behind it, TV_CLOSE m: a truck knocked sideways between them after a spin was the
        //  whole picture in one flat colour for the dwell; sweeproad3, ci/polish-road)
        if (t1 >= D - TV_CLOSE && p.y + dy * D < top) CAR.tvIn = true;
        if (best == null || t0 < best) best = t0;
    }
    return best == null ? null : Math.max(1, best - 0.3);
}
function carClip(snapped, dt) {
    carClip0(snapped, dt);
    // up over a low car behind (out at once when the lens is let go; eased both ways, never in a wall's grip)
    const to = CAR.clipD < 90 ? 0 : CAR.overTo;
    CAR.over += (to - CAR.over) * (snapped ? 1 : Math.min(1, dt * (to > CAR.over ? 4.5 : 1.6)));
    if (CAR.over > 0.002) ctx.camera.position.y += CAR.over;
}
function carClip0(snapped, dt) {
    const fn = carLine(), car = ctx.car, camera = ctx.camera;
    _cp.set(car.pos.x, 1.4, car.pos.z);
    const vx = st.pos.x - _cp.x, vy = st.pos.y - _cp.y, vz = st.pos.z - _cp.z, D = Math.hypot(vx, vy, vz);
    let r = fn && D > 0.5 ? fn(_cp, vx / D, vy / D, vz / D, D) : null;
    // (the traffic too, everywhere: a truck / a bus / a tailgater right behind her — after a spin, or passing through
    //  the lens — was the whole picture in one flat colour; redsweep5, sweeproad3)
    // (a tree's crown alone: the leaves are cut, the lens stays where it is — ci/fixes7)
    if (r != null && typeof r === "object" && r.leaves != null) r = r.leaves >= D - 1e-3 ? null : { d: r.leaves, noLift: r.noLift };
    let tv = D > 0.5 ? trafficClip(_cp, vx / D, vy / D, vz / D, D) : null;
    CAR.tvT = tv != null ? CAR.tvT + dt : 0;
    if (tv != null && !snapped && !CAR.tvIn && CAR.tvT < TV_DWELL) tv = null;      // (passing through the line: not yet)
    if (tv != null && (r == null || tv < (typeof r === "number" ? r : r.d))) r = { d: tv, noLift: true, big: !!(r && r.big) };
    const moving = car.speed > 3;
    let lim = r == null ? 99 : typeof r === "number" ? r : r.d;
    if (snapped || lim < CAR.clipD) {
        // (a corner of the terminal grazed on the way round the kerb took it 1.8 m nearer in ONE frame: a short way in is a quick glide, three
        //  frames at most; a real wall across the line, or a lens that stands in something, is still a cut. A big thing always is one: the glide
        //  went through the freight train's boxcar, 2 or 3 frames inside it; lensbig)
        const was = Math.min(D, CAR.clipD), soft = !snapped && !CAR.tvIn && !(r && r.big) && was - lim < CAR_GRAZE;
        CAR.clipD = soft ? Math.max(lim, was - CAR_IN * dt) : lim; CAR.hold = OUT_HOLD;
    }
    else if (lim > CAR.clipD + 1e-3) {
        // (clear again: hold a moment while she's moving — the next tree / car / post a second on mustn't pump it)
        CAR.hold = moving ? CAR.hold - dt : 0;
        if (CAR.hold <= 0) CAR.clipD = Math.min(lim, CAR.clipD + Math.min((Math.min(D, lim) - CAR.clipD) * Math.min(1, dt * 3) + dt * 1.5, dt * 6));     // (≤ 6 m/s: never a step out)
    }
    if (CAR.clipD >= D) { CAR.clipD = r == null ? 99 : CAR.clipD; CAR.rise = 0; CAR.lift = 0; return; }
    const d = Math.min(D, CAR.clipD);
    const k = d / D;
    // (ci/camfix2: a WALL held in close — the hedge / garage / house behind the car at the home start — used to leave the
    //  lens at her head height 3 m back, the Chanukah menorah on the trunk filling half an upright screen. Now the lens
    //  climbs by what the wall took away (more on a narrow screen) and the look drops onto the car: a high three-quarter
    //  view, the whole car in frame, a tall decoration under her instead of between. Not up into a tree's leaves / not
    //  over a truck — those keep the small lift.)
    // (only among a town's houses + hedges: a rest area's buildings / the terminal have roofs that overhang their walls — a
    //  lens climbing beside one ended up in the eaves; there the small lift stays — sweepcamera's rest-area check)
    const noLift = r != null && typeof r === "object" && r.noLift;
    const town = !!(ctx.town && ctx.town.active) && !(ctx.exits && ctx.exits.inside);
    const port = (camera.aspect || 1) < 0.9;
    const lost = D - d;
    const fast = Math.abs(car.speed || 0) > SWING_SLOW + 1;
    const lift0 = noLift ? 0 : Math.min(fast ? MOVE_LIFT : 99, Math.max(d < 2.5 ? (2.5 - d) * 0.8 : 0, town ? Math.min(5.5, lost * (port ? 0.7 : 1.0)) : 0));
    const rise0 = noLift || !town ? 0 : Math.min(fast ? MOVE_RISE : 1, lost / Math.max(2, D * 0.6));
    // (the climb eases: a wall coming in at once mustn't throw the lens 2 m up in one frame — ci/fixes7)
    const e = snapped ? 1 : Math.min(1, dt * 5);
    CAR.lift += (lift0 - CAR.lift) * e; CAR.rise += (rise0 - CAR.rise) * e;
    if (d < 2.5 && !noLift) CAR.lift = Math.max(CAR.lift, (2.5 - d) * 0.8);      // (right at the car: up over it at once)
    const lift = CAR.lift;
    camera.position.set(_cp.x + vx * k, _cp.y + vy * k + lift, _cp.z + vz * k);
    st.pos.copy(camera.position);     // (so a shot that starts from here — climbing out, a scene — starts outside the wall too)
}

function updateCamera(dt) {
    const camera = ctx.camera, car = ctx.car, G = ctx.G;
    if (st.shiftOn) { st.shiftOn = false; camera.updateProjectionMatrix(); }       // (last frame's upright lens shift off: whoever draws now starts clean)
    const def = ctx.states[ctx.state];
    // the car's look: HELD — the right stick / a drag turns it and it stays a moment, then drifts back behind the car
    // (outside a driving state it just settles to the middle; the free camera on foot keeps its own)
    const L = lookInput(dt);
    if (def && def.driving && L.active) {
        st.lookIdle = 0;
        st.lookYaw = wrapAngle(st.lookYaw + L.yaw);
        st.lookPitch = clamp(st.lookPitch + L.pitch * 0.55, LOOK.carPitch[0], LOOK.carPitch[1]);
    } else {
        st.lookIdle = (st.lookIdle || 0) + dt;
        const back = def && def.driving ? (st.lookIdle > LOOK.hold ? LOOK.back + Math.min(2, (ctx.car ? ctx.car.speed : 0) * 0.04) : 0) : 6;
        st.lookYaw = wrapAngle(st.lookYaw - st.lookYaw * Math.min(1, dt * back));
        st.lookPitch -= st.lookPitch * Math.min(1, dt * back);
    }

    st.who = "state";
    if (def && def.camera && def.camera(dt) === true) return;
    st.who = "chase";

    const shake = save3d.settings.calm ? 0 : (G.shake || 0);
    G.shake = Math.max(0, (G.shake || 0) - dt * 1.8);
    const portrait = camera.aspect < 1;
    const sp = car.speed;

    if (ctx.state === "title" || !def || !def.driving) {
        if (claimHooks("titleCamera", dt, camera)) return;
        // slow orbit around the car
        st.orbit += dt * 0.18;
        const a = car.h + Math.PI * 0.75 + st.orbit;
        _v.set(car.pos.x + Math.sin(a) * 8.5, 2.3 + Math.sin(st.orbit * 0.7) * 0.6, car.pos.z + Math.cos(a) * 8.5);
        st.pos.lerp(_v, st.snap ? 1 : Math.min(1, dt * 2));
        camera.position.copy(st.pos);
        camera.lookAt(car.pos.x, 1.0, car.pos.z);
        if (camera.aspect > 1.25 && ctx.state === "title") camera.rotateY(0.3); // menu on the left → car on the right
        camera.fov += (55 - camera.fov) * Math.min(1, dt * 2);
        st.snap = false;
        camera.updateProjectionMatrix();
        return;
    }

    const back = input.lookBack && ctx.state === "playing" ? Math.PI : 0;
    const cfg = CAMS[st.mode];
    if (cfg.fp) {
        // Lulu's eyes: ride along in the driver's seat, with the car's pitch and roll
        car.tilt.updateMatrixWorld(true);
        // (a car whose cabin is worth seeing: a seat further back, a look further down — features/roadster · a borrowed van, truck or bus:
        //  the first place with nothing of itself in front of it — features/foot › eyeIn; it was a black wall)
        // (a friend's passenger: out of her own seat, wherever in the car that is — features/openworld/ride.js)
        const rides = ctx.openworld && ctx.openworld.seatEye, se = rides || (ctx.foot ? ctx.foot.shellEye : undefined), eye = se !== undefined ? se : car.stats && car.stats.eye;
        if (eye) _v.set(eye.length > 3 ? eye[3] : 0.38, eye[0], eye[1]); else _v.set(0.38, 1.68, -0.06);
        car.tilt.localToWorld(_v);
        camera.position.copy(_v);
        const yaw = car.h + st.lookYaw + back;
        _w.set(Math.sin(yaw), (eye ? eye[2] * (portrait ? 0 : 1) : -0.035) - st.lookPitch * 0.6, Math.cos(yaw));
        _w.applyAxisAngle(_axis.set(Math.sin(car.h), 0, Math.cos(car.h)), -car.roll * 1.2);
        camera.up.set(-Math.cos(car.h) * car.roll * 1.2, 1, Math.sin(car.h) * car.roll * 1.2).normalize();
        camera.lookAt(_v.add(_w));
        camera.up.set(0, 1, 0);
        const fov = cfg.fov + sp * 0.22 + (G.boosting ? 9 : 0) + (portrait ? 14 : 0);
        camera.fov += (fov - camera.fov) * Math.min(1, dt * 4);
        if (shake > 0) camera.position.add(_w.set((Math.random() - 0.5) * shake * 0.12, (Math.random() - 0.5) * shake * 0.12, 0));
        camera.updateProjectionMatrix();
        st.yaw = car.h;
        st.pos.copy(camera.position);
        return;
    }

    // chase: follow the direction of travel when drifting, so slides look great
    let desiredYaw = car.h;
    if (sp > 4 && car.vF > 0) desiredYaw = car.h + wrapAngle(Math.atan2(car.vx, car.vz) - car.h) * 0.55;
    st.yaw += wrapAngle(desiredYaw - st.yaw) * Math.min(1, dt * 5);
    const U = !portrait ? null : ctx.town && ctx.town.active ? UPRIGHT_TOWN : UPRIGHT;
    const dist = cfg.dist * (U ? U.dist : 1) + (G.boosting ? 1.2 : 0) + Math.min(sp, 45) * 0.025;
    const height = cfg.height * (U ? U.height : 1) + st.lookPitch * 3;
    const yaw = st.yaw + st.lookYaw + back + carSwing(dt, st.yaw + st.lookYaw + back, dist, height, sp, L.active, st.snap);
    _v.set(car.pos.x - Math.sin(yaw) * dist, height, car.pos.z - Math.cos(yaw) * dist);
    const snapped = st.snap;
    if (st.snap) st.pos.copy(_v); else st.pos.lerp(_v, Math.min(1, dt * 9));
    st.snap = false;
    camera.position.copy(st.pos);
    carClip(snapped, dt);
    if (shake > 0) camera.position.add(_w.set((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake * 0.6, (Math.random() - 0.5) * shake));
    camera.position.y += car.bump * 0.6;
    const ahead = (U ? U.ahead : 4) * (1 - Math.min(1, Math.abs(CAR.swing) / SWING_AIM));      // (swung round: look at the car)
    _w.set(car.pos.x + Math.sin(yaw) * ahead, cfg.look + (U ? U.look : 0), car.pos.z + Math.cos(yaw) * ahead);
    if (CAR.rise > 0) { const a = CAR.rise, bk = portrait ? -0.6 : -1.8; _w.set(_w.x + (car.pos.x + Math.sin(yaw) * bk - _w.x) * a, _w.y + (0.55 - _w.y) * a, _w.z + (car.pos.z + Math.cos(yaw) * bk - _w.z) * a); }     // (held in by a wall: look down onto the car — ci/camfix2)
    camera.lookAt(_w);
    SEEF.f = ctx.frames; SEEF.who.set(car.pos.x, (car.pos.y || 0) + 1.0, car.pos.z); SEEF.piv.set(car.pos.x, 1.4, car.pos.z); SEEF.clip = carLine(); SEEF.free = false;
    const fov = cfg.fov + Math.min(sp, 50) * 0.3 + (G.boosting ? 10 : 0) + (U ? U.fov : 0) + CAR.rise * 8;
    camera.fov += (fov - camera.fov) * Math.min(1, dt * 3);
    camera.updateProjectionMatrix();
    // (the upright lens shift — held in by a wall the look already drops onto the car: none then)
    const want = U ? U.shift * (1 - CAR.rise) : 0;
    st.shift = snapped ? want : st.shift + (want - st.shift) * Math.min(1, dt * 3);
    if (Math.abs(st.shift) > 1e-4) lensShift(camera, st.shift);
}
/** Slide the picture down by `f` of its height (content up): the projection's y-offset term, then its inverse. Undone by
 *  the next updateProjectionMatrix (every camera path calls it; updateCamera calls it first when the last frame shifted). */
function lensShift(camera, f) {
    camera.projectionMatrix.elements[9] -= 2 * f;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    st.shiftOn = true;
}
