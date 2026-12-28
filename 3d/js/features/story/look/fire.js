// FIRE ON TORCHES: tongues that stand up when they're held still and trail behind when they fly. One draw for the tongues and one for their glow, however many there are.
//   const f = makeFire(24); scene.add(f.obj); f.set(i, position, velocity, size); f.sync(dt) once a frame; f.dispose()
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
export function makeFire(max = 16, { size = .26 } = {}) {
    const g = new THREE.InstancedBufferGeometry(), at = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), way = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), W = Array.from({ length: max }, () => new THREE.Vector3(0, 1, 0)); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("at", at); g.setAttribute("way", way); g.instanceCount = max;
    /* the square lies along the way the flame goes, as one sees it; a flame that comes straight at one is short */
    const mat = core => new THREE.ShaderMaterial({ transparent: true, depthWrite: core, defines: core ? { CORE: 1 } : {}, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, uSize: { value: size } }, vertexShader: `attribute vec4 at, way; uniform float uSize; varying vec2 v; varying float s, k, l; void main() { v = position.xy; s = at.w; k = way.w; vec4 c = viewMatrix * vec4(at.xyz, 1.); vec3 d = mat3(viewMatrix) * way.xyz; l = length(way.xyz); float f = length(d.xy); vec2 u = f > .02 ? d.xy / f : vec2(0., 1.); float L = max(.55, f);
#ifdef CORE
 c.xy += (u * ((position.y * .5 + .5) * L - .24 - .24 * (L - .55)) + vec2(u.y, -u.x) * position.x * .32) * uSize * s;
#else
 c.xy += (position.xy * 1.9 + u * .4 * L) * uSize * s;
#endif
 c.z += .04; gl_Position = projectionMatrix * c; }`,
        fragmentShader: `precision highp float; ${COMMON} varying vec2 v; varying float s, k, l; void main() { if (s < .01) discard;
#ifdef CORE
 float y = v.y * .5 + .5, t = uTime * (3.4 + l) + k * 17.; float x = v.x + (vnoise(vec2(y * 2.6 - t, k * 9.)) - .5) * 1.5 * y + (vnoise(vec2(y * 7. - t * 2.1, k * 5.)) - .5) * .7 * y; float w = .74 * pow(max(sin(3.1416 * pow(clamp(y + .03, 0., 1.), .62)), 0.), .8) * (1. - .30 * y); float b = smoothstep(1., .25, abs(x) / max(w, .001)); float lick = smoothstep(.10, .55, b - y * y * .75 * vnoise(vec2(x * 3. + k * 3., y * 4. - t * 1.6))); if (lick < .22) discard;
 vec3 c = mix(vec3(.80, .20, .03), vec3(1., .50, .10), smoothstep(.1, .6, lick)); c = mix(c, vec3(1., .90, .60), smoothstep(.45, .95, b * (1.15 - y * .75))); gl_FragColor = vec4(c * (1.35 - .45 * y), 1.);
#else
 float r = length(v), f = 1. + .10 * sin(uTime * 11. + k * 40.); gl_FragColor = vec4(vec3(1., .46, .14) * (pow(max(1. - r, 0.), 3.) * .20 + pow(max(1. - r * 2.4, 0.), 2.) * .22) * f, 0.);
#endif
 }` });
    const obj = new THREE.Mesh(g, mat(false)), core = new THREE.Mesh(g, mat(true)), want = Array.from({ length: max }, () => new THREE.Vector3(0, 1, 0)); obj.add(core); for (const m of [obj, core]) { m.frustumCulled = false; m.userData.noShadow = true; } core.renderOrder = 18; obj.renderOrder = 21; for (let i = 0; i < max; i++) way.setW(i, (i * .618) % 1);
    return { obj, max, /** flame i: where it burns, how fast its torch flies (metres a second) */ set(i, p, vel, s = 1) { at.setXYZW(i, p.x, p.y, p.z, s); const w = want[i].set(0, 1, 0); if (vel) w.addScaledVector(vel, -.24); const n = w.length(); if (n > 1.55) w.multiplyScalar(1.55 / n); }, out(i) { at.setW(i, 0); }, sync(dt) { const k = 1 - Math.exp(-dt * 16); for (let i = 0; i < max; i++) { W[i].lerp(want[i], k); way.setXYZ(i, W[i].x, W[i].y, W[i].z); } at.needsUpdate = way.needsUpdate = true; }, dispose() { obj.removeFromParent(); g.dispose(); obj.material.dispose(); core.material.dispose(); } };
}
