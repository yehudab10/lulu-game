// 🛣️ SNOW CAPS: while atmos has snow cover, every up-facing surface of the highway's scenery turns white — tree crowns,
// hedges, barn roofs, fence + billboard tops, and the road chunks' own merged trees / houses (merge.js' shared look
// materials: patched once, no new draws). By the normal in the fragment shader; the side + underside keep their colour.
import * as THREE from "three";

/** 0..1 — the snow cover, copied each frame from atmos' weather uniform (index.js). */
export const SNOWU = { value: 0 };
let WEATHER_U = null;
/** ground.js hands us atmos' own snow uniform when it sees it. */
export function setWeatherSnow(u) { WEATHER_U = u || WEATHER_U; }
export function syncSnow() { SNOWU.value = WEATHER_U ? WEATHER_U.value : 0; }

const CAP = `
#include <normal_fragment_begin>
{
  float hwUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
  float hwCap = smoothstep(0.3, 0.72, hwUp) * clamp(uHwSnowCap * 1.25, 0.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.94, 0.99), hwCap * 0.92);
}`;
export function capPatch(m) {
    if (!m || m.userData.hwCap) return m;
    m.userData.hwCap = true;
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        sh.uniforms.uHwSnowCap = SNOWU;
        sh.fragmentShader = "uniform float uHwSnowCap;\n" + sh.fragmentShader.replace("#include <normal_fragment_begin>", CAP);
    };
    m.customProgramCacheKey = function () { return (prevKey ? prevKey.call(this) : "") + "|hwCap"; };
    m.needsUpdate = true;
    return m;
}
/** A chunk's merged scenery (merge.js' look materials): cap them (once each — they're shared). */
export function capChunk(chunk) {
    chunk.group.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && /^Merged(Leaves|Solid)$/.test(o.material.name || "")) capPatch(o.material); });
}
