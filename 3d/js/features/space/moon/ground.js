// features/space/moon/ground.js: 🌕👣 on the ground up there: she walks, she jumps, the camera goes with her, her prints stay. The ride hands her over with begin(r, at?) and gets her back with end(r).
//  What there is to DO is there.js' (setThere: its step() every frame, words() for what the hand offers); what the place looks like is ground-scene.js; how a body moves at a sixth of its weight is ground-walk.js.
//  r.moon.me = { x, y, z, yaw, air } every frame · r.moon.hold = somebody else has her now (nothing here moves, turns or poses her; hold.cam = { from, look, fov, rate }: the camera goes there) · r.moon.G = the ground.
import * as THREE from "three";
import { ctx, css } from "../../../core/ctx.js";
import { input, rumble } from "../../../input.js";
import { save3d, saveSoon } from "../../../core/save.js";
import { all } from "../orbit/steps.js";
import { calm } from "../orbit/lens.js";
import { door, go, lulu, phases as PH, press, tall } from "../orbit/trip.js";
import { homeNow } from "../orbit/home.js";
import * as Hum from "../after/sound.js";
import { LOW, SPOT } from "./moon-data.js";
import { L, WALK } from "./ground-data.js";
import { scenery } from "./ground-scene.js";
import { Stepper, Walker } from "./ground-walk.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, sm = u => { u = clamp(u); return u * u * (3 - 2 * u); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), S = () => (ctx.space && ctx.space.moon && ctx.space.moon.S) || {}, V3 = THREE.Vector3, _near = [];
css("spaceMoon", `body.sp-ride.sp-moon #footPad { display: flex !important; } body.sp-moon #tRoll { display: none !important; } body.sp-moon.sp-held #footPad, body.sp-moon.sp-held #stickZone { display: none !important; }`);

let There = null;
/** there.js, or anything with step(r, dt, P) and words(r) (all.js puts it here; without it there is just the walking) */
export const setThere = m => { There = m; };
/** → a generator (steps.js › slow). { tier, small, scene }: small = the light one for a picture somewhere else; it has no prints of hers in it (prints.load(str) puts some there) */
export function groundSteps(o = {}) { return scenery(Object.assign({ prints: o.small ? "" : S().prints || "" }, o)); }

/** She stands on it. at = { x, z, yaw } (none: at the foot of the ladder). r.moon.G must be there (or is made at once). The ladder, the ship's own place: F's */
export function begin(r, at = null) {
    const M = r.moon || (r.moon = {}), first = !M.G; if (first) { M.G = all(groundSteps({ tier: (ctx.gfx && ctx.gfx.tier) || "medium", scene: r.out && r.out.scene })); r.trash.push(M.G); } const G = M.G; if (r.out && G.obj.parent !== r.out.scene) r.out.scene.add(G.obj);
    if (!M.net) { M.net = { dispose: () => end(r, true) }; r.trash.unshift(M.net); }      // (the ride is cut off while she walks: her last prints are saved too, and the page is as it was)
    if (M.on) end(r); M.on = true; G.glow(1); r.open = r.seated = r.inside = r.eyeIn = false; r.at = "out"; r.vac = 1; r.hold = null; press(r, ""); M.hold = null; M.leaving = 0; M.t = 0; M.hair = 0;
    const W = M.W = new Walker(G, at || {}, (w, k) => hear(r, w, k)), o = r.her.obj; M.was = { act: r.act, hair: r.suit && r.suit.hair, draw: r.out && r.out.draw, skin: r.skin }; G.obj.add(o); o.visible = true; o.scale.setScalar(1); if (r.suit) { r.suit.out(true); r.suit.hair = (k, t) => M.was.hair.call(r.suit, M.hair, t); }
    r.act.add = {}; r.act = M.act = new Stepper(r.her, 1); M.act.W = W; put(r); G.cast(o, "her"); if (r.out) r.out.draw = cam => { const dt = M.dt || 0; M.dt = 0; G.look({ camera: cam, dt, earth: r.out.earth, sky: r.out.sky, renderer: ctx.renderer }); };
    r.skin = cam => { const a = r.hl, b = G.L; for (const k in b) if (a[k] && a[k].value != null) { const v = a[k].value, w = b[k].value; if (v.copy) v.copy(w); else if (!Array.isArray(v)) a[k].value = w; } if (M.was.skin) M.was.skin(cam); }; if (r.lens) { M.near = ctx.camera.near; ctx.camera.near = 0.12; ctx.camera.updateProjectionMatrix(); }
    M.cam = { yaw: at ? W.yaw : Math.atan2(G.sky.earth.dir[0], G.sky.earth.dir[2]) + 0.2, p: 0.13, ty: 0, tp: 0, idle: 9, dist: 0, h: new V3(W.x, W.y, W.z), v: 0, mix: r.lens && r.lens.frame ? 0 : 1, c0: new V3(), l0: new V3(), room: 9 }; M.cam.ty = M.cam.yaw; M.cam.tp = M.cam.p; if (r.lens) { r.lens.in(G.obj); blend(r); r.lens.ty = r.lens.tp = r.lens.yaw = r.lens.pitch = r.lens.lead = 0; r.lens.troll = 0; } document.body.classList.add("sp-moon", "sp-steer"); me(r); if (!at) S().at = null; go(r, "m_walk"); if (There && There.start) There.start(r); return G;
}
/** Everything as it was: her own actor, her hair, the view. Her place in the scene is whoever's comes next. cut = the ride broke off: she hasn't gone home, so there.js isn't told that she has */
export function end(r, cut = false) {
    const M = r.moon; if (!M || !M.on) return; if (There && There.stop && !cut) There.stop(r); keep(r); M.on = false; M.hold = null; press(r, ""); door(r, ""); document.body.classList.remove("sp-moon", "sp-steer", "sp-held"); M.G.cast(r.her.obj, false); M.G.glow(0); const o = M.act, R = r.her.rig; if (R && r.her.rigBase) { R.position.copy(r.her.rigBase); R.quaternion.identity(); } void o; r.act = M.was.act; r.act.snap(); if (r.suit) r.suit.hair = M.was.hair; if (r.out) r.out.draw = M.was.draw; r.skin = M.was.skin; if (M.near) { ctx.camera.near = M.near; ctx.camera.updateProjectionMatrix(); } r.at = null;
}
const me = r => { const M = r.moon, W = M.W, m = M.me || (M.me = {}); m.x = W.x; m.y = W.y; m.z = W.z; m.yaw = W.yaw; m.air = W.air ? W.high : 0; return m; };
const put = r => { const W = r.moon.W, o = r.her.obj; o.position.set(W.x, W.y, W.z); o.rotation.set(0, W.yaw, 0); };
/** Into the save: her prints, and where she stands */
function keep(r) { const M = r.moon, s = S(), W = M.W; if (M.ver !== M.G.prints.ver) { M.ver = M.G.prints.ver; s.prints = M.G.prints.save(); } if (!W.air) s.at = [+W.x.toFixed(1), +W.z.toFixed(1), +W.yaw.toFixed(2)]; saveSoon(); }

/** No air, no sound: what is heard comes up through her boots, and is her own breath */
function hear(r, what, k) {
    const M = r.moon; if (what === "step") Hum.touch(0.10 + 0.22 * k); else if (what === "jump") { Hum.whoosh(0.022 + 0.02 * k, 0.4); rumble(0.15 + 0.2 * k, 0.3, 70); } else if (what === "land") { Hum.touch(0.35 + 0.6 * k); rumble(0.35 + 0.6 * k, 0.25 + 0.3 * k, 90 + 130 * k); M.kick = calm() ? 0 : k; if (k > 0.7) M.puff = 0.35; }
    else if (what === "edge" && !(M.edgeT > 0)) { M.edgeT = 14; lulu(r, L.edge[(M.edgeN = (M.edgeN || 0) + 1) % L.edge.length], 3); }
}

// ── the camera ──
function blend(r) { const c = r.moon.cam, l = r.lens; c.mix = 0; c.c0.copy(l.c); c.l0.copy(l.l); c.f0 = l.fov; }
function camera(r, dt, mx, my) {
    const M = r.moon, W = M.W, G = M.G, c = M.cam, l = r.lens; if (!l) return; const T = tall(), H = M.hold;
    if (H && H.cam) { const q = H.cam; l.shot(q.from.toArray ? q.from.toArray() : q.from, q.look.toArray ? q.look.toArray() : q.look, q.fov || (T ? 66 : 56), q.rate || 1.8); M.held = true; return; } if (M.held) { M.held = false; c.h.set(W.x, W.y, W.z); c.yaw = c.ty = Math.atan2(l.l.x - l.c.x, l.l.z - l.c.z); blend(r); }
    const inv = save3d.settings && save3d.settings.invertLook ? -1 : 1, dx = input.lookDX || 0, dy = input.lookDY || 0, sx = input.lookX || 0, sy = input.lookY || 0; if (dx || dy || Math.abs(sx) > 0.05 || Math.abs(sy) > 0.05) c.idle = 0; else c.idle += dt;
    c.ty += dx * 2.1 - sx * dt * 2.3; c.tp = clamp(c.tp - dy * 1.5 + sy * dt * 1.5 * inv, -0.42, 1.05); if (r.P && r.P.recentre) { c.ty = c.yaw + turn(c.yaw, W.yaw); c.tp = 0.13; }
    // by itself it comes round behind her while she goes somewhere, slowly, and never when she comes toward it
    if (c.idle > 1.4 && W.sp > 0.8) { const d = turn(c.ty, Math.atan2(W.vx, W.vz)); if (Math.abs(d) < 2.3) c.ty += clamp(d, -0.9, 0.9) * Math.min(1, dt * 0.75 * clamp(c.idle - 1.4) * clamp(W.sp / 2.5)); if (c.idle > 3) c.tp += (0.13 - c.tp) * Math.min(1, dt * 0.35); } void mx; void my;
    const e = 1 - Math.exp(-dt * 13); c.yaw += (c.ty - c.yaw) * e; c.p += (c.tp - c.p) * e; const eh = 1 - Math.exp(-dt * 9), hx = W.x + W.vx * 0.10, hz = W.z + W.vz * 0.10; c.h.x += (hx - c.h.x) * eh; c.h.z += (hz - c.h.z) * eh; const ev = 1 - Math.exp(-dt * (W.air && W.leap ? 7 : 5)); c.h.y += (W.y - c.h.y) * ev; if (c.h.y < W.y - 0.42) c.h.y = W.y - 0.42;
    const up = clamp((W.high || 0) / 7), want = (T ? 4.5 : 3.5) + 0.5 * clamp(W.sp / LOW.lope) + (W.leap ? 2.0 * sm(up * 1.5) : 0); c.dist += ((c.dist ? want : want) - c.dist) * (c.dist ? 1 - Math.exp(-dt * 2.2) : 1); const el = Math.max(c.p + 0.22 * sm(up * 1.4) * (W.leap ? 1 : 0), 0.0), s = Math.sin(c.yaw), k = Math.cos(c.yaw), ce = Math.cos(el), se = Math.sin(el), tx = c.h.x, ty = c.h.y + 1.30, tz = c.h.z;
    // nothing between them: hill, boulder, ship
    let free = c.dist; for (let i = 1; i <= 9; i++) { const d = c.dist * i / 9, x = tx - s * ce * d, z = tz - k * ce * d, y = ty + se * d; let bad = y < G.h(x, z) + 0.32; if (!bad) for (const b of G.near(x, z, 1.5, _near)) if (b.r > 0.45 && y < b.top + 0.25 && Math.hypot(x - b.x, z - b.z) < b.r + 0.28) bad = true; if (!bad && G.ship && y < 9 && Math.hypot(x - SPOT.pod.x, z - SPOT.pod.z) < SPOT.pod.r + 0.35) bad = true; if (bad) { free = Math.max(1.05, d - c.dist / 9); break; } }
    c.room += (free - c.room) * (free < c.room ? 1 - Math.exp(-dt * 16) : 1 - Math.exp(-dt * 2.4)); const d = Math.min(c.dist, c.room), look = c.p + 0.10 * up, cx = tx - s * ce * d, cz = tz - k * ce * d; let cy = ty + se * d; cy = Math.max(cy, W.y + WALK.belt + 0.08, G.h(cx, cz) + 0.32); if (M.kick > 0) M.kick = Math.max(0, M.kick - dt * 3.4); cy -= 0.07 * (M.kick || 0) * Math.sin((M.kick || 0) * 3.1);
    const cl = Math.cos(look), D = Math.max(d, 1.5), lx = cx + s * cl * D, lz = cz + k * cl * D, ly = cy - Math.sin(look) * D - 0.02, fov = (T ? 68 : 60) + 5 * up * (W.leap ? 1 : 0); c.mix = Math.min(1, c.mix + dt / 1.5); const u = sm(c.mix); if (u < 1) l.shot([mix(c.c0.x, cx, u), mix(c.c0.y, cy, u), mix(c.c0.z, cz, u)], [mix(c.l0.x, lx, u), mix(c.l0.y, ly, u), mix(c.l0.z, lz, u)], mix(c.f0 || fov, fov, u), 9, true); else l.shot([cx, cy, cz], [lx, ly, lz], fov, 9, true);
}

/** The ground itself: her, the camera, what there is to do. There is no longest time: the way home is one press, always */
PH.m_walk = (r, dt, P) => {
    const M = r.moon, W = M.W, G = M.G; M.t += dt; M.dt = (M.dt || 0) + dt; M.edgeT = Math.max(0, (M.edgeT || 0) - dt); r.floaty = 1; if (r.suit && !(r.suit.kit && r.suit.kit.visible)) { r.suit.out(true); M.G.cast(r.her.obj, "her"); } const H = M.hold; document.body.classList.toggle("sp-held", !!H);
    if ((P.back || r.leave) && !(H && H.card)) { r.leave = false; P.back = false; if (!H) M.leaving = M.leaving ? 0 : 0.001; }
    let mx = 0, mz = 0, jump = false, held = false; const c = M.cam, ix = P.moveX != null ? P.moveX : input.moveX || 0, iy = P.moveY != null ? P.moveY : input.moveY || 0;
    if (!H) {
        const f = -iy, s = Math.sin(c.yaw), k = Math.cos(c.yaw); mx = s * f - k * ix; mz = k * f + s * ix; jump = !!P.jump; held = !!(P.jumpHeld ?? input.jumpHeld); if (M.leaving) { if (Math.hypot(ix, iy) > 0.5 && M.leaving > 0.6) M.leaving = 0; else { [mx, mz] = homeward(M, W); jump = held = false; M.leaving += dt; } }
        if (M.wasHeld) { const o = r.her.obj; W.place(o.position.x, o.position.z, o.rotation.y); M.wasHeld = false; M.act.free = false; M.act.set("moon"); } W.step(dt, mx, mz, jump, held); put(r);
        if (M.puff > 0 && (M.puff -= dt) <= 0) Hum.breath(0.05); if (W.jumps > 2 && !M.said1 && W.air && W.high > 2.5 && !There) { M.said1 = 1; lulu(r, L.jump[0], 2); }
    } else { M.wasHeld = true; M.act.free = true; W.x = r.her.obj.position.x; W.y = r.her.obj.position.y; W.z = r.her.obj.position.z; W.yaw = r.her.obj.rotation.y; W.vx = W.vz = W.vy = W.sp = 0; W.air = false; W.high = 0; }
    me(r); M.hair += ((W.air ? clamp(0.16 - W.vy * 0.05, 0.02, 0.45) : 0.05) - M.hair) * Math.min(1, dt * 3); if ((M.keepT = (M.keepT || 0) + dt) > 2) { M.keepT = 0; keep(r); }
    if (There && There.step) There.step(r, dt, P); if (!M.on) return; camera(r, dt, mx, mz); const w = !M.hold && !M.leaving && There && There.words ? There.words(r) : M.hold ? null : ""; if (w !== null) press(r, w || ""); door(r, M.hold ? "" : L.home);
    if (M.leaving && !M.hold && (Math.hypot(W.x - SPOT.out.x, W.z - SPOT.out.z) < 0.8 || M.leaving > 16) && !W.air) { end(r); G.glow(1); go(r, "m_in"); }
};
/** Where to, on her own, round the ship */
function homeward(M, W) { const dx = SPOT.out.x - W.x, dz = SPOT.out.z - W.z, d = Math.hypot(dx, dz) || 1; let x = dx / d, z = dz / d; if (M.G.ship) { const a = W.x - SPOT.pod.x, b = W.z - SPOT.pod.z, q = Math.hypot(a, b), t = -(a * x + b * z); if (q < SPOT.pod.r + 5 && t > 0 && t < d) { const s = Math.abs(a * z - b * x); if (s < SPOT.pod.r + 0.8) { const g = Math.sign(a * z - b * x) || 1, w = clamp(1.4 - s / (SPOT.pod.r + 0.8)); x += z * g * w * 1.3; z -= dx / d * g * w * 1.3; } } }
    for (const b of M.G.near(W.x + x * 1.5, W.z + z * 1.5, 2, _near)) if (b.r > 0.35) { const a = W.x - b.x, q = W.z - b.z, l = Math.hypot(a, q) || 1; x += a / l * 0.6; z += q / l * 0.6; } const l = Math.hypot(x, z) || 1, k = clamp(d / 2.2, 0.35, 1); return [x / l * k, z / l * k]; }
/** Back up the ladder is the flight's (far.js puts its own m_in here); without it, straight into the way home. (The hard light stays on for it, G.glow(1): it takes it down as the lens goes in at the window) */
if (!PH.m_in) PH.m_in = r => { if (r.moon && r.moon.G) r.moon.G.glow(0); homeNow(r); };
/** Tests and pictures only: onto the ground from wherever the ride is, with nothing of the flight */
export function drop(r, at = null) { if (!ctx.view) { ctx.view = { space: true, scene: r.out.scene, camera: ctx.camera, frame: () => {} }; r.exp = ctx.renderer.toneMappingExposure; } r.T = Math.max(r.T, 4000); r.strapped = true; r.curt.visible = false; r.cab.group.visible = false; r.punch.visible = false; r.whiteK = 0; r.t = 0; if (r.lens) { r.lens.first = true; } const G = begin(r, at); r.moon.cam.mix = 1; return G; }
