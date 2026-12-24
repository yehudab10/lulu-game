// features/dinner/food.js — the food at What There Is, really on the tables: every salad, dinner and plate in the room is TWO draws (one
// instanced plate, one instanced blob of food). A serving = a plate + blobs, piled by a seed; eaten = the blobs go, top first.
//   const F = new Food(rt); F.put("t:eggplant", { x, y, z, r, kind }); F.left("t:eggplant", 0.5); F.take("t:eggplant")
import * as THREE from "three";
import { SALADS } from "./data.js";

const rnd = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const hash = t => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) % 2147483646; return h + 1; };
/** n blobs piled in a circle of r: [color, x, y, z, sx, sy, sz, ry], bottom first. */
function heap(colors, r, n, s, seed, flat = 0.7) {
    const R = rnd(seed), out = [];
    for (let i = 0; i < n; i++) { const u = i / n, a = i * 2.4, q = r * (1 - u) * (0.75 + R() * 0.25); out.push([colors[i % colors.length], Math.cos(a) * q, s * flat * 0.6 + u * s * 1.3, Math.sin(a) * q, s * (0.8 + R() * 0.4), s * flat, s * (0.8 + R() * 0.4), R() * 6]); }
    return out;
}
const RICE = ["#FFF6DF", "#F7E9C2", "#FFFBEF"];
const DISH = {
    peppers: r => [...heap(RICE, r * 0.75, 9, 0.032, 5), ["#D32F2F", -0.055, 0.045, 0.03, 0.05, 0.055, 0.05, 0], ["#F9A825", 0.06, 0.045, 0.035, 0.05, 0.055, 0.05, 0], ["#558B2F", 0.0, 0.045, -0.06, 0.05, 0.055, 0.05, 0],
        ["#8D5A33", -0.055, 0.1, 0.03, 0.034, 0.02, 0.034, 0], ["#8D5A33", 0.06, 0.1, 0.035, 0.034, 0.02, 0.034, 0], ["#8D5A33", 0, 0.1, -0.06, 0.034, 0.02, 0.034, 0]],
    kebab: r => [...heap(RICE, r * 0.8, 12, 0.034, 9), ["#D84315", 0.1, 0.045, -0.05, 0.03, 0.026, 0.03, 0], ["#C62828", 0.105, 0.045, 0.02, 0.03, 0.026, 0.03, 0], ...[-0.05, 0, 0.05].map((z, i) => ["#6B3E26", -0.02, 0.085 - Math.abs(z) * 0.3, z, 0.085, 0.022, 0.022, 0.15 * i])],
    schnitzel: () => [...Array.from({ length: 11 }, (_, i) => ["#F4C04E", 0.05 + (i % 4) * 0.022, 0.03 + (i % 3) * 0.018, -0.1 + i * 0.018, 0.05, 0.009, 0.009, i * 0.7]), ["#7CB342", -0.12, 0.035, 0.09, 0.03, 0.02, 0.03, 0], ["#D9952F", -0.05, 0.045, 0.01, 0.135, 0.018, 0.1, 0.3], ["#E5A63C", -0.09, 0.055, -0.02, 0.07, 0.016, 0.06, 0.9], ["#FFF176", -0.03, 0.075, 0.02, 0.026, 0.014, 0.026, 0]],
    chicken: r => [...heap(RICE, r * 0.7, 9, 0.032, 13), ["#C77A2A", -0.05, 0.075, 0.02, 0.075, 0.042, 0.05, 0.5], ["#B5651D", 0.06, 0.075, -0.02, 0.07, 0.042, 0.05, -0.6], ["#F3E9D2", 0.125, 0.085, -0.075, 0.03, 0.01, 0.01, 0.8],
        ...[0, 1, 2, 3, 4].map(i => [i % 2 ? "#6B7B3A" : "#4B5B32", Math.cos(i * 1.3) * 0.11, 0.05, Math.sin(i * 1.3) * 0.11, 0.018, 0.016, 0.018, 0])],
    fish: () => [["#C23B1E", 0, 0.018, 0, 0.14, 0.012, 0.12, 0], ["#E8D9C3", -0.01, 0.05, 0, 0.12, 0.03, 0.05, 0.2], ["#D95B2B", -0.01, 0.068, 0, 0.1, 0.022, 0.04, 0.2], ["#C9BBA6", 0.125, 0.045, -0.028, 0.035, 0.02, 0.045, 0.2], ["#FDD835", 0.05, 0.05, 0.09, 0.028, 0.014, 0.028, 0], ["#558B2F", -0.09, 0.045, 0.08, 0.03, 0.012, 0.02, 1]],
    kubbeh: () => [["#A3123F", 0, 0.03, 0, 0.142, 0.012, 0.142, 0], ...[0, 1, 2, 3].map(i => ["#C98A4B", Math.cos(i * 1.6) * 0.075, 0.05, Math.sin(i * 1.6) * 0.075, 0.038, 0.034, 0.034, i]), ["#7CB342", 0.0, 0.05, 0.0, 0.022, 0.008, 0.022, 0]],
    bread: () => [0, 1, 2].map(i => ["#DDB173", (i - 1) * 0.045, 0.03 + i * 0.02, (i % 2) * 0.03, 0.085, 0.014, 0.08, i]),
    cookies: () => [0, 1, 2].map(i => ["#C99252", (i - 1) * 0.05, 0.025, (i % 2) * 0.04 - 0.02, 0.028, 0.012, 0.028, i]),
};
for (const s of SALADS) DISH[s.id] = (r, seed) => (s.id === "hummus" ? [["#E3C991", 0, 0.02, 0, r * 0.85, 0.022, r * 0.85, 0], ["#EBD6A5", 0.02, 0.034, 0.01, r * 0.6, 0.016, r * 0.55, 0], ["#C0A02A", 0, 0.045, 0, r * 0.3, 0.01, r * 0.3, 0]] : heap(s.c, r * 0.75, 8, 0.03, seed));

/** Another kitchen's plate (features/km101): its id + colours, piled like a salad. */
export function addDish(id, colors, n = 8) { if (!DISH[id]) DISH[id] = (r, seed) => heap(colors, r * 0.75, n, 0.03, seed); }

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
const PLATES = 70, BLOBS = 560;
export class Food {
    constructor(rt) {
        const pl = rt.own(new THREE.LatheGeometry([[0, 0], [0.7, 0], [0.78, 0.03], [1, 0.12], [0.98, 0.145], [0.76, 0.06], [0, 0.045]].map(([x, y]) => new THREE.Vector2(x, y)), 20));
        this.plates = new THREE.InstancedMesh(pl, rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.35, side: THREE.DoubleSide })), PLATES);
        this.blobs = new THREE.InstancedMesh(rt.own(new THREE.SphereGeometry(1, 9, 6)), rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55 })), BLOBS);
        for (const m of [this.plates, this.blobs]) { m.frustumCulled = false; m.count = 0; m.receiveShadow = true; rt.add(m); }
        this.plates.name = "DinnerPlates"; this.blobs.name = "DinnerFood"; this.S = new Map(); this.dirty = true;
    }
    put(id, { x, y, z, r = 0.1, ry = 0, kind, k = 1, rim = null }) { const had = this.S.get(id); this.S.set(id, { x, y, z, r, ry, kind, k, rim, b: DISH[kind] ? DISH[kind](r, hash(kind)) : [], id }); if (!had || had.kind !== kind) this.dirty = true; this.dirty = true; }
    /** 1 = as it came, 0 = an empty plate. */
    left(id, k) { const s = this.S.get(id); if (s && Math.abs(s.k - k) > 0.001) { s.k = Math.max(0, k); this.dirty = true; } }
    k(id) { const s = this.S.get(id); return s ? s.k : 0; }
    has(id) { return this.S.has(id); }
    take(pre) { for (const id of [...this.S.keys()]) if (id.startsWith(pre)) { this.S.delete(id); this.dirty = true; } }
    /** Every frame; only writes when something on a table changed. */
    draw() {
        if (!this.dirty) return; this.dirty = false;
        let i = 0, j = 0;
        for (const s of this.S.values()) {
            if (i < PLATES) { _q.identity(); this.plates.setMatrixAt(i, _m.compose(_p.set(s.x, s.y, s.z), _q, _s.set(s.r, s.r * 1.1, s.r))); this.plates.setColorAt(i++, _c.set(s.rim || "#ffffff")); }
            const n = Math.ceil(s.b.length * s.k - 1e-6), c = Math.cos(s.ry), n1 = Math.sin(s.ry);
            for (let q = 0; q < n && j < BLOBS; q++) { const b = s.b[q]; this.blobs.setMatrixAt(j, _m.compose(_p.set(s.x + b[1] * c + b[3] * n1, s.y + b[2], s.z - b[1] * n1 + b[3] * c), _q.setFromAxisAngle(UP, b[7] + s.ry), _s.set(b[4], b[5], b[6]))); this.blobs.setColorAt(j++, _c.set(b[0])); }
        }
        this.plates.count = i; this.blobs.count = j;
        for (const m of [this.plates, this.blobs]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    }
}
/** The colour of a serving's top (what's on her fork). */
export const colorOf = kind => { const b = (DISH[kind] || (() => []))(0.1, 3); return b.length ? b[Math.max(0, b.length - 2)][0] : "#ffffff"; };
