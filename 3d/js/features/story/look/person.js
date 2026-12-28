// A PERSON: one mesh, one skeleton, one pair of pictures. Made by 3d/blender/story/person.py.
//   const p = await loadPerson("story/people/first"); scene.add(p.obj); p.pose… ; p.face… ; p.update(dt)
import { ask, need } from "../net.js";
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
import { picture, follow } from "./pack.js";
const TYPES = { int16: Int16Array, int8: Int8Array, uint16: Uint16Array, uint8: Uint8Array };
export const SLOTS = ["skin", "main", "second", "linen", "leather", "hair", "eye", "fixed"];

const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute vec4 pos4; attribute vec4 nrm4; attribute vec4 dn4; varying vec3 vW, vN; varying vec4 vDn; varying mat3 vM; varying vec2 vUv; varying float vD; flat varying int vSlot; flat varying float vMir; uniform float uFloor;
/* A BODY'S OWN SHADOW, worked out corner by corner: how high it stands round itself in 8 directions (blender/story/shade.py), against where the light comes from */
attribute vec4 hz0, hz1; varying vec4 vSelf; uniform vec4 uLampP[4]; uniform vec3 uKeyDir; uniform mat3 uFilm;
float hzAt(int i) { i = i & 7; return i < 4 ? hz0[i] : hz1[i - 4]; }
float hzSee(vec3 l, vec3 n, vec3 t, vec3 b, float s) { float el = clamp(dot(l, n), -1., 1.), a = atan(dot(l, b), dot(l, t)) * 1.2732395, f = floor(a); int i = int(f) + 8; float h = mix(hzAt(i), hzAt(i + 1), a - f); return mix(1., smoothstep(h - s, h + s, el), clamp(h * 7., 0., 1.)); }
void main() {
    vec3 transformed = pos4.xyz / 15000.; vSlot = int(pos4.w + .5); vMir = nrm4.w; vUv = uv;
    #include <skinbase_vertex>
    mat4 sm = bindMatrixInverse * (skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW) * bindMatrix; vec4 w = modelMatrix * sm * vec4(transformed, 1.); mat3 m = mat3(modelMatrix) * mat3(sm);
    if (vSlot >= 1 && vSlot <= 3) { float under = uFloor + .012 - w.y; if (under > 0.) { vec2 o = w.xz - modelMatrix[3].xz; w.xz += normalize(o + 1e-4) * under * .55; w.y = uFloor + .012 + .02 * fract(under * 7.); } }   /* cloth lies down on the ground, it doesn't go through */
    { vec3 n = normalize(nrm4.xyz), u = abs(nrm4.y) < .8937 ? vec3(0., 1., 0.) : vec3(1., 0., 0.), t = normalize(cross(u, n)), b = cross(n, t); mat3 im = transpose(m); vSelf.x = hzSee(normalize(im * uKeyDir), n, t, b, .16); for (int i = 0; i < 3; i++) vSelf[i + 1] = uLampP[i].y < -50. ? 1. : hzSee(normalize(im * (uFilm * (uLampP[i].xyz - w.xyz))), n, t, b, .22); }
    vM = m; vN = m * (nrm4.xyz + dn4.xyz); vDn = dn4; vW = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
precision highp float; ${COMMON}
uniform sampler2D mapC, mapN; uniform vec3 uTint[8]; uniform float uWet; uniform vec4 uPr[6]; uniform vec2 uSeen; uniform mat3 uFilm; uniform float uDeep; uniform vec4 uEye; varying vec4 vSelf; varying vec3 vW, vN; varying vec4 vDn; varying mat3 vM; varying vec2 vUv; varying float vD; flat varying int vSlot; flat varying float vMir;
void main() {
    vec4 tc = texture2D(mapC, vUv), tn = texture2D(mapN, vUv); vec3 alb = tc.rgb * tc.rgb * (tc.rgb * .3 + .7); float ao = tc.a, gloss = dot(tn.xyz * 2. - 1., tn.xyz * 2. - 1.) > .1 ? tn.a : .04, matt = smoothstep(.02, .14, gloss); bool skin = vSlot == 0, eye = vSlot == 6, cloth = vSlot >= 1 && vSlot <= 3;
    alb *= uTint[vSlot]; if (eye) ao = 1. - vDn.w; else if (cloth && vMir == 0.) ao *= 1. - vDn.w; vec3 N = normalize(vN); if (abs(vMir) > .5) { vec3 t = tn.xyz * 2. - 1.; t.x *= sign(vMir); if (dot(t, t) > .1) N = normalize(vM * (t + vDn.xyz)); }
    if (cloth && !gl_FrontFacing) { ao *= .55; alb *= .62; }          /* the inside of a sleeve is dark */
    vec3 V = normalize(cameraPosition - vW); if (!gl_FrontFacing && !skin && !eye && dot(N, V) < -.05) N = -N;      /* the inside of a cloth; a fold no wider than a thread keeps its light */
    vec2 ey = vec2(0.); float iris = 0., er = 9.; vec3 Nc = N; if (eye) { ey = ((vUv - uEye.xy) / uEye.zw - .5) * vec2(4.6, -4.6); er = length(ey); iris = 1. - smoothstep(.93, 1.05, er); alb *= mix(vec3(.74, .66, .62), vec3(1.25), iris); alb *= 1. - .55 * iris * smoothstep(.72, .98, er); Nc = normalize(N + vM * vec3(ey, 0.) * .42 * smoothstep(1.35, .8, er)); }      /* the white of an eye is never white; the iris has a dark rim */
    float nv = clamp(dot(N, V), 0., 1.);
    vec3 aoc = pow(vec3(max(ao, .02)), skin ? vec3(.75, 1.05, 1.15) : vec3(.95, 1.02, 1.05)); vec3 n2 = N * N; vec4 pr = n2.x * uPr[N.x > 0. ? 0 : 1] + n2.y * uPr[N.y > 0. ? 2 : 3] + n2.z * uPr[N.z > 0. ? 4 : 5]; vec3 sky0 = around(N); sky0 = (sky0 - uGlow * pow(max(dot(N, uGlowDir) * .5 + .5, 0.), 3.)) * pr.x * 1.25 + uGlow * pr.y; vec3 L = (sky0 + (uLampC[0] * pr.z + uLampC[1] * pr.w) * mix(.30, .06, uDeep) + uFill * mix(1., .35, uDeep) * (.35 + .65 * nv)) * aoc, S = vec3(0.);
    float bump = (vnoise(vUv * vec2(520., 260.)) - .5) * .10; float pw = mix(12., 90., gloss * gloss), sk = mix(.02, .22, gloss); if (eye) { pw = 260.; sk = 1.4; }
    /* the far light */
    { float d = dot(N, uKeyDir), sh = keyShade(vW, normalize(vN)) * smoothstep(.0, .55, ao + .25) * vSelf.x; vec3 k; if (skin) k = vec3(smoothstep(-.32, .95, d + bump), smoothstep(-.12, .98, d + bump), smoothstep(-.06, 1., d + bump)); else k = vec3(smoothstep(-.12, 1., d + bump)); k = mix(k * k, k, .55); L += uKey * k * sh; vec3 h = normalize(uKeyDir + V); S += uKey * pow(max(dot(N, h), 0.), pw) * sk * sh * step(0., d); }
    for (int i = 0; i < 4; i++) { vec3 q = uLampP[i].xyz - vW; float r = length(q), R = uLampP[i].w; if (r > R * 2.) continue; q = uFilm * q / r; float at = 1. / (1. + r * r * 1.6) * smoothstep(R * 2., R * .3, r), d = dot(N, q), sh = i == 0 ? lampShade(vW, normalize(vN)) * uSeen.x : i == 1 ? uSeen.y : 1.; sh *= smoothstep(0., .5, ao + .25) * (i == 0 ? vSelf.y : i == 1 ? vSelf.z : i == 2 ? vSelf.w : 1.);
        vec3 k = skin ? vec3(smoothstep(-.38, .95, d + bump), smoothstep(-.16, .98, d + bump), smoothstep(-.08, 1., d + bump)) : vec3(smoothstep(-.15, 1., d + bump)); L += uLampC[i] * k * at * sh; S += uLampC[i] * pow(max(dot(N, normalize(q + V)), 0.), pw) * sk * at * sh; }
    { float y = dot(L, vec3(.3, .55, .15)); if (skin) L = mix(vec3(y), L, .74) / (1. + mix(.34, .13, uDeep) * y); else L /= 1. + .16 * y; }      /* the eye gets used to a lamp: a lit face keeps its shape and its own colour */
    if (cloth) { float f = pow(1. - nv, 3.); L += sky0 * f * .6 * ao; }
    vec3 c = alb * L + S * (eye ? 1. : ao * matt);          /* (hair is dull: its gloss is nearly none) */ if (skin) { float f = pow(1. - nv, 4.); c += sky0 * f * .16 * ao * matt; } if (eye) c += sky0 * (.012 + .10 * pow(1. - nv, 3.)) * ao;
    if (eye) for (int i = 0; i < 2; i++) { vec3 q = uFilm * (uLampP[i].xyz - vW); float D = length(q); q /= D; float at = 1. / (1. + D * D * 1.6), see = .25 + .75 * (i == 0 ? vSelf.y : vSelf.z); vec2 l2 = (transpose(vM) * q).xy;      /* it lights up on the side away from the lamp, and has one catch-light */
        c += alb * uLampC[i] * at * see * iris * smoothstep(.36, .60, er) * smoothstep(.0, .9, dot(ey, -normalize(l2 + vec2(0., .001)))) * 1.1; c += uLampC[i] * min(at * 3., .75) * see * smoothstep(.985, .993, dot(Nc, normalize(q + V))) * smoothstep(1.12, .9, er) * 1.4; }
    c = haze(c, vW, vD); gl_FragColor = vec4(develop(c), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain;
}`;
export function personMaterial(c, n, tints = {}, defines = {}) {
    const t = SLOTS.map(s => new THREE.Color(tints[s] || "#ffffff")); if (tints) for (const i of [1, 2, 3, 4]) { const c = t[i], l = c.r * .3 + c.g * .59 + c.b * .11; c.lerp(new THREE.Color(l, l, l), .12).multiplyScalar(1.7); }          // (the cloth's own picture is a tone round .8)
    return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, defines: { ...defines }, uniforms: { ...U, mapC: { value: c }, mapN: { value: n }, uTint: { value: t }, uWet: { value: 0 }, uFloor: { value: 0 }, uPr: { value: Array.from({ length: 6 }, (_, i) => new THREE.Vector4(i === 2 ? .95 : i === 3 ? .5 : .75, .4, 0, 0)) }, uSeen: { value: new THREE.Vector2(1, 1) }, uFilm: { value: new THREE.Matrix3() }, uDeep: { value: .6 }, uEye: { value: new THREE.Vector4(-9, -9, 1, 1) } } });
}
export async function readPerson(url) {
    const b = await (await need(url + ".person")).arrayBuffer(), n = new DataView(b).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), base = 8 + n, arr = k => { const [o, len, ty] = meta.buf[k]; return new TYPES[ty](b, base + o, len); };
    const g = new THREE.BufferGeometry(), at = (name, k, size, norm) => g.setAttribute(name, new THREE.BufferAttribute(arr(k).slice(), size, norm)); at("pos4", "pos", 4, false); at("nrm4", "nrm", 4, true); at("uv", "uv", 2, true); at("skinIndex", "bi", 4, false); at("skinWeight", "bw", 4, true); g.setAttribute("dn4", new THREE.BufferAttribute(new Int8Array(meta.n * 4), 4, true)); { const h = new THREE.InterleavedBuffer(meta.buf.hz ? arr("hz").slice() : new Uint8Array(meta.n * 8), 8); g.setAttribute("hz0", new THREE.InterleavedBufferAttribute(h, 4, 0, true)); g.setAttribute("hz1", new THREE.InterleavedBufferAttribute(h, 4, 4, true)); } g.setIndex(new THREE.BufferAttribute(arr("idx").slice(), 1));
    g.attributes.position = g.attributes.pos4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .85, 0), 1.3); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1.8, 1));
    const mv = {}; for (const k in meta.buf) if (k.startsWith("m_")) mv[k.slice(2)] = { i: arr(k), d: arr("d_" + k.slice(2)) };
    if (meta.tops) g.userData.tops = Object.keys(meta.tops).map(k => ({ ...meta.tops[k], d: arr("g_" + k).slice() })); return { meta, g, mv };
}
/** mesh: "" (close), "_m" (a phone), "_s" (far away: no hands to speak of, a face that only blinks); they wear the same pictures */
export async function loadPerson(url, { size = 1, tints, defines, mesh = "", plain = false, shadow = false } = {}) {
    const [{ meta, g, mv }, c, n, sh] = await Promise.all([readPerson(url + mesh), picture(url + "_c", { size, plain }), picture(url + "_n", { size, plain, late: true }), shadow && mesh !== "_s" ? readPerson(url + (shadow === true ? "_s" : shadow)) : null]); const p = new Person(meta, g, mv, personMaterial(c, n, { ...meta.tints, ...tints }, defines)); p.maps = [c, n]; p.lapsAt = plain ? null : url.replace(/hand$/, "").replace(/([^/]+)$/, "laps/$1") + (mesh === "" ? "_c" : ""); if (sh) { p.shMeta = sh.meta; const m = p.caster = new THREE.SkinnedMesh(sh.g, p.mesh.material); m.bind(p.mesh.skeleton, new THREE.Matrix4()); m.boundingSphere = sh.g.boundingSphere; m.visible = false; m.userData.caster = p.mesh; p.obj.add(m); } const U_ = p.mesh.material.uniforms; ["mapC", "mapN"].forEach((k, i) => { follow(p.maps[i], () => p.gone, b => { U_[k].value = b; p.maps[i] = b; }); }); if (meta.laps) p.wear(null); if (meta.headcloth) p.head(null); return p;
}
const _p = new THREE.Vector3(), _h = new THREE.Vector3(), _a = new THREE.Vector3(), _c = new THREE.Vector3(), _x = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), D2R = Math.PI / 180;
export const FILM = { side: 66, high: 26, face: 68, near: 26 };
export class Person {
    constructor(meta, g, mv, mat) {
        this.meta = meta; this.g = g; this.mv = mv; const B = this.bones = {}, list = meta.bones.map(([name, par, at]) => { const b = new THREE.Bone(); b.name = name; b.userData.at = new THREE.Vector3(...at).multiplyScalar(.01); B[name] = b; return b; });
        meta.bones.forEach(([name, par], i) => { const b = list[i]; b.position.copy(b.userData.at); if (par >= 0) { b.position.sub(list[par].userData.at); list[par].add(b); } b.userData.rest = b.position.clone(); });
        if (meta.eyeUV) mat.uniforms.uEye.value.set(...meta.eyeUV); else if (meta.rects && meta.rects.eye) { const r = meta.rects.eye; mat.uniforms.uEye.value.set(.5 + (r[0] + 3) / 2048, (r[1] + 3) / 1024, (r[2] - r[0] - 6) / 2048, (r[3] - r[1] - 6) / 1024); } this.obj = new THREE.Group(); this.mesh = new THREE.SkinnedMesh(g, mat); this.mesh.frustumCulled = true; this.obj.add(this.mesh); this.mesh.add(list[0]); this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(list), new THREE.Matrix4()); this.mesh.computeBoundingSphere = () => {}; this.mesh.boundingSphere = g.boundingSphere;
    }
    /** head("cloth"): the white cloth tied at the nape, for the sun; head(null): their own hair (that's how everybody begins). What isn't worn shrinks to one point inside the head: no other file, no other draw */
    head(what) {
        const on = what === "cloth"; if (!this.meta.headcloth || this.cloth === on) return this; this.cloth = on;
        for (const [g, m] of [[this.g, this.meta], [this.caster && this.caster.geometry, this.shMeta]]) {
            if (!g || !m || !m.headcloth) continue; const P = g.attributes.pos4, H = g.userData.heads || (g.userData.heads = {}), c = [0, m.J.eye[1] + 1, m.J.eye[2] - 3].map(x => Math.round(x * m.q)), set = (k, show) => { const [a, n] = m.parts[k], b = H[k] || (H[k] = P.array.slice(a * 4, (a + n) * 4)); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) P.array[(a + i) * 4 + j] = show ? b[i * 4 + j] : c[j]; };
            for (const k of m.headcloth.on) set(k, on); for (const k of m.headcloth.off) set(k, !on); P.needsUpdate = true;
        }
        return this;
    }
    /** THE ROBE OF WHOEVER SITS OR KNEELS (blender/story/lap.py): fetched once, when somebody first goes down, or ahead of time with person(id, { laps: true }) */
    laps() { return this._laps || (this._laps = !this.lapsAt || !this.meta.laps ? Promise.resolve(null) : ask(this.lapsAt + ".laps").then(r => r.ok ? r.arrayBuffer() : null, () => null).then(b => { if (!b || this.gone) return null; const n = new DataView(b).getUint32(4, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), arr = k => { const [o, len, ty] = m.buf[k]; return new TYPES[ty](b, 8 + n + o, len).slice(); }, A = {}; for (const [name, k, size, norm] of [["pos4", "pos", 4, false], ["nrm4", "nrm", 4, true], ["uv", "uv", 2, true], ["skinIndex", "bi", 4, false], ["skinWeight", "bw", 4, true], ["dn4", "open", 4, true]]) A[name] = new THREE.BufferAttribute(arr(k), size, norm); const h = new THREE.InterleavedBuffer(arr("hz"), 8), idx = arr("idx"), list = this.mesh.skeleton.bones, out = {};
        for (const pose in m.poses) { const P = m.poses[pose], g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setAttribute("hz0", new THREE.InterleavedBufferAttribute(h, 4, 0, true)); g.setAttribute("hz1", new THREE.InterleavedBufferAttribute(h, 4, 4, true)); g.attributes.position = g.attributes.pos4; g.setIndex(new THREE.BufferAttribute(idx.slice(P.at, P.at + P.n), 1)); g.boundingSphere = this.g.boundingSphere; g.boundingBox = this.g.boundingBox; const inv = this.mesh.skeleton.boneInverses.map((q, i) => P.bind[list[i].name] ? new THREE.Matrix4().fromArray(P.bind[list[i].name]).invert() : q.clone()), o = new THREE.SkinnedMesh(g, this.mesh.material); o.bind(new THREE.Skeleton(list, inv), new THREE.Matrix4()); o.boundingSphere = g.boundingSphere; o.computeBoundingSphere = () => {}; o.visible = false; o.name = pose; o.userData.short = P.short; this.obj.add(o); out[pose] = o; } return this.robes = out; })); }
    /** which one is on (null = the skirt of somebody who stands). → is it on? */
    wear(pose) {
        const o = this.robes && this.robes[pose] || null; if (o === (this.robe || null) && this.dressed) return !!o; this.dressed = true; if (this.robe) this.robe.visible = false; this.robe = o; if (o) o.visible = true;
        for (const [g, m] of [[this.g, this.meta], [this.caster && this.caster.geometry, this.shMeta]]) {
            if (!g || !m || !m.parts.skirt) continue; const u = g.userData, P = g.attributes.pos4; if (!u.full) { u.full = g.index; const [a, n] = m.parts.skirt, I = u.full.array, bare = []; for (let i = 0; i < I.length; i += 3) if (!(I[i] >= a && I[i] < a + n)) bare.push(I[i], I[i + 1], I[i + 2]); u.bare = new THREE.BufferAttribute(new I.constructor(bare), 1); { const feet = Object.keys(m.parts).filter(k => /^(foot|shoe)/.test(k)).map(k => m.parts[k]), top = m.q * m.k * 15, hid = []; for (let i = 0; i < bare.length; i += 3) { const v0 = bare[i]; if (!(feet.some(([f, c]) => v0 >= f && v0 < f + c) && Math.max(P.getY(v0), P.getY(bare[i + 1]), P.getY(bare[i + 2])) > top)) hid.push(v0, bare[i + 1], bare[i + 2]); } u.toes = new THREE.BufferAttribute(new I.constructor(hid), 1); }          /* on the heels only the feet look out */
                /* a bare leg goes on up to the knee, but thinner: the robe lies close there */ { const feet = Object.keys(m.parts).filter(k => /^(foot|shoe)/.test(k)).map(k => m.parts[k]), I0 = u.full.array, keep = []; let hem = 1e9; for (let i = a; i < a + n; i++) hem = Math.min(hem, P.getY(i)); hem += m.q * m.k * 4; for (let i = 0; i < I0.length; i += 3) { const v0 = I0[i]; if (!(feet.some(([f, c]) => v0 >= f && v0 < f + c) && Math.min(P.getY(v0), P.getY(I0[i + 1]), P.getY(I0[i + 2])) > hem)) keep.push(v0, I0[i + 1], I0[i + 2]); } u.full = new THREE.BufferAttribute(new I0.constructor(keep), 1); }          /* (who stands: the leg ends a hand above the hem, or a knee looks through the cloth) */ u.leg = []; const K = m.J.knee, N = m.J.ankle; for (const k in m.parts) if (/^(foot|shoe)/.test(k)) { const [f, c] = m.parts[k]; for (let i = f; i < f + c; i++) { const x = P.getX(i) / m.q, y = P.getY(i) / m.q, z = P.getZ(i) / m.q, t = Math.min(1, Math.max(0, (y - K[1] + 27 * m.k) / (13 * m.k))); if (t <= 0) continue; const q = (y - N[1]) / (K[1] - N[1]), cx = Math.sign(x) * (N[0] + (K[0] - N[0]) * q), cz = N[2] + (K[2] - N[2]) * q, w = t * t * (3 - 2 * t); u.leg.push([i, P.getX(i), P.getZ(i), (cx - x) * w * m.q, (cz - z) * w * m.q]); } } }
            g.setIndex(!o ? u.full : (pose === "heels" || pose === "wide") && !o.userData.short ? u.toes : u.bare); const thin = o ? pose === "floor" || o.userData.short ? .22 : .74 : 0; for (const [i, x0, z0, dx, dz] of u.leg) { P.setX(i, Math.round(x0 + dx * thin)); P.setZ(i, Math.round(z0 + dz * thin)); } P.needsUpdate = true; }
        return !!o;
    }
    /** THE BLOUSE OVER ARMS THAT ARE HELD SOMEWHERE (blender/story/tops.py): it has fallen, for real, over arms held forward, high and straight up. How near each arm is to each of those says how much of each; call it when the arms are where they are */
    tops() {
        const T = this.g.userData.tops; if (!T) return; const B = this.bones, W = this.tw || (this.tw = { L: new Float32Array(T.length), R: new Float32Array(T.length), old: null }), inv = _m.copy(B.chest.matrixWorld).invert(); let far = 0;
        for (const s of ["L", "R"]) { const g = s === "L" ? 1 : -1; _p.setFromMatrixPosition(B["arm" + s].matrixWorld).applyMatrix4(inv); _h.setFromMatrixPosition(B["fore" + s].matrixWorld).applyMatrix4(inv); _a.setFromMatrixPosition(B["hand" + s].matrixWorld).applyMatrix4(inv); _c.copy(_h).sub(_p).normalize(); _x.copy(_a).sub(_h).normalize(); _c.x *= g; _x.x *= g;
            const near = (a, f) => { const d = (_c.x - a[0]) ** 2 + (_c.y - a[1]) ** 2 + (_c.z - a[2]) ** 2 + .45 * ((_x.x - f[0]) ** 2 + (_x.y - f[1]) ** 2 + (_x.z - f[2]) ** 2); return 1 / (d * d + .0004); }, r = this.tr || (this.tr = (() => { const at = n => B[n].userData.at, d = (a, b) => at(b).clone().sub(at(a)).normalize().toArray(); return [d("armL", "foreL"), d("foreL", "handL")]; })()); let sum = near(...r); const w = T.map(t => { const q = near(t.arm, t.fore); sum += q; return q; }); w.forEach((q, i) => { const n = q / sum; if (W.old) far = Math.max(far, Math.abs(n - W.old[s][i])); W[s][i] = n; }); }
        if (W.old && far < .006) return; W.old = { L: W.L.slice(), R: W.R.slice() };
        for (const [g, m] of [[this.g, this.meta], [this.caster && this.caster.geometry, this.shMeta]]) {
            const T = g && g.userData.tops; if (!T) continue; const [i0, n] = m.parts.gown, P = g.attributes.pos4, N = g.attributes.dn4, p = P.array, a = N.array, k = m.q / 100, u = g.userData, b = u.flat || (u.flat = p.slice(i0 * 4, (i0 + n) * 4)), K = T.length;
            for (let i = 0; i < n; i++) { const w = b[i * 4] > 0 ? W.L : W.R, j = i * 6, o = (i0 + i) * 4; let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0; for (let q = 0; q < K; q++) { const d = T[q].d, v = w[q]; x += d[j] * v; y += d[j + 1] * v; z += d[j + 2] * v; nx += d[j + 3] * v; ny += d[j + 4] * v; nz += d[j + 5] * v; } p[o] = b[i * 4] + x * k; p[o + 1] = b[i * 4 + 1] + y * k; p[o + 2] = b[i * 4 + 2] + z * k; a[o] = Math.max(-127, Math.min(127, nx * 1.27)); a[o + 1] = Math.max(-127, Math.min(127, ny * 1.27)); a[o + 2] = Math.max(-127, Math.min(127, nz * 1.27)); }
            P.needsUpdate = N.needsUpdate = true;          // (no ranges: the face writes into the same two)
        }
    }
    /** as a cameraman would: the lamp that matters most to them is swung round them until it stands at least FILM.side degrees off the lens and FILM.high up. Only for people; the room keeps its true lamp. Call it once a frame, before drawing */
    film(cam) {
        const M = this.mesh.material.uniforms.uFilm.value; if (this.plainLight) return M.identity(); const h = _h.setFromMatrixPosition(this.bones.head.matrixWorld); let best = -1, k = 0; for (let i = 0; i < 4; i++) { const l = U.uLampP.value[i], C = U.uLampC.value[i], s = (C.r + C.g + C.b) / (1 + ((l.x - h.x) ** 2 + (l.y - h.y) ** 2 + (l.z - h.z) ** 2) * 1.6); if (s > k) { k = s; best = i; } }
        if (best < 0) return M.identity(); const l = U.uLampP.value[best]; _a.set(l.x, l.y, l.z).sub(h).normalize(); _c.setFromMatrixPosition(cam.matrixWorld).sub(h); let t = Math.atan2(_a.x, _a.z) - Math.atan2(_c.x, _c.z); t = Math.atan2(Math.sin(t), Math.cos(t)); if (!this.fs || Math.abs(t) > 12 * D2R) this.fs = t < 0 ? -1 : 1;      // (it keeps its side when the lamp is right behind the lens)
        _x.set(0, 0, 1).transformDirection(this.bones.head.matrixWorld); const F = Math.atan2(_x.x, _x.z) - Math.atan2(_c.x, _c.z); let A = Math.max(Math.abs(t), FILM.side * D2R) * this.fs; const off = Math.atan2(Math.sin(A - F), Math.cos(A - F));
        if (Math.abs(off) > FILM.face * D2R) { A -= off - Math.sign(off) * FILM.face * D2R; A = Math.max(Math.abs(A), FILM.near * D2R) * this.fs; }      /* a face that looks away from the lamp keeps some of it */ const now = A - t, cut = !this.fAt || this.fAt.distanceToSquared(cam.position) > .16; (this.fAt || (this.fAt = new THREE.Vector3())).copy(cam.position); this.ft = cut ? now : this.ft + (now - this.ft) * .07;      // (a cut may jump; else the light glides)
        const up = Math.max(0, FILM.high * D2R - Math.asin(_a.y)); _q.setFromAxisAngle(UP, this.ft); _a.applyQuaternion(_q); _x.set(-_a.z, 0, _a.x).normalize(); M.setFromMatrix4(_m.makeRotationFromQuaternion(_q2.setFromAxisAngle(_x, up).multiply(_q)));
    }
    /** a shot that is lit by hand (the way in): the old, even light */
    plain() { this.plainLight = true; this.mesh.material.uniforms.uDeep.value = 0; this.mesh.material.uniforms.uFilm.value.identity(); return this; }
    /** how the light of the place lies where they stand (place.at), and whether the lamps see them */
    lightAt(place, dt = 1, h = 1.1) {
        const u = this.mesh.material.uniforms, p = _p.copy(this.obj.position); p.y += h; const q = place.at(p), k = this.lit ? 1 - Math.exp(-dt * 5) : 1; this.lit = true; for (let i = 0; i < 6; i++) u.uPr.value[i].lerp(q[i], k);
        for (let i = 0; i < 2; i++) { const l = U.uLampP.value[i], d2 = (l.x - p.x) ** 2 + (l.y - p.y) ** 2 + (l.z - p.z) ** 2; let m = 0; for (const e of q) m = Math.max(m, i ? e.w : e.z); const s = Math.min(1, Math.max(0, m * Math.max(d2, .4) * 1.6 - .25)); u.uSeen.value.setComponent(i, u.uSeen.value.getComponent(i) + (s - u.uSeen.value.getComponent(i)) * k); }
    }
    dispose() { this.gone = true; this.g.dispose(); if (this.robes) for (const k in this.robes) { this.robes[k].geometry.dispose(); this.robes[k].skeleton.dispose(); } if (this.caster) this.caster.geometry.dispose(); this.mesh.material.dispose(); this.mesh.skeleton.dispose(); (this.maps || []).forEach(t => t.dispose()); this.obj.removeFromParent(); }
}
