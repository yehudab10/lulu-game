// features/artblock — ONE material for everything that stands on the block: the painted atlas × the piece's own colour × the
// baked occlusion, lit by the live sun (plain Lambert: cheaper than the town's Standard + facade shaders). Extra attributes:
//   acol = tint rgb + OCCLUSION (display space) · aks = kind, slot, how much of the shops' light falls here after dark, spare
// Kinds: artblock/kit.py. A shop window (kind 2) is a flat quad whose ROOM is worked out per pixel: where the eye's ray leaves
// a 6 × 2.4 × 3.4 m box, looked up in one picture of that room, with a row of goods floating just behind the glass.
import * as THREE from "three";

export const U = { night: { value: 0 }, sky: { value: new THREE.Color("#9fd4fa") }, street: { value: new THREE.Color("#8d6f5e") }, signs: { value: null }, time: { value: 0 }, wet: { value: 0 }, snow: { value: 0 }, her: { value: new THREE.Vector3(0, -99, 0) } };
const ATLAS = 2048;

export function blockMaterial(map, leaf = false) {
    const m = new THREE.MeshLambertMaterial({ map }), mask = map && map.userData.mask;          // (where the tint goes: a picture of its own when the sheet is packed, else the sheet's alpha)
    if (mask) m.defines = { AB_MASK: 1 };
    m.name = leaf ? "ArtblockLeaf" : "Artblock";
    m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, { abNight: U.night, abSky: U.sky, abStreet: U.street, abSigns: U.signs, abTime: U.time, abWet: U.wet, abSnow: U.snow, abHer: U.her }); if (mask) sh.uniforms.abMask = { value: mask };
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", `#include <common>
attribute vec4 acol; attribute vec4 aks; uniform float abTime;
varying vec4 vAc; varying vec4 vAk; varying vec3 vAw; varying vec3 vAn;`)
            .replace("#include <uv_vertex>", `#include <uv_vertex>
vAc = vec4(aks.x > 1.5 && aks.x < 2.5 ? acol.rgb : pow(acol.rgb, vec3(2.2)), acol.a); vAk = aks;`)
            .replace("#include <begin_vertex>", `vec3 transformed = position;
if (aks.x > 5.5 && aks.x < 6.5) { float s = length(modelMatrix[0].xyz), w = sin(abTime * 1.3 + (position.x * 0.8 + position.z * 0.6) * s) * aks.w / 255.0 / s; transformed.x += w * 0.035; transformed.z += w * 0.02; }`)
            .replace("#include <project_vertex>", `#include <project_vertex>
vAw = (modelMatrix * vec4(transformed, 1.0)).xyz; vAn = normalize(mat3(modelMatrix) * objectNormal);
if (aks.x > 6.5) gl_Position.z -= 0.00035 * gl_Position.w;`);
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", `#include <common>
uniform float abNight; uniform vec3 abSky; uniform vec3 abStreet; uniform sampler2D abSigns;
#ifdef AB_MASK
uniform sampler2D abMask;
#endif
 uniform float abWet; uniform float abSnow; uniform vec3 abHer;
varying vec4 vAc; varying vec4 vAk; varying vec3 vAw; varying vec3 vAn;
vec3 abGlow;`)
            .replace("#include <map_pars_fragment>", `#include <map_pars_fragment>
float abHash(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
/* what the street throws back into glass: the sky, a soft line of roofs, the far side's warm walls */
vec3 abMirror(vec3 V, vec3 N) {
    vec3 r = reflect(V, N); float up = smoothstep(0.10, 0.26, r.y + 0.03 * sin(r.x * 9.0));
    return mix(abStreet * (0.35 + 0.65 * (1.0 - abNight)), abSky * (0.75 + 0.5 * r.y), up);
}
vec3 abRoom(vec2 uvm, vec3 V, vec3 N, float room, float goods, out float inside) {
    vec3 R = normalize(cross(vec3(0.0, 1.0, 0.0), N)); vec3 v = vec3(dot(V, R), V.y, max(1e-3, -dot(V, N)));
    vec3 p = vec3((uvm.x - 0.5) * 8.0 * 0.985, uvm.y * 8.0 - 0.12, 0.0);
    vec3 far = vec3(v.x > 0.0 ? 3.0 : -3.0, v.y > 0.0 ? 2.4 : 0.0, 3.4), t3 = (far - p) / (sign(v) * max(abs(v), vec3(1e-4)) + vec3(1e-6));
    vec3 h = p + v * min(t3.x, min(t3.y, t3.z)); float s = 3.4 / (3.4 + h.z);
    vec2 q = vec2(clamp(h.x * s / 6.0 + 0.5, 0.006, 0.994), clamp((h.y - 1.2) * s / 2.4 + 0.5, 0.008, 0.992));
    float i = floor(room * 16.0 + 0.5); vec2 o = vec2(0.5 + mod(i, 2.0) * 0.25, 0.5 + floor(i / 2.0) * 0.125);
    vec3 c = texture2D(map, o + vec2(q.x, 1.0 - q.y) * vec2(0.25, 0.125)).rgb;
    c *= (0.55 + 0.45 * smoothstep(0.0, 1.6, h.z));          /* the first metre behind the glass is the dark side */
    float g = floor(goods * 16.0 + 0.5);
    if (g < 4.0) {
        vec3 k = p + v * (0.34 / v.z); vec2 gq = vec2((k.x + 3.0) / 1.5, (k.y - 0.34) / 0.75);
        if (gq.y > 0.02 && gq.y < 0.98 && abs(k.x) < 3.0) {
            vec2 a = vec2(1024.0 + g * 256.0 + 3.0, 704.0 + 2.0) / ${ATLAS}.0, z = vec2(250.0, 124.0) / ${ATLAS}.0;
            vec4 t = textureGrad(map, a + vec2(fract(gq.x), 1.0 - gq.y) * z, dFdx(gq) * vec2(1.0, -1.0) * z, dFdy(gq) * vec2(1.0, -1.0) * z);
            #ifdef AB_MASK
            t.a = 0.5 + 0.5 * textureGrad(abMask, a + vec2(fract(gq.x), 1.0 - gq.y) * z, dFdx(gq) * vec2(1.0, -1.0) * z, dFdy(gq) * vec2(1.0, -1.0) * z).r;
#endif
            c = mix(c, t.rgb * 1.02, smoothstep(0.7, 0.88, t.a));
        } else if (k.y < 0.36) c = mix(vec3(0.42, 0.30, 0.20), c, 0.15);                                                       /* the window's own shelf */
    }
    inside = 1.0; return c;
}`)
            .replace("#include <map_fragment>", `
${leaf ? `{ vec3 ax = abHer - cameraPosition; float L = length(ax); ax /= max(L, 0.01); vec3 d = vAw - cameraPosition; float t = clamp(dot(d, ax), 0.0, L); float o = length(d - ax * t); float k = min(smoothstep(0.7, 1.9, o), smoothstep(1.6, 3.4, length(d))); if (k < fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))))) discard; }` : `if (vAk.w > 100.0 && abs(vAk.x - 6.0) > 0.5) {          /* (right at the lens, or a post between the lens and her: core/seethrough.js) */
    vec3 d = vAw - cameraPosition; float k = smoothstep(1.3, 2.6, length(d)); if (vAk.w > 200.0) { vec3 ax = abHer - cameraPosition; float L = length(ax); ax /= max(L, 0.01); float t = dot(d, ax); if (t > 0.0 && t < L - 0.35) k = min(k, smoothstep(0.6, 1.15, length(d - ax * t))); }
    if (k < fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))))) discard; }`}
float abK = floor(vAk.x + 0.5); abGlow = vec3(0.0);
vec3 abV = normalize(vAw - cameraPosition), abN = normalize(vAn); float abF = 0.05 + 0.55 * pow(1.0 - clamp(-dot(abV, abN), 0.0, 1.0), 3.0);
vec4 abT = abK == 5.0 ? texture2D(abSigns, vMapUv) : (abK == 2.0 || abK == 4.0) ? vec4(1.0) : texture2D(map, vMapUv);
if (abK != 5.0 && abK != 2.0 && abK != 4.0) 
#ifdef AB_MASK
    abT.a = texture2D(abMask, vMapUv).r;
#else
    abT.a = clamp(abT.a * 2.0 - 1.0, 0.0, 1.0);
#endif
vec3 abAO = mix(vec3(0.40, 0.31, 0.38), vec3(1.0), clamp(vAc.a, 0.0, 1.0));
if (abK == 2.0) {
    float ins; vec3 c = abRoom(vMapUv, abV, abN, vAc.r, vAc.g, ins); diffuseColor.rgb = vec3(0.0);
    abGlow = mix(c * mix(0.60, 1.0, abNight), abMirror(abV, abN), abF * mix(1.0, 0.25, abNight) + 0.05);
    float st = smoothstep(0.46, 0.5, abs(fract((vAw.x + vAw.z + vAw.y * 0.7) * 0.21) - 0.5) + 0.02) ; abGlow += abSky * 0.05 * st * (1.0 - abNight);
} else if (abK == 1.0) {
    float gl = abT.a; diffuseColor.rgb = abT.rgb * abAO * (1.0 - 0.55 * gl);
    float lit = step(0.42, abHash(vAw.xz * 0.5 + 3.0)) * abNight;
    abGlow = gl * (mix(vec3(0.0), abMirror(abV, abN), abF + 0.10) * (1.0 - 0.75 * abNight) + abT.rgb * vec3(1.0, 0.72, 0.38) * 1.15 * lit);
} else if (abK == 4.0) { diffuseColor.rgb = vAc.rgb * 0.8; abGlow = vAc.rgb * (0.10 + 1.25 * abNight); }
else {
    diffuseColor.rgb = abT.rgb * mix(vec3(1.0), abK == 5.0 ? vec3(1.0) : vAc.rgb, abK == 5.0 ? 0.0 : abT.a) * abAO;
    if (abK == 6.0) diffuseColor.rgb *= 1.0 - 0.62 * abNight;
    if (abK == 3.0) { vec3 mr = abMirror(abV, abN); mr = mix(vec3(dot(mr, vec3(0.33))), mr, 0.45); abGlow = mr * (abF * 0.8 + 0.03) * (1.0 - 0.6 * abNight); }
    if (abK > 6.5 && abWet > 0.01) { diffuseColor.rgb *= 1.0 - 0.38 * abWet; abGlow = abMirror(abV, abN) * (0.10 + abF) * abWet * 0.8; }
}
/* snow lies on what looks up: roofs, awnings, cars, crowns of trees; on the ground in drifts, trodden through where people walk */
if (abSnow > 0.01 && abK != 2.0 && abK != 4.0 && abK != 5.0) {
    float sn = 0.5 + 0.5 * sin(vAw.x * 1.7 + 1.4 * sin(vAw.z * 1.3)) * sin(vAw.z * 1.9 + 1.2 * sin(vAw.x * 0.9));
    float lie = abK == 6.0 ? smoothstep(-0.55, 0.45, abN.y + 0.5 * (sn - 0.5)) * 0.92 : abK > 6.5 ? smoothstep(-0.1, 1.1, sn) * 0.42 + 0.30 : smoothstep(0.35, 0.72, abN.y) * 0.94; lie *= abSnow;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.90, 0.97) * mix(vec3(0.72, 0.74, 0.86), vec3(1.0), clamp(vAc.a, 0.0, 1.0)), lie); abGlow *= 1.0 - 0.7 * lie;
}
/* the light the street gives back: warm from the pavement, more under a low sun's shade - the town's hemisphere alone left the shady side of the avenue near black */
if (abK != 2.0) abGlow += diffuseColor.rgb * vec3(0.30, 0.26, 0.24) * (0.75 - 0.35 * abN.y) * (1.0 - abNight);
abGlow += diffuseColor.rgb * vec3(1.0, 0.70, 0.40) * (vAk.z / 255.0) * abNight * 1.5 + (abK == 5.0 ? abT.rgb * abNight * 0.42 : vec3(0.0));`)
            .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += abGlow;");
    };
    m.customProgramCacheKey = () => leaf ? "artblock5leaf" : "artblock5";
    return m;
}
