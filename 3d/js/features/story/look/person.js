// A PERSON: one mesh, one skeleton, one pair of pictures. Made by 3d/blender/story/person.py.
//   const p = await loadPerson("story/people/first"); scene.add(p.obj); p.pose… ; p.face… ; p.update(dt)
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
import { picture } from "./pack.js";
const TYPES = { int16: Int16Array, int8: Int8Array, uint16: Uint16Array, uint8: Uint8Array };
export const SLOTS = ["skin", "main", "second", "linen", "leather", "hair", "eye", "fixed"];

const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute vec4 pos4; attribute vec4 nrm4; attribute vec4 dn4; varying vec3 vW, vN; varying vec4 vDn; varying mat3 vM; varying vec2 vUv; varying float vD; flat varying int vSlot; flat varying float vMir; uniform float uFloor;
void main() {
    vec3 transformed = pos4.xyz / 15000.; vSlot = int(pos4.w + .5); vMir = nrm4.w; vUv = uv;
    #include <skinbase_vertex>
    mat4 sm = bindMatrixInverse * (skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW) * bindMatrix; vec4 w = modelMatrix * sm * vec4(transformed, 1.); mat3 m = mat3(modelMatrix) * mat3(sm);
    if (vSlot >= 1 && vSlot <= 3) { float under = uFloor + .012 - w.y; if (under > 0.) { vec2 o = w.xz - modelMatrix[3].xz; w.xz += normalize(o + 1e-4) * under * .55; w.y = uFloor + .012 + .02 * fract(under * 7.); } }   /* cloth lies down on the ground, it doesn't go through */
    vM = m; vN = m * (nrm4.xyz + dn4.xyz); vDn = dn4; vW = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
precision highp float; ${COMMON}
uniform sampler2D mapC, mapN; uniform vec3 uTint[8]; uniform float uWet; uniform vec4 uPr[6]; uniform vec2 uSeen; varying vec3 vW, vN; varying vec4 vDn; varying mat3 vM; varying vec2 vUv; varying float vD; flat varying int vSlot; flat varying float vMir;
void main() {
    vec4 tc = texture2D(mapC, vUv), tn = texture2D(mapN, vUv); vec3 alb = tc.rgb * tc.rgb * (tc.rgb * .3 + .7); float ao = tc.a, gloss = tn.a; bool skin = vSlot == 0, eye = vSlot == 6, cloth = vSlot >= 1 && vSlot <= 3;
    alb *= uTint[vSlot]; if (eye) ao = 1. - vDn.w; vec3 N = normalize(vN); if (abs(vMir) > .5) { vec3 t = tn.xyz * 2. - 1.; t.x *= sign(vMir); N = normalize(vM * (t + vDn.xyz)); }
    if (cloth && !gl_FrontFacing) { ao *= .55; alb *= .62; }          /* the inside of a sleeve is dark */
    vec3 V = normalize(cameraPosition - vW); if (!gl_FrontFacing && !skin && !eye && dot(N, V) < -.05) N = -N;      /* the inside of a cloth; a fold no wider than a thread keeps its light */
    float nv = clamp(dot(N, V), 0., 1.);
    vec3 aoc = pow(vec3(max(ao, .02)), skin ? vec3(.75, 1.05, 1.15) : vec3(.95, 1.02, 1.05)); vec3 n2 = N * N; vec4 pr = n2.x * uPr[N.x > 0. ? 0 : 1] + n2.y * uPr[N.y > 0. ? 2 : 3] + n2.z * uPr[N.z > 0. ? 4 : 5]; vec3 sky0 = around(N); sky0 = (sky0 - uGlow * pow(max(dot(N, uGlowDir) * .5 + .5, 0.), 3.)) * pr.x * 1.25 + uGlow * pr.y; vec3 L = (sky0 + (uLampC[0] * pr.z + uLampC[1] * pr.w) * .30 + uFill * (.35 + .65 * nv)) * aoc, S = vec3(0.);
    float bump = (vnoise(vUv * vec2(520., 260.)) - .5) * .10; float pw = mix(12., 90., gloss * gloss), sk = mix(.02, .22, gloss); if (eye) { pw = 260.; sk = 1.4; }
    /* the far light */
    { float d = dot(N, uKeyDir), sh = keyShade(vW, normalize(vN)) * smoothstep(.0, .55, ao + .25); vec3 k; if (skin) k = vec3(smoothstep(-.32, .95, d + bump), smoothstep(-.12, .98, d + bump), smoothstep(-.06, 1., d + bump)); else k = vec3(smoothstep(-.12, 1., d + bump)); k = mix(k * k, k, .55); L += uKey * k * sh; vec3 h = normalize(uKeyDir + V); S += uKey * pow(max(dot(N, h), 0.), pw) * sk * sh * step(0., d); }
    for (int i = 0; i < 4; i++) { vec3 q = uLampP[i].xyz - vW; float r = length(q), R = uLampP[i].w; if (r > R * 2.) continue; q /= r; float at = 1. / (1. + r * r * 1.6) * smoothstep(R * 2., R * .3, r), d = dot(N, q), sh = i == 0 ? lampShade(vW, normalize(vN)) * uSeen.x : i == 1 ? uSeen.y : 1.; sh *= smoothstep(0., .5, ao + .25);
        vec3 k = skin ? vec3(smoothstep(-.38, .95, d + bump), smoothstep(-.16, .98, d + bump), smoothstep(-.08, 1., d + bump)) : vec3(smoothstep(-.15, 1., d + bump)); L += uLampC[i] * k * at * sh; S += uLampC[i] * pow(max(dot(N, normalize(q + V)), 0.), pw) * sk * at * sh; }
    { float y = dot(L, vec3(.3, .55, .15)); if (skin) L = mix(vec3(y), L, .74) / (1. + .34 * y); else L /= 1. + .16 * y; }      /* the eye gets used to a lamp: a lit face keeps its shape and its own colour */
    if (cloth) { float f = pow(1. - nv, 3.); L += sky0 * f * .6 * ao; }
    vec3 c = alb * L + S * (eye ? 1. : ao); if (skin) { float f = pow(1. - nv, 4.); c += sky0 * f * .16 * ao; } if (eye) c += sky0 * (.012 + .10 * pow(1. - nv, 3.)) * ao;
    c = haze(c, vW, vD); gl_FragColor = vec4(develop(c), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain;
}`;
export function personMaterial(c, n, tints = {}, defines = {}) {
    const t = SLOTS.map(s => new THREE.Color(tints[s] || "#ffffff")); if (tints) for (const i of [1, 2, 3, 4]) { const c = t[i], l = c.r * .3 + c.g * .59 + c.b * .11; c.lerp(new THREE.Color(l, l, l), .12).multiplyScalar(1.7); }          // (the cloth's own picture is a tone round .8)
    return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, defines: { ...defines }, uniforms: { ...U, mapC: { value: c }, mapN: { value: n }, uTint: { value: t }, uWet: { value: 0 }, uFloor: { value: 0 }, uPr: { value: Array.from({ length: 6 }, (_, i) => new THREE.Vector4(i === 2 ? .95 : i === 3 ? .5 : .75, .4, 0, 0)) }, uSeen: { value: new THREE.Vector2(1, 1) } } });
}
export async function readPerson(url) {
    const b = await (await fetch(url + ".person")).arrayBuffer(), n = new DataView(b).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), base = 8 + n, arr = k => { const [o, len, ty] = meta.buf[k]; return new TYPES[ty](b, base + o, len); };
    const g = new THREE.BufferGeometry(), at = (name, k, size, norm) => g.setAttribute(name, new THREE.BufferAttribute(arr(k).slice(), size, norm)); at("pos4", "pos", 4, false); at("nrm4", "nrm", 4, true); at("uv", "uv", 2, true); at("skinIndex", "bi", 4, false); at("skinWeight", "bw", 4, true); g.setAttribute("dn4", new THREE.BufferAttribute(new Int8Array(meta.n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(arr("idx").slice(), 1));
    g.attributes.position = g.attributes.pos4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .85, 0), 1.3); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1.8, 1));
    const mv = {}; for (const k in meta.buf) if (k.startsWith("m_")) mv[k.slice(2)] = { i: arr(k), d: arr("d_" + k.slice(2)) };
    return { meta, g, mv };
}
/** mesh: "" (close), "_m" (a phone), "_s" (far away: no hands to speak of, a face that only blinks); they wear the same pictures */
export async function loadPerson(url, { size = 1, tints, defines, mesh = "", plain = false, shadow = false } = {}) {
    const [{ meta, g, mv }, c, n, sh] = await Promise.all([readPerson(url + mesh), picture(url + "_c", { size, plain }), picture(url + "_n", { size, plain }), shadow && mesh !== "_s" ? readPerson(url + "_s") : null]); const p = new Person(meta, g, mv, personMaterial(c, n, { ...meta.tints, ...tints }, defines)); p.maps = [c, n]; if (sh) { const m = p.caster = new THREE.SkinnedMesh(sh.g, p.mesh.material); m.bind(p.mesh.skeleton, new THREE.Matrix4()); m.boundingSphere = sh.g.boundingSphere; m.visible = false; m.userData.caster = p.mesh; p.obj.add(m); } const U_ = p.mesh.material.uniforms; ["mapC", "mapN"].forEach((k, i) => { const t = p.maps[i]; if (t.userData.better) t.userData.better.then(b => { if (!b) return; if (p.gone) return b.dispose(); U_[k].value = b; p.maps[i] = b; t.dispose(); }); }); return p;
}
const _p = new THREE.Vector3();
export class Person {
    constructor(meta, g, mv, mat) {
        this.meta = meta; this.g = g; this.mv = mv; const B = this.bones = {}, list = meta.bones.map(([name, par, at]) => { const b = new THREE.Bone(); b.name = name; b.userData.at = new THREE.Vector3(...at).multiplyScalar(.01); B[name] = b; return b; });
        meta.bones.forEach(([name, par], i) => { const b = list[i]; b.position.copy(b.userData.at); if (par >= 0) { b.position.sub(list[par].userData.at); list[par].add(b); } b.userData.rest = b.position.clone(); });
        this.obj = new THREE.Group(); this.mesh = new THREE.SkinnedMesh(g, mat); this.mesh.frustumCulled = true; this.obj.add(this.mesh); this.mesh.add(list[0]); this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(list), new THREE.Matrix4()); this.mesh.computeBoundingSphere = () => {}; this.mesh.boundingSphere = g.boundingSphere;
    }
    /** how the light of the place lies where they stand (place.at), and whether the lamps see them */
    lightAt(place, dt = 1, h = 1.1) {
        const u = this.mesh.material.uniforms, p = _p.copy(this.obj.position); p.y += h; const q = place.at(p), k = this.lit ? 1 - Math.exp(-dt * 5) : 1; this.lit = true; for (let i = 0; i < 6; i++) u.uPr.value[i].lerp(q[i], k);
        for (let i = 0; i < 2; i++) { const l = U.uLampP.value[i], d2 = (l.x - p.x) ** 2 + (l.y - p.y) ** 2 + (l.z - p.z) ** 2; let m = 0; for (const e of q) m = Math.max(m, i ? e.w : e.z); const s = Math.min(1, Math.max(0, m * Math.max(d2, .4) * 1.6 - .25)); u.uSeen.value.setComponent(i, u.uSeen.value.getComponent(i) + (s - u.uSeen.value.getComponent(i)) * k); }
    }
    dispose() { this.gone = true; this.g.dispose(); if (this.caster) this.caster.geometry.dispose(); this.mesh.material.dispose(); this.mesh.skeleton.dispose(); (this.maps || []).forEach(t => t.dispose()); this.obj.removeFromParent(); }
}
