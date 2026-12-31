// features/athome/doublepark.js — DOUBLE-PARKED (season 2, chapter 4: 4.2; docs/next/home/platz.md), place "doublepark": Ocean Avenue, a very old man in the middle of it, and the light has changed. By itself: storymode.html?storymode=1&try=doublepark (&from=ticket: the second half)
// One looks on, and that's all: one hand, and everything stands; and then somebody has to write a ticket. The zebra, the light and the clock on the bank are only there for this.
// Meters: 0 / 0 is the middle of the avenue on the zebra; he goes to +x; whoever drives to -z does it on that side.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { input } from "../../input.js";
import * as HUD from "../../hud.js";
import * as FOLK from "../fivemin/people.js";
import { oldman } from "../fivemin/oldman.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import { platz, readyPlatz, settle, luluIn } from "../fivemin/platz.js";
import { platzCar, readyCar } from "../fivemin/platzcar.js";
import { platzDoes } from "../fivemin/platzacts.js";
import { waits } from "../fivemin/waits.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import { hideTagged } from "../town/kit.js";
import { nearCarObject, dropCarObject } from "../town/carshape.js";
import { Evening } from "./evetown.js";
import { leaves } from "./platzlines.js";
NEEDS.doublepark = ["street-day", "engine-idle", "near-horn", "pip", "light-clunk", "sleeve", "paper-on"];
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** at: the middle of the zebra, in the town's own meters · walks: the old man, m/s · curb: where it is, how high · clear: nobody parks so near the zebra · gray: her car · stands: where she holds everybody up · door: where she got out · writes: before her own windshield (all: x, z, the way she looks) · glass: a point on it, in the car's own meters, and the way it looks · clock: the bank's · time0: what it says, minutes */
export const DP = { at: [175, 84], time: 0.41, bright: { hemi: 1.45, sun: 1.15 }, walks: 0.28, curb: [9.1, 0.14], clear: 4.2, gray: [5.0, -7.2], stands: [4.05, 1.45, 0], door: [6.2, -6.9], writes: [5.98, -8.05, -PI / 2], glass: [-0.40, 1.035, 0.715], out: [-0.1, 0.62, 0.75], clock: [8.6, 4.5, 11.5], time0: 412 };
/** who waits: shape, paint, x, z, the way it looks */
const WAITS = [["sedan", "#8d3b34", 1.75, 5.9, PI], ["minivan", "#4f6b78", 5.25, 6.3, PI], ["sedan", "#d8d3c6", 1.80, 11.6, PI], ["sedan", "#3f5a49", -1.75, -5.6, 0], ["sedan", "#c9a24a", -5.2, -6.2, 0]];
/** Her car stands in the second row: whoever waits behind it (who) lets the others by (after: this one is past there) and goes round it: from here to there, over to that lane */
const ROUND = { who: 1, after: [2, -1.0], from: 6.0, to: -1.6, x: 1.85 };
/** the pictures: [from, to, how wide] upright · the same sideways; c: in her car's own meters */
const SHOT = {
    wide: { t: [[3.34, 1.66, 8.8], [2.95, 1.66, 0], 53], w: [[3.42, 1.62, 8.2], [3.42, 1.45, 0], 36] },
    hand: { t: [[3.30, 1.30, 3.75], [3.78, 1.22, 1.3], 47], w: [[3.26, 1.34, 3.75], [3.80, 1.18, 1.3], 34] },
    clock: { t: [[3.00, 1.30, -1.9], [5.55, 2.35, 7.0], 48], w: [[2.95, 1.35, -1.9], [5.8, 2.15, 7.0], 38] },
    across: { t: [[12.3, 1.50, 0.35], [5.2, 0.98, 0.52], 48], w: [[12.4, 1.46, 0.35], [5.2, 0.80, 0.50], 34] },
    ticket: { c: true, t: [[0.25, 1.55, 3.55], [-0.72, 1.03, 0.60], 52], w: [[0.75, 1.50, 3.30], [-0.35, 1.02, 0.55], 36] },
    glass: { c: true, t: [[-0.12, 1.36, 2.25], [-0.12, 1.11, 0], 56], w: [[-0.05, 1.34, 2.25], [-0.05, 1.10, 0], 34] },
    paper: { c: true, t: [[0.06, 1.40, 1.85], [-0.36, 1.08, 0.70], 34], w: [[0.10, 1.40, 1.90], [-0.24, 1.14, 0.70], 30] },
    glove: { c: true, t: [[0.34, 1.12, 0.14], [-0.31, 0.90, 0.50], 58], w: [[0.32, 1.20, -0.06], [-0.32, 0.86, 0.42], 48] },
};
let N = null; export const now = () => N;
export const need = () => Promise.all([ctx.town.load("midwood"), FOLK.ready("lulu"), FOLK.ready("oldman"), readyPlatz("all"), readyCar(), void load("doublepark")]);
class Double {
    constructor(W, o) {
        this.o = o; const eve = this.eve = new Evening(W, { time: DP.time, bright: DP.bright }), T = eve.town, root = this.root = new THREE.Group(), at = this.at = new THREE.Group(); this.trash = []; root.name = "smDouble"; T.root.add(root); at.position.set(DP.at[0], 0, DP.at[1]); root.add(at); this.t = 0; this.gone = [];
        for (const pc of T.pcars || []) { const dx = pc.x - DP.at[0], dz = pc.z - DP.at[1]; if (!pc.gone && Math.abs(dx) < 10 && Math.abs(dz) < DP.clear) { pc.gone = true; hideTagged(pc.tag, true); for (const c of pc.cols) c.off = true; this.gone.push(pc); } }
        this.makes(at); this.cars = WAITS.map(([s, paint, x, z, h], i) => { const g = new THREE.Group(), m = nearCarObject(s, paint, true); g.add(m); g.position.set(x, 0, z); g.rotation.y = h; at.add(g); this.shade(g, 2.6, 5.4); return { g, m, z, d: h ? -1 : 1, go: 0, v: 0, dip: 0, i }; });
        const c = this.c = platzCar(); this.things = settle(c); c.obj.position.set(DP.gray[0], 0, DP.gray[1]); c.obj.rotation.y = PI; c.blink = 2; at.add(c.obj); this.shade(c.obj, 2.0, 4.0); const L = this.L = FOLK.lulu(); luluIn(L, c, "driver"); const p = this.p = platz(); at.add(p.obj); this.D = platzDoes(p); this.pw = [...DP.door, PI]; this.shade(p.obj, 0.8, 0.9); const m = this.m = oldman(); at.add(m.obj); m.obj.position.set(0.9, 0, 0); m.obj.rotation.y = PI / 2; m.goes(DP.walks); this.shade(m.obj, 0.8, 1.1);
        this.v = new V3(); this.q = new V3(); this.Z = waits(); this.M = mouth(); m.onstop = () => { if (this.shot !== "glove") this.M.play("light-clunk", { vol: this.shot === "across" ? 0.20 : 0.10, rate: 1.5 }); }; this.D.on = w => { if (w === "rip" || w === "fold" || w === "wiper") this.M.play("paper-on", { vol: 0.35, rate: w === "rip" ? 1.3 : 1 }); if (w === "glove" || w === "gloveshut") this.M.play("light-clunk", { vol: 0.5, rate: w === "glove" ? 1.2 : 0.9 }); };
        this.shot = "wide"; this.green = false; this.sees(DP.time0); this.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); eve.car({ x: DP.at[0] + 5, z: DP.at[1] - 30, h: PI }); void this.runs().catch(e => console.error("[doublepark]", e));
    }
    /** what isn't there otherwise */
    makes(at) {
        const own = x => (this.trash.push(x), x), std = (color, q = {}) => own(new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...q })), add = (g, m, x, y, z, to = at) => { const q = new THREE.Mesh(own(g), m); q.position.set(x, y, z); q.castShadow = true; to.add(q); return q; }, flat = { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }, white = std("#efece2", flat);
        { const n = 17, bars = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(0.52, 2.5).rotateX(-PI / 2)), white, n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) bars.setMatrixAt(i, M.makeTranslation((i - 8) * 1.06, 0.032, 0)); bars.receiveShadow = true; bars.frustumCulled = false; at.add(bars); own({ dispose() { bars.dispose(); } }); for (const s of [1, -1]) { const l = add(new THREE.PlaneGeometry(6.7, 0.35).rotateX(-PI / 2), white, s * 3.5, 0.032, s * 2.9); l.castShadow = false; l.receiveShadow = true; } }
        const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d"); x.filter = "blur(7px)"; x.fillStyle = "rgba(20,8,10,.72)"; x.beginPath(); x.roundRect(12, 14, 40, 100, 12); x.fill(); const sm = own(new THREE.MeshBasicMaterial({ map: own(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false, ...flat, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })), sg = own(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2)); this.shade = (to, w, l) => { const m = new THREE.Mesh(sg, sm); m.scale.set(w, 1, l); m.position.y = 0.036; m.renderOrder = 3; to.add(m); return m; };
        // the light: a post at the curb, an arm over the street
        const iron = std("#3a4540"), visor = std("#2c3532", { side: THREE.DoubleSide }), [cx, ch] = DP.curb, S = this.mast = new THREE.Group(); S.position.set(cx + 0.45, ch, -2.3); at.add(S); add(new THREE.CylinderGeometry(0.07, 0.10, 4.9, 12), iron, 0, 2.45, 0, S); add(new THREE.CylinderGeometry(0.05, 0.05, 5.0, 10).rotateZ(PI / 2), iron, -2.5, 4.75, 0, S); add(new THREE.BoxGeometry(0.30, 0.86, 0.22), std("#d3a62c"), -4.7, 4.25, 0.05, S);
        this.lamps = ["#e2453a", "#e8b23a", "#46c46a"].map((col, i) => { const m = std("#1f2422", { emissive: col, emissiveIntensity: 0 }), y = 4.52 - i * 0.27; add(new THREE.SphereGeometry(0.095, 16, 10), m, -4.7, y, 0.15, S).scale.z = 0.4; add(new THREE.CylinderGeometry(0.115, 0.115, 0.14, 14, 1, true, PI / 2, PI).rotateX(PI / 2), visor, -4.7, y, 0.22, S); return m; });
        // the bank's clock, on a post of its own
        const [kx, ky, kz] = DP.clock, k = this.kc = document.createElement("canvas"); k.width = 256; k.height = 160; this.kt = own(new THREE.CanvasTexture(k)); this.kt.colorSpace = THREE.SRGBColorSpace; add(new THREE.BoxGeometry(0.16, ky + 0.2, 0.16), iron, kx + 0.95, ky / 2, kz); add(new THREE.BoxGeometry(1.9, 1.2, 0.22), iron, kx, ky, kz); const f = add(new THREE.PlaneGeometry(1.76, 1.10), own(new THREE.MeshBasicMaterial({ map: this.kt })), kx, ky, kz - 0.115); f.rotation.y = PI; f.castShadow = false;
    }
    sees(min) { if (min === this.min) return; this.min = min; this.c.clock(Math.floor(min / 60), min % 60);          /* (hers says what the bank's says) */ const c = this.kc.getContext("2d"); c.fillStyle = "#1d3a4c"; c.fillRect(0, 0, 256, 160); c.fillStyle = "#f2ead2"; c.fillRect(0, 0, 256, 46); c.fillStyle = "#1d3a4c"; c.font = "700 30px Fredoka, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SAVINGS BANK", 128, 25); c.fillStyle = "#ffcf6a"; c.font = "700 92px Fredoka, sans-serif"; c.fillText(`${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`, 128, 106); this.kt.needsUpdate = true; }
    /** she goes along these points */
    goes(...P) { this.way = P.map(q => q.slice()); return this.Z.when(() => !this.way.length, 12); }
    async runs() {
        const { Z, D, p, L, m, c, M } = this; L.look(m.B.head); if (this.o.from !== "ticket") {
            // the light changes, and he has got as far as the middle
            await Z.wait(1.0); this.green = true; await Z.wait(0.45); for (const q of this.cars) if (q.i !== 2) q.go = 0.55 + 0.1 * q.i; void Z.wait(0.5).then(() => M.play("near-horn", { vol: 0.6, take: 1 })); const there = this.goes([5.4, -4.6], [4.2, -1.4], DP.stands); await Z.wait(1.15); M.play("pip", { vol: 0.7, take: 2 }); await there; p.pose("halt", 0.35); p.feel("level"); await Z.wait(0.45); this.still = true; await Z.wait(1.1);
            this.shot = "hand"; await Z.wait(1.7); p.look(this.kp = this.at.localToWorld(new V3(...DP.clock))); await Z.wait(2.0); this.shot = "clock"; await Z.wait(1.4); this.sees(DP.time0 + 1); await Z.wait(1.1);
            // it takes long. (not quite as long as it takes)
            m.obj.position.x = 7.9; this.shot = "across"; await Z.when(() => m.obj.position.x > 9.35, 12); await Z.wait(0.4); p.pose("stand", 0.6); p.look(null); await Z.wait(0.9); this.still = false; for (const q of this.cars) q.off = true; await Z.wait(0.5);
        } else { this.green = true; m.obj.position.x = 9.6; for (const q of this.cars) q.g.visible = false; }
        // and now that
        this.shot = "ticket"; this.pw = DP.writes.slice(); this.way = []; c.obj.updateWorldMatrix(true, true); L.look(p.B.head); p.holds({ pen: "open", book: "open" }); p.pose("write", 0); p.feel("write"); await Z.wait(1.5); await D.does("ticket"); const glass = c.obj.localToWorld(new V3(...DP.glass)), out = new V3(...DP.out).applyQuaternion(c.obj.getWorldQuaternion(new THREE.Quaternion())).normalize(); const puts = D.does("wiper", { at: glass, out, on: c.obj }); await Z.wait(0.62); this.shot = "paper"; await puts; await Z.wait(0.45); let t = null; c.obj.traverse(q => { if (q.name === "PlatzTicket") t = q; });
        // she gets in. She gets out again
        D.free(); p.holds({ pen: 0, book: 0 }); this.sits = true; p.in(c, "passenger"); p.feel("level"); this.shot = "glass"; M.play("light-clunk", { vol: 0.7, rate: 0.6 }); await Z.wait(1.0); if (t) p.look(t); L.look(p.B.head); await Z.wait(0.9); c.to("doorR", 1, 0.4); M.play("light-clunk", { vol: 0.6, rate: 0.7 }); await Z.wait(0.4);
        this.sits = false; this.at.add(p.obj); this.pw = DP.writes.slice(); p.pose("stand", 0); this.shot = "ticket"; c.door(-1, 0.75); await D.does("folds", { ticket: t }); await Z.wait(0.15);
        this.sits = true; p.in(c, "passenger"); c.door(-1, 0); L.obj.visible = false; this.shot = "glove"; await D.does("glove", { car: c, put: true }); this.shot = "glass"; L.obj.visible = true; p.look(null); p.pose("ride", 0); c.blink = 0; await Z.wait(0.35); await talk.say("doubleparked", 0.2); L.feel("doubt"); await Z.wait(0.8); this.ended = true; leaves(this.o, 0.7);
    }
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); thumbs.pedals(false); thumbs.stick("off"); this.Z.tick(dt); this.M.tick(); const { p, m, L, c, D } = this, sp = talk.speaking(); this.lamps.forEach((q, i) => { q.emissiveIntensity = i === (this.green ? 2 : 0) ? 2.2 : 0.04; });
        // everybody who waits: half a meter, and then not
        for (const q of this.cars) { const v0 = q.v; if (q.go > 0) { q.v = Math.min(1.1, q.v + 1.6 * dt); q.go -= q.v * dt; } else if (q.off && !(q.i === ROUND.who && this.cars[ROUND.after[0]].z > ROUND.after[1])) q.v = Math.min(9, q.v + 2.0 * dt); else q.v = Math.max(0, q.v - 6 * dt); q.z += q.d * q.v * dt; q.dip += (cl((v0 - q.v) / Math.max(dt, 1e-3) / 60, -0.02, 0.05) - q.dip) * tau(dt, 8); q.g.position.z = q.z; q.m.rotation.x = q.dip; if (q.i === ROUND.who && q.off) { const L = ROUND.from - ROUND.to, k = cl((ROUND.from - q.z) / L), w = WAITS[q.i][2] - ROUND.x; q.g.position.x = WAITS[q.i][2] - w * k * k * (3 - 2 * k); q.g.rotation.y = PI + Math.atan(w * 6 * k * (1 - k) / L); } if (q.off && Math.abs(q.z) > 40) q.g.visible = false; }
        // she walks as she does everything
        let walk = 0; if (!this.sits) { const a = this.pw, w = this.way && this.way[0]; if (w) { const dx = w[0] - a[0], dz = w[1] - a[1], d = Math.hypot(dx, dz); if (d > 0.04) { walk = 1.45; const s = Math.min(d, walk * dt); a[0] += dx / d * s; a[1] += dz / d * s; a[2] += wrap((w[2] !== undefined && d < 0.3 ? w[2] : Math.atan2(dx, dz)) - a[2]) * tau(dt, 9); } else if (w[2] === undefined) this.way.shift(); else { a[2] += wrap(w[2] - a[2]) * tau(dt, 11); if (Math.abs(wrap(w[2] - a[2])) < 0.06) { a[2] = w[2]; this.way.shift(); } } } p.obj.position.set(a[0], 0.01, a[1]); p.obj.rotation.set(0, a[2], 0); }
        D.update(dt, { walk, sit: !!this.sits, talk: sp === "platz" }); if (m.obj.position.x > 10.3) m.goes(0); m.update(dt, {}); m.obj.position.y = DP.curb[1] * cl((m.obj.position.x + 0.48 - DP.curb[0]) / 0.45);
        c.update(dt); L.steer = 0; if (L.obj.visible) L.update(dt, { sit: true, talk: sp === "lulu" });
        const M = this.M, inside = this.shot === "glove" || this.shot === "glass" ? 0.45 : 1; M.to("street-day", 0.40 * inside, { tc: 0.4, wide: true }); M.to("engine-idle", (this.cars[0].g.visible ? this.still ? 0.30 : 0.42 : 0.12) * inside, { rate: this.cars[0].go > 0 ? 1.25 : 0.95, tc: 0.25 });
    }
    look(dt, cam) {
        const S = SHOT[this.shot], tall = innerHeight >= innerWidth, [a, b, fov] = S[tall ? "t" : "w"], to = S.c ? this.c.obj : this.at, v = this.v.set(...a), q = this.q.set(...b); to.localToWorld(v); to.localToWorld(q); cam.up.set(0, 1, 0); cam.position.copy(v); cam.lookAt(q); if (this.near === undefined) this.near = cam.near; const near = S.c ? 0.12 : 0.4; if (Math.abs(cam.fov - fov) > 0.005 || cam.near !== near) { cam.near = near; cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); this.c.glazed(this.shot !== "glove"); this.mast.visible = this.shot !== "glass";          /* (its lower edge would hang into the picture) */
    }
    dispose() { if (this.near !== undefined) { ctx.camera.near = this.near; ctx.camera.updateProjectionMatrix(); } this.M.stop(); free("doublepark"); input.stick2d = this.stick; document.body.classList.remove("lulu-interior"); for (const f of [this.L, this.p, this.m]) { f.obj.removeFromParent(); if (f.own) f.own.dispose(); } this.c.dispose(); for (const q of this.cars) dropCarObject(q.m); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); for (const pc of this.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const c of pc.cols) c.off = false; } this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
export const PLACES = { doublepark: { need, make(W) { N = new Double(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
export const opens = (o = {}) => { make.o = { ...o, from: o.from || new URLSearchParams(location.search).get("from") }; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "doublepark", mirel: "none" }); ctx.doublepark = { get now() { return N; } }; }
