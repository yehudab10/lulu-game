// features/athome/doorstep.js — DOWN AT THE FRONT DOOR, IN THE DARK (chapter 5, the end of 5.11, docs/next/home/downthehall.md): 280's own front (front.js), its awning, a pot on the step with a dish towel over it, and far down the Parkway somebody small walking away. GRAY
//     const P = doorstep(own, set, { wide, low })     P.obj · P.cam { at, to, fov } · P.pot, P.lamp (its light: P.lights(0 … 1)) · P.goes(d): Ima, d meters from the door · P.ready
// x along the front, z out into the street (front.js). Out of the door and to the left; the street goes on for a long while in that direction. The lamp stood by the door; now it's three meters farther on, and shines on a bit of sidewalk where nobody is.
import * as THREE from "three";
import { Kit } from "../decor/props.js";
import { Bag } from "../fivemin/guests.js";
import { Front, H } from "./front.js";
import { imaOut, readyOutside } from "./outfolk.js";
const PI = Math.PI;
export const STEPAT = { pot: [0.10, 1.62], lamp: [5.35, 3.75], ima: [7, 5.2] };
/** the pot she carries every evening, a dish towel tied over it, its ends in a knot */
export function covered() {
    const b = new Bag(); b.cyl(0.135, 0.120, 0.150, "#4f8f96", 0, 0.075, 0, 0, 0, 0, 28).cyl(0.143, 0.143, 0.030, "#e6cf8c", 0, 0.146, 0, 0, 0, 0, 28).ball(0.141, 0.042, 0.141, "#e6cf8c", 0, 0.158, 0, 20); for (const g of [-1, 1]) b.box(0.045, 0.018, 0.060, "#3d747a", g * 0.150, 0.110, 0).box(0.085, 0.012, 0.034, "#d9bf78", g * 0.045, 0.212, 0.014 * g, 0, g * 0.5, g * 0.4); b.ball(0.026, 0.022, 0.026, "#e6cf8c", 0, 0.208, 0, 12); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; b.ball(0.022, 0.020, 0.012, i % 2 ? "#dcc47e" : "#e6cf8c", Math.cos(a) * 0.141, 0.128, Math.sin(a) * 0.141, 8); } return b.done("Pot");
}
export function doorstep(own, set, { wide = true, low = false } = {}) {
    const obj = new THREE.Group(), F = new Front(own, set, { low }); obj.add(F.g); const pot = covered(); pot.position.set(STEPAT.pot[0], 0.045, STEPAT.pot[1]); pot.rotation.y = 0.5; obj.add(pot);
    const k = new Kit(), [lx, lz] = STEPAT.lamp; k.cyl(0.05, 0.09, 3.1, "#2E3236", lx, 1.55, lz); k.cyl(0.15, 0.18, 0.12, "#2E3236", lx, 0.06, lz); const lamp = k.build ? k.build() : new THREE.Group(); obj.add(lamp); const bulb = new THREE.Mesh(own(new THREE.SphereGeometry(0.21, 20, 14)), own(new THREE.MeshBasicMaterial({ color: "#ffe9b0" }))); bulb.position.set(lx, 3.24, lz); obj.add(bulb); const L = new THREE.PointLight("#ffd08a", 0, 9, 1.4); L.position.set(lx, 3.0, lz); obj.add(L);
    const P = { obj, F, pot, lamp: bulb, lights(v) { L.intensity = 26 * v; bulb.visible = v > 0.02; return P; }, goes(d) { if (P.ima) { P.ima.mesh.position.set(STEPAT.ima[0] + d, 0, STEPAT.ima[1]); P.ima.mesh.rotation.y = PI / 2; P.ima.walks(d); } return P; }, ready: readyOutside().then(() => { P.ima = imaOut(g => g); P.ima.mesh.material = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); P.ima.mesh.scale.setScalar(1.0); obj.add(P.ima.mesh); P.ima.stays && P.ima.stays(new THREE.Matrix4().makeTranslation(0, -50, 0)); P.goes(9); }),
        // low, beside the pot: one sees it, and past it a long way down the street
        cam: wide ? { at: [-1.62, 0.56, 0.98], to: [6.0, 0.62, 3.85], fov: 47 } : { at: [-1.42, 0.74, 1.00], to: [5.0, -0.02, 3.42], fov: 56 } }; return P;
}
