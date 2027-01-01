// features/athome/leftwheels.js — 7.5, THE TWO WHO DRIVE (season 2, chapter 7; docs/next/home/cold.md): Peg climbs into the first tow truck, Winston into his bus. The truck is chapter 2's (towtruck.js), the bus is the city's, and both have a door that opens.
//     const V = new Wheels(G, { own, lit })     V.tow, V.bus: groups on the town; they look uphill · V.climbs("tow" | "bus", p): p (leftstart.js) steps up and in, the door shuts, and off it goes · V.shot(which, up?) → a picture of that door · V.show(on) · V.update(dt) · V.free()
//     cityBus() → another one, only to stand there
import * as THREE from "three";
import { ensureModels, models, findNodes } from "../../models.js";
import { V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { build, truckParts, hookParts, doors, HINGE } from "./towtruck.js";
import { CO } from "./towline.js";
import { HILL7 } from "./downhill.js";
const BUS = "foot_bus__lite", SL = HILL7.slope, W = CO.tw, D = [2.52, 3.80];
export const needWheels = () => ensureModels([BUS]);
export function cityBus() { const m = (models[BUS] || models.foot_bus).clone(true); m.traverse(q => { if (q.isMesh) { q.frustumCulled = false; q.castShadow = q.receiveShadow = false; } }); return m; }
/** at: where they stand, from the front door of the house [x, z] · way: up the step and in, in their own meters · holds: what the hand is on · from, to: the lens · h: which way whoever climbs looks · opens: how far the door goes · secs: up and in, the door, and then they drive */
export const V75 = {
    tow: { at: [7.0, -12.5], way: [[W + 0.95, 0, 2.98], [W + 0.34, 0.40, 2.98], [W - 0.62, 0.62, 2.98]], holds: [W + 0.05, 1.42, 2.60], from: [[W + 3.5, 1.75, 0.55], [W + 3.3, 1.65, 0.75]], to: [[W - 0.05, 1.35, 3.15], [W - 0.05, 1.32, 3.15]], fov: [58, 42], h: -PI / 2, opens: -1.25 },
    bus: { at: [7.0, -31], way: [[-2.12, 0, 3.90], [-1.56, 0.34, 3.90], [-0.62, 0.52, 3.90]], holds: [-1.30, 1.50, 3.40], from: [[-4.9, 1.75, 1.35], [-4.7, 1.70, 1.55]], to: [[-1.25, 1.50, 4.05], [-1.25, 1.45, 4.05]], fov: [58, 42], h: PI / 2, opens: 1.25 },
    secs: [1.5, 0.45], v: [9, 3.6],
};
export class Wheels {
    constructor(G, { own, lit, house: H }) {
        this.G = G; const mesh = (g, m = lit) => { const q = new THREE.Mesh(own(g), m); q.frustumCulled = false; return q; }, place = (k, o) => { o.position.set(H[0] + V75[k].at[0], 0, H[1] + V75[k].at[1]); o.position.y = o.position.z * SL; o.rotation.x = -Math.atan(SL); o.visible = false; G.add(o); return o; };
        { const t = this.tow = place("tow", new THREE.Group()), hook = mesh(build(hookParts())), d = doors(own), z = D[1]; d.material.emissive.set("#FFEFD6"); d.material.emissiveMap = d.material.map; d.material.emissiveIntensity = 0.30; hook.position.set(...HINGE); hook.rotation.x = 1.25; t.add(mesh(build(truckParts())), hook); const name = (from, x) => { const g = own(d.geometry.clone()); g.setDrawRange(from, 6); const q = new THREE.Mesh(g, d.material); q.frustumCulled = false; q.position.x = x; return q; }; t.add(name(0, 0));
            // (the truck's in one piece: the dark one sees behind the open door lies on its side)
            const dark = this.dark = [mesh(build([["box", W + 0.016, 1.36, 3.06, 0.012, 1.48, 1.02, "#0D0F12"], ["box", W + 0.018, 0.98, 2.98, 0.012, 0.34, 0.60, "#4A3A30"]]))]; t.add(dark[0]);
            const c = "#EDE0C2", o = new THREE.Group(); o.position.set(0, 0, z); const p = new THREE.Group(); p.position.z = -z; p.add(mesh(build([["box", W + 0.045, 1.06, (D[0] + z) / 2, 0.05, 0.90, z - D[0], c], ["box", W + 0.050, 1.10, (D[0] + z) / 2, 0.052, 0.13, z - D[0], "#2C6650"], ["box", W + 0.045, 1.80, 3.08, 0.05, 0.58, 1.10, c], ["box", W + 0.048, 1.80, 3.08, 0.052, 0.44, 0.94, "#22303C"], ["box", W + 0.082, 1.36, D[0] + 0.12, 0.03, 0.04, 0.16, "#8D9698"]])), name(6, 0.068)); o.position.x = W; p.position.x = -W; o.add(p); t.add(o); this.doors = { tow: o }; }
        { const b = this.bus = place("bus", new THREE.Group()), m = cityBus(); b.add(m); const o = findNodes(m, "Door_F")[0]; if (o) this.doors.bus = o; const q = mesh(build([["box", -1.286, 1.70, 3.90, 0.008, 2.20, 1.00, "#0D0F12"], ["box", -1.292, 0.72, 3.90, 0.010, 0.10, 0.94, "#6F767A"]])); b.add(q); this.dark.push(q); }
        this.k = { tow: 0, bus: 0 }; this.on = null; this.v = new V3();
    }
    show(on) { this.tow.visible = this.bus.visible = on; for (const d of this.dark) d.visible = false; }
    /** through the lens: from beside the door, a little behind it, so that the open door stands beyond whoever climbs */
    shot(k, w) { const o = this[k], S = V75[k], a = new V3(...S.from[w]), b = new V3(...S.to[w]); if (!this.still || this.still.k !== k) { o.updateWorldMatrix(true, false); this.still = { k, m: o.matrixWorld.clone() }; } a.applyMatrix4(this.still.m); b.applyMatrix4(this.still.m); return [...a.toArray(), ...b.toArray(), S.fov[w]]; }
    climbs(k, p, ears) { const S = V75[k]; this.on = { k, p, t: 0, ears, v: 0 }; this.k[k] = 1; p.way = []; p.h = S.h; p.f.obj.visible = true; p.up = new V3(); this.update(0); }
    update(dt) {
        const o = this.on; if (o) {
            o.t += dt; const S = V75[o.k], g = this[o.k], [T, shut] = V75.secs, u = cl(o.t / T) * 2, i = Math.min(1, Math.floor(u)), k = soft(u - i), A = S.way[i], B = S.way[i + 1], p = o.p; g.updateMatrix();
            if (o.t < T) { p.up.set(lerp(A[0], B[0], k), lerp(A[1], B[1], cl(k * 1.6)) + 0.03 * Math.sin(k * PI), lerp(A[2], B[2], k)).applyMatrix4(g.matrix); p.steps = 1.15; const h = this.v.set(...S.holds); g.updateWorldMatrix(true, false); h.applyMatrix4(g.matrixWorld); p.f.hand = { x: h.x, y: h.y, z: h.z, w: cl(o.t / 0.25) * cl((T - o.t) / 0.3), left: false, g: 0.85 }; }
            else { if (p.f.obj.visible) { p.f.obj.visible = false; p.f.hand = null; p.up = null; p.steps = 0; if (o.ears) o.ears("shut"); } this.k[o.k] = 1 - soft((o.t - T) / shut); if (o.t > T + shut + 0.15) { if (!o.v && o.ears) o.ears("off"); o.v = Math.min(V75.v[0], o.v + V75.v[1] * dt); g.position.z += o.v * dt; g.position.y = g.position.z * SL; } }
        }
        for (const k in this.doors) { this.doors[k].rotation.y = V75[k].opens * this.k[k]; this.dark[k === "tow" ? 0 : 1].visible = this.k[k] > 0.02; }
    }
    free() { this.tow.removeFromParent(); this.bus.removeFromParent(); }
}
void tau;
