// features/athome/way.js — EVERYTHING MAKES WAY (season 2, chapter 3: 3.4; docs/next/home/up.md), place "way": the town's own Avenue J in the morning. A trial, in gray: storymode.html?storymode=1&athome=way
//   &from=curb: one block, twenty cars, one finger, nothing else
// One points at a door. The row in front of it coughs, and moves up (wayrows.js), and there's a spot, exactly as long as the pink car.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { input, rumble, fingerPlay } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { hideTagged } from "../town/kit.js";
import { nearCarsMesh, setShapeAt } from "../town/carshape.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import { waits } from "../fivemin/waits.js";
import { Evening } from "./evetown.js";
import { row, HALF } from "./wayrows.js";
import { clicks } from "./waysound.js";
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, tau = (dt, r) => 1 - Math.exp(-dt * r);
/** Avenue J, in the town's own meters (towns/midwood.js): z its middle, she drives toward +x · lane, park, curb: to the side of it · blocks: from one crossing to the next, as far as cars stand · long: the pink car, and what it needs */
export const AVE = { z: 245, lane: 1.75, park: 4.6, curb: 5.6, door: 10.6, blocks: [[-224.5, -176], [-154.5, -91], [-69, -5.5], [15.5, 74.5], [95.5, 164]], long: 2 * HALF.sedan, need: 2 * HALF.sedan + 0.30 };
/** The lens, upright and lying down: [behind, up, to the side], [how far ahead, how high, to the side], field of view */
export const LENS = { curb: [[[-172, 10.5, 0], [-137, 0.4, 0], 54], [[-164, 7.6, 0], [-141, 0.2, 0], 44]] };
let N = null; export const now = () => N;
const Q = () => new URLSearchParams(location.search);
export const need = () => Promise.all([ctx.town.load("midwood")]);
class Way {
    constructor(W, o) {
        this.o = o; this.eve = new Evening(W, { time: 0.30, bright: { hemi: 1, sun: 1 } }); const T = this.town = this.eve.town; this.low = gfx.tier === "low"; this.trash = []; const own = this.own = x => (this.trash.push(x), x), root = this.root = new THREE.Group(); root.name = "smWay"; T.root.add(root); this.Z = waits(); this.S = clicks(); this.t = 0; this.phase = o.from === "curb" ? "curb" : "drive"; this.log = []; void own;
        for (const pc of T.pcars) if (!pc.gone && !pc.live && Math.abs(pc.z - AVE.z) < 7 && pc.x > -240 && pc.x < 172) { pc.gone = true; hideTagged(pc.tag, true); for (const c of pc.cols) c.off = true; this.eve.gone.push(pc); }          // (hers stand there instead; free() puts the town's back)
        const only = this.phase === "curb" ? [1] : AVE.blocks.map((_, i) => i); this.rows = only.flatMap(i => [1, -1].map(side => Object.assign(row({ side, x0: AVE.blocks[i][0], x1: AVE.blocks[i][1], seed: i * 2 + (side > 0 ? 3 : 8), g: AVE.need }), { block: i })));
        this.doors = T.stores.filter(s => s.door && Math.abs(s.door.z - AVE.z) < 13).map(s => ({ x: s.door.x, side: Math.sign(s.door.z - AVE.z), z: s.door.z, sign: s.sign })).filter(d => { d.row = this.rows.find(r => r.side === d.side && d.x > r.x0 + 1 && d.x < r.x1 - 1); return !!d.row; }).sort((a, b) => a.x - b.x);
        const n = this.rows.reduce((s, r) => s + r.cars.length, 0), m = this.cars = nearCarsMesh(n, false, { solid: true }); m.frustumCulled = false; m.receiveShadow = m.castShadow = !this.low; m.count = n; root.add(m); { let i = 0; const c = new THREE.Color(); for (const r of this.rows) for (const q of r.cars) { q.n = i; setShapeAt(m, i, q.shape); m.setColorAt(i++, c.set(q.paint)); } m.geometry.attributes.ishape.needsUpdate = m.instanceColor.needsUpdate = true; }
        // the door one has pointed at: it lights up, at once
        this.lit = new THREE.Mesh(own(new THREE.PlaneGeometry(9.4, 5.0)), own(new THREE.MeshBasicMaterial({ color: "#FFE2A0", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))); this.lit.renderOrder = 3; root.add(this.lit); this.spot = new THREE.Mesh(own(new THREE.PlaneGeometry(1, 2.1).rotateX(-PI / 2)), own(new THREE.MeshBasicMaterial({ color: "#FFE2A0", transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))); this.spot.renderOrder = 2; root.add(this.spot);
        this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p = new V3(); this.w = new V3(); this.one = new V3(1, 1, 1); this.off = this.fingers(); fingerPlay(true); document.body.classList.add("lulu-interior"); this.x = -160; this.eve.car({ x: this.x, z: AVE.z + AVE.lane, h: PI / 2 }); this.places();
    }
    /** the cars, where they are */
    places() { const m = this.cars; for (const r of this.rows) for (const c of r.cars) { const u = c.hop > 0 ? Math.sin(PI * (1 - c.hop / 0.2)) : 0; this.e.set(0, r.side * PI / 2, 0); this.q.setFromEuler(this.e); this.p.set(c.x + c.jolt, 0.045 * u, AVE.z + r.side * AVE.park); const tilt = cl(-(c.dv || 0) * 0.0016 + 0.02 * u, -0.05, 0.05) * r.side; this.w.set(0, 0, 0); this.q.multiply(this.q2 ||= new THREE.Quaternion()).multiply(this.q3 = (this.q3 || new THREE.Quaternion()).setFromAxisAngle(this.ax ||= new V3(1, 0, 0), tilt)); m.setMatrixAt(c.n, this.M.compose(this.p, this.q, this.one)); } m.instanceMatrix.needsUpdate = true; }
    // ── a finger ──
    fingers() {
        const el = document.getElementById("scene"), down = e => { if (N !== this || ctx.paused || e.button > 0) return; this.points(e.clientX, e.clientY); }; el.addEventListener("pointerdown", down); return () => el.removeEventListener("pointerdown", down);
    }
    /** What's under a finger: the line from the lens meets the house fronts, or the ground before that → { side, x, y } */
    under(px, py) {
        const c = ctx.camera, o = this.root.worldToLocal(c.position.clone()), v = new V3(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(c); this.root.worldToLocal(v); v.sub(o).normalize(); const hit = [1, -1].map(side => ({ side, k: (AVE.z + side * AVE.door - o.z) / v.z })).filter(q => q.k > 0)[0]; const g = v.y < -1e-4 ? -o.y / v.y : 1e9; if (!hit) return null;
        if (hit.k < g) { const y = o.y + v.y * hit.k; return { side: hit.side, x: o.x + v.x * hit.k, y, at: y < 9 ? "house" : "sky" }; } const z = o.z + v.z * g - AVE.z; return { side: Math.sign(z), x: o.x + v.x * g, y: 0, at: Math.abs(z) < 3 ? "road" : "curb" };
    }
    points(px, py) {
        const u = this.under(px, py); if (!u) return null; let b = null, bd = 9; if (u.at === "house" || u.at === "curb") for (const d of this.doors) if (d.side === u.side && Math.abs(d.x - u.x) < bd && this.can(d)) { bd = Math.abs(d.x - u.x); b = d; } this.log.push([+this.t.toFixed(2), b ? "door" : "no", u.at]); if (!b) return null; return this.opens(b);
    }
    can() { return true; }
    opens(d) {
        const r = d.row; if (r.gap && Math.abs(r.gap.x - d.x) < 1.2 && !r.move) { this.S.play("click", { vol: 0.3 }); return null; } const M = r.opens(d.x, AVE.need); if (!M) return null; this.S.cough(this.pan(d.x, d.side)); this.S.train(M, 0, m => this.pan(m.to, r.side), m => cl(1.15 - (m.to - this.lx) / 110)); for (const c of r.cars) c.hop = 0.2; M.door = d; r.shown = 0; this.aim = { d, t: 0, r }; this.n = (this.n || 0) + 1; rumble(0.1, 0.25, 40); return M;
    }
    /** left or right, as one sees it */
    pan(x, side) { return side * 0.75 * cl(1.25 - (x - (this.lx ?? x)) / 90, 0.25, 1); }
    // ── once a frame ──
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); this.Z.tick(dt); thumbs.pedals(false); thumbs.stick("off"); for (const r of this.rows) r.tick(dt, m => { if (m.last) rumble(0.5, 0.2, 90); else rumble(0, 0.12, 18); }); this.places(); A.updateEngine(0, 0, 0, 0, false, false); ctx.car.obj.visible = false;
        const a = this.aim; if (a) { a.t += dt; const L = this.lit, S = this.spot, g = a.r.gap; L.position.set(a.d.x, 2.6, AVE.z + a.d.side * (AVE.door - 0.35)); L.rotation.y = a.d.side > 0 ? PI : 0; L.material.opacity = 0.34 * cl(1.6 - a.t) * cl(a.t / 0.03); const done = !a.r.move; a.done = done ? (a.done || 0) + dt : 0; S.visible = !!g; if (g) { S.position.set(g.x, 0.05, AVE.z + a.d.side * AVE.park); S.scale.set(g.b - g.a - 0.1, 1, 1); S.material.opacity = done ? 0.55 * Math.exp(-a.done * 2.2) + 0.10 : 0; } }
    }
    look(dt, cam) { void dt; const w = +(innerWidth > innerHeight), [a, b, f] = LENS.curb[w], v = this.p.set(a[0], a[1], AVE.z + a[2]), q = this.w.set(b[0], b[1], AVE.z + b[2]); this.lx = a[0]; this.root.localToWorld(v); this.root.localToWorld(q); cam.up.set(0, 1, 0); cam.position.copy(v); cam.lookAt(q); if (Math.abs(cam.fov - f) > 0.02) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); }
    dispose() { this.S.stop(); this.off(); fingerPlay(false); document.body.classList.remove("lulu-interior"); this.cars.geometry.dispose(); this.cars.dispose(); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
const make = { o: {} };
export const PLACES = { way: { need, make(W) { N = new Way(W, { from: Q().get("from") || "", ...make.o }); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } };
export const opens = o => { make.o = o || {}; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "way", mirel: "none" }); ctx.way = { get now() { return N; }, input }; }
void lerp; void tau;
