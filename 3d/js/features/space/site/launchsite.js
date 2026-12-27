// features/space/site/launchsite.js: 🏗️ the place, its people and the launch as everybody on the ground sees it: when it stands, what t is, who hears what. Comes late (index.js › load), with everything it imports.
//   site-data.js numbers and words · parts.js mat.js art.js build.js the place · rocket.js the ship · fx.js light.js show.js what it does in the air and to the field · folk.js its people · rooms.js inside · watch.js her eyes · after/sound.js what it sounds like.
//   Stands from ~700 m (made in steps, one a frame), put away at 950. The light and the trail are seen for miles, and from the towns, without any of the place.
import * as THREE from "three";
import { ctx, emit, pick } from "../../../core/ctx.js";
import { choose } from "../../../core/dialog.js";
import { save3d, saveSoon } from "../../../core/save.js";
import { rumble } from "../../../input.js";
import { sayAt } from "../../world/places.js";
import { ZEV } from "../../dealers/data.js";
import * as clock from "../clock.js";
import { SITE, WHO } from "../data.js";
import { along, frame } from "../place.js";
import { toWorld } from "../../town/plan.js";
import { T, booster, up } from "../path.js";
import { shipSteps } from "./rocket.js";
import * as Livery from "./livery.js";
import { RD } from "../orbit/ride.js";
import { steps } from "./build.js";
import { LIGHT } from "./mat.js";
import { sparks } from "./fx.js";
import { FIREW } from "./light.js";
import { canvas, clockFace } from "./art.js";
import { Pad, Sky, clamp, ease, landing } from "./show.js";
import { Folk } from "./folk.js";
import { CAST, IMA, LIFT, LULU, UI } from "./folk-data.js";
import { watch, watchDebug } from "./watch.js";
import { getzel, slow, townLooks } from "./neighbors.js";
import { DOORS, buy, enterRoom, wireRooms } from "./rooms.js";
import * as Snd from "../after/sound.js";
import { R, api } from "./index.js";
import { BOARD, CLOCK, COUNT, CROSS, GATE, HANGAR, LAMPS, LANDED, PAD, SCRUBS, TIPPED, TOWER } from "./site-data.js";

export { DOORS, buy, enterRoom, watchDebug };

let S = null; const NEAR = 700, DROP = 950, FAR = 9000;
const o1 = {}, o2 = {}, o3 = {}, V = new THREE.Vector3(), EYE = new THREE.Vector3(), DOOR = new THREE.Box3(new THREE.Vector3(HANGAR.x - HANGAR.r, 0, HANGAR.z1 - 1), new THREE.Vector3(HANGAR.x + HANGAR.r, HANGAR.wall + HANGAR.rise, HANGAR.z1 + 1)), W = new THREE.Vector3(), tier = () => (ctx.gfx && ctx.gfx.tier) || "medium", live = () => !!(ctx.space && ctx.space.live()), night = () => (ctx.atmos && ctx.atmos.night) || 0, calm = () => !!(save3d.settings && save3d.settings.calm);
const roadMode = () => ["cruise", "party"].includes((ctx.G && ctx.G.mode) || ""), inTown = () => !!(ctx.world && ctx.world.district) || !!(ctx.town && ctx.town.active);


// ── making it, a step a frame ──
function begin() { drop(); R.log = []; R.f = frame(R.at); R.base = R.f.s; R.it = make(tier()); }
/** The place, the ship, the clock, piece by piece → { S, ship, board }. Stopped halfway, it takes away what there was of it. */
function* make(q) {
    const keep = {}; let S = null, ship = null, board = null, whole = false; try {
        S = yield* steps(q, ctx.scene, keep); yield; ship = yield* hers(q); yield; const low = q === "low";
        board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshBasicMaterial({ map: canvas(low ? 384 : 640, low ? 167 : 278, (g, w, h) => clockFace(g, w, h, { head: "SCHLEP-X", time: "--:--", sub: "" })), toneMapped: false, color: "#EDEDED" })); board.position.set(BOARD.x, BOARD.y + BOARD.h / 2, BOARD.z + 0.45); board.name = "Space_clock"; yield;
        whole = true; return { S, ship, board };
    } finally { if (!whole) { if (ship) ship.dispose(); if (S) S.dispose(); else if (keep.group) keep.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); } }
}
/** The ship as it is now: SCHLEP-X's, or in her own paint. */
function* hers(q) { const h = Livery.whose(clock.at().flight); for (let i = 0; i < 300 && !Livery.ready(h); i++) yield; const s = yield* shipSteps(Object.assign({ tier: q }, Livery.look(h))); s.key = Livery.key(h); return s; }
/** Painted again (or taken back): a new one is made meanwhile, a piece a frame; it's put there while nobody looks that way, or from far off, or as she gets into it. Never in the middle of a flight. */
export function repaint(now = false) {
    if (!R.S || !R.ship || R.it || R.show || (now ? (RD.on && RD.on.way === "friend") || Livery.visitor() : R.holds.size)) return; if (!R.fresh && !R.re && (now || performance.now() > (R.lookT || 0))) { R.lookT = performance.now() + 700; if (Livery.key(Livery.whose(R.A && R.A.flight)) !== R.ship.key) R.re = hers(tier()); }
    if (R.re) { let q = R.re.next(); for (let i = 0; now && i < 60 && !q.done; i++) q = R.re.next(); if (q.done) { R.re = null; R.fresh = q.value; if (ctx.renderer) R.fresh.obj.traverse(m => { if (m.material && m.material.map) ctx.renderer.initTexture(m.material.map); }); } if (!now) return; } if (!R.fresh) return;
    if (Livery.key(Livery.whose(R.A && R.A.flight)) !== R.fresh.key) { R.fresh.dispose(); R.fresh = null; return; }
    if (!now) { const t = R.A ? R.A.t : -999; if (R.holds.size || (R.A && R.A.phase !== "idle" && R.A.phase !== "scrubbed" && t > -40 && t < 240)) return; const c = ctx.camera, p = V.setFromMatrixPosition(R.ship.obj.matrixWorld), d = c.position.distanceTo(p); p.y += 18; c.getWorldDirection(W); if (R.ship.obj.visible && d < 420 && p.sub(c.position).normalize().dot(W) > 0.35) return; }
    const a = R.ship, b = R.fresh; R.fresh = null; b.heatY(PAD.y); b.obj.position.copy(a.obj.position); b.obj.rotation.copy(a.obj.rotation); b.obj.visible = a.obj.visible; if (a.isFar) b.far(true); R.S.group.add(b.obj); R.ship = b; a.dispose(); R.painted = (R.painted || 0) + 1;
}
function step() {
    const a = performance.now(), q = R.it.next(); if (q.done) up2(q.value); R.ms = performance.now() - a; R.stepped = (R.stepped || 0) + 1; R.longest = Math.max(R.longest, R.ms); (R.log = R.log || []).push(+R.ms.toFixed(1));
}
/** All of it is there: up it goes. Its shapes go to the graphics card two a frame, not all in one; what is hard about it a frame later (show). */
function up2({ S, ship, board }) {
    R.it = null; const f = R.f; R.S = S; S.group.position.set(f.o.x, 0, f.o.z); S.group.rotation.y = f.h; R.ship = ship; ship.heatY(PAD.y); ship.obj.position.set(PAD.x, PAD.y, PAD.z); R.sparks = sparks([HANGAR.x + 11, 1.38, -3.5]); R.board = board; R.boardS = ""; S.group.add(ship.obj, R.sparks.mesh, board);
    R.lamps = LAMPS.map(([x, y, z, r, k]) => { const p = f.w(x, y, z); return { x: p.x, y: p.y, z: p.z, px: p.x, pz: p.z, r, k }; }); S.group.updateMatrixWorld(true); R.show = [ship.obj, ...S.group.children.filter(o => o !== ship.obj && o !== S.ground)]; for (const o of R.show) o.removeFromParent(); R.hard = false; ctx.scene.add(S.group); emit("space:site", { on: true });
}
function show() { if (!R.hard) { R.hard = true; solids(); return; } for (const o of R.show.splice(0, 2)) R.S.group.add(o); if (!R.show.length) R.show = null; }
function drop(why = "") {
    if (why && R.S) (R.drops = (R.drops || []).slice(-19)).push([why, Math.round(Math.min(R.D, 99999)), R.S.tier]);
    if (R.it) R.it.return(); R.it = R.show = null; R.re = null; if (R.fresh) R.fresh.dispose(); R.fresh = null; if (R.folk) R.folk.dispose(); R.folk = null; if (R.pad) R.pad.dispose(); R.pad = null; if (R.ship) R.ship.dispose(); R.ship = null; if (R.sparks) R.sparks.dispose(); R.sparks = null; if (R.board) { R.board.geometry.dispose(); R.board.material.map.dispose(); R.board.material.dispose(); } R.board = null; R.lamps = null;
    if (R.S) { R.S.dispose(); R.S = null; for (const c of R.cols || []) c.off = true; R.cols = null; if (R.colsIn) for (const ch of R.colsIn) ch.colliders = ch.colliders.filter(c => !c.space); R.colsIn = null; emit("space:site", { on: false }); }
}
/** Everything hard, put into the stretch of road the site's middle belongs to. */
export function solids() {
    if (!R.S || !ctx.world || ctx.world.district) return; for (const ch of ctx.world.activeChunks()) { if (R.base < ch.s0 || R.base >= ch.s1 || ch.space === R.S) continue; ch.space = R.S; ch.colliders = ch.colliders.filter(c => !c.space); R.cols = R.cols && R.colsIn && R.colsIn.includes(ch) ? R.cols : []; (R.colsIn = R.colsIn || []).push(ch); for (const [x, z, r, kind, top] of R.S.solid) { const p = R.f.w(x, 0, z), c = { x: p.x, z: p.z, r, kind, space: true }; if (top) c.top = top; R.cols.push(ch.addCollider(c)); } R.gate = []; for (let i = 0; i < 6; i++) { const p = R.f.w(GATE.x - 5.4 + i * 2.1, 0, 126.4); R.gate.push(ch.addCollider({ x: p.x, z: p.z, r: 0.5, kind: "rail", space: true, off: true })); } }
}

// ── what the second says ──
const mm = s => { s = Math.max(0, Math.ceil(s)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
function face(A) {
    const t = A.t, f = A.flight; if (A.rest) return { head: CLOCK.shut[0], time: "--:--", sub: CLOCK.shut[1] }; if (A.phase === "scrubbed") return { head: "NOT TODAY", time: "00:" + String(f.at).padStart(2, "0"), sub: SCRUBS[Math.floor(f.why * SCRUBS.length)][1].split(/[.!?]/)[0].slice(0, 44).toLowerCase() };
    if (A.phase === "wake" || A.phase === "count") return { head: f.crewed ? "LIFTOFF · CREW ABOARD" : "LIFTOFF IN", time: mm(-t), sub: f.crewed ? CLOCK.going : A.phase === "wake" ? CLOCK.wake : CLOCK.count, hot: t > -60 }; if (A.phase === "fly") return { head: t < T.seen ? "IT'S UP" : "COMING BACK", time: "+" + mm(t).slice(1), sub: t < T.seen ? CLOCK.fly : CLOCK.back, hot: true };
    if (A.phase === "after") return { head: f.end === "tip" ? "IT'S DOWN" : "HOME", time: mm(clock.next().t0 - clock.now()), sub: f.end === "tip" ? CLOCK.tipped : CLOCK.landed }; const w = clock.next().t0 - clock.now(); return { head: "NEXT LAUNCH", time: mm(w), sub: CLOCK.idle[Math.floor(clock.now() / 12) % CLOCK.idle.length] };
}
function board(A) { const s = face(A), k = s.head + s.time + s.sub; if (k === R.boardS) return; R.boardS = k; const m = R.board.material.map, c = m.image, g = c.getContext("2d"); clockFace(g, c.width, c.height, s); m.needsUpdate = true; }
/** Over the loudspeaker: from the clock by the stand, or by the tower from one on the tower (the clock is behind her there); near enough to read lips it's Mrs. Tzenner herself (folk.js). */
const mouth = new THREE.Object3D(); const loud = (text, who = "tzenner", dur = 3, her = false) => { if (R.room) { const p = !R.room.disposed && R.room.byId[who]; if (p) R.room.bubble(text, p.p.obj, dur); return; } if (api.hush || R.D > 210 || ctx.state === "title") return; const w = who === "zev" ? ZEV : WHO[who], p = R.folk && R.folk.p[who]; if (p && p.obj && p.obj.visible && Math.hypot(p.obj.position.x - R.me.x, p.obj.position.z - R.me.z) < 40) return R.folk.say(who, text, dur); if (!R.S) return; if (off(TOWER) < 34) R.f.w(TOWER.x - 2.6, TOWER.foot + 3.1, TOWER.z + 2.6, mouth.position); else R.f.w(BOARD.x, BOARD.y + BOARD.h + 0.6, BOARD.z + 0.6, mouth.position);      if (!mouth.parent) ctx.scene.add(mouth); mouth.updateMatrixWorld(); if (her && ctx.foot && ctx.foot.active && ctx.foot.person && ctx.foot.say) { V.copy(mouth.position).project(ctx.camera); const on = V.z < 1 && Math.abs(V.x) < 0.7 && Math.abs(V.y) < 0.75, a = on ? mouth.position.clone() : ctx.foot.person.obj; ctx.foot.say(a, "📢 " + text, dur, { own: true, y: on ? 0.4 : 1.9, edge: true }); return; }      // (said to her: always shown, a phone too, and by her where no loudspeaker is in her picture)
    sayAt(text, mouth, { who: "📢 " + w.name, dur, y: 0.4 }); };
/** How far she is from a place of ours (metres). */
const off = p => { if (!R.S) return R.D; const q = R.f.to(R.me.x, R.me.z, o2.off || (o2.off = {})); return Math.hypot(q.x - p.x, q.z - p.z); };
/** Things that happen at a second: only for who was there when it came by. */
function moments(A, was) {
    const t = A.t, f = A.flight, hit = s => was < s && t >= s && t - was < 2.5, say = R.D < 230;
    if (A.phase !== R.phase || f.n !== R.n || (f.id || null) !== R.id) { if (A.phase === "scrubbed" && R.phase !== "scrubbed" && t - was < 5 && t >= was && say) { const w = SCRUBS[Math.floor(f.why * SCRUBS.length)]; Snd.padBell(0.12, off(PAD)); Snd.sigh(off(PAD)); loud(w[1], w[0], 5.5); } R.phase = A.phase; R.n = f.n; R.id = f.id || null; }
    if (A.phase === "idle" || A.phase === "scrubbed") return; if (say) { for (const [s, x] of COUNT) if (hit(s)) { loud(x, "tzenner", s > -11 && s < 0 ? 1 : 3.4); if (s >= -10 && s < -2) tick(s); } if (hit(-60) || hit(-290) || hit(-12)) Snd.padBell(clamp(0.24 * (1 - R.D / 260), 0.03, 0.24)); }
    if (R.D < 900 && !inTown()) { if (hit(3)) getzel("up", f.why); if (hit(T.down + 3)) getzel("down", f.why); }
    if (hit(0) && (R.D < 1200 || inTown())) told(f, inTown());
    if (R.S && R.D < 600 && !inTown()) { if (hit(-46) && f.end !== "scrub" && !R.holds.size) Snd.arm(off(PAD)); if (hit(T.down)) Snd.legs(off(CROSS)); if (f.end === "tip" && hit(T.down + 1.27)) Snd.over(off(CROSS)); }      // (its creak begins as the thing begins to lean, its thump is the grass)
    if (hit(T.down)) { if (say) R.late.push([T.down + (f.end === "tip" ? 6.4 : 2.4), () => loud((f.end === "tip" ? TIPPED : LANDED)[Math.floor(f.why * 2.99)], "zev", 5)]); }
    R.late = R.late.filter(([s, fn]) => { if (t < s) return t > s - 60; fn(); return false; });
}
/** Ima saw it too (once a flight she was near enough to see, at most one an hour), and Lulu has a word for it. */
function told(f, town) {
    if (!S || f.crewed) return; const now = clock.now(); if (R.D < 260 && !R.quiet() && ctx.banter && ctx.banter.say) R.late.push([5, () => { try { ctx.banter.say(LULU[Math.floor(f.why * LULU.length)]); } catch (e) { /* no banter */ } }]); if (now - (S.ima || 0) < 3600 && now > (S.ima || 0)) return; if (!town && R.D > 700) return; S.ima = Math.round(now); saveSoon();
    R.late.push([24, () => { try { ctx.phone.text({ from: "IMA", emoji: "👩", msg: IMA.near[Math.floor(f.why * 1.99)], dur: 5 }); } catch (e) { /* no phone */ } }]); if (f.end === "tip" && !town) R.late.push([140, () => { try { ctx.phone.text({ from: "IMA", emoji: "👩", msg: IMA.tip, dur: 5 }); } catch (e) { /* */ } }]);
}
function tick(s) { const D = clamp(1 - R.D / 260, 0.1, 1); Snd.padBell(0.05 * D); if (!calm() && s > -4 && R.D < 130) rumble(0.05, 0.12, 60); }

/** Too near when it goes: first a word over the loudspeaker, then the wind itself walks her back to the rope. */
function rope(A, dt, foot) {
    if (!foot || !R.S || A.flight.end === "scrub" || A.rest || R.quiet() || R.holds.size || A.t < -100 || A.t > 24) return; const q = R.f.to(foot.x, foot.z, o3), x = q.x - PAD.x, z = q.z - PAD.z, d = Math.hypot(x, z); if (d > 47) return;
    if (R.told !== A.flight.n && d < 34) { R.told = A.flight.n; loud(seated() ? pick(LIFT.full) : "Lulu. Sweetheart. Behind the rope. I don't start with you there. I do, but I don't like it.", "tzenner", 4.5, true); } if (A.t < -5) return; const k = 7.5 * clamp((47 - d) / 6) * dt / (d || 1), p = R.f.w(q.x + x * k, 0, q.z + z * k, V); foot.x = p.x; foot.z = p.z;
}

// ── the picture ──
const lightHemi = new THREE.Color(1, 0.62, 0.3);
const was0 = { i: 0, out: -1, c: new THREE.Color(), g: new THREE.Color() };
function warm(k) { const L = ctx.lights; if (!L || !L.hemi) return; const h = L.hemi; if (h.intensity === was0.out) { h.intensity = was0.i; h.color.copy(was0.c); h.groundColor.copy(was0.g); } was0.out = -1; if (k < 0.003) return; was0.i = h.intensity; was0.c.copy(h.color); was0.g.copy(h.groundColor); const m = k * (0.35 + 1.5 * night()), q = clamp(m / (h.intensity + m)); h.intensity += m; h.color.lerp(lightHemi, q); h.groundColor.lerp(lightHemi, q * 0.7); was0.out = h.intensity; }      // (atmos writes both anew; when the world stands still it doesn't: then what was there is put back first)
function ship(A, dt, cam) {
    const S = R.ship, t = A.t, f = A.flight, n = night(), going = f.end !== "scrub" && A.phase !== "idle" && A.phase !== "scrubbed", held = R.holds.size > 0, g = S.obj, tipped = f.end === "tip"; let fire = 0, vis = true, cut = null, b = null; const F = R.fire; o1.y = 0;
    const back = going || (A.phase === "idle" && !A.rest && !f.crewed && f.end !== "scrub" && t > 0 && t < 240) ? t : -999;      // (after a flight the pad stands empty for a while, the booster is on its brooms: two minutes later there's a new one, and nobody saw how)
    if (back < T.gone) {
        up(back < -900 ? -999 : t, o1); const go = back > -900; g.position.set(PAD.x, PAD.y + (go ? o1.y : 0), PAD.z - (go ? o1.out : 0)); g.rotation.set(go ? -o1.pitch : 0, 0, go && t < 6 && t > 0 ? 0.004 * Math.sin(t * 9) * (6 - t) / 6 : 0); fire = go ? o1.flame : 0; cut = o1.y < 40 ? -(o1.y + 2.4) : null; S.legs(0); S.capsule.visible = true; const eye = Math.hypot(V.copy(cam.position).distanceTo(W.setFromMatrixPosition(g.matrixWorld))); vis = !(go && (eye > 1750 || t > 44));
        S.flame(vis ? fire : 0, clock.now() % 1000, { cut, len: 2.75 * (3 + 6.5 * fire) * (1 + 0.6 * clamp(o1.y / 500)), thin: clamp((o1.y - 500) / 2500) * 0.8, halo: clamp(o1.y / 300) * 16 });
    } else if (t >= T.seen) {
        b = booster(Math.min(t, T.down), o2); landing(t, b, tipped, o3); g.position.set(o3.x, o3.y - o3.squat, o3.z); g.rotation.set(o3.rx, 0, o3.rz); S.legs(b.legs); S.capsule.visible = false; fire = t < T.down ? b.flame * (b.y > 60 ? 0.75 : 0.55 + 0.3 * clamp(b.y / 60)) : 0; vis = t < T.down || t < 240; cut = b.y < 30 ? -(b.y + 0.9) : null; S.flame(fire, clock.now() % 1000, { cut, len: 14 + 10 * clamp(b.v / 120), halo: 2 }); o1.y = b.y;
    } else { vis = false; S.flame(0); }
    g.visible = vis; S.night(n * (A.rest ? 0.3 : 1)); S.heat(fire * (0.55 + 0.45 * n)); S.flood(n * (A.rest ? 0.12 : 0.85) * clamp(1 - o1.y / 160)); S.heatY(b ? Math.max(0, g.position.y) : PAD.y + Math.max(0, o1.y - 2)); S.fog(0.62 * clamp(1 - o1.y / 220)); const eye = Math.hypot(cam.position.x - (R.f.o.x), 0) && cam.position.distanceTo(R.f.w(g.position.x, g.position.y + 16, g.position.z, V)); const far = eye > (tier() === "low" ? 95 : tier() === "high" ? 230 : 100); const alone = !S.capsule.visible; if (S.isFar !== far || S.alone !== alone) S.far(far, alone);
    const w = A.phase === "wake" || A.phase === "count" ? ease((t + 300) / 30) * (t > -9 ? clamp((-3 - t) / 6) : 1) : A.phase === "scrubbed" ? clamp(1 - (t + f.at) / 40) : 0; S.vent(vis && eye < (tier() === "low" ? 130 : 420) ? w * 0.95 : 0, clock.now() % 1000);
    // the arm and the lift do their own work when nobody rides them
    if (!held) { const k = going && t > -46 ? 1 - ease((t + 46) / 14) : 1, away = back > -900 && t > -46 && t < 240 ? k : 1; R.arm += (away - R.arm) * Math.min(1, dt * 3); if (going && t > -60) R.lift += (0 - R.lift) * Math.min(1, dt * 0.6); }
    R.S.arm.rotation.y = (1 - ease(R.arm)) * 1.75; R.S.lift.position.y = TOWER.foot + 0.35 + R.lift * (SITE.pad.y + 29.4 - TOWER.foot - 0.35);
    // the fire's light on the ground, the walls, the trees
    F.p.set(g.position.x, Math.max(2.5, g.position.y + (o1.y > 4 ? -4 : 0)), g.position.z); F.k = vis ? fire : 0; LIGHT.uFireP.value.copy(F.p); FIREW.value.copy(F.p).applyMatrix4(R.S.group.matrixWorld); LIGHT.uFireR.value = (b ? 58 : 34) + Math.min(260, o1.y * 0.5); LIGHT.uFireK.value = F.k * (b ? 1.5 : 1) * (0.55 + 1.1 * n) * (0.93 + 0.07 * Math.sin(clock.now() * 39)) * clamp(1.15 - o1.y / 900); R.alt = o1.y; return b ? { x: g.position.x, y: g.position.y, z: g.position.z, k: fire * clamp((b.y - 40) / 200), D: eye } : null;
}
function tickSite(A, dt, cam) {
    const S = R.S, q = R.f.to(cam.position.x, cam.position.z, o2.c || (o2.c = {})), n = night(), low = tier() === "low", inY = q.x > SITE.x0 - 14 && q.x < SITE.x1 + 14 && q.z > SITE.z0 - 14 && q.z < SITE.z1 + 6, rest = !!A.rest; LIGHT.uT.value = (clock.now() % 3600); LIGHT.uNight.value = n * (rest ? 0.22 : 1); LIGHT.uWind.value = calm() ? 0.6 : 1; const hd = Math.hypot(q.x - HANGAR.x, q.z - 14); S.inside.visible = hd < (low ? 85 : 260) && (q.z > HANGAR.z1 - 3 || (Math.abs(q.x - HANGAR.x) < HANGAR.r + 1 && q.z > HANGAR.z0 - 1));      // (only through its door)
     S.globe.visible = hd < 200; S.flags.visible = q.z < 330; S.lawn.set(n, hd < 300); if (!low) S.lift.visible = S.bar.visible = S.dish.visible = hd < 190; if (low) { S.dish.visible = S.lift.visible = S.bar.visible = inY; S.globe.visible = inY; S.inside.visible = S.inside.visible && inY; }
    { const off = Math.hypot(Math.max(SITE.x0 - q.x, 0, q.x - SITE.x1), Math.max(SITE.z0 - q.z, 0, q.z - SITE.z1)); EYE.set(q.x, cam.position.y, q.z); S.land.tick(EYE, off > (low ? 55 : 130), hd); { const I = S.inside.userData; I.door = q.z > HANGAR.z1 ? DOOR : null; I.down(I.box.distanceToPoint(EYE) / I.see); } S.arm.visible = !low || hd < 200; if (R.board) R.board.visible = hd < 200; }      // (from the road, far off: only what can be seen from there: areas.js)
    R.sparks.set(S.inside.visible && hd < (low ? 40 : 90) && !rest && R.day(1), clock.now());
    const fl = n * (rest ? 0.1 : 0.85); LIGHT.uFlood.value = fl; { const lit = R.fire.k > 0.05 ? 1 : 0; R.dim = (R.dim || 0) + (lit - (R.dim || 0)) * Math.min(1, dt * (lit ? 5 : 0.25)); const b = fl * (1 - 0.92 * R.dim); S.beam.visible = !low && b > 0.06; S.beam.material.uniforms.uK.value = b; }      // (the fire outshines them)
    S.dish.rotation.y = 0.6 + 0.9 * Math.sin(clock.now() * 0.07);
    // the bar at the gate goes up for whoever comes (not when it's shut)
    { const c = ctx.car, p = c ? R.f.to(c.pos.x, c.pos.z, o3) : null, by = p && Math.abs(p.x - GATE.x) < 10 && p.z > 108 && p.z < 152 && !(ctx.foot && ctx.foot.active), open = !rest && by ? 1 : 0; R.bar += (open - R.bar) * Math.min(1, dt * 3.2); S.bar.rotation.z = -R.bar * 1.35; if (R.gate) for (const g of R.gate) g.off = R.bar > 0.55 || !rest; }
    if (R.board && (q.z > BOARD.z - 5) && hd < 260) board(A);
}
export function frameTick(dt, cam) {
    if (!cam || !ctx.world || !ctx.world.highway) return; const town = inTown(), ok = live() && roadMode() && ctx.state !== "title"; if (!ok) { if (R.S || R.it || R.sky) all(); return; }
    const foot = ctx.foot && ctx.foot.active && ctx.foot.pos, me = foot || ctx.car.pos; R.me = me; R.at = ctx.car.s; let D = 1e9; if (!town && Math.abs(along(ctx.car.s)) < 1500) { const f = R.S ? R.f : frame(ctx.car.s); if (!R.S) R.f = f; D = Math.hypot(me.x - f.o.x, me.z - f.o.z); } R.D = D;
    if (D < NEAR && !R.S && !R.it) begin(); if (R.it) step(); else if (R.show) show(); else repaint(); if (D > DROP && (R.S || R.it)) drop("far"); if (R.S) { if (R.S.group.visible !== !town) R.S.group.visible = !town; if (R.S.tier !== tier() && D > NEAR) { drop("tier"); return; } }      // (graphics stepped down or changed: what stands there stands till she's away, however slow it goes. The next one is made for the new level)
    const T0 = clock.now(), A = clock.at(T0); A.now = T0; R.A = A; const t = A.t, f = A.flight, was = R.t; R.t = t; let B = null; moments(A, was); if (R.S && !town) { tickSite(A, dt, cam); B = ship(A, dt, cam); } else R.fire.k = 0;
    const flying = f.end !== "scrub" && !A.rest && t > -4 && t < 178, soon = f.end !== "scrub" && !A.rest && t > -40 && t < 178, away = town ? 2600 : Math.min(FAR, Math.abs(along(ctx.car.s))), seen = soon && (town ? !!townSky() : away < FAR);
    if (seen && !R.sky) { R.sky = new Sky(tier()); ctx.scene.add(R.sky.g); } if (!seen && R.sky) { R.sky.dispose(); R.sky = null; }
    if (R.sky) { if (town) { const q = townSky(); R.sky.g.position.set(me.x + Math.sin(q) * 2100, 0, me.z + Math.cos(q) * 2100); R.sky.g.rotation.y = q; } else { const fr = R.S ? R.f : frame(ctx.car.s); R.sky.g.position.set(fr.o.x, 0, fr.o.z); R.sky.g.rotation.y = fr.h; } R.sky.near = !town && D < 640; R.sky.town = town; R.sky.g.updateMatrixWorld(); up(Math.min(t, T.cut), o3); V.set(PAD.x, o3.y, PAD.z - o3.out).applyMatrix4(R.sky.g.matrixWorld); R.sky.set(t, night(), cam.position.distanceTo(V), ctx.lights, B); }
    if (town && flying) { const q = townSky(); if (q != null) townLooks(A, q, tier(), me); }
    if (R.S && soon && D < 640) { if (!R.pad) { R.pad = new Pad(tier()); R.S.group.add(R.pad.g); } R.pad.set(t, night(), LIGHT.uFlood.value, R.fire, ctx.lights, f.end === "tip", R.f.h); } else if (R.pad) { R.pad.dispose(); R.pad = null; }
    if (R.S && !town && D < 330) { if (!R.folk) R.folk = new Folk(R, R.S.tier); R.S.casts.begin(); R.folk.tick(dt, A, flying && !town, me); } else if (R.folk && D > 380) { R.folk.dispose(); R.folk = null; }
    if (R.S && !town) R.S.casts.end(R.D < 330 && !!R.folk); if (R.S && !town) called();
    rope(A, dt, foot); if (D < 700 && (R.look = (R.look || 0) - dt) < 0) { R.look = 0.3; R.slowed = slow(A); }
    // its light on everything, its sound (late), the ground under her
    up(Math.min(t, T.cut), o3); const dist = town ? 2900 : D, k = flying ? (t < T.cut ? o3.flame : 0) : 0, lb = B ? B.k : 0; warm((k * Math.exp(-o3.y / 700) / (1 + (dist / 210) ** 2) + (town ? k * 0.05 * night() * Math.exp(-o3.y / 900) : 0) + (B ? R.fire.k * 0.5 / (1 + (dist / 160) ** 2) : 0)) * (0.92 + 0.08 * Math.sin(T0 * 37)));
    const ts = t - dist / 340, h = flying && ts < T.cut ? up(ts, o3).flame * (ts > -3.2 ? 1 : 0) : 0, L = h * Math.exp(-o3.y / 2600) / (1 + (dist / (town ? 900 : 330)) ** 1.6) + (flying && t > T.seen && t < T.down + 0.3 ? (booster(Math.min(T.down, t - dist / 340)) || { flame: 0 }).flame * 0.45 / (1 + (dist / 260) ** 2) : 0); Snd.outside(dt, { L: ctx.paused ? 0 : clamp(L), dist, y: B ? B.y : o3.y, near: R.S && !town && !ctx.paused ? D : null, indoors: !!R.room, off: t > -3.2 && t < 178 && (R.holds.has("ride") || !!(ctx.space.ride && ctx.space.ride.on)) }); R.loud = L;
    if (L > 0.04 && !ctx.paused) { const G = ctx.G; if (G && !calm() && !R.room && !R.holds.has("ride")) G.shake = Math.max(G.shake || 0, clamp(L * 0.42, 0, 0.4)); if ((R.shake -= dt) < 0) { R.shake = 0.18; rumble(clamp(L * 0.5) * (calm() ? 0.35 : 1), clamp(L * 0.35) * (calm() ? 0.35 : 1), 200); } }
}
/** From a town: which way it is over the roofs (radians, the world's), or null where it can't be seen. Midwood and Lakewood lie either side of it: down the long avenues, a little beside the vanishing point, so whoever drives that way has it over the roofs at the end. */
export function townSky() { const id = ctx.town && ctx.town.active && ctx.town.id, k = id === "midwood" ? 1 : id === "lakewood" ? -1 : 0; if (!k) return null; const a = toWorld(0, 0, o1.a || (o1.a = {})), b = toWorld(k, 0, o1.b || (o1.b = {})); return Math.atan2(b.x - a.x, b.z - a.z) - 0.12; }
/** Is the lift shut because a rocket is just going, or isn't back? The seconds till it opens again, or 0. */
const OUT = 240, shutFor = A => (A && !A.rest && A.flight.end !== "scrub" && A.t > -20 && A.t < OUT ? OUT - A.t : 0), seated = () => { try { return !!ctx.space.ways.ticket; } catch (e) { return false; } };
/** Whoever has a seat and was here while it was out is called when it's hers. */
function called() { const n = shutFor(R.A); if (n) { if (R.D < 260 && !R.A.flight.crewed && seated()) R.due = R.A.flight.n; return; } if (R.due == null) return; R.due = null; if (seated() && !(R.A && R.A.rest)) loud(pick(LIFT.mine), "tzenner", 5, true); }
/** ✋ at the lift: whatever the ways have for her here; without a seat, a word from above; while it's out, how long. */
async function up1() { if (R.asked) return; const out = shutFor(R.A); if (out) { const m = Math.round(out / 60); loud(seated() ? pick(LIFT.wait).replace("{n}", m > 1 ? LIFT.min.replace("{n}", m) : LIFT.one) : pick(LIFT.none), "tzenner", 4.5, true); return; } R.asked = true; try { let L = []; try { L = ctx.space.ways.offers("tower") || []; } catch (e) { console.error("[space] offers", e); } if (!L.length) { loud(pick(LIFT.none), "tzenner", 4.5, true); return; } const i = L.length === 1 ? 0 : await choose(LIFT.label, "", [...L.map(o => o.label), UI.bye], { emoji: "🛗", color: "#2F8F8B" }); if (L[i]) await L[i].act(); } finally { R.asked = false; } }
export function all() { drop("off"); if (R.sky) R.sky.dispose(); R.sky = null; Snd.hush(); R.t = -1e9; R.phase = "idle"; }

/** Once, when this part arrives (index.js › load). */
export function init(save) {
    S = save; wireRooms(R, save); const F = ctx.foot; if (!F) return; if (F.addSpot) { for (const id in CAST) F.addSpot({ r: 2.4, short: UI.talk, pos: () => { const p = R.folk && R.folk.p[id]; return p && p.obj.visible && ctx.state === "footRun" && !api.hush ? { x: p.obj.position.x, z: p.obj.position.z } : null; }, label: () => (id === "zev" ? ZEV.name : WHO[id].name), act: () => { R.folk.talk(id, R.A || clock.at()); } });
        F.addSpot({ r: 2.6, short: LIFT.short, label: () => LIFT.label, act: () => { up1(); }, pos: () => (R.S && ctx.state === "footRun" && !api.hush && !R.holds.size && !(R.A && (R.A.rest || (shutFor(R.A) && R.A.t < 40))) ? R.f.w(TOWER.x - 4.6, 0, TOWER.z + 4) : null) }); }
    if (F.addFrame) F.addFrame(f => (R.S && live() ? watch(R, f) : null));
}
