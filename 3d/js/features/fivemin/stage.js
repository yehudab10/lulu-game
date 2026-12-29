// features/fivemin/stage.js — WHAT A CHAPTER CAN ASK OF THE WORLD: set a beat up from nothing (setup), questions (COND), deeds (ACT). The words and the order are in ch1.js.
import * as THREE from "three";
import { ctx, hook, on, setState, wrapAngle } from "../../core/ctx.js";
import { startRun } from "../../core/driving.js";
import { input, glyph, rumble } from "../../input.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { LAP, HALF_ROAD } from "../../world.js";
import * as talk from "./talk.js";
import { facts, S } from "./state.js";
import { DO } from "./lines.js";
import * as P from "./props.js";
import { tower, enterTower } from "./tower.js";

/** The light's place on the lap she plays (the sea is drawn only here), where the car stops for it, the board Midwood sees, the tree on the way ahead. */
export const AT = { light: 15080, d: 40, park: 15066, board: 15520, walk: 17560, start: 19180, tree: 19640 };
const W = { on: false, night: false, load: null, straps: 2, mirel: null, mode: "", lit: false, flash: 6, lag: 0, tail: 0, fade: 0, film: null, t: 0, honk: 0, things: [] };
export const world = W;
const _p = {}, _v = new THREE.Vector3(), road = () => ctx.world.highway;
const at = (s, d) => { const p = road().point(s, d, {}); return new THREE.Vector3(p.x, 0, p.z).setComponent(1, 0); };
const hAt = s => road().at(s, _p).h;
const onFoot = () => ctx.state === "footRun" && ctx.foot && ctx.foot.active;
const her = () => (onFoot() ? ctx.foot.pos : ctx.car.pos);
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ── the white / black over everything ──
let veil = null;
export function fade(to, sec = 1, col = "#000") {
    if (!veil) { veil = document.createElement("div"); veil.id = "smVeil"; veil.style.cssText = "position:fixed;inset:0;pointer-events:none;opacity:0;z-index:25"; document.body.appendChild(veil); }
    veil.style.background = col; const from = +veil.style.opacity || 0; let t = 0; if (sec <= 0) { veil.style.opacity = to; return Promise.resolve(); }
    return new Promise(res => { W.fades = { step(dt) { t += dt; const k = Math.min(1, t / sec); veil.style.opacity = from + (to - from) * k; if (k >= 1) { W.fades = null; res(); } } }; });
}

// ── things in the world ──
const put = (id, make, s, d, turn = 0, y = 0) => { drop(id); const g = make(), p = at(s, d); g.position.set(p.x, y, p.z); g.rotation.y = hAt(s) + turn; g.userData.sm = id; ctx.scene.add(g); W.things.push(g); return g; };
const drop = id => { for (const g of W.things.filter(q => q.userData.sm === id)) { ctx.scene.remove(g); g.traverse(o => { if (o.isMesh && !o.userData.shared) { o.geometry.dispose(); } }); W.things.splice(W.things.indexOf(g), 1); } };
const thing = id => W.things.find(q => q.userData.sm === id);
export function clear() { for (const g of [...W.things]) drop(g.userData.sm); loadOff(); mirelTo("none"); if (veil) veil.style.opacity = 0; W.fades = null; W.film = null; W.night = W.on = W.lit = false; H.prompt(""); for (const f of W.off || []) f(); W.off = []; }

// ── the load on the trunk ──
function loadOn() {
    if (W.load) return; const g = new THREE.Group(), b = P.bulb(); b.scale.setScalar(0.92); g.add(b); g.add(P.box(1.0, 0.1, 0.8, "#8a6a42", 0, -0.02, 0));
    W.straps = 2; for (let i = 0; i < 2; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.026, 6, 30, Math.PI), P.M("#c8372f")); s.rotation.y = i ? 0.75 : -0.75; s.scale.set(1, 2.35, 1); s.name = "strap" + i; g.add(s); }
    g.position.set(0, 0.98, -1.5); W.load = g; ctx.car.tilt.add(g);
}
function loadOff() { if (W.load) { W.load.removeFromParent(); W.load = null; } }

// ── Mirel ──
/** where: "walk" (along the white line toward Midwood) | "wait" | "car" | "stand" (by the car, face up) | "far" (out on the road) | "none" */
export function mirelTo(where, o = {}) {
    if (where === "none") { if (W.mirel) { W.mirel.obj.removeFromParent(); if (ctx.car.attached && ctx.car.attached.passenger === W.seat) ctx.car.attach("passenger", null); } W.mode = "none"; return; }
    const m = W.mirel || (W.mirel = P.mirel()), ob = m.obj; ob.removeFromParent(); if (ctx.car.attached && ctx.car.attached.passenger === W.seat) ctx.car.attach("passenger", null);
    W.mode = where; m.pose5(where === "car"); ob.scale.setScalar(where === "car" ? 0.84 : 0.95);
    if (where === "car") { W.seat = W.seat || new THREE.Group(); W.seat.add(ob); ob.position.set(0, -0.33, 0.02); ob.rotation.set(0, 0, 0); ctx.car.attach("passenger", W.seat); return; }
    ctx.scene.add(ob); const p = o.at || (where === "far" ? at(AT.light + 75, -8.2) : at(o.s || AT.walk, o.d != null ? o.d : -8.7)); ob.position.set(p.x, 0.03, p.z); ob.rotation.set(0, o.h != null ? o.h : hAt(AT.walk), 0); W.ms = o.s || AT.walk;
}
const besideCar = side => { const c = ctx.car, x = -Math.cos(c.h), z = Math.sin(c.h); return new THREE.Vector3(c.pos.x + x * side, 0, c.pos.z + z * side); };
function mirelTick(dt) {
    const m = W.mirel; if (!m || W.mode === "none") return; const o = m.obj, me = talk.speaking() === "mirel", c = ctx.car;
    if (W.mode === "walk") { W.ms += 0.95 * dt; const p = at(W.ms, -8.7); o.position.set(p.x, 0.03, p.z); o.rotation.y = hAt(W.ms); m.update(dt, { walk: 0.95 }); return; }
    if (W.mode === "path") {        // she goes round to a place, then `then`
        const g = W.path[0], dx = g.x - o.position.x, dz = g.z - o.position.z, d = Math.hypot(dx, dz), s = Math.min(d, 1.35 * dt); if (d > 1e-3) { o.position.x += dx / d * s; o.position.z += dz / d * s; m.face(g.x, g.z, dt, 6); }
        m.update(dt, { walk: 1.35 }); if (d < 0.06) { W.path.shift(); if (!W.path.length) { const f = W.then; W.mode = "wait"; if (f) f(); } } return;
    }
    if (W.mode === "car") { const wipe = W.wipe > 0; if (wipe) W.wipe -= dt; m.update(dt, { sit: true, talk: me, point: false }); if (wipe && !W.wiped) { W.wiped = true; m.act("wipe"); } if (!wipe) W.wiped = false; return; }
    if (W.mode === "stand") { m.face(W.lampAt.x, W.lampAt.z, dt, 3); m.update(dt, { talk: me }); if (m.look) m.look(W.lampAt.x, 26, W.lampAt.z); return; }
    const h = her(); m.face(h.x, h.z, dt, 4); m.update(dt, { talk: me });
}

// ── every frame ──
hook("tick", dt => {
    if (!W.on) return; if (ctx.paused) return; const G = ctx.G; W.t += dt;
    if (G) { G.hearts = G.maxHearts; G.noPullOver = false; } if (W.fades) W.fades.step(dt); mirelTick(dt); if (W.film) W.film.t += dt;
    if (W.night) { if ((W.flash -= dt) < 0) { W.flash = 11 + Math.random() * 15; if (ctx.state !== "smTower") try { ctx.atmos.debug.strike(); } catch (e) { /* no sky */ } } }
    if (W.lift) W.lift(dt);
    if (W.run) W.run.tick(dt);
});
hook("controls", (ctl, dt) => {
    if (!W.on) return; if (W.hold) { ctl.throttle = 0; ctl.brake = 1; ctl.hold = true; }
    if (!W.load) return; W.lag += (ctl.steer - W.lag) * Math.min(1, dt * 3.4); W.tail += (W.lag - W.tail) * Math.min(1, dt * 1.7); ctl.steer = Math.max(-1, Math.min(1, W.lag * 1.12 - W.tail * 0.24)); ctl.throttle *= 0.86; ctl.brake *= 0.82;      // (heavy behind: it answers late and swings on)
    W.load.rotation.z = (W.lag - W.tail) * 0.09; W.load.rotation.x = Math.max(-0.05, Math.min(0.05, (ctx.car.accelLong || 0) * 0.004));
});
hook("damage", () => (W.on ? false : undefined), 100);
hook("prerender", () => {
    if (!W.on) return; const L = ctx.landmarks && ctx.landmarks.debug.LIVE.get("lighthouse"); if (!L) return;
    if (L.sm !== W.lit) { L.sm = W.lit; L.group.traverse(o => { if (o.name === "landmark-lit") o.visible = W.lit; }); }
    if (!W.night) return; L.beam.visible = W.lit; if (W.lit) { L.beam.material.opacity = 0.5; L.lamp.rotation.y = W.beamA = (W.beamA || 0) + 0.0093; }
}, 5);
on("honk", () => { W.honk = W.t; });
on("chunk:build", ({ chunk }) => { if (!W.on) return; if (W.night) { chunk.coins.length = 0; } if (chunk.hearts) for (const h of chunk.hearts) { h.taken = true; if (h.obj) h.obj.visible = false; } });
/** Nobody else in these pages talks, pops up or drives by at one in the morning. */
export function hushWorld() { H.setPopupGate(() => true); if (ctx.foot.hushSay) ctx.foot.hushSay(() => W.on); }

function sky(night) {
    const D = ctx.atmos.debug; W.night = night; D.time(night ? "night" : "golden"); D.freeze(true); D.weather(night ? "rain" : "clear", 1); if (ctx.traffic) { ctx.traffic.config.enabled = !night; if (night) ctx.traffic.clear(); }
    for (const ch of ctx.world.activeChunks()) if (night) { ch.coins.length = 0; if (ch.coinMesh) ch.coinMesh.visible = false; }
}
function dress() {
    const L = at(AT.light, AT.d); W.lampAt = L; const door = at(AT.light, AT.d - 4.75); W.doorAt = at(AT.light, AT.d - 7.4);
    const D = put("foot", P.towerFoot, AT.light, AT.d - 4.75); D.rotation.y = Math.atan2(W.doorAt.x - door.x, W.doorAt.z - door.z);
    const Ho = put("hoist", P.hoist, AT.light, AT.d); Ho.rotation.y = D.rotation.y + 0.9;
    put("board", P.board, AT.board, -11.4, 0); put("tree", P.fallen, AT.tree, 0, Math.PI);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1), new THREE.MeshBasicMaterial({ color: "#ffd38a" })), wp = at(AT.light - 11, AT.d - 2.6); w.position.set(wp.x, 1.7, wp.z); w.rotation.y = D.rotation.y; w.userData.sm = "window"; ctx.scene.add(w); W.things.push(w);
}
let from = null;
hook("runStart", G => { if (!from) return; const f = from; G.introStart = () => { place(f); return true; }; }, -200);
function carAt(s, d, dir = -1) { const p = road().point(s, d, {}), c = ctx.car; c.place(p.x, p.z, p.h + (dir < 0 ? Math.PI : 0)); c.s = s; c.d = d; c.vx = c.vz = c.vF = 0; ctx.world.dir = dir; }
function place(f) {
    if (f.car) carAt(f.car.s, f.car.d != null ? f.car.d : -1.9, f.car.dir || -1); if (f.park) carAt(AT.park, 12.4);
    setState("playing"); if (ctx.cam) ctx.cam.snap();
    if (f.foot || f.park && f.foot !== false) { const p = f.foot === "door" ? W.doorAt || at(AT.light, AT.d - 7.4) : besideCar(1.9); ctx.foot.start("droveOff", { noIntro: true, drivable: true, at: { x: p.x, z: p.z }, face: 0 }); }
}
/** A beat out of nothing: where, which sky, who and what. */
export async function setup(f) {
    clear(); W.on = true; W.off = []; W.hold = false; W.lit = !!f.lit; W.night = f.sky !== "day"; from = f;
    try { startRun({ mode: "cruise", s: f.car ? f.car.s : AT.park, quick: true }); } finally { from = null; }
    sky(W.night); dress(); if (f.load) loadOn(); const w = facts().mirel === "passed" ? "far" : f.mirel || "none"; if (w === "stand") standBy(); else mirelTo(w, f.mirelAt || {}); W.passBase = ctx.car.s;
    if (f.tower) enterTower(f.tower, W); fade(0, 1.1);
}
const standBy = () => { const p = besideCar(-2.3), q = her(); mirelTo("stand", { at: far(p, q) < 1.2 ? besideCar(-3.4) : p }); };

// ── questions ──
export const COND = {
    moved: () => ctx.car.speed > 4, dark: () => W.t > 0 && ctx.car.s < AT.start - 420,
    met: () => { const m = W.mirel; if (!m) return true; const d = far(ctx.car.pos, m.obj.position); if (W.mode === "walk" && d < 60 && W.t - W.honk < 0.5) { W.mode = "wait"; facts().honked = 1; } if (d < 24 && ctx.car.speed < 1.6 || onFoot() && far(her(), m.obj.position) < 5) { if (W.mode === "walk") W.mode = "wait"; return true; } if (ctx.car.s < W.ms - 70) { facts().mirel = "passed"; return true; } return false; },
    passed: () => facts().mirel === "passed", with: () => facts().mirel === "car", honked: () => !!facts().honked,
    near: () => { const m = W.mirel; return !!m && (W.mode === "path" || W.mode === "car" || far(her(), m.obj.position) < 30); },
    incar: () => ctx.state === "playing", half: () => ctx.car.s < 16750 || ctx.car.s > AT.tree - 80, board: () => ctx.car.s < AT.board + 75, atlight: () => onFoot() && far(her(), W.lampAt) < 48,
    inside: () => ctx.state === "smTower", unstrapped: () => !!facts().up || W.straps <= 0, up: () => !!facts().up, lit: () => W.lit,
    close: () => { const m = W.mirel; return !!m && far(her(), m.obj.position) < 3.6 && (onFoot() || ctx.car.speed < 1); }, away: () => ctx.car.s < AT.light - 160,
};
export const cond = n => { const f = COND[n]; if (!f) throw new Error("no condition " + n); return !!f(); };

// ── deeds ──
const spot = o => { const f = ctx.foot.addSpot(Object.assign({ first: true, ahead: true }, o)); (W.off || (W.off = [])).push(f); return f; };
const hold = (sec, each) => new Promise(res => { let t = 0; W.lift = dt => { t += dt; each(Math.min(1, t / sec), dt); if (t >= sec) { W.lift = null; res(); } }; });
export const ACT = {
    flash: () => { try { ctx.atmos.debug.strike(); } catch (e) { /* no sky */ } },
    /** Round the back of the car to the other door, in, the belt. */
    getin: () => new Promise(res => {
        const c = ctx.car, m = W.mirel.obj, side = -1, door = besideCar(1.55 * side), fx = Math.sin(c.h), fz = Math.cos(c.h), here = (m.position.x - c.pos.x) * -Math.cos(c.h) + (m.position.z - c.pos.z) * Math.sin(c.h);
        W.hold = true; W.path = here * side > 0 ? [door] : [besideCar(-1.7 * side).add(_v.set(-fx * 3.3, 0, -fz * 3.3)), besideCar(1.7 * side).add(_v.set(-fx * 3.3, 0, -fz * 3.3)), door]; if (far(m.position, door) > 14) { const q = W.path[0]; m.position.set(q.x + fx * 6, 0.03, q.z + fz * 6); }
        W.mode = "path"; W.then = () => { A.sfxCarDoor("open"); W.mirel.act("bow"); setTimeout(() => { mirelTo("car"); A.sfxCarDoor("shut"); c.jolt && c.jolt(0, 0.4); W.hold = false; facts().mirel = "car"; res(); }, ctx.TEST ? 0 : 500); };
    }),
    aboard: () => ACT.getin(),
    sweater: () => { const m = W.mirel; if (!m.sweater) { m.sweater = P.box(0.36, 0.09, 0.3, "#5f8f7a", 0, 0.74, 0.25); m.obj.add(m.sweater); } m.act("look"); },
    wipe: () => { W.wipe = 2; }, laugh: () => { if (W.mirel) W.mirel.act("laugh"); },
    /** Two straps on the trunk; then the crane takes it. */
    straps: () => {
        if (facts().up) { loadOff(); return; } const back = () => { const c = ctx.car; return { x: c.pos.x - Math.sin(c.h) * 2.7, z: c.pos.z - Math.cos(c.h) * 2.7 }; };
        spot({ id: "smStrap", r: 2.6, short: "STRAP", pos: () => (W.load && W.straps > 0 ? back() : null), label: () => DO.strap, act: () => { W.straps--; const s = W.load.getObjectByName("strap" + W.straps); if (s) s.visible = false; A.sfxPop(0.8); rumble(0.3, 0.5, 120, true); W.load.position.y += 0.02; } });
    },
    /** The bulb goes up beside the tower on its rope (the crank comes later; for now one looks on). */
    hoistup: async () => {
        const b = W.load; if (!b) { facts().up = 1; return; } const g = P.bulb(), H0 = thing("hoist"), rope = H0.getObjectByName("rope"), top = new THREE.Vector3(0, 25.3, 2.7).applyAxisAngle(new THREE.Vector3(0, 1, 0), H0.rotation.y).add(H0.position), a = ctx.car.tilt.localToWorld(b.position.clone());
        loadOff(); ctx.scene.add(g); g.position.copy(a); const base = new THREE.Vector3(top.x, 0.6, top.z);
        W.film = { t: 0, cam: (c, t) => { const n = hAt(AT.light), ax = Math.sin(n), az = Math.cos(n), tall = c.aspect < 1; c.position.set(base.x + ax * (tall ? 13 : 10) + (ctx.car.pos.x - base.x) * 0.5, 2.0, base.z + az * (tall ? 13 : 10) + (ctx.car.pos.z - base.z) * 0.5); c.lookAt(g.position.x, g.position.y + 1.2, g.position.z); c.fov = tall ? 66 : 52; c.updateProjectionMatrix(); } }; filmOn();
        await hold(1.5, k => { const q = k * k * (3 - 2 * k); g.position.lerpVectors(a, base, q); g.position.y += Math.sin(q * Math.PI) * 1.2; });
        await hold(5.5, (k, dt) => { const q = k * k * (3 - 2 * k), sw = Math.sin(W.t * 1.7) * (0.35 + 0.9 * Math.sin(k * Math.PI)); g.position.set(base.x + sw, 0.6 + q * 21.4, base.z + Math.cos(W.t * 1.3) * 0.4 * Math.sin(k * Math.PI)); g.rotation.z = sw * 0.16; g.rotation.y += dt * 0.5; rope.scale.y = Math.max(0.2, 25.3 - g.position.y - 1.7); rope.position.y = 25.3 - rope.scale.y / 2; });
        ctx.scene.remove(g); rope.visible = false; facts().up = 1; filmOff();
    },
    door: () => { spot({ id: "smDoor", r: 2.4, short: "IN", pos: () => (facts().up && !W.lit ? W.doorAt : null), label: () => DO.door, act: () => enterTower("foot", W) }); },
    /** The first light, from outside: over the sea, over the road, over her. */
    firstlight: async () => {
        W.lit = true; W.beamA = 1.1; if (facts().mirel === "passed") mirelTo("far"); else standBy(); const m = W.mirel.obj.position.clone(), L = W.lampAt, dx = m.x - L.x, dz = m.z - L.z, n = Math.hypot(dx, dz) || 1;
        W.film = { t: 0, cam: (c, t) => { const tall = c.aspect < 1, k = Math.min(1, t / 7), back = (tall ? 9 : 6.5) - k * 2.2; c.position.set(m.x + dx / n * back + dz / n * 1.7, 1.25 + k * 0.35, m.z + dz / n * back - dx / n * 1.7); c.lookAt(L.x * 0.55 + m.x * 0.45, tall ? 11.5 : 9.0, L.z * 0.55 + m.z * 0.45); c.fov = tall ? 74 : 58; c.updateProjectionMatrix(); } };
        filmOn(); await hold(6.5, () => { }); filmOff();
    },
    comes: () => { const h = her(), m = W.mirel.obj.position, d = far(h, m), k = Math.max(0, d - 1.9) / d; W.path = [new THREE.Vector3(m.x + (h.x - m.x) * k, 0, m.z + (h.z - m.z) * k)]; W.then = null; W.mode = "path"; },
    turn: () => { if (W.mode === "stand") W.mode = "wait"; },
    white: () => fade(1, 2.2, "#fff8e4"), clearload: () => loadOff(),
    gone: () => { facts().mirel = "passed"; W.hold = false; W.mode = "walk"; },
};
export const act = (n, a) => { const f = ACT[n]; if (!f) throw new Error("no act " + n); return f(...a); };

// ── a short film: the lens is the scene's, her hands rest ──
const film = { hud: true, touch: false, pausable: true, world: true, driving: false, camera: () => { if (!W.film) return false; W.film.cam(ctx.camera, W.film.t); return true; } };
ctx.states.smFilm = Object.assign({ hud: false, touch: false, pausable: false, world: true, driving: false }, film);
let back = null;
function filmOn() { back = onFoot() ? "footRun" : "playing"; H.prompt(""); setState("smFilm"); }
function filmOff() { W.film = null; const b = back; back = null; setState(b || "playing", b === "footRun" ? { resume: "smFilm" } : {}); if (ctx.cam) ctx.cam.snap(); }
talk.setBusy(() => ctx.state === "playing" && ctx.car && (Math.abs(ctx.car.latAcc || 0) > 7.5 || (ctx.car.slip || 0) > 0.45 || W.hold));
export function over() { }
