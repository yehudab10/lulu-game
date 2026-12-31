// features/athome/coldsoup.js — COLD SOUP (season 2, chapter 7: 7.6; docs/next/home/cold.md), place "coldsoup": the curb in front of the Parkway Arms, night, quite an ordinary one. Three of them, one pot, one spoon. By itself: storymode.html?storymode=1&try=coldsoup
// Meters: 0 / 0 is the edge of the curb in front of the awning, x along the street (to the right, as one sees it), z out into the street, y = 0 the street.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { input } from "../../input.js";
import * as HUD from "../../hud.js";
import * as FOLK from "../fivemin/people.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import { platz, readyPlatz, spread } from "../fivemin/platz.js";
import { waits } from "../fivemin/waits.js";
import { Evening } from "./evetown.js";
import { open as potOpen } from "./imaspot.js";
import "./coldlines.js";
const PI = Math.PI, V3 = THREE.Vector3;
/** at: the edge of the curb, in the town's own meters (its door is east of it) · time: when · up: how high the curb is */
export const CS = { at: [-230.05, 201], time: 0.62, bright: { hemi: 2.0, sun: 1.2 }, up: 0.115, x: { lulu: -0.60, ima: 0, platz: 0.62 } };
const SHOT = { three: { t: [[3.75, 1.15, 2.45], [-0.42, 1.32, 0], 56], w: [[3.6, 1.08, 2.45], [-0.75, 0.98, 0], 34] } };
const both = f => ({ L: f(1), R: f(-1) });
/** on the curb: low, the knees high */
const SITS = {
    ima: { sit: true, knee: [0, 1, 0.5], hips: [0, -0.60, -0.04], spine: [0.10, 0, 0], chest: [0.10, 0, 0], neck: [0.02, 0, 0], head: [-0.10, 0, 0], fL: [0.085, 0, 0.42, 0.10, 0], fR: [-0.085, 0, 0.40, -0.10, 0], ...both(g => ({ h: [g * 0.175, 0.575, 0.300], e: [g, -0.2, -0.6], f: [-0.45 * g, -0.10, 0.85], p: [-0.90 * g, 0, -0.35], g: 0.28 })) },
    platz: { sit: true, stiff: true, knee: [0, 1, 0.5], hips: [0, -0.545, -0.02], spine: [-0.01, 0, 0], chest: [0.02, 0, 0], neck: [0, 0, 0], head: [-0.03, 0, 0], fL: [0.052, 0, 0.36, 0.04, 0], fR: [-0.052, 0, 0.36, -0.04, 0], ...both(g => ({ h: [g * 0.075, 0.470, 0.300], e: [g, -0.2, -0.6], f: [-0.45 * g, -0.15, 0.85], p: [0, -1, -0.2], g: 0.25 })) },
};
let N = null; export const now = () => N;
export const need = () => Promise.all([ctx.town.load("midwood"), FOLK.ready("lulu", "ima"), readyPlatz("all")]);
class ColdSoup {
    constructor(W, o) {
        this.o = o; this.trash = []; const own = this.own = x => (this.trash.push(x), x), eve = this.eve = new Evening(W, { time: CS.time, bright: CS.bright }), root = this.root = new THREE.Group(), at = this.at = new THREE.Group(); root.name = "smColdSoup"; eve.town.root.add(root); root.add(at); at.position.set(CS.at[0], 0.03, CS.at[1]); at.rotation.y = -PI / 2; this.t = 0; this.v = new V3(); this.q = new V3(); this.Z = waits(); eve.car({ x: CS.at[0] - 4, z: CS.at[1] - 25, h: 0 });
        const L = this.L = FOLK.lulu(), I = this.I = FOLK.ima(), p = this.p = platz(); I.def.poses.curb = SITS.ima; p.def.poses.curb = SITS.platz; for (const [f, k, pose] of [[L, "lulu", "kerb"], [I, "ima", "curb"], [p, "platz", "curb"]]) { f.obj.position.set(CS.x[k], 0, 0.04); f.pose(pose, 0); at.add(f.obj); } p.shoes(false); I.wear({ towel: false }); I.feel("calm"); L.feel("calm"); p.feel("level");
        const pot = this.pot = potOpen(own); pot.scale.setScalar(1.12); pot.position.set(CS.x.ima, 0.475, 0.33); at.add(pot);
        const l = this.lamp = new THREE.SpotLight("#FFD3A0", 34, 12, 0.75, 0.7, 1.5); l.position.set(-1.6, 5.4, 2.6); l.target.position.set(0, 0.4, 0.1); at.add(l, l.target); this.shot = "three"; this.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior");
    }
    tick(dt) { this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); thumbs.pedals(false); thumbs.stick("off"); this.Z.tick(dt); for (const [f, k] of [[this.L, "lulu"], [this.I, "ima"], [this.p, "platz"]]) f.update(dt, { sit: true, talk: talk.speaking() === k }); }
    look(dt, cam) { const S = SHOT[this.shot], [a, b, fov] = S[innerHeight >= innerWidth ? "t" : "w"], v = this.v.set(...a), q = this.q.set(...b); this.at.updateWorldMatrix(true, false); this.at.localToWorld(v); this.at.localToWorld(q); cam.up.set(0, 1, 0); cam.position.copy(v); cam.lookAt(q); if (this.near === undefined) this.near = cam.near; if (Math.abs(cam.fov - fov) > 0.005) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); }
    dispose() { input.stick2d = this.stick; document.body.classList.remove("lulu-interior"); for (const f of [this.L, this.I, this.p]) { f.obj.removeFromParent(); if (f.own) f.own.dispose(); } for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
export const PLACES = { coldsoup: { need, make(W) { N = new ColdSoup(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
export const opens = (o = {}) => { make.o = { ...o, from: o.from || new URLSearchParams(location.search).get("from") }; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "coldsoup", mirel: "none" }); ctx.coldsoup = { get now() { return N; }, CS, SHOT, THREE }; }
void spread; void PI;
