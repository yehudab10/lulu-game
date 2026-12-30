// features/fivemin/slippers.js — IMA'S SLIPPERS, over whatever Lulu has on: she came down in them (all of chapter 5). const s = slippers(L); s.L, s.R: the two groups on her feet, to be disposed with the rest.
import * as THREE from "three";
import * as P from "./props.js";
const PI = Math.PI;
export function slippers(L) {
    const all = {}, wool = P.M("#8fb3cf", { roughness: 1 }), white = P.M("#f4efe6", { roughness: 1 }); for (const s of ["L", "R"]) {
        const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), wool), b = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.013, 8, 18), white), c = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), white); a.scale.set(0.070, 0.062, 0.146); a.position.set(0, -0.012, 0.024); const toe = new THREE.Mesh(a.geometry, wool); toe.scale.set(0.064, 0.050, 0.076); toe.position.set(0, -0.018, 0.108); g.add(toe); b.scale.setScalar(1.22); b.rotation.x = PI / 2 - 0.2; b.position.set(0, 0.034, -0.040); c.position.set(0, 0.046, 0.044); g.add(a, b, c);
        g.position.set(0, 0.034 - L.at0["foot" + s].y, 0.040); L.B["foot" + s].add(g); all[s] = g;
    } return all;
}
/** A glass of tea, its origin under the middle. */
