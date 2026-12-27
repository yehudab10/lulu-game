// DUST in the air: only where a light catches it.
import * as THREE from "three";
import { U } from "./light.js";
import { LIGHT } from "./glsl.js";
export function makeDust(n) {
    const a = new Float32Array(n * 3); for (let i = 0; i < a.length; i++) a[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const at = { value: new THREE.Vector3() };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uAt: at }, vertexShader: `${LIGHT} float lit(vec3 p) { if (uShadowOn < .5) return 1.; vec4 q = uShadowM * vec4(p, 1.); vec3 s = q.xyz * .5 + .5; return textureLod(uShadow, s, 0.); } uniform vec3 uAt; varying vec3 c; varying float a; void main() { vec3 B = vec3(7., 3.2, 7.), p = position * B + vec3(sin(uTime * .11 + position.y * 40.), -uTime * .03 * (.4 + position.x) + .12 * sin(uTime * .3 + position.z * 30.), cos(uTime * .09 + position.x * 40.)) * .5; p = mod(p - uAt + B * .5, B) - B * .5 + uAt; vec4 v = viewMatrix * vec4(p, 1.); float d = -v.z; c = uKey * .16 * lit(p) + uGlow * .02; for (int i = 0; i < 4; i++) { vec3 q = uLampP[i].xyz - p; float r = dot(q, q); c += uLampC[i] * .05 / (.10 + r * 1.5) * step(r, 9.); } a = smoothstep(.5, 1.4, d) * smoothstep(6., 3., d); gl_Position = projectionMatrix * v; gl_PointSize = clamp((.6 + position.x * .9) * 5.5 / d * uScreen.y / 800., 1., 5.); }`,
        fragmentShader: `precision highp float; varying vec3 c; varying float a; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * a * smoothstep(1., .1, r), 1.); }` }));
    m.frustumCulled = false; m.renderOrder = 21; m.userData.noShadow = true; m.userData.sync = c => { at.value.copy(c.position).addScaledVector(c.getWorldDirection(_d), 2.6); at.value.y = Math.max(1.3, at.value.y); }; return m;
}
const _d = new THREE.Vector3();
