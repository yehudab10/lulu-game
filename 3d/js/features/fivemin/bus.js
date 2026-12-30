// features/fivemin/bus.js — MALKA'S MINIBUS (chapter 6: at the turn-off, on the Parkway, before City Hall). Only as much of it as one sees from outside: a floor, a roof, a side with windows, an open door in it, benches, and one lamp.
// const b = minibus(own); b.g: +x is the side with the door, its front looks along −z (mirrored: .scale.z = −1, then along +z) · b.DOOR: { z: [from, to], floor, step } · b.shut(k): the door · b.sill(k): the first window behind the door goes down · b.lamp: inside
import * as THREE from "three";
import * as B from "./props.js";
const PI = Math.PI, std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }), lit = (c, k) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 1 });
/** own(object): whoever throws it away in the end */
export function minibus(own) {
    let sash = null, step = null, leaf = null; const bus = new THREE.Group(), DOOR = { z: [-2.35, -1.45], floor: 0.40, step: 0.19 }; {
        const W = 1.05, H = 2.45, z0 = -3.1, z1 = 3.1, cream = std("#d9cda9", { roughness: 0.45 }), band = std("#7d2f38", { roughness: 0.45 }), dark = std("#15171c"), inside = std("#8d8468"), rub = std("#101114"), glass = std("#0d1420", { roughness: 0.42, transparent: true, opacity: 0.42 }), G = [], box = (w, h, d, m, x, y, z) => { const o = B.box(w, h, d, m, x, y, z); G.push(o); return o; };
        box(W * 2, 0.10, z1 - z0, dark, 0, DOOR.floor - 0.05, 0); box(W * 2, 0.08, z1 - z0, cream, 0, H, 0); box(W * 2 - 0.1, 0.02, z1 - z0 - 0.1, inside, 0, H - 0.05, 0);
        // far side, back, front
        box(0.06, 0.70, z1 - z0, cream, -W, 0.62, 0); box(0.05, 0.12, z1 - z0, band, -W - 0.01, 0.86, 0); box(W * 2, 0.95, 0.06, cream, 0, 0.75, z0); box(W * 2, 0.95, 0.06, cream, 0, 0.75, z1); for (const x of [-W, W]) for (const z of [z0, -1.40, 0.1, 1.6, z1]) box(0.07, H - 0.97, 0.09, cream, x, 0.97 + (H - 0.97) / 2, z);
        for (const [a, b] of [[z0, -1.40], [-1.40, 0.1], [0.1, 1.6], [1.6, z1]]) box(0.02, H - 1.09, b - a, glass, -W, 0.97 + (H - 0.97) / 2, (a + b) / 2);
        // the side one sees: from the door back, and the bit before it
        box(0.06, 0.70, z1 - DOOR.z[1], cream, W, 0.62, (z1 + DOOR.z[1]) / 2); box(0.05, 0.12, z1 - DOOR.z[1], band, W + 0.01, 0.86, (z1 + DOOR.z[1]) / 2); box(0.06, H - 0.3, DOOR.z[0] - z0, cream, W, 0.30 + (H - 0.3) / 2, (DOOR.z[0] + z0) / 2); box(0.08, 0.16, DOOR.z[1] - DOOR.z[0] + 0.1, cream, W, H - 0.12, (DOOR.z[0] + DOOR.z[1]) / 2);
        for (const [a, b] of [[-1.40, 0.1], [0.1, 1.6], [1.6, z1]]) { const o = box(0.02, H - 1.09, b - a, glass, W, 0.97 + (H - 0.97) / 2, (a + b) / 2); if (a < -1) sash = o; }
        step = box(0.42, 0.05, DOOR.z[1] - DOOR.z[0], std("#3a3d44"), W + 0.12, DOOR.step, (DOOR.z[0] + DOOR.z[1]) / 2); const rail = B.cyl(0.018, 0.018, 1.1, std("#c9cdd2", { metalness: 0.6, roughness: 0.3 }), W - 0.05, 1.1, DOOR.z[0] + 0.05, 10); G.push(rail);
        // the door, folded back along the side
        leaf = box(0.05, 1.85, 0.44, cream, W + 0.10, 1.32, DOOR.z[0] - 0.27);
        for (let i = 0; i < 3; i++) { const z = -0.55 + i * 1.15; for (const x of [-0.58, 0.58]) { box(0.80, 0.10, 0.44, std("#4a2f36"), x, 0.82, z); box(0.80, 0.40, 0.09, std("#4a2f36"), x, 1.02, z + 0.24); } }
        for (const x of [-1, 1]) for (const z of [-2.75 + 0.9, 2.0]) { const w = B.cyl(0.36, 0.36, 0.22, rub, x * (W - 0.1), 0.34, z + (x > 0 && z < 0 ? 1.15 : 0), 18); w.rotation.z = PI / 2; G.push(w); }
        for (const x of [-0.75, 0.75]) box(0.24, 0.16, 0.04, lit("#ff3b22", 0.6), x, 0.72, z1 + 0.03);
        for (const o of G) bus.add(o); own(bus);
    }
    const sash0 = sash.position.y, lamp = new THREE.PointLight("#ffc983", 0, 7, 1.5); lamp.position.set(0.1, 2.15, -1.6); bus.add(lamp);
    const folded = leaf.position.z, mid = (DOOR.z[0] + DOOR.z[1]) / 2; return { g: bus, DOOR, lamp, step,
        /** The door: 0 folded back along the side … 1 shut */
        shut(k) { leaf.position.z = folded + (mid - folded) * k; leaf.scale.z = 1 + 1.05 * k; },
         sill(k) { sash.position.y = sash0 - 1.30 * k; sash.visible = k < 0.97; } };
}
