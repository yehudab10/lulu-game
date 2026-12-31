// features/athome/thatone.js — THAT ONE (season 2, chapter 4: 4.4; docs/next/home/platz.md), place "thatone": across from the house, in the spot from the last picture of chapter 2 (graycar.js › SPOT). By itself: storymode.html?storymode=1&try=thatone (&from=stands)
// From the front, and still. ✋ once: the wheel, straight. Whoever leaves it: Platz looks at the wheel until Lulu turns it.
// Whoever slowed down for the windows by herself (know.js › slowed): Platz looks up a moment longer before she says it. No more than that.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import { ensureModels, models, registerModels } from "../../models.js";
import { gfx } from "../../core/quality.js";
import * as HUD from "../../hud.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import * as FOLK from "../fivemin/people.js";
import { knows } from "../fivemin/know.js";
import { promptAt } from "../fivemin/night.js";
import { waits } from "../fivemin/waits.js";
import { crowd, readyCrowd } from "../fivemin/crowd.js";
import { lulu } from "../fivemin/neighbors.js";
import { platz, readyPlatz, settle, luluIn } from "../fivemin/platz.js";
import { platzDoes } from "../fivemin/platzacts.js";
import { platzCar, readyCar } from "../fivemin/platzcar.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import { Evening } from "./evetown.js";
import { SPOT, WINDOW, LENS as FROM, darkens } from "./graycar.js";
import { curb } from "./curb.js";
import { corner } from "./corner.js";
import { touches, lens, shade, domelight, SKY, LENS as NEAR } from "./sandwich.js";
import "./lines.js";
registerModels({ homesDog: "homes_dog" });          // (the story's page hasn't got the houses)
NEEDS.thatone = ["night-out", "engine-idle", "tires-dry", "brake-soft", "engine-off", "kerb", "light-clunk", "sleeve", "step-lulu"];
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** backs: from here into the spot (beside it, ahead of it), so many seconds, and this far from straight · alone: ✋ left alone for so long, and she looks at the wheel · longer: with slowed · watch: how long she looks at it · clock: ten to eleven */
export const ONE = { time: 0.560, bright: { hemi: 1.6, sun: 0.9 }, beside: 2.35, ahead: 5.7, secs: 4.6, askew: 0.13, off: 0.10, alone: 5.5, longer: 1.8, watch: 5.2, clock: [10, 50] };
/** upright and lying down; backs: from the spot, in the town's meters · clock: from the clock on the dashboard, in the car's */
export const LENS = { backs: [{ at: [1.95, 2.0, 12.8], to: [1.25, 0.95, 2.0], fov: 42 }, { at: [1.0, 1.9, 12.0], to: [1.0, 0.95, 2.0], fov: 25 }], clock: [{ at: [0.06, 0.10, -0.42], to: [0, 0, 0], fov: 30 }, { at: [0.06, 0.10, -0.42], to: [0, 0, 0], fov: 24 }] };
let N = null; export const now = () => N;
const Q = () => new URLSearchParams(location.search), ok = n => N === n;
export const need = () => Promise.all([ctx.town.load("midwood"), ensureModels(["town_lamp", "homesDog"]), FOLK.ready("lulu"), readyPlatz("all"), readyCar(), readyCrowd(), void load("thatone")]);
class One {
    constructor(W, o) {
        this.o = o; this.t = 0; this.trash = []; const own = this.own = x => (this.trash.push(x), x); this.Z = waits(); this.M = mouth(); this.v = new V3(); this.q = new V3(); const eve = this.eve = new Evening(W, { time: ONE.time, bright: ONE.bright }), T = eve.town, root = this.root = new THREE.Group(); root.name = "smThatone"; T.root.add(root); this.C = curb(root, own, gfx.tier === "low", (row, z) => row === 1 && z > 170); root.add(corner(own)); darkens(T, root, own); this.w = root.localToWorld(new V3(...WINDOW));
        const car = this.car = platzCar(), p = this.p = platz(), L = this.L = lulu(); settle(car); car.sky(SKY); this.shade = shade(own, car); root.add(car.obj); luluIn(L, car, "driver"); p.in(car, "passenger"); p.holds({ pen: 0, book: 0, rule: false }); this.lamp = domelight(car, 1.15); car.clock(...ONE.clock); car.lights(1, 0.10); p.def.poses.carpoint = { ...p.def.poses.ride, live: null, chest: [0.04, 0.10, 0], R: { h: [-0.070, 0.670, 0.330], e: [-0.6, -1, -0.2], f: [0.08, 0.10, 1], p: [0.9, -0.3, 0.1], g: 0.86, ix: 0.02, th: 0.55 } }; this.D = platzDoes(p); this.D.on = w => { if (w === "sleeve") this.M.play("sleeve", { vol: 0.24 }); if (w === "off") { this.off = true; this.M.play("engine-off", { vol: 0.45 }); car.lights(0, 0.06); } };
        this.shot = o.from === "stands" ? "backs" : "faces"; this.u = 0; this.straight = 0; this.runs = true; this.face = new THREE.Quaternion(); eve.car({ x: SPOT[0], z: SPOT[1] + 9, h: 0 }); this.finger = touches(() => N === this && this.ask, () => { this.pressed = true; }); this.dog(own); this.sets(); void this.plays(o.from || "").catch(e => console.error("[thatone]", e));
    }
    /** where the car is: u from beside the next spot to the curb, then straight */
    sets() {
        const { car } = this, x = z => ONE.off + (ONE.beside - ONE.off) * ease((z - 0.4) / (ONE.ahead - 0.9)), z = ONE.ahead * (1 - ease(this.u)), s = (x(z + 0.05) - x(z - 0.05)) / 0.1, k = ease(this.straight), h = lerp(Math.atan(s) + ONE.askew * ease((this.u - 0.45) / 0.5), 0, k); car.obj.position.set(SPOT[0] + lerp(x(z), 0, k), 0.03, SPOT[1] + z + 0.10 * Math.sin(k * PI)); car.obj.rotation.y = h; const dz = z - (this.z0 ?? z); this.z0 = z; car.roll += dz; return Math.abs(dz);
    }
    /** somebody walks by with a dog. Nothing else */
    dog(own) {
        const C = this.crowd = crowd({ n: 0, cast: [{ name: "man", p: "body trousers blouse short", top: "#5d6b4f", bottom: "#3b3f4a", hair: "#4b3a30" }], area: [-2, 2, -40, 40], shadow: false }); C.obj.position.set(SPOT[0], 0.14, SPOT[1]); this.root.add(C.obj); this.man = C.cast.man; C.put(this.man, -2.75, -19, 0); C.set(this.man, { armL: 0.35, armR: 0 });
        const d = this.pup = models.homesDog.clone(true); d.traverse(q => { if (q.isMesh) { q.material = own(q.material.clone()); q.castShadow = false; } }); C.obj.add(d); this.legs = ["Leg_FL", "Leg_BR", "Leg_FR", "Leg_BL"].map(n => d.getObjectByName(n)); this.tail = d.getObjectByName("Tail"); const g = own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(6), 3)); this.leash = new THREE.Line(g, own(new THREE.LineBasicMaterial({ color: "#5a2f26" }))); this.leash.frustumCulled = false; C.obj.add(this.leash); this.strolls(0);
    }
    strolls(dt) {
        const m = this.man, on = this.passes && this.shot === "faces" && m.z < (innerWidth > innerHeight ? -3.6 : -7.0); m.x = innerWidth > innerHeight ? -4.1 : -2.05; if (on) m.z += 1.0 * dt; this.crowd.obj.visible = !!on; if (!on) return; this.crowd.set(m, { stride: 0.55, armL: 0.35 }); this.crowd.update(dt); const d = this.pup, t = this.t, stop = Math.sin(t * 0.7) > 0.86; this.dz = (this.dz ?? 0.9) + ((stop ? 0.35 : 1.05) - (this.dz ?? 0.9)) * tau(dt, 1.2); d.position.set(m.x + 0.42, 0, m.z + this.dz); d.rotation.y = 0.12 * Math.sin(t * 1.3); this.legs.forEach((l, i) => { if (l) l.rotation.x = stop ? 0 : 0.5 * Math.sin(t * 9 + (i > 1 ? PI : 0)); }); if (this.tail) this.tail.rotation.y = 0.5 * Math.sin(t * 11); const a = this.leash.geometry.attributes.position; a.setXYZ(0, m.x + 0.22, 0.86, m.z + 0.14); a.setXYZ(1, d.position.x, 0.42, d.position.z + 0.12); a.needsUpdate = true;
    }
    async plays(from) {
        const n = this, { Z, D, L, p, M, car } = n, head = () => p.look(L.B.head); if (from !== "stands") {
            // she points; Lulu backs in
            p.pose("carpoint", 0); p.look(n.root.localToWorld(new V3(SPOT[0] - 0.4, 0.4, SPOT[1]))); L.look(n.root.localToWorld(new V3(SPOT[0], 0.5, SPOT[1] - 2))); await Z.wait(2.0); n.shot = "backs"; p.pose("ride", 0.6); await Z.wait(0.5); M.play("brake-soft", { vol: 0.16 }); let u = 0; await Z.when(dt => { u += (dt || 0) / ONE.secs; n.u = Math.min(1, u); return u >= 1; }); M.play("kerb", { vol: 0.18 }); p.look(null); L.look(null);
            // ✋ straight
            n.ask = true; const t0 = n.t; await Z.when(() => { if (n.pressed) return true; const t = n.t - t0; if (t > ONE.alone && !n.wheel) { n.wheel = true; p.look(car.obj.localToWorld(car.rim.clone())); p.feel("level"); void Z.wait(1.1).then(() => ok(n) && !n.pressed && L.look(p.B.head)); } return t > ONE.alone + 2.8; }); n.ask = false; L.look(null); await Z.over(1.5, k => { n.straight = k; }); M.play("brake-soft", { vol: 0.12 }); p.look(null); await Z.wait(0.45);
        } else { n.u = n.straight = 1; }
        n.shot = "faces"; await Z.wait(0.9); p.feel("busy"); await D.does("key", { car }); n.runs = false; await Z.wait(0.7);
        // she leans forward and looks up
        D.free(); p.pose("lookup", 0.9); p.feel("content"); p.only = 0; p.look(n.w); const up = n.t; await Z.wait(1.9 + (knows("slowed") ? ONE.longer : 0)); n.upFor = n.t - up; await talk.say("thatone", 0.1); L.look(n.w); L.feel("calm"); await Z.wait(0.55); n.shot = "seat"; await Z.wait(2.5); n.shot = "faces"; L.feel("surprised"); await Z.wait(0.35); n.loud = true; await talk.say("thatsme", 0.1); n.loud = false;
        // she turns to her, and looks at her for quite a while
        p.pose("ride", 0.8); head(); p.feel("level"); await Z.wait(0.7); L.look(p.B.head); L.feel("smile"); await Z.wait(3.0); await talk.say(knows("couch") < 3 ? "leavelighton" : "couchalot", 0.2); await Z.wait(0.5); L.feel("calm"); n.passes = true; n.man.z = innerWidth > innerHeight ? -9.0 : -12.4; L.look(null); p.look(null); await Z.wait(3.2);
        L.look(car.B.hourhand); await Z.wait(1.0); n.shot = "clock"; await Z.wait(1.9); n.shot = "faces"; L.look(p.B.head); await Z.wait(0.5); await talk.say("arefourover", 0.2); head(); await Z.wait(0.7); L.look(car.obj.localToWorld(new V3(-0.05, 1.10, 0.75))); await D.does("watch", { secs: ONE.watch, look: L.B.head }); D.free(); p.feel("level"); head(); L.look(p.B.head); await Z.wait(0.55); await talk.say("notover", 0.2); await Z.wait(0.5); L.feel("smile"); p.look(n.w); p.pose("lookup", 1.0); p.feel("content"); await Z.wait(0.9); L.look(n.w); await Z.wait(1.9); if (!ok(n)) return;
        n.done = true; const o = n.o; if (o.then || o.empty) { await stage.fade(1, 1.1); if (o.then) o.then(); else { o.empty(); stage.fade(0, 0.6); } }
    }
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); this.Z.tick(dt); if (N !== this) return; thumbs.pedals(false); thumbs.stick("off"); const { p, L, D, car, M } = this, sp = talk.speaking(), d = this.sets(), v = dt > 0 ? d / dt : 0; car.speed = v / 18; const st = this.u < 1 ? (this.u < 0.5 ? -0.7 : 0.8) * Math.sin(cl(this.u) * PI) : this.straight > 0 && this.straight < 1 ? 0.9 * Math.sin(this.straight * PI) : 0; car.steer += (st - car.steer) * tau(dt, 5); car.brake = this.off ? 0 : v < 0.05 ? 1 : 0; car.blink = this.u < 1 ? -1 : 0; car.update(dt); L.steer = -car.steer;
        L.update(dt, { sit: true, talk: sp === "lulu" }); D.update(dt, { sit: true, talk: sp === "platz" }); this.strolls(dt); M.to("night-out", 0.30, { tc: 1 }); M.to("engine-idle", this.runs && !this.off ? 0.20 : 0, { tc: 0.12, rate: 0.92 + 0.08 * v, hz: 2200 }); M.to("tires-dry", 0.05 * cl(v), { tc: 0.2, hz: 2600 }); M.tick();
        if (this.ask && !ctx.paused) { const P = input.pressed || {}; if (P.interact || P.confirm) { P.interact = P.confirm = false; this.pressed = true; } promptAt(glyph("interact"), car.obj.localToWorld(this.q.set(0, 0.62, 1.55)), ctx.camera, 0); this.asked = true; } else if (this.asked) { this.asked = false; HUD.prompt(""); }
    }
    look(dt, cam) {
        const w = +(innerWidth > innerHeight), v = this.v, q = this.q, n = this.shot; this.car.glazed(n === "backs" || n === "seat"); this.p.obj.visible = this.L.obj.visible = n !== "seat" && n !== "clock"; if (this.near === undefined) this.near = cam.near; const near = n === "clock" ? 0.06 : this.near; if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); }
        if (n === "backs") { const S = LENS.backs[w], k = this.k = (this.k || 0) + (ease((this.u - 0.35) / 0.65) - (this.k || 0)) * tau(dt, 2); v.set(SPOT[0] + S.at[0], S.at[1], SPOT[1] + S.at[2]); q.set(SPOT[0] + lerp(S.to[0], 0.25, k), S.to[1], SPOT[1] + S.to[2]); lens(cam, this.root, v, q, S.fov * (1 - 0.30 * k)); } else if (n === "faces") { const S = NEAR.faces[w]; v.set(...S.at); q.set(...S.to); lens(cam, this.car.obj, v, q, S.fov); }
        else if (n === "clock") { const S = LENS.clock[w], c = this.car.obj.worldToLocal(this.car.B.hourhand.getWorldPosition(new V3())); v.set(...S.at).add(c); q.set(...S.to).add(c); lens(cam, this.car.obj, v, q, S.fov); }
        else { const S = FROM.seat[w]; this.car.obj.updateWorldMatrix(true, false); v.set(...S.at); this.car.obj.localToWorld(v); this.root.worldToLocal(v); q.set(WINDOW[0], WINDOW[1] + S.off[1], WINDOW[2] + S.off[0]); lens(cam, this.root, v, q, S.fov); }
        this.root.getWorldQuaternion(this.face).invert().multiply(cam.quaternion); this.C.tick(this.face, SPOT[0], SPOT[1], 0.8); if (this.shot === "backs") { const l = this.C.real; l.position.y = 3.0; l.position.x += 4.6; l.position.z += 1.0; l.intensity *= 0.6; } /* (or the tree right in front of the lens is the brightest thing in the picture) */
    }
    dispose() { this.finger(); if (this.near !== undefined) { ctx.camera.near = this.near; ctx.camera.updateProjectionMatrix(); } this.M.stop(0.6); free("thatone"); this.D.stop(); this.crowd.dispose(); this.L.obj.removeFromParent(); this.p.obj.removeFromParent(); this.car.dispose(); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
export const PLACES = { thatone: { need, make(W) { N = new One(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
/** what the place opens with next: { then: when it's over (the picture is black, whoever comes next brings it back), from: where in it } */
export const opens = (o = {}) => { make.o = { ...o, from: o.from || (o.then ? "" : Q().get("from") || "") }; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "thatone", mirel: "none" }); ctx.thatone = { get now() { return N; } }; }
