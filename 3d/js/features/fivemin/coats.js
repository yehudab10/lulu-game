// features/fivemin/coats.js — MIREL'S COAT WITHOUT MIREL (chapter 3), and a chocolate coin. People.js hands them out. Made by 3d/blender/fivemin/coats.py from the same cloth as the one she wears.
//   const c = coatSeat(); seat.add(c); c.position as her .obj has it in the car's seat (stage.js › mirelTo("car")); c.set({ squashed: true, coin: true }); c.soaked(true)
//   coatArm(): the same, folded over her arm
//   const h = coatHeld(): its origin is the middle between the two hands that hold it by the shoulders, 0.13 m to each side; it hangs down 0.78 m, front to +z.
import * as THREE from "three";
import { folkMaterial } from "./acting.js";
import { models } from "../../models.js";
function still(g, name) {
    let src; g.traverse(q => { if (q.isMesh) src = q; }); const o = src.geometry; if (!o.attributes.stuff) { o.setAttribute("stuff", o.attributes.uv); o.deleteAttribute("uv"); } const m = new THREE.Mesh(o, folkMaterial()); m.name = name; m.castShadow = m.receiveShadow = true; return m;
}
/** On the passenger seat, buckled in. squashed: a cake tower has stood on it, one sleeve hangs over the side of the seat · coin: a chocolate coin, stuck to its chest */
export function coatSeat(o = {}) {
    const g = new THREE.Group(), a = still(models.fiveCoatseat, "CoatSeat"), b = still(models.fiveCoatflat, "CoatFlat"), c = chocCoin(); g.name = "Coat"; g.add(a, b, c);  c.name = "CoatCoin";
    g.set = (q = {}) => { Object.assign(g.is, q); a.visible = !g.is.squashed; b.visible = !!g.is.squashed; c.visible = !!g.is.coin; const [p, n] = STUCK[+!!g.is.squashed]; c.position.fromArray(p).addScaledVector(n, 0.0035); c.quaternion.setFromUnitVectors(UP, n); return g; }; g.is = { squashed: false, coin: false }; g.coin = c; g.soaked = (on = true) => { a.material = b.material = folkMaterial(on ? { wet: +on } : 0); return g; }; return g.set(o);
}
/** In somebody's hands: lulu's pose "holdcoat" */
export function coatHeld() { const m = still(models.fiveCoatheld, "CoatHeld"); m.soaked = (on = true) => { m.material = folkMaterial(on ? { wet: +on } : 0); return m; }; return m; }
/** Folded once, over something about as thick as an arm that runs along x: its origin lies on top of it. coatArm(): .soaked() · .on(lulu) every frame: over her left forearm, pose "coatarm" */
export function coatArm() {
    const m = coatHeld(), g = m.geometry = m.geometry.clone(), from = g.attributes.position, P = new THREE.BufferAttribute(new Float32Array(from.count * 3), 3), half = 0.36; for (let i = 0; i < P.count; i++) P.setXYZ(i, from.getX(i), from.getY(i), from.getZ(i)); g.setAttribute("position", P); g.deleteAttribute("normal"); m.name = "CoatArm"; for (let i = 0; i < P.count; i++) { const u = -P.getY(i) - half, k = Math.tanh(u / 0.04); P.setXYZ(i, P.getX(i) * 0.62, 0.03 - Math.sqrt(u * u + 0.0009), (P.getZ(i) * 0.45 - 0.062) * k); } g.computeVertexNormals(); g.computeBoundingSphere();
    m.on = L => { const W = L.world(), a = W.foreL.p, b = W.handL.p; if (m.parent !== L.obj) L.obj.add(m); m.position.lerpVectors(a, b, 0.55); m.position.y += 0.05; m.rotation.set(0, Math.atan2(-(a.z - b.z), a.x - b.x), 0); }; m.free = () => { m.removeFromParent(); g.dispose(); }; return m;
}
const UP = new THREE.Vector3(0, 1, 0), STUCK = [[[0.095, 0.585, -0.110], new THREE.Vector3(0.43, 0.26, 0.86).normalize()], [[-0.065, 0.530, -0.134], new THREE.Vector3(-0.16, 0.24, 0.96).normalize()]];          // (on its chest)
let coins = null;
/** Four centimetres, gold foil. bitten: the foil is off, and there's a piece missing. Lies flat, its middle in 0 */
export function chocCoin({ bitten = false } = {}) {
    if (!coins) {
        const L = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 20), foil = L([[0, -0.0026], [0.0185, -0.0026], [0.0200, -0.0012], [0.0200, 0.0012], [0.0185, 0.0028], [0.0165, 0.0028], [0.0155, 0.0018], [0.0080, 0.0018], [0.0070, 0.0026], [0, 0.0030]]);
        const s = new THREE.Shape(); s.absarc(0, 0, 0.0195, 0.95, Math.PI * 2 - 0.10, false); for (const [x, y] of [[0.0120, 0.0010], [0.0085, 0.0062], [0.0100, 0.0098]]) s.lineTo(x, y); const half = new THREE.ExtrudeGeometry(s, { depth: 0.0040, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0008, bevelSegments: 1, curveSegments: 14 }); half.rotateX(-Math.PI / 2); half.translate(0, -0.002, 0);
        coins = [foil, new THREE.MeshStandardMaterial({ color: "#ffd84f", roughness: 0.26, metalness: 0.20, emissive: "#8a6000", emissiveIntensity: 0.45, side: THREE.DoubleSide }), half, new THREE.MeshStandardMaterial({ color: "#4a2a1a", roughness: 0.55 })];
    }
    const m = new THREE.Mesh(coins[bitten ? 2 : 0], coins[bitten ? 3 : 1]); m.name = "ChocCoin"; m.castShadow = true; return m;
}
