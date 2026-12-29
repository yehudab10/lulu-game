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
attribute vec4 pos4; attribute vec4 nrm4; attribute vec4 dn4; varying vec3 vW, vN; varying vec4 vDn; varying mat3 vM; varying vec2 vUv; varying float vD; flat varying int vSlot; flat varying float vMir; varying vec3 vL; uniform float uFloor;
/* A BODY'S OWN SHADOW, worked out corner by corner: how high it stands round itself in 8 directions (blender/story/shade.py), against where the light comes from */
attribute vec4 hz0, hz1; varying vec4 vSelf; uniform vec4 uLampP[4]; uniform vec3 uKeyDir; uniform mat3 uFilm;
float hzAt(int i) { i = i & 7; return i < 4 ? hz0[i] : hz1[i - 4]; }
float hzSee(vec3 l, vec3 n, vec3 t, vec3 b, float s) { float el = clamp(dot(l, n), -1., 1.), a = atan(dot(l, b), dot(l, t)) * 1.2732395, f = floor(a); int i = int(f) + 8; float h = mix(hzAt(i), hzAt(i + 1), a - f); return mix(1., smoothstep(h - s, h + s, el), clamp(h * 7., 0., 1.)); }
void main() {
    vec3 transformed = pos4.xyz / 15000.; vL = transformed; vSlot = int(pos4.w + .5); vMir = nrm4.w; vUv = uv;
#ifdef STILL
    mat4 sm = mat4(1.); vec4 w = modelMatrix * vec4(transformed, 1.); mat3 m = mat3(modelMatrix);          /* (whoever's shape is worked out before it gets here: palm.js. How much of each light reaches a corner is worked out there, too) */
#else
    #include <skinbase_vertex>
    mat4 sm = bindMatrixInverse * (skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW) * bindMatrix; vec4 w = modelMatrix * sm * vec4(transformed, 1.); mat3 m = mat3(modelMatrix) * mat3(sm);
#endif
    if (vSlot >= 1 && vSlot <= 3) { float under = uFloor + .012 - w.y; if (under > 0.) { vec2 o = w.xz - modelMatrix[3].xz; w.xz += normalize(o + 1e-4) * under * .55; w.y = uFloor + .012 + .02 * fract(under * 7.); } }   /* cloth lies down on the ground, it doesn't go through */
#ifdef STILL
    vSelf = 1. - hz0;
#else
    { vec3 n = normalize(nrm4.xyz), u = abs(nrm4.y) < .8937 ? vec3(0., 1., 0.) : vec3(1., 0., 0.), t = normalize(cross(u, n)), b = cross(n, t); mat3 im = transpose(m); vSelf.x = hzSee(normalize(im * uKeyDir), n, t, b, .16); for (int i = 0; i < 3; i++) vSelf[i + 1] = uLampP[i].y < -50. ? 1. : hzSee(normalize(im * (uFilm * (uLampP[i].xyz - w.xyz))), n, t, b, .22); }
#endif
    vM = m; vN = m * (nrm4.xyz + dn4.xyz); vDn = dn4; vW = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
precision highp float; ${COMMON}
uniform sampler2D mapC, mapN; uniform vec3 uTint[8]; uniform float uBump, uWet, uSoak, uFlour, uOil, uTear; uniform vec4 uTearAt; uniform vec4 uStain, uHand; uniform vec4 uPr[6]; uniform vec2 uSeen; uniform mat3 uFilm; uniform float uDeep; uniform vec4 uEye; varying vec4 vSelf; varying vec3 vW, vN; varying vec4 vDn; varying mat3 vM; varying vec2 vUv; varying float vD; flat varying int vSlot; flat varying float vMir; varying vec3 vL; uniform vec4 uFace;
void main() {
    vec4 own = vSelf; vec3 nS = normalize(vN);
#ifdef OVER
    if (!gl_FrontFacing) { own = max(own, vec4(.62)); nS = -nS; }          /* (what hangs free has light on its inside too; how it shades itself was reckoned for the outside) */
#endif
    vec4 tc = texture2D(mapC, vUv), tn = texture2D(mapN, vUv);
#ifdef STILL
    float hN = tn.r, hX = texture2D(mapN, vUv + dFdx(vUv)).r - hN, hY = texture2D(mapN, vUv + dFdy(vUv)).r - hN; tc.a = tn.b; tn = vec4(.5, .5, 1., tn.g);
#endif
    vec3 alb = tc.rgb * tc.rgb * (tc.rgb * .3 + .7); float ao = tc.a, gloss = dot(tn.xyz * 2. - 1., tn.xyz * 2. - 1.) > .1 ? tn.a : .04, matt = smoothstep(.02, .14, gloss); bool skin = vSlot == 0, eye = vSlot == 6, cloth = vSlot >= 1 && vSlot <= 3;
    alb *= uTint[vSlot]; if (uFlour > 0. && !eye) {          /* flour, as it gets on somebody: the hair dusted unevenly, one cheek, the tip of the nose, four fingers across the forehead, both hands; the rest is himself */
        vec3 q = (vL - uFace.xyz) / uFace.w; float n1 = vnoise(vL.xy * 95. + vL.z * 40.) - .5, n2 = vnoise(vL.xz * 310. + vL.y * 200.) - .5, f = 0.;
        if (vSlot == 5 || skin && q.y > -.75) { float hair = vSlot == 5 ? 1. : smoothstep(.10, .04, dot(alb, vec3(.33))) * smoothstep(.10, .22, q.y + .4 * max(0., -q.z)); f = hair * smoothstep(-.10, .34, n1 * 1.3 + n2 * .35 + .30 * normalize(vN).y);
            float face = step(.12, q.z); f = max(f, face * .82 * smoothstep(.17, .07, length((q.xy - vec2(.27, -.27)) * vec2(1., .85)) + n1 * .07 + n2 * .05)); f = max(f, face * .85 * smoothstep(.085, .035, length(q.xy - vec2(.01, -.145)) + n2 * .03) * step(.40, q.z));
            for (int i = 0; i < 4; i++) { vec2 h = q.xy - vec2(-.26 + float(i) * .068, .17 + .022 * float(i * (3 - i))); h = vec2(h.x + h.y * (.55 - .12 * float(i)), max(abs(h.y) - .055, 0.)); f = max(f, face * (.42 + .5 * n1 - h.y * 1.2) * smoothstep(.040, .008, length(h) + n2 * .035 + n1 * .02)); } }
        else if (skin) f = smoothstep(.10, .85, .42 + n1 * 1.3 + n2 * .45 + .22 * normalize(vN).y) * .85;
        else f = smoothstep(.16, .74, .52 + .30 * normalize(vN).y + n1 * .85 + n2 * .22);
        f *= clamp(uFlour, 0., 1.); alb = mix(alb, vec3(.86, .79, .67), f * .92); gloss *= 1. - f; }          /* flour: thickest on what looks up */
    if (skin && (uStain.a > 0. || uOil > 0.)) { vec2 h = (vUv - uHand.xy) / uHand.zw; if (h.x > 0. && h.y > 0. && h.x < 1. && h.y < 1.) { float up = smoothstep(-.02, .30, h.y + (vnoise(vUv * vec2(120., 60.)) - .5) * .16), f = clamp(up * (.92 + (vnoise(vUv * vec2(90., 45.)) - .5) * .36 + (vnoise(vUv * vec2(520., 260.)) - .5) * .22) * uStain.a, 0., 1.); alb = mix(alb, uStain.rgb * (.55 + .9 * dot(tc.rgb, vec3(.33))), f); gloss = mix(gloss, .06, f * .8); gloss = max(gloss, up * uOil); } }          /* what sticks to working hands, up to the elbow */
    if (uWet > 0. && !eye) {          /* water out of a jug: the hair first, then the shoulders, then it runs down in stripes (wet()) */
        float dn = (uFace.y + .10 - vL.y) / (uFace.y * .95), st = vnoise(vec2(atan(vL.x, vL.z - uFace.z * .3) * 9., vL.y * 2.2)) * .55 + vnoise(vL.xy * 24. + vL.z * 17.) * .45, f = smoothstep(.0, .16, uWet * 1.8 - dn * 1.15 + (st - .50) * .60); alb *= mix(vec3(1.), skin ? vec3(.93, .90, .89) : vSlot == 5 ? vec3(.42) : vec3(.40, .42, .47), f); gloss = mix(gloss, skin || vSlot == 5 ? .62 : .34, f * (skin ? .55 + .45 * st : 1.)); matt = mix(matt, 1., f * (cloth ? .45 : 1.)); }
    if (uSoak > -90. && uSoak != 0. && !eye) {          /* wet up to there (metres, in the world): cloth goes dark and shines a little, hair and skin only shine; the edge has crept up unevenly */ float w = smoothstep(.05, -.05, vW.y - uSoak - (vnoise(vL.xz * 14. + vL.y * 3.) - .5) * .16); if (vSlot != 0) alb = mix(alb, alb * alb * .55 + alb * .22, w); gloss = mix(gloss, max(gloss, vSlot == 0 ? .30 : .42), w); matt = max(matt, w); }
    if (eye) ao = 1. - vDn.w; else if (cloth && vMir == 0.) ao *= 1. - vDn.w; vec3 N = normalize(vN); if (abs(vMir) > .5) { vec3 t = tn.xyz * 2. - 1.; t.x *= sign(vMir); if (dot(t, t) > .1) N = normalize(vM * (t + vDn.xyz)); }
    if (uTear > 0. && vSlot == 1 && vL.z > uTearAt.z) {          /* torn at the neck, by hand (tear()): a ragged slit from the edge down, opened a little; whole linen under it, never skin */
        float dy = (uTearAt.y - vL.y) / uTearAt.w, t = dy / max(uTear, .01), x = vL.x - uTearAt.x - (vnoise(vec2(vL.y * 46., 5.)) - .5) * .010 - (vnoise(vec2(vL.y * 130., 8.)) - .5) * .0036, sd = sign(x), w = .0104 * uTear * pow(clamp(1. - t, 0., 1.), .72) * (.85 + .30 * vnoise(vec2(vL.y * 120., 20. + sd))), e = w - abs(x);
        if (t < 1. && dy > -1.) {
            float in_ = smoothstep(-.0004, .0007, e), thread = smoothstep(.55, .80, vnoise(vec2(vL.y * 1500., sd * 7.))), fray = thread * smoothstep(.0034, .0, e) * in_ * .8, deep = smoothstep(.0, x > 0. ? .0085 : .0045, e);
            vec3 shirt = vec3(.56, .52, .44) * (.13 + .40 * deep) * mix(.60, 1., smoothstep(.0, .55, dy));          /* (linen that has been worn, in the shadow of the dress, darkest at the neck; never the color of skin) */
            float roll = (1. - in_) * smoothstep(-.0068, -.0006, e) * smoothstep(1., .75, t), back_ = (1. - in_) * smoothstep(-.0110, -.0068, e) * smoothstep(-.0050, -.0068, e) * smoothstep(1., .75, t);          /* the edge is folded a little outward: its inside is paler, and it throws a small shadow */
            alb = mix(alb * mix(1., x > 0. ? 1.22 : .86, roll) * (1. - .30 * back_) * (1. - .20 * thread * roll), shirt, in_ * (1. - fray)); alb *= 1. - .40 * smoothstep(.0009, .0, abs(e)); }
    }
#ifdef OVER
    if (cloth && !gl_FrontFacing) { ao = mix(ao, 1., .40) * .80; alb *= .82; }
#else
    if (cloth && !gl_FrontFacing) { ao *= .55; alb *= .62; }          /* the inside of a sleeve is dark */
#endif
    
#ifdef STILL
    if (vMir == 0.) { ao *= 1. - vDn.w; vec3 sx = dFdx(vW), sy = dFdy(vW), r1 = cross(sy, N), r2 = cross(N, sx); float dt = dot(sx, r1); vec3 g = sign(dt) * (hX * r1 + hY * r2) * uBump; N = normalize(abs(dt) * N - g * (gl_FrontFacing ? 1. : -1.)); nS = N; }
#endif
    vec3 V = normalize(cameraPosition - vW); if (!gl_FrontFacing && !skin && !eye && dot(N, V) < -.05) N = -N;      /* the inside of a cloth; a fold no wider than a thread keeps its light */
    vec2 ey = vec2(0.); float iris = 0., er = 9.; vec3 Nc = N; if (eye) { ey = ((vUv - uEye.xy) / uEye.zw - .5) * vec2(4.6, -4.6); er = length(ey); iris = 1. - smoothstep(.93, 1.05, er); alb *= mix(vec3(.74, .66, .62), vec3(1.25), iris); alb *= 1. - .55 * iris * smoothstep(.72, .98, er); Nc = normalize(N + vM * vec3(ey, 0.) * .42 * smoothstep(1.35, .8, er)); }      /* the white of an eye is never white; the iris has a dark rim */
    float nv = clamp(dot(N, V), 0., 1.);
    vec3 aoc = pow(vec3(max(ao, .02)), skin ? vec3(.75, 1.05, 1.15) : vec3(.95, 1.02, 1.05)); vec3 n2 = N * N; vec4 pr = n2.x * uPr[N.x > 0. ? 0 : 1] + n2.y * uPr[N.y > 0. ? 2 : 3] + n2.z * uPr[N.z > 0. ? 4 : 5]; vec3 sky0 = around(N); sky0 = (sky0 - uGlow * pow(max(dot(N, uGlowDir) * .5 + .5, 0.), 3.)) * pr.x * 1.25 + uGlow * pr.y; vec3 L = (sky0 + (uLampC[0] * pr.z + uLampC[1] * pr.w) * mix(.30, .06, uDeep) + uFill * mix(1., .35, uDeep) * (.35 + .65 * nv)) * aoc, S = vec3(0.);
    float bump = (vnoise(vUv * vec2(520., 260.)) - .5) * .10; float pw = mix(12., 90., gloss * gloss), sk = mix(.02, .22, gloss); if (eye) { pw = 260.; sk = 1.4; }
    /* the far light */
    { float d = dot(N, uKeyDir), sh = keyShade(vW, nS) * smoothstep(.0, .55, ao + .25) * own.x; vec3 k; if (skin) k = mix(vec3(smoothstep(-.12, .98, d + bump)), vec3(smoothstep(-.32, .95, d + bump), smoothstep(-.12, .98, d + bump), smoothstep(-.06, 1., d + bump)), matt);          /* (light goes red through skin, not through the hair on it) */ else k = vec3(smoothstep(-.12, 1., d + bump)); k = mix(k * k, k, .55); L += uKey * k * sh; vec3 h = normalize(uKeyDir + V); S += uKey * pow(max(dot(N, h), 0.), pw) * sk * sh * step(0., d); }
    for (int i = 0; i < 4; i++) { vec3 q = uLampP[i].xyz - vW; float r = length(q), R = uLampP[i].w; if (r > R * 2.) continue; q = uFilm * q / r; float at = 1. / (1. + r * r * 1.6) * smoothstep(R * 2., R * .3, r), d = dot(N, q), sh = i == 0 ? lampShade(vW, nS) * uSeen.x : i == 1 ? uSeen.y : 1.; sh *= smoothstep(0., .5, ao + .25) * (i == 0 ? own.y : i == 1 ? own.z : i == 2 ? own.w : 1.);
        vec3 k = skin ? mix(vec3(smoothstep(-.16, .98, d + bump)), vec3(smoothstep(-.38, .95, d + bump), smoothstep(-.16, .98, d + bump), smoothstep(-.08, 1., d + bump)), matt) : vec3(smoothstep(-.15, 1., d + bump)); L += uLampC[i] * k * at * sh; S += uLampC[i] * pow(max(dot(N, normalize(q + V)), 0.), pw) * sk * at * sh; }
    { float y = dot(L, vec3(.3, .55, .15)); if (skin) L = mix(vec3(y), L, .74) / (1. + mix(.34, .13, uDeep) * y); else L /= 1. + .16 * y; }      /* the eye gets used to a lamp: a lit face keeps its shape and its own colour */
    if (cloth) { float f = pow(1. - nv, 3.); L += sky0 * f * .6 * ao; }
    vec3 c = alb * L + S * (eye ? 1. : ao * matt);          /* (hair is dull: its gloss is nearly none) */ if (skin) { float f = pow(1. - nv, 4.); c += sky0 * f * .16 * ao * matt; } if (eye) c += sky0 * (.012 + .10 * pow(1. - nv, 3.)) * ao;
    if (eye) for (int i = 0; i < 2; i++) { vec3 q = uFilm * (uLampP[i].xyz - vW); float D = length(q); q /= D; float at = 1. / (1. + D * D * 1.6), see = .25 + .75 * (i == 0 ? own.y : own.z); vec2 l2 = (transpose(vM) * q).xy;      /* it lights up on the side away from the lamp, and has one catch-light */
        c += alb * uLampC[i] * at * see * iris * smoothstep(.36, .60, er) * smoothstep(.0, .9, dot(ey, -normalize(l2 + vec2(0., .001)))) * 1.1; c += uLampC[i] * min(at * 3., .75) * see * smoothstep(.985, .993, dot(Nc, normalize(q + V))) * smoothstep(1.12, .9, er) * 1.4; }
    c = haze(c, vW, vD); gl_FragColor = vec4(develop(c), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain;
}`;
export function personMaterial(c, n, tints = {}, defines = {}) {
    const t = SLOTS.map(s => new THREE.Color(tints[s] || "#ffffff")); if (tints) for (const i of [1, 2, 3, 4]) { const c = t[i], l = c.r * .3 + c.g * .59 + c.b * .11; c.lerp(new THREE.Color(l, l, l), .12).multiplyScalar(1.7); }          // (the cloth's own picture is a tone round .8)
    return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, defines: { ...defines }, uniforms: { ...U, mapC: { value: c }, mapN: { value: n }, uTint: { value: t }, uWet: { value: 0 }, uSoak: { value: 0 }, uBump: { value: .0016 }, uFlour: { value: 0 }, uOil: { value: 0 }, uTear: { value: 0 }, uTearAt: { value: new THREE.Vector4(0, 1.3, .04, .08) }, uFace: { value: new THREE.Vector4(0, 1.5, 0, .22) }, uStain: { value: new THREE.Vector4(0, 0, 0, 0) }, uHand: { value: new THREE.Vector4(0, 0, 1, 1) }, uFloor: { value: 0 }, uPr: { value: Array.from({ length: 6 }, (_, i) => new THREE.Vector4(i === 2 ? .95 : i === 3 ? .5 : .75, .4, 0, 0)) }, uSeen: { value: new THREE.Vector2(1, 1) }, uFilm: { value: new THREE.Matrix3() }, uDeep: { value: .6 }, uEye: { value: new THREE.Vector4(-9, -9, 1, 1) } } });
}
export async function readPerson(url) {
    const b = await (await need(url + ".person")).arrayBuffer(), n = new DataView(b).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), base = 8 + n, arr = k => { const [o, len, ty] = meta.buf[k]; return new TYPES[ty](b, base + o, len); };
    const g = new THREE.BufferGeometry(), at = (name, k, size, norm) => g.setAttribute(name, new THREE.BufferAttribute(arr(k).slice(), size, norm)); at("pos4", "pos", 4, false); at("nrm4", "nrm", 4, true); at("uv", "uv", 2, true); at("skinIndex", "bi", 4, false); at("skinWeight", "bw", 4, true); g.setAttribute("dn4", new THREE.BufferAttribute(new Int8Array(meta.n * 4), 4, true)); { const h = new THREE.InterleavedBuffer(meta.buf.hz ? arr("hz").slice() : new Uint8Array(meta.n * 8), 8); g.setAttribute("hz0", new THREE.InterleavedBufferAttribute(h, 4, 0, true)); g.setAttribute("hz1", new THREE.InterleavedBufferAttribute(h, 4, 4, true)); } g.setIndex(new THREE.BufferAttribute(arr("idx").slice(), 1));
    g.attributes.position = g.attributes.pos4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .85, 0), 1.3); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1.8, 1));
    const mv = {}; for (const k in meta.buf) if (k.startsWith("m_")) mv[k.slice(2)] = { i: arr(k), d: arr("d_" + k.slice(2)) };
    if (meta.buf.tuck_i) g.userData.tuck = { i: arr("tuck_i").slice(), p: arr("tuck_p").slice() }; if (meta.tops) g.userData.tops = Object.keys(meta.tops).map(k => ({ ...meta.tops[k], d: arr("g_" + k).slice() })); return { meta, g, mv };
}
/** mesh: "" (close), "_m" (a phone), "_s" (far away: no hands to speak of, a face that only blinks); they wear the same pictures */
export async function loadPerson(url, { size = 1, tints, defines, mesh = "", plain = false, shadow = false } = {}) {
    const [{ meta, g, mv }, c, n, sh] = await Promise.all([readPerson(url + mesh), picture(url + "_c", { size, plain }), picture(url + "_n", { size, plain, late: true }), shadow && mesh !== "_s" ? readPerson(url + (shadow === true ? "_s" : shadow)) : null]); const p = new Person(meta, g, mv, personMaterial(c, n, { ...meta.tints, ...tints }, defines)); p.maps = [c, n]; p.lapsAt = plain ? null : url.replace(/hand$/, "").replace(/([^/]+)$/, "laps/$1") + (mesh === "" ? "_c" : ""); if (sh) { p.shMeta = sh.meta; const m = p.caster = new THREE.SkinnedMesh(sh.g, p.mesh.material); m.bind(p.mesh.skeleton, new THREE.Matrix4()); m.boundingSphere = sh.g.boundingSphere; m.visible = false; m.userData.caster = p.mesh; p.obj.add(m); } const U_ = p.mesh.material.uniforms; ["mapC", "mapN"].forEach((k, i) => { follow(p.maps[i], () => p.gone, b => { U_[k].value = b; p.maps[i] = b; }); }); if (meta.laps) p.wear(null); if (meta.headcloth) p.head(null); return p;
}
const _p = new THREE.Vector3(), _h = new THREE.Vector3(), _a = new THREE.Vector3(), _c = new THREE.Vector3(), _x = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), D2R = Math.PI / 180;
export const FILM = { side: 66, high: 26, face: 68, near: 26 };
/** undyed wool with a little blue at the corners; dyed wool and a bronze clasp */
const OVER = { mantle: { second: "#a89f8c", linen: "#e6dfcd", leather: "#33507c" }, cloak: { second: "#6e4c36", leather: "#8a6030" }, /* the man from Athens: sea-green wool with a pale edge, no tassels */ himation: { second: "#3c6e69", linen: "#e4d6b0" } };
export class Person {
    constructor(meta, g, mv, mat) {
        this.meta = meta; this.g = g; this.mv = mv; const B = this.bones = {}, list = meta.bones.map(([name, par, at]) => { const b = new THREE.Bone(); b.name = name; b.userData.at = new THREE.Vector3(...at).multiplyScalar(.01); B[name] = b; return b; });
        meta.bones.forEach(([name, par], i) => { const b = list[i]; b.position.copy(b.userData.at); if (par >= 0) { b.position.sub(list[par].userData.at); list[par].add(b); } b.userData.rest = b.position.clone(); });
        if (meta.rects && meta.rects.hand) { const r = meta.rects.hand; mat.uniforms.uHand.value.set(.5 + r[0] / 2048, r[1] / 1024, (r[2] - r[0]) / 2048, (r[3] - r[1]) / 1024); } if (meta.eyeUV) mat.uniforms.uEye.value.set(...meta.eyeUV); else if (meta.rects && meta.rects.eye) { const r = meta.rects.eye; mat.uniforms.uEye.value.set(.5 + (r[0] + 3) / 2048, (r[1] + 3) / 1024, (r[2] - r[0] - 6) / 2048, (r[3] - r[1] - 6) / 1024); } this.obj = new THREE.Group(); this.mesh = new THREE.SkinnedMesh(g, mat); if (meta.J.eye) mat.uniforms.uFace.value.set(0, meta.J.eye[1] * .01, meta.J.eye[2] * .01, meta.H ? meta.H * .01 : .22 * meta.k); if (meta.stain) this.hands(...meta.stain); this.mesh.frustumCulled = true; this.obj.add(this.mesh); this.mesh.add(list[0]); this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(list), new THREE.Matrix4()); this.mesh.computeBoundingSphere = () => {}; this.mesh.boundingSphere = g.boundingSphere;
    }
    /** head("cloth"): the white cloth tied at the nape, for the sun; head(null): their own hair (that's how everybody begins). What isn't worn shrinks to one point inside the head: no other file, no other draw */
    head(what) {
        const on = what === "cloth"; if (!this.meta.headcloth || this.cloth === on) return this; this.cloth = on;
        for (const [g, m] of [[this.g, this.meta], [this.caster && this.caster.geometry, this.shMeta]]) {
            if (!g || !m || !m.headcloth) continue; const P = g.attributes.pos4, H = g.userData.heads || (g.userData.heads = {}), c = [0, m.J.eye[1] + 1, m.J.eye[2] - 3].map(x => Math.round(x * m.q)), set = (k, show) => { const [a, n] = m.parts[k], b = H[k] || (H[k] = P.array.slice(a * 4, (a + n) * 4)); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) P.array[(a + i) * 4 + j] = show ? b[i * 4 + j] : c[j]; };
            for (const k of m.headcloth.on) set(k, on); for (const k of m.headcloth.off) set(k, !on); const U = g.userData.tuck; if (U) { U.b || (U.b = Int16Array.from({ length: U.i.length * 3 }, (_, q) => P.array[U.i[q / 3 | 0] * 4 + q % 3])); U.i.forEach((v, n) => { for (let j = 0; j < 3; j++) P.array[v * 4 + j] = (on ? U.p : U.b)[n * 3 + j]; }); } P.needsUpdate = true;
        }
        return this;
    }
    /** her own cloth, but its inside is lit, too: a skirt that lies about after a fall (pose "seat"). The same numbers, so whatever changes on her changes there */
    bothSides() { const M = this.mesh.material; if (this.inside_) return this.inside_; const m = this.inside_ = new THREE.ShaderMaterial({ vertexShader: M.vertexShader, fragmentShader: M.fragmentShader, side: M.side, defines: { ...M.defines, OVER: 1 } }); m.uniforms = M.uniforms; return m; }
    /** THE ROBE OF WHOEVER SITS OR KNEELS (blender/story/lap.py): fetched once, when somebody first goes down, or ahead of time with person(id, { laps: true }) */
    laps() { return this._laps || (this._laps = !this.lapsAt || !this.meta.laps ? Promise.resolve(null) : ask(this.lapsAt + ".laps").then(r => r.ok ? r.arrayBuffer() : null, () => null).then(b => { if (!b || this.gone) return null; const n = new DataView(b).getUint32(4, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), arr = k => { const [o, len, ty] = m.buf[k]; return new TYPES[ty](b, 8 + n + o, len).slice(); }, A = {}; for (const [name, k, size, norm] of [["pos4", "pos", 4, false], ["nrm4", "nrm", 4, true], ["uv", "uv", 2, true], ["skinIndex", "bi", 4, false], ["skinWeight", "bw", 4, true], ["dn4", "open", 4, true]]) A[name] = new THREE.BufferAttribute(arr(k), size, norm); const h = new THREE.InterleavedBuffer(arr("hz"), 8), idx = arr("idx"), list = this.mesh.skeleton.bones, out = {};
        for (const pose in m.poses) { const P = m.poses[pose], g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setAttribute("hz0", new THREE.InterleavedBufferAttribute(h, 4, 0, true)); g.setAttribute("hz1", new THREE.InterleavedBufferAttribute(h, 4, 4, true)); g.attributes.position = g.attributes.pos4; g.setIndex(new THREE.BufferAttribute(idx.slice(P.at, P.at + P.n), 1)); g.boundingSphere = this.g.boundingSphere; g.boundingBox = this.g.boundingBox; const inv = this.mesh.skeleton.boneInverses.map((q, i) => P.bind[list[i].name] ? new THREE.Matrix4().fromArray(P.bind[list[i].name]).invert() : q.clone()), o = new THREE.SkinnedMesh(g, P.over ? this.bothSides() : this.mesh.material); o.bind(new THREE.Skeleton(list, inv), new THREE.Matrix4()); o.boundingSphere = g.boundingSphere; o.computeBoundingSphere = () => {}; o.visible = false; o.name = pose; o.userData.short = P.short; o.userData.apron = P.apron; this.obj.add(o); out[pose] = o; } return this.robes = out; })); }
    /** WHAT GOES OVER IT ALL (blender/story/wrap.py): over("mantle") Father's, over("cloak") Mother's on whoever goes; over(null) = taken off. tints: { second: the wool, linen, leather: the blue thread or the bronze }. It has its own shape for each way of being it was made for ("stand", "heels"), and isn't to be seen in others */
    async over(name, tints) {
        this.overName = name || null; const all = this.overs || (this.overs = {}); for (const n in all) if (n !== name && all[n].out) for (const p in all[n].out) all[n].out[p].visible = false; if (!name || !this.lapsAt) return this;
        if (!all[name]) { const e = all[name] = {}, M = this.mesh.material, mat = new THREE.ShaderMaterial({ vertexShader: M.vertexShader, fragmentShader: M.fragmentShader, side: M.side, defines: { ...M.defines, OVER: 1 } }); mat.uniforms = { ...M.uniforms, uTint: { value: M.uniforms.uTint.value.map(c => c.clone()) } }; e.mat = mat; e.ready = ask(this.lapsAt.replace(/(_c)?$/, "_" + name + "$1") + ".laps").then(r => r.ok ? r.arrayBuffer() : null, () => null).then(b => { if (b && !this.gone) e.out = this.unpack(b, mat); }); }
        const e = all[name]; tints = { ...OVER[name], ...tints }; for (const s in tints) { const i = SLOTS.indexOf(s), c = new THREE.Color(tints[s]), l = c.r * .3 + c.g * .59 + c.b * .11; if (i > 0) e.mat.uniforms.uTint.value[i].copy(c.lerp(new THREE.Color(l, l, l), .12).multiplyScalar(1.7)); }
        await e.ready; this.wearOver(this.pose_); return this;
    }
    wearOver(pose) { this.pose_ = pose; const e = this.overs && this.overName && this.overs[this.overName]; if (e && e.out) for (const p in e.out) e.out[p].visible = p === (pose || "stand"); }
    unpack(b, mat) {
        const n = new DataView(b).getUint32(4, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), arr = k => { const [o, len, ty] = m.buf[k]; return new TYPES[ty](b, 8 + n + o, len).slice(); }, A = {}, out = {}; for (const [name, k, size, norm] of [["pos4", "pos", 4, false], ["nrm4", "nrm", 4, true], ["uv", "uv", 2, true], ["skinIndex", "bi", 4, false], ["skinWeight", "bw", 4, true], ["dn4", "open", 4, true]]) A[name] = new THREE.BufferAttribute(arr(k), size, norm); const h = new THREE.InterleavedBuffer(arr("hz"), 8), idx = arr("idx"), list = this.mesh.skeleton.bones;
        for (const pose in m.poses) { const P = m.poses[pose], g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setAttribute("hz0", new THREE.InterleavedBufferAttribute(h, 4, 0, true)); g.setAttribute("hz1", new THREE.InterleavedBufferAttribute(h, 4, 4, true)); g.attributes.position = g.attributes.pos4; g.setIndex(new THREE.BufferAttribute(idx.slice(P.at, P.at + P.n), 1)); g.boundingSphere = this.g.boundingSphere; g.boundingBox = this.g.boundingBox; const o = new THREE.SkinnedMesh(g, mat); o.bind(new THREE.Skeleton(list, list.map((q, i) => P.bind[q.name] ? new THREE.Matrix4().fromArray(P.bind[q.name]).invert() : this.mesh.skeleton.boneInverses[i].clone())), new THREE.Matrix4()); o.boundingSphere = g.boundingSphere; o.computeBoundingSphere = () => {}; o.visible = false; o.name = pose + "+"; this.obj.add(o); out[pose] = o; }
        return out;
    }
    /** whoever lies under a blanket (blankets.js) is drawn down to the belt only: nothing can stick through it */
    half(on) { this.halved = on; this.dressed = false; this.wear(null); this.dressed = false; return this; }
    /** parts that aren't drawn, by the beginning of their name ("handL": a close-up hand is there instead, inthewall.js). null = all of them again */
    without(part) { this.sans = part; const w = this.dressed ? this.wore : null; this.dressed = false; this.wear(w); return this; }
    /** which one is on (null = the skirt of somebody who stands). → is it on? */
    wear(pose) {
        if (this.halved) pose = null;
        this.wearOver(pose);
        const o = this.robes && this.robes[pose] || null; if (o === (this.robe || null) && this.dressed) return !!o; this.dressed = true; this.wore = pose; if (this.robe) this.robe.visible = false; this.robe = o; if (o) o.visible = true;
        for (const [g, m] of [[this.g, this.meta], [this.caster && this.caster.geometry, this.shMeta]]) {
            if (!g || !m || !m.parts.skirt) continue; const u = g.userData, P = g.attributes.pos4; if (!u.full) { u.full = g.index; const [a, n] = m.parts.skirt, I = u.full.array, bare = []; for (let i = 0; i < I.length; i += 3) if (!(I[i] >= a && I[i] < a + n) && !(m.parts.apron && I[i] >= m.parts.apron[0] && I[i] < m.parts.apron[0] + m.parts.apron[1])) bare.push(I[i], I[i + 1], I[i + 2]); u.bare = new THREE.BufferAttribute(new I.constructor(bare), 1); { const feet = Object.keys(m.parts).filter(k => /^(foot|shoe)/.test(k)).map(k => m.parts[k]), top = m.q * m.k * 15, hid = []; for (let i = 0; i < bare.length; i += 3) { const v0 = bare[i]; if (!(feet.some(([f, c]) => v0 >= f && v0 < f + c) && Math.max(P.getY(v0), P.getY(bare[i + 1]), P.getY(bare[i + 2])) > top)) hid.push(v0, bare[i + 1], bare[i + 2]); } u.toes = new THREE.BufferAttribute(new I.constructor(hid), 1); }          /* on the heels only the feet look out */
                /* a bare leg goes on up to the knee, but thinner: the robe lies close there */ { const feet = Object.keys(m.parts).filter(k => /^(foot|shoe)/.test(k)).map(k => m.parts[k]), I0 = u.full.array, keep = []; let hem = 1e9; for (let i = a; i < a + n; i++) hem = Math.min(hem, P.getY(i)); hem += m.q * m.k * 4; for (let i = 0; i < I0.length; i += 3) { const v0 = I0[i]; if (!(feet.some(([f, c]) => v0 >= f && v0 < f + c) && Math.min(P.getY(v0), P.getY(I0[i + 1]), P.getY(I0[i + 2])) > hem)) keep.push(v0, I0[i + 1], I0[i + 2]); } u.full = new THREE.BufferAttribute(new I0.constructor(keep), 1); }          /* (who stands: the leg ends a hand above the hem, or a knee looks through the cloth) */ u.leg = []; const K = m.J.knee, N = m.J.ankle; for (const k in m.parts) if (/^(foot|shoe)/.test(k)) { const [f, c] = m.parts[k]; for (let i = f; i < f + c; i++) { const x = P.getX(i) / m.q, y = P.getY(i) / m.q, z = P.getZ(i) / m.q, t = Math.min(1, Math.max(0, (y - K[1] + 27 * m.k) / (13 * m.k))); if (t <= 0) continue; const q = (y - N[1]) / (K[1] - N[1]), cx = Math.sign(x) * (N[0] + (K[0] - N[0]) * q), cz = N[2] + (K[2] - N[2]) * q, w = t * t * (3 - 2 * t); u.leg.push([i, P.getX(i), P.getZ(i), (cx - x) * w * m.q, (cz - z) * w * m.q]); } } }
            const H = u.halves || (u.halves = {}); if (this.halved && !H[this.halved]) { /* true: down to the belt · "feet": the feet, too, but no more of the leg than looks out of a blanket · "under": and no more of him than head and shoulders */ const mode = this.halved, names = re => Object.keys(m.parts).filter(k => re.test(k)).map(k => m.parts[k]), in_ = (L, i) => L.some(([a, n]) => i >= a && i < a + n), off = names(mode === true ? /^(foot|shoe|skirt|belt|apron)/ : mode === "under" ? /^(skirt|belt|apron|hand|uparm)/ : /^(skirt|belt|apron)/), low = mode === true ? [] : names(/^(foot|shoe)/), hi = 15 * m.q, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, gone = mode === "under" ? m.bones.map(([n]) => /^(sl[af]|arm|fore|hand|thumb|index|middle|ring|little)/.test(n)) : null, I = u.full.array, keep = [];
                const gown = names(/^(gown|middle)/), top = (m.J.arm[1] - 5) * m.q, arm = i => { let w = 0, t = 0; for (let j = 0; j < 4; j++) { const x = sw.getComponent(i, j); t += x; if (gone[si.getComponent(i, j)]) w += x; } return w > .5 * t; }; for (let i = 0; i < I.length; i += 3) { const T = [I[i], I[i + 1], I[i + 2]]; if (in_(off, T[0]) || in_(low, T[0]) && T.some(q => P.getY(q) > hi) || gone && (T.some(arm) || in_(gown, T[0]) && T.some(q => P.getY(q) < top))) continue; keep.push(...T); } H[mode] = new THREE.BufferAttribute(new I.constructor(keep), 1); }
            g.setIndex(this.halved ? H[this.halved] : !o ? u.full : (pose === "heels" || pose === "wide") && !o.userData.short ? u.toes : u.bare); if (this.sans) { const by = u.sans || (u.sans = new Map()), I = g.index, key = this.sans; let e = by.get(I); if (!e || e.key !== key) { const off = Object.keys(m.parts).filter(k => k.startsWith(key)).map(k => m.parts[k]), keep = []; for (let i = 0; i < I.count; i += 3) if (!off.some(([a, n]) => I.array[i] >= a && I.array[i] < a + n)) keep.push(I.array[i], I.array[i + 1], I.array[i + 2]); by.set(I, e = { key, at: new THREE.BufferAttribute(new I.array.constructor(keep), 1) }); } g.setIndex(e.at); } const thin = o ? pose === "floor" || o.userData.short ? .22 : .74 : 0; for (const [i, x0, z0, dx, dz] of u.leg) { P.setX(i, Math.round(x0 + dx * thin)); P.setZ(i, Math.round(z0 + dz * thin)); } P.needsUpdate = true; }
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
            this.clear(g, m, i0, n);
            P.needsUpdate = N.needsUpdate = true;          // (no ranges: the face writes into the same two)
        }
    }
    /** between two of those ways of holding them the cloth would lie in the arm: whatever of a sleeve is nearer to the arm than the skin is pushed out to just above it */
    clear(g, m, i0, n) {
        const R = m.armR; if (!R) return; const B = this.bones, P = g.attributes.pos4.array, u = g.userData, bi = g.attributes.skinIndex.array, bw = g.attributes.skinWeight.array, q = m.q * 100, x0 = m.J.arm[0] * .01;
        const Z = u.sleeve || (u.sleeve = (() => { const l = []; for (let i = 0; i < n; i++) { const e = Math.min(1, Math.max(0, (Math.abs(u.flat[i * 4]) / q - x0 + .07) / .05)); if (e > 0) l.push([i0 + i, e, u.flat[i * 4] > 0 ? 0 : 1]); } return l; })());
        this.obj.updateMatrixWorld(true); const names = m.bones, M = this.cM || (this.cM = names.map(() => new THREE.Matrix4())); names.forEach(([b], i) => { const o = B[b]; M[i].copy(o.matrixWorld).multiply(_m.makeTranslation(-o.userData.at.x, -o.userData.at.y, -o.userData.at.z)); });
        const tipE = n < 900 ? .024 : n < 1400 ? .008 : .003;          // (a bent elbow has a point, and a coarse cloth no corner just there)
        const J = ["L", "R"].map(s => ["arm", "fore", "hand"].map(b => new THREE.Vector3().setFromMatrixPosition(B[b + s].matrixWorld)));
        for (const [v, e, s] of Z) {
            const o = v * 4, x = P[o] / q, y = P[o + 1] / q, z = P[o + 2] / q; let wx = 0, wy = 0, wz = 0, best = 0, bb = null; for (let j = 0; j < 4; j++) { const w = bw[o + j] / 255; if (!w) continue; const a = M[bi[o + j]].elements; wx += w * (a[0] * x + a[4] * y + a[8] * z + a[12]); wy += w * (a[1] * x + a[5] * y + a[9] * z + a[13]); wz += w * (a[2] * x + a[6] * y + a[10] * z + a[14]); if (w > best) { best = w; bb = a; } }
            let dx = 0, dy = 0, dz = 0; for (let turn = 0; turn < 2; turn++) for (let k = 0; k < 2; k++) { const A = J[s][k], C = J[s][k + 1], ax = C.x - A.x, ay = C.y - A.y, az = C.z - A.z, t = Math.min(1, Math.max(0, ((wx + dx - A.x) * ax + (wy + dy - A.y) * ay + (wz + dz - A.z) * az) / (ax * ax + ay * ay + az * az))), r = R[k], i = Math.min(r.length - 2, Math.floor(t * (r.length - 1))), f = t * (r.length - 1) - i, want = r[i] + (r[i + 1] - r[i]) * f + .011 + tipE * Math.exp(-(((k ? t : 1 - t) * Math.hypot(ax, ay, az) / .065) ** 2)), ex = wx + dx - A.x - ax * t, ey = wy + dy - A.y - ay * t, ez = wz + dz - A.z - az * t, d = Math.hypot(ex, ey, ez); if (d < want) { const h = (want - d) / (d + 1e-5); dx += ex * h; dy += ey * h; dz += ez * h; } }
            if (!(dx || dy || dz)) continue; dx *= e; dy *= e; dz *= e; const l = 1 / (bb[0] ** 2 + bb[1] ** 2 + bb[2] ** 2), l1 = 1 / (bb[4] ** 2 + bb[5] ** 2 + bb[6] ** 2), l2 = 1 / (bb[8] ** 2 + bb[9] ** 2 + bb[10] ** 2);
            P[o] += (dx * bb[0] + dy * bb[1] + dz * bb[2]) * l * q; P[o + 1] += (dx * bb[4] + dy * bb[5] + dz * bb[6]) * l1 * q; P[o + 2] += (dx * bb[8] + dy * bb[9] + dz * bb[10]) * l2 * q;
        }
    }
    /** the dress torn at the neck, k = how far it has come (0 … 1); long: metres, side: metres from the middle (+ = their left). It starts at the edge of the neck opening, in front; under it there's whole linen */
    tear(k = 1, { long = .085, side = 0 } = {}) {
        const u = this.mesh.material.uniforms, m = this.meta, P = m.parts.gown; if (!P) return this; if (!this.neckAt || this.neckAt.s !== side) { const p = this.g.userData.flat || this.g.attributes.pos4.array.slice(P[0] * 4, (P[0] + P[1]) * 4), q = m.q * 100, zn = m.J.neck[2] * .01; let y = -9; for (let i = 0; i < P[1]; i++) if (Math.abs(p[i * 4] / q - side) < .022 && p[i * 4 + 2] / q > zn + .02) y = Math.max(y, p[i * 4 + 1] / q); this.neckAt = { s: side, y, z: zn + .01 }; }
        u.uTear.value = Math.max(0, Math.min(1, k)); u.uTearAt.value.set(side, this.neckAt.y + .004, this.neckAt.z, long); return this;
    }
    /** what sticks to both hands, up to the elbow: hands("#e9dfca") flour or dough, "#8a4128" clay, "#1c1816" soot; k = how much; oil 0…1 = they shine. hands(null) = washed */
    hands(color, k = .85, oil = 0) { const u = this.mesh.material.uniforms; if (!this.meta.rects || !this.meta.rects.hand) return this; const c = new THREE.Color(color || "#000"); u.uStain.value.set(c.r, c.g, c.b, color ? k : 0); u.uOil.value = oil; return this; }
    /** wet, 0…1: hair and clothes get darker and shine, from the head down. wet(0) = dry again */
    wet(k = 1) { this.mesh.material.uniforms.uWet.value = Math.max(0, Math.min(1, k)); return this; }
    /** white with flour, 0…1 (Yose in the first picture, a baker's apron) */
    flour(k = 1) { this.mesh.material.uniforms.uFlour.value = k; if (this.robes) for (const n in this.robes) if (this.robes[n].material !== this.mesh.material) this.robes[n].material.uniforms.uFlour.value = k; return this; }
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
    dispose() { this.gone = true; this.g.dispose(); if (this.robes) for (const k in this.robes) { this.robes[k].geometry.dispose(); this.robes[k].skeleton.dispose(); } for (const n in this.overs || {}) { const e = this.overs[n]; e.mat.dispose(); for (const p in e.out || {}) { e.out[p].geometry.dispose(); e.out[p].skeleton.dispose(); } } if (this.caster) this.caster.geometry.dispose(); this.mesh.material.dispose(); if (this.inside_) this.inside_.dispose(); this.mesh.skeleton.dispose(); (this.maps || []).forEach(t => t.dispose()); this.obj.removeFromParent(); }
}
