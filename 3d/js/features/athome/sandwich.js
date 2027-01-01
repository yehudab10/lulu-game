// features/athome/sandwich.js — THE SANDWICH (season 2, chapter 4: 4.3; docs/next/home/platz.md), place "sandwich": a parked car in the evening, half a sandwich each; then two streets with people at home in them. By itself: storymode.html?storymode=1&try=sandwich (&from=eats | street | second)
// Eating: ✋ is one bite, and nothing asks for the next one. Whoever leaves it alone sits there with the two of them while it gets dark; after a good minute Platz rolls up her cloth.
// Driving: gas, brake and wheel are the player's, the car keeps its lane. Fast, the lens is low behind the car and the windows are strips of light; the slower, the further it comes round and up to them, and the more one hears. That's all there is to it: no meter, and nobody says so.
// The second street: nobody asks for anything. Whoever slows down there gets a look (know.js › slowed). Whoever doesn't, isn't told.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { input, glyph } from "../../input.js";
import { ensureModels } from "../../models.js";
import { SEE } from "../../core/seethrough.js";
import * as HUD from "../../hud.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import * as FOLK from "../fivemin/people.js";
import { know } from "../fivemin/know.js";
import { promptAt } from "../fivemin/night.js";
import { waits } from "../fivemin/waits.js";
import { lulu } from "../fivemin/neighbors.js";
import { platz, readyPlatz, settle, luluIn, spread } from "../fivemin/platz.js";
import { platzDoes } from "../fivemin/platzacts.js";
import { platzCar, readyCar } from "../fivemin/platzcar.js";
import { lunchtime, rolls, bitten, flat, POSES } from "../fivemin/platzlunch.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import { toLocal, wx, wz, wH, lH } from "../town/plan.js";
import { Evening } from "./evetown.js";
import { OnWheels } from "./graywheel.js";
import { WarmRooms, readyRooms, FIRST, SECOND } from "./warmrooms.js";
import { pic } from "./front.js";
import { tone } from "./sound.js";
import "./lines.js";
NEEDS.sandwich = ["night-out", "engine-idle", "tires-dry", "light-clunk", "sleeve", "paper-on", "crumb", "foil", "spoon", "dish-give", "sweep-brush", "paper", "bite"];
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Where they eat (the town's own meters), what time it is and how much later when they're done, how bright · bites: so many, and her half is gone · alone: thumbs off for so long, and she takes one herself · bird: after so many bites, so much later and for so long the third one at this lunch · stay: how long they sit there after everything's been seen to, at most */
export const EAT = { x: -169.0, z: 14, time: 0.522, late: 0.026, bright: { hemi: 1.6, sun: 1.3 }, bites: 4, first: 5, alone: 8, bird: [2, 1.9, 2.6], stay: 36 };
/** The two streets: her lane, from where to where, what time it is · quick, slow: from here on the lens is all the way behind her, all the way at the windows (m/s) · most: an old car · self: how fast it goes when nobody drives, before and after she has said it, and in the second street · eager: standing for so long, or in the street for so long, and it creeps on, till the brake is let go */
export const ROAD = { x: -166.4, z0: 54, z1: 134, time: 0.556, bright: { hemi: 1.45, sun: 0.8 }, quick: 7.0, slow: 3.0, most: 8.6, self: [6.8, 3.6, 5.4], idle: 3.0, eager: [9, 26], creep: 3.4, asks: 57, look: 3.5 };
/** the house fronts: where they stand (their faces look east), where they end */
export const FRONT = { x: -173.3, z1: 141 };
/** The lens, upright and lying down, in the car's own meters: before the windshield · low behind her · up at the windows */
export const LENS = { bird: [{ at: [-0.47, 1.26, 2.42], up: 0.15, fov: 38 }, { at: [-0.72, 1.16, 2.25], up: 0.10, fov: 20 }], faces: [{ at: [0, 1.98, 2.90], to: [0, 1.27, 0.1], fov: 44 }, { at: [0, 1.78, 2.65], to: [0, 1.06, 0.1], fov: 29 }], quick: [{ at: [0.9, 2.3, -5.4], to: [-1.5, 2.7, 6.0], fov: 62 }, { at: [1.0, 2.1, -5.2], to: [-1.9, 2.3, 6.0], fov: 46 }], slow: [{ at: [4.7, 5.6, -4.4], to: [-6.2, 3.75, 1.0], fov: 66 }, { at: [6.4, 4.9, -5.6], to: [-6.7, 3.45, 1.8], fov: 48 }] };
/** her eyes on it, lids nearly shut: from under her hair a look down is a cross one otherwise */
const SAVORS = { blink: 0.93, smile: 0.72, browL: 0.55, browR: 0.55 };
/** her own half: so much higher than Platz has hers (the rim of the wheel is in front of it), and so far up to her mouth */
const HOLD = { up: 0.115, by: 0.045 };
let N = null; export const now = () => N;
const Q = () => new URLSearchParams(location.search), ok = n => N === n;
export const need = () => Promise.all([ctx.town.load("midwood"), ensureModels(["town_lamp"]), FOLK.ready("lulu"), readyPlatz("all"), readyCar(), readyRooms(), void load("sandwich")]);
/** what lies under a car that stands */
export function shade(own, car) { const t = own(pic(64, 128, x => { x.filter = "blur(7px)"; x.fillStyle = "rgba(7,7,13,.8)"; x.beginPath(); x.roundRect(12, 14, 40, 100, 10); x.fill(); })), s = new THREE.Mesh(own(new THREE.PlaneGeometry(1.9, 3.7).rotateX(-PI / 2)), own(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))); s.position.y = 0.02; s.renderOrder = 3; car.obj.add(s); return s; }
/** the small light under the roof: two faces */
export function domelight(car, k = 1.5) { const l = new THREE.SpotLight("#ffe0ae", k, 3.2, 1.25, 0.8, 1.0); l.position.set(0, 1.34, 1.05); l.target.position.set(0, 0.80, -0.2); car.obj.add(l, l.target); return l; }
/** a lens that's fixed to a car */
export function lens(cam, obj, at, to, fov) { obj.updateWorldMatrix(true, false); obj.localToWorld(at); obj.localToWorld(to); cam.up.set(0, 1, 0); cam.position.copy(at); cam.lookAt(to); if (Math.abs(cam.fov - fov) > 0.005) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); SEE.off(); }
/** a ✋ that's right there in the picture: a finger anywhere on it will do, on the sign itself as well (that lies above the picture and keeps the finger to itself). on(): is it up; back: take it off again */
export function touches(on, press) { const down = e => { if (e.button <= 0 && !ctx.paused && on() && !(e.target.closest && e.target.closest("button, a, input, select, [role=button], .prompt"))) press(); }; /* (.prompt, the ✋ in the picture: night.js presses that one, and it would count twice) */ document.addEventListener("pointerdown", down); return () => document.removeEventListener("pointerdown", down); }
export const SKY = { top: "#30323a", low: "#7a6a5c", ground: "#1b1a1d", gloss: 0.5 };
class Sandwich {
    constructor(W, o) {
        this.o = o; this.t = 0; this.trash = []; this.own = x => (this.trash.push(x), x); this.Z = waits(); this.M = mouth(); this.v = new V3(); this.q = new V3(); this.a = new V3(); this.b = new V3(); const from = o.from || "", street = from === "street" || from === "second", A = street ? ROAD : EAT;
        const eve = this.eve = new Evening(W, { time: A.time, bright: A.bright }), root = this.root = new THREE.Group(); root.name = "smSandwich"; eve.town.root.add(root); this.p = platz(); this.L = lulu(); this.D = platzDoes(this.p); this.D.on = w => this.hears(w); this.k = 0; this.rooms(from === "second" ? 2 : 1);
        this.off = touches(() => N === this && this.ask, () => this.bite(true)); this.idle = 0; if (street) this.drives(from === "second" ? 2 : 1); else this.parks(from); void this.plays(from).catch(e => console.error("[sandwich]", e));
    }
    rooms(i) { if (this.R) this.R.dispose(); const R = this.R = new WarmRooms(this.own, { rooms: i === 2 ? SECOND : FIRST, style: i - 1, low: gfx.tier === "low" }); R.g.position.set(FRONT.x, 0.1, FRONT.z1); R.g.rotation.y = PI / 2; this.root.add(R.g); this.street = i; this.said = {}; }
    // ── the sandwich
    parks(from) {
        const car = this.car = platzCar(), p = this.p, L = this.L; this.phase = "eat"; settle(car); car.sky(SKY); car.clock(7, 5); car.obj.position.set(EAT.x, 0.03, EAT.z); this.root.add(car.obj); this.shade = shade(this.own, car); this.lamp = domelight(car); luluIn(L, car, "driver"); L.feel("smile"); this.shot = "faces"; this.eve.car({ x: EAT.x, z: EAT.z + 6, h: 0 });
        const D = L.def.poses, lap = D.platzdrive, me = this; D.platzeats = { ...lap, L: { ...POSES.lunchLift.L }, R: { ...POSES.lunchLift.R }, head: [0.02, 0, 0], live(S) { const k = me.up || 0; for (const g of ["L", "R"]) { S[g].h[1] += HOLD.up + HOLD.by * k; S[g].h[2] -= 0.020 * k; } S.head[0] += 0.08 * k; } }; D.platzlap = { ...lap, head: [0.10, 0, 0], L: flat(1, 0.13, 0.26, 0.485), R: flat(-1, 0.13, 0.26, 0.485) };
        const E = this.E = lunchtime(p, car, "passenger"); this.till = 5.2; this.n = 0; this.up = 0; this.last = 0; this.bird = { x: 0, z: 1.26, to: [0, 1.26], wait: 2, yaw: PI }; E.pigeon.obj.position.set(-0.30, 0.95, 1.26); if (from === "eats") { while (E.t < 5.1) E.update(1 / 30); }
    }
    /** her half: from Platz's hand into her own two */
    async takes() {
        const { D, E, L, p, Z } = this; E.lunch.half[1].visible = false; L.look(p.B.handL); const o = D.does("offers", { what: "half", look: L.B.head }); void talk.say("itsegg"); await o; await Z.when(() => talk.idle(), 6); const g = D.gives(L.obj), h = this.half = g.children[0]; L.obj.attach(h); g.removeFromParent(); L.pose("platzeats", 0.45); const a = h.position.clone(), q = h.quaternion.clone(), to = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.62, PI / 2, 0)); L.look(null); await Z.over(0.55, k => { h.position.lerpVectors(a, this.v.set(0, 0.632 + HOLD.up, 0.292), k); h.quaternion.copy(q).slerp(to, k); }); D.free(); p.look(null);
    }
    /** one bite. Hers */
    bite(hers) {
        if (!this.ask || this.eats && this.eats < 1.5) return; this.shot = "faces"; if (!hers && this.n >= 3) { this.last = this.t; return; } this.eats = 1e-3; this.last = this.t; if (hers) this.hand = (this.hand || 0) + 1; const n = ++this.n; void this.Z.wait(0.5).then(() => { if (!ok(this)) return; this.M.play("bite", { vol: 0.16 }); if (n < EAT.bites) bitten(this.half, n); else { this.half.visible = false; this.ask = false; void this.Z.wait(0.7).then(() => ok(this) && this.L.pose("platzlap", 0.5)); } if (n === EAT.bird[0]) void this.Z.wait(EAT.bird[1]).then(() => { if (!ok(this) || this.n !== n || !this.ask || this.shot !== "faces") return; this.shot = "bird"; void this.Z.wait(EAT.bird[2]).then(() => { if (ok(this) && this.shot === "bird") this.shot = "faces"; }); }); if (n === 1) void this.Z.wait(1.6).then(() => ok(this) && this.good()); });
    }
    async good() { await talk.say("itsgood", 0.2); this.consider = true; }
    eating(dt) {
        const { E, D, L, p } = this; ctx.atmos.debug.time(EAT.time + EAT.late * ease(this.t / 85)); if (D.now) { D.update(dt, { sit: true, talk: talk.speaking() === "platz" }); E.pigeon.update(dt); } else if (this.fold) { this.fold(dt); p.update(dt, { sit: true }); E.pigeon.update(dt); } else {
            // (Platz looks at her half as if she had never considered it: only while she chews, and what she was about to do waits so long)
            const t = E.t; if (this.consider && !this.seen && (E.now === "chew" && t > 22 && t < 25 || E.now === "again" && t > 27.2 || E.over > 1.5)) { this.seen = 2.6; p.only = 0; p.look(E.lunch.half[0].getWorldPosition(this.v).clone()); p.feel("oh"); } const held = this.seen > 0 && (this.seen -= dt) > 0; if (this.seen !== undefined && this.seen <= 0 && !this.back) { this.back = true; p.feel("soft"); p.look(this.car.obj.localToWorld(new V3(-0.33, 1.12, 9))); }
            if (E.t < this.till || E.over > 0) { E.update(held || E.t >= this.till ? 0 : dt); if (held) p.update(dt, { sit: true }); } else { E.t = this.till; p.update(dt, { sit: true }); }
        }
        this.walks(dt); if (this.ask && !this.fold) { const quick = this.t - this.last; if (quick > (this.n ? EAT.alone : EAT.first)) this.bite(false); if (E.over > EAT.stay || E.over > 3 && this.hand >= EAT.bites) this.ends = true; } if (!this.ask && this.n >= EAT.bites && E.over > 3.5) this.ends = true;
        // her half goes where her hands go; and she chews
        if (this.eats) { this.eats += dt; const t = this.eats; this.up = ease(t / 0.42) * (1 - ease((t - 0.75) / 0.55)); if (t > 6) this.eats = 0; } if (this.half && this.half.visible && this.n + 1 && this.phase === "eat" && !this.fold && !D.now) this.half.position.set(0, 0.632 + HOLD.up + HOLD.by * this.up, 0.292 - 0.020 * this.up);
        const aside = /^(nobody|crust|nothing)$/.test(E.now) && E.over < 0.5, c = this.t % 17; if (this.half && !this.fold) { const at = aside || this.up > 0.1 ? 1 : c > 13 ? 2 : c > 8 ? 3 : 0; if (at !== this.sees) { this.sees = at; L.feel(at === 1 ? SAVORS : "smile"); L.look(at === 1 ? L.obj.localToWorld(new V3(0, 0.80, 1.40)) : at === 2 ? p.B.head : at === 3 ? this.car.obj.localToWorld(new V3(2.2, 3.4, 9)) : null); } } L.update(dt, { sit: true, talk: talk.speaking() === "lulu" }); if (this.eats > 1.3 && this.eats < 5.5 && talk.speaking() !== "lulu") { const F = L.face_, a = 0.5 + 0.5 * Math.sin(this.t * 10); if (F && F.W && F.D.press !== undefined) F.W[F.D.press] = 0.20 + 0.40 * a; }
        this.car.update(dt);
    }
    /** the pigeon: on her side of the hood, and it walks */
    walks(dt) {
        const b = this.bird, w = +(innerWidth > innerHeight), o = this.E.pigeon, home = w ? -0.42 : -0.225, far = w ? -0.17 : 0, near = this.E.now === "crust" || this.E.now === "nobody" || this.E.now === "nothing" && this.E.over < 3; this.E.to.set(home + 0.04, this.hood(1.17 + far) + 0.012, 1.17 + far); b.wait -= dt; if (this.shot === "bird") { b.to = [b.x, b.z]; b.wait = Math.max(b.wait, 0.6); } else if (near) b.to = [0, 1.26]; else if (b.wait <= 0) { b.wait = 2.2 + 3.5 * Math.random(); b.to = [(Math.random() - 0.5) * (w ? 0.08 : 0.04), 1.18 + 0.20 * Math.random()]; }
        const dx = b.to[0] - b.x, dz = b.to[1] - b.z, d = Math.hypot(dx, dz), go = d > 0.012; if (go) { const s = Math.min(d, 0.16 * dt); b.x += dx / d * s; b.z += dz / d * s; } b.yaw += wrap((go ? Math.atan2(dx, dz) : this.shot === "bird" ? -0.75 : PI + 0.35) - b.yaw) * tau(dt, go ? 7 : 3); const O = o.obj; O.position.set(home + b.x, this.hood(b.z + far) + (this.shot === "bird" ? 0.014 : 0), b.z + far); O.rotation.y = b.yaw; if (go) o.update(0, { walk: true });
    }
    /** how high the hood is, a hand's breadth beside the middle: felt for from above, once */
    hood(z) { const Z0 = 0.98, H = this.hoods || (this.hoods = Array.from({ length: 10 }, (_, i) => { const c = this.car.obj, r = new THREE.Raycaster(c.localToWorld(new V3(-0.30, 2, Z0 + i * 0.05)), new V3(0, -1, 0), 0, 3), hit = r.intersectObject(c, true).find(q => !/Glass|Pigeon|Napkin|Paper/.test(q.object.name) && q.point.y > 0.5 && q.point.y < 1.1); return hit ? c.worldToLocal(hit.point.clone()).y : 0.95; })), a = cl((z - Z0) / 0.05, 0, 8.99), i = Math.floor(a); return lerp(H[i], H[i + 1], a - i); }
    // ── the streets
    drives(i) {
        const c = ctx.car, L = this.L, p = this.p; this.phase = "road"; ctx.atmos.debug.time(ROAD.time + 0.004 * (i - 1)); this.eve.bright = ROAD.bright; if (!this.G) { const G = this.G = new OnWheels(L, p); this.car = G.car; G.car.sky(SKY); G.car.lights(1, 0.1); this.lamp = domelight(G.car, 0); c.obj.visible = true; } L.pose("platzdrive", 0); L.look(null); L.feel("calm"); p.holds({ pen: 0, book: 0, rule: false }); p.pose("ride", 0); p.only = 0; p.look(null); p.feel("level");
        this.car.clock(10, 20 + 12 * i);          // (late; 4.4: ten to eleven)
        const v = Math.max(5, this.v0 || 0); c.place(wx(ROAD.x, ROAD.z0), wz(ROAD.x, ROAD.z0), wH(0)); c.vx = Math.sin(c.h) * v; c.vz = Math.cos(c.h) * v; c.vF = v; this.shot = "road"; this.idle = 0; this.auto = false; this.touched = false; this.stood = 0; this.T = 0; this.slowT = 0; this.k = i === 2 ? 0 : 0.2; this.film = 0; this.z = ROAD.z0; this.over = false;
    }
    controls(ctl, dt) {
        const c = ctx.car; if (this.phase !== "road") { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); c.vx = c.vz = 0; return; }
        const p = toLocal(c.pos.x, c.pos.z, {}), s = ctl.steer || 0, hands = Math.abs(s) > 0.1 || ctl.throttle > 0.05 || ctl.brake > 0.05, v = c.vF; this.x = p.x; this.z = p.z; this.T += dt; this.idle = hands ? 0 : this.idle + dt; if (hands) this.touched = true; const was = this.auto; this.auto = this.idle > ROAD.idle || !this.touched && this.idle > 0.6 || this.over || this.film > 0; if (this.auto && !was) this.stood = 0; this.stood = c.speed < 0.6 ? this.stood + dt : this.stood; if (!(ctl.brake > 0.05)) this.on = false; else if (this.stood > ROAD.eager[0] || this.T > ROAD.eager[1]) this.on = true; const on = this.on;
        ctl.boost = false; ctl.handbrake = false; ctl.hold = false; if (this.auto) { const want = this.film > 0 ? Math.max(2.2, this.film0) : ROAD.self[this.street === 2 ? 2 : this.said.slow ? 1 : 0]; ctl.throttle = v < want ? 0.5 : 0; ctl.brake = v > want + 0.5 ? 0.35 : 0; } else { if (v > ROAD.most - 0.8) ctl.throttle *= cl((ROAD.most - v) / 0.8); if (ctl.brake > 0.05 && v < 0.35) ctl.hold = true; if (on && v < ROAD.creep) { ctl.hold = false; ctl.brake = 0; ctl.throttle = 0.5; } }
        // the lane: the wheel moves her about in it, and that's all
        const to = ROAD.x - cl(s, -1, 1) * 0.55, da = wrap(Math.atan2(to - p.x, 5 + Math.max(0, v) * 0.45) - lH(c.h)); ctl.steer = cl(-da * 2.4, -1, 1); ctl.fine = false; ctl.analog = true; ctl.pull = 0; this.G.brakes = ctl.brake > 0.1 && v > 0.3;
        // the second street: nobody has asked
        if (this.street === 2 && !this.looked && !this.auto && this.z > ROAD.z0 + 6 && this.z < ROAD.z1 - 9) { this.slowT = v < ROAD.look ? this.slowT + dt : 0; if (this.slowT > 0.7) { this.looked = true; know("slowed", true); this.film = 3.1; this.film0 = v; } }
    }
    rolling(dt) {
        const { p, L, G, R } = this, c = ctx.car, v = Math.max(0, c.vF), k = 1 - cl((v - ROAD.slow) / (ROAD.quick - ROAD.slow)); this.k += (k - this.k) * tau(dt, k > this.k ? 0.95 : 1.7); this.v0 = v; if (this.film > 0) { const f = this.film; this.film -= dt; this.shot = "faces"; if (f > 2.35 && this.film <= 2.35) { p.only = 0; p.look(L.B.head); p.feel("soft"); } if (f > 0.75 && this.film <= 0.75) { p.look(this.sees); } if (this.film <= 0) this.shot = "road"; } this.car.glazed(this.shot !== "faces"); this.lamp.intensity = this.shot === "faces" ? 1.1 : 0;
        // where she looks: up at the next one. Straight ahead. Up
        let best = null, d = 1e9; for (const [id, r] of Object.entries(R.rooms)) { if (r.late || r.what === "drawn") continue; const z = FRONT.z1 - r.x, q = Math.abs(z - this.z - 5); if (q < d) { d = q; best = id; } } if (best !== this.best) { this.best = best; this.sees = R.at(best).clone(); this.since = 0; } this.since += dt; const upp = this.film <= 0 && (this.k > 0.45 ? this.since > 0.25 : this.since > 0.1 && this.since < 0.5); if (this.film <= 0 && upp !== this.upp) { this.upp = upp; p.pose(upp ? "lookup" : "ride", 0.5); p.look(upp ? this.sees : null); if (upp) p.feel("content"); } if (upp && this.film <= 0) p.look(this.sees);
        if (this.k > 0.72 && this.film <= 0 && !this.over) for (const [id, r] of Object.entries(R.rooms)) if (r.late && Math.abs(FRONT.z1 - r.x - this.z - 1.5) < 3.4) { this.lateT = (this.lateT || 0) + dt; if (this.lateT > 0.35 && R.lights(id)) { this.M.play("light-clunk", { vol: 0.12, rate: 1.6, pan: -0.4 }); this.lateT = 0; } }
        const sp = talk.speaking(); L.steer = -(c.steerVal || 0); L.update(dt, { sit: true, talk: sp === "lulu" }); p.update(dt, { sit: true, talk: sp === "platz" }); G.tick(dt); R.update(dt); this.homes(dt); if (this.z > ROAD.z1) this.over = true;
    }
    /** what one hears of them: next to nothing, and more the slower she goes */
    homes(dt) {
        const M = this.M, slow = 0.10 + 0.90 * this.k * this.k; for (const [, r] of Object.entries(this.R.rooms)) {
            if (r.late || r.what === "drawn") continue; const d = FRONT.z1 - r.x - this.z - 1.5, a = slow * Math.exp(-((d / 4.6) ** 2)); if (a < 0.03) { continue; } r.beat = (r.beat ?? 0.2) - dt; if (r.beat > 0) continue; const pan = cl(-0.45 + d * 0.08, -0.8, 0.3), q = Math.random();
            if (r.what === "table") { r.beat = 0.28 + 0.75 * q; M.play("spoon", { vol: 0.34 * a, rate: 1.1 + 0.35 * Math.random(), pan }); } else if (r.what === "dishes") { r.beat = 0.8 + 1.1 * q; M.play(q < 0.4 ? "dish-give" : "spoon", { vol: 0.30 * a, rate: 1.05 + 0.2 * q, pan }); } else if (r.what === "broom") { r.beat = 0.95; M.play("sweep-brush", { vol: 0.32 * a, rate: 1.1, pan, secs: 0.6 }); } else if (r.what === "reads") { r.beat = 3 + 2 * q; M.play("paper", { vol: 0.28 * a, pan, secs: 0.7 }); }
            else if (r.what === "piano") { const T = [60, 64, 67, 64, 65, 69, 67, 64, 62, 65, 64, 60], i = r.i = ((r.i ?? -1) + 1) % T.length; r.beat = i % 4 === 3 ? 0.62 : 0.31; note(T[i], 0.10 * a); } else r.beat = 9;
        }
    }
    hears(w) { const M = this.M; if (w === "glove" || w === "gloveshut") M.play("light-clunk", { vol: 0.40, rate: w === "glove" ? 1.2 : 0.9 }); }
    ears() {
        const M = this.M, E = this.E; M.to("night-out", this.phase === "eat" ? 0.34 : 0.22, { tc: 1 }); if (this.phase === "road") { const v = Math.max(0, ctx.car.vF); M.to("engine-idle", 0.16 + 0.12 * cl(v / 8), { tc: 0.25, rate: 0.85 + 0.055 * v, hz: 2200 }); M.to("tires-dry", 0.10 * cl(v / 8), { tc: 0.25, hz: 2600 }); } else if (!this.D.now && E.now !== this.heard) { this.heard = E.now; const S = { cloth: ["sleeve", 0.22], unwrap: ["paper-on", 0.26], ruler: ["sleeve", 0.16], cut: ["crumb", 0.24], away: ["sleeve", 0.14], bite: ["bite", 0.14], again: ["bite", 0.12], crust: null }[E.now]; if (S) M.play(S[0], { vol: S[1] }); } M.tick();
    }
    async plays(from) {
        const n = this, { Z, E, D, L, p } = n; if (n.phase === "eat") {
            // a cloth for each of them
            await Z.when(() => E.t >= 5.2); await D.does("glove", { car: n.car }); L.look(p.B.handR); await D.does("offers", { what: "napkin", look: L.B.head }); await Z.wait(0.45); L.pose("platzlap", 0.4); D.gives(null); const c = n.cloth = spread(L), roll = rolls(c); roll(0); n.M.play("sleeve", { vol: 0.2 }); await Z.over(1.0, roll); D.free(); p.only = 0; p.look(null); L.look(n.car.obj.localToWorld(new V3(-0.12, 1.12, 1.15))); await Z.wait(0.3); n.till = 17.95;
            await Z.when(() => E.t >= 17.9); await n.takes(); n.till = 99; await Z.when(() => E.t >= 19.2); n.ask = true; n.last = n.t; await Z.when(() => n.ends); n.ask = false;
            // that was long enough. She rolls it up herself
            const h = E.lunch.half[0], a = h.position.clone(), r0 = h.rotation.x, r2 = rolls(E.cloth); let t = 0; p.pose("lunchCloth", 0.5); p.feel("content"); p.look(null); L.look(p.B.handR); if (n.n < EAT.bites || n.half.visible) L.pose("platzlap", 0.5); const g = n.half.position.clone(); n.fold = dt => { t += dt; const k = ease(t / 0.55); h.position.set(lerp(a.x, 0, k), lerp(a.y, E.pack.position.y + 0.01, k), lerp(a.z, 0.245, k)); h.rotation.x = r0 * (1 - k); n.half.position.set(0, lerp(g.y, 0.455, k), lerp(g.z, 0.27, k)); n.half.rotation.x = 0.62 * (1 - k); p.lunch.cloth = 1 - ease((t - 0.8) / 1.2); if (t > 0.8) { r2(p.lunch.cloth); h.visible = E.pack.visible = p.lunch.cloth > 0.45; } }; await Z.wait(1.15); await stage.fade(1, 0.95); if (!ok(n)) return;
            E.stop(); n.half.removeFromParent(); n.cloth.removeFromParent(); n.cloth.geometry.dispose(); n.fold = null; L.obj.removeFromParent(); p.obj.removeFromParent(); n.car.dispose(); n.drives(1); await Z.wait(0.5); void stage.fade(0, 0.9);
        }
        if (n.street === 1) { await Z.when(() => n.z > ROAD.asks || n.T > 2); await talk.say("slowerhere"); n.said.slow = true; await Z.when(() => n.z > FRONT.z1 - n.R.rooms["9,1"].x - 5.5); void talk.say("newcurtains"); await Z.when(() => n.over && talk.idle(), 60); await stage.fade(1, 0.55); if (!ok(n)) return; n.rooms(2); n.drives(2); await Z.wait(0.45); void stage.fade(0, 0.75); }
        await Z.when(() => n.over && n.film <= 0); if (!ok(n)) return; n.done = true; const o = n.o; if (o.then || o.empty) { await stage.fade(1, 0.9); if (o.then) o.then(); else { o.empty(); stage.fade(0, 0.6); } }
    }
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); this.Z.tick(dt); if (N !== this) return; if (this.phase === "eat") { thumbs.pedals(false); thumbs.stick("off"); this.eating(dt); this.R.update(dt); } else { if (this.over) thumbs.pedals(false); thumbs.stick(this.over ? "off" : this.film > 0 ? "soft" : "on"); this.rolling(dt); } this.ears();
        if (this.ask && !ctx.paused) { const P = input.pressed || {}; if (P.interact || P.confirm) { P.interact = P.confirm = false; this.bite(true); } if (this.shot === "faces" && this.half.visible && !(this.eats > 0 && this.eats < 1.5)) promptAt(glyph("interact"), this.half.getWorldPosition(this.q), ctx.camera, 36); else HUD.prompt(""); this.asked = true; } else if (this.asked) { this.asked = false; HUD.prompt(""); }
    }
    look(dt, cam) {
        const w = +(innerWidth > innerHeight), v = this.v, q = this.q; if (this.shot === "bird") { const S = LENS.bird[w]; v.set(...S.at); q.copy(this.E.pigeon.obj.position); q.y += S.up; this.car.glazed(false); return lens(cam, this.car.obj, v, q, S.fov); } if (this.shot === "faces") { const S = LENS.faces[w]; v.set(...S.at); q.set(...S.to); this.car.glazed(false); return lens(cam, this.car.obj, v, q, S.fov); }
        // (along the street, not along her wheels: a lens doesn't wobble with the lane)
        const A = LENS.quick[w], B = LENS.slow[w], k = ease(this.k), c = ctx.car, x = this.x ?? ROAD.x, z = toLocal(c.pos.x, c.pos.z, this.a_ || (this.a_ = {})).z, round = Math.sin(k * PI) * 0.9; this.a.set(lerp(A.at[0], B.at[0], k) + round, lerp(A.at[1], B.at[1], k), lerp(A.at[2], B.at[2], k)); this.b.set(lerp(A.to[0], B.to[0], k), lerp(A.to[1], B.to[1], k), lerp(A.to[2], B.to[2], k)); this.xx = (this.xx ?? x) + (x - (this.xx ?? x)) * tau(dt, 3); v.copy(this.a).add(this.b0(z)); q.copy(this.b).add(this.b0(z)); lens(cam, this.root, v, q, lerp(A.fov, B.fov, k));
    }
    b0(z) { return (this.c0 || (this.c0 = new V3())).set(this.xx, 0, z); }
    dispose() { this.off(); this.M.stop(0.6); free("sandwich"); if (this.E) this.E.stop(); this.D.stop(); if (this.R) this.R.dispose(); if (this.G) this.G.free(); else this.car.dispose(); this.L.obj.removeFromParent(); this.p.obj.removeFromParent(); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); HUD.prompt(""); }
}
/** a piano, two rooms away */
const note = (n, vol) => tone(440 * 2 ** ((n - 69) / 12), 0.55, "triangle", vol);
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
export const PLACES = { sandwich: { need, make(W) { N = new Sandwich(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls: (ctl, dt) => N && N.controls(ctl, dt || 1 / 60), dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
/** what the place opens with next: { then: when it's over (the picture is black, whoever comes next brings it back), from: where in it } */
export const opens = (o = {}) => { make.o = { ...o, from: o.from || (o.then ? "" : Q().get("from") || "") }; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "sandwich", mirel: "none" }); ctx.sandwich = { get now() { return N; } }; }
