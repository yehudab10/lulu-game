// features/interiors/onegone.js — OF A THING DRAWN MANY TIMES, ONLY THE ONE IN THE WAY FADES.
// The room camera takes away what stands between the lens and her (engine.js › fadeOccluders) by fading that mesh's material. A hall's
// chairs, a trading floor's crowd are ONE mesh: one chair on the line, and all 180 were gone, the audience sitting in the air.
//   goneClone(m)              m's see-through stand-in for an InstancedMesh: solid, but the copies named by goneSet are dotted away
//   goneSet(mats, im, Map)    which ones: copy → how much is left of it (1 … 0). By their PLACE, not their number: core/instcull.js
//                             hands the card only the copies in view, so the numbers in the shader aren't these
import * as THREE from "three";
import { groundClone } from "./ground.js";

export const GONE_MAX = 8;
export function goneClone(m) {
    const c = groundClone(m), prev = Object.prototype.hasOwnProperty.call(m, "onBeforeCompile") ? m.onBeforeCompile : null, key = Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey") ? m.customProgramCacheKey : null;
    const U = { value: Array.from({ length: GONE_MAX }, () => new THREE.Vector4(0, 0, 0, 0)) };
    Object.defineProperty(c, "goneU", { value: U });
    c.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        sh.uniforms.uGone = U;
        sh.vertexShader = `uniform vec4 uGone[${GONE_MAX}];\nvarying float vGone;\n` + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
    vGone = 0.0;
    #ifdef USE_INSTANCING
    for (int gi = 0; gi < ${GONE_MAX}; gi++) if (uGone[gi].w > vGone && distance(uGone[gi].xyz, instanceMatrix[3].xyz) < 0.12) vGone = uGone[gi].w;
    #endif`);
        sh.fragmentShader = "varying float vGone;\n" + sh.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
    if (vGone > 0.0) { ivec2 gp = ivec2(gl_FragCoord.xy) & 3; int gb = (((gp.x ^ gp.y) & 1) << 3) | ((gp.x & 1) << 2) | ((((gp.x ^ gp.y) >> 1) & 1) << 1) | ((gp.x >> 1) & 1); if (vGone > (float(gb) + 0.5) / 16.0) discard; }`);
    };
    c.customProgramCacheKey = function () { return (key ? key.call(this) : "") + "|gone1"; };
    return c;
}
export function goneSet(mats, im, left) {
    const A = im.instanceMatrix.array;
    for (const m of mats) {
        const V = m.goneU.value; let k = 0;
        for (const [i, a] of left) { if (k >= GONE_MAX) break; if (i < im.count) V[k++].set(A[i * 16 + 12], A[i * 16 + 13], A[i * 16 + 14], 1 - a); }
        for (; k < GONE_MAX; k++) V[k].w = 0;
    }
}
