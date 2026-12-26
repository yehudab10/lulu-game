// features/space/orbit/trip.js: 🚀 THE RIDE, one shot from the lift's door to the window. A foot script (as the helicopter): she stands on the ground of the site, goes up the tower, over the arm and into the Kneidel in the world;
// in the white of the cloud (path.js T.swap) the room, the people in it and the camera go over into a scene of their own (outside.js), and nothing in the picture says so. Each part of the ride is one function of PH.
import * as THREE from "three";
import { clearBubbles } from "../../foot/bubbles.js";
import { ctx, css, emit, hook, pick } from "../../../core/ctx.js";
import { spawnPerson } from "../../../core/people.js";
import { dissolve } from "../../../core/transition.js";
import { input, glyph, rumble } from "../../../input.js";
import * as H from "../../../hud.js";
import * as A from "../../../audio.js";
import { T, up } from "../path.js";
import { home as field } from "../place.js";
import { PAINT, SHIP, SITE } from "../data.js";
import { Parts } from "../site/parts.js";
import { RD, SEATED, SHOT, lulu, say, tall } from "./ride.js";
import { DAWN, L, RIDE } from "./orbit-data.js";
import { sunStep } from "./orbit.js";
import { cabinSteps, HATCH, R as ROOM, SEAT } from "./cabin.js";
import { newLight, paint, under, eye } from "./room.js";
import { suitSteps } from "./suit.js";
import { slow } from "./steps.js";
import { Actor } from "./actor.js";
import { Lens, calm } from "./lens.js";
import { outsideSteps } from "./outside.js";
import { makeBelow } from "./below.js";
import * as Hum from "../after/sound.js";

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k, _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(), _c = new THREE.Color(), o1 = {};
const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium", SITE_ = () => ctx.space.debug.Site.siteDebug.R, night = () => (ctx.atmos && ctx.atmos.night) || 0;
const TW = SITE.tower, PAD = SITE.pad, CAP = PAD.y + SHIP.capsuleY, FLOOR = -1.75, SIT = SEATED; export { RD, SEATED, SHOT, lulu, say, tall };

css("spaceRide", `body.sp-ride .foot-goal, body.sp-ride #footPad, body.sp-ride #padHint, body.sp-ride #tripLabel, body.sp-ride:not(.sp-steer) #stickZone, body.sp-ride #skipBtn { display: none !important; } body.sp-ride #stickZone span { visibility: hidden; }
body.sp-ride #hud > *:not(#toasts):not(#banner):not(.bottom):not(#spOut) { opacity: 0; transition: opacity .6s; pointer-events: none; } body.sp-ride #pauseBtn { opacity: .55 !important; pointer-events: auto !important; }
#spOut { position: fixed; z-index: 45; left: calc(max(12px, env(safe-area-inset-left)) + 2px); top: calc(max(12px, env(safe-area-inset-top)) + 2px); border: none; border-radius: 999px; padding: 8px 18px; min-height: 46px; min-width: 64px; background: rgba(20,16,30,.42); color: #fff; font: 700 14px var(--font); opacity: 0; pointer-events: none; transition: opacity .5s; -webkit-tap-highlight-color: transparent; }
#spOut.on { opacity: .82; pointer-events: auto; } body.sp-ride #coachOn { display: none !important; }
body.sp-soft #spOut.on { opacity: .5; font-size: 13px; } body.sp-soft .prompt { font-size: 13px !important; padding: 6px 12px !important; opacity: .62 !important; transition: opacity .5s; } body.sp-soft #tx_foot_hand { transform: scale(.72); opacity: .5 !important; transition: opacity .5s; }
body.sp-soft.sp-tap .prompt { display: none !important; } body.sp-soft.sp-look #spOut.on, body.sp-soft.sp-look .prompt, body.sp-soft.sp-look #tx_foot_hand { opacity: 0 !important; }
body.sp-rest .foot-goal, body.sp-rest #coachOn, body.sp-rest #tripLabel, body.sp-rest #padHint, body.sp-rest .prompt { display: none !important; } body.sp-rest #hud > *:not(#toasts):not(#banner):not(.bottom) { opacity: 0 !important; transition: opacity .6s; }`);

// ── words ──
export const tz = (r, t, s) => { if (t) Hum.pop(0.035); say(r, r.cab.speaker, t, s, 0.05); };
export const once = (r, id, fn) => { if (r.said.has(id)) return false; r.said.add(id); fn && fn(); return true; };
/** A line out of her own life on the ground (space/after/tales.js): "lulu" or "vayter" → the words, or null */
export const tale = who => { try { const a = ctx.space.after, q = a && a.tale ? a.tale(who) : null; return q && q.line ? q.line : null; } catch (e) { return null; } };
export const one = v => (Array.isArray(v) ? pick(v) : v);
export function press(r, text, a = "interact") { const h = text ? `${glyph(a)} ${text}` : ""; if (r.press !== h) { r.press = h; r.word = text || ""; H.prompt(h); } }
export function door(r, text) { let e = r.btn; if (!e) { e = r.btn = document.createElement("button"); e.id = "spOut"; e.type = "button"; e.onclick = ev => { ev.stopPropagation(); r.leave = true; }; document.body.appendChild(e); } const tap = input.device === "touch"; if (r.btnT !== text || r.btnTap !== tap) { r.btnT = text; r.btnTap = tap; if (text) e.innerHTML = tap ? text : `${glyph("back")} ${text}`; e.classList.toggle("on", !!text); } }

// ── getting ready ──
/** What else is made on the way up: (r, slice, step) → Promise. Its things go into r.trash. */
export const later = [];
/** The name of the rocket she goes up in, when it is her own. */
const mine = r => { if (r.role !== "owner" && r.way !== "own") return ""; try { const h = ctx.space.ways.hull(); return (h && h.name) || ""; } catch (e) { return ""; } };
/** Her in the suit, the room, and what is outside of it: made in steps while the lift goes up, so no frame carries more than one of them. */
const slices = r => () => (r.over ? Promise.resolve() : new Promise(q => r.waits.push(q)));
async function prepare(r) {
    const slice = slices(r), t = tier(); r.log = []; const step = (n, f) => { const a = performance.now(); f(); r.log.push([n, +(performance.now() - a).toFixed(1)]); }, grow = async (n, g) => { let top = 0, sum = 0; const v = await slow(g, slice, ms => { top = Math.max(top, ms); sum += ms; }); r.log.push([n, +top.toFixed(1), +sum.toFixed(1)]); return v; };      // (name, its longest piece, all of it)
    await slice(); step("her", () => { r.her = spawnPerson("luluPerson"); r.her.obj.visible = false; r.her.obj.name = "Space_Lulu"; }); await slice(); const sew = await grow("suit", suitSteps(r.her, r.hl, t)); if (r.over) { sew.dispose(); return; } step("dress", () => { r.suit = sew; r.act = new Actor(r.her, 1); r.head = new THREE.Object3D(); r.head.name = "Space_say"; r.head.userData.atHead = false; ctx.scene.add(r.her.obj); }); r.dressed = true;
    await slice(); step("curtain", () => { r.curt = curtain(r); }); await slice(); const room = await grow("cabin", cabinSteps({ tier: t, name: mine(r) })); if (r.over) { room.dispose(); return; } step("cabin-in", () => { r.cab = room; r.cab.group.visible = false; r.cab.group.userData.warmIn = ctx.scene; order(r.cab.group, -6); ctx.scene.add(r.cab.group); r.cab.group.add(r.head); }); await slice(); step("punch", () => { r.punch = punch(); r.cab.group.add(r.punch); order(r.her.obj, -5); });
    r.land0 = await makeBelow(slice); r.land0.mesh.userData.warmIn = ctx.scene; if (r.over) r.land0.dispose(); else r.S.S.group.add(r.land0.mesh);
    await slice(); const out = await grow("outside", outsideSteps({ tier: t })); if (r.over) { out.dispose(); return; } r.out = out; r.ready = 1; await r.out.load(slice); r.ready = 2; for (const f of later) { if (r.over) return; await f(r, slice, step, grow); } await slice(); step("kit", () => { r.suit.out(true); r.suit.out(false); });
}
export const order = (g, n) => g.traverse(o => { if (o.isMesh && !o.userData.sp) { o.renderOrder += n; o.userData.sp = 1; } });
/** The hole in the capsule: the room is drawn first, then a lid nobody sees over the open hatch, and the hull stays out of what is behind it. */
function punch() { const n = 40, P = [0, 0, 0], ix = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, e = 3.2, c = Math.cos(a), s = Math.sin(a), q = 1.0 / Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(s), e), 1 / e), z = c * (HATCH.w / 2 + 0.03) * q, y = HATCH.y + s * (HATCH.h / 2 + 0.03) * q; P.push(Math.sqrt(3.4 * 3.4 - z * z - y * y) + 0.05, y, z); ix.push(0, i + 1, (i + 1) % n + 1); } P[0] = 3.44; P[1] = HATCH.y; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: "hatchhole", side: THREE.DoubleSide, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "void main() { gl_FragColor = vec4(0.0); }", colorWrite: false })); m.renderOrder = -4;
    const b = new THREE.Mesh(new THREE.SphereGeometry(3.7, 20, 14), new THREE.MeshBasicMaterial({ color: "#A9CBE6", side: THREE.BackSide, fog: false })); b.renderOrder = -7; b.name = "Space_hatchsky"; b.userData.sp = 1; m.add(b); m.userData.sp = 1; m.name = "Space_hatchhole"; m.frustumCulled = false; return m; }
/** The curtain of the lift: checkered, on a ring; it comes down round her and shoots up again. */
function curtain(r) { const n = 96, h = 8, P = [], C = [], F = [], a = new THREE.Color(PAINT.tomato), b = new THREE.Color(PAINT.cream), at = (i, j) => { const t = i / n * Math.PI * 2, q = 1.02 + 0.055 * Math.sin(t * 16); return [Math.sin(t) * q, -j / h * 2.35, Math.cos(t) * q]; }; for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) { const c = (Math.floor(i / 6) + j) % 2 ? a : b; for (const [x, y] of [[i, j], [i, j + 1], [i + 1, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) { P.push(...at(x, y)); C.push(c.r, c.g, c.b); F.push(0, 0.05); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setAttribute("aFx", new THREE.Float32BufferAttribute(F, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, paint(r.ol, { mat: { side: THREE.DoubleSide } })); m.name = "Space_curtain"; m.visible = false; m.frustumCulled = false; SITE_().S.group.add(m); return m; }

// ── somebody in the other couch ──
/** A figure of the game (spawnPerson) takes the other couch: the ride dresses it, straps it in, and gives it back as it was when the ride ends. → { say(text, secs), look(y), out() } | null (too late, or taken) */
export async function couch(r, person) {
    if (!r || r.over || r.mate || !person || r.T >= T.wake) return null; const o = person.obj, slice = slices(r), m = r.mate = { p: person, was: { parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), v: o.visible }, y: 0 }; o.visible = false;
    while (!r.over && !r.cab) await slice(); const suit = r.over ? null : await slow(suitSteps(person, r.hl, tier()), slice); if (r.over || m.gone) { if (suit) suit.dispose(); if (r.mate === m) unseat(r); return null; }
    m.suit = suit; m.act = new Actor(person, 3); r.cab.group.add(o); o.position.set(-SIT[0], SIT[1], SIT[2]); o.rotation.set(0, Math.PI, 0); o.visible = true; order(o, -5); m.head = new THREE.Object3D(); m.head.position.set(SEAT.x, -0.18, SIT[2]); r.cab.group.add(m.head);
    m.belt = new THREE.Mesh(r.cab.straps.geometry, r.cab.straps.material); m.belt.position.x = 2 * SEAT.x; m.belt.frustumCulled = false; m.belt.name = "Kneidel_straps2"; r.cab.group.add(m.belt); order(m.belt, -6);
    return { say: (t, s = 2.4) => { if (r.over || r.mate !== m) return; m.act.talk(Math.min(2.4, 0.4 + t.length * 0.05)); say(r, m.head, t, s, 0.28); }, look: y => { m.y = y; }, out: () => { if (r.mate === m) unseat(r); } };
}
function unseat(r) { const m = r.mate; if (!m) return; r.mate = null; m.gone = true; const o = m.p.obj, w = m.was; if (m.suit) m.suit.dispose(); if (m.belt) m.belt.removeFromParent(); if (m.head) m.head.removeFromParent(); o.removeFromParent(); if (w.parent) w.parent.add(o); o.position.copy(w.p); o.quaternion.copy(w.q); o.visible = w.v; }
function mate(r, dt) { const m = r.mate; if (!m || !m.act) return; const up = r.T >= T.wake && r.T < T.cut, fl = r.floaty && !r.weight; m.act.set(up ? (r.T > 11 ? "brace" : "grip") : fl ? "rise" : "sit", fl ? 0.7 : 0, up ? 30 : fl ? 3 : 20); m.act.look.y += (m.y - m.act.look.y) * Math.min(1, dt * 2); m.act.update(dt, null); m.suit.hair(fl ? sm(r.floaty / 3) : -0.10 * clamp(up ? r.pr.flame * r.T / 8 : 0), r.secs); }
/** Somebody else's second of liftoff (friends on one rocket): o.pace() → the second it leaves on the shared clock, or "wait" (the count stands still, all in all no longer than HOLD), or nothing. */
const HOLD = 20;
function paced(r, dt) {
    let v; try { v = r.pace(); } catch (e) { console.error("[space ride] pace", e); r.pace = null; return false; } const wait = v === "wait"; if (!wait && !Number.isFinite(v)) return false; const now = ctx.space.clock.now(), want = wait ? r.T - dt : now - v;
    if (wait || want < r.T - 0.04) { r.held = (r.held || 0) + dt; if (r.held > HOLD) { r.pace = null; return false; } r.T = Math.max(r.T - dt, want); if (r.held > 3) once(r, "held", () => tz(r, L.tz.hold, 3)); return true; }
    if (want > r.T + 0.04) { r.T = r.T < -11.5 ? Math.min(want, -11.5) : Math.min(want, r.T + 0.3 * dt); return true; }
    r.T = want; r.held1 = r.held1 || Math.abs(r.t0 - v) > 0.01; return false;
}

// ── begin / end ──
export function start(o, done) {
    const F = ctx.foot.debug && ctx.foot.debug.F, me = ctx.foot.person, S = SITE_(); if (!F || !me || RD.on || !S.S || !S.ship) return false;
    const r = RD.on = Object.assign({ way: "test", role: "crew", quick: false }, o, { jobId: typeof o.job === "string" ? o.job : null, job: null, phase: "lift", t: 0, T: 0, F, me, S, hl: newLight(), ol: newLight(), lens: new Lens(), waits: [], said: new Set(), t0: 0, hushT: 0, shut: [0, 0, 0], stuck: 0, saw: [], secs: 0, orb: 0, trash: [], did: {}, done, near0: ctx.camera.near, far0: ctx.camera.far, exp0: ctx.renderer.toneMappingExposure, mem0: Object.assign({}, ctx.renderer.info.memory), prog0: ctx.renderer.info.programs ? ctx.renderer.info.programs.length : 0, longest: 0, night: night(), home: { x: F.pos.x, z: F.pos.z }, ship: new THREE.Group(), pr: { x: 0, y: 0, z: 0 }, spin: 0 });
    r.T = -(r.quick ? RIDE.beforeQuick : RIDE.before); r.liftT = r.quick ? RIDE.liftQuick : RIDE.lift; if (r.role === "stow") r.T = -22; clearLeft();
    const ok = ctx.foot.script({ noPickups: true, get tap() { return !!r.word; }, get hand() { return !!r.word; }, get handWord() { return (r.word || "").replace(/^(Hold|Tap): /, "").slice(0, 14).toUpperCase(); }, footY: 0, update: (dt, P) => { try { return step(r, dt, P || {}); } catch (e) { net.rescue(r, e); return RD.on === r; } }, camera: () => RD.on === r, abort: why => finish(r, "abort", why || "abort") });
    if (!ok) { RD.on = null; return false; } const pic = (dt, cam) => { try { rehearse(r); frame(r, dt, cam); r.badF = 0; } catch (e) { if ((r.badF = (r.badF || 0) + 1) > 2) { r.badF = 0; r.fault = e; } } }; r.offs = [hook("prerender", pic, -60), hook("prerenderView", pic, -60)];
    document.body.classList.remove("sp-rest"); document.body.classList.add("sp-ride"); F.introSaid = true; clearBubbles(); S.holds.add("ride"); ctx.space.site.hold("ride"); book(r); prepare(r).catch(e => { console.error("[space ride] prepare", e); r.broken = true; }); emit("space:board", { way: r.way, role: r.role, t0: r.t0 }); return true;
}
/** The clock everybody shares gets the second she leaves. */
function book(r) { const c = ctx.space.clock; r.t0 = r.told = c.now() - r.T; r.bk = c.book({ t0: r.t0, id: "ride", who: "Lulu", end: "go", crewed: true }); emit("space:book", { t0: r.t0 }); }
/** She is down and out: some seconds of it before the street has anything to say or to show (its goal, its hints, the next exit's sign). */
let resting = 0;
function rest() { document.body.classList.add("sp-rest"); clearTimeout(resting); resting = setTimeout(() => document.body.classList.remove("sp-rest"), 9000); }
export function finish(r, how = "home", why = "") {
    if (RD.on !== r) return; RD.on = null; r.over = true; for (const q of r.waits.splice(0)) q(); for (const f of r.offs || []) f(); if (ctx.view && ctx.view.space) ctx.view = null; document.body.classList.remove("sp-ride", "sp-bare", "sp-steer", "sp-soft", "sp-look"); if (r.btn) r.btn.remove(); if (r.land) rest();
    const safe = f => { try { f(); } catch (e) { console.warn("[space ride] putting back", e); } };      // (one thing that won't go back must not keep the others)
    safe(() => A.holdAll(false)); safe(() => Hum.stop()); safe(() => Hum.give()); safe(() => H.prompt("")); safe(() => veil(r, false));
    if (r.fog0 && ctx.scene.fog && ctx.scene.fog.far === r.fogF) { ctx.scene.fog.near = r.fog0[0]; ctx.scene.fog.far = r.fog0[1]; } const cam = ctx.camera, S = r.S; cam.near = r.near0; cam.far = r.far0; cam.fov = 60; cam.updateProjectionMatrix(); ctx.renderer.toneMappingExposure = r.exp0; ctx.space.site.release("ride"); ctx.space.site.lift(0); if (r.T < 0) { ctx.space.clock.book(null); emit("space:book", { t0: null }); }
    if (ctx.foot.clearSay) for (const a of [r.head, r.cab && r.cab.speaker, r.her && r.her.obj]) if (a) ctx.foot.clearSay(a);
    safe(() => unseat(r)); for (const x of r.trash) safe(() => x.dispose()); safe(() => r.suit && r.suit.dispose()); safe(() => { if (r.her) { const o = r.her.obj; o.removeFromParent(); if (r.her.dispose) r.her.dispose(); if (r.her.doll && r.her.doll.free) r.her.doll.free(); o.traverse(m => { if (m.isSkinnedMesh && m.skeleton) m.skeleton.dispose(); }); } }); safe(() => r.cab && r.cab.dispose()); safe(() => { if (r.punch) r.punch.traverse(m => { m.geometry.dispose(); m.material.dispose(); }); }); safe(() => { if (r.curt) { r.curt.removeFromParent(); r.curt.geometry.dispose(); r.curt.material.dispose(); } }); safe(() => r.pod && r.pod.dispose()); safe(() => r.out && r.out.dispose()); for (const x of [r.drop, r.ship, r.head]) if (x) x.removeFromParent();
    safe(() => { if (S.ship) { S.ship.capsule.visible = true; S.ship.hatch(0); } }); safe(() => r.land0 && r.land0.dispose()); if (ctx.world && ctx.world.ground) ctx.world.ground.visible = true; r.me.obj.visible = true; if (r.F && r.F.pos) { const at = r.land || (how === "home" ? field(ctx.car ? ctx.car.s : 0) : null) || (S.f ? S.f.w(TW.x + 3.6, 0, TW.z + 5) : r.home); r.F.pos.set(at.x, 0, at.z); r.me.obj.position.set(at.x, 0, at.z); r.me.obj.rotation.set(0, at.h || 0, 0); if (r.land) { r.F.camYaw = at.h; const c = ctx.cam && ctx.cam.free; if (c) c.yaw = at.h; } } if (ctx.cam) { if (r.glide) ctx.cam.blend(r.glide); else ctx.cam.snap(); }
    RD.last = { low: r.low ?? null, nets: r.nets || [], log: r.log, longest: r.longest, frames: r.frames, prog: [r.prog0, ctx.renderer.info.programs ? ctx.renderer.info.programs.length : 0], swapProg: r.swapProg, mem: [r.mem0, Object.assign({}, ctx.renderer.info.memory)] }; const res = r.T < 0 && how !== "home" ? null : { how, secs: Math.round(r.secs), saw: r.saw, job: r.job || null, walk: r.walk || null, vayter: r.vayter || 0, souvenir: r.souvenir || null, landed: r.landed || null }; if (r.done) r.done(res, why);
}

// ── one frame of it: what happens ──
export const go = (r, p) => { r.phase = p; r.t = 0; };
function step(r, dt, P) {
    if (RD.on !== r) return false; r.t += dt; r.secs += dt; r.P = P; if (r.F && r.F.chatT < 20) r.F.chatT = 20; r.hushT = Math.max(0, r.hushT - dt); r.longest = Math.max(r.longest, dt); if (r.waits.length) r.waits.shift()(); if (r.broken) { finish(r, "abort", "broken"); return false; }
    // the ride's own seconds: they stand still while she isn't strapped in, and everybody's clock follows
    const wait = r.T < 0 && !r.strapped; r.T += dt; let still = wait && r.T >= -RIDE.hold; if (wait) r.T = Math.min(r.T, -RIDE.hold); else if (r.pace && r.T < T.wake) still = paced(r, dt);
    // while the count is held, liftoff moves along with the clock without a word to anybody; it is told once, when it runs again (or every few seconds while a strap takes its time)
    const now = ctx.space.clock.now(); if (still) { r.t0 = now - r.T; if (r.bk) r.bk.t0 = r.t0; r.held1 = true; if (wait && r.t0 - r.told > 8) book(r); } else if (r.held1) { r.held1 = false; if (r.T < T.gone) book(r); }
    const off = now - r.t0 - r.T; if (r.T < T.gone && Math.abs(off) > (r.T < 0 ? 1.2 : 3)) book(r); else if (r.T < 40) r.T += clamp(off, -0.2, 0.2) * dt * 0.8;
    up(r.T, r.pr); if (r.re) { const p = r.pr, e = r.re; p.flame = e.flame; p.shake = e.shake; p.white = 0; p.y = r.podY != null ? r.podY : 1e5; } net.watch(r, dt); if (RD.on !== r) return false; PH[r.phase](r, dt, P); if (RD.on !== r) return false; sound(r, dt); things(r, dt);
    if ((P.back || r.leave) && r.btnT) { r.leave = false; if (r.T < T.wake) { tz(r, L.tz.off, 3); finish(r, "off"); } else if (r.out && ctx.view && goHome(r) === false) r.leave = true; }      // (not from here: then as soon as it can)
    r.me.obj.visible = !!r.mine; return RD.on === r;
}
let clearLeft = () => {}; export const setClear = f => { clearLeft = f; };
const net = { watch() {}, rescue: r => finish(r, "abort") }; export const setNet = (watch, rescue) => { net.watch = watch; net.rescue = rescue; };
let goHome = r => finish(r, "home");
export const setHome = f => { goHome = f; };
/** The things in the room and who sits there. */
function things(r, dt) {
    if (!r.cab) return; if (!r.open && r.at) { r.act.update(dt, null); r.suit.hair(1, r.secs); return; } const c = r.cab, burn = r.T >= 0 && r.T < T.cut, w = r.T < T.cut || r.weight ? 1 : 0, j = calm() ? 0 : r.pr.shake; _v.set(0, 0, 0); if (w) { _v.set(0, -9.8 * (r.weight || 1) - (burn ? 9 * Math.min(1, r.T / 6) : 0), 0); if (!burn && r.T > 0 && !r.weight) _v.y = 0; if (j) _v.x += Math.sin(r.T * 31) * 9 * j, _v.z += Math.sin(r.T * 27 + 1) * 9 * j; }
    c.step(dt, _v); mate(r, dt); c.lamps[6] = 1.9; for (let i = 0; i < 6; i++) c.lamps[i] = (0.5 + 1.3 * (Math.sin(r.secs * (0.9 + i * 0.37) + i * 2) > 0.1 ? 1 : 0.12));
    if (r.act && r.seated) { const k = r.pr.flame && r.T > 0 ? r.pr.shake : 0; r.act.update(dt, null); if (r.floaty) r.suit.hair(sm(r.floaty / 3), r.secs); else r.suit.hair(-0.10 * clamp(r.T > 0 ? r.pr.flame * r.T / 8 : 0), r.secs); void k; }
}
/** What it sounds like is after/sound.js' business; how it feels in the hands is ours. */
function sound(r, dt) { const o = Hum.from(r); if (o.place === "lift" && r.phase !== "lift") o.high = 1; Hum.ride(dt, o); if (!r.re && r.T >= T.wake && r.T < T.cut) { if (!calm() && (r.rumT = (r.rumT || 0) - dt) < 0 && r.pr.shake > 0.05) { r.rumT = 0.16; rumble(r.pr.shake * 0.7, r.pr.shake * 0.4, 180); } } }
/** The first ten seconds up there: nothing makes a sound but her own breath. */
const early = r => r.T < T.cut + 10;

/** Before the picture, when the rocket stands where it stands: the room goes on it, the light comes into the room, the camera into its place. */
function frame(r, dt, cam) {
    if (RD.on !== r || !cam) return; const S = r.S, inSpace = !!(ctx.view && ctx.view.space); r.frames = (r.frames || 0) + 1;
    if (r.cab) {
        const H = r.hull || (S.ship && S.ship.capsule); if (!inSpace && H) { (r.hull ? r.pod.g : S.ship.obj).updateWorldMatrix(true, true); H.matrixWorld.decompose(r.cab.group.position, r.cab.group.quaternion, _s); r.cab.group.updateMatrixWorld(true); }
        light(r, inSpace); { const G = r.cab.glass, x = r.T; let w = r.whiteK != null ? r.whiteK : clamp(r.pr.white); if (r.whiteK == null && !r.re && x > 23 && x < 31) w = x < T.swap ? Math.max(w, 0.42 * sm((x - 23.8) / 1.9)) : x < T.cloud1 - 0.75 ? 1 : 1 - Math.pow(clamp((x - T.cloud1 + 0.75) / 0.55), 1.5); r.cov = w; G.uWhite.value = w; G.uGo.value = (G.uGo.value + (r.re ? -0.8 : 1) * dt * mix(1, 1.5, w)) % 400; } r.cab.group.visible = !!r.open;
    }
    veil(r, !inSpace && r.eyeIn && r.inside); country(r, inSpace, cam); r.lens.shake = r.shake != null ? r.shake : r.inside ? r.pr.shake + (r.T < T.cut ? 0.45 * (r.cov || 0) : 0) : 0; r.lens.step(dt); decent(r); r.lens.put(cam); if (r.skin) r.skin(cam);
    if (r.cab && r.open) {
        const d = _v.copy(cam.position).applyMatrix4(_m.copy(r.cab.group.matrixWorld).invert()).length(), inn = d < 3.62; r.eyeIn = inn; const H = r.hull || (S.ship && S.ship.capsule); if (H && !inSpace) H.visible = !inn; r.punch.visible = !inn && !inSpace && !r.hull; const near = r.hull && !inn ? clamp((d - 3.6) * 0.3, 0.05, 1) : inn || r.lens.frame === r.cab.group ? 0.05 : r.near0; if (Math.abs(cam.near - near) > 1e-4) { cam.near = near; cam.updateProjectionMatrix(); } r.cab.eye(cam); r.hl.uVR.value.copy(r.cab.L.uVR.value);
    } else if (!r.at && r.S.S) { eye(r.ol, cam, r.S.S.group); r.hl.uVR.value.copy(r.ol.uVR.value); }
    if (r.stn && r.stn.g.visible) { r.stn.eye(cam); if (r.at) { r.hl.uVR.value.copy(r.stn.L.uVR.value); if (Math.abs(cam.near - 0.05) > 1e-4) { cam.near = 0.05; cam.updateProjectionMatrix(); } } }
    if (r.ol && ((r.curt && r.curt.visible) || r.hull)) eye(r.ol, cam, r.S.S.group);
    if (r.head && r.her) { const b = r.her.bones && r.her.bones.Head; (b || r.her.obj).getWorldPosition(_v); if (!b) _v.y += 1.5; if (r.head.parent) r.head.parent.worldToLocal(_v); r.head.position.copy(_v); }
    if (inSpace) r.out.draw(cam, dt, r.vT || r.T);
}
/** Wherever the shot wants to be: never lower than her belt (her own eyes, and a picture from far away, don't count). */
const _h = new THREE.Vector3(), _hm = new THREE.Matrix4();
function decent(r) {
    if (!r.her || !r.her.obj.visible || !r.her.obj.parent || !r.lens.frame) return; const c = r.lens.c, F = r.lens.frame; r.her.obj.updateWorldMatrix(true, false); F.updateWorldMatrix(true, false); _hm.copy(F.matrixWorld).invert().multiply(r.her.obj.matrixWorld); _h.set(0, 0.86, 0).applyMatrix4(_hm); const d = _h.distanceTo(c); if (d > 6 || d < 0.7) return; const up = _h.y + 0.06 - c.y; if (up > 0) { c.y += up; if (r.lens.vc.y < 0) r.lens.vc.y = 0; } r.low = Math.min(r.low ?? 9, c.y - _h.y);
}
/** The rocket's own trail goes through the room (the puffs don't know there is one): not drawn while she looks out from inside. */
function veil(r, on) { const m = r.S.sky && r.S.sky.trail && r.S.sky.trail.mesh; if (m && !!r.veiled !== on) { r.veiled = on; m.layers.mask = on ? 0 : 1; } }
/** From the window of the Kneidel: the country under it instead of the haze. */
function country(r, inSpace, cam) {
    const q = r.land0; if (!q) return; const y = r.pr.y, k = r.inside && !inSpace && (r.eyeIn || r.hull) ? sm((y - 25) / 90) : 0; q.mesh.visible = k > 0.01; const G = ctx.world && ctx.world.ground; if (G) G.visible = k < 0.98 || !!r.hull; const far = k > 0.01 ? 16000 : r.far0; if (cam.far !== far) { cam.far = far; cam.updateProjectionMatrix(); } if (!q.mesh.visible) return;
    const L0 = ctx.lights, F = ctx.scene.fog, u = q.U; if (r.hull && F && F.isFog) { if (F.far !== r.fogF) { r.fog0 = [F.near, F.far]; } const w = 1 + 7 * sm(y / 300); F.near = r.fog0[0] * w; F.far = r.fogF = r.fog0[1] * w; } u.uK.value = k; if (F) u.uFog.value.copy(F.color); u.uSky.value.copy(L0.hemi.color); u.uSun.value.set(L0.sun.color.r, L0.sun.color.g, L0.sun.color.b).multiplyScalar(L0.sun.intensity * 0.24); u.uAmb.value.set(L0.hemi.color.r, L0.hemi.color.g, L0.hemi.color.b).multiplyScalar(L0.hemi.intensity * 0.16); u.uHaze.value = 2600 + y * 7; u.uEye.value.copy(cam.position); q.mesh.worldToLocal(u.uEye.value);
}
const E0 = new THREE.Vector3(), SKY = new THREE.Vector3(), SUN = new THREE.Vector3(), WHITE = new THREE.Vector3(0.95, 0.98, 1.0);
/** (On the way from blue to black the sun comes in at the front window and goes over her face.) What comes in at the windows. In the world from the world's own sun and sky, in the cloud from everywhere, up there from the sun and from Earth. */
function light(r, inSpace) {
    const U = r.cab.L, g = r.cab.group, w = clamp(r.cov || 0), gust = 0.80 + 0.30 * Math.sin(r.T * 7.1) * Math.sin(r.T * 4.3 + 1) + 0.12 * Math.sin(r.T * 17), sp = r.orb > 0 || inSpace, L0 = ctx.lights, fire = r.T < T.cut ? r.pr.flame : 0, wk = mix(1, 0.10, r.night) + 0; g.getWorldQuaternion(_q).invert();
    if (!inSpace) { _w.copy(L0.sun.position); if (L0.sun.target) _w.sub(L0.sun.target.position); _w.normalize(); SUN.set(L0.sun.color.r, L0.sun.color.g, L0.sun.color.b).multiplyScalar(L0.sun.intensity * 0.72 * clamp(_w.y * 8)); SKY.set(L0.hemi.color.r, L0.hemi.color.g, L0.hemi.color.b).multiplyScalar(L0.hemi.intensity * 0.42); }
    else { const s = r.out.st, d = s.day; _w.copy(s.sun); SUN.set(s.sunC.x, s.sunC.y, s.sunC.z).multiplyScalar(2.75 * s.sunK); SKY.set(0.58, 0.88, 1.42).multiplyScalar(0.06 + 1.0 * d); }
    r.sunR = (r.sunR || new THREE.Vector3()).copy(_w).applyQuaternion(_q); U.uRSun.value.copy(r.sunR); const on = r.phase === "climb" ? sm((r.T - 33.5) / 2.5) * (1 - sm((r.T - 43) / 3)) : 0; if (on > 0) { const q = (r.T - 39.5) / 9; U.uRSun.value.lerp(_v.set(0.62 + 0.75 * q, 0.36 - 0.30 * q, -3.9).normalize(), on).normalize(); } U.uRSunC.value.copy(SUN).multiplyScalar((1 - w) * (1 - w)); if (on > 0) { U.uRSunC.value.x *= 1 - 0.52 * on; U.uRSunC.value.y *= 1 - 0.60 * on; U.uRSunC.value.z *= 1 - 0.70 * on; } if (w > 0.25 && !calm()) { const q = (r.T * 0.95) % 1, k = Math.sin(Math.PI * q); if (w > 0.6) { U.uRSun.value.set(0.10 + 0.25 * Math.sin(Math.floor(r.T * 0.95) * 2.4), mix(0.85, -0.45, q), -1).normalize(); U.uRSunC.value.set(1, 1, 1).multiplyScalar(1.7 * wk * k * k * sm((w - 0.6) / 0.3)); } } E0.copy(SKY).lerp(_v.copy(WHITE).multiplyScalar(2.1 * wk * gust), w); U.uRWinC.value[0].copy(E0).multiplyScalar(1.15); U.uRWinC.value[1].copy(E0).multiplyScalar(0.6); U.uRWinC.value[2].copy(E0).multiplyScalar(inSpace ? mix(0.10, 1, w) : 0.8);
    U.uRAmb.value.set(0.25, 0.232, 0.215).addScaledVector(E0, 0.085 + 0.13 * w); const lamp = 1 - 0.35 * fire; U.uRLamp.value.set(1.25, 0.98, 0.64).multiplyScalar(lamp * (0.94 + 0.06 * Math.sin(r.secs * 19) * r.pr.shake) * (1 - 0.55 * on)); U.uRWinC.value[0].multiplyScalar(1 + 0.5 * on); const fl = fire * (0.8 + 0.2 * Math.sin(r.T * 41) * Math.sin(r.T * 27)); r.fk = clamp(1 - r.pr.y / 260) * fl;
    U.uRWinC.value[0].x += r.fk * 1.5; U.uRWinC.value[0].y += r.fk * 0.66; U.uRWinC.value[0].z += r.fk * 0.16; U.uRWinC.value[1].x += r.fk * 1.1; U.uRWinC.value[1].y += r.fk * 0.48; r.cab.glass.uWhiteK.value = wk * mix(1.25, 2.3, r.re ? 0.4 : sm((r.T - T.cloud0) / (T.cloud1 - 0.7 - T.cloud0))); if (r.heat) { U.uRWinC.value[0].set(2.6, 0.95, 0.25).multiplyScalar(r.heat); U.uRWinC.value[1].set(2.2, 0.75, 0.2).multiplyScalar(r.heat); }
    // under the open sky (the arm, the lift): the same function, open
    if (!inSpace) { const O = r.ol; O.uROpen.value = 1; if (!r.seated || r.hull) { _q.copy(r.S.S.group.quaternion).invert(); O.uRSun.value.copy(_w).applyQuaternion(_q); } O.uRSunC.value.copy(SUN).multiplyScalar(0.85); O.uRAmb.value.copy(SKY).multiplyScalar(1.1).addScalar(0.10); O.uREarth.value.copy(SKY).multiplyScalar(0.25); O.uRLamp.value.set(0.5, 0.38, 0.2).multiplyScalar(r.night); O.uRLampP.value.set(TW.x, 40, TW.z); }
    if (r.stn && r.stn.g.visible && inSpace) {
        const { L: A1, E: B1 } = r.stn, d = r.out.st.day; for (const u of [A1, B1]) { u.uRSun.value.copy(r.sunR); u.uRSunC.value.copy(SUN); } A1.uRWinC.value[0].copy(E0).multiplyScalar(1.7); A1.uRWinC.value[1].copy(E0).multiplyScalar(0.10); A1.uRWinC.value[2].copy(E0).multiplyScalar(0.12); A1.uRAmb.value.set(0.30, 0.27, 0.24).addScaledVector(E0, 0.10); A1.uRLamp.value.set(1.7, 1.25, 0.78);
        B1.uRSunC.value.multiplyScalar(0.92); B1.uREarth.value.copy(SKY).multiplyScalar(0.62); B1.uREarth.value.x += 0.075 * (1 - d); B1.uREarth.value.y += 0.055 * (1 - d); B1.uREarth.value.z += 0.045 * (1 - d); B1.uRAmb.value.set(0.050, 0.056, 0.078).multiplyScalar(1 + (1 - d)); B1.uRLamp.value.set(1.1, 0.80, 0.46).multiplyScalar(0.35 + 0.65 * (1 - d));
        if (r.at !== r.atWas) { r.atWas = r.at; r.atT = 0; } r.atT = (r.atT || 0) + 0.016; if (r.at) { under(r.hl, r.at === "out" ? B1 : A1, r.atT < 0.9 ? 0.07 : 1); return; } }
    under(r.hl, r.inside || r.lit ? U : r.ol, 1);
}

// ── the ride, part by part ──
const site = (r, x, y, z, out) => r.S.f.w(x, y, z, out);
const place = (r, p, x, y, z, yaw) => { site(r, x, y, z, p.obj.position); p.obj.rotation.set(0, r.S.f.h + yaw, 0); };
const cageY = r => r.S.S.lift.position.y + 0.14;
const PH = {
    /** Up the tower: she goes up, the road goes down. */
    lift(r, dt) {
        if (r.role === "stow") { r.skip = true; } const u = clamp((r.t - 0.9) / r.liftT), k = r.skip ? 1 : u < 0.12 ? u * u / 0.24 * 1.1363636 : u > 0.88 ? 1 - (1 - u) * (1 - u) / 0.24 * 1.1363636 : (0.06 + (u - 0.12)) * 1.1363636; ctx.space.site.lift(k); ctx.space.site.arm(1); if (r.S.S.lift) r.S.S.lift.position.y = PAD.y + 0.35 + k * (PAD.y + SHIP.armY - PAD.y - 0.35);
        const y = cageY(r), q = r.quick ? 0.55 : 1, t1 = 4.6 * q, t2 = t1 + 3.2; r.mine = !(r.dressed && r.t > t1 + 0.8); place(r, r.me, TW.x, y, TW.z, 0.35); r.me.update(dt, { idle: true }); if (r.her) { place(r, r.her, TW.x, y, TW.z, 0.35 - sm((r.t - r.liftT + 1) / 1.4) * 1.9); r.her.obj.visible = !r.mine; r.her.update(dt, {}); }
        if (r.curt) { const down = sm((r.t - t1) / 0.7), upk = r.dressed && r.cab ? sm((r.t - Math.max(t2, r.lateUp || 0)) / 0.35) : 0, c = r.curt, s = clamp(down - upk); c.visible = s > 0.01; c.position.set(TW.x, y + 2.5, TW.z); c.scale.set(1 + 0.03 * Math.sin(r.t * 17) * s, Math.max(0.01, s), 1 + 0.04 * Math.sin(r.t * 13 + 1) * s); if (r.t > t2 && !r.cab) r.lateUp = r.t + 0.1; if (down > 0.5) once(r, "cur", () => { Hum.whoosh(0.06, 0.4); }); if (r.t > t1 + 1.3) once(r, "nobody", () => say(r, r.curt, L.curtain, 1.8, 0.2)); if (upk > 0.05) once(r, "ding", () => { Hum.ding(0.12); Hum.whoosh(0.07, 0.3); rumble(0.2, 0.3, 90); }); if (upk >= 1) once(r, "dressed", () => lulu(r, one(L.dressed), 3)); }
        const a = sm(r.t / r.liftT), t = tall(); r.lens.in(r.S.S.group); r.lens.reach = [0.7, 0.4]; r.lens.hand(dt); r.lens.shot([TW.x + mix(1.7, 1.15, a), y + mix(1.75, 2.25, a), TW.z - (t ? 3.5 : 2.9)], [TW.x - 0.25, y + mix(1.05, 0.75, a), TW.z + 1.5], t ? 66 : 58, 6, r.t < 0.06);
        if (r.t > 1.2 && !r.quick) once(r, "l0", () => say(r, r.S.S.lift, L.lift[0], 3.2, 2.2)); if (r.t > r.liftT * 0.62) once(r, "l1", () => lulu(r, one(L.view), 3.2)); if (!r.quick && r.t > r.liftT * 0.82) once(r, "l2", () => { r.far = r.far || new THREE.Object3D(); r.far.position.set(TW.x - 0.8, y - 1.2, TW.z + 4); r.S.S.group.add(r.far); say(r, r.far, L.getzel, 2.2, 0); });
        door(r, L.out); if (r.t > r.liftT + 1.2 && r.ready && r.cab) { r.open = true; r.cab.swing(1); Hum.thunk(0.16); go(r, "arm"); r.x = TW.x; r.curt.visible = false; }
    },
    /** Over the arm, a hand on its side, and in. */
    arm(r, dt) {
        r.mine = false; const H0 = PAD.x + 3.98, y0 = PAD.y + SHIP.armY + 0.02, t = tall(), p = r.her; p.obj.visible = true; const walk = r.x > H0; if (walk) { r.x = Math.max(H0, r.x - 1.65 * dt * Math.min(1, r.t * 1.6)); place(r, p, r.x, mix(cageY(r), y0, clamp((TW.x - r.x) / 1.4)), TW.z, -Math.PI / 2); p.update(dt, { walk: 1.65 }); r.touch = 0; } else { r.touch += dt; place(r, p, H0, y0, TW.z, -Math.PI / 2); p.hand = { x: 0, y: 0, z: 0, w: sm(r.touch / 0.45) * sm((1.9 - r.touch) / 0.4) }; site(r, PAD.x + 3.42, y0 + 1.22, TW.z + 0.80, _v); Object.assign(p.hand, { x: _v.x, y: _v.y, z: _v.z, left: true }); p.update(dt, { idle: false }); if (r.touch > 0.5) once(r, "knock", () => { Hum.knock(0.2); rumble(0.15, 0.25, 70); lulu(r, one(L.touch), 2); }); }
        r.lens.in(r.S.S.group); r.lens.hand(dt); if (walk) r.lens.shot([r.x - 0.9, y0 + 1.75, TW.z - (t ? 5.0 : 4.2)], [r.x - 0.5, y0 + 1.0, TW.z], t ? 60 : 52, 2.0); else if (r.touch < 1.7) r.lens.shot([H0 + 0.7, y0 + 1.6, TW.z - (t ? 3.9 : 3.3)], [H0 - 0.35, y0 + 1.05, TW.z], t ? 58 : 50, 1.6); else r.lens.shot([H0 + (t ? 2.1 : 1.8), y0 + 1.62, TW.z - 0.62], [H0 - 1.2, y0 + 1.0, TW.z + 0.1], t ? 62 : 56, 2.6); r.S.ship.hatch(sm((r.touch - 1.9) / 1.0)); if (r.touch > 1.9) once(r, "open", () => { Hum.thunk(0.18); Hum.whoosh(0.05, 0.8); }); door(r, L.out);
        if (!walk && r.touch > 2.8) { p.hand = null; go(r, "enter"); }
    },
    enter(r, dt) {
        const p = r.her, WAY = [[3.98, 0], [2.6, 0], [1.25, -0.42], [-0.35, -0.62], [-SEAT.x, -0.42]], t = tall(); if (r.role === "stow" && !r.w) { r.open = true; } if (!r.w) { r.w = { i: 1, x: 3.98, z: 0, yaw: -Math.PI / 2, sit: 0 }; r.cab.group.updateMatrixWorld(true); }      // (her feet know the world's metres, so she walks in those and is given to the room when she sits)
        const G = r.cab.group;
        const w = r.w, q = WAY[Math.min(w.i, WAY.length - 1)], dx = q[0] - w.x, dz = q[1] - w.z, d = Math.hypot(dx, dz); if (w.i < WAY.length) { const v = 1.5 * dt; if (d < Math.max(0.05, v)) w.i++; else { w.x += dx / d * v; w.z += dz / d * v; const yaw = Math.atan2(dx, dz); w.yaw += Math.atan2(Math.sin(yaw - w.yaw), Math.cos(yaw - w.yaw)) * (1 - Math.exp(-dt * 7)); } p.obj.position.set(w.x, FLOOR + (w.x > 3 ? 0.02 : 0) + 0.10 * clamp(1 - Math.abs(w.x - 3.1) * 2), w.z).applyMatrix4(G.matrixWorld); p.obj.rotation.set(0, r.S.f.h + w.yaw, 0); p.update(dt, { walk: 1.5 }); if (w.x < 2.9) { r.inside = true; once(r, "in", () => { emit("space:inside", {}); lulu(r, L.inside, 2.6); }); } }
        else { if (p.obj.parent !== G) { G.add(p.obj); p.obj.position.set(w.x, FLOOR, w.z); p.obj.rotation.set(0, w.yaw, 0); } w.sit += dt; const u = sm(w.sit / 0.95); w.yaw += Math.atan2(Math.sin(Math.PI - w.yaw), Math.cos(Math.PI - w.yaw)) * (1 - Math.exp(-dt * 8)); p.obj.rotation.set(0, w.yaw, 0); p.obj.position.set(mix(w.x, SIT[0], u), mix(FLOOR, SIT[1], u), mix(w.z, SIT[2], u)); if (!r.seated) { r.seated = true; r.act.set("sit", 0, 40); r.act.snap(); r.act.stiff = 40; } }
        if (w.x < 2.0 && ((r.thru && r.lens.c.x < 2.6) || w.sit > 3)) { r.swing = Math.min(1, (r.swing || 0) + dt / 1.1); r.cab.swing(1 - sm(r.swing)); if (r.swing >= 1) r.S.ship.hatch(0); if (r.swing >= 1) once(r, "shut", () => { Hum.thunk(0.3); rumble(0.4, 0.5, 120); r.sealed = true; tz(r, one(L.tz.in), 3.4); }); }
        const c = r.lens.c; r.lens.in(r.cab.group); r.lens.reach = [0.45, 0.3]; r.lens.hand(dt); if (!r.eyeIn && !r.thru) { r.lens.shot([w.x < 2.6 ? 3.1 : 4.6, -0.42, -0.05], [w.x < 2.4 ? 0.4 : 1.6, -0.75, -0.3], t ? 66 : 60, 2.6); } else { r.thru = true; if (c.x > 2.7) r.lens.shot([2.2, -0.25, -0.35], [-0.4, -0.65, 0.1], t ? 70 : 62, 2.8); else { const Z = SHOT.straps(t); if (w.i < WAY.length) Z[1] = [w.x, -0.62, w.z]; r.lens.shot(...Z, 1.8); } } door(r, L.out);
        if (w.sit > 1.1 && r.sealed) go(r, "straps");
    },
    /** Three straps, by hand. The third one has opinions. */
    straps(r, dt, P) {
        const t = tall(), i = r.shut.findIndex(k => k < 1); r.lens.hand(dt); r.lens.shot(...SHOT.straps(t), 1.8); door(r, L.out);
        if (i >= 0 && r.t > 0.5) { const st = i === 2 && r.shut[2] >= 0.72; press(r, st ? L.stuck : L.strap); r.act.set("grip"); let k = r.shut[i]; if (st) { if (P.interact) { r.stuck++; r.yank = 1; Hum.thunk(0.1); rumble(0.3, 0.3, 70); if (r.stuck === 1) lulu(r, L.stuckWord, 2.2); if (r.stuck >= 3) k = 1; } } else { const was = k; if (P.interact) k += 0.16; if (input.interactHeld) { k += dt / 0.85; if ((r.zipT = (r.zipT || 0) - dt) < 0) { r.zipT = 0.075; Hum.zip(k); rumble(0.05, 0.12, 40); } } else if (k < 0.9 && !P.interact) k = Math.max(0, k - dt * 0.12); if (i === 2) k = Math.min(k, 0.72); void was; }
            if (k >= 1) { k = 1; Hum.buckle(1); rumble(0.5, 0.6, 90); r.click = 1; if (L.strapWords[i]) lulu(r, L.strapWords[i], 1.2); } r.shut[i] = k; r.nag = (r.nag || 0) + dt; if (r.nag > 16) { r.nag = -20; tz(r, L.tz.hold, 3); } }
        r.yank = Math.max(0, (r.yank || 0) - dt * 5); r.shut.forEach((k, j) => { r.cab.shut[j] = j === 2 && k < 1 && k > 0.7 ? 0.80 + 0.13 * r.yank : sm(k) * (k >= 1 ? 1 : 0.94); });
        const on = r.shut[0] < 1 ? -0.16 : r.shut[1] < 1 ? 0.16 : 0; r.act.add.Head = [0.22, 0, on]; r.act.add.UpperArmR = [-0.5 * (i >= 0 ? 1 : 0), 0.25]; if (i < 0) { press(r, ""); r.act.add = {}; r.act.set("sit"); r.strapped = true; if (r.T < -RIDE.hold - 0.3) { r.T = -RIDE.hold; book(r); } once(r, "ready", () => { tz(r, L.tz.ready, 2.6); lulu(r, null); }); go(r, "count"); }
    },
    /** Fourteen seconds. */
    count(r, dt) {
        const t = tall(), n = Math.ceil(-r.T); r.lens.hand(dt); r.lens.shot(...SHOT.count(t), 0.8); door(r, r.T < T.wake - 0.4 ? L.out : ""); r.act.look.x += ((r.T < -4.5 ? -0.08 : -0.02) - r.act.look.x) * Math.min(1, dt * 3); r.act.look.y = 0.10 * Math.sin(r.secs * 0.7);
        if (n <= 10 && n >= 5) once(r, "n" + n, () => { Hum.tick(false); tz(r, ["", "", "", "", "", "Five.", "Six.", "Seven.", "Eight.", "Nine.", "Ten."][n], 0.95); }); if (r.T > -4.05) once(r, "eat", () => { Hum.tick(true); tz(r, L.tz.four, 1.9); }); if (r.T > -2.1) once(r, "ate", () => lulu(r, one(L.tz.answer), 1.5)); if (r.T > -0.55) once(r, "go", () => tz(r, L.tz.go, 1.4));
        if (r.T > T.wake) once(r, "wake", () => { r.act.set("grip", 0, 60); rumble(0.6, 0.4, 500); Hum.keep(); }); if (r.T >= 0) go(r, "climb");
    },
    /** From the pad to the white, and out of it into the sun; blue, dark, black. */
    climb(r, dt) {
        const t = tall(), x = r.T; door(r, ""); r.lens.hand(dt); if (x > 1.2) once(r, "up", () => emit("space:up", {})); if (x > 4.5) once(r, "c0", () => lulu(r, one(L.climb), 2.6)); if (x > 25) once(r, "c1", () => lulu(r, L.cloud, 2.2)); if (x > 46) once(r, "c2", () => lulu(r, L.black, 2.6));
        const [s, w] = x < 10 ? [SHOT.face(t, x), 1.0] : !t ? [SHOT.beside(t), 0.9] : x < 12.4 ? [SHOT.beside(t), 1.6] : x < 32.5 ? [SHOT.glass(t), 1.4] : x < 34.6 ? [SHOT.beside(t), 1.6] : x < 44.5 ? [SHOT.light(t), 1.3] : x < 46.8 ? [SHOT.beside(t), 1.6] : [SHOT.glass(t), 1.3]; r.lens.shot(...s, w); if (x > 10.4) once(r, "brace", () => r.act.set("brace", 0, 30)); r.act.add.Head = [-0.10 * r.pr.shake, 0.05 * Math.sin(x * 23) * r.pr.shake * (calm() ? 0 : 1), 0]; r.act.look.x = 0; r.act.look.y = 0;
        if (x >= T.swap && !ctx.view) { if (r.ready >= 2 && r.out.st.ready) swap(r); else { r.whiteK = 1; r.T = Math.min(r.T, T.swap + 0.02); } }      // (the maps aren't here yet: the cloud lasts a little longer)
        if (ctx.view) { r.orb += dt; sky(r); r.out.room.rotation.x = -r.pr.pitch; r.whiteK = null; } if (x >= T.cut) { cutNow(r); go(r, "hush"); }
    },
    /** The engines stop. Two seconds of nothing at all. Then her breath, and a strap that gets up by itself. */
    hush(r, dt, P) {
        const t = tall(); orbit(r, dt); if (r.t < RIDE.silence) { r.lens.shot(...SHOT.glass(t), 1.1); r.act.add = {}; if (r.t > 0.45) { r.act.set("rise", 0.55, 2.6); r.cab.free.fill(sm((r.t - 0.45) / 2.6)); } return; } once(r, "hear", () => { r.sun.go = 1; A.holdAll(false); Hum.hear(); Hum.breath(0.07); }); if (r.t > 4.0) once(r, "arms", () => r.act.set("seat", 0.5, 4)); r.floaty = (r.floaty || 0) + dt;
        r.lens.hand(dt); r.lens.shot(...(r.two >= 2 ? SHOT.rise(t) : SHOT.wonder(t)), 0.85); const k = clamp((r.t - 3.4) / 2.4); r.cab.free.fill(Math.max(r.cab.free[0], sm((r.floaty + 1.5) / 3))); if (r.t > 3.4) { r.cab.shut[0] = 1 - sm(k); if (!early(r)) once(r, "free0", () => { Hum.buckle(0.35); }); r.act.look.y += (0.42 * (1 - sm((r.t - 7) / 2)) - r.act.look.y) * Math.min(1, dt * 2.2); r.act.look.x += (0.05 - r.act.look.x) * Math.min(1, dt * 2); } if (!early(r)) { once(r, "br2", () => Hum.breath(0.05)); if (r.t > 12) once(r, "ears", () => tz(r, L.tz.ears[0], 3.2)); }
        if (r.t > 5.4) { if (r.lap == null) { r.lap = 0; r.two = 1; } const q = r.two; press(r, q < 3 ? L.free : ""); if (P.interact) r.lap += 0.2; if (input.interactHeld) r.lap += dt / 0.6; if (q < 3) { r.act.add.Head = [0.20, 0, q === 1 ? 0.12 : 0]; r.cab.shut[q] = 1 - sm(r.lap) * 0.4; if (r.lap >= 1) { if (!early(r)) Hum.buckle(0.7); rumble(0.3, 0.4, 70); r.lap = 0; r.two++; r.open2 = r.open2 || {}; r.open2[q] = r.secs; } } for (const j in r.open2 || {}) r.cab.shut[j] = 0.6 * (1 - sm((r.secs - r.open2[j]) / 1.8)); if (r.two >= 3) { press(r, ""); r.act.add = {}; go(r, "drift"); r.from = r.her.obj.position.clone(); } }
    },
    /** Up out of the seat, round the pencil, to the glass. */
    drift(r, dt) {
        orbit(r, dt); r.floaty += dt; if (r.t > 0.5) once(r, "dusk", () => { if (r.night < 0.5) lulu(r, L.dusk, 2.2); }); const t = tall(), D = 6.2, u = clamp(r.t / D), G = SHOT.glued(t), a = r.from; r.cab.shut[1] = 0.6 * (1 - sm((r.secs - r.open2[1]) / 1.8)); r.cab.shut[2] = 0.6 * (1 - sm((r.secs - r.open2[2]) / 1.8)); const e = 1 - Math.pow(1 - u, 2.4), k = mix(u, e, 0.7) * sm(u * 5) ; const p = r.her.obj.position, w1 = 4 * k * (1 - k); p.set(mix(a.x, G.p[0], k) - 0.25 * w1, mix(a.y, G.p[1], k) + 0.55 * w1, mix(a.z, G.p[2], k)); r.her.obj.rotation.set(mix(0, G.r[0], k) - 0.55 * w1, Math.PI + mix(0, G.r[1], k) + 0.35 * w1, mix(0, G.r[2], k) + 0.22 * w1, "YXZ"); r.act.set(u < 0.12 ? "seat" : u < 0.6 ? "fly" : "look", 1, 5); r.act.look.x = 0.1 * w1; r.act.look.y = 0; r.lens.reach = [0.42, 0.30]; r.lens.lead = 0.35; r.lens.hand(dt); { const Z = u < 0.46 ? SHOT.rise(t) : SHOT.window(t); if (u < 0.46) Z[1] = [p.x + 0.10, p.y + 1.05, p.z - 0.25]; r.lens.shot(...Z, u < 0.46 ? 1.7 : 1.15); } if (u > 0.55 && !early(r)) once(r, "ears", () => tz(r, L.tz.ears[0], 3.2)); if (u > 0.62) once(r, "rail", () => { if (!early(r)) Hum.touch(0.15); rumble(0.05, 0.12, 50); }); if (u >= 1) { go(r, "window"); r.gp = p.clone(); r.gr = r.her.obj.rotation.clone(); r.orbWin = r.orb; }
    },
    /** Earth. Nothing on the screen, nothing to press. As long as she likes. */
    window(r, dt, P) {
        r.sun.run = true; orbit(r, dt); r.floaty += dt; const t = tall(), s = r.t; r.lens.reach = [0.55, 0.38]; r.lens.lead = 0.35; r.lens.hand(dt, 1, 0.10); r.lens.shot(...SHOT.window(t), 0.7); const b = calm() ? 0.3 : 1; r.her.obj.position.set(r.gp.x + 0.014 * b * Math.sin(s * 0.41), r.gp.y + 0.030 * b * Math.sin(s * 0.53), r.gp.z + 0.010 * b * Math.sin(s * 0.33 + 1)); r.her.obj.rotation.set(r.gr.x + 0.028 * b * Math.sin(s * 0.37 + 2), r.gr.y + 0.03 * b * Math.sin(s * 0.29), r.gr.z + 0.030 * b * Math.sin(s * 0.31 + 1), "YXZ"); r.act.look.y += (-r.lens.yaw * 0.5 - r.act.look.y) * Math.min(1, dt * 1.5); r.act.look.x += (0.04 - r.lens.pitch * 0.5 - r.act.look.x) * Math.min(1, dt * 1.5);
        document.body.classList.toggle("sp-bare", s < RIDE.prompt); if (s > RIDE.music) Hum.music(true, r.secs, 1); if (s > 5) once(r, "w1", () => lulu(r, L.first[0], 2.8)); if (s > 11.5) once(r, "tale", () => { const q = tale("lulu"); if (q) lulu(r, q, Math.max(3, 1 + q.length * 0.055)); }); if (s > 36) once(r, "w2", () => lulu(r, L.first[1], 3)); if (s > 50) once(r, "w3", () => lulu(r, L.first[2], 3.4)); r.winS = s;
        const B = document.body.classList; B.toggle("sp-soft", s > RIDE.prompt - 1); B.toggle("sp-tap", input.device === "touch"); B.toggle("sp-look", r.lens.idle < 1.6 || (r.sun.a > DAWN.up - 0.05 && r.sun.a < DAWN.up + 0.11)); if (s > RIDE.prompt) { press(r, L.on); door(r, L.home); if (P.interact || P.confirm) { press(r, ""); B.remove("sp-soft", "sp-look"); if (onward(r) === false) return; Hum.music(false); emit("space:window", { s: Math.round(s) }); r.saw.push("window"); } }
    },
};
let onward = r => goHome(r);
export const setOnward = f => { onward = f; };
export const phases = PH;
/** Where she is and where the sun is, now. */
export function sky(r, dt = 0) { const s = r.sun || (r.sun = { a: DAWN.day - 1.35 * r.night, v: 0, side: 0.62, go: 0, to: null, run: false }); sunStep(s, dt, r.rate || 1); r.out.at(r.orb, r.T, r.night, s.a, s.side); }
/** She is in orbit: Earth turns, the room leans the way it leans. */
export function orbit(r, dt) { r.orb += dt * Math.min(1.6, r.rate || 1); sky(r, dt); const pitch = r.lean != null ? r.lean : r.pr.pitch, k = Math.min(1, dt * 0.5); if (r.roll) r.out.room.rotation.x = -pitch - r.roll; else r.out.room.rotation.x += (-pitch - r.out.room.rotation.x) * k; const b = r.T - T.part; if (b >= 0 && b < 42) { once(r, "part", () => emit("space:part", {})); r.out.booster(r.S.ship, b); } }
/** ☁️ In the white: the same room, the same people, the same camera, in another scene. */
/** Everything of space is drawn once before it's needed, a piece a frame while she straps in: the frame that is drawn right after covers it. (A shader that is ready still costs a long frame the first time something is drawn with it: all of them at once stood in the cloud, at the change.) */
function rehearse(r) {
    if (r.reh === null || ctx.view || (r.phase !== "straps" && r.phase !== "count") || r.T > -1 || r.ready < 2 || !r.out.st.ready || (r.rehN = (r.rehN || 0) + 1) % 2) return;
    const sc = r.out.scene; if (!r.reh) { r.reh = []; sc.traverse(m => { if (m.isMesh || m.isPoints || m.isSprite) r.reh.push(m); }); } const m = r.reh.shift(); if (!m) { r.reh = null; return; }
    const was = [], sm0 = ctx.renderer.shadowMap.needsUpdate, cull = m.frustumCulled, up = new Set([sc]); for (let o = m; o; o = o.parent) up.add(o);
    sc.traverse(o => { if (o.isLight) return; const on = up.has(o); if (o.visible !== on && (on || o.isMesh || o.isPoints || o.isSprite)) { was.push(o); o.visible = on; } }); m.frustumCulled = false;
    try { ctx.view = { space: true, scene: sc, camera: ctx.camera }; ctx.repaint(); } finally { ctx.view = null; m.frustumCulled = cull; for (const o of was) o.visible = !o.visible; ctx.renderer.shadowMap.needsUpdate = sm0; }
}
function swap(r) {
    const P0 = ctx.renderer.info.programs ? ctx.renderer.info.programs.length : 0; r.out.room.rotation.x = -r.pr.pitch; r.orb = 0.01; sky(r); const g = r.cab.group; g.position.set(0, 0, 0); g.quaternion.identity(); r.out.room.add(g); r.punch.visible = false; if (r.S.ship) r.S.ship.capsule.visible = true; Hum.hush();
    ctx.view = { space: true, scene: r.out.scene, camera: ctx.camera, frame: () => {} }; r.exp = ctx.renderer.toneMappingExposure; r.swapProg = [P0, 0]; emit("space:orbit", {}); }
function cutNow(r) { Hum.cut(); r.cab.pencil.v.set(0.10, 0.34, 0.12); r.hushT = RIDE.silence; if (ctx.foot.clearSay) { ctx.foot.clearSay(r.head); ctx.foot.clearSay(r.cab.speaker); } setTimeout(() => { if (RD.on === r && r.phase === "hush" && r.t < RIDE.silence) A.holdAll(true); }, 40); r.swapProg[1] = ctx.renderer.info.programs ? ctx.renderer.info.programs.length : 0; }

/** The shots inside, in the room's metres: [from, to, how wide]. t = a phone held upright */
