// A FLAME: a small painted tongue that always faces you, and its halo. One draw for all of them.
import * as THREE from "three";
import { U, lampList } from "./light.js";
import { COMMON } from "./glsl.js";
export function makeFlames(max = 8) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute("at", a); g.instanceCount = 0;
    const mat = core => new THREE.ShaderMaterial({ transparent: true, depthWrite: core, defines: core ? { CORE: 1 } : {}, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U }, vertexShader: `attribute vec4 at; varying vec2 v; varying float s; void main() { v = position.xy; s = at.w; vec4 c = viewMatrix * vec4(at.xyz, 1.); c.xy += position.xy * .30; c.z += .05; gl_Position = projectionMatrix * c; }`,
        fragmentShader: `precision highp float; ${COMMON} varying vec2 v; varying float s; void main() { vec2 p = v * .30 / .042; p.y += .55; float t = uTime * 3. + s * 7.; p.x += .22 * (vnoise(vec2(p.y * .9 - t, s)) - .5) * max(p.y + .6, 0.); float w = .52 * sqrt(max(1. - p.y * p.y * .55, 0.)) * (1. - .42 * p.y); float b = smoothstep(1., .35, abs(p.x) / max(w, .001)) * step(abs(p.y), 1.34); vec3 c = mix(vec3(1., .46, .10), vec3(1., .93, .68), smoothstep(.2, .9, b)) * b; float r = length(v); vec3 halo = vec3(1., .52, .18) * (pow(max(1. - r, 0.), 3.) * .34 + pow(max(1. - r * 2.6, 0.), 2.) * .3); 
#ifdef CORE
 if (b * s < .25) discard; gl_FragColor = vec4(c * s, 1.);
#else
 gl_FragColor = vec4(halo * s, 0.);
#endif
 }` });
    const m = new THREE.Mesh(g, mat(false)), core = new THREE.Mesh(g, mat(true)); core.frustumCulled = false; core.renderOrder = 19; core.userData.noShadow = true; m.add(core);          // (the tongue itself has a depth, or the soft background would swallow it)
    m.frustumCulled = false; m.renderOrder = 20; m.userData.noShadow = true; m.userData.sync = () => { let n = 0; for (const l of lampList) if (l.flame !== false && l.on > .02 && n < max) a.setXYZW(n++, l.p.x, l.p.y, l.p.z, Math.min(1, l.on)); g.instanceCount = n; a.needsUpdate = true; }; return m;
}
