// THE SKY, painted: long strokes of cloud lying along the horizon, the glow where the sun went down, stars when it's dark enough.
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
export const SKY = { uCloud: { value: .55 }, uStars: { value: 0 }, uSkyTint: { value: new THREE.Color(1, 1, 1) } };
export function makeSky() {
    const m = new THREE.Mesh(new THREE.SphereGeometry(120, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, ...SKY }, vertexShader: `varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
        fragmentShader: `precision highp float; ${COMMON} varying vec3 vP; uniform float uCloud, uStars; uniform vec3 uSkyTint;
        float strokes(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * mat2(1.7, .35, -.35, 1.9) + 3.1; a *= .55; } return s; }
        void main() { vec3 d = normalize(vP); float h = max(d.y, 0.); vec3 low = mix(uSkyLow, uFog, .35) * 1.15, c = mix(low, uSkyUp * .95, 1. - exp(-h * 3.2)); float g = max(dot(d, uGlowDir), 0.); c += uGlow * (pow(g, 3.) * .9 + pow(g, 24.) * 1.6) * exp(-h * 1.4);
            float az = atan(d.x, d.z), aw = smoothstep(2.2, 2.9, abs(az)); vec2 q = vec2(az * 2.4, h * 9. + .25 * sin(az * 3.)), qb = vec2(atan(-d.x, -d.z) * 2.4 + 31., q.y); float dr = uTime * .004, n = mix(strokes(q + vec2(dr, 0.)), strokes(qb + vec2(dr, 0.)), aw), k = smoothstep(.62 - uCloud * .28, .86 - uCloud * .2, n) * smoothstep(.0, .10, h) * smoothstep(.95, .35, h); float lit = mix(strokes(q * 1.3 + vec2(.35, -.5)), strokes(qb * 1.3 + vec2(.35, -.5)), aw); vec3 cl = mix(uSkyUp * .55 + uFog * .35, low * 1.05 + uGlow * (.45 + 1.3 * g * g), smoothstep(.25, .7, lit)); c = mix(c, cl, k * .8);
            float br = strokes(vec2(d.x * 14. + d.z * 5., h * 60. + d.x * 3.)); c *= .93 + .14 * br; if (uStars > 0.) { vec2 s = vec2(az * 60. * sqrt(1. - h * h), asin(h) * 60.); vec2 i = floor(s); float r = hash(i), st = smoothstep(.10, .0, length(fract(s) - .5 - .3 * (vec2(hash(i + 7.), hash(i + 13.)) - .5))) * step(.955, r) * (.4 + .6 * hash(i + 3.)); c += st * uStars * (1. - k) * vec3(.8, .85, 1.) * .8 * smoothstep(.03, .3, h); }
            gl_FragColor = vec4(develop(c * uSkyTint), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }` }));
    m.renderOrder = 10; m.frustumCulled = false; m.userData.noShadow = true; return m;
}
