// features/fivemin/homethings.js — WHAT THE NEIGHBORS HAVE WITH THEM (season 2). People.js hands them out (ready("homeThings")); how they're made: 3d/blender/fivemin/homethings.py. Each an Object3D of its own (one draw, the shape shared), standing on y = 0:
//   trolley(): Mrs. Adler's shopping cart, full; whoever pushes it stands at -z, its bar is 0.90 high at z -0.17          broom(): 1.54 high, on its bristles          ownChair(): her chair with its cushion, looks along +z, its seat 0.465 high (its front edge at z +0.19)
//   couchLeg(): one leg of a couch, 0.63 high, standing on its foot (laid down: rotation.z = ±Math.PI / 2, 0.04 above the floor)
//   grips(side, at, u, p, hs, more): a hand's place in a pose, so that a stick through `at` that points along u (thumb upward) lies in it; p: about where the palm looks          held(thing, high, side): how it lies in a hand's socket "propL" / "propR", taken `high` metres above its foot
import * as THREE from "three";
import { models } from "../../models.js";
import { folkMaterial } from "./acting.js";
const V = THREE.Vector3;
function thing(name) {
    let src; models.fiveHomethings.traverse(q => { if (q.isMesh && q.name === name) src = q; }); const g = src.geometry; g.userData.kept = true; if (!g.attributes.stuff) { g.setAttribute("stuff", g.attributes.uv); g.deleteAttribute("uv"); }
    const m = new THREE.Mesh(g, folkMaterial()); m.name = name; m.castShadow = m.receiveShadow = true; return m;
}
export const trolley = () => thing("Trolley"), broom = () => thing("Broom"), ownChair = () => thing("Chair"), couchLeg = () => thing("Leg");
export const BROOM = 1.54, SEAT = 0.465, LEG = 0.63;
export function grips(s, at, u, p, hs, more) {
    const U = new V(...u).normalize(), P = new V(...p); P.addScaledVector(U, -P.dot(U)).normalize(); const F = new V(); s === "L" ? F.crossVectors(U, P) : F.crossVectors(P, U);
    return { h: at.map((x, i) => x - F.getComponent(i) * 0.075 * hs - P.getComponent(i) * 0.020), f: F.toArray(), p: P.toArray(), g: 0.84, ix: 0.82, th: 0.78, ...more };
}
export function held(o, high, s = "R") { const g = s === "L" ? 1 : -1; o.rotation.set(Math.PI / 2, 0, 0); o.position.set(-0.0070 * g, -0.0228, -high); return o; }
