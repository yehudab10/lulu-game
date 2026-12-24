// features/deadsea/water.js — 🧂 THE STILL WATER and the hills in the haze (ci/il-sea). One idea: the sky, the far hills and what
// the water shows are ONE function of a direction (GLSL `far3`), so the mirror is exact and costs no second picture. Two draws:
//   • the backdrop: a strip of cylinder that rides with the lens (three ridges, each one hazier, lit by the game's own sun)
//   • the sea: one plane; near the shore the white floor shows through, farther out it is a mirror; rings run out from whatever
//     moves in it (rip(x, z, strength)); at night the stars lie in it.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { ORIGIN, SHORE } from "./layout.js";

const RIP = 6;
const FAR = /* glsl */`
uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 uHill; uniform vec3 uSun; uniform vec3 uSunC; uniform float uNight; uniform float uHaze;
float rdg(float a, float s, float b, float m){ return b + m * (0.5 * sin(a * 3.1 * s + s) + 0.3 * sin(a * 7.7 * s + 2.0 * s) + 0.2 * sin(a * 19.0 * s + s * 5.0)); }
vec3 far3(vec3 d){
  float h = d.y;
  vec3 c = h > 0.15 ? mix(mid, top, smoothstep(0.15, 0.7, h)) : mix(bottom, mid, smoothstep(-0.02, 0.15, h));
  float e = h / max(0.001, length(d.xz)), a = atan(d.x, -d.z), k = smoothstep(1.9, 1.2, abs(a));
  if (e < 0.16 && k > 0.0) {
    float A = rdg(a, 1.0, 0.098, 0.022) * k, B = rdg(a, 1.7, 0.066, 0.017) * k, C = rdg(a, 2.6, 0.036, 0.011) * k;
    float fold = 0.92 + 0.10 * sin(a * 61.0 + e * 38.0) * sin(a * 23.0 - e * 90.0);
    float low = smoothstep(0.0, 0.055, e);
    if (e < A) c = mix(bottom, uHill * fold * 1.06, (0.40 + 0.10 * low) * uHaze);
    if (e < B) c = mix(bottom, uHill * fold * 0.94, (0.56 + 0.16 * low) * uHaze);
    if (e < C) c = mix(bottom, uHill * fold * 0.80, (0.60 + 0.24 * low) * uHaze);
  }
  return c;
}`;
export const W = { sea: null, hills: null, U: null, t: 0, k: 0 };

export function buildWater(root, web) {
    const sky = ctx.world.sky.material.uniforms, low = ctx.gfx && ctx.gfx.tier === "low";
    const U = W.U = {
        top: sky.top, mid: sky.mid, bottom: sky.bottom, uHill: { value: new THREE.Color("#C99A86") }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color(0, 0, 0) },
        uNight: { value: 0 }, uHaze: { value: 1 }, uWeb: { value: web }, uT: { value: 0 }, uShore: { value: ORIGIN.z + SHORE },
        uShal: { value: new THREE.Color("#8FE3D3") }, uDeep: { value: new THREE.Color("#1C8AA3") }, uLight: { value: new THREE.Color(1, 1, 1) },
        uRip: { value: Array.from({ length: RIP }, () => new THREE.Vector4(0, 0, 99, 0)) },
    };
    const N = low ? 3 : RIP;
    const sea = new THREE.ShaderMaterial({
        uniforms: U, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, defines: Object.assign({ NR: N }, low ? { LOW: 1 } : {}),
        vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: FAR + /* glsl */`
uniform sampler2D uWeb; uniform float uT; uniform float uShore; uniform vec3 uShal; uniform vec3 uDeep; uniform vec3 uLight; uniform vec4 uRip[6]; varying vec3 vW;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec3 v = cameraPosition - vW; float dist = length(v); v /= dist;
  vec2 g = vec2(0.0);
  for (int i = 0; i < NR; i++) { vec4 r = uRip[i]; if (r.w <= 0.0) continue; vec2 q = vW.xz - r.xy; float d = length(q), f = d - r.z * 1.25; g += (q / max(d, 0.05)) * sin(f * 9.0) * exp(-f * f * 2.2) * r.w * exp(-r.z * 0.85); }
  float nearK = 1.0 / (1.0 + dist * 0.05);
  g += nearK * 0.012 * vec2(sin(vW.x * 1.3 + vW.z * 0.7 + uT * 0.6), sin(vW.z * 1.7 - vW.x * 0.5 + uT * 0.5));
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 r = reflect(-v, n); r.y = abs(r.y);
  vec3 sky = far3(normalize(r)) * vec3(0.80, 0.93, 0.97);
  float past = uShore - vW.z, deep = 1.0 - exp(-max(0.0, past) * 0.045);
  vec3 body = mix(uShal, uDeep, deep) * uLight;
  float w = texture2D(uWeb, vW.xz * 0.19 + n.xz * 0.35).r * 0.62 + texture2D(uWeb, vW.zx * 0.071 + 0.3).r * 0.38;
  body += (1.0 - deep) * (1.0 - deep) * (1.0 - deep) * (w - 0.45) * 0.62 * uLight;
  float c = clamp(dot(n, v), 0.0, 1.0), F = 0.06 + 0.94 * pow(1.0 - c, 4.6);
  F = mix(F * 0.7, F, deep);
  vec3 col = mix(body, sky, clamp(F, 0.0, 0.96));
  float s = max(0.0, dot(normalize(r), uSun)); col += uSunC * (pow(s, 420.0) * 1.6 + pow(s, 26.0) * 0.12);
#ifndef LOW
  if (uNight > 0.35) { vec2 q = vec2(atan(r.x, r.z) * 42.0, r.y * 46.0), st = floor(q), fr = fract(q) - 0.5; float p = h21(st); vec2 o = vec2(h21(st + 1.3), h21(st + 5.1)) * 0.6 - 0.3; float sd = length((fr - o) * vec2(1.0, 0.8)), tw = 0.65 + 0.35 * sin(uT * (1.0 + p * 3.0) + p * 40.0); col += step(0.86, p) * smoothstep(0.075 + 0.05 * p, 0.0, sd) * tw * smoothstep(0.35, 0.8, uNight) * (0.25 + F) * smoothstep(0.12, 0.3, r.y) * vec3(0.85, 0.9, 1.0); }
#endif
  float foam = smoothstep(1.3, 0.0, past) * (0.25 + 0.75 * w); col = mix(col, vec3(0.96, 0.97, 0.95) * uLight, foam * 0.7);
  gl_FragColor = vec4(col, 1.0);
#include <colorspace_fragment>
}`,
    });
    const g = new THREE.PlaneGeometry(1700, 880, 34, 20); g.rotateX(-Math.PI / 2); g.translate(0, 0.06, SHORE - 440);
    W.sea = new THREE.Mesh(g, sea); W.sea.name = "DeadSea_water"; W.sea.matrixAutoUpdate = false; root.add(W.sea);
    // the far shore (at the lens' own place each frame: it is as far off as the sky)
    const hg = new THREE.CylinderGeometry(870, 870, 190, 72, 1, true, Math.PI - 2, 4); hg.translate(0, 75, 0);
    const hm = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, fog: false, transparent: true, depthWrite: false,
        vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: FAR + /* glsl */`varying vec3 vP; void main(){ vec3 d = normalize(vP); float e = d.y / length(d.xz), a = atan(d.x, -d.z), k = smoothstep(1.9, 1.2, abs(a)), A = rdg(a, 1.0, 0.098, 0.022) * k; if (e > A) discard; gl_FragColor = vec4(far3(vec3(d.x, max(d.y, 0.0), d.z)), 1.0);
#include <colorspace_fragment>
}` });
    W.hills = new THREE.Mesh(hg, hm); W.hills.name = "DeadSea_hills"; W.hills.frustumCulled = false; W.hills.renderOrder = -0.5;
    W.hills.onBeforeRender = (r, s, cam) => { cam.getWorldPosition(_c); W.hills.matrixWorld.makeTranslation(_c.x, _c.y, _c.z); W.hills.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, W.hills.matrixWorld); };
    ctx.scene.add(W.hills);
    return { dispose() { W.hills.removeFromParent(); hg.dispose(); hm.dispose(); g.dispose(); sea.dispose(); W.sea = W.hills = W.U = null; } };
}
const _c = new THREE.Vector3(), _col = new THREE.Color(), HILL = new THREE.Color("#D9A48C");
/** Rings run out from world (x, z). */
export function rip(x, z, k = 1) { if (!W.U) return; const v = W.U.uRip.value[W.k = (W.k + 1) % (ctx.gfx && ctx.gfx.tier === "low" ? 3 : RIP)]; v.set(x, z, 0, 0.16 * k); }
export function tickWater(dt) {
    const U = W.U; if (!U) return;
    W.t += dt; U.uT.value = W.t;
    for (const v of U.uRip.value) if (v.w > 0) { v.z += dt; if (v.z > 5) v.w = 0; }
    const L = ctx.lights || {}, sun = L.sun, hemi = L.hemi, night = (ctx.atmos && ctx.atmos.night) || 0;
    U.uNight.value = night;
    const si = sun ? Math.min(1.1, sun.intensity / 2.5) : 1, hi = hemi ? Math.min(1, hemi.intensity / 1.3) : 1;
    // (light on the hills and on the white floor: the sun's colour and strength + the sky's)
    _col.setRGB(0.18 * hi, 0.18 * hi, 0.2 * hi); if (hemi) _col.multiply(hemi.color).multiplyScalar(1.6);
    U.uLight.value.copy(_col); if (sun) { _col.copy(sun.color).multiplyScalar(0.72 * si); U.uLight.value.add(_col); }
    U.uHill.value.copy(HILL).multiply(U.uLight.value);
    if (sun) {
        U.uSun.value.copy(sun.position); if (sun.target) U.uSun.value.sub(sun.target.position); U.uSun.value.normalize();
        U.uSunC.value.copy(sun.color).multiplyScalar(0.9 * si);
    }
    const kind = ctx.atmos && ctx.atmos.weather; U.uHaze.value = /fog/.test(kind || "") ? 0.45 : /rain|storm/.test(kind || "") ? 0.7 : 1;
}
