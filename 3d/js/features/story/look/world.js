// A PLACE: one mesh whose corners know what they're made of, one picture with the baked light in layers (sky, glow, two lamps), one book of painted surfaces shared by
// every place. Made by 3d/blender/story/world.py. `place.at(point)` says how the light lies there, for people walking through.
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
import { twoInOne } from "./person.js";
const TYPES = { int16: Int16Array, int8: Int8Array, uint16: Uint16Array, uint8: Uint8Array, uint32: Uint32Array, float32: Float32Array };
const VERT = `attribute vec4 pos4, nrm4, col4; varying vec3 vW, vN, vC; varying vec2 vL; varying float vD; flat varying int vK;
void main() { vec4 w = modelMatrix * vec4(pos4.xyz / 1000., 1.); vW = w.xyz; vN = mat3(modelMatrix) * nrm4.xyz; vC = col4.rgb; vK = int(pos4.w + .5); vL = vec2(uv.x, 1. - uv.y); vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const FRAG = `precision highp float; precision highp sampler2DArray; ${COMMON}
uniform sampler2DArray surfC, surfN; uniform sampler2D lightMap; uniform vec4 uTop; uniform float uLampFit; varying vec3 vW, vN, vC; varying vec2 vL; varying float vD; flat varying int vK;
void main() {
    vec3 n = normalize(vN), a = abs(n); vec3 T, B; vec2 p; if (a.y > max(a.x, a.z)) { p = vW.xz; T = vec3(1, 0, 0); B = vec3(0, 0, -1); p.y = -p.y; } else if (a.x > a.z) { p = vec2(-sign(n.x) * vW.z, vW.y); T = vec3(0, 0, -sign(n.x)); B = vec3(0, 1, 0); } else { p = vec2(sign(n.z) * vW.x, vW.y); T = vec3(sign(n.z), 0, 0); B = vec3(0, 1, 0); }
    if (vK == 2 && a.y <= max(a.x, a.z)) { /* posts stand: the grain runs up them */ vec2 e = abs(vec2(dFdx(vW.y), dFdy(vW.y))); }
    vec2 q = p * .5; vec4 tc = texture(surfC, vec3(q, float(vK))), tn = texture(surfN, vec3(q, float(vK))); vec3 alb = tc.rgb * tc.rgb * (tc.rgb * .3 + .7) * vC * vC * 1.35; float cav = tc.a;
    /* big slow stains, so two metres never look like the next two */
    float big = vnoise(p * .55 + 7.) * .6 + vnoise(p * 1.7) * .4; alb *= .80 + .40 * big; float foot = smoothstep(.55, .0, vW.y + .25 * (vnoise(p * 2.3) - .5)) * step(a.y, .6); alb = mix(alb, alb * vec3(.62, .60, .56), foot * .7);
    vec3 t = tn.xyz * 2. - 1.; vec3 N = normalize(T * t.x + B * t.y + n * max(t.z, .25)); vec4 m = texture2D(lightMap, vL); vec4 l = m * m * uTop; vec3 V = normalize(cameraPosition - vW); float gloss = tn.a;
    vec3 fo = folk(vW, n); l.rg *= fo.x; vec3 L = around(N) * l.r * 1.05 * mix(.62, 1.06, cav), S = vec3(0.); { float d0 = max(dot(n, uGlowDir) * .5 + .5, .15), d = max(dot(N, uGlowDir) * .5 + .5, 0.); L += uGlow * l.g * min(d / d0, 1.8) * mix(.7, 1.05, cav); }
    { float sh = keyShade(vW, n) * fo.y, d = dot(N, uKeyDir); L += uKey * smoothstep(-.02, 1., d) * step(0., dot(n, uKeyDir) + .02) * sh * mix(.72, 1.04, cav); vec3 h = normalize(uKeyDir + V); S += uKey * pow(max(dot(N, h), 0.), mix(8., 70., gloss)) * gloss * .22 * sh; }
    for (int i = 0; i < 2; i++) { vec3 r = uLampP[i].xyz - vW; float D = length(r); r /= D; float d0 = max(dot(n, r), .12), d = max(dot(N, r), 0.), dir = clamp(D < 6. ? 1. : 0., 0., 1.), sh = i == 0 ? mix(.22, 1., lampShade(vW, n) * fo.z) : 1.; vec3 k = uLampC[i] * (i == 0 ? l.b : l.a) * uLampFit; L += k * mix(.5, 1.05, cav) * mix(1., clamp(d / d0, .25, 1.7), .8) * sh; S += k * pow(max(dot(N, normalize(r + V)), 0.), mix(8., 60., gloss)) * gloss * .8 * sh; }
    for (int i = 2; i < 4; i++) { vec3 r = uLampP[i].xyz - vW; float D = length(r), R = uLampP[i].w; if (D > R * 2.) continue; r /= D; L += uLampC[i] * smoothstep(-.05, 1., dot(N, r)) / (1. + D * D * 1.6) * smoothstep(R * 2., R * .3, D) * l.r * 1.6; }
    vec3 c = alb * L + S; c = haze(c, vW, vD); gl_FragColor = vec4(develop(c), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain;
}`;
let book = null;
/** the painted surfaces, once for all places */
export async function surfaces(url, size = 1) {
    const one = async u => { const t = await twoInOne(u, size), w = t.image.width, n = t.image.height / w, a = new THREE.DataArrayTexture(t.image.data, w, w, n); a.wrapS = a.wrapT = THREE.RepeatWrapping; a.minFilter = THREE.LinearMipmapLinearFilter; a.magFilter = THREE.LinearFilter; a.generateMipmaps = true; a.anisotropy = 4; a.needsUpdate = true; return a; };
    return book || (book = Promise.all([one(url + "_c"), one(url + "_n")]).then(([c, n]) => ({ c, n, dispose() { c.dispose(); n.dispose(); book = null; } })));
}
export async function loadPlace(url, surf, { defines, light = 1 } = {}) {
    const [b, bk, lm] = await Promise.all([fetch(url + ".set").then(r => r.arrayBuffer()), surf, twoInOne(url + "_l", light)]), n = new DataView(b).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), base = 8 + n, arr = k => { const [o, len, ty] = meta.buf[k]; return new TYPES[ty](b, base + o, len).slice(); };
    const g = new THREE.BufferGeometry(); g.setAttribute("pos4", new THREE.BufferAttribute(arr("pos"), 4)); g.setAttribute("nrm4", new THREE.BufferAttribute(arr("nrm"), 4, true)); g.setAttribute("uv", new THREE.BufferAttribute(arr("uv"), 2, true)); g.setAttribute("col4", new THREE.BufferAttribute(arr("col"), 4, true)); g.setIndex(new THREE.BufferAttribute(arr("idx"), 1)); g.attributes.position = g.attributes.pos4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: { ...defines }, uniforms: { ...U, surfC: { value: bk.c }, surfN: { value: bk.n }, lightMap: { value: lm }, uTop: { value: new THREE.Vector4(...meta.top) }, uLampFit: { value: .62 } } }), mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.userData.place = true;
    const P = meta.probes, pr = arr("probes"), out = Array.from({ length: 6 }, () => new THREE.Vector4());
    return { meta, mesh, lamps: meta.lamps, dispose() { g.dispose(); mat.dispose(); lm.dispose(); mesh.removeFromParent(); },
        /** six directions (+x −x +y −y +z −z) × (sky, glow, lamp 1, lamp 2) at a point */
        at(p, to = out) {
            const f = [p.x, p.y, p.z].map((v, i) => Math.min(P.n[i] - 1.001, Math.max(0, (v - P.lo[i]) / (P.hi[i] - P.lo[i]) * (P.n[i] - 1)))), i0 = f.map(Math.floor), t = f.map((v, i) => v - i0[i]); for (let d = 0; d < 6; d++) { let s = [0, 0, 0, 0]; for (let c = 0; c < 8; c++) { const a = c & 1, b = c >> 1 & 1, e = c >> 2, w = (a ? t[0] : 1 - t[0]) * (b ? t[1] : 1 - t[1]) * (e ? t[2] : 1 - t[2]), j = (((i0[0] + a) * P.n[1] + i0[1] + b) * P.n[2] + i0[2] + e) * 6 + d; for (let k = 0; k < 4; k++) s[k] += w * pr[j * 4 + k]; } to[d].set(...s); } return to;
        } };
}
