// features/story/sea/mist.js — WHAT THE CRESTS LET GO: drops that fly off and fall, veils that sink slowly between the walls, and the splashing where the water stands on the ground. One draw; nothing is remembered from one picture to the next, everything is reckoned from the clock.
// After Ultra Water, `Spray.js` (MIT, © 2026 Humpalumps; NOTICES.md): a drop smaller than a pixel and a half is drawn larger and fainter, or it would only flicker.
import * as THREE from "three";
import { U } from "../look/light.js";
import { COMMON, LIGHT } from "../look/glsl.js";
import { W } from "./glass.js";
import { F, FLOW } from "./flow.js";
import { SHAPE, GLOW, G_ } from "./swell.js";
const VERT = `${LIGHT} ${FLOW} ${SHAPE} ${GLOW} uniform float uCamS, uFore; attribute vec4 seed; attribute vec2 kind; varying vec2 vUv; varying vec4 vC; varying float vSeed, vSoft;
void main() {
    float g = kind.y, r1 = seed.x, r2 = seed.y, r3 = seed.z, r4 = seed.w, k = kind.x; gl_Position = vec4(2., 2., 2., 1.); vUv = position.xy; vC = vec4(0.); vSeed = r3; vSoft = k;
    float life = k < .5 ? 2.6 + 2.2 * r2 : k < 1.5 ? 9. + 5. * r2 : .7 + .7 * r2, clock = uTime / life + r4, age = fract(clock) * life, born = uTime - age, id = floor(clock), h = hash(vec2(id * 1.7, r1 * 91.)), span = 74.;
    float s0 = uCamS + mod(r1 * span + h * 31. - uCamS + 8., span) - 8. + (uFore > .5 ? 0. : 8. - span + 8.);
    /* it tears off here and there, not everywhere */ float where_ = sin(s0 * .37 + born * .31 + g) + sin(s0 * .83 - born * .43 + g * 2.) + .7 * sin(s0 * 1.9 + born * .5), much = k < 1.5 ? smoothstep(-.6, 1.2, where_ + 1.1 * (curlAt(s0, g) - .4)) : smoothstep(-.4, 1.3, where_); if (much < .03) return;
    float q, w; vec2 p = shape(s0, k < .5 ? .985 - .16 * h * r3 : k < 1.5 ? .97 - .10 * h : .004, g, q, w); vec3 in_ = outward(s0) * -g, on = onward(s0), P = ringAt(s0, g * (HALF - p.x), p.y), v; float size, a;
    if (k < .5) { float K = .9, ex = (1. - exp(-K * age)) / K; v = in_ * (.4 + 2.4 * r2) + vec3(0., 1.8 * r3 - .2, 0.) + on * (r3 - .5) * 2.2; P += v * ex + vec3(0., 9.8 / K * (ex - age), 0.); size = .016 + .030 * r2 * r2; a = .85 * smoothstep(0., .08, age) * smoothstep(life, life * .6, age); v = v * exp(-K * age) - vec3(0., 9.8 / K * (1. - exp(-K * age)), 0.); }
    else if (k < 1.5) { P += in_ * (.5 + 1.1 * r2) * age * .55 + vec3(0., -1.25 * age * (.6 + .7 * r3), 0.) + on * (r3 - .5) * age * .5; size = .9 + .42 * age + 1.3 * r3; a = .105 * smoothstep(0., 1.6, age) * smoothstep(life, life * .35, age); v = vec3(0.); }
    else { float K = 1.6, ex = (1. - exp(-K * age)) / K; v = in_ * (.2 + .9 * r2) + vec3(0., 1.4 + 2.6 * r3 * r3, 0.) + on * (r3 - .5); P += in_ * .1 + v * ex + vec3(0., 9.8 / K * (ex - age), 0.); size = .03 + .16 * age; a = .42 * smoothstep(0., .05, age) * smoothstep(life, .1, age); }
    if (P.y < .02) return; vec4 mv = viewMatrix * vec4(P, 1.); float z = -mv.z; if (z < .4) return; a *= much * smoothstep(k < 1.5 ? 2.5 : .8, k < 1.5 ? 7. : 2.5, z) * smoothstep(70., 45., z);
    float px = size * projectionMatrix[1][1] * uScreen.y * .5 / z, least = max(1.3 / px, 1.); a *= min(1., 1.4 / (least * least)); size *= least; vec2 e = position.xy * size; if (k < .5) { vec2 d = (viewMatrix * vec4(v, 0.)).xy; float l = length(d); d = l > .01 ? d / l : vec2(0., 1.); e = d.yx * vec2(1., -1.) * e.x + d * e.y * (1. + l * .30); }
    mv.xy += e; gl_Position = projectionMatrix * mv; vec3 V = normalize(P - cameraPosition); float f = max(dot(V, normalize(-in_ * .8 + vec3(0., .4, 0.))), 0.); vec3 c = (glow(.7) * (.22 + .75 * f * f) + uKey * (k < .5 ? .40 : .10) + around(vec3(0., 1., 0.)) * .9) * (k < .5 ? 1.5 : .75); vC = vec4(c * exp(-z * .010), a); }`;
const FRAG = `precision highp float; ${COMMON} uniform sampler2D uFoam; varying vec2 vUv; varying vec4 vC; varying float vSeed, vSoft; void main() { float r = dot(vUv, vUv); if (vC.a <= .002 || r > 1.) discard; float a = vC.a * exp(-3. * r) * (1. - r); if (vSoft > .5) { vec4 t = texture2D(uFoam, vUv * (vSoft < 1.5 ? .09 : .16) + vSeed * 17., 1.5); a *= vSoft < 1.5 ? .35 + 1.3 * t.g : smoothstep(.30, .75, t.r) * 2.2; } gl_FragColor = vec4(develop(vC.rgb) * a, a); }`;
export function makeMist({ drops = 260, veils = 26, splash = 60 } = {}) {
    const n = drops + veils + splash, geo = new THREE.InstancedBufferGeometry(), A = new Float32Array(n * 4), K = new Float32Array(n * 2); let r = 11; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n; i++) { A.set([rnd(), rnd(), rnd(), rnd()], i * 4); K.set([i < veils ? 1 : i < veils + drops ? 0 : 2, rnd() < .56 ? 1 : -1], i * 2); }
    geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.setAttribute("seed", new THREE.InstancedBufferAttribute(A, 4)); geo.setAttribute("kind", new THREE.InstancedBufferAttribute(K, 2)); geo.instanceCount = n;
    const fore = { value: 1 }, mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...U, ...W, ...F, ...G_, uFore: fore }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.userData.noShadow = true; mesh.renderOrder = 6; mesh.name = "mist";
    return { mesh, sync(ahead) { fore.value = ahead ? 1 : 0; }, dispose() { geo.dispose(); mat.dispose(); mesh.removeFromParent(); } };
}
