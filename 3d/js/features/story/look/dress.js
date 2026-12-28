// features/story/look/dress.js — what nobody has made yet, in the light of the place: a gray stand-in (figure.js, a chapter's things) keeps its shape and its colors and is lit like everything else in the room.
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
const V = `varying vec3 vW, vN, vI; varying float vD; void main() { mat4 M = modelMatrix; vI = vec3(1.);
#ifdef USE_INSTANCING
    M = M * instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
    vI = instanceColor;
#endif
    vec4 w = M * vec4(position, 1.); vW = w.xyz; vN = mat3(M) * normal; vec4 m = viewMatrix * w; vD = -m.z; gl_Position = projectionMatrix * m; }`;
const F = `precision highp float; ${COMMON} uniform vec3 uCol; uniform float uSee, uRaw; uniform vec4 uPr[6]; uniform vec2 uSeen; varying vec3 vW, vN, vI; varying float vD;
void main() { vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float g = vnoise(vW.xz * 34. + vW.y * 27.) * .5 + vnoise(vW.xy * 90. + vW.z * 61.) * .5; vec3 alb = uCol * vI * (.86 + .28 * g), N = normalize(n + (g - .5) * .16), n2 = N * N; vec4 pr = n2.x * uPr[N.x > 0. ? 0 : 1] + n2.y * uPr[N.y > 0. ? 2 : 3] + n2.z * uPr[N.z > 0. ? 4 : 5]; vec3 L = around(N) * pr.x * 1.2 + uGlow * pr.y * .6 + (uLampC[0] * pr.z + uLampC[1] * pr.w) * .3 + uFill * .7;
    { float d = dot(N, uKeyDir); L += uKey * smoothstep(-.05, 1., d) * keyShade(vW, n); }
    for (int i = 0; i < 4; i++) { vec3 r = uLampP[i].xyz - vW; float D = length(r), R = uLampP[i].w; if (D > R * 2.) continue; r /= D; L += uLampC[i] / (1. + D * D * 1.6) * smoothstep(R * 2., R * .3, D) * (i == 0 ? uSeen.x * lampShade(vW, n) : i == 1 ? uSeen.y : 1.) * smoothstep(-.1, 1., dot(N, r)); }
    { float y = dot(L, vec3(.3, .55, .15)); L = mix(vec3(y), L, .85) / (1. + .22 * y); } gl_FragColor = vec4(uRaw > .5 ? uCol * vI : develop(haze(alb * L, vW, vD)), uSee); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
const depth = () => new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
/** six directions of light and whether the lamps see it: one set for each thing (lit() fills it from the place) */
export const light6 = () => ({ uPr: { value: Array.from({ length: 6 }, () => new THREE.Vector4(.6, .3, .2, 0)) }, uSeen: { value: new THREE.Vector2(1, 1) } });
const P = new THREE.Vector3();
export function lit(u, place, p) { const q = place.at(p); q.forEach((v, i) => u.uPr.value[i].copy(v)); for (let i = 0; i < 2; i++) { const l = U.uLampP.value[i], d2 = (l.x - p.x) ** 2 + (l.y - p.y) ** 2 + (l.z - p.z) ** 2; let m = 0; for (const e of q) m = Math.max(m, i ? e.w : e.z); u.uSeen.value.setComponent(i, Math.min(1, Math.max(0, m * Math.max(d2, 0.4) * 1.6 - 0.25))); } }
/** → { obj, light(place) }: every ordinary material under obj becomes one of these. */
export function dress(obj, defines = {}) {
    const u = light6(), M = new Map(), D = depth();
    obj.traverse(o => { if (!o.isMesh || o.userData.place || o.userData.thing || o.material.isShaderMaterial) return; const a = o.material; let m = M.get(a); if (!m) { m = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, side: a.side, transparent: !!a.transparent, defines, uniforms: { ...U, ...u, uCol: { value: a.isMeshBasicMaterial ? a.color.clone() : a.color.clone().multiplyScalar(0.62) }, uSee: { value: a.opacity ?? 1 }, uRaw: { value: a.isMeshBasicMaterial ? 1 : 0 } } }); m.color = a.color.clone(); /* (a thing may go on changing its color: bread, wheat) */ M.set(a, m); a.dispose(); } o.material = m; o.userData.depth = D; if (!o.castShadow) o.userData.noShadow = true; });
    return { obj, u, light(place, h = 0.1) { for (const m of M.values()) m.uniforms.uCol.value.copy(m.color).multiplyScalar(m.uniforms.uRaw.value ? 1 : 0.62); obj.getWorldPosition(P); P.y += h; lit(u, place, P); }, dispose() { D.dispose(); for (const m of M.values()) m.dispose(); } };
}
/** Some of a baked place as things of their own (a bowl that is lifted, a bundle that is opened): boxes = { bowl: [[x0, y0, z0], [x1, y1, z1]], … } in the place's own metres. Its light stays the one it was baked in. */
export function cutOut(mesh, boxes) {
    const g = mesh.geometry, pos = g.attributes.pos4, I = g.index.array, out = {}, rest = [], names = Object.keys(boxes), got = names.map(() => []), S = 1000, on = (v, [a, b]) => { const x = pos.getX(v) / S, y = pos.getY(v) / S, z = pos.getZ(v) / S; return x >= a[0] && x <= b[0] && y >= a[1] && y <= b[1] && z >= a[2] && z <= b[2]; };
    for (let i = 0; i < I.length; i += 3) { const k = names.findIndex(n => on(I[i], boxes[n]) && on(I[i + 1], boxes[n]) && on(I[i + 2], boxes[n])); (k < 0 ? rest : got[k]).push(I[i], I[i + 1], I[i + 2]); }
    names.forEach((n, k) => { const h = new THREE.BufferGeometry(); for (const a in g.attributes) h.setAttribute(a, g.attributes[a]); h.setIndex(new THREE.BufferAttribute(new I.constructor(got[k]), 1)); h.boundingSphere = g.boundingSphere; const m = new THREE.Mesh(h, mesh.material); m.frustumCulled = false; m.userData.place = true; m.name = n; out[n] = m; });
    g.setIndex(new THREE.BufferAttribute(new I.constructor(rest), 1)); return out;
}
