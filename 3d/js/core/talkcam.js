// core/talkcam.js — 🎥 THE CONVERSATION CAMERA (ci/talkcam, 2026-12-05). The coordinator: "whenever Lulu talks to someone
// the camera stays right behind her head — the back of her hair, never her face, the person she talks to half hidden. A
// real game cuts to a two-shot."
//
// While a dialogue line is up between Lulu and a person (a room on the interiors engine, or on foot outdoors) the
// picture EASES (≈ 0.5 s, smooth in / out) from the play camera to a framed TWO-SHOT: both heads at head height from a
// 3/4 side angle, Lulu on one third and the other person on the other, both above the dialogue box (phone sideways AND
// upright — upright frames tighter and higher). Both turn to face each other, "cheated" a little toward the lens (the
// stage trick: a true profile shows nobody's face). Each new line leans the shot a touch toward whoever speaks. A line
// that is only Lulu's (a self-comment with a *stage direction*) eases round to a 3/4 front view of her.
//
// HOW IT STAYS SAFE: the play rig keeps running underneath, untouched; this is a POST-STEP that blends the picture from
// the rig's pose toward the talk pose by a weight w (0 → 1 → 0). At w = 0 the camera is exactly the rig's — easing out
// lands on the play camera, nothing to put back. The blend travels on an arc round her (never through her), clipped to
// the same walls the rig is (a room's box + ceiling + shell; a town's colliders). The talk pose itself is picked from a
// handful of candidates — both sides of the pair, a few angles + distances — scored on: both heads in frame and above
// the box, the lens clear of walls (and in a room no furniture between the lens and either face), nobody standing in
// the lens or across a face; the side it's on is kept unless the other is clearly better. Neither side clear → a gentle
// over-the-shoulder; that not clear either → no talk cam (the rig's own shot).
//
// NEVER: driving, a chase / a wanted level, a room's mini-game (rt.mode — bowling, the tables), a set that frames
// itself (court, the wedding: ctx.view without a room — this never runs there), Dina's mode, while paused. The player's
// own camera hand always wins: a look (stick / drag) lets go until the next conversation. Local only (no network).
// Kill switch ?talkcam=0. Reduced motion (prefers-reduced-motion, or ⚙️ 🫶 Calm screen): a quick dip instead of a move.
//
//   talkRoom(room, camera, dt, snap) — features/interiors/engine.js, right after the room's orbit rig
//   talkStreet(camera, dt, clip)     — core/camera.js, after the free rig on foot outdoors
//   ctx.talkcam                      — { on, w, mode, side, partner, stats, off } (tests)
import * as THREE from "three";
import { ctx, wrapAngle } from "./ctx.js";
import { save3d } from "./save.js";
import { DLG } from "./dialog.js";
import { speaker } from "./portrait.js";
import { livePeople } from "./people.js";
import { cam } from "./camera.js";
import { LEAF_FLAG } from "./seethrough.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
const OFF = Q.get("talkcam") === "0";
const NOBLOCK = Q.get("talkblock") === "0";      // (ci/camfix's tree / post / parked-car scoring off — before / after pictures)

/** Every number of the shot. */
export const TALK = {
    in: 0.5, out: 0.5, cancel: 0.3,        // s: ease in / back out / let go after the player looked
    grace: 0.55,                           // s a closed box waits for the next line before the shot lets go
    face: 0.3,                             // s the pair takes to turn to each other
    cheat: 0.38,                           // rad each turns from the other toward the lens (both faces 3/4)
    cheatSpot: 0.44,                       // …a crowd figure a little more (its face reads small on the street)
    near: 4.6, nearRoom: 6.0,              // m: the person spoken to stands this close to her (else no two-shot)
    // the shot: a MEDIUM shot — waist up, the hair's top (TALK.hair over the head's centre) clear — inside the free
    // picture (under topPx of chips, above the box / botPx of prompt) with `margin` all round; the lens from r[0] back to
    // r[1] m off the pair's middle until it fits; lifts: m over the heads (a wall that stops it → higher, tilted down)
    hair: 0.24, shoulder: 0.3, margin: 0.12, topPx: 66, botPx: 92, r: [2.6, 4.6],
    lifts: [0.3, 0.75, 1.25], liftsPort: [0.55, 1.0, 1.5],
    // (ci/lookpass2-knock: outdoors, when none of those fits — a doorstep boxed in by the stoop's own wall + railing and a
    //  kerb tree — a high two-shot over the wall before giving up to the play camera, which could leave the person at the
    //  door behind their stoop; `highPen` keeps the usual heights first)
    liftsHigh: [2.1, 2.8], liftsHighPort: [2.4, 3.2], highPen: 0.3,
    // (ci/polish6-knock: …and then at the pair's eye level — under a kerb tree's crown, the crown behind the lens)
    liftsLow: [0.0, 0.15], liftsLowPort: [0.1, 0.3], lowPen: 0.35,
    // (ci/polish6-knock: outdoors a shot is CLEAN only if the picture says so — rays to 5 points of each face (centre, the
    //  cheeks, the forehead, the chin) meet nothing, LEAVES INCLUDED (the see-through thins them for the walking camera; a held
    //  two-shot through a crown is still a crown), and leaves nearer than the pair cover ≤ fgMax of the picture (a 6 × 4 grid
    //  of rays — lookpass2's high door-147 shot: a kerb tree's crown a third of the frame). `faceRay`: m round a head centre)
    faceRay: { side: 0.09, up: 0.1, down: 0.11, stop: 0.35 }, fg: { cols: 6, rows: 4, max: 0.06 }, lensRoom: 0.22,
    angles: [0, 0.28, -0.28, 0.55, -0.55], // rad off the pair's perpendicular
    anglesPort: [0.3, -0.3, 0, 0.55, -0.55, 0.8, -0.8],    // upright: a little staggered in depth (narrower across)
    // outdoors (ci/camfix): + wider bearings, round toward the sidewalk / the street — at a door between two houses the
    // side yards are narrow and planted, the open side is out front — and a little farther back allowed
    anglesOut: [0.85, -0.85, 1.15, -1.15], rOut: 6.0,
    lean: 0.13, push: 0.05,                // per line: the look slides this share toward the speaker + pushes in
    self: { angles: [0.62, -0.62, 0.95, -0.95, 0.3, -0.3] },
    ots: { back: 1.45, side: 0.55, up: 0.28 },
    // outdoors, the last try before the play camera (ci/polish6-knock): a single on them from just in front of her
    // [m toward them, m aside, m over her head, penalty] — about their eye level (a person at a door stands a step up)
    single: [[0.3, 0.22, 0.6, 0.45], [0.3, -0.22, 0.6, 0.45], [0.15, 0.3, 0.75, 0.5], [0.15, -0.3, 0.75, 0.5], [0.3, 0, 0.8, 0.5], [0.45, 0.2, 0.25, 0.6], [0.45, -0.2, 0.25, 0.6]],
    lens: 0.45,                            // m of clear air the lens keeps round it (walls)
    repick: 0.45,                          // s between re-scorings while on
    k: 5,                                  // the chosen pose's own smoothing (1/s) when a re-score moves it
    cut: 1.2,                              // m: a re-score that moves the shot farther (the other side of the pair) CUTS to it
};

const S = {
    w: 0, t: 0, want: false, mode: "", partner: null, partnerP: null, lineN: -1, convo: false, closedT: 9, looks0: 0,
    cancelled: false, pickT: 0, side: 0, has: false, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), fov: 50,
    goal: new THREE.Vector3(), goalQ: new THREE.Quaternion(), goalFov: 50,
    lean: 0, leanTo: 0, faceW: 0, beatT: 0, beatP: null, beatAt: new THREE.Vector3(), dip: 0, dipCut: false, lastFrame: -9, aspect: 1, yb: -0.4, ybT: 0,
    stats: { shots: 0, ots: 0, self: 0, none: 0, cancels: 0, last: "" },
};

// ── helpers ─────────────────────────────────────────────────────────────
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Vector3(), _c = new THREE.Vector3(), _t = new THREE.Vector3();
const _d = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
const _rigPos = new THREE.Vector3(), _rigQ = new THREE.Quaternion();
const tmpCam = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
const RAY = new THREE.Raycaster();
const smooth = k => k * k * (3 - 2 * k);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const objOf = q => !q || q.spot ? null : q.p && q.p.obj ? q.p.obj : q.obj && q.obj.isObject3D ? q.obj : q.isObject3D ? q : null;
/** A partner's feet (world): an Object3D's, or a spot's (an instanced crowd figure has no object: { spot, x, y, z, hh }). */
function feetOf(q, out) { if (q && q.spot) return out.set(q.x, q.y || 0, q.z); const o = objOf(q); return o ? o.getWorldPosition(out) : null; }
const present = q => !!q && (q.spot ? true : (() => { const o = objOf(q); return !!o && shownIn(o); })());
const personOf = q => !q ? null : q.p && q.p.obj ? q.p : q.obj && q.obj.isObject3D ? q : null;
function reduced() {
    if (save3d.settings && save3d.settings.calm) return true;
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
}
/** World position of a person's head (the Head bone + a little; else 1.55 m over the feet × scale). */
function headOf(q, out) {
    if (q && q.spot) return out.set(q.x, (q.y || 0) + (q.hh || 1.6), q.z);
    const P = personOf(q), o = objOf(q);
    const h = (P && P.limbs && P.limbs.Head) || null;
    if (h) { h.getWorldPosition(out); out.y += 0.08 * (o ? o.scale.y || 1 : 1); return out; }
    // (through the figure's own transform: a person lying back on the grass or tipped in a chair has his head where his
    //  body puts it — not 1.55 m straight over his feet, where the two-shot used to aim: careers' fainted uncle)
    if (o.rotation && (Math.abs(o.rotation.x) > 0.05 || Math.abs(o.rotation.z) > 0.05)) { o.updateWorldMatrix(true, false); return o.localToWorld(out.set(0, 1.55, 0)); }
    o.getWorldPosition(out); out.y += 1.55 * (o.scale.y || 1);
    return out;
}
/** A see-through / depth-only / empty thing (glass, a faded chair, an empty instance batch) doesn't block a face. */
function isClear(o) {
    const m = o.material, mm = Array.isArray(m) ? m[0] : m;
    if (!mm || mm.colorWrite === false || (mm.transparent && mm.opacity < 0.5)) return true;
    return !!(o.isInstancedMesh && o.count === 0);
}
/** Drawn, or drawn as part of its room's one-mesh shell (interiors/onedraw.js hides the originals: their walls and counters are still there). */
const there = o => o.visible || o.userData.inShell === true;
function rootOf(o) { let n = o; while (n.parent) n = n.parent; return n; }
function shownIn(o) { for (let n = o; n; n = n.parent) if (!n.visible) return false; return !!o.parent; }
/** The dialogue box's top edge as a view y (-1 bottom … 1 top); re-read every ~0.4 s while a box is up. */
function boxTop(dt) {
    if ((S.ybT -= dt) > 0) return S.yb;
    S.ybT = 0.4;
    try {
        const b = document.querySelector("#dialog.open .box");
        if (b) { const r = b.getBoundingClientRect(), H = window.innerHeight || 1; if (r.height > 10) S.yb = clamp(1 - 2 * (r.top / H), -0.85, 0.2); }
    } catch (e) { /* keep the last */ }
    return S.yb;
}

// ── who she's talking to ───────────────────────────────────────────────
function luluLine() { return /^(lulu|you)\b/i.test(String(DLG.name || "").replace(/<[^>]*>/g, "").trim()); }
/** A hall's people drawn as ONE crowd (features/airport/terminal-crowd.js: the airports, the plane, the hotels): no body of their
 *  own to find, only a bubble anchor at their feet — the lens stayed where it was, once straight over Lulu's own head. */
const NOBODY = [], crowdOf = R => (R.data && R.data.crowd && R.data.crowd.agents) || NOBODY;
function crowdTalker(R) { const a = crowdOf(R).find(q => q.talkT > 9 && q.anchor); return a ? a.talkAs || (a.talkAs = { p: { obj: a.anchor }, pose: a.pose }) : null; }
/** The person of this line (or the conversation's), or null. env.room for rooms. */
function findPartner(env) {
    const L = env.lulu;
    const ok = o => { if (!o || o === L || !shownIn(o)) return false; o.getWorldPosition(_p); L.getWorldPosition(_t); return Math.hypot(_p.x - _t.x, _p.z - _t.z) < (env.room ? TALK.nearRoom : TALK.near); };
    const o = DLG.opts || {};
    if (o.person) { const x = objOf(o.person); if (ok(x)) return o.person; }
    if (env.room) {
        const R = env.room, cand = [R.talker, crowdTalker(R), R.active && R.active.who && R.byId[R.active.who], R.near && R.near.who && R.byId[R.near.who]];
        for (const c of cand) if (c && ok(objOf(c)) && !(c.pose && c.pose.lie)) return c;
    }
    if (luluLine()) return S.partner && ok(objOf(S.partner)) ? S.partner : null;
    try {
        const sp = speaker(DLG.name, o, env.scene, env.camera);
        if (sp && ok(objOf(sp))) return sp;
    } catch (e) { /* no guess */ }
    // (a phone / a sign mid-conversation: keep whoever she was talking to)
    return S.partner && ok(objOf(S.partner)) ? S.partner : null;
}

// ── the shot ───────────────────────────────────────────────────────────
/** Put tmpCam at `pos` looking at `look`, pitched so the heads sit at view y `yH`. */
function aim(pos, look, yH, fov, aspect) {
    tmpCam.fov = fov; tmpCam.aspect = aspect; tmpCam.updateProjectionMatrix();
    tmpCam.position.copy(pos); tmpCam.up.set(0, 1, 0); tmpCam.lookAt(look);
    tmpCam.rotateX(-Math.atan(yH * Math.tan(THREE.MathUtils.degToRad(fov) / 2)));
    tmpCam.updateMatrixWorld(true);
}
const _e2 = new THREE.Vector3(), _m2 = new THREE.Vector3();
/** Is something solid on the line from tmpCam to `v` (≥ `stop` m short of it; `share`: only in the first share of the way)? */
function blockedRay(env, v, stop, share = 1) {
    _d.subVectors(v, tmpCam.position); const D = _d.length(); _d.divideScalar(D || 1);
    RAY.set(tmpCam.position, _d); RAY.camera = tmpCam; RAY.near = 0.05; RAY.far = Math.min(D - stop, D * share);
    if (RAY.far <= 0.1) return false;
    for (const x of RAY.intersectObjects(env.roots, !env.flat)) {
        if (!x.object.isMesh || !there(x.object) || x.object.userData.depthTwin || isClear(x.object)) continue;
        if (env.mine && env.mine(x.object)) continue;
        if (DBG.on) (DBG.hits = DBG.hits || []).push((x.object.name || (x.object.parent && x.object.parent.name) || "?") + "@" + (D - x.distance).toFixed(2));
        return true;
    }
    return false;
}
/** Staggered in depth the near one projects wider: turn the lens so the pair sits centred (their mean x at 0). */
function centre(A, B, hf) {
    for (let k = 0; k < 2; k++) {
        const xa = _p.copy(A).project(tmpCam).x, xb = _p.copy(B).project(tmpCam).x, xm = (xa + xb) / 2;
        if (Math.abs(xm) < 0.01) return;
        _q2.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, -Math.atan(xm * Math.tan(hf / 2)));
        tmpCam.quaternion.premultiply(_q2); tmpCam.updateMatrixWorld(true);
    }
}
const LENS_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]];
/** How clear the lens is (0 = clean) + whether the heads sit in frame. */
function score(env, heads, aspect, yb) {
    let bad = 0;
    for (const h of heads) {
        _p.copy(h).project(tmpCam);
        if (_p.z > 1) bad += 3;          // (the framing itself is pick()'s spill())
    }
    // a wall between the lens and a face (the rig's own walls), then furniture (rooms)
    const wall = wallOf(env, heads);
    bad += wall;
    // the lens itself: clear of every wall round it (a pose 0.1 m from a side wall reads as a wall filling the screen)
    const C = tmpCam.position;
    if (env.lensOk) { if (!env.lensOk(C)) bad += 3; }
    else if (env.clip) for (const [dx, dz] of LENS_DIRS) {
        let r = null; try { r = env.clip(C, dx, 0, dz, TALK.lens); } catch (e) { r = null; }
        const lim = r == null ? TALK.lens : typeof r === "number" ? r : r.d;
        if (lim < TALK.lens - 0.02) { bad += 3; break; }
    }
    // outdoors: a street tree's crown / trunk, a lamp post, a parked car between the lens and a face (or the body under it)
    // — the colliders foot knows (cam.lineBlock): a door knock was framed through a tree's crown, a third of the picture
    // leaves with Lulu behind them (ci/camfix). The first clear candidate wins; what's left on the line is cut (seethrough)
    const lb = lbOf(env, heads, C);
    bad += lb;
    // (outdoors the rays may stand in for these two guesses: bestOf takes back exactly this much — SCP.guess)
    SCP.guess = env.flat ? 0.75 * lb + wall : 0;
    // people: nobody in the lens, nobody across a face, nobody big in the foreground of the picture
    let pd = 0;
    for (const h of heads) pd += C.distanceTo(h) / heads.length;
    for (const o of env.others) {
        o.getWorldPosition(_p);
        const ox = _p.x, oy = _p.y, oz = _p.z, dl = Math.hypot(ox - C.x, oz - C.z);
        if (dl < 0.75) { bad += 3; continue; }
        let across = false;
        for (const h of heads) {
            const sx = h.x - C.x, sz = h.z - C.z, S2 = sx * sx + sz * sz || 1, t = ((ox - C.x) * sx + (oz - C.z) * sz) / S2;
            if (t > 0.02 && t < 0.88 && Math.hypot(C.x + sx * t - ox, C.z + sz * t - oz) < 0.36) { across = true; break; }
        }
        if (across) { bad += 1.5; continue; }
        // nearer the lens than the pair and inside the picture: a big shape in front of them
        if (dl < pd - 0.4) {
            const sc = o.scale.y || 1;
            for (const hy of [0.6, 1.1, 1.5]) {
                _p.set(ox, oy + hy * sc, oz).project(tmpCam);
                if (_p.z < 1 && Math.abs(_p.x) < 1 && Math.abs(_p.y) < 1) { bad += dl < pd * 0.6 ? 1.2 : 0.6; break; }
            }
        }
    }
    return bad;
}
const SCP = { guess: 0 };
/** A wall (the rig's own walls: env.clip) between the lens (tmpCam) and a face → 3 a face. */
function wallOf(env, heads) {
    if (!env.clip) return 0;
    let bad = 0;
    for (const h of heads) {
        _d.subVectors(tmpCam.position, h); const D = _d.length(); _d.divideScalar(D || 1);
        let r = null; try { r = env.clip(h, _d.x, _d.y, _d.z, D); } catch (e) { r = null; }
        // (a room's teller window: its GLASS stopped the clip, every slanting shot was "behind a wall", and the only one left looked down its brass rail)
        const lim = r == null ? D : typeof r === "number" ? r : r.d; if (lim < D - 0.25 && (env.flat || !env.roots || blockedRay(env, h, 0.05))) bad += 3;
    }
    return bad;
}
/** The colliders' guess at what stands between the lens and the faces (score()'s cheap part outdoors). */
function lbOf(env, heads, C) {
    let bad = 0;
    if (env.flat && cam.lineBlock && !NOBLOCK) for (const h of heads) {
        try { bad += cam.lineBlock(C, h) + 0.6 * cam.lineBlock(C, _e2.set(h.x, h.y - 0.6, h.z)); } catch (e) { /* no colliders */ }
    }
    return bad;
}
const DBG = { on: false, c: [] };
/** The rays (the costly part — only for the few best candidates): anything solid between the lens (tmpCam) and a face;
 *  and the bodies under the faces + the space between them — a big thing in the foreground (a slumped regular, a stool,
 *  a porch post) nearer than 60 % of the way. */
function rayScore(env, heads, mid = null) {
    if (!env.roots || !env.roots.length) return 0;
    let bad = 0;
    for (const h of heads) if (blockedRay(env, h, 0.35)) bad += 1.5;
    if (heads.length === 2) {
        const [A, B] = heads;
        for (const v of [_b.set(A.x, A.y - 0.55, A.z), _e2.set(B.x, B.y - 0.55, B.z), _m2.set((A.x + B.x) / 2, (A.y + B.y) / 2 - 0.3, (A.z + B.z) / 2)])
            if (blockedRay(env, v, 0, v === _m2 ? 0.92 : 0.6)) bad += 0.9;
    } else {
        if (blockedRay(env, _b.set(heads[0].x, heads[0].y - 0.55, heads[0].z), 0, 0.7)) bad += 0.9;
        // (over her shoulder: the middle of the picture, between her and them — a porch post standing there splits it)
        const o = mid;
        if (o && blockedRay(env, _m2.set((o.A.x + o.B.x) / 2, (o.A.y + o.B.y) / 2 - 0.1, (o.A.z + o.B.z) / 2), 0, 0.95)) bad += 1.2;
    }
    // (outdoors, ci/polish6-knock: the faces themselves, leaves counting, and no crown filling the foreground)
    if (env.flat) { const f = faceScore(env, heads), l = fgLeaves(env, heads), r = lensRoom(env); if (DBG.on) DBG.rs = [+bad.toFixed(2), f, +l.toFixed(2), r]; bad += f + l + r; }
    return bad;
}
const ROOM_DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(a => new THREE.Vector3(...a));
/** Outdoors: a porch post, an eave, a railing within TALK.lensRoom m of the lens (tmpCam) — hidden by the near plane,
 *  but a hair's move shows a sliver of it filling the screen → 3 (an unclean shot). The meshes, not the colliders. */
function lensRoom(env) {
    if (!env.roots || !env.roots.length) return 0;
    for (const v of ROOM_DIRS) {
        RAY.set(tmpCam.position, v); RAY.camera = tmpCam; RAY.near = 0; RAY.far = TALK.lensRoom;
        for (const x of RAY.intersectObjects(env.roots, false)) {
            if (!x.object.isMesh || !there(x.object) || x.object.userData.depthTwin || isClear(x.object)) continue;
            if (env.mine && env.mine(x.object)) continue;
            return 3;
        }
    }
    return 0;
}
const _fr = new THREE.Vector3(), _fp = new THREE.Vector3();
const FACE_PTS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
/** Anything — a wall, a door jamb, a railing, a crown's leaves, a passer-by — on the line from the lens (tmpCam) to one of
 *  5 points of a face (TALK.faceRay) → 1.6 a face (an unclean shot). */
function faceScore(env, heads) {
    const F = TALK.faceRay;
    let bad = 0;
    for (const h of heads) {
        _fr.subVectors(h, tmpCam.position); _fr.set(-_fr.z, 0, _fr.x).normalize();
        for (const [k, v] of FACE_PTS) {
            _fp.copy(h).addScaledVector(_fr, F.side * k); _fp.y += v > 0 ? F.up : v < 0 ? -F.down : 0;
            if (blockedRay(env, _fp, F.stop)) { bad += 1.6; break; }
        }
    }
    return bad;
}
/** A tree's leaves (or its trunk / a pole: the scenery bakers' LEAF_FLAG in the vertex colour; the highway's leaf material). */
function leafy(x) {
    const o = x.object, m = Array.isArray(o.material) ? o.material[0] : o.material, st = m && m.userData && m.userData.seeThrough;
    if (!st) return false;
    if (st === "all") return true;
    const c = o.geometry && o.geometry.attributes.color;
    if (!c || !x.face) return false;
    const r = c.getX(x.face.a);
    return r >= LEAF_FLAG - 0.5 && r < LEAF_FLAG + 1.5;
}
/** Leaves NEARER than the pair across the picture (TALK.fg's grid of rays from tmpCam): a share over fg.max → 1.6 (unclean);
 *  under it, a little (it ranks the shots). */
function fgLeaves(env, heads) {
    if (!env.roots || !env.roots.length) return 0;
    const G = TALK.fg;
    let pd = 0, n = 0, hit = 0;
    for (const h of heads) pd += tmpCam.position.distanceTo(h) / heads.length;
    if (pd < 0.8) return 0;
    for (let iy = 0; iy < G.rows; iy++) for (let ix = 0; ix < G.cols; ix++) {
        _fp.set(-1 + (ix + 0.5) * 2 / G.cols, -1 + (iy + 0.5) * 2 / G.rows, 0.5).unproject(tmpCam).sub(tmpCam.position).normalize();
        RAY.set(tmpCam.position, _fp); RAY.camera = tmpCam; RAY.near = 0.05; RAY.far = pd - 0.3; n++;
        for (const x of RAY.intersectObjects(env.roots, false)) {
            if (!x.object.isMesh || !there(x.object) || x.object.userData.depthTwin || isClear(x.object)) continue;
            if (env.mine && env.mine(x.object)) continue;
            if (leafy(x)) hit++;
            break;
        }
    }
    const sh = hit / n;
    return sh > G.max ? 1.6 : sh * 4;
}
// 🎥 NOTHING GROWS OUT OF A HEAD (ci/polish4): in a room, the two-shot also looks at what stands just BEHIND the pair. A narrow
// tall thing right behind a head or between the two heads (the dorm's closet between Bracha and Lulu, a post, a lamp) reads
// as growing out of them; a wall there is just the background. Found by a DEPTH JUMP: of the rays past a head (and past the
// middle between the two) and `side` m to either side of it, one meets something within `near` m and another goes on `jump` m
// further: `cost` a head; a bystander just behind a head `who` (half beyond `near`). It only RANKS the candidates (a cleaner
// bearing wins) — a shot is still judged clean / unclean on its own score, so a busy room never loses its two-shot. ?talkbg=0 = before (pictures).
export const TALKBG = { near: 2.6, side: 0.42, jump: 0.9, cost: 1.0, who: 0.65, max: 1.5, person: [0.35, 0.3], far: 6, on: Q.get("talkbg") !== "0" };
const _bg = new THREE.Vector3(), _bgR = new THREE.Vector3(), _bgP = new THREE.Vector3();
/** How far past `p` (on the line from the lens tmpCam) the first room mesh is (∞: nothing within `far`). */
function pastOf(env, p, far) {
    _bg.subVectors(p, tmpCam.position); const D = _bg.length(); _bg.divideScalar(D || 1);
    RAY.set(tmpCam.position, _bg); RAY.camera = tmpCam; RAY.near = D + 0.25; RAY.far = D + far;
    for (const x of RAY.intersectObjects(env.roots, true)) {
        if (!x.object.isMesh || !there(x.object) || x.object.userData.depthTwin || isClear(x.object)) continue;
        if (env.mine && env.mine(x.object)) continue;
        return x.distance - D;
    }
    return Infinity;
}
function bgScore(env, heads) {
    if (!TALKBG.on || env.flat || !env.roots || !env.roots.length) return 0;
    const pts = heads.map(h => h.clone());
    if (heads.length === 2) pts.push(_bgP.addVectors(heads[0], heads[1]).multiplyScalar(0.5).clone());
    let bad = 0;
    if (DBG.on) DBG.bg = [];
    for (const p of pts) {
        _bgR.subVectors(p, tmpCam.position); _bgR.set(-_bgR.z, 0, _bgR.x).normalize();
        // (the head itself and a step to either side: what's just behind it — a jump in depth there = an edge at the head)
        const ds = [0, 1, -1].map(sg => pastOf(env, _bg.copy(p).addScaledVector(_bgR, TALKBG.side * sg), TALKBG.near + TALKBG.jump + 0.05));
        const lo = Math.min(...ds), hi = Math.max(...ds);
        if (DBG.on) DBG.bg.push(ds.map(v => +v.toFixed(2)));
        if (lo < TALKBG.near && hi > lo + TALKBG.jump) bad += TALKBG.cost;
    }
    // (…and a bystander just behind a head: the roommate at her desk sat in Bracha's shoulder once the closet was out of it;
    //  half as bad farther back than `near` — small in the picture)
    const C = tmpCam.position;
    for (const h of heads) {
        const sx = h.x - C.x, sz = h.z - C.z, S = Math.hypot(sx, sz) || 1;
        for (const o of env.others) {
            o.getWorldPosition(_bgP);
            const t = ((_bgP.x - C.x) * sx + (_bgP.z - C.z) * sz) / S;
            if (t < S + 0.3 || t > S + TALKBG.far) continue;
            // (overlapping on screen: her head + shoulders' half-width at her distance, theirs at theirs)
            if (Math.abs((_bgP.x - C.x) * sz - (_bgP.z - C.z) * sx) / S < TALKBG.person[0] * t / S + TALKBG.person[1]) { bad += t - S < TALKBG.near ? TALKBG.who : TALKBG.who * 0.5; break; }
        }
    }
    return Math.min(TALKBG.max, bad);
}
/** The best of a list of candidates { sc, pos, q, heads }: the cheap score first, then the rays for the best few. */
function bestOf(env, list, fov, aspect, n = 6) {
    // (outdoors, ci/polish6-knock: the rays below see the real leaves, trunks, posts and walls — the colliders' crown is only
    //  a cylinder round a trunk (a pine's narrow top counted as wide as its skirt) and env.clip is flat (a stoop's collider
    //  stands as tall as a house: the line from the face at the door over its railing counted as through it). Once the rays
    //  will look, rank on a quarter of the crowns' guess and none of the walls')
    if (env.flat && env.roots && env.roots.length) for (const c of list) { c.sc -= c.guess || 0; c.guess = 0; }
    list.sort((a, b) => a.sc - b.sc);
    let best = null;
    const tot = c => c.sc + (c.sc < 1.5 ? c.bg || 0 : 10);       // (an unclean shot never beats a clean one on its background)
    for (let i = 0; i < list.length && i < n; i++) {
        const c = list[i];
        if (best && c.sc >= tot(best)) break;
        tmpCam.fov = fov; tmpCam.aspect = aspect; tmpCam.updateProjectionMatrix();
        tmpCam.position.copy(c.pos); tmpCam.quaternion.copy(c.q); tmpCam.updateMatrixWorld(true);
        const sc0 = c.sc;
        if (!c.rayed) {      // (a list ranked again after more candidates joined it: the ones already looked at keep their score)
            c.rayed = true;
            c.sc += rayScore(env, c.heads, c.kind === "ots" && !c.single ? c : null);
            // (ci/polish4: what stands behind the pair RANKS the shots; it never makes one "unclean" — c.sc alone is judged)
            c.bg = bgScore(env, c.heads);
        }
        if (DBG.on) { DBG.c.push([c.kind, c.side, c.ag, +c.sc.toFixed(2), c.bg, +sc0.toFixed(2), DBG.rs, c.pos.toArray().map(v => +v.toFixed(1)), (DBG.hits || []).slice(0, 4)]); DBG.hits = []; }
        if (!best || tot(c) < tot(best)) best = c;
        if (tot(best) < 0.6) break;
    }
    if (DBG.on) DBG.last = DBG.c.slice();
    return best;
}
/** The free picture (view y): under the top chips (hearts, coins, the room's plaque) and above the dialogue box. */
function freeArea(dt, aspect) {
    const H = (typeof window !== "undefined" && window.innerHeight) || 600;
    const top = 1 - 2 * (TALK.topPx / H);
    const open = !!ctx.dialogOpen && DLG.open;
    const bot = open ? boxTop(dt) : -1 + 2 * (TALK.botPx / H);      // (a street chat: above the ✋ prompt)
    return { top: Math.max(0.2, top), bot: Math.min(top - 0.5, bot) };
}
/** A person's framing points: the top of the head (hair, a bun) and the waist (feet + 0.95 m), from feet + head. */
function bodyOf(head, feet, out) { out.head = head; out.top = head.y + TALK.hair; out.waist = (feet ? feet.y : head.y - 1.55) + 0.95; return out; }
const _r = new THREE.Vector3(), _pp = new THREE.Vector3();
/** How far a framing in tmpCam spills out of the free area (0 = it fits, with the margins). People: [{ head, top, waist }]. */
function spill(people, fa) {
    const my = TALK.margin * (fa.top - fa.bot), mx = 1 - TALK.margin;
    tmpCam.getWorldDirection(_r); _r.set(-_r.z, 0, _r.x).normalize();          // (the lens's right, flat)
    let o = 0;
    for (const P of people) {
        _pp.set(P.head.x, P.top, P.head.z).project(tmpCam); if (_pp.z > 1) return 9;
        o += Math.max(0, _pp.y - (fa.top - my));
        _pp.set(P.head.x, P.waist, P.head.z).project(tmpCam);
        o += Math.max(0, (fa.bot + my) - _pp.y);
        for (const sg of [1, -1]) { _pp.set(P.head.x + _r.x * TALK.shoulder * sg, P.head.y - 0.25, P.head.z + _r.z * TALK.shoulder * sg).project(tmpCam); o += Math.max(0, Math.abs(_pp.x) - mx); }
    }
    return o;
}
/** Aim tmpCam from `pos` so the people's span (tops → waists) sits centred in the free area, the pair centred across. */
function frame(pos, people, fa, fov, aspect) {
    let top = -1e9, waist = 1e9, x = 0, z = 0;
    for (const P of people) { top = Math.max(top, P.top); waist = Math.min(waist, P.waist); x += P.head.x / people.length; z += P.head.z / people.length; }
    aim(pos, _t.set(x, (top + waist) / 2, z), (fa.top + fa.bot) / 2, fov, aspect);
    if (people.length === 2) centre(people[0].head, people[1].head, 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * aspect));
}
/** Pick the talk pose → S.pos / S.quat / S.fov (smoothed when it moves), or false (no clean shot). A MEDIUM shot: both
 *  people from the waist up with headroom, the pair inside the free picture (TALK.margin all round); the lens comes back
 *  from TALK.r[0] until it fits (FOV: the play camera's); a wall that stops it → higher, tilted down, never closer. */
function pick(env, aspect, dt, first) {
    DBG.c = [];
    const port = aspect < 1, fa = freeArea(dt, aspect), yb = fa.bot;
    const fov = (S.rigFov || 58) + (port ? 14 : 0);      // (the play camera's own: upright it's 14° wider, as the rigs are)
    // (ci/polish3, from ci/polish1: a shot that's still clean is KEPT — the pair hasn't moved, the lens is still clear.
    //  Re-choosing at each re-score let a passer-by swap a good shot for a slightly "better-scoring" one, the lens wandering)
    if (!first && S.has && S.shot && S.shot.heads) {
        const sh = S.shot, A0 = headOf(env.luluQ, _a), B0 = S.mode === "two" ? headOf(env.partnerQ, _b) : null;
        const still = sh.heads[0].distanceTo(A0) < 0.3 && (!B0 || !sh.B || sh.B.distanceTo(B0) < 0.3);
        if (still) {
            tmpCam.fov = fov; tmpCam.aspect = aspect; tmpCam.updateProjectionMatrix();
            tmpCam.position.copy(S.goal); tmpCam.quaternion.copy(S.goalQ); tmpCam.updateMatrixWorld(true);
            if (score(env, sh.heads, aspect, yb) + rayScore(env, sh.heads, sh.kind === "ots" ? sh : null) < 1.5) return true;
        }
    }
    const lim = (from, dir, D) => { if (!env.clip) return D; let r = null; try { r = env.clip(from, dir.x, dir.y, dir.z, D); } catch (e) { r = null; } return r == null ? D : typeof r === "number" ? r : r.d; };
    let best = null;
    const list = [];
    const A = headOf(env.luluQ, new THREE.Vector3()), Af = env.lulu.getWorldPosition(new THREE.Vector3());
    const PA = bodyOf(A, Af, {});
    let lifts = port ? TALK.liftsPort : TALK.lifts, liftPen = 0;
    /** One direction: the nearest distance that fits (per lift), or the farthest the walls allow with its spill. */
    const rMax = env.flat ? TALK.rOut : TALK.r[1];
    const tryDir = (people, M, dir, extra, meta) => {
        const room = lim(M, dir, rMax + 0.4) - 0.25;
        if (room < TALK.r[0] * 0.75) return;
        for (const [li, up] of lifts.entries()) {
            let got = null;
            for (let R = Math.min(TALK.r[0], room); R <= Math.min(rMax, room) + 1e-6; R += 0.2) {
                _c.set(M.x + dir.x * R, M.y + up, M.z + dir.z * R);
                frame(_c, people, fa, fov, aspect);
                const sp = spill(people, fa);
                got = { R, sp, pos: _c.clone(), q: tmpCam.quaternion.clone() };
                if (sp <= 0) break;
            }
            if (!got) continue;
            tmpCam.position.copy(got.pos); tmpCam.quaternion.copy(got.q); tmpCam.updateMatrixWorld(true);
            const sc = score(env, people.map(P => P.head), aspect, yb) + got.sp * 6 + extra + li * 0.25 + liftPen + Math.max(0, got.R - TALK.r[0]) * 0.08;
            list.push(Object.assign({ sc, guess: SCP.guess, pos: got.pos, q: got.q, R: got.R, heads: people.map(P => P.head) }, meta));
        }
    };
    if (S.mode === "self") {
        const h = env.lulu.rotation.y + parentYaw(env.lulu);
        TALK.self.angles.forEach((ag, i) => {
            const y = h + ag;
            tryDir([PA], A.clone(), new THREE.Vector3(Math.sin(y), 0, Math.cos(y)), i * 0.08 + (S.side === Math.sign(ag) ? -0.3 : 0), { side: Math.sign(ag), ag, kind: "self" });
        });
        best = bestOf(env, list, fov, aspect);
    } else {
        const B = headOf(env.partnerQ, new THREE.Vector3()), Bf = feetOf(env.partnerQ, new THREE.Vector3());
        const PB = bodyOf(B, Bf, {});
        const ux = B.x - A.x, uz = B.z - A.z, d = Math.max(0.55, Math.hypot(ux, uz));
        const nx = -uz / d, nz = ux / d;
        const M = new THREE.Vector3((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
        const ags = (port ? TALK.anglesPort : TALK.angles).concat(env.flat ? TALK.anglesOut : []);
        const ring = () => { for (const s of [1, -1]) ags.forEach((ag, i) => {
            const y = Math.atan2(nx * s, nz * s) + ag;
            tryDir([PA, PB], M, new THREE.Vector3(Math.sin(y), 0, Math.cos(y)), i * 0.1 + (S.side && S.side !== s ? 0.35 : 0), { side: s, ag, kind: "two", M: M.clone(), A, B });
        }); };
        ring();
        best = bestOf(env, list, fov, aspect);
        // (outdoors and nothing clean at the usual heights: the same ring, higher — over the stoop's wall, looking down)
        if ((!best || best.sc >= 1.5) && env.flat) {
            lifts = port ? TALK.liftsHighPort : TALK.liftsHigh; liftPen = TALK.highPen;
            ring();
            best = bestOf(env, list, fov, aspect);
            if (!best || best.sc >= 1.5) {
                lifts = port ? TALK.liftsLowPort : TALK.liftsLow; liftPen = TALK.lowPen;
                ring();
                best = bestOf(env, list, fov, aspect);
            }
            lifts = port ? TALK.liftsPort : TALK.lifts; liftPen = 0;
        }
        // (no clean two-shot: a gentle over-the-shoulder on them. Outdoors too since ci/polish6-knock — the last try before
        //  the play camera, which can leave the person at a boxed-in door behind their stoop's wall or a crown. Outdoors an
        //  unclean two-shot is never taken: the over-the-shoulder, or the play camera — whichever shows THEM best, below)
        if (best && best.sc >= 1.5 && env.flat) best = null;
        if (!best || best.sc >= 1.5) {
            const ots = [];
            for (const s of [1, -1]) for (const [bk, sd, up, pen] of [[TALK.ots.back, TALK.ots.side, TALK.ots.up, 0], [TALK.ots.back, TALK.ots.side * 1.5, TALK.ots.up + 0.45, 0.25], [TALK.ots.back * 0.75, TALK.ots.side * 1.3, TALK.ots.up + 0.2, 0.3]]) {
                _c.set(A.x - (ux / d) * bk + nx * s * sd, A.y + up, A.z - (uz / d) * bk + nz * s * sd);
                _d.subVectors(_c, A); const D = _d.length(); _d.divideScalar(D);
                if (lim(A, _d, D + 0.2) < D) continue;
                frame(_c, [PB], fa, fov, aspect);
                const sc = score(env, [B], aspect, yb) + spill([PB], fa) * 6 + 0.5 + pen;
                ots.push({ sc, guess: SCP.guess, pos: _c.clone(), q: tmpCam.quaternion.clone(), side: s, ag: 0, kind: "ots", A, B, heads: [B] });
            }
            // (outdoors: + a SINGLE on them from just in front of her — her point of view, the reverse shot. ci/polish6-knock: a
            //  doorstep with a pine pressed against her had no clean two-shot or over-the-shoulder, every one through its crown)
            if (env.flat) for (const [f, sd, up, pen] of TALK.single) {
                _c.set(A.x + (ux / d) * f + nx * sd, A.y + up, A.z + (uz / d) * f + nz * sd);
                _d.subVectors(_c, A); const D = _d.length(); _d.divideScalar(D);
                if (f > d - 0.9 || lim(A, _d, D + 0.2) < D) continue;
                frame(_c, [PB], fa, fov, aspect);
                const sc = score(env, [B], aspect, yb) + spill([PB], fa) * 6 + 0.5 + pen, guess = SCP.guess;
                ots.push({ sc, guess, pos: _c.clone(), q: tmpCam.quaternion.clone(), side: Math.sign(sd) || 1, ag: 0, kind: "ots", single: true, A, B, heads: [B] });
            }
            const o = bestOf(env, ots, fov, aspect, env.flat ? 10 : 6);
            if (o && (!best || o.sc < best.sc)) best = o;
        }
    }
    // (nothing clean: the rig's own shot — unless that is worse still. Outdoors at a door on a tree-lined street every
    //  candidate had a branch or a post somewhere, the talk shot gave up, and the play camera behind a kerb tree hid the
    //  person at the door completely (ci/camfix). The rig's pose is scored the same way; a clearly better best wins, and
    //  what's left on its line is cut by the see-through tube)
    if (best && best.sc >= 1.5 && env.flat && env.camera && S.mode === "two") {
        tmpCam.fov = fov; tmpCam.aspect = aspect; tmpCam.updateProjectionMatrix();
        tmpCam.position.copy(env.camera.position); tmpCam.quaternion.copy(env.camera.quaternion); tmpCam.updateMatrixWorld(true);
        // (an over-the-shoulder best frames only them: judge the rig's picture on them too)
        const heads = best.heads, PBr = bodyOf(heads[heads.length - 1], feetOf(env.partnerQ, new THREE.Vector3()), {}), people = heads.length === 2 ? [PA, PBr] : [PBr];
        const rigS = score(env, heads, aspect, yb), rigG = env.roots && env.roots.length ? SCP.guess : 0;      // (as bestOf ranks)
        const rigSc = rigS - rigG + spill(people, fa) * 6 + rayScore(env, heads);
        if (best.sc < rigSc - 0.75) best.sc = Math.min(best.sc, 1.49);
    }
    if (!best || best.sc >= 1.5) return false;      // (nothing clean: the rig's own shot is the better picture)
    S.side = best.side; S.kind = best.kind; S.shot = best;
    // (ci/polish3, from ci/polish1: a re-score used to slide the pose a few % toward the new shot each re-pick — in a STRAIGHT
    //  line: a change of side took seconds and went right past the pair, the lens beside the person at the door with her out
    //  of the picture. Now the pose glides to its goal every frame (run), and a shot more than TALK.cut away is a CUT, as a
    //  film would)
    S.goal.copy(best.pos); S.goalQ.copy(best.q); S.goalFov = fov;
    if (first || S.pos.distanceTo(best.pos) > TALK.cut) { S.pos.copy(best.pos); S.quat.copy(best.q); S.fov = fov; }
    return true;
}

function parentYaw(o) {
    if (!o.parent) return 0;
    o.parent.getWorldQuaternion(_q2);
    _e.setFromQuaternion(_q2, "YXZ");
    return _e.y;
}
/** Ease a person's heading toward a world yaw by weight w (their own code keeps writing theirs; this sits on top). */
function turn(o, yawW, w) {
    if (!o || w <= 0.001 || Math.abs(o.rotation.x) > 0.05 || Math.abs(o.rotation.z) > 0.05) return;
    const loc = yawW - parentYaw(o);
    o.rotation.y = o.rotation.y + wrapAngle(loc - o.rotation.y) * w;
}

// ── the frame ──────────────────────────────────────────────────────────
/** One frame: decide, pick, blend `camera` (already placed by the rig) toward the talk pose. → the weight. */
function run(env, camera, dt) {
    if (OFF || !camera || !env.lulu) { S.w = 0; return 0; }
    if (ctx.paused) return S.w;
    // (the camera this runs on wasn't up a moment ago — a car ride, a cutscene's own shot — or it's ANOTHER camera: out of a
    //  room into the street the same frame — the room's shot is in the room's coordinates: start from nothing)
    if (S.lastFrame < ctx.frames - 3 || S.camRef !== camera) {
        S.camRef = camera; if (S.boxCls) { S.boxCls = false; document.body.classList.remove("talkcam-box"); } S.t = 0; S.w = 0; S.convo = false; S.partner = null; S.mode = ""; S.side = 0; S.cancelled = false; S.faceW = 0; }
    S.lastFrame = ctx.frames;
    const F = ctx.cam && ctx.cam.free;
    // a talk beat (a street chat in bubbles — ctx.talkcam.beat): held while she stands there
    if (S.beatT > 0) {
        S.beatT -= dt;
        if (!present(S.beatP) || env.lulu.position.distanceTo(S.beatAt) > 0.6 || !feetOf(S.beatP, _e2) || Math.hypot(_e2.x - env.lulu.position.x, _e2.z - env.lulu.position.z) > TALK.near) S.beatT = 0;
    }
    const beat = S.beatT > 0 && !(ctx.dialogOpen && DLG.open);
    const open = (!!ctx.dialogOpen && DLG.open) || beat;
    // the conversation: a box up (or one closed less than a beat ago, waiting for the next line)
    if (open) S.closedT = 0; else S.closedT += dt;
    const live = S.closedT < TALK.grace;
    if (!live && S.convo) { S.convo = false; S.cancelled = false; S.partner = null; S.mode = ""; S.side = 0; }
    if (live && !S.convo) { S.convo = true; S.looks0 = F ? F.looks : 0; S.cancelled = false; S.lineN = -1; S.side = 0; }
    if (S.convo && F && F.looks !== S.looks0 && !S.cancelled) { S.cancelled = true; S.stats.cancels++; }
    let want = S.convo && !S.cancelled && !env.blocked && allowed() && !(DLG.opts && DLG.opts.framed);      // (framed: the scene brings its own picture — features/richcrime)
    // a new line: who's in it
    if (want && beat && S.partner !== S.beatP) { S.partner = S.beatP; S.mode = "two"; S.side = 0; S.leanTo = 1; S.pickT = 0; S.fresh = S.w < 0.02; }
    if (want && open && !beat && DLG.n !== S.lineN) {
        S.lineN = DLG.n;
        const p = findPartner(env);
        if (p) { if (p !== S.partner) S.side = 0; S.partner = p; S.mode = "two"; S.leanTo = luluLine() ? -1 : 1; }
        else if (luluLine() && DLG.has && !S.partner) { S.mode = "self"; }
        else if (!S.partner) S.mode = "";
        S.pickT = 0;
        S.fresh = S.w < 0.02;
    }
    if (want && !S.mode) want = false;
    if (want && S.mode === "two" && !present(S.partner)) want = false;
    const aspect = camera.aspect || 1;
    // (the play camera's FOV, without its upright widening — the shot keeps it)
    if (S.w < 0.01) S.rigFov = camera.fov - (aspect < 1 ? 14 : 0);
    if (want) {
        env.partnerQ = S.partner;
        const others = [];
        const po = objOf(S.partner);
        const pf = S.partner && S.partner.spot ? S.partner : null;
        for (const o of env.people) if (o && o !== env.lulu && o !== po && o.visible && !(pf && o.spotOf && Math.hypot(o.x - pf.x, o.z - pf.z) < 0.3)) others.push(o);
        env.others = others;
        if ((S.pickT -= dt) <= 0 || aspect !== S.aspect || S.fresh) {
            S.pickT = TALK.repick;
            const first = S.fresh || S.w < 0.02 || aspect !== S.aspect;
            S.aspect = aspect;
            S.has = pick(env, aspect, dt, first);
            if (S.has) { if (S.fresh) { S.stats[S.kind === "self" ? "self" : S.kind === "ots" ? "ots" : "shots"]++; S.stats.last = S.kind; } }
            else if (S.fresh) { S.stats.none++; S.stats.last = "none"; }
            S.fresh = false;
        }
        if (!S.has) want = false;
        else { const k = Math.min(1, dt * TALK.k); S.pos.lerp(S.goal, k); S.quat.slerp(S.goalQ, k); S.fov += (S.goalFov - S.fov) * k; }
    }
    S.want = want;
    // (the see-through tube holds the pair during a conversation even when no shot fits — a doorstep boxed in by a pine and
    //  the walls: the play camera stays, and the crown between it and the two of them is cut; ci/camfix)
    cam.postSeeOn = false;
    if (S.convo && S.mode === "two" && present(S.partner) && env.flat) {
        const A = headOf(env.luluQ, _a), B = headOf(S.partner, _b);
        cam.postSee = _see.set((A.x + B.x) / 2, (A.y + B.y) / 2 - 0.4, (A.z + B.z) / 2);
        cam.postSeeR = Math.hypot(A.x - B.x, A.z - B.z) / 2 + 0.7; cam.postSeeOn = true;
    }
    // the weight: eased in / out (a quick dip under reduced motion)
    const dur = want ? TALK.in : S.cancelled ? TALK.cancel : TALK.out;
    if (reduced()) {
        const tgt = want ? 1 : 0;
        if ((S.t >= 1) !== (tgt === 1) || (S.t > 0 && S.t < 1)) {
            S.dip = Math.min(1, S.dip + dt / 0.12);
            if (S.dip >= 1) S.t = tgt;
        } else S.dip = Math.max(0, S.dip - dt / 0.14);
        dipShade(S.dip);
    } else {
        S.t = clamp(S.t + (want ? 1 : -1) * dt / dur, 0, 1);
        if (S.dip) { S.dip = 0; dipShade(0); }
    }
    S.w = smooth(S.t);
    if (typeof document !== "undefined") { const on = S.w > 0.05 && !!ctx.dialogOpen && DLG.open; if (on !== S.boxCls) { S.boxCls = on; document.body.classList.toggle("talkcam-box", on); } }
    if (S.w <= 0.0005) { S.faceW = 0; return 0; }
    // the lean: toward whoever speaks this line (eased)
    S.lean += ((want ? S.leanTo : 0) - S.lean) * Math.min(1, dt * 2.5);
    // the pose: the talk shot, leaned
    _p.copy(S.pos); _q.copy(S.quat);
    if (S.kind === "two" && S.shot && Math.abs(S.lean) > 0.01) {
        const sh = S.shot, tgt = S.lean > 0 ? sh.B : sh.A, k = Math.abs(S.lean);
        // push in along the view a little + slide the look toward the speaker
        _d.subVectors(sh.M, _p).setY(0).normalize();
        _p.addScaledVector(_d, sh.R * TALK.push * k);
        _t.subVectors(tgt, sh.M).setY(0);
        const ang = Math.atan2(_t.length() * TALK.lean * k, sh.R) * (sideOf(_p, sh.M, tgt) > 0 ? 1 : -1);
        _q2.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, ang); _q.premultiply(_q2);
    }
    blendInto(camera, env, _p, _q, S.fov, S.w);
    // (the see-through tube follows the shot: from the lens to the middle of the pair — leaves near either face are cut)
    if (S.shot && !cam.postSeeOn) { const sh = S.shot, two = sh.kind === "two" && sh.A && sh.B; cam.postSee = two ? _see.set((sh.A.x + sh.B.x) / 2, (sh.A.y + sh.B.y) / 2 - 0.4, (sh.A.z + sh.B.z) / 2) : sh.heads && sh.heads[0] ? _see.copy(sh.heads[0]) : null;
        cam.postSeeR = two ? Math.hypot(sh.A.x - sh.B.x, sh.A.z - sh.B.z) / 2 + 0.7 : 0.9; }
    // the pair turns to each other (cheated toward the lens); her own line alone: no turn
    if (S.kind === "two" && S.shot) {
        S.faceW = Math.min(1, S.faceW + dt / TALK.face) * (want ? 1 : S.w);
        const fw = smooth(Math.min(1, S.faceW)) * Math.min(1, dt * 14);
        const A = S.shot.A, B = S.shot.B, C = S.pos;
        const toB = Math.atan2(B.x - A.x, B.z - A.z), toA = Math.atan2(A.x - B.x, A.z - B.z);
        const camA = Math.atan2(C.x - A.x, C.z - A.z), camB = Math.atan2(C.x - B.x, C.z - B.z);
        turn(env.lulu, toB + clamp(wrapAngle(camA - toB), -TALK.cheat, TALK.cheat), fw);
        const PQ = S.partner, pose = PQ && PQ.pose;
        if (!(pose && (pose.sit || pose.lie))) { const c = TALK.cheat + ((PQ && PQ.cheat) || 0); turn(objOf(PQ), toA + clamp(wrapAngle(camB - toA), -c, c), fw); }      // (person.cheat: rad more, for somebody whose face is the point: drlulu/walkers.js)
        // (an instanced crowd figure: it turns itself — its spot's face(x, z) — toward the same cheated heading)
        if (PQ && PQ.spot && PQ.face && want) { const y = toA + clamp(wrapAngle(camB - toA), -TALK.cheat - TALK.cheatSpot, TALK.cheat + TALK.cheatSpot); try { PQ.face(B.x + Math.sin(y) * 2, B.z + Math.cos(y) * 2); } catch (e) { /* gone */ } }
    }
    return S.w;
}
const _see = new THREE.Vector3();
const sideOf = (p, m, t) => { const vx = m.x - p.x, vz = m.z - p.z, tx = t.x - m.x, tz = t.z - m.z; return vx * tz - vz * tx >= 0 ? -1 : 1; };
function allowed() {
    try {
        if (ctx.dina && ctx.dina.active) return false;
        if (ctx.law && (ctx.law.chasing || ctx.law.fugitive)) return false;
        const def = ctx.states && ctx.states[ctx.state];
        if (!ctx.view && !(ctx.foot && ctx.foot.active)) return false;
        if (!ctx.view && def && def.driving) return false;
    } catch (e) { return false; }
    return true;
}
/** Blend the rig's pose (on `camera` now) toward (pos, quat, fov) by w — on an arc round her, clipped to the walls. */
function blendInto(camera, env, pos, quat, fov, w) {
    _rigPos.copy(camera.position); _rigQ.copy(camera.quaternion);
    if (w >= 0.999) camera.position.copy(pos);
    else {
        const L = env.lulu.getWorldPosition(_a), py = pos.y;
        const r0 = Math.hypot(_rigPos.x - L.x, _rigPos.z - L.z), r1 = Math.hypot(pos.x - L.x, pos.z - L.z);
        const y0 = Math.atan2(_rigPos.x - L.x, _rigPos.z - L.z), y1 = Math.atan2(pos.x - L.x, pos.z - L.z);
        const y = y0 + wrapAngle(y1 - y0) * w, r = r0 + (r1 - r0) * w;
        camera.position.set(L.x + Math.sin(y) * r, _rigPos.y + (py - _rigPos.y) * w, L.z + Math.cos(y) * r);
        // (the arc between two clear poses can still cut a room's corner: in to this side of it)
        if (env.clip) {
            _b.set(L.x, L.y + 1.25, L.z);
            _d.subVectors(camera.position, _b); const D = _d.length();
            if (D > 0.6) {
                let rr = null; try { rr = env.clip(_b, _d.x / D, _d.y / D, _d.z / D, D); } catch (e) { rr = null; }
                const lim = rr == null ? D : typeof rr === "number" ? rr : rr.d;
                if (lim < D) camera.position.copy(_b).addScaledVector(_d, Math.max(0.6, lim) / D);
            }
        }
    }
    camera.quaternion.slerpQuaternions(_rigQ, quat, w);
    camera.fov = camera.fov + (fov - camera.fov) * w;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
}

// (a dialogue box up in a two-shot: the street's bubbles step aside — the box says the line)
if (typeof document !== "undefined") { const st = document.createElement("style"); st.textContent = "body.talkcam-box #footBubbles { visibility: hidden; }"; document.head.appendChild(st); }
// a quick dip (reduced motion): a dark veil over the canvas for the cut
// (something else took the camera in the middle of the cut — a game's own shot, another room: nobody calls run() again and the
//  veil stayed over the whole screen. A shade nobody has renewed for half a second lifts by itself)
let veil = null, veilT = 0;
function dipShade(a) {
    if (typeof document === "undefined") return;
    clearTimeout(veilT);
    if (a) veilT = setTimeout(() => { S.dip = 0; dipShade(0); }, 500);
    if (!veil) {
        if (!a) return;
        veil = document.createElement("div");
        veil.style.cssText = "position:fixed;inset:0;background:#120d14;pointer-events:none;z-index:30;opacity:0";
        document.body.appendChild(veil);
    }
    veil.style.opacity = String(Math.min(1, a) * 0.92);
}

// ── the two places that call it ────────────────────────────────────────
/** Nothing being said, nothing on screen: a free frame (no scans, no allocations). */
function idle(dt) {
    if (OFF) return true;
    if (ctx.dialogOpen || S.beatT > 0 || S.w > 0 || S.convo) return false;
    if (!ctx.paused) { S.lastFrame = ctx.frames; S.closedT += dt; }
    return true;
}
// (…and straight down: over the bank's teller window the brass rail right under the lens split the whole picture)
const ROOM_LENS = [...LENS_DIRS, [0, 0, -1]];
const _lo = new THREE.Vector3(), _ld = new THREE.Vector3(), LRAY = new THREE.Raycaster();
/** A room: the lens keeps TALK.lens of air from the room's box (+ its wall's thickness) and from any wall-sized mesh. */
function roomLensOk(room, C) {
    const B = room.bounds, w = (room.def.cam && room.def.cam.wall != null ? room.def.cam.wall : 0.45) - 0.05, m = TALK.lens - 0.1;
    if (B && (C.x < B.x0 - w + m || C.x > B.x1 + w - m || C.z < B.z0 - w + m || C.z > B.z1 + w - m)) return false;
    const roots = room.rayRoots ? room.rayRoots() : null;
    if (!roots) return true;
    LRAY.camera = tmpCam; LRAY.near = 0; LRAY.far = TALK.lens;
    for (const [dx, dz, dy = 0] of ROOM_LENS) {
        LRAY.set(_lo.copy(C), _ld.set(dx, dy, dz));
        for (const x of LRAY.intersectObjects(roots, true)) {
            const o = x.object;
            if (!o.isMesh || !there(o) || o.userData.depthTwin || isClear(o)) continue;
            if (room.fadeable && room.fadeable(o) && !(room.wallLike && room.wallLike(o))) continue;     // (furniture fades)
            return false;
        }
    }
    return true;
}
const ENV_ROOM = { room: null, lulu: null, luluQ: null, scene: null, camera: null, clip: null, roots: null, people: [], others: [], mine: null, blocked: false };
/** A room on the interiors engine (its orbit rig just placed `camera`). → the weight (her see-through stays off > 0). */
export function talkRoom(room, camera, dt, snap) {
    if (idle(dt)) return 0;
    const E = ENV_ROOM;
    E.room = room; E.lulu = room.lulu && room.lulu.obj; E.luluQ = room.lulu; E.scene = room.set && room.set.scene; E.camera = camera;
    E.clip = (tgt, dx, dy, dz, D) => room.camClip(tgt, dx, dy, dz, D);
    E.roots = room.rayRoots ? room.rayRoots() : null;
    E.people = room.people.map(q => q.p && q.p.obj).filter(Boolean);
    for (const a of crowdOf(room)) if (a.anchor) E.people.push(a.anchor);
    if (ctx.dialogOpen && E.scene) for (const p of livePeople()) { const o = p.obj; if (o && !E.people.includes(o) && o !== E.lulu && shownIn(o) && rootOf(o) === E.scene) E.people.push(o); }
    E.mine = o => { for (let n = o; n; n = n.parent) { if (n === E.lulu) return true; const po = objOf(S.partner); if (po && n === po) return true; } return false; };
    E.lensOk = C => roomLensOk(room, C);
    E.blocked = !!room.mode || !!room.leaving || !!room.staged || !!snap && !ctx.dialogOpen;      // (staged: the room's scene holds its own shot + who faces where — a class, a session)
    try { return run(E, camera, dt); } catch (e) { console.error("[talkcam]", e); S.w = 0; return 0; }
}
const _bs = new THREE.Sphere();
/** The visible meshes within r m of p (bounding spheres), for the rays outdoors. Skips the sky + the ground. */
function nearMeshes(scene, p, r) {
    const out = [];
    if (!scene) return out;
    scene.traverseVisible(o => {
        if (!o.isMesh) return;
        let bs;
        if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); bs = o.boundingSphere; }
        else { const g = o.geometry; if (!g) return; if (!g.boundingSphere) g.computeBoundingSphere(); bs = g.boundingSphere; }
        if (!bs) return;
        _bs.copy(bs).applyMatrix4(o.matrixWorld);
        if (_bs.radius > 150) return;
        if (Math.hypot(_bs.center.x - p.x, _bs.center.z - p.z) - _bs.radius < r && _bs.center.y - _bs.radius < p.y + 4) out.push(o);
    });
    return out;
}
/** A stand-in Object3D-ish for a crowd figure (getWorldPosition + scale.y, as score() reads people). */
const SPOTS = [];
function spotObj() {
    const o = { x: 0, z: 0, top: 1.85, visible: true, scale: { y: 1 }, spotOf: true,
        set(q) { o.x = q.x; o.z = q.z; o.top = q.top; o.scale.y = q.top / 1.75; },
        getWorldPosition(v) { return v.set(o.x, 0, o.z); } };
    return o;
}
const ENV_ST = { flat: true, room: null, lulu: null, luluQ: null, scene: null, camera: null, clip: null, roots: null, people: [], others: [], mine: null, blocked: false };
/** On foot outdoors (core/camera.js, after the free rig + its glide). */
export function talkStreet(camera, dt, clip) {
    const E = ENV_ST, foot = ctx.foot;
    if (!foot || !foot.active || !foot.obj) { if (S.w) { S.t = 0; S.w = 0; } return 0; }
    if (idle(dt)) { E.roots = null; return 0; }
    E.lulu = foot.obj; E.luluQ = foot.person || foot.obj; E.scene = ctx.scene; E.camera = camera; E.clip = clip;
    // (outdoors: who's close enough to matter for the lens — a cheap pass over the live people within 9 m)
    if (ctx.dialogOpen || S.w > 0) {
        const L = foot.obj.position, arr = E.people; arr.length = 0;
        for (const p of livePeople()) { const o = p.obj; if (o && o.parent && o.visible && Math.abs(o.position.x - L.x) < 9 && Math.abs(o.position.z - L.z) < 9 && shownIn(o)) arr.push(o); }
        // (+ the instanced crowd: points standing in for people — they count as bystanders the same way)
        if (ctx.homes && ctx.homes.near) { try { let k = 0; for (const q of ctx.homes.near(L.x, L.z, 10)) { const o = SPOTS[k] || (SPOTS[k] = spotObj()); o.set(q); arr.push(o); if (++k >= 24) break; } } catch (e) { /* no crowd */ } }
    }
    // (the meshes near her for the shot's rays — porches, posts, door frames the colliders don't know; refreshed each
    //  second while a talk is on, nothing otherwise)
    if ((ctx.dialogOpen || S.beatT > 0) && !(E.rootsT > ctx.time - 1 && E.rootsT <= ctx.time)) { E.rootsT = ctx.time; E.roots = nearMeshes(ctx.scene, foot.obj.position, 9); }
    else if (!ctx.dialogOpen && S.beatT <= 0 && S.w <= 0) E.roots = null;
    E.blocked = false;
    E.mine = E.mine || (o => { const po = objOf(S.partner); for (let n = o; n; n = n.parent) if (n === E.lulu || (po && n === po)) return true; return false; });
    try { return run(E, camera, dt); } catch (e) { console.error("[talkcam]", e); S.w = 0; return 0; }
}

cam.post = talkStreet;
/** A short talk beat with no dialogue box (a street chat in bubbles): the two-shot for `sec` s while she stands there.
 *  who: a Person / an Object3D / a room actor, or a spot { x, z, y?, hh? } (an instanced crowd figure). */
export function beat(who, sec = 2.6) {
    if (OFF || !who) return false;
    const L = ctx.foot && ctx.foot.active && ctx.foot.obj;
    if (!L) return false;
    S.beatP = who.spot || who.isObject3D || who.p || who.obj ? who : Object.assign({ spot: true }, who);
    S.beatT = sec; S.beatAt.copy(L.position);
    return true;
}
/** Is a world point within the pair (a bubble over one of them) while a dialogue box is up? — their bubbles hide. */
function hush(p) {
    if (!(S.w > 0.05) || !S.shot) return false;
    const sh = S.shot;
    for (const h of sh.heads || []) if (Math.hypot(p.x - h.x, p.z - h.z) < 1.2) return true;
    return false;
}
ctx.talkcam = {
    beat, hush,
    get on() { return S.w > 0.001; },
    get w() { return S.w; },
    get want() { return S.want; },
    get mode() { return S.mode; },
    get kind() { return S.kind || ""; },
    /** The shot on screen: "two" | "ots" | "single" (outdoors: on them, from in front of her — she isn't in it) | "self" | "". */
    get shot() { return S.w > 0.001 && S.shot ? (S.shot.single ? "single" : S.shot.kind || "") : ""; },
    get side() { return S.side; },
    get partner() { return objOf(S.partner); },
    /** Tests: the meshes the street shot's rays look at right now. */
    get roots() { return ENV_ST.roots; },
    get cancelled() { return S.cancelled; },
    get pose() { return { pos: S.pos.clone(), quat: S.quat.clone(), fov: S.fov }; },
    stats: S.stats,
    /** Tests: choose the shot again next frame (as if the phone turned). */
    repick() { S.aspect = -1; S.pickT = 0; },
    /** Tests: what stands just behind the pair in the room shot now (0 = nothing; TALKBG.cost per head / bystander). */
    bgNow() {
        if (!S.has || !S.shot || !S.shot.heads || !ENV_ROOM.roots) return null;
        tmpCam.fov = S.goalFov; tmpCam.aspect = S.aspect > 0 ? S.aspect : 1; tmpCam.updateProjectionMatrix();
        tmpCam.position.copy(S.goal); tmpCam.quaternion.copy(S.goalQ); tmpCam.updateMatrixWorld(true);
        return bgScore(ENV_ROOM, S.shot.heads);
    },
    TALKBG,
    off: OFF,
    debug: DBG,
    TALK,
};
