// features/space/orbit/suit.js: 👩‍🚀 the flight suit. One soft sealed body from the collar to the boots (trousers, sleeves, gloves), sewn onto HER bones: her own head, face and hair, whatever version of her this device draws.
// Whatever she had on is not drawn under it. For outside: a bubble over her head and a box on her back. Built in code, no file.
import * as THREE from "three";
import { PAINT } from "../data.js";
import { roomMat } from "./room.js";

const HIPS = 0, SPINE = 1, CHEST = 2, NECK = 3, HEAD = 4, S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, _c = new THREE.Color();
const LIMB = ["Body", "Body", "Body", "Body", "Body", "Arm_L", "Arm_L", "Arm_R", "Arm_R", "Leg_L", "Leg_L", "Leg_L", "Leg_R", "Leg_R", "Leg_R"], AT = { Body: [0, 0, 0], Arm_L: [0.22, 1.3, 0], Arm_R: [-0.22, 1.3, 0], Leg_L: [0.095, 0.8, 0], Leg_R: [-0.095, 0.8, 0] };
class Cloth {
    constructor() { this.p = []; this.c = []; this.j = []; this.w = []; this.i = []; }
    v(x, y, z, col, w) { const n = this.p.length / 3; this.p.push(x, y, z); _c.set(col); this.c.push(_c.r, _c.g, _c.b); w = w.filter(q => q[1] > 0.001).slice(0, 4); const t = w.reduce((a, q) => a + q[1], 0); for (let k = 0; k < 4; k++) { this.j.push(w[k] ? w[k][0] : 0); this.w.push(w[k] ? w[k][1] / t : 0); } return n; }
    /** Rings from the top down: [y, rx, rz, color, x, z] ; bone(y) → weights; both ends shut. */
    tube(R, seg, bone, col) {
        const at = R.map(([y, rx, rz, c, x = 0, z = 0]) => { const b = this.p.length / 3; for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2; this.v(x + Math.sin(a) * rx, y, z + Math.cos(a) * rz, col ? col(c, k, y) : c, bone(y, Math.sin(a))); } return b; });
        for (let r = 0; r < R.length - 1; r++) for (let k = 0; k < seg; k++) { const a = at[r] + k, b = at[r] + (k + 1) % seg, d = at[r + 1] + k, e = at[r + 1] + (k + 1) % seg; this.i.push(a, d, b, b, d, e); }
        for (const [r, up] of [[0, 1], [R.length - 1, 0]]) { const q = R[r], m = this.v(q[4] || 0, q[0], q[5] || 0, q[3], bone(q[0], 0)); for (let k = 0; k < seg; k++) { const a = at[r] + k, b = at[r] + (k + 1) % seg; up ? this.i.push(m, a, b) : this.i.push(m, b, a); } }
    }
    geo(g, col, bone, m) { if (m) g.applyMatrix4(m); const P = g.attributes.position, b = this.p.length / 3; for (let i = 0; i < P.count; i++) this.v(P.getX(i), P.getY(i), P.getZ(i), typeof col === "function" ? col(i) : col, [[bone, 1]]); if (g.index) for (const i of g.index.array) this.i.push(b + i); else for (let i = 0; i < P.count; i++) this.i.push(b + i); g.dispose(); }
    build(keep = null) {
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(this.j, 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(this.w, 4)); g.setIndex(keep ? this.i.filter((_, k) => keep(this.j[this.i[k - k % 3] * 4])) : this.i); g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.4); return g;
    }
}
const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
function sew(tier) {
    const B = new Cloth(), n = tier === "low" ? 12 : 20, m = tier === "low" ? 9 : 14, { cream, tomato, teal, mustard, steel, ink } = PAINT, soft = "#EADFC8";
    // the body, with a checkered belt
    const body = y => (y > 1.335 ? [[NECK, S(1.33, 1.39, y) * 0.5], [CHEST, 1 - S(1.33, 1.39, y) * 0.5]] : y > 1.0 ? [[CHEST, S(1.0, 1.16, y)], [SPINE, 1 - S(1.0, 1.16, y)]] : [[SPINE, S(0.84, 0.98, y)], [HIPS, 1 - S(0.84, 0.98, y)]]);
    B.tube([[1.385, 0.112, 0.106, steel], [1.383, 0.132, 0.124, steel], [1.352, 0.138, 0.13, steel], [1.35, 0.142, 0.124, tomato], [1.325, 0.166, 0.13, tomato], [1.324, 0.168, 0.132, cream], [1.285, 0.206, 0.148, cream], [1.22, 0.222, 0.166, cream], [1.14, 0.219, 0.176, cream], [1.09, 0.212, 0.180, soft], [1.055, 0.208, 0.182, cream], [1.02, 0.206, 0.184, cream], [1.018, 0.217, 0.194, mustard], [0.99, 0.221, 0.198, mustard], [0.988, 0.221, 0.198, ink], [0.958, 0.219, 0.197, ink], [0.956, 0.209, 0.187, cream], [0.90, 0.216, 0.193, cream], [0.84, 0.216, 0.193, cream], [0.785, 0.20, 0.176, cream], [0.735, 0.168, 0.142, cream], [0.70, 0.11, 0.10, cream]], n, body, (c, k, y) => (y > 0.957 && y < 1.019 ? ((k + (y > 0.985 ? 0 : 1)) % 2 ? cream : tomato) : c));
    for (const s of [1, -1]) {
        const L = s > 0 ? 0 : 1, th = 9 + L * 3, sh = th + 1, ft = th + 2, ua = 5 + L * 2, fa = ua + 1, x = s * 0.103, leg = y => (y > 0.70 ? [[HIPS, S(0.70, 0.84, y) * 0.65], [th, 1 - S(0.70, 0.84, y) * 0.65]] : y > 0.36 ? [[th, S(0.37, 0.51, y)], [sh, 1 - S(0.37, 0.51, y)]] : [[sh, 1]]);
        // a leg: folds at the knee, a stripe down its side, a teal band
        B.tube([[0.80, 0.098, 0.115, cream], [0.74, 0.112, 0.124, cream], [0.66, 0.110, 0.118, cream], [0.58, 0.104, 0.111, cream], [0.53, 0.102, 0.108, soft], [0.505, 0.092, 0.099, teal], [0.482, 0.102, 0.109, teal], [0.458, 0.090, 0.098, teal], [0.435, 0.101, 0.109, teal], [0.412, 0.089, 0.097, teal], [0.39, 0.099, 0.105, soft], [0.32, 0.097, 0.102, cream], [0.24, 0.092, 0.097, cream], [0.205, 0.090, 0.094, soft]].map(q => [q[0], q[1], q[2], q[3], x, 0]), m, leg, (c, k) => (c === cream && k === (s > 0 ? Math.round(m / 4) : Math.round(m * 0.75)) ? tomato : c));
        B.tube([[0.225, 0.099, 0.103, tomato], [0.19, 0.101, 0.106, tomato], [0.188, 0.092, 0.098, ink], [0.10, 0.082, 0.096, ink]].map(q => [q[0], q[1], q[2], q[3], x, 0]), m, () => [[sh, 0.4], [ft, 0.6]]);
        B.geo(new THREE.SphereGeometry(1, m, 8), i => ink, ft, M(x, 0.062, 0.052, 0, 0, 0, 0.082, 0.062, 0.148)); B.geo(new THREE.CylinderGeometry(1, 1, 0.026, m), "#D9C9A6", ft, M(x, 0.013, 0.05, 0, 0, 0, 0.083, 1, 0.150));
        // a sleeve and a mitten
        const ax = s * 0.243, arm = y => (y > 1.24 ? [[CHEST, S(1.22, 1.38, y) * 0.5], [ua, 1 - S(1.22, 1.38, y) * 0.5]] : [[ua, S(1.02, 1.16, y)], [fa, 1 - S(1.02, 1.16, y)]]);
        B.tube([[1.375, 0.045, 0.05, cream, s * 0.182], [1.352, 0.080, 0.086, cream, s * 0.200], [1.31, 0.093, 0.102, cream, s * 0.222], [1.265, 0.091, 0.099, tomato, s * 0.234], [1.235, 0.089, 0.096, tomato, s * 0.240], [1.234, 0.088, 0.095, cream, s * 0.240], [1.17, 0.081, 0.086, cream], [1.135, 0.080, 0.085, soft], [1.118, 0.070, 0.076, teal], [1.10, 0.079, 0.085, teal], [1.08, 0.069, 0.075, teal], [1.06, 0.078, 0.084, teal], [1.04, 0.068, 0.074, soft], [0.99, 0.074, 0.078, cream], [0.92, 0.068, 0.071, cream], [0.898, 0.066, 0.069, cream], [0.896, 0.073, 0.076, steel], [0.868, 0.073, 0.076, steel], [0.866, 0.052, 0.058, teal], [0.84, 0.047, 0.056, teal], [0.80, 0.043, 0.058, teal], [0.765, 0.036, 0.052, teal], [0.742, 0.022, 0.034, teal]].map(q => [q[0], q[1], q[2], q[3], q[4] ?? ax, 0]), m, arm);
        B.geo(new THREE.SphereGeometry(1, 8, 6), teal, fa, M(ax - s * 0.012, 0.822, 0.055, 0.5, 0, 0, 0.019, 0.042, 0.022));
    }
    // the box on her chest: three buttons nobody told her about, a hose, the company's badge
    B.geo(new THREE.BoxGeometry(0.19, 0.115, 0.05, 1, 1, 1), steel, CHEST, M(0.012, 1.135, 0.192, -0.05)); [tomato, mustard, teal].forEach((c, i) => B.geo(new THREE.CylinderGeometry(0.017, 0.017, 0.02, 10), c, CHEST, M(-0.045 + i * 0.05, 1.15, 0.220, Math.PI / 2 - 0.05))); B.geo(new THREE.BoxGeometry(0.13, 0.024, 0.008), ink, CHEST, M(0.012, 1.105, 0.219, -0.05));
    for (const s of [1, -1]) B.geo(new THREE.TorusGeometry(0.075, 0.0135, 7, 14, Math.PI), s > 0 ? tomato : teal, CHEST, M(s * 0.108, 1.20, 0.168, -0.1, s * 0.45, s * 0.3));
    B.geo(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 16), tomato, CHEST, M(0.105, 1.272, 0.142, Math.PI / 2 - 0.55, 0, -0.25)); B.geo(new THREE.CylinderGeometry(0.021, 0.021, 0.018, 12), mustard, CHEST, M(0.105, 1.273, 0.143, Math.PI / 2 - 0.55, 0, -0.25)); return B;
}
function pack(tier) {
    const B = new Cloth(), n = tier === "low" ? 10 : 18, { cream, tomato, teal, steel, mustard } = PAINT, g = (a, b, c, col, m) => B.geo(new THREE.BoxGeometry(a, b, c), col, 0, m);
    g(0.36, 0.46, 0.15, cream, M(0, 1.14, -0.265)); g(0.30, 0.10, 0.16, tomato, M(0, 1.36, -0.262)); g(0.37, 0.05, 0.16, teal, M(0, 0.99, -0.265)); for (const s of [1, -1]) { B.geo(new THREE.CylinderGeometry(0.058, 0.058, 0.40, 12), s > 0 ? mustard : steel, 0, M(s * 0.10, 1.13, -0.352)); B.geo(new THREE.SphereGeometry(0.058, 12, 6), s > 0 ? mustard : steel, 0, M(s * 0.10, 1.33, -0.352)); B.geo(new THREE.TorusGeometry(0.19, 0.018, 6, 12, Math.PI * 0.9), steel, 0, M(s * 0.155, 1.23, -0.10, 0, Math.PI / 2, 0, 0.62, 1, 1)); }
    B.geo(new THREE.TorusGeometry(0.205, 0.028, 8, n * 2), steel, 0, M(0, 1.395, 0.006, Math.PI / 2)); return B;
}
/** person: core/people.js' (any Lulu). U = room.js' light for her. → { mesh, out(on) bubble and box, dispose() } */
export function suitUp(person, U, tier = "medium") {
    const obj = person.obj, own = [], mat = roomMat(new THREE.MeshLambertMaterial({ vertexColors: true }), U, { id: "suit" }); own.push(mat); let mesh = null; const C = sew(tier), hidden = [];
    const sk = []; obj.traverse(o => { if (o.isSkinnedMesh) sk.push(o); }); const her = sk[0], add = o => { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; return o; };
    const worn = m => /^(Top|Bottom|Tights|Shoes)/.test(m && m.name || "");
    if (her && her.skeleton.bones.length >= 15) {
        const g = C.build(); own.push(g); mesh = add(new THREE.SkinnedMesh(g, mat)); mesh.name = "FlightSuit"; her.parent.add(mesh); mesh.bind(her.skeleton, her.bindMatrix);
        if (person.doll) { const d = person.doll, L = d.look, hair = L.parts.find(p => p[0] === (L.hair === "bouncy" ? "bouncy" : L.hair === "avigail" ? "avigail" : "sheitel")); d.wear(Object.assign({}, L, { parts: [["head", []], [hair ? hair[0] : "sheitel", []]] })); }
        else for (const s of sk) if (worn(s.material)) { hidden.push(s); s.visible = false; }
    } else {          // (the plain one: five stiff pieces hang on her five limbs)
        for (const k in AT) { const l = person.limbs[k]; if (!l) continue; l.traverse(o => { if (o.isMesh && (Array.isArray(o.material) ? o.material.every(worn) : worn(o.material))) { hidden.push(o); o.visible = false; } }); const g = C.build(b => LIMB[b] === k); g.translate(-AT[k][0], -AT[k][1], -AT[k][2]); own.push(g); const q = add(new THREE.Mesh(g, mat)); l.add(q); mesh = mesh || q; }
    }
    // everything of hers in the same light, in a material of her own
    obj.traverse(o => { if (!o.isMesh || o === mesh || o.material === mat) return; const A = Array.isArray(o.material), f = m => { const q = person.doll && o === person.doll.mesh ? m : m.clone(); if (q !== m) { if (m.onBeforeCompile) q.onBeforeCompile = m.onBeforeCompile; own.push(q); } return roomMat(q, U, { id: "her" }); }; o.material = A ? o.material.map(f) : f(o.material); o.castShadow = o.receiveShadow = false; });
    let kit = null; const out = on => {
        if (on && !kit) {
            const g = pack(tier).build(); own.push(g); kit = new THREE.Group(); kit.add(add(new THREE.Mesh(g, mat))); const b = new THREE.SphereGeometry(0.265, tier === "low" ? 16 : 28, tier === "low" ? 12 : 20), gm = new THREE.ShaderMaterial({ name: "bubble", uniforms: U, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: "varying vec3 vN, vP; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vP = p.xyz; gl_Position = projectionMatrix * p; }",
                fragmentShader: `varying vec3 vN, vP; ${GLSL_LIGHT} void main() { vec3 n = normalize(mat3(uVR) * vN), v = normalize(mat3(uVR) * -vP), r = reflect(-v, n); float fr = pow(1.0 - max(0.0, dot(n, v)), 3.0); vec3 c = uREarth * (0.10 + 0.9 * fr) * smoothstep(0.15, -0.7, r.y) * 0.55 + uRSunC * (pow(max(0.0, dot(r, uRSun)), 260.0) * 2.4 + pow(max(0.0, dot(r, uRSun)), 14.0) * 0.045) + vec3(0.02, 0.03, 0.05) * fr; gl_FragColor = vec4(c, fr * 0.22 + 0.02);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }); own.push(b, gm); b.translate(0, 1.585, 0.012); const q = add(new THREE.Mesh(b, gm)); q.renderOrder = 6; kit.add(q);
            const bone = person.bones && person.bones.Chest, i = bone ? her.skeleton.bones.indexOf(bone) : -1; if (i >= 0) { kit.matrixAutoUpdate = false; kit.matrix.copy(her.skeleton.boneInverses[i]).multiply(her.bindMatrix); bone.add(kit); } else (person.limbs.Body || obj).add(kit);
        } if (kit) kit.visible = !!on;
    };
    return { mesh, out, get kit() { return kit; }, dispose() { if (mesh) mesh.removeFromParent(); if (kit) kit.removeFromParent(); for (const o of hidden) o.visible = true; own.forEach(x => x.dispose()); } };
}
const GLSL_LIGHT = "uniform mat4 uVR; uniform vec3 uREarth, uRSun, uRSunC;";
