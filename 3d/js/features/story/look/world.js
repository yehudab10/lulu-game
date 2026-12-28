// A PLACE: one mesh whose corners know what they're made of, one picture with the baked light in layers (sky, glow, two lamps), one book of painted surfaces shared by
// every place. Made by 3d/blender/story/world.py. `place.at(point)` says how the light lies there, for people walking through.
import { need } from "../net.js";
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
import { picture, follow } from "./pack.js";
const TYPES = { int16: Int16Array, int8: Int8Array, uint16: Uint16Array, uint8: Uint8Array, uint32: Uint32Array, float32: Float32Array };
const VERT = `attribute vec4 pos4, nrm4, col4; varying vec3 vW, vN; varying vec4 vC; varying vec2 vL; varying float vD; flat varying int vK;
void main() { vec4 w = modelMatrix * vec4(pos4.xyz / 1000., 1.); vW = w.xyz; vN = mat3(modelMatrix) * nrm4.xyz; vC = col4; vK = int(pos4.w + .5); vL = vec2(uv.x, 1. - uv.y); vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const FRAG = `precision highp float; precision highp sampler2DArray; ${COMMON}
uniform sampler2DArray surfC, surfN; varying vec3 vW, vN; varying vec4 vC; varying float vD; flat varying int vK;
#ifdef THING
uniform vec4 uPr[6]; uniform vec2 uSeen; varying vec3 vP, vNp;
#else
uniform sampler2D lightMap; uniform vec4 uTop; uniform float uLampFit; uniform vec2 uFall; varying vec2 vL;
#endif
void main() {
    vec3 n = normalize(vN), T, B; vec2 p;
#ifdef THING
    vec3 a = abs(vNp); p = (a.y > max(a.x, a.z) ? vP.xz : a.x > a.z ? vP.zy : vP.xy) * 3.; T = normalize(cross(n, vec3(.21, .9, .37))); B = cross(n, T);
#else
    vec3 a = abs(n); if (a.y > max(a.x, a.z)) { p = vec2(vW.x, -vW.z); T = vec3(1, 0, 0); B = vec3(0, 0, -1); } else if (a.x > a.z) { p = vec2(-sign(n.x) * vW.z, vW.y); T = vec3(0, 0, -sign(n.x)); B = vec3(0, 1, 0); } else { p = vec2(sign(n.z) * vW.x, vW.y); T = vec3(sign(n.z), 0, 0); B = vec3(0, 1, 0); }
    if (vK == 2) { vec3 g = vC.a < .25 ? vec3(1, 0, 0) : vC.a < .75 ? vec3(0, 1, 0) : vec3(0, 0, 1); if (abs(dot(B, g)) > .7) { p = p.yx; vec3 s = T; T = B; B = s; } }                 /* the grain runs the length of the beam */
#endif
    vec2 q = p * .5; vec4 tc = texture(surfC, vec3(q, float(vK))), tn = texture(surfN, vec3(q, float(vK))); vec3 alb = tc.rgb * tc.rgb * (tc.rgb * .3 + .7) * vC.rgb * vC.rgb * 1.35; float cav = tc.a, gloss = tn.a; vec3 t = tn.xyz * 2. - 1.; t.xy *= vK == 1 ? .5 : .72; vec3 N = normalize(T * t.x + B * t.y + n * max(t.z, .25)), V = normalize(cameraPosition - vW), S = vec3(0.), L;
#ifdef THING
    vec3 n2 = N * N; vec4 pr = n2.x * uPr[N.x > 0. ? 0 : 1] + n2.y * uPr[N.y > 0. ? 2 : 3] + n2.z * uPr[N.z > 0. ? 4 : 5]; L = around(N) * pr.x * 1.2 + uGlow * pr.y * .6 + (uLampC[0] * pr.z + uLampC[1] * pr.w) * .3 + uFill * .7; L *= mix(.7, 1.05, cav);
    { float sh = keyShade(vW, n), d = dot(N, uKeyDir); L += uKey * smoothstep(-.05, 1., d) * sh; S += uKey * pow(max(dot(N, normalize(uKeyDir + V)), 0.), mix(8., 70., gloss)) * gloss * .22 * sh; }
    for (int i = 0; i < 4; i++) { vec3 r = uLampP[i].xyz - vW; float D = length(r), R = uLampP[i].w; if (D > R * 2.) continue; r /= D; vec3 k = uLampC[i] / (1. + D * D * 1.6) * smoothstep(R * 2., R * .3, D) * (i == 0 ? uSeen.x * lampShade(vW, n) : i == 1 ? uSeen.y : 1.); L += k * smoothstep(-.1, 1., dot(N, r)); S += k * pow(max(dot(N, normalize(r + V)), 0.), mix(8., 60., gloss)) * gloss * .8; }
#else
    /* big slow stains, so two metres never look like the next two */
    float big = vnoise(p * .55 + 7.) * .6 + vnoise(p * 1.7) * .4; alb *= .80 + .40 * big; float foot = smoothstep(.55, .0, vW.y + .25 * (vnoise(p * 2.3) - .5)) * step(a.y, .6); alb = mix(alb, alb * vec3(.62, .60, .56), foot * .7);
    vec4 m = texture2D(lightMap, vL), l = m * m * uTop; vec3 fo = folk(vW, n); l.rg *= fo.x; l.g *= uFall.y * smoothstep(uFall.x - .12, uFall.x + .75, vW.y + .10 * sin(vW.z * 3.1) + .05 * sin(vW.z * 9.7 + vW.x * 4.)); L = around(N) * l.r * 1.05 * mix(.62, 1.06, cav); { float d0 = max(dot(n, uGlowDir) * .5 + .5, .15), d = max(dot(N, uGlowDir) * .5 + .5, 0.); L += uGlow * l.g * min(d / d0, 1.8) * mix(.7, 1.05, cav); }
#ifdef SUN
    /* (the sun's own layer: baked, so a door's shadow is as sharp from the road as from a step away; only people are added as they walk) */
    { float d0 = max(dot(n, uKeyDir), .05), d = max(dot(N, uKeyDir), 0.), sh = keyShade(vW, n) * fo.y; vec3 k = uKey * l.b * mix(.16, 1., sh); L += k * mix(1., clamp(d / d0, .25, 2.6), .8) * mix(.72, 1.04, cav); S += k * pow(max(dot(N, normalize(uKeyDir + V)), 0.), mix(8., 70., gloss)) * gloss * .22; }
    for (int i = 1; i < 2; i++) {
#else
    { float sh = keyShade(vW, n) * fo.y, d = dot(N, uKeyDir); L += uKey * smoothstep(-.02, 1., d) * step(0., dot(n, uKeyDir) + .02) * sh * mix(.72, 1.04, cav); vec3 h = normalize(uKeyDir + V); S += uKey * pow(max(dot(N, h), 0.), mix(8., 70., gloss)) * gloss * .22 * sh; }
    for (int i = 0; i < 2; i++) {
#endif
    vec3 r = normalize(uLampP[i].xyz - vW); float d0 = max(dot(n, r), .16), d = max(dot(N, r), 0.), sh = i == 0 ? mix(.22, 1., lampShade(vW, n) * fo.z) : 1.; vec3 k = uLampC[i] * (i == 0 ? l.b : l.a) * uLampFit; L += k * mix(.6, 1.04, cav) * mix(1., clamp(d / d0, .4, 1.5), .7) * sh; S += k * pow(max(dot(N, normalize(r + V)), 0.), mix(8., 60., gloss)) * gloss * .8 * sh; }
    for (int i = 2; i < 4; i++) { vec3 r = uLampP[i].xyz - vW; float D = length(r), R = uLampP[i].w; if (D > R * 2.) continue; r /= D; L += uLampC[i] * smoothstep(-.05, 1., dot(N, r)) / (1. + D * D * 1.6) * smoothstep(R * 2., R * .3, D) * min(l.r * 1.6 + .25, 1.); }
#endif
#ifdef THING
    { float y = dot(L, vec3(.3, .55, .15)); L = mix(vec3(y), L, .8) / (1. + .25 * y); }
#endif
    vec3 c = haze(alb * L + S, vW, vD); gl_FragColor = vec4(develop(c), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain;
}`;
const TVERT = `attribute vec4 pos4, nrm4, col4; varying vec3 vW, vN, vP, vNp; varying vec4 vC; varying float vD; flat varying int vK; void main() { vP = pos4.xyz / 10000.; vNp = nrm4.xyz; vec4 w = modelMatrix * vec4(vP, 1.); vW = w.xyz; vN = mat3(modelMatrix) * nrm4.xyz; vC = col4; vK = int(pos4.w + .5); vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
/** things for hands (3d/blender/story/things.py): make("jug") → a mesh; hang it on a person with actor.hold("R", mesh) and it takes their light */
export async function loadThings(url, surf, { defines } = {}) {
    const [b, bk] = await Promise.all([need(url).then(r => r.arrayBuffer()), surf]), n = new DataView(b).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), G = {}, mats = new Map(), A = ([o, len, ty]) => new TYPES[ty](b, 8 + n + o, len).slice();
    const geo = id => { if (G[id]) return G[id]; const t = meta.things[id], g = G[id] = new THREE.BufferGeometry(); g.setAttribute("pos4", new THREE.BufferAttribute(A(t.pos), 4)); g.setAttribute("nrm4", new THREE.BufferAttribute(A(t.nrm), 4, true)); g.setAttribute("col4", new THREE.BufferAttribute(A(t.col), 4, true)); g.setIndex(new THREE.BufferAttribute(A(t.idx), 1)); g.attributes.position = g.attributes.pos4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), .4); return g; };
    return { names: Object.keys(meta.things), make(id, who) { const u = who && who.p.mesh.material.uniforms; if (!mats.has(who || 0)) mats.set(who || 0, new THREE.ShaderMaterial({ vertexShader: TVERT, fragmentShader: FRAG, side: THREE.DoubleSide, defines: { ...defines, THING: 1 }, uniforms: { ...U, surfC: { value: bk.c }, surfN: { value: bk.n }, uPr: u ? u.uPr : { value: Array.from({ length: 6 }, () => new THREE.Vector4(.7, .3, 0, 0)) }, uSeen: u ? u.uSeen : { value: new THREE.Vector2(1, 1) } } })); bk.use(mats.get(who || 0).uniforms); const m = new THREE.Mesh(geo(id), mats.get(who || 0)); m.userData.thing = true; m.name = id; if (id === "armful") { m.geometry = m.geometry.clone(); const n = m.geometry.index.count, one = n / 250; m.userData.grow = k => m.geometry.setDrawRange(0, Math.round(250 * Math.min(1, Math.max(0, k))) * one); } return m; }, dispose() { Object.values(G).forEach(g => g.dispose()); mats.forEach(m => m.dispose()); } };
}
let book = null, open = null;
/** the end of it: at once when they are there (whoever counts what is left counts now), else as soon as they come */
export const dropSurfaces = () => { if (open) open.dispose(); else if (book) book.then(b => b.dispose()); };
/** the painted surfaces, once for all places */
export async function surfaces(url, size = 1, plain = false) {
    const one = u => picture(u, { size, layers: 8, repeat: true, plain, late: u.endsWith("_n") });
    return book || (book = Promise.all([one(url + "_c"), one(url + "_n")]).then(([c, n]) => { const B = { c, n, users: new Set(), use(u) { B.users.add(u); u.surfC.value = B.c; u.surfN.value = B.n; }, dispose() { B.gone = true; B.c.dispose(); B.n.dispose(); B.users.clear(); book = open = null; } }; open = B; for (const [k, t] of [["c", c], ["n", n]]) follow(t, () => B.gone, b => { B[k] = b; B.users.forEach(u => B.use(u)); }); return B; }));
}
export async function loadPlace(url, surf, { defines, light = 1 } = {}) {
    const [b, bk, lm] = await Promise.all([need(url + ".set").then(r => r.arrayBuffer()), surf, picture(url + "_l", { size: light, plain: true })]), n = new DataView(b).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), base = 8 + n, arr = k => { const [o, len, ty] = meta.buf[k]; return new TYPES[ty](b, base + o, len).slice(); };
    const g = new THREE.BufferGeometry(); g.setAttribute("pos4", new THREE.BufferAttribute(arr("pos"), 4)); g.setAttribute("nrm4", new THREE.BufferAttribute(arr("nrm"), 4, true)); g.setAttribute("uv", new THREE.BufferAttribute(arr("uv"), 2, true)); g.setAttribute("col4", new THREE.BufferAttribute(arr("col"), 4, true)); g.setIndex(new THREE.BufferAttribute(arr("idx"), 1)); g.attributes.position = g.attributes.pos4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: { ...defines, ...(meta.sun ? { SUN: 1 } : {}) }, uniforms: { ...U, surfC: { value: bk.c }, surfN: { value: bk.n }, lightMap: { value: lm }, uTop: { value: new THREE.Vector4(...meta.top) }, uLampFit: { value: .62 } } }), _ = bk.use(mat.uniforms), mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.userData.place = true; if (meta.sun) mesh.userData.noShadow = true;
    const P = meta.probes, pr = arr("probes"), out = Array.from({ length: 6 }, () => new THREE.Vector4());
    return { meta, mesh, lamps: meta.lamps, dispose() { g.dispose(); mat.dispose(); lm.dispose(); mesh.removeFromParent(); },
        /** six directions (+x −x +y −y +z −z) × (sky, glow, lamp 1, lamp 2) at a point */
        at(p, to = out) {
            const f = [p.x, p.y, p.z].map((v, i) => Math.min(P.n[i] - 1.001, Math.max(0, (v - P.lo[i]) / (P.hi[i] - P.lo[i]) * (P.n[i] - 1)))), i0 = f.map(Math.floor), t = f.map((v, i) => v - i0[i]); for (let d = 0; d < 6; d++) { let s = [0, 0, 0, 0]; for (let c = 0; c < 8; c++) { const a = c & 1, b = c >> 1 & 1, e = c >> 2, w = (a ? t[0] : 1 - t[0]) * (b ? t[1] : 1 - t[1]) * (e ? t[2] : 1 - t[2]), j = (((i0[0] + a) * P.n[1] + i0[1] + b) * P.n[2] + i0[2] + e) * 6 + d; for (let k = 0; k < 4; k++) s[k] += w * pr[j * 4 + k]; } to[d].set(...s); } return to;
        } };
}
