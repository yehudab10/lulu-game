// features/space/site: 🏗️ the place: gate, lot, hangar, mission control, shop, pad and tower, its people, and the launch as everybody on the ground sees it.
//   site-data.js numbers and words · parts.js mat.js art.js build.js the place · rocket.js the ship · fx.js show.js what it does in the air · sound.js the rumble · this file: when it stands, what t is, who hears what.
//   Stands from ~700 m (made in steps, one a frame), put away at 950. The light and the trail are seen for miles, and from the towns, without any of the place.
import * as THREE from "three";
import { ctx, on, emit, hook, pick } from "../../../core/ctx.js";
import { choose } from "../../../core/dialog.js";
import { save3d, saveSoon } from "../../../core/save.js";
import { LAP } from "../../../world.js";
import { paved } from "../../../core/driving.js";
import { rumble } from "../../../input.js";
import { sayAt } from "../../world/places.js";
import { ZEV } from "../../dealers/data.js";
import * as clock from "../clock.js";
import { SITE, SWITCH, WHO, N } from "../data.js";
import { along, frame } from "../place.js";
import { toWorld } from "../../town/plan.js";
import { T, booster, up } from "../path.js";
import { makeShip } from "./rocket.js";
import { steps } from "./build.js";
import { LIGHT } from "./mat.js";
import { sparks } from "./fx.js";
import { FIREW } from "./light.js";
import { canvas, clockFace } from "./art.js";
import { Pad, Sky, clamp, ease, landing } from "./show.js";
import { Folk } from "./folk.js";
import { CAST, IMA, LIFT, LULU, UI } from "./folk-data.js";
import { watch, watchDebug } from "./watch.js";
import { getzel, slow } from "./neighbors.js";
import { DOORS, buy, enterRoom, wireRooms } from "./rooms.js";
export const rooms = { DOORS, buy, enter: id => enterRoom(DOORS.find(d => d.id === id)) };
import { bell, rumbleAt, stop as hush } from "./sound.js";
import { BOARD, CLOCK, COUNT, GATE, HANGAR, LAMPS, LANDED, PAD, SCRUBS, TIPPED, TOWER, hardAt, heightAt, inYard } from "./site-data.js";

let S = null; const NEAR = 700, DROP = 950, FAR = 9000;
export const R = { it: null, S: null, ship: null, f: null, base: null, sky: null, pad: null, t: -1e9, phase: "idle", n: null, lift: 0, arm: 1, holds: new Set(), D: 1e9, me: { x: 0, z: 0 }, q: { x: 0, z: 0 }, bar: 0, board: null, boardS: "", lamps: null, seen: null, shake: 0, late: [], ms: 0, longest: 0, empty: false, fire: { p: new THREE.Vector3(), k: 0 }, folk: null, quiet: () => api.hush || (ctx.space.ride && ctx.space.ride.on), day: r => { const h = hour(); return h >= 7 && h < 21 ? true : r < 0.4; } };
const hour = () => { try { const w = ctx.atmos && ctx.atmos.hour; return typeof w === "function" ? w() : typeof w === "number" ? w : new Date().getHours(); } catch (e) { return 12; } };
const o1 = {}, o2 = {}, o3 = {}, V = new THREE.Vector3(), W = new THREE.Vector3(), tier = () => (ctx.gfx && ctx.gfx.tier) || "medium", live = () => !!(ctx.space && ctx.space.live()), night = () => (ctx.atmos && ctx.atmos.night) || 0, calm = () => !!(save3d.settings && save3d.settings.calm);
const roadMode = () => ["cruise", "party"].includes((ctx.G && ctx.G.mode) || ""), inTown = () => !!(ctx.world && ctx.world.district) || !!(ctx.town && ctx.town.active);

/** The ship and the ride's hand on it. */
export const api = {
    built: () => !!R.S, rocket: () => (R.ship && R.ship.obj.visible ? R.ship : null),
    hold(who) { R.holds.add(who || "?"); return !!R.ship; }, release(who) { R.holds.delete(who || "?"); },
    lift(k) { if (k != null) R.lift = clamp(k); return R.lift; }, arm(k) { if (k != null) R.arm = clamp(k); return R.arm; }, hush: false,
    /** One of ours as they stand there now (a person of core/people.js), or null. Whoever hides them (obj.visible = false) has them until they're shown again. */
    person: id => (R.folk && R.folk.p[id]) || null,
};

// ── making it, a step a frame ──
function begin() { drop(); R.log = []; R.f = frame(R.at); R.base = R.f.s; R.it = steps(tier()); }
function step() {
    const a = performance.now(), q = R.it.next(); R.ms = performance.now() - a; R.stepped = (R.stepped || 0) + 1; R.longest = Math.max(R.longest, R.ms); (R.log = R.log || []).push(+R.ms.toFixed(1)); if (!q.done) return; R.it = null; const S = R.S = q.value, f = R.f; S.group.position.set(f.o.x, 0, f.o.z); S.group.rotation.y = f.h;
    R.ship = makeShip({ tier: tier() }); R.ship.heatY(PAD.y); S.group.add(R.ship.obj); R.ship.obj.position.set(PAD.x, PAD.y, PAD.z); R.sparks = sparks([HANGAR.x + 11, 1.38, -3.5]); S.group.add(R.sparks.mesh);
    R.board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshBasicMaterial({ map: canvas(tier() === "low" ? 384 : 640, tier() === "low" ? 167 : 278, (g, w, h) => clockFace(g, w, h, { head: "SCHLEP-X", time: "--:--", sub: "" })), toneMapped: false, color: "#EDEDED" })); R.board.position.set(BOARD.x, BOARD.y + BOARD.h / 2, BOARD.z + 0.45); R.board.name = "Space_clock"; S.group.add(R.board); R.boardS = "";
    R.lamps = LAMPS.map(([x, y, z, r, k]) => { const p = f.w(x, y, z); return { x: p.x, y: p.y, z: p.z, px: p.x, pz: p.z, r, k }; }); S.group.updateMatrixWorld(true); ctx.scene.add(S.group); solids(); emit("space:site", { on: true });
}
function drop() {
    R.it = null; if (R.folk) R.folk.dispose(); R.folk = null; if (R.pad) R.pad.dispose(); R.pad = null; if (R.ship) R.ship.dispose(); R.ship = null; if (R.sparks) R.sparks.dispose(); R.sparks = null; if (R.board) { R.board.geometry.dispose(); R.board.material.map.dispose(); R.board.material.dispose(); } R.board = null; R.lamps = null;
    if (R.S) { R.S.dispose(); R.S = null; for (const c of R.cols || []) c.off = true; R.cols = null; if (R.colsIn) for (const ch of R.colsIn) ch.colliders = ch.colliders.filter(c => !c.space); R.colsIn = null; emit("space:site", { on: false }); }
}
/** Everything hard, put into the stretch of road the site's middle belongs to. */
function solids() {
    if (!R.S || !ctx.world || ctx.world.district) return; for (const ch of ctx.world.activeChunks()) { if (R.base < ch.s0 || R.base >= ch.s1 || ch.space === R.S) continue; ch.space = R.S; ch.colliders = ch.colliders.filter(c => !c.space); R.cols = R.cols && R.colsIn && R.colsIn.includes(ch) ? R.cols : []; (R.colsIn = R.colsIn || []).push(ch); for (const [x, z, r, kind, top] of R.S.solid) { const p = R.f.w(x, 0, z), c = { x: p.x, z: p.z, r, kind, space: true }; if (top) c.top = top; R.cols.push(ch.addCollider(c)); } R.gate = []; for (let i = 0; i < 6; i++) { const p = R.f.w(GATE.x - 5.4 + i * 2.1, 0, 126.4); R.gate.push(ch.addCollider({ x: p.x, z: p.z, r: 0.5, kind: "rail", space: true, off: true })); } }
}

// ── the road knows it's there ──
const AT = []; for (let n = -25; n * LAP < 400000; n++) AT.push(n * LAP + SITE.lap);
on("boot", () => { const w = ctx.world; if (SWITCH.on && w && w.reserve) for (const s of AT) w.reserve(s + SITE.x0 - 14, s + SITE.x1 + 14, -1, 7.5, 330); if (ctx.foot && ctx.foot.addFloor) ctx.foot.addFloor((x, z) => { if (!R.S || inTown()) return 0; const q = R.f.to(x, z, o3); return inYard(q.x, q.z) ? heightAt(q.x, q.z) : 0; }); if (ctx.atmos && ctx.atmos.addLamps) ctx.atmos.addLamps(() => (R.S && R.D < 330 && !inTown() && !clock.rest() ? R.lamps : null)); if (ctx.foot && ctx.foot.bounds && ctx.foot.bounds.free) ctx.foot.bounds.free.push((x, z) => { if (!live() || inTown() || Math.abs(along(ctx.car ? ctx.car.s : 0)) > 400) return false; const q = frame().to(x, z, o3); return inYard(q.x, q.z, 1.5) || (q.z > 0 && q.z < 142 && Math.abs(q.x - GATE.x) < 12); }); });
const P = {}; paved.push((s, d) => { if (!SWITCH.on || d > -8.6 || d < -330 || Math.abs(along(s)) > 110 || !live()) return 0; ctx.world.highway.point(s, d, P); const q = frame(s).to(P.x, P.z, o3); return (inYard(q.x, q.z) || (Math.abs(q.x - GATE.x) < 12 && q.z > 120)) ? (hardAt(q.x, q.z) ? 2 : 2) : 0; });
on("chunk:build", ({ chunk, world, s0, s1 }) => {
    if (!SWITCH.on || world.district || !live()) return; for (const s of AT) { if (s + 1200 < s0 || s - 1200 > s1) continue; for (const [u, d, lines, bg] of [[-520, -10.6, ["SCHLEP-X", "ROCKETS · 500 M", "ON THE LEFT"], "#2F8F8B"], [-150, -10.4, ["ROCKETS", "NEXT LEFT", "bring a sweater"], "#D8432E"], [330, -10.6, ["YOU PASSED", "THE ROCKETS", "how?"], "#2F8F8B"]]) if (s + u >= s0 && s + u < s1) chunk.sign(world, { s: s + u, d, lines, bg, w: 5, h: 2.6 }); }
    if (R.S) solids();
});

// ── what the second says ──
const mm = s => { s = Math.max(0, Math.ceil(s)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
function face(A) {
    const t = A.t, f = A.flight; if (A.rest) return { head: CLOCK.shut[0], time: "--:--", sub: CLOCK.shut[1] }; if (A.phase === "scrubbed") return { head: "NOT TODAY", time: "00:" + String(f.at).padStart(2, "0"), sub: SCRUBS[Math.floor(f.why * SCRUBS.length)][1].split(/[.!?]/)[0].slice(0, 44).toLowerCase() };
    if (A.phase === "wake" || A.phase === "count") return { head: f.crewed ? "LIFTOFF · CREW ABOARD" : "LIFTOFF IN", time: mm(-t), sub: f.crewed ? CLOCK.going : A.phase === "wake" ? CLOCK.wake : CLOCK.count, hot: t > -60 }; if (A.phase === "fly") return { head: t < T.seen ? "IT'S UP" : "COMING BACK", time: "+" + mm(t).slice(1), sub: t < T.seen ? CLOCK.fly : CLOCK.back, hot: true };
    if (A.phase === "after") return { head: f.end === "tip" ? "IT'S DOWN" : "HOME", time: mm(clock.next().t0 - clock.now()), sub: f.end === "tip" ? CLOCK.tipped : CLOCK.landed }; const w = clock.next().t0 - clock.now(); return { head: "NEXT LAUNCH", time: mm(w), sub: CLOCK.idle[Math.floor(clock.now() / 12) % CLOCK.idle.length] };
}
function board(A) { const s = face(A), k = s.head + s.time + s.sub; if (k === R.boardS) return; R.boardS = k; const m = R.board.material.map, c = m.image, g = c.getContext("2d"); clockFace(g, c.width, c.height, s); m.needsUpdate = true; }
/** Over the loudspeaker: from the clock by the stand; near enough to read lips it's Mrs. Tzenner herself (folk.js). */
const mouth = new THREE.Object3D(); const loud = (text, who = "tzenner", dur = 3) => { if (R.room) { const p = !R.room.disposed && R.room.byId[who]; if (p) R.room.bubble(text, p.p.obj, dur); return; } if (api.hush || R.D > 210 || ctx.state === "title") return; const w = who === "zev" ? ZEV : WHO[who], p = R.folk && R.folk.p[who]; if (p && p.obj && p.obj.visible && Math.hypot(p.obj.position.x - R.me.x, p.obj.position.z - R.me.z) < 40) return R.folk.say(who, text, dur); if (!R.S) return; R.f.w(BOARD.x, BOARD.y + BOARD.h + 0.6, BOARD.z + 0.6, mouth.position); if (!mouth.parent) ctx.scene.add(mouth); mouth.updateMatrixWorld(); sayAt(text, mouth, { who: "📢 " + w.name, dur, y: 0.4 }); };
/** Things that happen at a second: only for who was there when it came by. */
function moments(A, was) {
    const t = A.t, f = A.flight, hit = s => was < s && t >= s && t - was < 2.5, say = R.D < 230;
    if (A.phase !== R.phase || f.n !== R.n || (f.id || null) !== R.id) { const fresh = t - was < 5 && t >= was; if ((A.phase === "wake" || (A.phase === "count" && R.phase === "idle")) && R.phase !== "wake") emit("space:launch", { n: f.n, t0: f.t0, end: f.end, crewed: !!f.crewed }); if (A.phase === "scrubbed" && R.phase !== "scrubbed" && fresh) { const w = SCRUBS[Math.floor(f.why * SCRUBS.length)]; if (say) { bell(0.12); loud(w[1], w[0], 5.5); } emit("space:scrub", { why: w[1], who: w[0], n: f.n }); } R.phase = A.phase; R.n = f.n; R.id = f.id || null; }
    if (A.phase === "idle" || A.phase === "scrubbed") return; if (say) { for (const [s, x] of COUNT) if (hit(s)) { loud(x, "tzenner", s > -11 && s < 0 ? 1 : 3.4); if (s >= -10 && s < -2) tick(s); } if (hit(-60) || hit(-290) || hit(-12)) bell(clamp(0.24 * (1 - R.D / 260), 0.03, 0.24)); }
    if (R.D < 900 && !inTown()) { if (hit(3)) getzel("up", f.why); if (hit(T.down + 3)) getzel("down", f.why); }
    if (hit(0) && (R.D < 1200 || inTown())) told(f, inTown());
    if (hit(0)) emit("space:zero", { n: f.n, t0: f.t0, end: f.end, crewed: !!f.crewed }); if (hit(T.down)) { emit("space:booster", { end: f.end, n: f.n }); if (say) R.late.push([T.down + (f.end === "tip" ? 6.4 : 2.4), () => loud((f.end === "tip" ? TIPPED : LANDED)[Math.floor(f.why * 2.99)], "zev", 5)]); }
    R.late = R.late.filter(([s, fn]) => { if (t < s) return t > s - 60; fn(); return false; });
}
/** Ima saw it too (once a flight she was near enough to see, at most one an hour), and Lulu has a word for it. */
function told(f, town) {
    if (!S || f.crewed) return; const now = clock.now(); if (R.D < 260 && !R.quiet() && ctx.banter && ctx.banter.say) R.late.push([5, () => { try { ctx.banter.say(LULU[Math.floor(f.why * LULU.length)]); } catch (e) { /* no banter */ } }]); if (now - (S.ima || 0) < 3600 && now > (S.ima || 0)) return; if (!town && R.D > 700) return; S.ima = Math.round(now); saveSoon();
    R.late.push([24, () => { try { ctx.phone.text({ from: "IMA", emoji: "👩", msg: IMA.near[Math.floor(f.why * 1.99)], dur: 5 }); } catch (e) { /* no phone */ } }]); if (f.end === "tip" && !town) R.late.push([140, () => { try { ctx.phone.text({ from: "IMA", emoji: "👩", msg: IMA.tip, dur: 5 }); } catch (e) { /* */ } }]);
}
function tick(s) { const D = clamp(1 - R.D / 260, 0.1, 1); bell(0.05 * D); if (!calm() && s > -4 && R.D < 130) rumble(0.05, 0.12, 60); }

/** Too near when it goes: first a word over the loudspeaker, then the wind itself walks her back to the rope. */
function rope(A, dt, foot) {
    if (!foot || !R.S || A.flight.end === "scrub" || A.rest || R.quiet() || R.holds.size || A.t < -100 || A.t > 24) return; const q = R.f.to(foot.x, foot.z, o3), x = q.x - PAD.x, z = q.z - PAD.z, d = Math.hypot(x, z); if (d > 47) return;
    if (R.told !== A.flight.n && d < 34) { R.told = A.flight.n; loud("Lulu. Sweetheart. Behind the rope. I don't start with you there. I do, but I don't like it.", "tzenner", 4.5); } if (A.t < -5) return; const k = 7.5 * clamp((47 - d) / 6) * dt / (d || 1), p = R.f.w(q.x + x * k, 0, q.z + z * k, V); foot.x = p.x; foot.z = p.z;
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
    g.visible = vis; S.night(n * (A.rest ? 0.3 : 1)); S.heat(fire * (0.55 + 0.45 * n)); S.flood(n * (A.rest ? 0.12 : 0.85) * clamp(1 - o1.y / 160)); S.heatY(b ? Math.max(0, g.position.y) : PAD.y + Math.max(0, o1.y - 2)); S.fog(0.62 * clamp(1 - o1.y / 220)); const eye = Math.hypot(cam.position.x - (R.f.o.x), 0) && cam.position.distanceTo(R.f.w(g.position.x, g.position.y + 16, g.position.z, V)); const far = eye > (tier() === "low" ? 95 : tier() === "high" ? 230 : 150); if (S.isFar !== far) S.far(far);
    const w = A.phase === "wake" || A.phase === "count" ? ease((t + 300) / 30) * (t > -9 ? clamp((-3 - t) / 6) : 1) : A.phase === "scrubbed" ? clamp(1 - (t + f.at) / 40) : 0; S.vent(vis && eye < 420 ? w * 0.95 : 0, clock.now() % 1000);
    // the arm and the lift do their own work when nobody rides them
    if (!held) { const k = going && t > -46 ? 1 - ease((t + 46) / 14) : 1, away = back > -900 && t > -46 && t < 240 ? k : 1; R.arm += (away - R.arm) * Math.min(1, dt * 3); if (going && t > -60) R.lift += (0 - R.lift) * Math.min(1, dt * 0.6); }
    R.S.arm.rotation.y = (1 - ease(R.arm)) * 1.75; R.S.lift.position.y = TOWER.foot + 0.35 + R.lift * (SITE.pad.y + 29.4 - TOWER.foot - 0.35);
    // the fire's light on the ground, the walls, the trees
    F.p.set(g.position.x, Math.max(2.5, g.position.y + (o1.y > 4 ? -4 : 0)), g.position.z); F.k = vis ? fire : 0; LIGHT.uFireP.value.copy(F.p); FIREW.value.copy(F.p).applyMatrix4(R.S.group.matrixWorld); LIGHT.uFireR.value = (b ? 58 : 34) + Math.min(260, o1.y * 0.5); LIGHT.uFireK.value = F.k * (b ? 1.5 : 1) * (0.55 + 1.1 * n) * (0.93 + 0.07 * Math.sin(clock.now() * 39)) * clamp(1.15 - o1.y / 900); R.alt = o1.y; return b ? { x: g.position.x, y: g.position.y, z: g.position.z, k: fire * clamp((b.y - 40) / 200), D: eye } : null;
}
function tickSite(A, dt, cam) {
    const S = R.S, q = R.f.to(cam.position.x, cam.position.z, o2.c || (o2.c = {})), n = night(), low = tier() === "low", inY = q.x > SITE.x0 - 14 && q.x < SITE.x1 + 14 && q.z > SITE.z0 - 14 && q.z < SITE.z1 + 6, rest = !!A.rest; LIGHT.uT.value = (clock.now() % 3600); LIGHT.uNight.value = n * (rest ? 0.22 : 1); LIGHT.uWind.value = calm() ? 0.6 : 1; S.near.visible = inY; const hd = Math.hypot(q.x - HANGAR.x, q.z - 14); S.inside.visible = q.z > HANGAR.z0 && hd < (low ? 85 : 260); S.globe.visible = hd < 200; S.flags.visible = q.z < 330; S.lawn.set(n, hd < 300); if (!low) S.lift.visible = S.bar.visible = S.dish.visible = hd < 190; if (low) { S.dish.visible = S.lift.visible = S.bar.visible = inY; S.globe.visible = inY; S.inside.visible = S.inside.visible && inY; }
    R.sparks.set(S.inside.visible && hd < (low ? 40 : 90) && !rest && R.day(1), clock.now());
    const fl = n * (rest ? 0.1 : 0.85); LIGHT.uFlood.value = fl; S.beam.visible = !low && fl > 0.12; S.beam.material.uniforms.uK.value = fl; S.dish.rotation.y = 0.6 + 0.9 * Math.sin(clock.now() * 0.07);
    // the bar at the gate goes up for whoever comes (not when it's shut)
    { const c = ctx.car, p = c ? R.f.to(c.pos.x, c.pos.z, o3) : null, by = p && Math.abs(p.x - GATE.x) < 10 && p.z > 108 && p.z < 152 && !(ctx.foot && ctx.foot.active), open = !rest && by ? 1 : 0; R.bar += (open - R.bar) * Math.min(1, dt * 3.2); S.bar.rotation.z = -R.bar * 1.35; if (R.gate) for (const g of R.gate) g.off = R.bar > 0.55 || !rest; }
    if (R.board && (q.z > BOARD.z - 5) && hd < 260) board(A);
}
function frameTick(dt, cam) {
    if (!cam || !ctx.world || !ctx.world.highway) return; const town = inTown(), ok = live() && roadMode() && ctx.state !== "title"; if (!ok) { if (R.S || R.it || R.sky) all(); return; }
    const foot = ctx.foot && ctx.foot.active && ctx.foot.pos, me = foot || ctx.car.pos; R.me = me; R.at = ctx.car.s; let D = 1e9; if (!town && Math.abs(along(ctx.car.s)) < 1500) { const f = R.S ? R.f : frame(ctx.car.s); if (!R.S) R.f = f; D = Math.hypot(me.x - f.o.x, me.z - f.o.z); } R.D = D;
    if (D < NEAR && !R.S && !R.it) begin(); if (R.it) step(); if (D > DROP && (R.S || R.it)) drop(); if (R.S) { if (R.S.group.visible !== !town) R.S.group.visible = !town; if (R.S.tier !== tier()) { drop(); return; } }
    const T0 = clock.now(), A = clock.at(T0); A.now = T0; R.A = A; const t = A.t, f = A.flight, was = R.t; R.t = t; let B = null; moments(A, was); if (R.S && !town) { tickSite(A, dt, cam); B = ship(A, dt, cam); } else R.fire.k = 0;
    const flying = f.end !== "scrub" && !A.rest && t > -4 && t < 178, away = town ? 2600 : Math.min(FAR, Math.abs(along(ctx.car.s))), seen = flying && (town ? !!townSky() : away < FAR);
    if (seen && !R.sky) { R.sky = new Sky(tier()); ctx.scene.add(R.sky.g); } if (!seen && R.sky) { R.sky.dispose(); R.sky = null; }
    if (R.sky) { if (town) { const q = townSky(); R.sky.g.position.set(me.x + Math.sin(q) * 2100, 0, me.z + Math.cos(q) * 2100); R.sky.g.rotation.y = q; } else { const fr = R.S ? R.f : frame(ctx.car.s); R.sky.g.position.set(fr.o.x, 0, fr.o.z); R.sky.g.rotation.y = fr.h; } R.sky.near = !town && D < 640; R.sky.g.updateMatrixWorld(); up(Math.min(t, T.cut), o3); V.set(PAD.x, o3.y, PAD.z - o3.out).applyMatrix4(R.sky.g.matrixWorld); R.sky.set(t, night(), cam.position.distanceTo(V), ctx.lights, B); }
    if (R.S && flying && D < 640) { if (!R.pad) { R.pad = new Pad(tier()); R.S.group.add(R.pad.g); } R.pad.set(t, night(), LIGHT.uFlood.value, R.fire, ctx.lights, f.end === "tip", R.f.h); } else if (R.pad) { R.pad.dispose(); R.pad = null; }
    if (R.S && !town && D < 330) { if (!R.folk) R.folk = new Folk(R, tier()); R.S.casts.begin(); R.folk.tick(dt, A, flying && !town, me); } else if (R.folk && D > 380) { R.folk.dispose(); R.folk = null; }
    if (R.S && !town) R.S.casts.end(R.D < 330 && !!R.folk);
    rope(A, dt, foot); if (D < 700 && (R.look = (R.look || 0) - dt) < 0) { R.look = 0.3; R.slowed = slow(A); }
    // its light on everything, its sound (late), the ground under her
    up(Math.min(t, T.cut), o3); const dist = town ? 2900 : D, k = flying ? (t < T.cut ? o3.flame : 0) : 0, lb = B ? B.k : 0; warm((k * Math.exp(-o3.y / 700) / (1 + (dist / 210) ** 2) + (B ? R.fire.k * 0.5 / (1 + (dist / 160) ** 2) : 0)) * (0.92 + 0.08 * Math.sin(T0 * 37)));
    const ts = t - dist / 340, h = flying && ts < T.cut ? up(ts, o3).flame * (ts > -3.2 ? 1 : 0) : 0, L = h * Math.exp(-o3.y / 2600) / (1 + (dist / (town ? 900 : 330)) ** 1.6) + (flying && t > T.seen && t < T.down + 0.3 ? (booster(Math.min(T.down, t - dist / 340)) || { flame: 0 }).flame * 0.45 / (1 + (dist / 260) ** 2) : 0); rumbleAt(ctx.paused ? 0 : clamp(L), dist, dt); R.loud = L;
    if (L > 0.04 && !ctx.paused) { const G = ctx.G; if (G && !calm() && !R.room && !R.holds.has("ride")) G.shake = Math.max(G.shake || 0, clamp(L * 0.42, 0, 0.4)); if ((R.shake -= dt) < 0) { R.shake = 0.18; rumble(clamp(L * 0.5) * (calm() ? 0.35 : 1), clamp(L * 0.35) * (calm() ? 0.35 : 1), 200); } }
}
/** From a town: which way it is over the roofs (radians, the world's), or null where it can't be seen. Midwood and Lakewood lie either side of it: down the long avenues, a little beside the vanishing point, so whoever drives that way has it over the roofs at the end. */
function townSky() { const id = ctx.town && ctx.town.active && ctx.town.id, k = id === "midwood" ? 1 : id === "lakewood" ? -1 : 0; if (!k) return null; const a = toWorld(0, 0, o1.a || (o1.a = {})), b = toWorld(k, 0, o1.b || (o1.b = {})); return Math.atan2(b.x - a.x, b.z - a.z) - 0.12; }
/** ✋ at the lift: whatever the ways have for her here; without a seat, a word from above. */
async function up1() { if (R.asked) return; R.asked = true; try { let L = []; try { L = ctx.space.ways.offers("tower") || []; } catch (e) { console.error("[space] offers", e); } if (!L.length) { loud(pick(LIFT.none), "tzenner", 4.5); return; } const i = L.length === 1 ? 0 : await choose(LIFT.label, "", [...L.map(o => o.label), UI.bye], { emoji: "🛗", color: "#2F8F8B" }); if (L[i]) await L[i].act(); } finally { R.asked = false; } }
function all() { drop(); if (R.sky) R.sky.dispose(); R.sky = null; hush(); R.t = -1e9; R.phase = "idle"; }

export function init(save) {
    S = save; if (!SWITCH.on) return; wireRooms(R, save); const spots = () => { if (!ctx.foot || !ctx.foot.addSpot) return; for (const id in CAST) ctx.foot.addSpot({ r: 2.4, short: UI.talk, pos: () => { const p = R.folk && R.folk.p[id]; return p && p.obj.visible && ctx.state === "footRun" && !api.hush ? { x: p.obj.position.x, z: p.obj.position.z } : null; }, label: () => (id === "zev" ? ZEV.name : WHO[id].name), act: () => { R.folk.talk(id, R.A || clock.at()); } }); }; on("boot", spots); on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.6, short: LIFT.short, label: () => LIFT.label, act: () => { up1(); },
        pos: () => (R.S && ctx.state === "footRun" && !api.hush && !R.holds.size && !(R.A && (R.A.rest || (R.A.t > -20 && R.A.t < 240 && R.A.flight.end !== "scrub"))) ? R.f.w(TOWER.x - 4.6, 0, TOWER.z + 4) : null) }); }); on("boot", () => { if (ctx.foot && ctx.foot.addFrame) ctx.foot.addFrame(F => (R.S && live() ? watch(R, F) : null)); });
    const pin = hook("hud", () => { if (!ctx.pins || !ctx.pins.add) return; pin(); try { ctx.pins.add({ id: N.addr, name: N.company, icon: "🚀", cat: "town", lap: SITE.lap + GATE.x, d: -5.2, sub: N.tag }); } catch (e) { /* the registry's own rules */ } });
    hook("prerender", (dt, cam) => { const a = performance.now(); frameTick(dt, cam); const m = performance.now() - a; R.cost = m; if (m > (R.peak || 0)) R.peak = m; }, -30); on("run:start", all); on("title", all); }
export const siteDebug = { R, W: watchDebug, api, drop, all, face, townSky, frameTick, N };
