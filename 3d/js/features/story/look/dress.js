// features/story/look/dress.js — what nobody has made yet, in the light of the place: a gray stand-in (figure.js, a chapter's things) keeps its shape and its colors and is lit like everything else in the room.
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
/** What a thing is made of: material.userData.skin = one of these. Painted and roughened by a formula in the thing's own metres, so it goes along when the thing changes its size or its color (dough that browns, a loaf that gets smaller). No pictures. */
export const SKINS = ["", "bread", "basket", "wood", "clay", "linen", "stone", "wool", "plaster"];
const SKIN = `
float n3(vec3 p) { return vnoise(p.xz + p.y * vec2(.71, 1.37)) * .5 + vnoise(p.zy * 1.13 + p.x * vec2(1.21, .43)) * .5; }
/* → rgb = what the color is multiplied by, a = how high it stands (metres) */
vec4 skin(vec3 p, vec3 no, vec3 col) {
    if (uSkin == 1) { float lum = dot(col, vec3(.3, .55, .15)), done = smoothstep(.40, .20, lum), top = smoothstep(-.1, .8, no.y), a = n3(p * 26.), b = n3(p * 75. + 3.), c = n3(p * 190.); float crust = clamp(.35 * top + 1.1 * (a - .42) + .55 * (b - .5), 0., 1.), bl = smoothstep(.62, .78, b) * top, fl = smoothstep(.55, .80, n3(p * 44. + 9.)) * top;
        vec3 m = mix(vec3(1.28, 1.24, 1.14), vec3(.70, .55, .40), crust); m = mix(m, vec3(.34, .24, .18), bl * .75); m = mix(m, vec3(1.7, 1.9, 2.3), fl * .30); m = mix(m, vec3(1.12, 1.02, .88), (1. - top) * .5); return vec4(mix(vec3(.94) + .12 * a, m, done), (.0045 * a + .0022 * b * (1. + bl) + .0006 * c) * (.55 + .45 * done)); }
    if (uSkin == 2) { float r = length(p.xz), rows = (abs(no.y) > .7 ? r : p.y) * 62., k = floor(rows), a = atan(p.z, p.x) * 17. + k * 3.14159, w = sin(a), f = fract(rows), over = .5 + .5 * w * sin(f * 3.14159); return vec4(vec3(.52 + .72 * over) * (.86 + .28 * vnoise(vec2(k * 3.1, a * .4))) * mix(vec3(1.), vec3(1.08, .96, .78), vnoise(vec2(k, k * 7.))), .0052 * over); }
    if (uSkin == 3) { float g = vnoise(vec2(p.x + p.z, p.y * .06) * 210.) * .6 + vnoise(vec2(p.x - p.z, p.y * .05) * 520.) * .4; return vec4(vec3(.66 + .62 * g) * mix(vec3(1.), vec3(1.1, .95, .8), g), .0012 * g); }
    if (uSkin == 4) { float t = vnoise(vec2(p.y * 480., atan(p.z, p.x) * 1.5)), a = n3(p * 22.); return vec4(vec3(.74 + .34 * a + .16 * t) * mix(vec3(1.), vec3(1.12, .92, .8), a), .0007 * t + .0012 * a); }
    if (uSkin == 5) { float w = sin(p.x * 1500.) * sin(p.z * 1500. + p.y * 1500.), s = n3(p * 16.); return vec4(vec3(.86 + .22 * s + .05 * w), .006 * s + .0002 * w); }
    if (uSkin == 6) { float a = n3(p * 60.), b = n3(p * 210.), pit = smoothstep(.70, .82, n3(p * 130. + 5.)); return vec4(vec3(.76 + .32 * a + .14 * b - .28 * pit), .0010 * a + .0004 * b - .0012 * pit); }
    if (uSkin == 7) { float a = n3(p * 420.), f = n3(p * 13.); return vec4(vec3(.72 + .30 * a + .22 * f), .0009 * a + .010 * f); }
    if (uSkin == 8) { float a = n3(p * .9), b = n3(p * 3.7), c = n3(p * 17.); return vec4(vec3(.60 + .42 * a + .26 * b + .10 * c) * mix(vec3(1.), vec3(1.08, .97, .84), b), .05 * b + .010 * c); }          // (walls and roofs, a house wide)
    return vec4(1., 1., 1., 0.);
}`;
const V = `varying vec3 vW, vN, vI, vO, vNo; varying float vD; void main() { mat4 M = modelMatrix; vI = vec3(1.); vO = position; vNo = normal;
#ifdef USE_INSTANCING
    M = M * instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
    vI = instanceColor;
#endif
#ifdef USE_COLOR
    vI *= color;          /* (stripes woven into a blanket: blankets.js) */
#endif
    vec4 w = M * vec4(position, 1.); vW = w.xyz; vN = mat3(M) * normal; vec4 m = viewMatrix * w; vD = -m.z; gl_Position = projectionMatrix * m; }`;
const F = `precision highp float; ${COMMON} uniform vec3 uCol; uniform float uSee, uRaw; uniform int uSkin; uniform vec4 uPr[6]; uniform vec2 uSeen; varying vec3 vW, vN, vI, vO, vNo; varying float vD;${SKIN}
void main() { vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float g = vnoise(vW.xz * 34. + vW.y * 27.) * .5 + vnoise(vW.xy * 90. + vW.z * 61.) * .5; vec3 alb = uCol * vI, N; if (uSkin == 0) { alb *= .86 + .28 * g; N = normalize(n + (g - .5) * .16); } else { vec4 k = skin(vO, normalize(vNo), uCol * vI); alb *= k.rgb; k.a *= smoothstep(6., 1.2, vD); vec3 dx = dFdx(vW), dy = dFdy(vW), r1 = cross(dy, n), r2 = cross(n, dx); float d = dot(dx, r1); vec3 gr = (dFdx(k.a) * r1 + dFdy(k.a) * r2) * sign(d); N = normalize(abs(d) * n - clamp(gr, -abs(d) * 1.1, abs(d) * 1.1)); } vec3 n2 = N * N; vec4 pr = n2.x * uPr[N.x > 0. ? 0 : 1] + n2.y * uPr[N.y > 0. ? 2 : 3] + n2.z * uPr[N.z > 0. ? 4 : 5]; vec3 L = around(N) * pr.x * 1.2 + uGlow * pr.y * .6 + (uLampC[0] * pr.z + uLampC[1] * pr.w) * .3 + uFill * .7;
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
    obj.traverse(o => { if (!o.isMesh || o.userData.place || o.userData.thing || o.material.isShaderMaterial) return; const a = o.material; let m = M.get(a); if (!m) { m = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, side: a.side, transparent: !!a.transparent, depthWrite: a.depthWrite, vertexColors: !!a.vertexColors, defines, uniforms: { ...U, ...u, uCol: { value: a.isMeshBasicMaterial ? a.color.clone() : a.color.clone().multiplyScalar(0.62) }, uSkin: { value: Math.max(0, SKINS.indexOf(a.userData.skin || "")) }, uSee: { value: a.opacity ?? 1 }, uRaw: { value: a.isMeshBasicMaterial ? 1 : 0 } } }); m.color = a.color.clone(); m.opacity = a.opacity ?? 1; /* (a thing may go on changing its color: bread, wheat) */ M.set(a, m); a.dispose(); } o.material = m; o.userData.depth = D; if (!o.castShadow) o.userData.noShadow = true; });
    return { obj, u, light(place, h = 0.1) { for (const m of M.values()) { m.uniforms.uCol.value.copy(m.color).multiplyScalar(m.uniforms.uRaw.value ? 1 : 0.62); m.uniforms.uSee.value = m.opacity; } if (obj.userData.litAt) P.copy(obj.userData.litAt); else { obj.getWorldPosition(P); P.y += h; } lit(u, place, P); }, dispose() { D.dispose(); for (const m of M.values()) m.dispose(); } };
}
/** Some of a baked place as things of their own (a bowl that is lifted, a bundle that is opened): boxes = { bowl: [[x0, y0, z0], [x1, y1, z1]], … } in the place's own metres. Its light stays the one it was baked in. */
export function cutOut(mesh, boxes) {
    const g = mesh.geometry, pos = g.attributes.pos4, I = g.index.array, out = {}, rest = [], names = Object.keys(boxes), got = names.map(() => []), S = 1000, on = (v, [a, b]) => { const x = pos.getX(v) / S, y = pos.getY(v) / S, z = pos.getZ(v) / S; return x >= a[0] && x <= b[0] && y >= a[1] && y <= b[1] && z >= a[2] && z <= b[2]; };
    for (let i = 0; i < I.length; i += 3) { const k = names.findIndex(n => on(I[i], boxes[n]) && on(I[i + 1], boxes[n]) && on(I[i + 2], boxes[n])); (k < 0 ? rest : got[k]).push(I[i], I[i + 1], I[i + 2]); }
    names.forEach((n, k) => { const h = new THREE.BufferGeometry(); for (const a in g.attributes) h.setAttribute(a, g.attributes[a]); h.setIndex(new THREE.BufferAttribute(new I.constructor(got[k]), 1)); h.boundingSphere = g.boundingSphere; const m = new THREE.Mesh(h, mesh.material); m.frustumCulled = false; m.userData.place = true; m.name = n; out[n] = m; });
    g.setIndex(new THREE.BufferAttribute(new I.constructor(rest), 1)); return out;
}
