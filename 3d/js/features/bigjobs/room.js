// features/bigjobs/room.js — 🚪 into one of the big jobs' rooms and out again to the street she came from; and the one mechanic two of them share:
// THE BEAT (a ring closes; press when it touches).
import * as THREE from "three";
import { ctx, setState } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { live, note } from "./state.js";

export const RT = { rt: null };
/** Into room `id`; she comes out again at `p` (a street door). */
export function enterRoom(id, p = null) {
    const I = ctx.interiors && ctx.interiors[id]; if (!I || !live()) return false; let door = null;
    if (p) try { const n = ctx.world.road.nearest(p.x, p.z, ctx.car.s, {}); door = { id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } catch (e) { /* no road here */ }
    note("room", { id }); if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") { ctx.foot.handoff(id, door); return true; }
    I.enter({ exit: () => setState("footRun", { resume: "interior" }), door: id, from: "foot" }); return true;
}
export const up = () => innerHeight > innerWidth;

/** The beat. period s, win s (how far off still counts), perfect s. tick(dt, pressed) → "" | "perfect" | "good" | "off" | "miss"; k = 0 … 1 how closed the ring is. */
export class Beat {
    constructor(o) { Object.assign(this, { period: 1.1, win: 0.2, perfect: 0.085, t: 0, done: false, n: 0 }, o); }
    get k() { return Math.min(1, this.t / this.period); }
    tick(dt, press) {
        this.t += dt; const e = this.t - this.period;
        if (press && !this.done && this.t > this.period * 0.35) { this.done = true; const a = Math.abs(e), r = a <= this.perfect ? "perfect" : a <= this.win ? "good" : "off"; this.last = e; if (r !== "off" || e < 0) this.hold = true; return r; }
        if (e > this.win) { const was = this.done; this.t = e > 0.5 ? 0 : this.t - this.period; this.done = false; this.n++; return was ? "" : "miss"; }
        return "";
    }
}
/** The ring that closes, and the one it closes on: → { g, set(k, hot, on) } */
export function ringOf(rt, r = 1.05, color = "#FFD54F") {
    const g = new THREE.Group(), M = (c, o) => rt.own(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })), geo = rt.own(new THREE.RingGeometry(0.955, 1, 56)), still = new THREE.Mesh(geo, M("#FFFFFF", 0.85)), move = new THREE.Mesh(rt.own(new THREE.RingGeometry(0.93, 1, 56)), M(color, 0.95));
    still.scale.setScalar(r); g.add(still, move); still.renderOrder = 3; move.renderOrder = 4; let flash = 0; const c0 = new THREE.Color(color), ok = new THREE.Color("#69F0AE"), no = new THREE.Color("#FF5252");
    return { g, still, move, hit(good) { flash = good ? 1 : -1; }, set(k, dt, on = true) { g.visible = on; move.scale.setScalar(r * (2.15 - 1.15 * k)); move.material.opacity = 0.25 + 0.7 * k; flash -= Math.sign(flash) * Math.min(Math.abs(flash), dt * 3); still.material.color.set("#FFFFFF").lerp(flash > 0 ? ok : no, Math.abs(flash)); still.scale.setScalar(r * (1 + 0.12 * Math.abs(flash))); move.material.color.copy(c0); } };
}
/** A room's model stub: just where the door is and where she stands ([x, z, turn]). */
export function stub(models, name, door, lulu) {
    if (models[name]) return; const g = new THREE.Group(); g.name = name;
    for (const [n, p] of [["Spot_door", door], ["Spot_lulu", lulu]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(p[0], 0, p[1]); o.rotation.y = p[2] || 0; g.add(o); }
    models[name] = g;
}
/** The lens while a scene holds it: want = { eye: [x, y, z], look: [x, y, z], fov }, eased. set(want, cut) */
export class Lens {
    constructor(rt) { this.rt = rt; this.eye = new THREE.Vector3(); this.look = new THREE.Vector3(); this.at = new THREE.Vector3(); this.fov = 45; this.fov0 = rt.set.camera.fov; this.cut = true; this.shake = 0; this.rate = 3; }
    set(eye, look, fov, cut = false) { this.eye.set(...eye); this.look.set(...look); this.fov = fov; if (cut) this.cut = true; }
    hold() { this.rt.camFn = (r, dt, snap) => { const c = r.set.camera, k = this.cut || snap ? 1 : 1 - Math.exp(-dt * this.rate); this.cut = false; c.position.lerp(this.eye, k); this.at.lerp(this.look, k); this.shake = Math.max(0, this.shake - dt * 2.4); if (this.shake > 0 && !save3d.settings.calm) c.position.y += Math.sin(r.t * 61) * 0.035 * this.shake; c.lookAt(this.at); if (Math.abs(c.fov - this.fov) > 0.05) { c.fov += (this.fov - c.fov) * k; c.updateProjectionMatrix(); } return true; }; }
    free() { const c = this.rt.set.camera; this.rt.camFn = null; c.fov = this.fov0; c.updateProjectionMatrix(); }
}
