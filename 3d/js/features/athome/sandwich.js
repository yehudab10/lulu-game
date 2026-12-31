// features/athome/sandwich.js — THE SANDWICH, and THAT ONE (season 2, chapter 4: 4.3 and 4.4; docs/next/home/platz.md), place "sandwich". GRAY: three pictures of it, nothing to play yet. storymode.html?storymode=1&try=sandwich&at=eat | windows | one
//   eat: parked, evening, half a sandwich each · windows: the first street, slowly · one: the spot from the last picture of chapter 2 (graycar.js › SPOT)
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { ensureModels } from "../../models.js";
import { SEE } from "../../core/seethrough.js";
import * as HUD from "../../hud.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import * as FOLK from "../fivemin/people.js";
import { lulu } from "../fivemin/neighbors.js";
import { platz, readyPlatz, settle, luluIn, spread } from "../fivemin/platz.js";
import { platzCar, readyCar } from "../fivemin/platzcar.js";
import { lunchtime, POSES } from "../fivemin/platzlunch.js";
import { Evening } from "./evetown.js";
import { SPOT, WINDOW } from "./graycar.js";
import { WarmRooms, readyRooms } from "./warmrooms.js";
import { pic } from "./front.js";
const PI = Math.PI, V3 = THREE.Vector3, Q = () => new URLSearchParams(location.search);
/** where she stands (the town's own meters, h: which way), what time it is, how bright */
export const AT = { eat: { x: -169.0, z: 14, h: 0, time: 0.522, bright: { hemi: 1.6, sun: 1.3 } }, windows: { x: -166.4, z: 96, h: 0, time: 0.556, bright: { hemi: 1.45, sun: 0.8 } }, one: { x: SPOT[0], z: SPOT[1], h: 0, time: 0.556, bright: { hemi: 1.6, sun: 0.9 } } };
/** the house fronts: where they stand (their faces look east), where they end */
export const FRONT = { x: -173.3, z1: 141 };
/** the lens, upright and lying down: in the car's own meters (car) or the street's, from the car's middle (road) */
export const LENS = { faces: [{ at: [0, 1.98, 2.95], to: [0, 1.12, 0.1], fov: 50 }, { at: [0, 1.78, 2.65], to: [0, 1.04, 0.1], fov: 30 }], street: [{ at: [4.7, 6.1, -3.7], to: [-6.7, 4.25, 0.5], fov: 65 }, { at: [5.6, 5.5, -4.6], to: [-6.7, 4.6, 2.0], fov: 47 }] };
let N = null; export const now = () => N;
export const need = () => Promise.all([ctx.town.load("midwood"), ensureModels(["town_lamp"]), FOLK.ready("lulu"), readyPlatz("all"), readyCar(), readyRooms()]);
class Sandwich {
    constructor(W, o) {
        const at = this.at = o.at || Q().get("at") || "eat", A = AT[at] || AT.eat; this.o = o; this.t = 0; this.trash = []; const own = this.own = x => (this.trash.push(x), x), eve = this.eve = new Evening(W, { time: A.time, bright: A.bright }), root = this.root = new THREE.Group(); root.name = "smSandwich"; eve.town.root.add(root);
        const car = this.car = platzCar(), p = this.p = platz(), L = this.L = lulu(); settle(car); car.sky({ top: "#30323a", low: "#7a6a5c", ground: "#1b1a1d", gloss: 0.5 }); car.obj.position.set(A.x, 0.03, A.z); car.obj.rotation.y = A.h; root.add(car.obj); this.shade(own); luluIn(L, car, "driver");
        const l = this.lamp = new THREE.SpotLight("#ffe0ae", at === "windows" ? 0 : 1.5, 3.2, 1.25, 0.8, 1.0); l.position.set(0, 1.34, 1.05); l.target.position.set(0, 0.80, -0.2); car.obj.add(l, l.target); this.shot = at === "windows" ? "street" : "faces"; car.glazed(at === "windows");
        if (at === "eat") { const E = this.E = lunchtime(p, car, "passenger"); while (E.t < 24) E.update(1 / 30); this.eats(own); }
        else { p.in(car, "passenger"); p.holds({ pen: "cap", book: "shut" }); p.pose(at === "one" ? "lookup" : "ride", 0); p.feel(at === "one" ? "content" : "level"); }
        if (at === "windows") { const R = this.R = new WarmRooms(own, { low: gfx.tier === "low" }); R.g.position.set(FRONT.x, 0.1, FRONT.z1); R.g.rotation.y = PI / 2; root.add(R.g); car.lights(1, 0.1); p.pose("lookup", 0); p.look(R.at("5,0")); }
        if (at === "one") { const w = root.localToWorld(new V3(...WINDOW)); p.look(w); L.look(w); L.feel("surprised"); }
        this.eve.car({ x: A.x, z: A.z + 6, h: 0 }); this.v = new V3(); this.q = new V3();
    }
    /** her own cloth, her own half, both hands */
    eats(own) {
        const L = this.L, D = L.def.poses, lap = D.platzdrive, h = this.E.lunch.half[1]; D.platzeats = { ...lap, L: POSES.lunchLift.L, R: POSES.lunchLift.R, head: [0.02, 0, 0] }; L.pose("platzeats", 0); L.feel("smile"); for (let i = 0; i < 4; i++) L.update(1 / 30, { sit: true }); const c = this.cloth = spread(L); void c; L.obj.add(h); h.position.set(0, 0.632, 0.292); h.rotation.set(0.62, PI / 2, 0); void own;
    }
    shade(own) { const t = own(pic(64, 128, x => { x.filter = "blur(7px)"; x.fillStyle = "rgba(7,7,13,.8)"; x.beginPath(); x.roundRect(12, 14, 40, 100, 10); x.fill(); })), s = new THREE.Mesh(own(new THREE.PlaneGeometry(1.9, 3.7).rotateX(-PI / 2)), own(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))); s.position.y = 0.02; s.renderOrder = 3; this.car.obj.add(s); }
    tick(dt) { this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); thumbs.pedals(false); thumbs.stick("off"); if (this.E) { if (this.E.t < 25 || this.o.run) this.E.update(dt); } else this.p.update(dt, { sit: true }); this.L.update(dt, { sit: true }); this.car.update(dt); if (this.R) this.R.update(dt); }
    look(dt, cam) {
        const w = +(innerWidth > innerHeight), S = LENS[this.shot][w], v = this.v.set(...S.at), q = this.q.set(...S.to); this.car.obj.updateWorldMatrix(true, false); this.car.obj.localToWorld(v); this.car.obj.localToWorld(q); cam.up.set(0, 1, 0); cam.position.copy(v); cam.lookAt(q); if (Math.abs(cam.fov - S.fov) > 0.005) { cam.fov = S.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); SEE.off();
    }
    dispose() { if (this.E) this.E.stop(); this.L.obj.removeFromParent(); this.p.obj.removeFromParent(); if (this.R) this.R.dispose(); this.car.dispose(); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
export const PLACES = { sandwich: { need, make(W) { N = new Sandwich(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
export const opens = (o = {}) => { make.o = o; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "sandwich", mirel: "none" }); ctx.sandwich = { get now() { return N; } }; }
