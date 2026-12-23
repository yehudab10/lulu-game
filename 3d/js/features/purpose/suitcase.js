// features/purpose/suitcase.js — 🧳 HER SUITCASE, IN THE WORLD (stage 3a; rules: caserules.js · the model + the airport
// furniture: casemodel.js · numbers + words: data.js › CASE / L). A ticket to Israel takes a suitcase out of her closet:
//   JFK        she WHEELS it through Terminal 4½ (other players see it: a room pose bit) → at TKA's check-in it goes on the
//              scale (the screen draws its slots: economy 4, business 8), the belt takes it through the flaps
//   Ben Gurion it comes round on the carousel → ✋ she lifts it off and wheels it out to the sherut
//   her bed    it lies open by the bed she sleeps in there (a hotel room, a bunk, Ruchie's couch, the sem dorm): what she
//              buys in Israel is IN it (ctx.purpose.suitcase.add — stage 3b's goods); full = the seller says so
//   going home wheeled to TKA's desk in the hall, onto the belt; wheeled out past Ima at JFK
//   home       it stands by her bed, still packed: ✋ Unpack → everything hops onto her "from Israel" shelf (Ima's house or
//              a home she owns) — the shelf stage 3c gives from
//   deported   it didn't make her sudden flight: it waits at TKA's counter in Terminal 4½ with what's in it
// Hooks used (no edits in features/airport): abroad's events + TRIP_HOOKS.checkin; the rooms' luluPost / shareBits / mate
// are wrapped at run time. Nothing here pays or costs a coin.
import * as THREE from "three";
import { ctx, on, emit, css, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { input } from "../../input.js";
import { TRIP_HOOKS, ISLAND } from "../abroad/data.js";
import { CUR as RE_CUR } from "../realestate/house.js";
import * as R from "./caserules.js";
import { makeCase, bagDrop, carousel, LOOK } from "./casemodel.js";
import { CASE, L } from "./data.js";

export const S = R.heal(store("purposeCase", R.fresh()));
/** id → own => a mesh (≈ 1 unit tall, facing +z, its back at z = 0): what a good looks like in the tray / on a shelf (3b fills it). */
export const ITEM3D = {};
const C = { live: () => false, log: [] };
const note = (ev, d = {}) => { C.log.push(Object.assign({ ev, t: Date.now() }, d)); if (C.log.length > 60) C.log.shift(); };
const changed = why => { saveSoon(); note("where", { where: S.where, n: S.items.length, why }); emit("purpose:case", { where: S.where, n: S.items.length, cap: S.cap, why }); };
const text = msg => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "TKA", emoji: "✈️", msg, dur: 5 }); } catch (e) { /* */ } };
const abroad = () => !!(ctx.region && ctx.region.abroad);
const ticket = () => { try { return ctx.abroad && ctx.abroad.ticket; } catch (e) { return null; } };
export const beep = (f = 1320, d = 0.1) => { try { tone(f, d, "sine", 0.08, f); } catch (e) { /* no audio */ } };

// ── the record follows the trip (abroad's events) ──
/** Keep the record honest whatever happened while the switch was off / in an old save. */
function settle() {
    if (!C.live()) return;
    const tk = ticket();
    if (abroad() && S.where === "home") { R.start(S, tk && tk.cls); S.where = "room"; changed("found abroad"); }
    else if (abroad() && S.where === "unpack") { S.where = "room"; changed("abroad again"); }
    else if (!abroad() && (S.where === "room" || S.where === "carousel")) { R.move(S, "lost"); changed("home without it"); }
    else if (!abroad() && S.where === "hand" && !tk && !(current() && current().def.id === "terminal")) { S.where = S.items.length ? "unpack" : "home"; if (S.where === "home") S.cap = 0; changed("no trip"); }
    else if (!abroad() && S.where === "home" && tk && tk.leg === "out") { if (R.start(S, tk.cls)) changed("ticket"); }
}
on("abroad:ticket", e => {
    if (!C.live() || !e) return;
    const tk = ticket();
    if ((e.phase === "bought" || e.phase === "upgrade") && R.start(S, e.cls || (tk && tk.cls))) changed(e.phase);
});
on("abroad:step", e => { if (C.live() && e && e.step === "boarded" && S.where === "hand" && R.move(S, "hold")) changed("boarded with it"); });
on("abroad:landed", e => {
    if (!C.live() || !e) return;
    if (e.dir === "out") { if (S.where === "hand") R.move(S, "hold"); if (R.move(S, "carousel")) changed("landed"); }
    else if (S.where !== "lost" && S.where !== "home" && S.where !== "unpack") { S.where = "hand"; changed("landed home"); }
});
on("abroad:deported", () => { if (C.live() && R.move(S, "lost")) { changed("deported"); setTimeout(() => text(L.caseLost), 9000); } });
on("abroad:home", () => { if (C.live() && S.where === "hand") { S.where = S.items.length ? "unpack" : "home"; if (S.where === "home") S.cap = 0; changed("home"); } });
on("interior:exit", e => {
    if (!e) return;
    const rt = e.rt || null;
    for (const d of ROOMS.splice(0)) { for (const a of d.anims.splice(0)) a.res(); d.gone = true; }
    if (!C.live()) return;
    if (e.id === "benGurion" && abroad()) {
        if (S.where === "carousel") { R.move(S, "room"); changed("left it going round"); setTimeout(() => text(L.caseSentOn), 4000); }
        else if (S.where === "hand") { R.move(S, "room"); changed("to her bed"); }
    }
    if (e.id === "terminal" && !abroad() && S.where === "hand" && !ticket()) { S.where = S.items.length ? "unpack" : "home"; if (S.where === "home") S.cap = 0; changed("out of the terminal"); }
    void rt;
});

// ── the model in a room ──
const ROOMS = [];
export const itemMesh = (id, own) => {
    try { if (ITEM3D[id]) return ITEM3D[id](own); } catch (e) { console.warn("[purpose] item3d", id, e); }
    const g = new THREE.Group();
    const m = new THREE.Mesh(own(new THREE.BoxGeometry(0.8, 0.6, 0.3)), own(new THREE.MeshStandardMaterial({ color: "#B08D57", roughness: 0.9 }))); m.position.set(0, 0, 0.15); g.add(m);
    const s = new THREE.Mesh(own(new THREE.BoxGeometry(0.82, 0.05, 0.32)), own(new THREE.MeshStandardMaterial({ color: "#F5F1E6" }))); s.position.set(0, 0, 0.15); g.add(s);
    return g;
};
/** This room's suitcase record (built once a visit). */
export function attach(rt) {
    if (rt.data.pcase) return rt.data.pcase;
    patch(rt.def);
    const own = o => rt.own(o);
    const model = makeCase(own, { big: S.cap > R.CASE_SIZE.economy });
    model.obj.visible = false;
    rt.add(model.obj);
    const d = rt.data.pcase = { rt, model, mode: "hidden", anims: [], t: 0, k: 0, lift: 0, last: null, own };
    ROOMS.push(d);
    fill(d);
    return d;
}
const fill = d => d.model.setItems(S.items.map(id => itemMesh(id, d.own)));
/** A tween on the room's own frame: fn(k 0…1) for `dur` s → a promise (resolved early if she leaves). */
export const tw = (d, dur, fn, ease = k => k * k * (3 - 2 * k)) => new Promise(res => { if (d.gone || d.rt.disposed) return res(); d.anims.push({ t: 0, dur: ctx.TEST && !C.slow ? Math.min(dur, 0.25) : dur, fn, ease, res }); });
const fwd = a => ({ x: Math.sin(a), z: Math.cos(a) });
// ── 🎬 THE STAGED SHOT: for a beat that has to READ (the open suitcase, the unpack, a hand-over) the picture eases from
// the play camera to a framed pose and back — a post-step over the room's rig (like core/talkcam.js): at weight 0 the
// camera is exactly the rig's. The player's own look (stick / drag) lets go at once.
const CAM = { rt: null, on: false, w: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), t: 0, tmp: new THREE.Vector3(), dir: new THREE.Vector3() };
/** Is the straight line a → b (floor plan) clear of the room's furniture + walls? */
function clearLine(rt, ax, az, bx, bz, skip = 0.5) {
    const p = { x: 0, z: 0 }, n = 8;
    for (let i = 0; i <= n; i++) { const k = i / n; if (k > 1 - skip / Math.max(0.5, Math.hypot(bx - ax, bz - az))) break; p.x = ax + (bx - ax) * k; p.z = az + (bz - az) * k; const x0 = p.x, z0 = p.z; rt.collide(p, 0.12); if (Math.hypot(p.x - x0, p.z - z0) > 0.04) return false; }
    return true;
}
const segDist = (px, pz, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz || 1, k = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / L2)); return Math.hypot(px - ax - vx * k, pz - az - vz * k); };
/** Frame `subj` {x, z} low and close (the thing in the foreground), with `beyond` {x, z} (her / the shelf) behind it:
 *  the lens goes on the far side of the thing from `beyond`, swung to whichever side is clear of walls and people. */
export function stageShot(rt, subj, beyond, { secs = 6, dist = 1.9, height = 1.25, lookY = 0.35, lookYUp = null, lean = 0.35, avoid = [], from = null, land = 1, over = false, swing = [0.5, -0.5, 0.25, -0.25, 0.85, -0.85, 0, 1.2, -1.2], at = null } = {}) {
    const B = rt.bounds;
    // (from: the side the lens stands on, as an angle from the thing — 0 = the room's front; else opposite `beyond`)
    const D0 = dist * 1.25, base = from != null ? from : Math.atan2(subj.x - beyond.x, subj.z - beyond.z);
    let best = null;
    for (const dd of [1, 0.85, 1.2]) for (const a of swing) {
        const cx = subj.x + Math.sin(base + a) * D0 * dd, cz = subj.z + Math.cos(base + a) * D0 * dd;
        if (cx < B.x0 + 0.25 || cx > B.x1 - 0.25 || cz < B.z0 + 0.25 || cz > B.z1 + 0.6) continue;
        let sc = 3 - swing.indexOf(a) * 0.12 - Math.abs(dd - 1);          // (the list is in order of preference)
        // (over: the thing stands at low furniture the lens sees across — a desk; only where the lens itself stands must be free)
        if (over ? !clearLine(rt, cx, cz, cx + (subj.x - cx) * 0.2, cz + (subj.z - cz) * 0.2, 0) : !clearLine(rt, cx, cz, subj.x, subj.z, 0.7)) sc -= 3;
        for (const q of rt.people || []) { const o = q.p && q.p.obj; if (o && o.visible && segDist(o.position.x, o.position.z, cx, cz, beyond.x, beyond.z) < 0.55) sc -= 2; }
        for (const v of avoid) if (segDist(v.x, v.z, cx, cz, subj.x, subj.z) < 0.5) sc -= 2;
        if (!best || sc > best.sc) best = { sc, cx, cz };
    }
    if (at) best = { cx: at.x, cz: at.z };          // (a scene that knows its room gives the lens's spot itself)
    if (!best) return false;
    CAM.rt = rt; CAM.on = true; CAM.t = secs;
    // (the pose is kept as a direction: the hook below stands the lens nearer on a sideways phone, every frame)
    CAM.subj = { x: subj.x, z: subj.z }; CAM.far = { x: best.cx, z: best.cz }; CAM.h = height; CAM.land = land;
    CAM.lookY = lookY; CAM.lookYUp = lookYUp != null ? lookYUp : lookY;          // (lookYUp: where an UPRIGHT phone's picture is centred — a tall frame has room above the scene for the line, below it for nothing)
    CAM.pos.set(best.cx, height * 1.2, best.cz);
    CAM.look.set(subj.x + (beyond.x - subj.x) * lean, lookY, subj.z + (beyond.z - subj.z) * lean);
    return true;
}
export const unstage = () => { if (!CAM.hold) CAM.on = false; };          // (CAM.hold: a picture test keeps the shot up)
/** Is a staged shot up (or still easing back to the room's own camera)? */
export const staged = () => CAM.on || CAM.w > 0.05;
hook("hud", dt => {
    if (!CAM.rt) return;
    const rt = CAM.rt, cam = rt.set && rt.set.camera;
    if (rt.disposed || current() !== rt || !cam) { CAM.rt = null; CAM.w = 0; CAM.on = false; return; }
    // (the player's own look lets go — read from the look input itself: the rig's idle clock also restarts when the room
    //  steers the camera toward someone she stands by)
    if (CAM.on && !CAM.hold && ((CAM.t -= dt || 0) <= 0 || (CAM.w > 0.9 && Math.abs(input.lookX || 0) + Math.abs(input.lookY || 0) > 0.25))) CAM.on = false;
    CAM.w += ((CAM.on ? 1 : 0) - CAM.w) * Math.min(1, (dt || 0.016) * (ctx.TEST && !C.slow ? 30 : 3.4));
    if (!CAM.on && CAM.w < 0.01) { CAM.rt = null; CAM.w = 0; return; }
    const k = CAM.w * CAM.w * (3 - 2 * CAM.w);
    if (CAM.subj) { const up = window.innerWidth < window.innerHeight, f = up ? 1 : CAM.land / 1.25; if (CAM.lookY != null) CAM.look.y = up ? CAM.lookYUp : CAM.lookY; CAM.pos.set(CAM.subj.x + (CAM.far.x - CAM.subj.x) * f, CAM.h * (up ? 1.2 : Math.max(0.8, CAM.land)), CAM.subj.z + (CAM.far.z - CAM.subj.z) * f); }
    cam.getWorldDirection(CAM.dir); CAM.tmp.copy(cam.position).addScaledVector(CAM.dir, 4);
    cam.position.lerp(CAM.pos, k); CAM.tmp.lerp(CAM.look, k); cam.lookAt(CAM.tmp);
    if (rt.fadeSelf && k > 0.5) { try { rt.selfA = 1; rt.fadeSelf(1); } catch (e) { /* */ } }
});
/** 🎥 The room's own "use shot" (interiors/engine.js › useFrame): the camera swings to the side with space and frames HER +
 *  THE THING for `secs` (the player's own look always wins). at: an object, or { x, y, z }. */
export function shot(rt, at, secs) {
    let obj = at;
    if (!at.getWorldPosition) { obj = rt.data.pcaseAim || (rt.data.pcaseAim = new THREE.Object3D()); obj.position.set(at.x, at.y || 0, at.z); if (!obj.parent) rt.add(obj); obj.updateMatrixWorld(true); }
    // (a room with the fixed camera has no use shot: its look-at leans the picture toward the thing instead)
    if (rt.orbitOn && rt.orbitOn()) rt.useShot = { t: secs, u: { obj } };
    else { rt.focusAt = obj.getWorldPosition(new THREE.Vector3()); rt.data.pcaseFocus = rt.focusAt; }
}
export const unshot = rt => { if (rt.useShot) rt.useShot.t = 0; if (rt.focusAt && rt.focusAt === rt.data.pcaseFocus) rt.focusAt = null; };
/** Stand it at her side now (no glide). */
function beside(d) {
    const o = d.rt.lulu.obj, a = o.rotation.y, f = fwd(a), F = CASE.follow;
    d.model.obj.position.set(o.position.x + f.z * F.side - f.x * F.rest, 0, o.position.z - f.x * F.side - f.z * F.rest);
    d.model.obj.rotation.y = a + Math.PI;
    d.model.setTilt(0); d.model.setLie(0); d.model.setOpen(0); d.model.setHandle(1);
    d.model.obj.visible = true; d.last = null; d.k = 0;
}
/** Every frame, after her pose (the room's luluPost, wrapped). */
function post(rt, dt) {
    const d = rt.data.pcase;
    if (!d || d.gone) return;
    d.t += dt;
    for (let i = d.anims.length - 1; i >= 0; i--) { const a = d.anims[i]; a.t += dt; const k = Math.min(1, a.t / a.dur); try { a.fn(a.ease(k), k); } catch (e) { console.error("[purpose] case tween", e); } if (k >= 1) { d.anims.splice(i, 1); a.res(); } }
    if (d.car) {
        d.car.tick(d.t);
        if (d.mode === "carousel") { const p = d.car.at(d.t * d.car.speed + 0.55 * d.car.P); d.model.obj.position.set(p.x, p.y, p.z); d.model.obj.rotation.y = p.ry + 0.2; d.riding = p; }
    }
    const o = rt.lulu.obj, Lm = rt.lulu.limbs;
    if (d.face != null && !rt.auto) { const dy = Math.atan2(Math.sin(d.face - o.rotation.y), Math.cos(d.face - o.rotation.y)); o.rotation.y += dy * Math.min(1, dt * 10); }
    if (d.mode === "follow") {
        const F = CASE.follow, a = o.rotation.y, f = fwd(a);
        const moved = d.last ? Math.hypot(o.position.x - d.last.x, o.position.z - d.last.z) : 0;
        const going = dt > 0 && moved / dt > 0.5;
        d.k += ((going ? 1 : 0) - d.k) * Math.min(1, dt * 7);
        const back = F.rest + (F.back - F.rest) * d.k, side = F.side * (1 - 0.35 * d.k);
        const tx = o.position.x + f.z * side - f.x * back, tz = o.position.z - f.x * side - f.z * back;
        const p = d.model.obj.position, g = d.last ? Math.min(1, dt * 16) : 1;
        p.x += (tx - p.x) * g; p.z += (tz - p.z) * g; p.y = 0;
        let dy = a + Math.PI - d.model.obj.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        d.model.obj.rotation.y += dy * Math.min(1, dt * 12);
        d.model.setTilt(-F.tilt * d.k);
        d.model.roll(moved);
        d.last = { x: o.position.x, z: o.position.z };
        if (Lm && Lm.Arm_R && d.k > 0.05) { Lm.Arm_R.rotateX(F.arm * d.k); Lm.Arm_R.rotateZ(F.armOut * d.k); }
    }
    // (a thing carried in both hands — gifts.js: it rides in front of her chest, her arms out under it)
    if (d.carry) { const f = fwd(o.rotation.y); d.carry.position.set(o.position.x + f.x * 0.34, d.carryY || 0.98, o.position.z + f.z * 0.34); d.carry.rotation.y = o.rotation.y; if (Lm) { const up = d.carryY ? -1.7 : -1.15; if (Lm.Arm_R) Lm.Arm_R.rotateX(up); if (Lm.Arm_L) Lm.Arm_L.rotateX(up); } }
    if (d.lift > 0 && Lm) { if (Lm.Arm_R) Lm.Arm_R.rotateX(-1.5 * d.lift); if (Lm.Arm_L) Lm.Arm_L.rotateX(-1.3 * d.lift); }
}
/** The room's hooks, wrapped once per room definition (its own keep working). */
function patch(def) {
    if (!def || def._purposeCase) return;
    def._purposeCase = true;
    const lp = def.luluPost, sb = def.shareBits, mt = def.mate;
    def.luluPost = (rt, dt) => { if (lp) lp(rt, dt); try { post(rt, dt); } catch (e) { if (!post.err) { post.err = 1; console.error("[purpose] case", e); } } };
    def.shareBits = rt => ((sb ? sb(rt) | 0 : 0) | (rt.data.pcase && rt.data.pcase.mode === "follow" ? CASE.bit : 0));
    def.mate = (rt, person, bits, dt) => { if (mt) mt(rt, person, bits, dt); try { mate(rt, person, bits); } catch (e) { /* never breaks a friend */ } };
}
/** 👯 Another player in this hall with her suitcase: one at her side (a child of her figure), her arm back on it. */
function mate(rt, person, bits) {
    const o = person && person.obj;
    if (!o) return;
    const has = !!(bits & CASE.bit);
    let c = o.userData.pcase;
    if (has && !c) {
        c = o.userData.pcase = makeCase(x => rt.own(x), {});
        const sc = 1 / (o.scale.x || 1);
        c.obj.scale.multiplyScalar(sc); c.obj.position.set(-CASE.follow.side * sc, 0, -CASE.follow.back * 0.8 * sc); c.obj.rotation.y = Math.PI; c.setTilt(-CASE.follow.tilt * 0.8);
        o.add(c.obj);
    } else if (!has && c) { c.obj.removeFromParent(); o.userData.pcase = null; }
    if (has && person.limbs && person.limbs.Arm_R) person.limbs.Arm_R.rotateX(CASE.follow.arm * 0.8);
}

// ── onto the belt (TKA's check-in, both airports) ──
async function drop(rt, d, D, sp, info) {
    const o = rt.lulu.obj;
    if (S.where !== "hand") return;
    const n = S.items.length, cap = S.cap, biz = cap > R.CASE_SIZE.economy;
    await rt.say(sp.who, info.dir === "out" ? (biz ? L.caseOutBiz : L.caseOut) : n === 0 ? (ctx.trade && ctx.trade.carrying ? L.caseBackTrade : L.caseBackEmpty) : n >= cap ? L.caseBackFull : L.caseBack(n, cap), sp);
    // (the record moves first: a reload mid-scene never leaves two suitcases)
    R.move(S, "hold"); changed("checked in");
    if (rt.disposed || d.gone) return;
    const sx = D.scale.x, sz = D.scale.z, sgn = Math.cos(D.ry);
    await rt.walkTo(sx - 0.75, sz + sgn * 0.55, 4);
    if (rt.disposed || d.gone) return;
    d.mode = "anim";
    d.face = Math.atan2(sx - o.position.x, sz - sgn * 0.25 - o.position.z);
    shot(rt, { x: sx, y: 0.5, z: sz - sgn * 0.6 }, 9);
    const m = d.model, p0 = m.obj.position.clone(), y0 = m.obj.rotation.y;
    const tilt0 = -CASE.follow.tilt * d.k;
    await tw(d, 0.3, k => { m.setHandle(1 - k); m.setTilt(tilt0 * (1 - k)); d.lift = k * 0.6; });
    const yTo = D.ry + Math.PI / 2;
    await tw(d, 0.6, k => {
        m.obj.position.set(p0.x + (sx - p0.x) * k, D.top * k + Math.sin(k * Math.PI) * 0.35, p0.z + (sz - p0.z) * k);
        m.obj.rotation.y = y0 + Math.atan2(Math.sin(yTo - y0), Math.cos(yTo - y0)) * k; m.setLie(k); d.lift = 0.6 + 0.4 * Math.sin(k * Math.PI);
    });
    d.lift = 0;
    beep(880, 0.08); D.show(n, cap, info.dir === "out" ? "TLV" : "JFK");
    await tw(d, 0.25, k => { m.obj.position.y = D.top - Math.sin(k * Math.PI) * 0.015; });
    await rt.wait(ctx.TEST && !C.slow ? 0.1 : 0.7);
    beep(1320, 0.12);
    let run0 = 0;
    await tw(d, 1.7, k => {
        m.obj.position.set(sx + (D.end.x - sx) * k, D.top, sz + (D.end.z - sz) * k);
        D.run((k - run0) * Math.hypot(D.end.x - sx, D.end.z - sz)); run0 = k;
        D.flap(k > 0.55 ? Math.sin(Math.min(1, (k - 0.55) / 0.45) * Math.PI) : 0);
    }, k => k);
    m.obj.visible = false; d.mode = "hidden"; D.flap(0); d.face = null;
    D.show(n, cap, info.dir === "out" ? "TLV" : "JFK", true);
    rt.wait(6).then(() => { if (!rt.disposed) D.show(); });
    if (!rt.disposed) { rt.bubble(L.caseBye, o, 2.2); rt.wait(1.2).then(() => unshot(rt)); }
}
TRIP_HOOKS.checkin.push(async (rt, info) => {
    if (!C.live() || !rt || rt.disposed) return;
    const d = rt.data.pcase;
    if (!d || !d.drop) return;
    await drop(rt, d, d.drop, info.sp, info);
});

// ── Terminal 4½ ──
function terminal(rt) {
    const d = attach(rt), I = ISLAND, J = CASE.jfk;
    d.drop = bagDrop(rt, d.own, { x: I.x + J.dx, z: I.z + J.dz, len: J.len });
    rt.cols.push({ id: "pcaseDrop", x0: I.x + J.dx - 0.45, x1: I.x + J.dx + 0.45, z0: I.z + J.dz - 0.4 - J.len - 0.5, z1: I.z + J.dz + 0.4, on: true });
    if (S.where === "hand") { d.mode = "follow"; beside(d); }
    // (deported: it came on a later plane — TKA kept it at the counter's end)
    const L0 = { x: I.x + J.lost.x, z: I.z + J.lost.z };
    if (S.where === "lost") { d.mode = "static"; d.model.obj.position.set(L0.x, 0, L0.z); d.model.obj.rotation.y = 0.3; d.model.setHandle(0); d.model.obj.visible = true; }
    rt.hot({ id: "pcaseLost", x: L0.x, z: L0.z + 0.8, r: 1.0, enabled: () => S.where === "lost", label: L.caseLostLabel, action: async r => {
        if (S.where !== "lost") return;
        const sp = { emoji: "🎫", color: "#1A237E" };
        await r.say("Shira", L.caseLostSay, sp);
        if (!R.move(S, "hand")) return;
        changed("picked up at TKA");
        if (r.disposed) return;
        d.model.setHandle(1); beep(); d.mode = "follow"; d.last = null;
    } });
}

// ── Ben Gurion ──
function benGurion(rt) {
    const d = attach(rt), K = CASE.tlv;
    d.car = carousel(rt, d.own, K.car);
    const c = K.car, R0 = c.r + 0.34;
    rt.cols.push({ id: "pcaseCar", x0: c.x - c.len / 2 - R0, x1: c.x + c.len / 2 + R0, z0: c.z - R0, z1: c.z + R0, on: true });
    d.drop = bagDrop(rt, d.own, K.drop);
    rt.cols.push({ id: "pcaseDrop", x0: K.drop.x - 0.45, x1: K.drop.x + 0.45, z0: K.drop.z - 0.4 - K.drop.len - 0.5, z1: K.drop.z + 0.4, on: true });
    const arriving = rt.data.stamped === false;
    if (S.where === "carousel") { d.mode = "carousel"; d.model.setHandle(0); d.model.setLie(1); d.model.obj.visible = true; }
    else if (S.where === "room" && !arriving) { R.move(S, "hand"); changed("to the airport"); }
    if (S.where === "hand") { d.mode = "follow"; beside(d); }
    rt.hot({ id: "pcaseGrab", x: c.x + K.grab.x, z: c.z + K.grab.z, r: 1.25, enabled: () => S.where === "carousel" && d.mode === "carousel" && rt.data.stamped !== false, label: L.caseGrabLabel, action: r => grab(r, d) });
}
async function grab(rt, d) {
    if (S.where !== "carousel" || d.mode !== "carousel") return;
    const o = rt.lulu.obj, c = CASE.tlv.car;
    // (wait for it to come round to her side of the belt)
    let said = false;
    for (let i = 0; i < 90 && !rt.disposed; i++) {
        const p = d.riding;
        if (p && p.x < c.x - c.len / 2 - c.r * 0.55) break;
        if (!said && i > 4) { said = true; rt.bubble(L.caseWait, o, 2.2); }
        await rt.wait(0.1);
    }
    if (rt.disposed || !R.move(S, "hand")) return;
    changed("off the carousel");
    d.mode = "anim";
    const m = d.model, p0 = m.obj.position.clone(), y0 = m.obj.rotation.y, a = o.rotation.y, f = fwd(a), F = CASE.follow;
    const tx = o.position.x + f.z * F.side - f.x * F.rest, tz = o.position.z - f.x * F.side - f.z * F.rest, yTo = a + Math.PI;
    shot(rt, { x: c.x - c.len / 2, y: 0.5, z: c.z }, 4);
    rt.wait(3).then(() => { if (!rt.disposed) unshot(rt); });
    beep(990, 0.08);
    await tw(d, 0.65, k => {
        m.obj.position.set(p0.x + (tx - p0.x) * k, p0.y * (1 - k) + Math.sin(k * Math.PI) * 0.3, p0.z + (tz - p0.z) * k);
        m.obj.rotation.y = y0 + Math.atan2(Math.sin(yTo - y0), Math.cos(yTo - y0)) * k; m.setLie(1 - k); d.lift = Math.sin(k * Math.PI);
    });
    d.lift = 0;
    await tw(d, 0.25, k => m.setHandle(k));
    d.mode = "follow"; d.last = null;
    if (!rt.disposed) rt.bubble(L.caseGrab, o, 2.6);
}

// ── by her bed abroad: open, with what she bought in it ──
/** A free bit of floor near (x, z): clear of furniture, of other ✋ and of the people who live there. */
function floorNear(rt, x, z, offs) {
    const p = { x: 0, z: 0 };
    for (const [dx, dz] of offs) {
        p.x = x + dx; p.z = z + dz;
        const x0 = p.x, z0 = p.z;
        rt.collide(p, 0.42);
        if (Math.hypot(p.x - x0, p.z - z0) > 0.05) continue;
        if (rt.hots.some(h => Math.hypot(h.x - x0, h.z - z0) < 0.8)) continue;
        if ((rt.people || []).some(q => q.p && q.p.obj && Math.hypot(q.p.obj.position.x - x0, q.p.obj.position.z - z0) < 1.0)) continue;
        return { x: x0, z: z0 };
    }
    return null;
}
function bedRoom(rt) {
    if (S.where !== "room" || !abroad()) return;
    const bed = rt.hots.find(h => CASE.beds.includes(h.id));
    if (!bed) return;
    const d = attach(rt);
    const at = floorNear(rt, bed.x, bed.z, [[0, 1.5], [0.6, 1.5], [-0.6, 1.5], [0.9, 1.0], [-0.9, 1.0], [0, 2.0], [1.5, 1.2], [-1.5, 1.2], [1.6, 0.5], [-1.6, 0.5]]) || { x: bed.x + 0.9, z: bed.z + 0.9 };
    layOpen(d, at.x, at.z, -Math.PI / 2);          // (the lid stands at the back: the tray opens toward the room)
    rt.cols.push({ id: "pcase", x0: at.x - 0.3, x1: at.x + 0.3, z0: at.z - 0.36, z1: at.z + 0.36, on: true });
    // (where she stands to look in: beside it, on the side with floor and nobody in the way)
    const sg = at.x < (rt.bounds.x0 + rt.bounds.x1) / 2 ? 1 : -1, B = rt.bounds;
    const hp = [[0.85 * sg, 0.1], [-0.85 * sg, 0.1], [0.6 * sg, 0.75], [-0.6 * sg, 0.75], [0, 0.95]].map(([dx, dz]) => ({ x: at.x + dx, z: at.z + dz }))
        .find(p => p.x > B.x0 + 0.5 && p.x < B.x1 - 0.5 && p.z < B.z1 - 0.3 && !(rt.people || []).some(q => q.p && q.p.obj && Math.hypot(q.p.obj.position.x - p.x, q.p.obj.position.z - p.z) < 1.05)) || { x: at.x, z: at.z + 0.95 };
    rt.hot({ id: "pcase", x: hp.x, z: hp.z, r: 1.0, label: () => L.caseLabel(S.items.length, S.cap), action: r => look(r, d, at) });
}
function layOpen(d, x, z, ry) {
    d.mode = "static";
    d.model.obj.position.set(x, 0, z); d.model.obj.rotation.y = ry;
    d.model.setTilt(0); d.model.setHandle(0); d.model.setLie(1); d.model.setOpen(1);
    d.model.obj.visible = true;
}
async function look(rt, d, at) {
    const o = rt.lulu.obj;
    d.face = Math.atan2(at.x - o.position.x, at.z - o.position.z);
    stageShot(rt, at, { x: o.position.x, z: o.position.z }, { secs: 5, dist: 2.25, height: 1.5, lookY: 0.7, lean: 0.42, from: 0, land: 1.3, avoid: [{ x: o.position.x, z: o.position.z }] });
    rt.wait(5).then(() => { if (!d.gone) d.face = null; });
    rt.bubble(S.items.length ? (S.items.length >= S.cap ? L.caseFullLook : L.caseSome(S.cap - S.items.length)) : L.caseEmpty, o, 2.8);
}

// ── home: unpack onto her shelf ──
function homeRoom(rt, id) {
    if (id === "realestateHouse" && RE_CUR.mode !== "owner") return;
    if (S.where !== "unpack" && !R.homeCount(S)) return;
    const d = attach(rt), o = rt.lulu.obj, V = rt.data.V, fix = CASE[id];
    let sh, at, hot;
    if (fix) { sh = fix.shelf; at = fix.at; hot = fix.hot; d.stand = fix.stand; d.back = fix.hot; }
    else {
        // (a home she owns: against the back wall, the first free stretch beside her bed)
        const bed = rt.hots.find(h => h.id === "perks:bed") || { x: o.position.x, z: o.position.z }, bz = V && V.bz != null ? V.bz : rt.bounds.z0;
        sh = floorNear(rt, bed.x, bz + 0.22, [[1.3, 0], [-1.3, 0], [2.2, 0], [-2.2, 0], [3.1, 0], [-3.1, 0], [0.4, 0], [4, 0], [-4, 0]]) || { x: bed.x + 1.3, z: bz + 0.22 };
        at = { x: sh.x, z: sh.z + 1.05 }; hot = { x: sh.x - 0.95, z: sh.z + 1.4 };
    }
    d.shelf = shelf(rt, d, sh.x, sh.z);
    d.at = at;          // (where the open suitcase stood: imported.js stands her shop tote there — the same framed corner)
    rt.cols.push({ id: "pshelf", x0: sh.x - 0.44, x1: sh.x + 0.44, z0: sh.z - 0.2, z1: sh.z + 0.2, on: true });
    rt.hot({ id: "pshelf", x: sh.x, z: sh.z + 0.75, r: 0.85, enabled: () => S.where !== "unpack" && R.homeCount(S) > 0, label: () => L.shelfLabel(R.homeCount(S)), action: r => { for (const h of SHELF_HOOKS) { try { if (h(r, d) === true) return; } catch (e) { console.error("[purpose] shelf", e); } } r.bubble(L.shelfLook, r.lulu.obj, 2.8); } });
    if (S.where !== "unpack") return;
    d.mode = "static"; d.model.obj.position.set(at.x, 0, at.z); d.model.obj.rotation.y = -0.4; d.model.setHandle(0); d.model.obj.visible = true;
    rt.cols.push({ id: "pcaseHome", x0: at.x - 0.28, x1: at.x + 0.28, z0: at.z - 0.2, z1: at.z + 0.2, on: true });
    rt.hot({ id: "pcaseUnpack", x: hot.x, z: hot.z, r: 1.1, enabled: () => S.where === "unpack", label: () => L.unpackLabel(S.items.length), action: r => unpackScene(r, d, at) });
}
/** Other files add what the shelf's ✋ does (stage 3c: give, cook, stock her shop): fn(rt, d) → true when it handled it. */
export const SHELF_HOOKS = [];
/** A little white shelf unit, two boards, a painted plate — and what's on it. */
function shelf(rt, d, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.name = "IsraelShelf";
    const wood = d.own(new THREE.MeshStandardMaterial({ color: "#F4EFE6", roughness: 0.7 })), side = d.own(new THREE.MeshStandardMaterial({ color: "#D9CBB5", roughness: 0.7 }));
    const b = (w, h, dp, m, px, py, pz) => { const o = new THREE.Mesh(d.own(new THREE.BoxGeometry(w, h, dp)), m); o.position.set(px, py, pz); o.castShadow = true; g.add(o); return o; };
    b(0.84, 0.04, 0.3, wood, 0, 0.42, 0); b(0.84, 0.04, 0.3, wood, 0, 0.84, 0); b(0.84, 0.04, 0.3, wood, 0, 0.04, 0);
    b(0.04, 1.22, 0.3, side, -0.42, 0.61, 0); b(0.04, 1.22, 0.3, side, 0.42, 0.61, 0); b(0.84, 1.22, 0.02, side, 0, 0.61, -0.15);
    const items = new THREE.Group(); g.add(items);
    rt.add(g);
    const S2 = { obj: g, items, slots: [] };
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) S2.slots.push({ x: -0.3 + c * 0.2, y: 0.86 - r * 0.42, z: -0.02 });
    S2.fill = () => {
        while (items.children.length) items.remove(items.children[0]);
        const ids = []; for (const [id, n] of Object.entries(S.home)) for (let i = 0; i < n; i++) ids.push(id);
        ids.slice(0, 8).forEach((id, i) => { const s = S2.slots[i], w = new THREE.Group(); w.position.set(s.x, s.y + 0.11, s.z); w.scale.setScalar(0.2); w.rotation.y = (i % 2 ? -1 : 1) * 0.12; w.add(itemMesh(id, d.own)); items.add(w); });
    };
    S2.fill();
    return S2;
}
async function unpackScene(rt, d, at) {
    if (S.where !== "unpack" || d.busy) return;
    d.busy = true;
    const m = d.model, o = rt.lulu.obj;
    // (she steps to its open side, in profile; the lens stands in front: the tray, the hops and the shelf in one picture)
    const st = d.stand || { x: at.x + 0.9, z: at.z - 0.15 };
    await rt.walkTo(st.x, st.z, 3);
    if (rt.disposed || d.gone) { d.busy = false; return; }
    const shp = d.shelf.obj.position;
    stageShot(rt, at, { x: shp.x, z: shp.z }, { secs: 30, dist: 2.3, height: 1.55, lookY: 0.65, lean: 0.55, from: 0, land: 0.64, avoid: [{ x: o.position.x, z: o.position.z }] });
    beep(660, 0.08);
    const y0 = m.obj.rotation.y;
    d.face = Math.atan2(at.x - o.position.x, at.z - 0.5 - o.position.z);
    await tw(d, 0.55, k => { m.obj.rotation.y = y0 * (1 - k); m.setLie(k); d.lift = Math.sin(k * Math.PI) * 0.5; });
    await tw(d, 0.5, k => m.setOpen(k));
    // each thing hops out of the tray onto the shelf (the record moves at the END, all at once: a reload mid-scene = still packed)
    const have = R.homeCount(S), W = new THREE.Vector3();
    const kids = m.inside.children.slice();
    for (let i = 0; i < kids.length && !rt.disposed && !d.gone; i++) {
        const k0 = kids[i], slot = d.shelf.slots[Math.min(7, have + i)];
        k0.getWorldPosition(W);
        const from = W.clone(), to = d.shelf.obj.localToWorld(new THREE.Vector3(slot.x, slot.y + 0.11, slot.z));
        const fl = new THREE.Group(); fl.scale.setScalar(k0.scale.x * m.sc); fl.add(k0.children[0]); rt.add(fl); m.inside.remove(k0);
        beep(880 + i * 60, 0.06);
        await tw(d, 0.38, k => { fl.position.set(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * 0.45, from.z + (to.z - from.z) * k); fl.rotation.y = k * Math.PI * 2; fl.scale.setScalar(k0.scale.x * m.sc + (0.2 - k0.scale.x * m.sc) * k); d.lift = 0.5 * Math.sin(k * Math.PI); });
        fl.removeFromParent();
        d.lift = 0;
    }
    const out = R.unpack(S);
    changed("unpacked");
    emit("purpose:unpacked", { ids: out });
    if (d.gone || rt.disposed) return;
    d.shelf.fill();
    await tw(d, 0.4, k => m.setOpen(1 - k));
    await tw(d, 0.4, k => m.setLie(1 - k));
    // (…and back into the closet: it's gone from the room)
    await rt.wait(ctx.TEST && !C.slow ? 0.1 : 0.5);
    await tw(d, 0.35, k => { m.obj.scale.setScalar(Math.max(0.001, m.sc * (1 - k))); m.obj.position.y = Math.sin(k * Math.PI) * 0.25; });
    m.obj.visible = false; d.mode = "hidden"; d.face = null;
    const hc = rt.cols.find(c => c.id === "pcaseHome"); if (hc) hc.on = false;
    // (a beat on the full shelf, then the picture goes back to the play camera and she steps out of the corner — her line
    //  is said there, at the bubble's normal size)
    await rt.wait(ctx.TEST && !C.slow ? 0.2 : 1.8);
    unstage(); d.face = null;
    if (!rt.disposed && !d.gone && d.back) await rt.walkTo(d.back.x, d.back.z, 3);
    if (!rt.disposed) rt.bubble(out.length ? L.unpacked : L.unpackedEmpty, o, 3.2);
    d.busy = false;
}

on("interior:enter", e => {
    if (!e) return;
    try {
        settle();
        if (!C.live()) return;
        const rt = current();
        if (!rt || rt.data.pcase) return;
        if (e.id === "terminal") { if (ctx.abroad && ctx.abroad.on) terminal(rt); }
        else if (e.id === "benGurion") benGurion(rt);
        else if (CASE.homes.includes(e.id)) homeRoom(rt, e.id);
        else bedRoom(rt);
    } catch (err) { console.error("[purpose] suitcase", err); }
});
on("region", () => { try { settle(); } catch (e) { /* */ } });

// ── 📱 › 💬 a pinned row: what's in it, drawn ──
css("purposeCase", `
.lp-card.pc-card { display: block; text-align: center; }
.pc-card h4 { margin: 0 0 4px; }
.pc-case { position: relative; display: inline-grid; gap: 8px; padding: 12px; margin: 26px auto 16px; background: #F2679A; border: 4px solid #2b1b2e; border-radius: 22px; box-shadow: inset 0 0 0 6px #FBD3E2; }
.pc-case::before { content: ""; position: absolute; left: 50%; top: -24px; width: 64px; height: 22px; margin-left: -36px; border: 7px solid #39424A; border-bottom: 0; border-radius: 14px 14px 0 0; }
.pc-case::after { content: ""; position: absolute; left: 18px; right: 18px; bottom: -13px; height: 9px; background: radial-gradient(circle at 8px 4px, #23282D 7px, transparent 8px), radial-gradient(circle at calc(100% - 8px) 4px, #23282D 7px, transparent 8px); }
.pc-slot { width: 46px; height: 46px; border-radius: 10px; border: 3px dashed #D98BAA; display: flex; align-items: center; justify-content: center; background: #FBD3E2; }
.pc-slot.on { border: 3px solid #2b1b2e; background: #fff; animation: pcPop .35s ease-out both; }
@keyframes pcPop { from { transform: scale(.6); opacity: 0; } to { transform: none; opacity: 1; } }
`);
const CASE_HTML = (n, cap, icons) => {
    const c = cap || 4, cols = c > 4 ? 4 : 2;
    let h = `<div class="pc-case" style="grid-template-columns: repeat(${cols}, 46px)" role="img" aria-label="${n} of ${c} in the suitcase">`;
    for (let i = 0; i < c; i++) h += `<div class="pc-slot${i < n ? " on" : ""}" style="animation-delay:${i * 40}ms">${i < n ? icons[i] || "" : ""}</div>`;
    return h + "</div>";
};
/** id → a drawn icon (an SVG string) for the phone row (3b fills it). */
export const ICON2D = {};
const whereLine = () => L.caseWhere[S.where] || "";
export function initCase(live) {
    C.live = live;
    on("boot", () => {
        try {
            settle();
            if (!ctx.phone || !ctx.phone.addPin) return;
            ctx.phone.addPin({ id: "purposeCase", order: 57, visible: () => C.live() && S.where !== "home",
                row: () => ({ icon: "🧳", color: "#D94E84", title: L.caseRow, sub: `${S.items.length} of ${S.cap} · ${whereLine()}` }),
                render(el) {
                    el.innerHTML = `<div class="lp-card pc-card"><h4>${L.caseRow}</h4>${CASE_HTML(S.items.length, S.cap, S.items.map(id => ICON2D[id] || ""))}<p class="lp-fine">${whereLine()}</p>${R.homeCount(S) ? `<p class="lp-fine">${L.shelfLabel(R.homeCount(S))}</p>` : ""}</div>`;
                } });
        } catch (e) { console.warn("[purpose] case pin", e); }
    });
}
/** The suitcase, for the rest of the game (ctx.purpose.suitcase). */
export const suitcase = {
    get where() { return S.where; }, get cap() { return S.cap; }, get count() { return S.items.length; }, get left() { return Math.max(0, S.cap - S.items.length); },
    items: () => S.items.slice(), home: () => Object.assign({}, S.home), homeCount: () => R.homeCount(S), total: id => R.total(S, id),
    /** Can a thing go in now? → "" | "off" | "away" | "full" */
    cant: () => (!C.live() || !abroad() ? "off" : R.cant(S)),
    /** Put a thing she just got in Israel in it → { ok, why, left } (the caller says the "full" line in its seller's voice). */
    add(id) {
        if (!C.live() || !abroad()) return { ok: false, why: "off" };
        settle();
        const r = R.add(S, id);
        if (r.ok) { changed("in: " + id); const rt = current(), d = rt && rt.data.pcase; if (d && !d.gone) fill(d); }
        return r;
    },
    /** One thing off her shelf at home → true (3c: given / cooked / stocked). */
    take(id) { const ok = R.take(S, id); if (ok) { changed("off the shelf: " + id); const rt = current(), d = rt && rt.data.pcase; if (d && d.shelf && !d.gone) d.shelf.fill(); } return ok; },
    /** Something that travels OUT with her (stage 3c: a package for someone there): in it, a slot, wherever she is. */
    stow(id) { if (!C.live()) return { ok: false, why: "off" }; const r = R.add(S, id); if (r.ok) { changed("stowed: " + id); const rt = current(), d = rt && rt.data.pcase; if (d && !d.gone) fill(d); } return r; },
    /** …and out of it again (handed over / gone back) → true if it was there. */
    unstow(id) { const ok = R.remove(S, id); if (ok) { changed("out: " + id); const rt = current(), d = rt && rt.data.pcase; if (d && !d.gone) fill(d); } return ok; },
    fullLine: () => L.caseFull(S.cap),
};
export const CASE_DBG = { S, C, R, ROOMS, CAM, ITEM3D, ICON2D, settle, LOOK, html: () => CASE_HTML(S.items.length, S.cap, S.items.map(id => ICON2D[id] || "")), set(where, cap, items) { S.where = where; if (cap != null) S.cap = cap; if (items) S.items = items.slice(); saveSoon(); return true; }, reset() { Object.assign(S, R.fresh()); saveSoon(); return true; } };
