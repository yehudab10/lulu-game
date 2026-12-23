// features/gala/ice.js — 🧊 LULU, IN ICE, and who she turns into. Two figures stand in one another: hers and somebody else's. A line goes
// slowly down them with the evening: above it is already the other one. Drops, a puddle, and people who congratulate the wrong person.
import * as THREE from "three";
import { models, cloneWithColors } from "../../models.js";
import { wear } from "../broadway/onstage.js";
import { CAST } from "./data.js";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
/** Every mesh of a posed figure as one plain geometry (its own frame, metres). */
function frozen(obj) {
    obj.updateMatrixWorld(true); const pos = [], nor = [], inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), M = new THREE.Matrix4(), N = new THREE.Matrix3();
    obj.traverse(o => {
        if (!o.isMesh || o.isSkinnedMesh || !o.geometry.attributes.position) return; for (let p = o; p && p !== obj; p = p.parent) if (!p.visible) return;
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, P = g.attributes.position, Q = g.attributes.normal; M.multiplyMatrices(inv, o.matrixWorld); N.getNormalMatrix(M);
        for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(M); pos.push(_v.x, _v.y, _v.z); if (Q) { _v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); nor.push(_v.x, _v.y, _v.z); } else nor.push(0, 1, 0); }
        if (g !== o.geometry) g.dispose();
    });
    const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); G.computeBoundingBox(); return G;
}
/** One arm up with something in it: she holds a drumstick like a torch, the other one is stuck in the same pose. */
function figure(key, colors, list) {
    const t = cloneWithColors(models[key], colors || {}), q = { limbs: {} };
    for (const n of ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"]) { let hit = null; t.traverse(o => { if (!hit && new RegExp("(^|_)" + n + "$").test(o.name)) hit = o; }); if (hit) q.limbs[n] = hit; }
    let off = null; if (list && list.length && q.limbs.Body) off = wear(q, list);
    if (q.limbs.Arm_R) q.limbs.Arm_R.rotation.set(-2.85, 0, -0.18); if (q.limbs.Arm_L) q.limbs.Arm_L.rotation.set(-0.75, 0, 0.25);
    const g = frozen(t); if (off) off(); return g;
}
const mat = (U, above) => {
    const m = new THREE.MeshStandardMaterial({ color: "#BFE6FA", roughness: 0.16, metalness: 0.05, emissive: "#4FA9D8", emissiveIntensity: 0.22, transparent: true, opacity: 0.93, side: THREE.DoubleSide });
    m.onBeforeCompile = s => {
        s.uniforms.uL = U.L; s.uniforms.uT = U.T;
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vIce; uniform float uL; uniform float uT;").replace("#include <begin_vertex>", `#include <begin_vertex>
            vIce = position; ${above ? "" : "{ float k = smoothstep(uL - 0.22, uL + 0.02, position.y); transformed.xz *= 1.0 + 0.05 * k; transformed.y -= 0.03 * k * (1.0 + sin(position.x * 40.0 + position.z * 31.0)); }"}`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vIce; uniform float uL; uniform float uT;").replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
            { float w = uL + 0.035 * sin(vIce.x * 23.0 + vIce.z * 9.0) + 0.02 * sin(vIce.z * 41.0 + 1.7); if (vIce.y ${above ? "< w - 0.01" : "> w"}) discard; }`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
            { float f = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2); totalEmissiveRadiance += vec3(0.55, 0.85, 1.0) * f * 0.75; float e = 1.0 - smoothstep(0.0, 0.05, abs(vIce.y - uL)); totalEmissiveRadiance += vec3(0.35, 0.5, 0.6) * e; }`);
    };
    m.customProgramCacheKey = () => "galaIce" + (above ? 1 : 0); return m;
};
/** → { g, set(k 0…1), k, tick(dt), dispose } · who: a CAST id · size: ICES.k */
export function makeIce(who, size = 1) {
    const g = new THREE.Group(); g.name = "GalaIce"; const U = { L: { value: 9 }, T: { value: 0 } }, C = CAST[who] || CAST.ostrow;
    const A = figure("luluPerson", null, null), B = figure(C.key, C.colors, C.wear), ma = mat(U, false), mb = mat(U, true), a = new THREE.Mesh(A, ma), b = new THREE.Mesh(B, mb); a.name = "GalaIce_her"; b.name = "GalaIce_other"; g.add(a, b);
    const ha = A.boundingBox.max.y, hb = B.boundingBox.max.y, top = Math.max(ha, hb); a.scale.setScalar(size); b.scale.setScalar(size);
    // what she holds up: a drumstick, the honest torch
    const N = 10, dg = new THREE.SphereGeometry(0.022, 6, 5), dm = new THREE.MeshBasicMaterial({ color: "#DDF5FF" }), drops = new THREE.InstancedMesh(dg, dm, N); drops.frustumCulled = false; g.add(drops);
    const pg = new THREE.CircleGeometry(1, 24), pm = new THREE.MeshStandardMaterial({ color: "#A9DDF4", roughness: 0.08, transparent: true, opacity: 0.55, depthWrite: false }), pud = new THREE.Mesh(pg, pm); pud.rotation.x = -Math.PI / 2; pud.position.y = 0.012; g.add(pud);
    const D = Array.from({ length: N }, (_, i) => ({ t: i / N, a: i * 2.4 })); let k = 0;
    const I = { g, who, get k() { return k; }, set(v) { k = Math.max(0, Math.min(1, v)); U.L.value = top * (1.02 - k * 1.06); pud.scale.setScalar((0.25 + 0.5 * k) * size); b.visible = k > 0.01; a.visible = k < 0.99; },
        tick(dt) {
            U.T.value += dt; const y0 = Math.max(0.1, Math.min(top, U.L.value)) * size; for (let i = 0; i < N; i++) { const d = D[i]; d.t += dt * (0.55 + 0.05 * i); if (d.t > 1) { d.t -= 1; d.a += 2.1; } const r = 0.17 * size; drops.setMatrixAt(i, _m.compose(_v.set(Math.cos(d.a) * r, y0 * (1 - d.t * d.t), Math.sin(d.a) * r), _q.identity(), _s.set(1, 1.5, 1).multiplyScalar(k > 0.01 && k < 1 ? 1 : 0.001))); } drops.instanceMatrix.needsUpdate = true;
        },
        dispose() { for (const o of [A, B, ma, mb, dg, dm, pg, pm]) o.dispose(); drops.dispose(); g.removeFromParent(); } };
    I.set(0); return I;
}
