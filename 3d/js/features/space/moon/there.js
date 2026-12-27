// features/space/moon/there.js: 🧺🚩🐔📞 what there is to do on the ground: a tablecloth that opens like a slow plate and kugel on it, a flag that is the other tablecloth on a mop handle, a chicken in a jar that got there first, and Ima, three seconds late.
//  Called by ground.js (all.js › setThere): start(r) she stands on it · step(r, dt, P) every frame · words(r) what the hand offers · stop(r) she leaves. back(o) = after a refresh. For everybody who shares the moon (shared.js):
//  flagOf() her flag { x, z, yaw, cloth, edge } | null · table { x, z, r, seats: [{ x, z, yaw }], taken() → which seats somebody else has } · rules.free(x, z) may a flag of hers stand there · clothTex(cloth, edge).
//  events: space:moon { step: "down" | "jump" | "picnic" | "flag" | "chicken" | "ima" | "stone" | "up" }. What happened is in the save the moment it happened (ways.js › keep), so a page that goes away takes nothing with it.
import * as THREE from "three";
import { ctx, emit } from "../../../core/ctx.js";
import { input, rumble } from "../../../input.js";
import { saveSoon } from "../../../core/save.js";
import * as H from "../../../hud.js";
import { finish, go, later as ready, lulu, one, phases as PH, press, say, tall } from "../orbit/trip.js";
import { POSES } from "../orbit/actor.js";
import { slow } from "../orbit/steps.js";
import * as Hum from "../after/sound.js";
import { calm } from "../orbit/lens.js";
import { GROUND, LOW, SPOT } from "./moon-data.js";
import { CLOTH, EDGE, LIST } from "./there-data.js";
import { FLAG, HEN, IMA, PIC, SAY, SHORT, STONE } from "./there-lines.js";
import { FOOD, Hang, POLE, Spread, basket, clothTex, drawer, drop, hen, join, mop, piece, potato, rings } from "./there-things.js";
import { MW, keep } from "./ways.js";
import * as Ground from "./ground.js";
import * as Shared from "./shared.js";
import { inRoom } from "./shared-net.js";
export { clothTex };

const V3 = THREE.Vector3, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, sm = u => { u = clamp(u); return u * u * (3 - 2 * u); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), D = Math.PI / 180, dir = az => [Math.sin(az * D), Math.cos(az * D)], near = (dt, k) => 1 - Math.exp(-dt * k);
const _a = new V3(), _b = new V3(), _c = new V3();
Object.assign(POSES, {
    moonSit: { Spine: [0.10, 0, 0], Head: [-0.05, 0, 0], UpperArmL: [-0.35, 0.35], UpperArmR: [-0.35, -0.35], ForeArmL: [-0.55, 0], ForeArmR: [-0.55, 0], ThighL: [-1.45, 0.16], ThighR: [-1.52, -0.16], ShinL: [0.28, 0], ShinR: [0.12, 0], FootL: [-0.05, 0], FootR: [-0.05, 0] },
    moonDip: { Spine: [0.42, 0, 0], Head: [-0.35, 0, 0], UpperArmL: [-0.55, 0.06], UpperArmR: [-0.55, -0.06], ForeArmL: [-0.35, 0], ForeArmR: [-0.35, 0], ThighL: [-0.62, 0.10], ThighR: [-0.62, -0.10], ShinL: [0.98, 0], ShinR: [0.98, 0], FootL: [-0.36, 0], FootR: [-0.36, 0] },
    moonHold: { Spine: [0.05, 0, 0], Head: [0.06, 0, 0], UpperArmL: [-1.0, 0.05], UpperArmR: [-1.0, -0.05], ForeArmL: [-0.5, 0], ForeArmR: [-0.5, 0], ThighL: [-0.05, 0.06], ThighR: [0.05, -0.06], ShinL: [0.06, 0], ShinR: [0.06, 0], FootL: [0, 0], FootR: [0, 0] },
    moonThrow: { Spine: [-0.14, 0, 0], Head: [-0.20, 0, 0], UpperArmL: [-2.25, 0.10], UpperArmR: [-2.25, -0.10], ForeArmL: [-0.15, 0], ForeArmR: [-0.15, 0], ThighL: [0.05, 0.10], ThighR: [-0.08, -0.10], ShinL: [0.05, 0], ShinR: [0.10, 0], FootL: [0.25, 0], FootR: [0.25, 0] },
    moonPush: { Spine: [0.16, 0, 0], Head: [-0.05, 0, 0], UpperArmL: [-1.15, -0.10], UpperArmR: [-1.45, 0.10], ForeArmL: [-0.75, 0], ForeArmR: [-0.55, 0], ThighL: [-0.12, 0.12], ThighR: [0.10, -0.12], ShinL: [0.18, 0], ShinR: [0.16, 0], FootL: [0.1, 0], FootR: [0.1, 0] },
    moonHug: { Spine: [0.03, 0, 0], Head: [0.10, 0, 0], UpperArmL: [-1.05, -0.02], UpperArmR: [-1.05, 0.02], ForeArmL: [-0.62, -0.25], ForeArmR: [-0.62, 0.25], ThighL: [-0.04, 0.08], ThighR: [0.05, -0.08], ShinL: [0.05, 0], ShinR: [0.05, 0], FootL: [0, 0], FootR: [0, 0] },
});
/** Other parts with something to do on the ground (tools, at the end) */
export const more = [];
/** Whether a flag of hers may stand there: other people's are shared.js' to know (it puts its own test here) */
export const rules = { free: (x, z) => Shared.free(x, z) };
// the picture at the table: Earth over her shoulder, so everything there is seen along az -52; she sits at its left edge, in profile
const EYE = dir(128), SIDE = dir(38), P0 = SPOT.picnic, TILE = [[-1.02, 0], [0.2, 1.12], [1.12, 0.12], [0.1, -1.12]];
/** Everybody's table: whoever is up there sits down at the same one. Seat 0 is hers, unless somebody has it */
export const table = { x: P0.x, z: P0.z, r: 1.3, seats: TILE.map(([a, b]) => { const x = P0.x + SIDE[0] * a - EYE[0] * b, z = P0.z + SIDE[1] * a - EYE[1] * b; return { x, z, yaw: Math.atan2(P0.x - x, P0.z - z) }; }), taken() { const L = Shared.seated(); return L.length ? table.seats.map((s, i) => (L.some(q => Math.hypot(q.x - s.x, q.z - s.z) < 0.75) ? i : -1)).filter(i => i >= 0) : []; } };
export const flagOf = () => (MW.S && MW.S.w && MW.S.w.flag ? Object.assign({}, MW.S.w.flag) : null);

/** What stands there now, and what she is in the middle of */
export const T = { r: null, G: null, act: null, t: 0, box: null, pole: null, cloth: null, food: null, hen: null, stone: null, call: null, still: 0, said: null, bot: null, quick: 0 };
const dot = () => new THREE.Mesh(new THREE.CircleGeometry(0.075, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.45, depthWrite: false }));
// ── made on the way there, a piece at a time, and drawn once behind the straps (trip.js › rehearse): nothing is made and no shader is new in the frame she steps onto the ground ──
const MAKE = { box: basket, mop, hang: G => new Hang(G, 1, 0), hen: G => new Chicken(G), cloth: G => new Spread(G, P0, HIS.yaw, 0), food0: FOOD[0], food1: FOOD[1], food2: FOOD[2], drawer, piece, dot, stone: potato };
const kit = { G: null, K: {}, g: null };
const objOf = x => (x.isObject3D ? x : x.g || (x.m && x.m.g) || x.mesh);
/** Not to be seen yet: it lies at 0, 0, 0, under the ship. (Behind the straps each of them is drawn once all the same) Only the chicken is where it lives already */
const away = (x, yes) => { objOf(x).visible = !yes; if (x.rings) x.rings.visible = !yes; };
/** One of them: the one that's ready, or a new one */
function made(G, k) { const x = kit.G === G && kit.K[k]; if (x) { delete kit.K[k]; away(x, false); return x; } return MAKE[k](G); }
function* kitSteps(G) { unkit(); kit.G = G; for (const k in MAKE) { const x = kit.K[k] = MAKE[k](G), o = objOf(x); if (!o.parent) G.obj.add(o); if (k === "hen") x.m.near(false); else away(x, true); yield; } }
function unkit() { for (const k in kit.K) { const x = kit.K[k]; if (x.rings) drop(x.rings); drop(objOf(x)); } kit.K = {}; kit.G = null; }
ready.push(async (r, slice, step, grow) => {
    if (r.to !== "moon" || r.over) return; const G = r.mf && r.mf.G; if (!G) return; const gen = kitSteps(G); r.trash.push({ dispose: unkit }); await (r.back ? slow(gen, slice, null, 14) : grow("moon things", gen)); if (r.over) { unkit(); return; }
    const l = []; for (const k in kit.K) for (const o of [objOf(kit.K[k]), kit.K[k].rings]) if (o) o.traverse(m => { if (m.isMesh) l.push(m); }); if (r.T < -1) { if (Array.isArray(r.reh)) r.reh.push(...l); else r.reh = l; } for (const m of l) { const t = m.material.map; if (t) { await slice(); if (r.over) return; ctx.renderer.initTexture(t); } }
});
const S = () => MW.S, did = k => !!(MW.S && MW.S.now && MW.S.now.did[k]);
function happened(k, more) { keep({ [k]: 1 }, T.r.moon.me); emit("space:moon", Object.assign({ step: { ate: "picnic", met: "chicken" }[k] || k }, more)); if (!T.said.all && LIST.every(did)) { T.said.all = 1; later(4.5, () => talk(["L", SAY.all])); } }

// ── who says what ──
const line = { l: [], t: 0 };
/** Lines one after the other: [who, text, how long nothing is said after it] or a function */
const talk = (...l) => { line.l.push(...l); }; const quiet = () => !line.l.length && line.t <= 0;
const soon = []; const later = (t, f) => soon.push([t, f]);
function speak(r, dt) {
    for (let i = soon.length - 1; i >= 0; i--) if ((soon[i][0] -= dt) <= 0) { const f = soon.splice(i, 1)[0][1]; f(); } if ((line.t -= dt) > 0 || !line.l.length) return; const q = line.l.shift(); if (typeof q === "function") { q(); line.t = 0; return; } const [who, w, gap = 0.25] = q, x = one(w), s = Math.max(1.5, 0.9 + x.length * 0.05); line.t = (s + gap) * (T.quick ? 0.05 : 1);
    if (who === "L") lulu(r, x, s); else if (who === "C") { if (T.hen) { T.hen.beak = 1; say(r, T.hen.tag, x, s, 0.2); if (x !== "…") cluck(x.length); } } else { Hum.pop(0.03); say(r, T.ear, x, s, 0.1); }
}
const cluck = n => { try { const q = Math.min(3, 1 + (n >> 3)); for (let i = 0; i < q; i++) setTimeout(() => { Hum.turn(0.9 - i * 0.2); }, i * 170); } catch (e) { /* no sound */ } };

// ── her hand, her finger, her eyes ──
const ptr = { on: false, down: false, x: 0, y: 0, x0: 0, y0: 0, sw: null, t: 0 };
if (typeof addEventListener === "function") {
    addEventListener("pointerdown", e => { if (!T.act || (e.target && e.target.closest && e.target.closest("button, a, input"))) return; Object.assign(ptr, { down: true, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); }, true); addEventListener("pointermove", e => { if (ptr.down) { ptr.x = e.clientX; ptr.y = e.clientY; } }, true);
    for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { if (!ptr.down) return; ptr.down = false; const dx = ptr.x - ptr.x0, dy = ptr.y - ptr.y0; if (Math.hypot(dx, dy) > 34) ptr.sw = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, -Math.sign(dy)]; }, true);
}
let pushed = false;
/** One push of the stick, the arrows, a swipe → [x, y] | null */
function flick(P) { if (ptr.sw) { const q = ptr.sw; ptr.sw = null; return q; } const x = P.moveX != null ? P.moveX : input.moveX || 0, y = -(P.moveY != null ? P.moveY : input.moveY || 0); if (Math.hypot(x, y) < 0.5) { pushed = false; return null; } if (pushed) return null; pushed = true; return Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]; }
const how = (r, o) => { const t = !o ? "" : typeof o === "string" ? o : input.device === "touch" ? o.touch : o.key; if (r.press !== "·" + t) { r.press = "·" + t; r.word = ""; H.prompt(t); } };
const hand = (r, out, left = false) => { r.her.palm(out, left); return r.moon.G.obj.worldToLocal(out); }, hands = (r, out) => { hand(r, out); hand(r, _c, true); return out.add(_c).multiplyScalar(0.5); };
/** Somebody has her now: `act` = what the others see her do */
const take = (r, act, cam) => { r.moon.hold = { act, cam: cam || null }; }, give = r => { gather(r); r.moon.hold = null; press(r, ""); };
/** Both her hands: what she carries stands beside her meanwhile */
function free(r, pole = true) { const p = r.her.obj.position, y = r.her.obj.rotation.y, l = [Math.cos(y), -Math.sin(y)], b = [-Math.sin(y), -Math.cos(y)]; if (T.box.held) { setBox(r, p.x + l[0] * 0.8 + b[0] * 0.5, p.z + l[1] * 0.8 + b[1] * 0.5, y + 0.4); T.box.wait = true; } if (pole && T.pole.held) { const x = p.x - l[0] * 0.8 + b[0] * 0.6, z = p.z - l[1] * 0.8 + b[1] * 0.6; T.pole.held = false; T.pole.wait = true; T.pole.g.position.set(x, r.moon.G.h(x, z) - 0.06, z); T.pole.g.rotation.set(0.03, y + 1.2, 0.04, "YXZ"); } r.act.add = {}; }
function gather(r) { if (T.box && T.box.wait && !did("ate")) { T.box.held = true; T.box.wait = false; r.moon.G.cast(T.box.g, "live"); r.moon.G.changed(); } if (T.pole && T.pole.wait) { T.pole.held = true; T.pole.wait = false; } }
/** How far down she is when she sits on the ground: from the soles to the seat */
const SEAT = 0.70;
/** A hop, as one goes anywhere up there: from where she is to a place, turning on the way. → a function of dt that says when she is there */
function hop(r, x, z, yaw, o = {}) { const p = r.her.obj.position, a = { x: p.x, y: p.y, z: p.z, h: r.her.obj.rotation.y }, d = Math.hypot(x - a.x, z - a.z), T1 = o.T || clamp(0.75 + d * 0.32, 0.8, 2.6), top = (o.up || 0) + LOW.g * T1 * T1 / 8, G = r.moon.G, y1 = G.h(x, z) + (o.y || 0); let t = 0, on = false; r.act.set(o.pose || "rise", 0.3, 26); return dt => { if (on) return true; t += dt; const k = clamp(t / T1); r.her.obj.position.set(mix(a.x, x, k), mix(a.y, y1, k) + top * 4 * k * (1 - k), mix(a.z, z, k)); r.her.obj.rotation.set(0, a.h + wrap(yaw - a.h) * sm(k), 0); if (k >= 1) { on = true; G.dust(x, z, 0.35, null); Hum.touch(0.5); rumble(0.3, 0.3, 90); } return on; }; }
/** A place at the table, k metres from its middle toward her (more of it on a tall screen, which is narrow) */
const mid = (k, t = k) => { const q = tall() ? t : k; return { x: P0.x - SIDE[0] * q, z: P0.z - SIDE[1] * q }; };
const shot = (r, az, dist, up, at, look, fov = 50) => { const T1 = tall(), q = dir(az), k = T1 ? 1.28 : 1, G = r.moon.G, x = at.x + q[0] * dist * k, z = at.z + q[1] * dist * k; return { from: [x, Math.max(G.h(at.x, at.z) + up, G.h(x, z) + 0.4), z], look: [at.x, G.h(at.x, at.z) + look, at.z], fov: fov + (T1 ? 9 : 0), rate: calm() ? 1.2 : 1.9 }; };

// ══ 🧺 the picnic ══
const HIS = { x: P0.x - SIDE[0] * 1.78, z: P0.z - SIDE[1] * 1.78, yaw: Math.atan2(SIDE[0], SIDE[1]) };
function seat() { const no = (() => { try { return table.taken() || []; } catch (e) { return []; } })(), i = table.seats.findIndex((_, k) => !no.includes(k)); return table.seats[Math.max(0, i)]; }
class Picnic {
    constructor(r) { this.r = r; this.t = 0; this.old = !!T.cloth; this.p = this.old ? "sit" : "come"; this.at = seat(); take(r, "look", shot(r, 128, 5.0, 1.55, mid(0.5, 0.8), 0.95)); ptr.sw = null; this.go(this.p); }
    go(p) { const r = this.r; this.p = p; this.t = 0; const H1 = r.moon.hold;
        if (p === "come") { this.move = hop(r, HIS.x, HIS.z, HIS.yaw); if (T.pole.held) { free(r); const x = HIS.x - SIDE[0] * 0.9 + EYE[0] * -0.9, z = HIS.z - SIDE[1] * 0.9 + EYE[1] * -0.9; T.pole.g.position.set(x, r.moon.G.h(x, z) - 0.06, z); } T.box.wait = false; setBox(r, P0.x - SIDE[0] * 2.0 - EYE[0] * 0.75, P0.z - SIDE[1] * 2.0 - EYE[1] * 0.75, HIS.yaw); }
        else if (p === "hold") { r.act.set("moonHold", 0.2, 30); T.cloth = made(r.moon.G, "cloth"); r.moon.G.cast(T.cloth.mesh, "live"); this.k = 0; H1.act = "shake"; }
        else if (p === "fly") { r.act.set("moonThrow", 0.2, 60); T.cloth.go(hands(r, _a), this.k); Hum.whoosh(0.03 + 0.04 * this.k, 0.5); rumble(0.3 + 0.4 * this.k, 0.3, 120); H1.cam = shot(r, 128, (tall() ? 6 : 5.2) + this.k * 0.8, 2.7 + this.k * 0.7, mid(0.1, 0.45), 1.0 + this.k * 0.45, 52); how(r, ""); later(1.5, () => talk(["L", PIC.air])); }
        else if (p === "sit") { const s = this.at; this.move = hop(r, s.x, s.z, s.yaw, { y: -SEAT + 0.02, pose: "rise" }); H1.act = "sit"; H1.cam = shot(r, 118, 3.9, 1.35, mid(0.1, 0.5), 0.62, 48); }
        else if (p === "open") { r.act.set("moonSit", 0.25, 22); if (!this.old) setBox(r, P0.x + SIDE[0] * 0.55, P0.z + SIDE[1] * 0.55, HIS.yaw + 0.5, 0.03); this.n = 0; const L = this.old ? PIC.openAgain : PIC.open; L.forEach((q, i) => talk(() => { this.out(i); }, q)); talk(["L", PIC.how[0]], () => { this.dr = made(r.moon.G, "drawer"); this.dr.g.visible = true; const k = r.suit && r.suit.kit; if (k) { k.add(this.dr.g); this.dr.g.position.set(0, 1.372, 0.262); } Hum.buckle(0.7); this.pull = 1; }, ["L", PIC.how[1]], () => { this.go("wait"); }); }
        else if (p === "wait") { this.n = this.n | 0; H1.act = "sit"; r.act.set("moonSit", 0.25, 22); r.act.add = {}; H1.cam = shot(r, 118, 3.7, 1.3, mid(0.1, 0.5), 0.72, 48); }
        else if (p === "toss") { H1.act = "catch"; if (!this.pc) { this.pc = made(r.moon.G, "piece"); r.moon.G.obj.add(this.pc); this.sh = made(r.moon.G, "dot"); this.sh.name = "Moon_piecedot"; r.moon.G.obj.add(this.sh); } this.pc.visible = this.sh.visible = true; hand(r, _a); this.pc.position.copy(_a); const y0 = r.moon.G.h(P0.x, P0.z) + 0.68, v = [2.3, 2.9, 3.6][this.n % 3]; this.v = v; this.y0 = Math.max(_a.y, y0); this.T = (v + Math.sqrt(Math.max(0, v * v + 2 * LOW.g * (this.y0 - y0)))) / LOW.g; this.f = [Math.sin(this.at.yaw), Math.cos(this.at.yaw)]; this.o0 = (_a.x - this.at.x) * this.f[0] + (_a.z - this.at.z) * this.f[1]; this.side = (_a.x - this.at.x) * this.f[1] - (_a.z - this.at.z) * this.f[0]; const span = [0.4, 0.62, 0.85][this.n % 3]; this.o1 = clamp((this.off || 0) + 0.26 + (Math.random() < 0.5 ? -1 : 1) * span * (0.7 + Math.random() * 0.3), -0.5, 1.45); if (Math.abs(this.o1 - 0.26 - (this.off || 0)) < 0.25) this.o1 += 0.4; this.spin = 2 + Math.random() * 3; Hum.whoosh(0.02, 0.3); r.act.add = { UpperArmR: [-1.5, 0], ForeArmR: [0.4, 0] }; H1.cam = shot(r, 118, 3.7 + v * 0.3, 1.25, mid(0.1, 0.35), 0.7 + v * v / LOW.g / 4.4, 54); this.pull = 1; }
        else if (p === "up") { this.move = hop(r, HIS.x, HIS.z, HIS.yaw, { up: 0.3 }); H1.act = "look"; }
    }
    /** One more thing out of the basket: it goes over in a slow arc and lies down */
    out(i) { const G = this.r.moon.G; T.food = T.food || []; if (this.old && T.food.length) { T.box.lid(1); return; } T.box.lid(1); const m = made(G, "food" + i), to = [[0.02, 0.05], [-0.42, 0.42], [-0.38, -0.40]][i], b = T.box.g.position; G.obj.add(m); T.food.push(m); m.userData.fly = { t: 0, a: [b.x, b.y + 0.28, b.z], b: [P0.x + SIDE[0] * to[0] - EYE[0] * to[1], P0.z + SIDE[1] * to[0] - EYE[1] * to[1]] }; Hum.pop(0.02); }
    step(dt, P) {
        const r = this.r, G = r.moon.G, A1 = r.act, p = r.her.obj.position, ok = P.interact, bot = T.bot; this.t += dt; if (this.dr) { this.pk = mix(this.pk || 0, this.pull ? 1 : 0, near(dt, 9)); this.dr.pull(this.pk); }
        if (this.p === "come") { if (this.move(dt)) this.go("hold"); }
        else if (this.p === "hold") {
            const held = P.interactHeld || input.interactHeld || ptr.down || (bot != null && this.t > 0.7 && this.t < 1.3); press(r, PIC.throw); r.word = PIC.throw; if ((held && this.t > 0.25) || ok) this.gr = 1; if (this.gr) { this.k = Math.min(1, this.k + dt * 1.35); A1.set("moonDip", 0.1, 40); if ((!held && this.k > 0.22) || this.k >= 1) { this.k = clamp(this.k); this.go("fly"); return; } } T.cloth.hang(hands(r, _a), this.k); p.y = G.h(p.x, p.z) - 0.10 * sm(this.k * 1.4);
        }
        else if (this.p === "fly") { const h = this.t < 0.9 ? 0.5 * LOW.g * 0.25 * this.t * (0.9 - this.t) * 4 : 0; p.y = G.h(p.x, p.z) + h * (0.3 + this.k); if (this.t > 0.8) A1.set("moonHold", 0.3, 9); if (T.cloth.step(dt, this.t < 0.42 ? hands(r, _a) : null) && !this.lay) { this.lay = this.t; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; G.dust(P0.x + Math.sin(a) * 1.2, P0.z + Math.cos(a) * 1.2, 0.16, { x: Math.sin(a), z: Math.cos(a) }); } Hum.touch(0.25); keep({ laid: 1 }); r.moon.cloth = 1; S().ate = S().ate || 1; saveSoon(); talk(["L", PIC.down]); } if (this.lay && this.t > this.lay + 1.6) this.go("sit"); if (this.t > 9 && !this.lay) { T.cloth.lie(); } }
        else if (this.p === "sit") { how(r, ""); if (this.t > 0.5) A1.set("moonSit", 0.25, 16); if (this.move(dt)) this.go("open"); }
        else if (this.p === "open") { this.eat(dt); if (T.quick && this.t > 1.2 && line.l.length) line.t = 0; }
        else if (this.p === "wait") { press(r, PIC.toss[Math.min(2, this.n)]); this.eat(dt); if (this.t > 0.35 && (ok || (bot != null && this.t > 0.6))) this.go("toss"); }
        else if (this.p === "toss") {
            how(r, this.t < 2.2 && this.n < 2 ? PIC.under : ""); const k = this.t / this.T, y = this.y0 + this.v * this.t - LOW.g / 2 * this.t * this.t, o = mix(this.o0, this.o1, clamp(k)), s = mix(this.side, 0.0, sm(k * 1.4)); this.pc.position.set(this.at.x + this.f[0] * o + this.f[1] * s, y, this.at.z + this.f[1] * o - this.f[0] * s); this.pc.rotation.set(this.t * this.spin * 0.6, this.t * this.spin, 0); this.sh.position.set(this.pc.position.x, G.h(this.pc.position.x, this.pc.position.z) + 0.045, this.pc.position.z); this.sh.scale.setScalar(1.7 - 0.7 * clamp(1 - (y - 0.7) / 3)); if (k > 0.12) A1.add = {}; A1.look.x = mix(A1.look.x, -0.75 * clamp((y - 0.6 - p.y) / 2.4), near(dt, 6));
            // she shuffles along on her seat: the picture's right is her forward
            let mx = P.moveX != null ? P.moveX : input.moveX || 0; if (ptr.down) { _a.copy(p); _a.y += 1.3; G.obj.localToWorld(_a).project(ctx.camera); mx = clamp(((ptr.x / innerWidth) * 2 - 1 - _a.x) * 7, -1, 1); } if (bot != null) mx = clamp((this.o1 - 0.26 - (this.off || 0)) * 6, -1, 1) * (bot > 0.5 ? 1 : 0); this.off = clamp((this.off || 0) + mx * dt * 1.15, -0.95, 1.2); this.scoot(dt, mx);
            if (k >= 1) { const hit = Math.abs(this.o1 - 0.26 - this.off) < 0.24; this.pc.visible = this.sh.visible = false; this.n++; A1.look.x = 0; if (hit) { this.pull = 0; this.chew = 1.4; Hum.buckle(0.6); rumble(0.4, 0.4, 100); talk(["L", PIC.got[(this.n - 1) % 3]]); } else { this.miss = 1; this.pc.visible = true; this.b = { y, v: 1.05, x: this.pc.position.x, z: this.pc.position.z, t: 0 }; Hum.touch(0.12); } this.go(hit ? "taste" : "fell"); }
        }
        else if (this.p === "fell") { how(r, ""); const b = this.b; b.t += dt; b.v -= LOW.g * dt; b.y += b.v * dt; const g = G.h(b.x, b.z) + 0.06; if (b.y < g) { b.y = g; b.v = Math.abs(b.v) > 0.25 ? -b.v * 0.42 : 0; if (b.v) Hum.touch(0.1); } this.pc.position.set(b.x, b.y, b.z); if (this.t > 1.5) { const o = clamp((this.o1 - 0.26 - this.off) * 4, -1, 1); if (Math.abs(this.o1 - 0.3 - this.off) > 0.06 && this.t < 3.2) { this.off = clamp(this.off + o * dt * 1.15, -0.95, 1.2); this.scoot(dt, o); } else { this.pc.visible = false; this.pull = 0; this.chew = 1.4; Hum.buckle(0.6); talk(["L", PIC.miss[(this.n - 1) % 3]]); this.go("taste"); } } }
        else if (this.p === "taste") { how(r, ""); this.scoot(dt, 0); A1.look.x *= Math.exp(-dt * 6); this.eat(dt); if (this.t > 0.7) this.pull = 0; if (this.t > (T.quick ? 0.4 : 2.1)) { if (this.n >= 3 || (this.old && this.n >= 1)) { this.done(); } else { this.pull = 1; this.go("wait"); } } }
        else if (this.p === "end") { press(r, quiet() || this.t > 5 ? PIC.up : ""); if (ok || this.t > 9 || (bot != null && this.t > 0.5)) this.go("up"); }
        else if (this.p === "up") { how(r, ""); if (this.move(dt)) { A1.look.x = 0; A1.add = {}; T.act = null; give(r); this.off = 0; } }
        const seated = ["open", "wait", "toss", "fell", "taste", "end"].includes(this.p); if (seated) { const o = this.off || 0; this.f = this.f || [Math.sin(this.at.yaw), Math.cos(this.at.yaw)]; const x = this.at.x + this.f[0] * o, z = this.at.z + this.f[1] * o; p.set(x, G.h(x, z) - SEAT + 0.02 + (this.bump || 0), z); r.her.obj.rotation.set(0, this.at.yaw, 0); }
    }
    /** On her seat along the cloth, in little hops */
    scoot(dt, m) { this.sc = (this.sc || 0) + Math.abs(m) * dt * 5; this.bump = Math.abs(m) > 0.05 ? 0.05 * Math.abs(Math.sin(this.sc)) : (this.bump || 0) * Math.exp(-dt * 8); }
    eat(dt) { const A1 = this.r.act; if (this.chew > 0) { this.chew -= dt; A1.talk(0.2); A1.look.x = 0.10 * Math.abs(Math.sin(this.t * 8)); } }
    done() { const r = this.r; S().ate = Date.now(); this.go("end"); happened("ate"); talk(["L", this.old && !this.first ? PIC.endAgain : PIC.end]); T.box.lid(0); r.moon.hold.act = "sit"; r.moon.hold.cam = shot(r, 134, 5.2, 1.5, mid(0.1, 0.5), 1.35, 54); if (this.dr) { const d = this.dr; later(2.5, () => d.dispose()); this.dr = null; } if (this.pc) { drop(this.pc); drop(this.sh); this.pc = null; } }
    /** She leaves in the middle of it (the ride ends, the page's net) */
    off_() { if (this.dr) this.dr.dispose(); if (this.pc) { drop(this.pc); drop(this.sh); } if (T.cloth && !T.cloth.done) { T.cloth.dispose(); T.cloth = null; } }
}

// ══ 🚩 the flag ══
/** Not beside the ship, not on the table, not on the chicken, not on a slope, not on somebody else's */
export function mayStand(x, z) { const G = T.G, d = (p, q) => Math.hypot(x - p.x, z - p.z) > q; if (!G || Math.hypot(x, z) > GROUND.turn || !d(SPOT.pod, 8) || !d(SPOT.out, 4) || !d(SPOT.picnic, 3.2) || !d(SPOT.chicken, 3)) return false; const n = G.n(x, z, _b) || _b; if ((n.y ?? 1) < 0.94) return false; if (G.near(x, z, 0.8, []).some(b => b.r > 0.12)) return false; try { return rules.free(x, z) !== false; } catch (e) { return true; } }
/** A hop to the side of a pole where its cloth isn't, facing it */
const byPole = (r, x, z, yaw, o) => hop(r, x - Math.cos(yaw) * 0.5, z + Math.sin(yaw) * 0.5, yaw + Math.PI / 2, o);
class Plant {
    constructor(r) { this.r = r; this.t = 0; this.deep = 0; this.vy = 0; this.n = 0; free(r, false); const o = r.her.obj, y = o.rotation.y; this.x = o.position.x + Math.sin(y) * 0.52; this.z = o.position.z + Math.cos(y) * 0.52; this.go = byPole(r, this.x, this.z, this.flat()); this.cloth = 0; this.edge = 0; const w = S().w.flag; if (w) { this.cloth = w.cloth; this.edge = w.edge; } else this.cloth = 1; this.p = "pick"; take(r, "look", null); this.cam("pick"); talk(["L", FLAG.six]); }
    /** The camera stands where the cloth is seen flat: across the pole's own arm, with Earth on the far side when there is one */
    cam(p) { const q = this.flat(), at = { x: this.x + Math.cos(q) * 0.2, z: this.z - Math.sin(q) * 0.2 }, az = (q + 0.16) / D; this.r.moon.hold.cam = p === "pick" ? shot(this.r, az, 4.4, 1.2, at, 1.4, 46) : p === "push" ? shot(this.r, az, 4.9, 1.0, at, 1.32, 48) : shot(this.r, az, 6.4, 0.85, at, 1.75, 54); }
    /** Which way the cloth's face looks: toward whoever has Earth behind it, the side that is nearest to where she stands */
    flat() { return this.fl ?? (this.fl = 128 * D); }
    step(dt, P) {
        const r = this.r, G = r.moon.G, o = r.her.obj, bot = T.bot; this.t += dt; const g = G.h(this.x, this.z), gy = G.h(o.position.x, o.position.z); let lean = 0, y = g - this.deep;
        if (this.p === "pick") {
            y = g + 0.02; T.hang.step(dt, 1); if (this.go(dt)) r.act.set("moonPush", 0.2, 30); const f = flick(P); press(r, FLAG.in); if (this.t < 30 && quietly(this, r)) { /* the choice, said once */ } if (f) { if (f[0]) this.cloth = (this.cloth + f[0] + CLOTH.length) % CLOTH.length; else this.edge = (this.edge + f[1] + EDGE.length) % EDGE.length; T.hang.look(clothTex(this.cloth, this.edge)); T.hang.kick(0.4, 1.3); Hum.whoosh(0.018, 0.25); }
            if (this.t > 0.6 && (P.interact || (bot != null && this.t > 1.4))) { this.p = "push"; this.t = 0; this.h = 0; r.moon.hold.act = "plant"; this.cam("push"); Hum.thunk(0.15); }
        } else if (this.p === "push") {
            // she pushes down and goes up: only the weight she comes down with does any good
            press(r, FLAG.push); this.vy -= LOW.g * dt; this.h += this.vy * dt; if (this.h <= 0) { if (this.vy < -0.5) { G.dust(o.position.x, o.position.z, 0.18, null); Hum.touch(0.3); } this.h = 0; this.vy = 0; } const hit = this.deep < POLE.deep && P.interact || (bot != null && this.deep < POLE.deep && ((this.vy < -0.2 && this.h < 0.2) || (this.h === 0 && this.t > 0.3)));
            if (hit && this.t > 0.16) { this.t = 0; const good = this.vy < -0.1 && this.h < 0.42; this.n++; this.deep = Math.min(POLE.deep, this.deep + (good ? 0.17 : this.n > 6 ? 0.12 : 0.05)); this.vy = good ? 0.75 : 1.35; this.h = Math.max(this.h, 0.001); T.hang.kick((Math.random() - 0.5) * 0.8, good ? 1.3 : 0.7); this.jolt = 1; Hum.thunk(good ? 0.3 : 0.12); rumble(good ? 0.7 : 0.25, 0.4, good ? 130 : 60); G.dust(this.x, this.z, good ? 0.4 : 0.15, null); if (good) once(this, "good", () => talk(["L", FLAG.good])); else if (this.n === 1) talk(["L", FLAG.up]); else if (this.n === 3) talk(["L", FLAG.late]); }
            lean = Math.sin(this.t * 14) * 0.05 * Math.exp(-this.t * 3) + 0.03 * clamp(this.h); o.position.y = gy + this.h; r.act.set("moonPush", 0.2, 30); r.act.add = { UpperArmL: [-0.5 * this.h, 0], UpperArmR: [-0.5 * this.h, 0], ThighL: [-0.5 * clamp(this.h * 1.6), 0], ShinL: [0.7 * clamp(this.h * 1.6), 0], ThighR: [0.3 * clamp(this.h * 1.6), 0], ShinR: [0.4 * clamp(this.h * 1.6), 0] };
            if (this.deep >= POLE.deep && this.h === 0 && this.t > 0.3) { this.p = "tug"; this.t = 0; r.act.add = {}; r.moon.hold.act = "reach"; talk(["L", FLAG.in3]); keepFlag({ x: +this.x.toFixed(2), z: +this.z.toFixed(2), yaw: +this.flat().toFixed(3), cloth: this.cloth, edge: this.edge }); this.cam("tug"); }
        } else if (this.p === "tug") { press(r, FLAG.tug); if (this.t > 0.5 && (P.interact || (bot != null && this.t > 0.8) || this.t > 12)) { this.p = "look"; this.t = 0; T.hang.kick(1.2, 3.4); Hum.whoosh(0.03, 0.4); r.act.set("catch", 0.3, 40); talk(["L", FLAG.wave, 0.8], ["L", FLAG.mine]); happened("flag", { x: this.x, z: this.z, cloth: this.cloth, edge: this.edge }); this.move = null; } }
        else if (this.p === "look") { how(r, ""); if (this.t > 0.5 && !this.move) { const f = this.flat(), px = this.x - Math.cos(f) * 1.5 - Math.sin(f) * 0.4, pz = this.z + Math.sin(f) * 1.5 - Math.cos(f) * 0.4; this.move = hop(r, px, pz, f + Math.PI / 2 - 0.1, { up: 0.15 }); r.moon.hold.act = "look"; } if (this.move && this.move(dt)) r.act.set("moonHold", 0.4, 8); if (this.t > (T.quick ? 1.6 : 6.5) || (this.t > 2.6 && (P.interact || Math.hypot(P.moveX || 0, P.moveY || 0) > 0.4))) { T.act = null; T.pole.g.userData.up = 1; r.moon.G.cast(T.pole.g, "live"); give(r); } }
        T.pole.g.position.set(this.x, y, this.z); T.pole.g.rotation.set(lean, this.flat(), lean * 0.6, "YXZ"); if (this.p !== "pick") T.hang.step(dt, 1);
    }
    off_() { if (!S().w.flag) { drop(T.pole.g); T.pole = null; } }
}
const once = (o, k, f) => { o.on = o.on || {}; if (!o.on[k]) { o.on[k] = 1; f(); } };
/** Under the word for her hand, the other thing she can do here: said by the prompt when she hasn't touched anything for a while */
function quietly(o, r) { if ((o.hint = o.hint || 0) < 0) return false; const s = Math.floor(o.t / 2.6) % 2; if (s && !ptr.down) how(r, FLAG.pick), (r.word = FLAG.in); return true; }
function keepFlag(f) { S().w.flag = f; Shared.planted(flagOf()); S().flag = Date.now(); keep({ up: 1 }, T.r.moon.me); saveSoon(); }
class Fix {
    constructor(r) { this.r = r; this.t = 0; const f = S().w.flag; free(r); this.move = byPole(r, f.x, f.z, f.yaw, { T: 0.9 }); take(r, "reach", shot(r, (f.yaw + 0.16) / D, 5.4, 0.9, f, 1.6, 50)); how(r, ""); }
    step(dt) { const r = this.r; this.t += dt; if (!this.on && this.move(dt)) { this.on = this.t; r.act.set("moonPush", 0.2, 30); } if (this.on) { const k = this.t - this.on; T.pole.g.rotation.z = -0.07 * Math.sin(k * 5) * Math.exp(-k * 1.6); if (k > 0.35 && !this.k) { this.k = 1; T.hang.kick(1, 3); Hum.thunk(0.12); talk(["L", FLAG.fixed]); happened("flag", { again: 1 }); } if (k > 2.6) { T.act = null; give(r); } } }
    off_() {}
}

// ══ 🐔 the chicken ══
class Chicken {
    constructor(G, r) { const m = this.m = hen(G); this.G = G; this.x = SPOT.chicken.x; this.z = SPOT.chicken.z; this.y = 0; this.yaw = 0.6; this.t = 0; this.st = "peck"; this.hops = 0; this.wait = 2; this.beak = 0; this.tag = new THREE.Object3D(); this.tag.position.y = 0.72; m.g.add(this.tag); G.obj.add(m.g); const l = []; let x = this.x, z = this.z; for (let i = 0; i < 11; i++) { l.push([x, z]); const a = 0.9 + i * 0.55; x += Math.sin(a) * (0.9 + (i % 3) * 0.35); z += Math.cos(a) * (0.9 + (i % 3) * 0.3); } this.rings = rings(G, l); G.obj.add(this.rings); void r; this.put(); }
    put() { const g = this.m.g; g.position.set(this.x, this.G.h(this.x, this.z) + this.y, this.z); g.rotation.set(this.tx || 0, this.yaw, this.tz || 0); }
    /** Up and over, slowly, to a place */
    fly(x, z, top = 1.5) { this.st = "fly"; this.a = { x: this.x, z: this.z, y: this.G.h(this.x, this.z) }; this.b = { x, z, y: this.G.h(x, z) }; this.v = Math.sqrt(2 * LOW.g * top); this.T = 2 * this.v / LOW.g; this.t = 0; this.y = 0; this.yaw = Math.atan2(x - this.x, z - this.z); this.G.dust(this.x, this.z, 0.35, null); }
    away(me) { let best = null, far = -1; for (let i = 0; i < 9; i++) { const a = Math.atan2(this.x - me.x, this.z - me.z) + (i - 4) * 0.33, d = 4.6, x = this.x + Math.sin(a) * d, z = this.z + Math.cos(a) * d, ok = Math.hypot(x - SPOT.chicken.x, z - SPOT.chicken.z) < 12 && Math.hypot(x, z) > 9 && Math.hypot(x - P0.x, z - P0.z) > 3 && !this.G.near(x, z, 0.8, []).some(b => b.r > 0.25), s = (ok ? 10 : 0) - Math.abs(i - 4) * 0.4 + Math.random(); if (s > far) { far = s; best = [x, z]; } } this.hops++; this.fly(best[0], best[1], 1.35); }
    step(dt, r) {
        const me = r.moon.me, d = Math.hypot(me.x - this.x, me.z - this.z), s = { peck: 0, flap: 0, turn: 0, up: 0, beak: 0, hop: 0 }; this.t += dt; this.c = (this.c || 0) + dt; this.beak = Math.max(0, this.beak - dt * 1.4); s.beak = this.beak * Math.abs(Math.sin(this.c * 16)); if (this.st === "held") { this.look(s, r); this.m.near(true); this.m.set(s); return; }
        if (this.st === "fly") { const k = clamp(this.t / this.T), q = this.a, b = this.b; this.x = mix(q.x, b.x, k); this.z = mix(q.z, b.z, k); this.y = mix(q.y, b.y, k) + this.v * this.t - LOW.g / 2 * this.t * this.t - this.G.h(this.x, this.z); this.tx = 0.30 * Math.sin(k * Math.PI * 2); s.flap = 0.55 + 0.45 * Math.sin(this.c * 26); s.up = 0.6; s.hop = 0.05 + 0.03 * Math.sin(this.c * 9); if (k >= 1) { this.st = "sit"; this.t = 0; this.y = 0; this.tx = 0; this.G.dust(this.x, this.z, 0.45, null); if (d < 8) Hum.touch(0.22); } }
        else {
            const look = d < 9; if (look) { s.turn = clamp(wrap(Math.atan2(me.x - this.x, me.z - this.z) - this.yaw), -1.3, 1.3); s.up = 0.25; if (Math.abs(s.turn) > 1.0) this.yaw += clamp(s.turn, -1, 1) * dt * 2.2; } else { const u = (this.c % 3.4) / 3.4; s.peck = u < 0.5 ? Math.max(0, Math.sin(u * 44)) * 0.9 : 0; s.turn = u > 0.6 ? Math.sin(u * 9) * 0.6 : 0; }
            const met = did("met"); if (!met && !S().met && d < 9.5) once(T.said, "hen", () => talk(["L", HEN.see])); if (!met && !S().met && d < 2.7 && this.hops < 4 && this.t > 0.7 && !T.act) { this.away(me); if (this.hops === 2) talk(["L", HEN.run]); } else if ((met || S().met) && !T.act && this.t > this.wait) { this.t = 0; this.wait = 5 + Math.random() * 6; const far = d > 9, a = far ? Math.atan2(me.x - this.x, me.z - this.z) + (Math.random() - 0.5) * 0.7 : Math.random() * 6.28, l = far ? 4.2 : 0.8 + Math.random(), x = this.x + Math.sin(a) * l, z = this.z + Math.cos(a) * l; if (Math.hypot(x, z) > 7.5 && Math.hypot(x - P0.x, z - P0.z) > 2.1 && Math.hypot(x, z) < 60 && Math.hypot(x - me.x, z - me.z) > 1.4 && !(S().w.flag && Math.hypot(x - S().w.flag.x, z - S().w.flag.z) < 1)) this.fly(x, z, far ? 1.5 : 0.35); } else if (!look && !S().met && this.t > 6) { this.t = 0; this.fly(this.x + Math.sin(this.c) * 0.8, this.z + Math.cos(this.c) * 0.8, 0.5); }
        }
        if (Math.random() < dt * 0.35) this.beak = Math.max(this.beak, 0.5); this.put(); this.m.set(s); this.m.near(d < 7);
        // out of the air, or when it has had enough of running
        if (!T.act && !did("met") && !S().met) { const h = this.y - me.air - (T.G.h(me.x, me.z) - this.G.h(this.x, this.z)); if (d < 0.95 && this.hops > 0 && h > -0.4 && h < 1.75 && (this.st !== "fly" || this.t > this.T * 0.35)) { T.act = new Hello(r, this, false); } }
    }
    look(s, r) { const q = _a.setFromMatrixPosition(r.her.obj.matrixWorld); this.G.obj.worldToLocal(q); s.turn = this.gaze != null ? this.gaze : 0; s.up = 0.18; s.flap = this.flap ? 0.5 + 0.5 * Math.sin(this.c * 22) : 0; }
    get easy() { return this.st !== "fly" && (this.hops >= 4 || S().met); }
    dispose() { this.m.dispose(); drop(this.rings); }
}
/** Nose to nose: there is no air between them, so nothing is heard till her helmet leans on the glass */
class Hello {
    constructor(r, c, again) { this.r = r; this.c = c; this.t = 0; this.again = again; this.p = "got"; const o = r.her.obj, a = Math.atan2(c.x - o.position.x, c.z - o.position.z); this.a0 = o.rotation.y; this.a1 = a; this.y0 = o.position.y; c.st = "held"; c.gaze = 0; c.flap = !again; take(r, "catch", null); this.from = c.m.g.position.clone(); this.lean = 0; this.jy = c.yaw; free(r); this.cam(3.1, 1.5); if (!again) { Hum.thunk(0.18); rumble(0.6, 0.4, 130); talk(["L", HEN.got]); } }
    cam(d, y) { const o = this.r.her.obj.position, a = this.a1, side = Math.cos(a - (128 * D - Math.PI / 2)) > 0 ? 1 : -1, az = (a + side * Math.PI / 2) / D, f = { x: o.x + Math.sin(a) * 0.24, z: o.z + Math.cos(a) * 0.24 }; this.r.moon.hold.cam = shot(this.r, az, d, y, f, 1.30, 40); }
    step(dt, P) {
        const { r, c } = this, G = r.moon.G, o = r.her.obj, bot = T.bot; this.t += dt; o.rotation.set(0, this.a0 + wrap(this.a1 - this.a0) * sm(this.t / 0.5), 0); const g = G.h(o.position.x, o.position.z); if (o.position.y > g) { this.fv = (this.fv || 0) - LOW.g * dt; o.position.y = Math.max(g, o.position.y + this.fv * dt); if (o.position.y === g) { G.dust(o.position.x, o.position.z, 0.3, null); Hum.touch(0.4); } } else o.position.y = g; r.act.set("moonHug", 0.2, 24); const y = o.rotation.y, k = sm(this.t / 0.55);
        const want = this.p === "close" ? 1 : 0; this.lean += (want - this.lean) * near(dt, 5); r.act.look.x = 0.10 * this.lean; r.act.add = { Spine: [0.10 * this.lean, 0], UpperArmL: [-0.10 * this.lean, 0], UpperArmR: [-0.10 * this.lean, 0] }; const D0 = mix(0.60, 0.49, this.lean), jy = o.position.y + 1.13 + 0.012 * Math.sin(this.t * 1.7); _a.set(o.position.x + Math.sin(y) * D0, jy, o.position.z + Math.cos(y) * D0); if (this.p !== "down") { c.m.g.position.lerpVectors(this.from, _a, k); c.yaw = this.jy + wrap(y + Math.PI - this.jy) * k; c.m.g.rotation.set(0.05 * Math.sin(this.t * 1.3), c.yaw, 0.04 * Math.sin(this.t * 1.1)); }
        if (this.p === "got") { how(r, ""); if (this.t > 1.2 && (this.t > 2.2 || quiet())) { c.flap = false; this.cam(2.6, 1.42); if (this.again) { this.p = "close"; this.t2 = 0; talk(...HEN.again, () => { this.p = "bye"; this.t = 1; }); } else { this.p = "deaf"; talk(...HEN.talk, () => { this.p = "ask"; this.t = 1; }); } } }
        else if (this.p === "ask") { press(r, HEN.lean); if (P.interact || (bot != null && this.t > 1.4) || this.t > 14) { this.p = "close"; how(r, ""); Hum.knock(0.10); rumble(0.4, 0.2, 60); r.moon.hold.act = "look"; talk(...HEN.close.slice(0, 8), () => { c.gaze = this.earth(); }, HEN.close[8], () => { later(0.2, () => { c.gaze = 0; }); }, HEN.close[9], () => { c.gaze = 0; }, HEN.close[10], () => { this.p = "bye"; this.t = 1; }); } }
        else if (this.p === "bye") { this.p = "down"; this.t = 0; this.from.copy(c.m.g.position); const x = o.position.x + Math.sin(y) * 0.95, z = o.position.z + Math.cos(y) * 0.95; this.to = _b.set(x, G.h(x, z), z).clone(); S().met = Date.now(); r.moon.hold.act = "reach"; }
        else if (this.p === "down") { const u = clamp(this.t / 1.1); r.act.set("moonDip", 0.2, 14); c.m.g.position.lerpVectors(this.from, this.to, sm(u)); if (u >= 1) { c.x = this.to.x; c.z = this.to.z; c.y = 0; c.st = "sit"; c.t = 0; c.wait = 3; c.yaw = wrap(c.yaw); r.act.look.x = 0; r.act.add = {}; T.act = null; give(r); happened("met"); } }
        else how(r, ""); if (T.quick) line.t = Math.min(line.t, 0.06);
    }
    /** Which way it turns its head to see Earth */
    earth() { return clamp(wrap(-52 * D - this.c.yaw), -1.5, 1.5); }
    off_() { this.c.st = "sit"; this.c.x = this.from.x; this.c.z = this.from.z; this.c.y = 0; }
}

// ══ 📞 Ima ══
function phone(r, dt) { const C = T.call; if (!C || C.st === "done") return; C.t += dt; if (C.st === "off") { if (!T.act && C.t > 0 && !r.moon.leaving) { const n = LIST.filter(did).length; if ((n >= 1 && C.t > 9) || C.t > 75) { C.st = "ring"; C.t = 0; C.b = 0; } } else if (T.act) C.t = Math.min(C.t, 4); return; } if (C.st === "ring") { if ((C.b -= dt) < 0) { C.b = 2.4; Hum.bell(0.035); rumble(0.2, 0.5, 260); T.lamp.visible = true; } if (T.lamp) T.lamp.visible = Math.sin(C.t * 9) > 0; } }
/** (after "Bye!" and three seconds: what Ima sees. The screens of Times Square only when she is really on them, in the moon's room with everybody) */
function answer(r) { const C = T.call; C.st = "on"; T.lamp.visible = true; const L = (S().n ? IMA.again : IMA.talk).map(q => (q[1] === "I already ate!" && !did("ate") ? ["L", IMA.hungry, q[2]] : q)); T.seen = !!T.onAir || inRoom(); L.splice(L.length - 2, 0, ["I", T.seen ? IMA.screens[S().n % IMA.screens.length] : IMA.building, 0.6]); talk(["L", IMA.get, 0.8], ...L, () => { C.st = "done"; T.lamp.visible = false; Hum.pop(0.03); happened("ima"); }); void r; }

// ══ all of it ══
/** The basket: beside her on the ground, or in her left hand */
function setBox(r, x, z, yaw, up = 0) { const g = T.box.g, G = r.moon.G; T.box.held = false; g.visible = true; g.position.set(x, G.h(x, z) + up, z); g.rotation.set(0, yaw, 0); G.cast(g, "still"); G.changed(); }
/** She carries it: it hangs from her hand and swings a little after her, slowly */
function carry(r, dt) {
    const M = r.moon, W = M.W, m = M.me; if (T.box.held) { const g = T.box.g; g.visible = true; hand(r, _a, true); const s = T.box, vx = W ? W.vx : 0, vz = W ? W.vz : 0, c = Math.cos(m.yaw), q = Math.sin(m.yaw), f = vx * q + vz * c; s.w = (s.w || 0) + (-1.9 * (s.a || 0) - 0.55 * (f - (s.f || 0)) / Math.max(dt, 1e-3) * 0.12 - 0.5 * (s.w || 0)) * Math.min(dt, 0.05); s.f = f; s.a = clamp((s.a || 0) + s.w * dt, -0.7, 0.7); g.rotation.set(s.a, m.yaw + Math.PI / 2, 0, "YXZ"); g.position.copy(_a); g.position.y -= 0.452 * Math.cos(s.a); g.position.x -= Math.sin(m.yaw) * 0.452 * Math.sin(s.a); g.position.z -= Math.cos(m.yaw) * 0.452 * Math.sin(s.a); g.rotation.set(0, m.yaw, 0); g.rotation.x = s.a; }
    if (T.pole && T.pole.held) { const g = T.pole.g; g.visible = true; hand(r, _a); r.act.add = Object.assign(r.act.add || {}, { ForeArmR: [-0.55, 0], UpperArmR: [0.05, -0.06] }); const lean = clamp(0.10 + 0.05 * (W ? W.sp : 0), 0, 0.3); g.rotation.set(lean, m.yaw + 1.25, 0, "YXZ"); g.position.copy(_a); _b.set(0, 1.02, 0).applyEuler(g.rotation); g.position.sub(_b); const h = T.G.h(g.position.x, g.position.z); if (g.position.y < h) g.position.y = h; T.hang.step(dt, 0.14); }
}
/** She stands on the ground (the first time, or again after a refresh): what is hers is there */
export function start(r) {
    const M = r.moon, G = T.G = M.G; clear(); T.r = r; T.said = {}; if (!r.moon.trashed) { r.moon.trashed = 1; r.trash.push({ dispose() { if (T.r === r) { clear(); T.r = null; } document.body.classList.remove("sp-moon", "sp-steer", "sp-held"); } }); } T.act = null; T.t = 0; T.still = 0; line.l.length = soon.length = 0; line.t = 0; ptr.down = false; const s = S(), f = s.w.flag, N = s.now, back = !!r.back && !M.seen && did("down"); M.seen = 1; if (!N) return; delete N.did.left;
    for (const k in kit.K) away(kit.K[k], true); T.ear = new THREE.Object3D(); G.obj.add(T.ear); T.lamp = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.13, 0.02), new THREE.MeshBasicMaterial({ color: "#FF7FB0" })); T.lamp.name = "Moon_phonelamp"; T.lamp.visible = false; if (r.suit && r.suit.kit) { T.lamp.position.set(0.268, 1.60, 0.03); T.lamp.rotation.y = Math.PI / 2; r.suit.kit.add(T.lamp); }
    // the table (once laid, it stays), the basket, the flag or the mop it will be, the chicken, a potato
    if (s.ate || did("laid")) { T.cloth = made(G, "cloth"); T.cloth.lie(); T.food = FOOD.map((_, i) => { const m = made(G, "food" + i), to = [[0.02, 0.05], [-0.42, 0.42], [-0.38, -0.40]][i]; m.position.set(P0.x + SIDE[0] * to[0] - EYE[0] * to[1], 0, P0.z + SIDE[1] * to[0] - EYE[1] * to[1]); m.position.y = G.h(m.position.x, m.position.z) + 0.035; m.rotation.y = i * 0.8 + 0.4; G.obj.add(m); return m; }); serve(G); }
    T.box = made(G, "box"); G.obj.add(T.box.g); T.box.held = !did("ate"); if (did("ate")) setBox(r, P0.x + SIDE[0] * 0.55, P0.z + SIDE[1] * 0.55, HIS.yaw + 0.5, 0.03); T.box.lid(0); T.box.g.visible = !T.box.held;
    T.pole = { g: new THREE.Group(), held: !f, wait: false }; T.pole.g.add(made(G, "mop")); T.pole.g.name = "Moon_flag"; T.pole.g.visible = !T.pole.held; T.hang = made(G, "hang"); if (f && (f.cloth !== 1 || f.edge)) T.hang.look(clothTex(f.cloth, f.edge)); T.hang.mesh.position.set(0.02, POLE.bar, 0); T.pole.g.add(T.hang.mesh); G.obj.add(T.pole.g); if (f) { T.pole.g.position.set(f.x, G.h(f.x, f.z) - POLE.deep, f.z); T.pole.g.rotation.set(0, f.yaw, 0); T.hang.kick(0.5, 1.4); } else T.hang.rest(0.14); G.cast(T.pole.g, "live"); if (T.box.held) G.cast(T.box.g, "live");
    T.hen = made(G, "hen"); G.cast(T.hen.m.g, "live", 0.6); if (!s.w.stone && !did("stone")) { const x = -4.5, z = 33.5; T.stone = made(G, "stone"); T.stone.position.set(x, G.h(x, z), z); G.obj.add(T.stone); G.cast(T.stone, "still"); } Shared.planted(flagOf()); M.cloth = T.cloth ? 1 : 0; T.call = { st: did("ima") ? "done" : "off", t: 0 }; for (const m of [T.cloth && T.cloth.mesh, ...(T.food || [])]) if (m) G.cast(m, "still");
    if (!back) { keep({ down: 1 }, M.me); emit("space:moon", { step: "down" }); later(2.4, () => talk(["L", s.n ? SAY.again : SAY.first])); if (r.way === "job") later(8, () => talk(["R", SAY.job], ["L", SAY.jobL], ["R", SAY.jobR])); } if (r.saw && !r.saw.includes("moon")) r.saw.push("moon"); for (const q of more) q.start(r, back);
}
/** Lunch lies there: from now on it's one thing */
function serve(G) { const L = T.food; if (!L || L.length < 3) return; const m = join("Moon_lunch", L); G.obj.add(m); for (const f of L) { f.removeFromParent(); f.geometry.dispose(); if (f.material !== m.material) f.material.dispose(); } T.food = [m]; G.cast(m, "still"); }
function clear() { if (T.act && T.act.off_) try { T.act.off_(); } catch (e) { /* */ } T.act = null; for (const q of more) q.clear(); if (T.cloth) T.cloth.dispose(); for (const m of T.food || []) drop(m); if (T.box) T.box.dispose(); if (T.pole) drop(T.pole.g); if (T.hen) T.hen.dispose(); for (const m of [T.stone, T.lamp]) drop(m); if (T.ear) T.ear.removeFromParent(); T.cloth = T.food = T.box = T.pole = T.hang = T.hen = T.stone = T.lamp = T.ear = T.call = null; }
/** She goes: up the ladder, or the ride is over */
export function stop(r) { if (T.r !== r) return; for (const q of more) q.stop(r); if (S().now) { keep({ left: 1 }, r.moon.me); if (r.way === "job") r.job = { id: "further", grade: LIST.filter(did).length / LIST.length }; emit("space:moon", { step: "up" }); } if (T.act) { if (T.act.off_) T.act.off_(); T.act = null; } if (T.box && T.box.held) T.box.g.visible = false; if (T.pole && T.pole.held) T.pole.g.visible = false; line.l.length = soon.length = 0; if (r.act) { r.act.add = {}; } }
/** What she can do where she stands (one word at a time, the nearest thing first) */
export function words(r) {
    const M = r.moon, m = M.me; T.do = null; if (!T.box || T.act || !m) return null; const d = p => Math.hypot(p.x - m.x, p.z - m.z), s = S(), set = (w, f) => { T.do = f; return w; }; if (T.call && T.call.st === "ring") return set(IMA.ring, () => answer(r)); if (m.air > 0.05) return null;
    if (!did("ate") && d(P0) < 3.2) return set(T.cloth ? PIC.sit : PIC.lay, () => { T.box.held = false; if (T.cloth) setBox(r, P0.x + SIDE[0] * 0.55, P0.z + SIDE[1] * 0.55, HIS.yaw + 0.5, 0.03); T.act = new Picnic(r); if (T.pole.held) free(r); });
    if (T.hen && T.hen.easy && !did("met") && d(T.hen) < 2.3) return set(HEN.hi, () => { T.act = new Hello(r, T.hen, !!s.met); }); if (T.stone && d(T.stone.position) < 1.5) return set(STONE.take, () => pocket(r));
    for (const q of more) { const w = q.words(r, d); if (w) return set(w[0], w[1]); }
    if (T.pole.held && T.still > 0.45 && mayStand(m.x + Math.sin(m.yaw) * 0.52, m.z + Math.cos(m.yaw) * 0.52)) return set(FLAG.here, () => { T.pole.held = false; r.act.add = {}; T.act = new Plant(r); }); if (!T.pole.held && s.w.flag && !did("flag") && d(s.w.flag) < 2.2) return set(FLAG.fix, () => { T.act = new Fix(r); }); return null;
}
function pocket(r) { const o = r.her.obj, q = T.stone.position, a = Math.atan2(q.x - o.position.x, q.z - o.position.z); let t = 0; free(r); const p0 = q.clone(); take(r, "reach", shot(r, a / D + 78, 2.7, 1.1, q, 0.75, 46)); T.act = { step(dt) { t += dt; how(r, ""); o.rotation.y += wrap(a - o.rotation.y) * near(dt, 8); r.act.set(t < 1.0 ? "moonDip" : "moonHold", 0.2, 22); o.position.y = r.moon.G.h(o.position.x, o.position.z) - 0.10 * sm(t < 1 ? t * 2 : 2 - t); if (t > 0.7) { hand(r, _a); _a.y -= 0.03; q.lerpVectors(p0, _a, sm((t - 0.7) / 0.35)); } if (t > 1.4) once(this, "say", () => talk(["L", STONE.said])); if (t > (T.quick ? 1.6 : 4.4)) { drop(T.stone); T.stone = null; T.act = null; give(r); happened("stone"); r.moon.G.changed(); } }, off_() {} }; }
/** A small phone doesn't draw what is a pixel or two from here: the potato, the rings the jar left (a still shadow is kept, so it's told) */
function small(G, m) { const see = (o, x, z, d) => { const on = Math.hypot(x - m.x, z - m.z) < d + (o.visible ? 1 : 0); if (o.visible === on) return false; o.visible = on; return true; }; if (T.hen) see(T.hen.rings, SPOT.chicken.x, SPOT.chicken.z, 20); if (T.stone && !T.act && see(T.stone, T.stone.position.x, T.stone.position.z, 15)) G.changed(); }
/** Every frame */
export function step(r, dt, P) {
    if (T.r !== r || !T.box) return; if (SHORT[r.word]) r.word = SHORT[r.word]; const M = r.moon, m = M.me, G = M.G; T.t += dt; const W = M.W; T.still = !T.act && W && W.sp < 0.15 && !m.air ? T.still + dt : 0; if (!T.act && m.air > 2.4) { if (!T.up) { T.up = 1; emit("space:moon", { step: "jump", high: m.air }); } } else if (m.air === 0) T.up = 0;
    if (T.do && P.interact && !T.act && !M.leaving) { const f = T.do; T.do = null; P.interact = false; press(r, ""); f(); } if (T.act) T.act.step(dt, P); else keep(null, m); carry(r, dt); for (const q of more) q.step(r, dt); if (T.hen) T.hen.step(dt, r); if (G.tier === "low") small(G, m); if (T.hang && T.pole && !T.pole.held && !T.pole.wait && !(T.act instanceof Plant) && Math.hypot(T.pole.g.position.x - m.x, T.pole.g.position.z - m.z) < 34) T.hang.step(dt, 1);
    for (const f of T.food || []) { const q = f.userData.fly; if (!q) continue; q.t += dt; const k = clamp(q.t / 1.5), h = 1.5 * 1.5 * LOW.g / 8, y1 = G.h(q.b[0], q.b[1]) + 0.035; f.position.set(mix(q.a[0], q.b[0], k), mix(q.a[1], y1, k) + h * 4 * k * (1 - k), mix(q.a[2], q.b[1], k)); f.rotation.y = k * 1.2; if (k >= 1) { f.userData.fly = null; Hum.touch(0.12); if (T.food.length > 2 && !T.food.some(x => x.userData.fly)) { serve(G); break; } } } phone(r, dt); speak(r, dt); if (r.her) { _a.copy(r.her.obj.position); T.ear.position.set(_a.x + 0.34 * Math.cos(m.yaw), _a.y + 1.85, _a.z - 0.34 * Math.sin(m.yaw)); }
}

// ══ 🔖 after a refresh ══
const FIELD = PH.field; PH.field = (r, dt, P) => { if (r.to === "moon" && !r.grass) { r.grass = 1; keep({ grass: 1 }); } FIELD(r, dt, P); };      // (down on the grass: from now on a refresh finds her home, ways.js › landed)
PH.m_wake = (r, dt) => { r.wk = (r.wk || 0) + dt; if (r.bk) { r.bk = null; ctx.space.clock.book(null); emit("space:book", { t0: null }); } if (r.wk > 75) finish(r, "abort", "slow"); };
/** o = { now, awake() } → the ride's result | null. Behind her closed eyes: the site, the ship, the ground, and she on it, where she stood; then awake() opens them. Nothing of the way there runs, nothing is paid again */
export async function back(o) {
    const N = o.now, sp = ctx.space, wait = async (f, s) => { const t0 = performance.now(); while (!f()) { if (performance.now() - t0 > s * 1000) return false; await new Promise(q => setTimeout(q, 60)); } return true; };
    if (!(await wait(() => ctx.state === "footRun" && ctx.foot.debug.F && sp.site.built(), 60)) || !(await sp.ride.warm())) return null; const at = N.at && !N.did.left ? { x: N.at[0], z: N.at[1], yaw: N.at[2] } : null; let on = null;
    const p = sp.ride.go({ way: N.way, role: N.role, trick: N.trick, job: N.way === "job" ? "further" : null, to: "moon", quick: true, back: true }); if (!(await wait(() => { const r = on = ctx.space.debug.Orbit.debug.RD.on; return r && r.back; }, 8))) return null; go(on, "m_wake");
    const up = (async () => { if (!(await wait(() => on.over || (on.ready >= 2 && on.suit && on.act), 80)) || on.over) return; const M = MW.api && (await MW.api.load()); if (M && M.Far) await wait(() => on.over || M.Far.made(on), 40); if (on.over) return; if (!(M && M.Far && M.Far.land(on) && Ground.begin(on, at))) Ground.drop(on, at); on.back = true; if (!at && on.moon.cam) on.moon.cam.mix = 1; const f0 = on.frames || 0; await wait(() => on.over || (on.frames || 0) > f0 + 5, 20); if (!on.over) o.awake(); })();
    up.catch(e => { console.error("[space moon] wake", e); try { if (!on.over) finish(on, "abort", "wake"); } catch (x) { /* it ends by itself */ } }); return p;
}
/** For the town (town.js), whose things are done with the same hands */
export const HANDS = Object.assign(Object.create(null), { T, SEAT, ptr, take, free, gather, hop, shot, hands, how, talk, later, quiet });
export const thereDebug = { T, table, rules, line, mayStand, Picnic, Plant, Hello, Chicken, answer, SEAT, ptr };
/** What another part's own things to do up there are made of; it puts itself in `more` (all.js): { start(r, back), step(r, dt), words(r, d) → [word, f] | null, stop(r), clear() } */
export const tools = { T, MAKE, SHORT, S, did, take, give, free, hop, shot, hand, hands, talk, later, quiet, how, made, setBox };
