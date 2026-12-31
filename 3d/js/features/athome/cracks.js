// features/athome/cracks.js — THE HALL BEFORE 5.3 (season 2, chapter 5; docs/next/home/downthehall.md): it's got round. Down her hall, toward the door without a number, three doors open a crack, and out of every crack somebody's holding something: a chair, a lampshade, a rolled-up mattress. Nobody says anything, and one sees nobody. nine.js plays it.
//     const C = new Cracks({ p, L })      p Platz, L Lulu: they walk ahead of us, and are given back when it's over · C.set · C.update(dt) → true when it's over · C.dispose()
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { buildHall, HALL, DOORS } from "../apartments/parts.js";
import { Bag } from "../fivemin/guests.js";
import { thing } from "../fivemin/platz.js";
import { fromKit } from "./place.js";
import { isWide } from "./still.js";
import { pic } from "./front.js";
import { tone, noise } from "./sound.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = cl(k), k * k * (3 - 2 * k)), mid = (HALL.z0 + HALL.z1) / 2;
/** which doors, when, and how far (radians, into the apartment) · secs: all of it */
export const CRACK = { doors: [[-3.4, -1, 1.3, "mattress"], [-6, 1, 2.3, "shade"], [-6.8, -1, 3.2, "chair"]], wide: 0.62, secs: 6.6 };
const WD = 0.46, DH = 2.1;
export class Cracks {
    constructor({ p, L, floor = 9 } = {}) {
        const s = this.set = makeSet({ light: "indoor", sky: "#241d1a", shadows: false }), own = x => { s.own(x); return x; }; this.t = 0; s.camera.near = 0.08; s.camera.far = 60; s.hemi.color.set("#FFE9CC"); s.hemi.groundColor.set("#8a6f58"); s.hemi.intensity = 1.35; s.sun.intensity = 0.5; s.keyLevel = 0.3;
        const h = buildHall(own, floor); s.add(h.g); this.D = CRACK.doors.map(([x, side, at, what]) => ({ x, side, at, what, z: DOORS.find(d => d.side === side && Math.abs(d.x - x) < 0.1).z, k: 0 }));
        // (the leaf is painted into the hall: where one of these three opens it's cut out, wall and all)
        const cut = this.D.map(d => `if (abs(vCr.x - ${d.x.toFixed(3)}) < ${WD.toFixed(3)} && vCr.y > 0.004 && vCr.y < ${DH.toFixed(3)} && abs(vCr.z - ${d.z.toFixed(3)}) < 0.30) discard;`).join(" "), done = new Map(); h.g.traverse(o => { if (!o.isMesh || !o.material || o.name === "AptNumbers") return; let m = done.get(o.material); if (!m) { m = own(o.material.clone()); const was = o.material.onBeforeCompile; m.onBeforeCompile = (q, r) => { if (was) was.call(m, q, r); q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCr;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCr = (modelMatrix * vec4(position, 1.0)).xyz;"); q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCr;").replace("void main() {", "void main() {\n" + cut); }; m.customProgramCacheKey = () => "cracks" + floor; done.set(o.material, m); } o.material = m; });
        const COL = ["#6e4a34", "#3f5a4a", "#7a3b35"], room = own(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: own(pic(64, 128, (x, w, q) => { const g = x.createLinearGradient(0, 0, 0, q); g.addColorStop(0, "#ffe3a8"); g.addColorStop(0.7, "#f1c27c"); g.addColorStop(1, "#b9834e"); x.fillStyle = g; x.fillRect(0, 0, w, q); })) }));
        this.D.forEach((d, i) => {
            const g = d.g = new THREE.Group(); g.position.set(d.x, 0, d.z); g.rotation.y = d.side > 0 ? 0 : PI; s.add(g);          // (inside is +z of its own)
            const back = new THREE.Mesh(own(new THREE.PlaneGeometry(2.4, 2.4)), room); back.position.set(0, 1.2, 1.1); g.add(back); const fl = new THREE.Mesh(own(new THREE.PlaneGeometry(2.4, 1.2).rotateX(-PI / 2)), own(new THREE.MeshStandardMaterial({ color: "#b98a5a", roughness: 0.9 }))); fl.position.set(0, 0.003, 0.6); g.add(fl); const lit = new THREE.PointLight("#ffcf8e", 0, 4.5, 1.4); lit.position.set(0, 1.7, 0.35); g.add(lit); d.lit = lit;
            const b = new Bag(), dark = "#" + new THREE.Color(COL[i]).multiplyScalar(0.8).getHexString(); b.box(WD * 2, DH, 0.05, COL[i], WD, DH / 2, 0); for (const [y, hh] of [[0.55, 0.62], [1.5, 0.72]]) b.box(WD * 1.35, hh, 0.062, dark, WD, y, 0); b.ball(0.045, 0.045, 0.045, "#B8923F", WD * 2 - 0.12, 1.02, -0.07, 12); const leaf = b.done("Leaf" + i); own(leaf.geometry); const hinge = d.hinge = new THREE.Group(); hinge.position.set(-WD * d.side, 0, 0.02); if (d.side < 0) hinge.scale.x = -1; if (d.side < 0) leaf.material = own(leaf.material.clone()), leaf.material.side = THREE.DoubleSide; hinge.add(leaf); g.add(hinge);
            const o = d.thing = new THREE.Group(); o.add(this["make_" + d.what](own)); g.add(o);
        });
        Object.assign(this, { p, L }); s.add(p.obj); s.add(L.obj); const o = p.obj, l = L.obj; this.was = [o.position.clone(), o.rotation.y, l.position.clone(), l.rotation.y]; p.pose("walk", 0); L.pose("walk", 0); { /* (Platz's plant, in both of Lulu's hands, as in 5.2; a little to the side, or one wouldn't see it from behind) */ const g = this.plant = new THREE.Group(); g.add(thing("plant")); s.add(g); } this.at(0);
    }
    make_chair() { const c = fromKit("Chair")(); c.rotation.set(0, PI * 0.9, 0); return c; }
    make_shade(own) { const g = new THREE.Group(), m = new THREE.Mesh(own(new THREE.CylinderGeometry(0.13, 0.27, 0.30, 32, 1, true)), own(new THREE.MeshStandardMaterial({ color: "#E58A6B", roughness: 0.85, side: THREE.DoubleSide }))); m.rotation.x = -0.25; g.add(m); g.position.y = 1.08; return g; }
    make_mattress(own) { const b = new Bag(); b.cyl(0.19, 0.19, 0.86, "#EDE6D4", 0, 1.02, 0, 0, 0, 0.18, 24); for (const y of [-0.22, 0.22]) b.cyl(0.196, 0.196, 0.035, "#8a5a3a", -y * 0.18, 1.02 + y, 0, 0, 0, 0.18, 24); const m = b.done("Mattress"); own(m.geometry); return m; }
    at(t) {
        const x = 0.2 - 1.05 * t, o = this.p.obj, l = this.L.obj; o.position.set(x - 1.5, 0.012, mid + 0.36); o.rotation.y = -PI / 2 + this.turn_; l.position.set(x - 1.15, 0.012, mid - 0.40); l.rotation.y = -PI / 2 + this.turnL_;
        for (const d of this.D) { const k = soft((t - d.at) / 0.8), e = soft((t - d.at - 0.45) / 0.9); if (k > 0 && !d.said) { d.said = true; tone(210 + 40 * d.side, 0.16, "sawtooth", 0.012, 160); noise(0.20, 0.03, 500); } d.hinge.rotation.y = -d.side * CRACK.wide * k * (d.side < 0 ? -1 : 1) * d.side; d.lit.intensity = 3.2 * k; d.thing.visible = k > 0.02; d.thing.position.set(0.24 * d.side, 0.015 * Math.sin(t * 2.6 + d.x), lerp(0.75, d.what === "chair" ? -0.10 : -0.16, e)); }
    }
    get turn_() { const t = this.t; return 0.55 * (soft((t - 1.7) / 0.5) - soft((t - 2.5) / 0.4)) - 0.5 * (soft((t - 2.8) / 0.4) - soft((t - 3.6) / 0.4)); }
    get turnL_() { return 0; }
    update(dt) {
        this.t += dt; const t = this.t, w = isWide(), c = this.set.camera, x = w ? 2.6 - 0.80 * t : 3.9 - 0.55 * t; /* (upright one sees the doors from farther away) */ this.at(t); this.p.update(dt, { walk: 1.05 }); { const L = this.L, v = new V3(); L.obj.updateMatrixWorld(true); this.plant.position.copy(L.obj.localToWorld(v.set(0.15, 0.90, 0.27))); this.plant.rotation.y = L.obj.rotation.y; for (const g of [1, -1]) { L.obj.localToWorld(v.set(0.15 + 0.085 * g, 0.92, 0.27)); L.hand = { x: v.x, y: v.y, z: v.z, w: 1, left: g > 0 }; L.reachOut(); } } this.L.update(dt, { walk: 1.05 }); c.position.set(x, 1.62, mid + (w ? 0.15 : 0.05)); c.fov = w ? 42 : 60; c.updateProjectionMatrix(); c.lookAt(x - 6, 1.05, mid); c.updateMatrixWorld(); return t >= CRACK.secs;
    }
    back(set) { this.L.hand = null; const [a, b, c, d] = this.was; set.add(this.p.obj); set.add(this.L.obj); this.p.obj.position.copy(a); this.p.obj.rotation.y = b; this.L.obj.position.copy(c); this.L.obj.rotation.y = d; }
    dispose() { this.set.dispose(); }
}
