// features/athome/hairspoon.js — the spoon in Lulu's hair (season 2, chapter 7; docs/next/home/cold.md). It's been hanging there since the cake (7.1) and nobody says so; Ima takes it out on the curb (7.6). The same one in
// every scene, so that it doesn't jump from one to the next.
//     hangs(lulu, own) → the spoon, on her head: it goes wherever she goes
import * as THREE from "three";
import { Kit } from "../decor/props.js";
export function hangs(L, own = x => x) {
    const k = new Kit(), m = {}; k.cyl(0.008, 0.008, 0.18, "#EEF2F4", 0, 0, 0.045, { ...m, rx: Math.PI / 2 }, 8); k.ball(0.028, "#FBFDFE", 0, 0, 0.145, { ...m, sy: 0.36, sz: 1.25 }, 12);
    const o = k.build("HairSpoon", { shadow: false }); o.traverse(q => { if (q.geometry) own(q.geometry); });
    // (a bit bigger and lighter than a real one: on a small phone at night it has to read as a spoon and not as an earring. Her hair reaches 0.25 m out from the middle of her head: the upper third of the handle is in it, and it leans along her head, so that it doesn't float beside it from behind; the bowl hangs outside, turned halfway to the front, so that one sees it from the side as well)
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0.367, -1, 0.143).normalize()).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.55)); o.position.set(0.214, 0.230, 0.085); o.scale.setScalar(1.35); L.B.head.add(o); return o;
}
