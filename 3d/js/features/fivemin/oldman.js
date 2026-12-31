// features/fivemin/oldman.js — THE VERY OLD MAN with the very slow walker (season 2, 4.2). People.js hands him out (ready("oldman")); how he's made: 3d/blender/fivemin/oldman.py.
//   const o = oldman(); .obj on the ground, along +z. o.pose("walk"), then either o.update(dt, { walk: 0.28 }) while the scene moves .obj, or o.goes(0.28) and he moves .obj himself until o.goes(0). 0.15 to 0.35 metres a second.
//   His walker goes with him: he pushes it, it stops, he comes after it, one step, another. On the ground neither it nor his shoes slide. o.frame: the walker (an Object3D); o.pushed: how often it has been pushed · o.onstop = fn: called each time it stands again (for a sound)
//   poses: stand · walk          moods: calm · busy (he has somewhere to be)          wear({ hat })
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { models } from "../../models.js";
import { Folk } from "./acting.js";
const sin = Math.sin, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), both = f => ({ L: f(1), R: f(-1) });
/** the grips: how far out, how high, how far in front of him when he has caught up with it · how far one push goes, and what part of the way it moves in */
const X = 0.235, UP = 0.800, Z = 0.170, PUSH = 0.24, MOVES = 0.36;
const B0 = { spine: [0.24, 0, 0], chest: [0.36, 0, 0], neck: [0.14, 0, 0], head: [-0.44, 0, 0], hips: [0, -0.012, -0.030], fL: [0.082, 0, 0.000, 0.26, 0], fR: [-0.082, 0, -0.030, -0.26, 0], ...both(g => ({ h: [g * X, UP + 0.036, Z - 0.012], e: [g * 0.7, 0.10, -1], f: [-0.10 * g, -0.42, 0.90], p: [0, -0.90, -0.42], g: 0.82, ix: 0.80, th: 0.7 })) };
const OLD = {
    name: "Oldman", still: "stand", seat: "stand", mood: "calm", eager: 0.35, step: { stride: 0.17, lift: 0.014, bob: 0.004, sway: 0.016, roll: 0.022, wide: 0.080, out: 0.24, long: 0 },
    moods: { calm: { heavy: 0.26, smile: 0.32, sad: 0.35, browL: 0.55, browR: 0.60, head: [0, 0, 0] }, busy: { press: 0.35, sad: 0.42, heavy: 0.10, browL: 0.40, browR: 0.55, head: [0.02, 0, 0] } },
    poses: { stand: { ...B0, live(S, t) { S.chest[0] += 0.014 * sin(t * 1.1); S.head[1] += 0.03 * sin(t * 0.5); } }, walk: { ...B0, spine: [0.27, 0, 0] } },
};
let GEO = null, MAT = null;
/** the walker: two bent tubes, two bars across in front, wheels in front, rubber feet behind. Its origin: on the ground, under the middle between the grips */
const walker = () => {
    if (!GEO) {
        const v = (x, y, z) => new THREE.Vector3(x, y, z), parts = [], add = (g, col) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute("uv"); const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); parts.push(g); };
        const rod = (a, b, r, col, n = 7) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), n, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), d.normalize())); const m = a.clone().add(b).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); add(g, col); }, ALU = "#c3cad0", DARK = "#33363b";
        for (const g of [1, -1]) {
            const back = v(g * 0.275, 0.03, -0.075), top = v(g * X, UP, -0.055), front = v(g * X, UP, 0.115), foot = v(g * 0.262, 0.075, 0.330);
            add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([back, back.clone().lerp(top, 0.90), v(g * X, UP - 0.004, -0.020), v(g * X, UP - 0.004, 0.090), front.clone().lerp(foot, 0.12), foot], false, "catmullrom", 0.12), 22, 0.0125, 7), ALU);
            rod(v(g * X, UP, -0.045), v(g * X, UP, 0.080), 0.0185, DARK, 8); rod(back.clone().setY(0), back.clone().setY(0.055), 0.021, DARK, 8); rod(v(g * 0.270, 0.26, -0.070), v(g * 0.252, 0.26, 0.285), 0.0085, ALU, 6);
            const w = new THREE.CylinderGeometry(0.062, 0.062, 0.026, 14); w.rotateZ(Math.PI / 2); w.translate(g * 0.288, 0.062, 0.334); add(w, DARK); const h = new THREE.CylinderGeometry(0.030, 0.030, 0.030, 10); h.rotateZ(Math.PI / 2); h.translate(g * 0.288, 0.062, 0.334); add(h, "#dfe4e8");
        }
        for (const [y, z] of [[0.62, 0.169], [0.40, 0.234]]) rod(v(-0.250, y, z), v(0.250, y, z), 0.0105, ALU);
        GEO = mergeGeometries(parts); GEO.setIndex(Array.from({ length: GEO.attributes.position.count }, (_, i) => i)); GEO.userData.kept = true; MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.25 });
    }
    const m = new THREE.Mesh(GEO, MAT); m.name = "Walker"; m.castShadow = m.receiveShadow = true; return m;
};
class Oldman extends Folk {
    constructor(...a) { super(...a); this.frame = walker(); this.obj.add(this.frame); this.way = 0; this.off = 0; this.pushed = 0; this.v = 0; this.onstop = null; }
    /** off he goes by himself, metres a second; 0: he stands */
    goes(v = 0.28) { this.v = v; this.pose(v ? "walk" : "stand", 0.6); return this; }
    update(dt, o = {}) {
        const v = this.v || o.walk || 0; if (this.v) { const a = this.obj.rotation.y; this.obj.position.x += sin(a) * v * dt; this.obj.position.z += Math.cos(a) * v * dt; }
        if (v > 0 && this.frame) { const was = this.way; this.way += v * dt / PUSH; const u = this.way % 1; if (Math.floor(this.way) > Math.floor(was) || !was) this.pushed++; if ((was % 1) < MOVES && u >= MOVES && this.onstop) this.onstop(this); this.off = PUSH * (ease(u / MOVES) - u); }
        super.update(dt, { ...o, walk: v }); if (this.frame) this.frame.position.set(0, 0, Z + this.off);
    }
    /** his hands go where it goes, and he leans after it */
    bend(S) { const d = this.off || 0; S.L.h[2] += d; S.R.h[2] += d; S.spine[0] += 0.55 * d; S.chest[0] += 0.35 * d; S.head[0] -= 0.60 * d; }
}
export function oldman() { const p = new Oldman(models.fiveOldman, OLD); p.update(0, {}); return p; }
