// features/athome/graycar.js — THE GRAY CAR (season 2, chapter 2: 2.7; docs/next/home/housewarming.md), place "graycar": what they all see from the window. One small gray car, forty empty spots; and it parks. By itself: storymode.html?storymode=1&try=graycar (&from=lamp | up)
// Nobody plays anything here, one looks. All of it's one lens in the window, that comes nearer; then what she sees from down there. Nothing says who that is, and no music does either.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { ensureModels } from "../../models.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import { waits } from "../fivemin/waits.js";
import { platz, readyPlatz, settle } from "../fivemin/platz.js";
import { platzCar, readyCar } from "../fivemin/platzcar.js";
import { evening } from "../fivemin/platzpark.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import { Evening } from "./evetown.js";
import { curb } from "./curb.js";
import { corner } from "./corner.js";
import { front } from "./towstreet.js";
import "./towlines.js";
NEEDS.graycar = ["night-out", "engine-idle", "tires-dry", "brake-soft", "engine-off", "kerb", "light-clunk", "sleeve", "paper-on", "crumb", "foil"];
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** Her spot: on the mall's side, across from the house; how far off she comes from · the window they're at (that's the one with the lamp) · 280's front on the Parkway */
export const SPOT = [-235.9, 175.375], FROM = 36, WINDOW = [-226.0, 9.4, 193.5], FRONT = { x0: -227.5, x1: -196, z0: 150, z1: 219 };
/** The lens, upright and lying down: in the window (at, field of view while it's far, while it parks), nearer (through the windshield, from above), and from her seat (in the car's own meters; what it looks at is the window, x and y off it) */
export const LENS = { top: [{ at: [-227.4, 9.5, 192.4], far: 58, near: 24 }, { at: [-227.4, 9.5, 192.4], far: 38, near: 13.5 }], her: [{ at: [-235.1, 6.8, 183.6], to: [0.05, 0.86, 0.35], fov: 27 }, { at: [-235.1, 6.8, 183.6], to: [0.10, 0.80, 0.35], fov: 17 }], seat: [{ at: [0.12, 1.10, 0.12], off: [0.6, -1.6], fov: 66 }, { at: [0.04, 1.10, 0.12], off: [0, -1.2], fov: 44 }] };
let N = null; export const now = () => N;
const Q = () => new URLSearchParams(location.search);
export const need = () => Promise.all([ctx.town.load("midwood"), ensureModels(["town_lamp"]), readyPlatz("all"), readyCar(), void load("graycar")]);
/** The one window with a light in it: curtains, a lamp with a shade on the sill of it */
function lit(own) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 160; const x = c.getContext("2d"); let g = x.createRadialGradient(64, 92, 4, 64, 92, 100); g.addColorStop(0, "#FFE9B4"); g.addColorStop(0.4, "#F2B765"); g.addColorStop(1, "#A9652C"); x.fillStyle = g; x.fillRect(0, 0, 128, 160);
    x.fillStyle = "#7A4720"; x.fillRect(61, 104, 6, 44); x.beginPath(); x.ellipse(64, 150, 17, 6, 0, 0, 7); x.fill(); g = x.createLinearGradient(0, 66, 0, 106); g.addColorStop(0, "#FFF3CF"); g.addColorStop(1, "#FFFBEA"); x.fillStyle = g; x.beginPath(); x.moveTo(48, 66); x.lineTo(80, 66); x.lineTo(94, 106); x.lineTo(34, 106); x.fill();
    for (const s of [0, 1]) { x.save(); if (s) { x.translate(128, 0); x.scale(-1, 1); } x.fillStyle = "#C98A42"; x.beginPath(); x.moveTo(0, 0); x.lineTo(40, 0); x.quadraticCurveTo(34, 70, 14, 104); x.lineTo(18, 160); x.lineTo(0, 160); x.fill(); x.strokeStyle = "rgba(110,60,20,.45)"; x.lineWidth = 2; for (const k of [9, 19, 28]) { x.beginPath(); x.moveTo(k, 0); x.quadraticCurveTo(k * 0.9, 60, k * 0.4, 104); x.stroke(); } x.restore(); }
    x.fillStyle = "#E9DCC0"; x.fillRect(0, 0, 128, 5); x.fillRect(0, 0, 5, 160); x.fillRect(123, 0, 5, 160); x.fillRect(0, 154, 128, 6); const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return own(new THREE.MeshBasicMaterial({ map: t }));
}
/** the shade under it, with no edge */
function soft(own) { const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d"); x.filter = "blur(7px)"; x.fillStyle = "rgba(7,7,13,.8)"; x.beginPath(); x.roundRect(12, 14, 40, 100, 10); x.fill(); return own(new THREE.CanvasTexture(c)); }
class Gray {
    constructor(W, o) {
        this.o = o; this.eve = new Evening(W, { time: 0.556, bright: { hemi: 1.5, sun: 0.85 } }); const T = this.eve.town, low = gfx.tier === "low"; this.trash = []; const own = this.own = x => (this.trash.push(x), x), root = this.root = new THREE.Group(); root.name = "smGraycar"; T.root.add(root); this.Z = waits(); this.t = 0; this.M = mouth(); this.C = curb(root, own, low, (row, z) => row === 1 && z > 170); root.add(corner(own)); this.dark(T);
        const p = this.p = platz(), car = this.car = platzCar(); settle(car); car.sky({ top: "#30323a", low: "#66625e", ground: "#1b1a1d", gloss: 0.5 }); /* (the evening is blue; the car isn't) */ car.mats[0].color.setRGB(1.14, 1.04, 0.86); const E = this.E = evening(p, car, { from: FROM, light: true }); this.w = root.localToWorld(new V3(...WINDOW)); E.house = this.w; E.obj.position.set(SPOT[0], 0.03, SPOT[1]); root.add(E.obj);
        const s = this.shade = new THREE.Mesh(own(new THREE.PlaneGeometry(1.9, 3.7).rotateX(-PI / 2)), own(new THREE.MeshBasicMaterial({ map: soft(own), transparent: true, depthWrite: false }))); s.renderOrder = 3; s.position.y = 0.02; car.obj.add(s); E.on = n => this.hears(n); this.shot = "top"; this.v = new V3(); this.q = new V3(); this.face = new THREE.Quaternion(); this.near = 0; this.go = false; this.under();
    }
    /** It's late: nearly everybody's in bed, and one window has its lamp on */
    dark(T) {
        const all = front(T, FRONT), M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), -PI / 2), q2 = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), PI), own = this.own; this.panes = all.length; if (all.length) { const m = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(1, 1)), own(new THREE.MeshStandardMaterial({ color: "#222B42", roughness: 0.25 })), all.length); m.frustumCulled = false; all.forEach((w, i) => m.setMatrixAt(i, M.compose(new V3(w.x - (w.north ? 0 : 0.02), w.y, w.z - (w.north ? 0.02 : 0)), w.north ? q2 : q, new V3(w.w + 0.02, w.h + 0.02, 1)))); this.root.add(m); }
        const one = all.filter(w => !w.north && w.w > 0.7 && w.h > 0.9).sort((a, b) => Math.hypot(a.y - WINDOW[1], a.z - WINDOW[2]) - Math.hypot(b.y - WINDOW[1], b.z - WINDOW[2]))[0], w = one || { x: -225.1, y: WINDOW[1], z: WINDOW[2], w: 1.2, h: 1.5 }; WINDOW[0] = w.x; WINDOW[1] = w.y; WINDOW[2] = w.z; const l = this.lit = new THREE.Mesh(own(new THREE.PlaneGeometry(w.w + 0.06, w.h + 0.06)), lit(own)); l.quaternion.copy(q); l.position.set(w.x - 0.04, w.y, w.z); this.root.add(l);
    }
    /** next to nothing: a small motor, tires; and through two panes nothing at all of what she does with her hands */
    hears(n) { const p = (a, vol, o) => this.M.play(a, { vol, ...o }); if (n === "over") p("brake-soft", 0.25); if (n === "inch") p("brake-soft", 0.14, { rate: 1.1 }); if (n === "stands") p("engine-off", 0.35, { late: 0.55 }); if (n === "lamp") p("light-clunk", 0.22, { late: 0.5, rate: 1.3 }); if (n === "cloth") p("sleeve", 0.14); if (n === "unwrap") p("paper-on", 0.12); if (n === "cut") p("crumb", 0.16, { late: 1.0 }); }
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); this.Z.tick(dt); thumbs.pedals(false); thumbs.stick("off"); const E = this.E; if (this.go) E.update(dt); const run = this.go && E.t < E.at.stands + 0.55, v = this.car.speed * 18; this.M.to("engine-idle", run ? 0.10 + 0.14 * cl(1 - Math.abs(E.t - E.at.over) / 12) : 0, { tc: 0.25, rate: 0.95 + 0.10 * v, hz: 2600 }); this.M.to("tires-dry", run ? 0.05 * v : 0, { tc: 0.2, hz: 3000 }); this.M.to("night-out", 0.30, { tc: 1 }); this.M.tick(); ctx.car.obj.visible = false; A.updateEngine(0, 0, 0, 0, false, false);
    }
    look(dt, cam) {
        const w = +(innerWidth > innerHeight), L = LENS[this.shot][w], v = this.v, q = this.q, E = this.E; let f = L.fov;
        if (this.shot === "top") { // down along the empty street; and with her to where she stops. The nearer she is the closer it looks, without a cut
            const z = E.obj.position.z + this.car.obj.position.z, k = ease((E.t - E.at.over + 4.5) / 6.5); this.near += (k - this.near) * tau(dt, 2.5); if (dt === 0 && this.near === 0) this.near = k; v.set(...L.at); q.set(lerp(-234.2, SPOT[0] + 0.1, this.near), 0.5, lerp(Math.max(SPOT[1] - 17, Math.min(z + 6, SPOT[1] - 3)), SPOT[1] + 0.2, this.near)); f = lerp(L.far, L.near, this.near);
        } else if (this.shot === "her") { v.set(...L.at); this.car.obj.updateWorldMatrix(true, false); q.set(...L.to); this.car.obj.localToWorld(q); this.root.worldToLocal(q); f = L.fov * (1 - 0.10 * ease((E.t - E.at.lamp) / 14)); }
        else { v.set(...L.at); this.car.obj.updateWorldMatrix(true, false); this.car.obj.localToWorld(v); this.root.worldToLocal(v); q.set(WINDOW[0], WINDOW[1] + L.off[1], WINDOW[2] + L.off[0]); }
        this.root.localToWorld(v); this.root.localToWorld(q); cam.up.set(0, 1, 0); cam.position.copy(v); cam.lookAt(q); if (Math.abs(cam.fov - f) > 0.005) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); this.root.getWorldQuaternion(this.face).invert().multiply(cam.quaternion); this.C.tick(this.face, SPOT[0], SPOT[1], 0.8); this.seen = v.copy(this.w).project(cam);
    }
    /** the town lets what stands between the lens and her own car fade: that one's right below the lens, so that nothing does */
    under() { const L = LENS[this.shot][0].at; this.eve.car(this.shot === "seat" ? { x: SPOT[0] + 1.5, z: SPOT[1] + 1, h: 0 } : { x: L[0] - 0.8, z: L[2] - 0.8, h: 0 }); }
    cut(n) { this.shot = n; this.under(); this.car.glazed(n === "top"); this.p.obj.visible = n !== "seat"; }
    dispose() { this.M.stop(0.6); free("graycar"); this.E.stop(); this.p.free(); this.car.free ? this.car.free() : this.car.dispose && this.car.dispose(); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
async function plays(from) {
    const n = N, wait = s => n.Z.wait(s), at = a => n.Z.when(() => n.E.t >= n.E.at[a[0]] + (a[1] || 0)); stage.fade(0, 0.6);
    if (!from) { await wait(1.8); n.go = true; await at(["stands", 0.75]); await wait(0.35); await talk.say("thatsher"); } else { n.E.skip(from === "up" ? "up" : "lamp"); n.near = 1; n.go = true; }
    if (from !== "up") await at(["lamp", 1.5]); if (N !== n) return; n.cut("her"); await at(["stays", 3.6]); if (N !== n) return; n.cut("seat"); await wait(3.4); if (N !== n) return; await stage.fade(1, 0.9); if (N !== n) return; n.done = true; if (n.o.then) n.o.then(); else if (n.o.empty) { n.o.empty(); stage.fade(0, 0.8); }
}
export const PLACES = { graycar: { need, make(W) { N = new Gray(W, make.o || {}); void plays(make.o.from ?? (make.o.then ? "" : Q().get("from") || "")); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
/** what the place opens with next: { then: when it's over (the picture is black, whoever comes next brings it back), from: where in it } */
export const opens = (o = {}) => { make.o = o; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "graycar", mirel: "none" }); ctx.car27 = { get now() { return N; } }; }
