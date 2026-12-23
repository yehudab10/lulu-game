// features/farm/hold.js — 🌾 what she has in her hand at the farm: the handful she paid a coin for (a paper cone; the grain in it goes
// down as they eat) and the cow's brush. Before, both were only a timer: a coin gone and an empty hand (ci/polish-away, step 15).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const H = { kind: null, obj: null, who: null, grain: null, hand: null }, KIT = {};
const _q = new THREE.Quaternion(), _y = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
function make(kind) {
    const mat = KIT.mat || (KIT.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })), g = new THREE.Group(); g.name = "FarmHold_" + kind;
    if (kind === "feed") {
        if (!KIT.cone) {
            // (red + cream stripes, like the dispenser's own drum; open at the top)
            const wall = new THREE.CylinderGeometry(0.105, 0.045, 0.2, 12, 1, false).toNonIndexed(), p = wall.attributes.position, a = new Float32Array(p.count * 3), r = new THREE.Color("#C8372D"), w = new THREE.Color("#FFF3DC");
            for (let i = 0; i < p.count; i += 3) { const x = p.getX(i) + p.getX(i + 1) + p.getX(i + 2), z = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), k = Math.floor((Math.atan2(x, z) / Math.PI + 1) * 6) % 2 ? r : w; for (let j = 0; j < 3; j++) k.toArray(a, (i + j) * 3); }
            wall.setAttribute("color", new THREE.BufferAttribute(a, 3)); KIT.cone = wall;
            const bits = [paint(new THREE.SphereGeometry(0.095, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), "#D9B25A")];
            for (let i = 0; i < 9; i++) bits.push(paint(new THREE.BoxGeometry(0.026, 0.02, 0.026).rotateY(i).translate(Math.cos(i * 2.4) * 0.06, 0.045 - (i % 3) * 0.008, Math.sin(i * 2.4) * 0.06), i % 2 ? "#F0CF7C" : "#B98D3A"));
            KIT.grain = mergeGeometries(bits, false);
        }
        g.add(new THREE.Mesh(KIT.cone, mat)); H.grain = new THREE.Mesh(KIT.grain, mat); H.grain.position.y = 0.095; g.add(H.grain);
    } else if (kind === "eggs") {
        // (her eggs, on their way to Yankel's stand: a straw basket on her arm)
        if (!KIT.basket) {
            const G = [paint(new THREE.CylinderGeometry(0.13, 0.095, 0.11, 14, 1, true), "#C9994F"), paint(new THREE.CylinderGeometry(0.095, 0.095, 0.015, 14).translate(0, -0.05, 0), "#A87B3C"), paint(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 14).translate(0, 0.0, 0), "#8A6430"),
                paint(new THREE.TorusGeometry(0.13, 0.014, 6, 18).rotateX(Math.PI / 2).translate(0, 0.055, 0), "#E0B468"), paint(new THREE.TorusGeometry(0.125, 0.012, 6, 16, Math.PI).translate(0, 0.055, 0), "#A87B3C")];
            for (const [x, z] of [[-0.045, 0.02], [0.05, 0.03], [0.0, -0.05]]) G.push(paint(new THREE.SphereGeometry(0.042, 9, 7).scale(1, 1.25, 1).translate(x, 0.045, z), "#F3E9D2"));
            KIT.basket = mergeGeometries(G.map(q => (q.index ? q.toNonIndexed() : q)), false);
        }
        const m = new THREE.Mesh(KIT.basket, mat); m.material.side = THREE.DoubleSide; g.add(m); H.grain = null;
    } else {
        if (!KIT.brush) {
            const G = [paint(new THREE.CylinderGeometry(0.075, 0.08, 0.035, 14).scale(1, 1, 1.5), "#9A6A3C"), paint(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI).translate(0, 0.012, 0), "#C8372D")];
            for (let x = -2; x <= 2; x++) for (let z = -3; z <= 3; z++) if (x * x / 5 + z * z / 11 < 1) G.push(paint(new THREE.BoxGeometry(0.012, 0.05, 0.012).translate(x * 0.026, -0.04, z * 0.029), "#F3E7C9"));
            KIT.brush = mergeGeometries(G.map(q => (q.index ? q.toNonIndexed() : q)), false);
        }
        g.add(new THREE.Mesh(KIT.brush, mat)); H.grain = null;
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
}
/** Out of her hand (it's empty, she left, the farm is gone). */
export function letGo() {
    if (H.obj) H.obj.removeFromParent();
    if (H.who && H.hand && H.who.hand === H.hand) H.who.hand = null;
    H.kind = H.obj = H.who = H.grain = H.hand = null;
}
/** Every frame: `kind` "feed" | "brush" | "eggs" | null in the hand of `who` (foot's Lulu); `left` 0–1 of the handful; `free` = nothing else moves her arm. */
export function hold(dt, kind, who, left = 1, free = true) {
    const palm = kind && who && who.palmNode && who.palmNode(false);
    if (!palm) { if (H.kind) letGo(); return; }
    if (H.kind !== kind || H.who !== who) { letGo(); H.kind = kind; H.who = who; H.obj = make(kind); H.obj.userData.k = 0.01; palm.add(H.obj); }
    const o = H.obj, k = o.userData.k = Math.min(1, o.userData.k + dt * 4), obj = who.obj;
    o.scale.setScalar(k);
    if (H.grain) { const u = Math.max(0.12, left); H.grain.position.y = 0.095 - (1 - u) * 0.13; H.grain.scale.setScalar(0.55 + 0.45 * u); }
    // (held up in front of her, where she and everybody with four legs can see it)
    if (free && kind === "feed" && (who.hand == null || who.hand === H.hand)) {
        const a = H.hand || (H.hand = { x: 0, y: 0, z: 0, w: 0, lean: 0 }), h = obj.rotation.y, s = Math.sin(h), c = Math.cos(h), side = -0.44, fwd = 0.34;
        a.w = Math.min(1, a.w + dt * 4); a.x = obj.position.x + s * fwd + c * side; a.z = obj.position.z + c * fwd - s * side; a.y = obj.position.y + 1.16; who.hand = a;
    } else if (H.hand && who.hand === H.hand) { who.hand = null; H.hand = null; }
    // (upright whatever the arm does)
    palm.getWorldQuaternion(_q).invert(); o.quaternion.copy(_q).multiply(_y.setFromAxisAngle(UP, obj.rotation.y));
    o.position.set(0, kind === "feed" ? 0.05 : kind === "eggs" ? -0.17 : 0.04, 0);
}
export const debug = H;
