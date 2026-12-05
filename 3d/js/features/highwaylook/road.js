// 🛣️ The asphalt + the shoulder, in their SHADERS (zero triangles, zero draws):
//   road: sections of older / newer asphalt, darker tyre tracks in each lane, a repaired patch now and then, tar snakes
//         (sealed cracks wandering along a stretch), lane paint worn in long soft stretches — all from the road's own
//         uv (d across, s along), fixed to the road, fading out where smaller than a pixel.
//   shoulder: a lighter paved shoulder with a rumble strip near the white line and a gravel fringe at its outer edge
//         (the chunk's shoulder mesh gets its own material — the shared one stays as it was for everyone else).
import * as THREE from "three";
import { worldMaterials } from "../../world.js";
import { HASH } from "./ground.js";

export const RU = { uHwRoad: { value: 0 }, uHwShBase: { value: 0.43 } };

const ROAD = `
{
  float hwD = (vMapUv.x - 0.5) * 14.0, hwS = vMapUv.y * 24.0;
  float hwPaint = smoothstep(0.28, 0.5, max(diffuseColor.r, diffuseColor.g));
  float hwAs = (1.0 - hwPaint) * uHwRoad;
  // close to the lens the texture's speckle is stretched into blobs: blend toward a blurrier mip, add a fine grain instead
  float hwNear = 1.0 - smoothstep(5.0, 15.0, length(vViewPosition));
  vec3 hwBl = texture2D(map, vMapUv, 2.5).rgb * diffuse;
  diffuseColor.rgb = mix(diffuseColor.rgb, hwBl, hwNear * 0.6 * hwAs);
  vec2 hwGc = vec2(hwD, hwS) * 28.0;
  float hwGaa = 1.0 - smoothstep(0.35, 0.8, max(fwidth(hwGc.x), fwidth(hwGc.y)));
  diffuseColor.rgb *= 1.0 + (hwH(floor(hwGc)) - 0.5) * 0.1 * hwNear * hwGaa * hwAs;
  // older / newer sections (140 m), soft at their joins
  float hwSec = hwS / 140.0, hwSf = fract(hwSec);
  float hwT0 = hwH(vec2(floor(hwSec), 3.7)), hwT1 = hwH(vec2(floor(hwSec) + 1.0, 3.7));
  float hwTone = mix(hwT0, hwT1, smoothstep(0.92, 1.0, hwSf));
  diffuseColor.rgb *= 1.0 + hwAs * (hwTone - 0.5) * 0.16;
  // tyre tracks: two darker bands in each lane
  float hwLp = mod(hwD + 7.0, 3.5) - 1.75;
  float hwTr = exp(-pow((abs(hwLp) - 0.85) / 0.3, 2.0));
  diffuseColor.rgb *= 1.0 - hwTr * 0.11 * hwAs;
  // a repaired patch across one lane now and then
  float hwPc = floor(hwS / 37.0), hwPf = fract(hwS / 37.0);
  float hwLane = floor(hwH(vec2(hwPc, 2.3)) * 4.0) * 3.5 - 7.0;
  float hwIn = step(0.8, hwH(vec2(hwPc, 9.1))) * step(hwLane + 0.35, hwD) * step(hwD, hwLane + 3.15) * step(0.2, hwPf) * step(hwPf, 0.24 + 0.3 * hwH(vec2(hwPc, 5.0)));
  diffuseColor.rgb *= 1.0 - hwIn * 0.15 * hwAs;
  // tar snakes
  float hwTc = floor(hwS / 23.0), hwTf = fract(hwS / 23.0), hwTh = hwH(vec2(hwTc, 1.3));
  float hwY = (hwH(vec2(hwTc, 4.4)) - 0.5) * 12.0 + 0.7 * sin(hwS * 0.45 + hwTh * 20.0) + 0.25 * sin(hwS * 1.7 + hwTh * 7.0);
  float hwFw = fwidth(hwD) + 1e-4;
  float hwLn = (1.0 - smoothstep(0.022, 0.022 + hwFw * 1.5, abs(hwD - hwY))) * step(0.55, hwTh) * smoothstep(0.0, 0.12, hwTf) * smoothstep(1.0, 0.85, hwTf);
  hwLn *= 1.0 - smoothstep(0.04, 0.16, hwFw);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.5, hwLn * hwAs);
  // worn paint: long soft stretches where the lines are tired
  float hwW = smoothstep(0.25, 1.0, sin(hwS * 0.11 + hwD * 0.7) * sin(hwS * 0.037 + 1.3));
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.55, 0.56, 0.6), hwPaint * hwW * 0.45 * uHwRoad);
}`;

const SHOULDER = `
{
  float hwE = vHwUv.x * 1.85, hwSs = vHwUv.y * 10.0;
  vec3 hwBase = diffuseColor.rgb;
  float hwK = dot(hwBase, vec3(0.3333)) / uHwShBase;
  vec3 hwC = mix(vec3(0.165, 0.165, 0.16) * hwK, hwBase, smoothstep(1.35, 1.78, hwE));
  float hwRs = step(0.28, hwE) * step(hwE, 0.72);
  float hwGp = hwSs * 20.944;
  float hwAa = 1.0 - smoothstep(0.4, 1.2, fwidth(hwGp));
  hwC *= 1.0 - hwRs * (0.08 + 0.2 * hwAa * smoothstep(0.1, 0.7, sin(hwGp)));
  hwC *= 1.0 - (1.0 - smoothstep(0.0, 0.07, hwE)) * 0.35;
  hwC *= 1.0 + (hwH(vec2(floor(hwSs / 31.0), 8.0)) - 0.5) * 0.08;
  diffuseColor.rgb = hwC;
}`;

let roadDone = false, SH = null;
/** Patch the shared road material (the asphalt every chunk + ramp uses). */
export function patchRoad() {
    if (roadDone) return;
    roadDone = true;
    const m = worldMaterials().road, prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => {
        if (prev) prev(sh, r);
        Object.assign(sh.uniforms, RU);
        sh.fragmentShader = "uniform float uHwRoad;\n" + HASH + "\n" + sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n#ifdef USE_MAP\n" + ROAD + "\n#endif");
    };
    m.customProgramCacheKey = () => (prevKey ? prevKey.call(m) : "") + "|highwaylook";
    m.needsUpdate = true;
}

/** The highway chunks' own shoulder material (follows the shared one's colour: wet, snow). */
export function shoulderMat() {
    if (SH) return SH;
    const base = worldMaterials().shoulder;
    SH = base.clone();
    SH.name = "hwShoulder";
    RU.uHwShBase.value = (base.color.r + base.color.g + base.color.b) / 3;
    SH.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, RU);
        sh.vertexShader = "attribute vec2 hwUv;\nvarying vec2 vHwUv;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vHwUv = hwUv;");
        sh.fragmentShader = "varying vec2 vHwUv; uniform float uHwShBase;\n" + HASH + "\n" + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n" + SHOULDER);
    };
    SH.customProgramCacheKey = () => "hwShoulder";
    return SH;
}
/** Each frame: the chunks' shoulder follows the shared material's colour (atmos' wet / snow). */
export function syncShoulder() { if (SH) SH.color.copy(worldMaterials().shoulder.color); }

/** Give a chunk's shoulder mesh our material + an `hwUv` (u = 0 at the asphalt's edge on both sides). */
export function dressShoulder(chunk) {
    const base = worldMaterials().shoulder;
    const mesh = chunk.group.children.find(o => o.isMesh && o.material === base);
    if (!mesh || mesh.userData.hw) return false;
    const g = mesh.geometry, uv = g.attributes.uv;
    if (!uv) return false;
    const a = new Float32Array(uv.array), half = uv.count / 2;
    // (world.js merges the right shoulder (u 0 at the asphalt) then the left one (u 1 at the asphalt): flip the left)
    for (let i = half; i < uv.count; i++) a[i * 2] = 1 - a[i * 2];
    g.setAttribute("hwUv", new THREE.BufferAttribute(a, 2));
    mesh.material = shoulderMat();
    mesh.userData.hw = true;
    return true;
}
