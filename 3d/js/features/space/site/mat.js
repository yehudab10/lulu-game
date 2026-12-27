// features/space/site/mat.js: 🖌️ how the place takes the light. One set of numbers for the whole site: how dark it is (lit windows), where the fire is and how bright (it lights every wall, every tree),
// and what the ground is made of. Three looks of one program: things · the ground (painted in order, never fighting itself) · painted boards.
import * as THREE from "three";
import { noise } from "./fx.js";

/** The site's own light: put the fire's place (the site's metres) and its strength in here. */
export const LIGHT = { uNight: { value: 0 }, uFireP: { value: new THREE.Vector3(40, 3, -62) }, uFireK: { value: 0 }, uFireR: { value: 34 }, uFlood: { value: 0 }, uT: { value: 0 }, uNoise: { value: null }, uWind: { value: 1 } };
const VARY = "varying vec2 vFx; varying vec3 vSite; varying vec3 vSn; uniform float uNight, uFireK, uFireR, uFlood, uT; uniform vec3 uFireP; uniform sampler2D uNoise;";
export function siteMat(kind = "thing", o = {}) {
    LIGHT.uNoise.value = noise(); const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: kind !== "sign", roughness: 0.86, metalness: 0, name: "SpaceSite_" + kind }, kind === "ground" ? { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 } : {}, o));
    m.onBeforeCompile = s => {
        Object.assign(s.uniforms, LIGHT); const sign = kind === "sign";
        s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${sign ? "" : "attribute vec2 aFx;"} varying vec2 vFx; varying vec3 vSite; varying vec3 vSn; uniform float uT, uWind;`)
            .replace("#include <begin_vertex>", `#include <begin_vertex>\nvFx = ${sign ? "vec2(1.0, 0.3)" : "aFx"}; ${kind === "flag" ? "{ float w = aFx.x, q = position.y * 1.7 + position.z * 0.7 + position.x * 0.9; transformed += vec3(0.0, -0.22 * w * (0.6 + 0.4 * sin(uT * 1.3 + q)), 0.42 * w * sin(uT * 5.2 - w * 4.4 + q) * uWind); vFx.x = 0.0; }" : ""} vSite = transformed; vSn = objectNormal;`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + VARY)
            .replace("#include <color_fragment>", `#include <color_fragment>
                { float n0 = texture2D(uNoise, vSite.xz * 0.021 + vSite.y * 0.03).r, n1 = texture2D(uNoise, vSite.xz * 0.13 + vSite.y * 0.09).g;
                ${kind === "ground" ? `diffuseColor.rgb *= 0.82 + 0.2 * n0 + 0.16 * n1; if (vFx.y > 0.5) { vec2 j = abs(fract(vSite.xz / 5.0 + 0.5) - 0.5) * 5.0; float w = max(fwidth(vSite.x), fwidth(vSite.z)); float ln = 1.0 - smoothstep(0.03, 0.05 + w * 1.5, min(j.x, j.y)); diffuseColor.rgb *= 1.0 - 0.2 * ln * clamp(0.14 / (w + 0.02), 0.0, 1.0); }
                    float sc = length(vSite.xz - vec2(40.0, -62.0)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.37, 0.34), smoothstep(26.0, 6.0, sc + n0 * 16.0 - 6.0) * 0.8); float s2 = length(vSite.xz - vec2(-48.0, -104.0)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.5, 0.45, 0.42), smoothstep(8.0, 1.0, s2 + n1 * 7.0 - 2.0) * 0.6);`
                : sign ? "" : "diffuseColor.rgb *= 0.95 + 0.09 * n1; diffuseColor.rgb *= mix(0.8, 1.0, smoothstep(-0.2, 2.2, vSite.y));"} }`)
            .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = " + (kind === "ground" ? "0.95;" : "mix(0.92, 0.3, vFx.y);"))
            .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
                ${kind === "lit" ? "totalEmissiveRadiance += diffuseColor.rgb * (vec3(0.1) + vec3(0.86, 0.66, 0.4) * uNight * smoothstep(-2.0, 11.0, vSite.y) + vec3(0.2, 0.15, 0.09) * uNight);" : ""} ${sign ? "totalEmissiveRadiance += diffuseColor.rgb * (0.1 + 0.75 * uNight);" : "totalEmissiveRadiance += max(vFx.x, 0.0) * mix(diffuseColor.rgb * 0.25, vec3(1.5, 0.98, 0.46), uNight);"}
                { vec3 L = uFireP - vSite; float d = length(L); L /= max(d, 0.01); float at = 1.0 / (1.0 + d * d / (uFireR * uFireR)); at *= at; float nl = ${kind === "ground" ? "clamp(L.y * 0.9 + 0.12, 0.0, 1.0)" : "clamp(dot(normalize(vSn), L) * 0.85 + 0.15, 0.0, 1.0)"}; totalEmissiveRadiance += diffuseColor.rgb * vec3(2.6, 1.15, 0.38) * uFireK * at * nl;
                  float fl = uFlood * smoothstep(44.0, 8.0, length(vSite.xz - vec2(42.0, -62.0))); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.93, 0.78) * fl * 0.62; }`);
    };
    m.customProgramCacheKey = () => "spacesite" + kind; return m;
}
