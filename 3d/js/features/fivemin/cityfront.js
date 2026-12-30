// features/fivemin/cityfront.js — CITY HALL FROM OUTSIDE AT NIGHT (chapter 6.7): the regular game's house (cityhall/models.js) in one piece, wet steps, a lamp, and its clock with hands of its own: nobody has ever seen those move.
// const f = cityfront(set, { x }) → f.root stands at x (far beside the lobby, in the same set) · f.clock(minutes after four) · f.red(k): the light in the door · f.lamp: put a light there · f.show(on)
import * as THREE from "three";
import { models } from "../../models.js";
import { HALL_KEY } from "../cityhall/models.js";
import { TOWNS } from "../cityhall/data.js";
import * as B from "./props.js";
const PI = Math.PI;
/** Where things are in its own metres (its door looks along +z): the clock's middle, the lamp, the street. */
export const FRONT = { clock: [0, 10.2, 0.98], lamp: [-7.6, 4.4, 11.5], steps: [3.9, 5.0, 6.6], door: [0, 2.3, 3.62], street: [12.4, 21] };
const rnd = i => { const q = Math.sin(i * 91.7 + 3.3) * 43758.5453; return q - Math.floor(q); };
export function cityfront(set, { x = 0 } = {}) {
    const root = new THREE.Group(), tint = TOWNS.midwood.tints || {}, list = [], own = o => { o.traverse(m => { if (m.isMesh) set.own(m.geometry, ...[].concat(m.material)); }); return o; }; root.position.x = x; set.scene.add(root);
    const src = models[HALL_KEY]; src.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(src.matrixWorld).invert(), M = new THREE.Matrix4();
    src.traverse(o => { if (!o.isMesh) return; const n = o.material.name, z = o.matrixWorld.elements[14]; if (n === "ClockHand") return; const g = o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k); g.applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); list.push([g, n === "HallWindow" ? "#1b2738" : n === "ClockFace" ? "#fff3cf" : n === "Stone" && z > 4 && z < 7 ? "#57534b" : tint[n] || "#" + o.material.color.getHexString()]); });
    root.add(own(B.fuse(list, { roughness: 0.78 })));
    // ── the clock is lit from inside: a disc a hand's breadth before the painted one ──
    const [cx, cy, cz] = FRONT.clock, dial = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshBasicMaterial({ color: "#ffe9b8", fog: false })), marks = []; dial.position.set(cx, cy, cz); for (let i = 0; i < 12; i++) marks.push([new THREE.BoxGeometry(i % 3 ? 0.05 : 0.09, 0.2, 0.02).translate(0, 1.02, 0).rotateZ(-i / 6 * PI).translate(cx, cy, cz + 0.015), "#2b1d14"]);
    const hand = (w, l, z) => { const m = B.box(w, l, 0.03, "#1b1510", 0, 0, 0); m.geometry.translate(0, l / 2 - 0.12, 0); m.position.set(cx, cy, cz + z); root.add(own(m)); return m; }, hh = hand(0.13, 0.76, 0.04), mm = hand(0.085, 1.08, 0.08); root.add(own(dial), own(B.fuse(marks, { roughness: 1 })), own(B.box(0.2, 0.2, 0.05, "#1b1510", cx, cy, cz + 0.1)));
    // ── the street: wet, and what the water has left on the third step ──
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 60).rotateX(-PI / 2), B.M("#23262c", { roughness: 0.28, metalness: 0.1 })); ground.position.set(0, 0, 24); root.add(own(ground)); const bits = [[new THREE.BoxGeometry(90, 0.12, 0.3).translate(0, 0.05, 11.9), "#6f6b62"]];
    for (let i = 0; i < 46; i++) { const s = i % 3, u = (rnd(i) - 0.5) * 10.4, z = [4.98, 4.66, 4.40][s] + 0.30 + rnd(i + 0.4) * 0.22, y = [0.2, 0.4, 0.6][s] + 0.012; bits.push([new THREE.CircleGeometry(0.045 + rnd(i + 0.2) * 0.06, 5).rotateX(-PI / 2).rotateY(rnd(i + 0.7) * 6).scale(1, 1, 0.6).translate(u, y, z + 0.55), ["#4d5a35", "#6b5a2c", "#3b4630", "#75442a"][i % 4]]); }
    root.add(own(B.fuse(bits, { roughness: 0.8, side: THREE.DoubleSide })));
    const [lx, ly, lz] = FRONT.lamp; root.add(own(B.fuse([[new THREE.CylinderGeometry(0.06, 0.09, ly, 10).translate(lx, ly / 2, lz), "#2f3a36"], [new THREE.CylinderGeometry(0.02, 0.2, 0.2, 10).translate(lx, ly + 0.24, lz), "#2f3a36"]], { roughness: 0.6 }))); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshBasicMaterial({ color: "#ffe2ad", fog: false })); ball.position.set(lx, ly, lz); root.add(own(ball));
    // ── its door has glass in it: behind it something is red ──
    const pane = new THREE.MeshBasicMaterial({ color: "#000", fog: false }), panes = B.fuse([-1, 1].map(s => [new THREE.PlaneGeometry(0.95, 2.5).translate(s * 0.62, 2.15, 3.80), "#ffffff"]), {}); panes.material.dispose(); panes.material = pane; root.add(own(panes), own(B.fuse([[new THREE.BoxGeometry(0.10, 3.3, 0.05).translate(0, 2.2, 3.82), "#3a2720"], [new THREE.BoxGeometry(2.5, 0.10, 0.05).translate(0, 1.55, 3.82), "#3a2720"]], {})));
    const F = { root, pane, clock(m) { mm.rotation.z = -m / 60 * PI * 2; hh.rotation.z = -(4 + m / 60) / 12 * PI * 2; }, red(k) { pane.color.setRGB(0.55 * k, 0.07 * k, 0.045 * k); }, show(on) { root.visible = on; }, lamp: new THREE.Vector3(x + lx + 0.4, ly - 0.2, lz + 0.5), door: new THREE.Vector3(x, 2.6, 5.0) }; F.clock(50); F.red(1); return F;
}
