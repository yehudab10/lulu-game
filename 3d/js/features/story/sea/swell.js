// features/story/sea/swell.js — THE WALLS OF WATER: two swells that have reared up, and stand. Each is one mesh that goes along with the eye; its shape (foot, hollow face, a crest that curls over) is reckoned in the vertex shader, and long waves climb in it all the time.
// The light: the fire is behind the water. What comes through is one curve over "how much water is in the way" (glow): warm where there's hardly any, pale turquoise, deep blue-green, ink. On it: nets of light that travel inside, what is mirrored, the glints, and foam that wears away to lace.
// The tiles: flow.js. Parts after Ultra Water (MIT, © 2026 Humpalumps): NOTICES.md.
import * as THREE from "three";
import { U } from "../look/light.js";
import { COMMON } from "../look/glsl.js";
import { W } from "./glass.js";
import { F, FLOW } from "./flow.js";
import { R, HALF, WATER } from "./way.js";
/** how high the crest stands, on the average (metres) */
export const TALL = 23;
const f = x => Number(x).toFixed(4);
/** the shape, for whoever needs it (walls, spray, ground). g = 1 the outer wall, -1 the inner one; s = along the way */
export const SHAPE = `
const float RW = ${f(R)}, HALF = ${f(HALF)}, THICK = ${f(WATER)}, TALL = ${f(TALL)}, FACE = .74;
vec3 ringAt(float s, float u, float y) { float a = s / RW; return vec3(-RW + (RW + u) * cos(a), y, (RW + u) * sin(a)); }
vec3 outward(float s) { float a = s / RW; return vec3(cos(a), 0., sin(a)); }
vec3 onward(float s) { float a = s / RW; return vec3(-sin(a), 0., cos(a)); }
float topAt(float s, float g) { return TALL + 2.3 * sin(s * .105 + uTime * .13 + g * 1.3) + 1.2 * sin(s * .23 - uTime * .19 + g * 2.1) + .5 * sin(s * .57 + uTime * .31 + g); }
/* how far the crest has curled over: 0 … 1, and that wanders */
float curlAt(float s, float g) { return .5 + .32 * sin(s * .125 - uTime * .16 + g * 2.6) + .18 * sin(s * .31 + uTime * .21 + g); }
/* → how far it comes in over the way, how high. v = 0 at the foot … 1 at the tip of the crest; q = metres along the water, w = how far out on the curl */
vec2 shape(float s, float v, float g, out float q, out float w) {
    float K = curlAt(s, g), T = topAt(s, g), th = mix(.75, 2.35, K), L = mix(4.2, 7.0, K), r = L / th, Q = T - r * sin(min(th, 1.57)); vec2 p; float x = clamp(v / FACE, 0., 1.); x = mix(x * x, x, .45);
    w = max(v - FACE, 0.) / (1. - FACE); q = Q * x + w * L; float b = sin(3.14159 * x); p = vec2(.5 * exp(-q * 1.1) - 2.4 * b * b, Q * x); if (w > 0.) { float a = th * w; p += vec2((1. - cos(a)) * r, sin(a) * r); } return p; }
/* the long waves in it: height and slope. They climb */
const float L1 = 34., A1 = 1.15, L2 = 10.3, A2 = .27, L3 = 3.1, A3 = .050, L4 = .83, A4 = .0085;
vec2 uv1(vec2 p, float g) { return vec2(p.x + uTime * .22 * g, p.y - uTime * .60) / L1 + g * .23; }
vec2 uv2(vec2 p, float g) { return vec2(p.x * .94 + p.y * .34 - uTime * .30, p.y * .94 - p.x * .34 - uTime * .75) / L2 + g * .41; }
float calm(float q, float w) { return mix(.10, 1., smoothstep(.3, 6., q)) * (1. - .55 * w); }
`;
const VERT = `uniform float uTime, uSide, uFrom, uStep; ${FLOW} ${SHAPE} attribute vec2 at2; varying vec3 vW, vN, vP, vS; varying vec4 vQ; varying float vD;
void main() { float g = uSide, s = uFrom + at2.x * uStep, q, w, q2, w2, v = at2.y; vec2 p = shape(s, v, g, q, w), p2 = shape(s, v + .004, g, q2, w2), t = normalize(p2 - p); vec3 O = outward(s) * -g; vS = onward(s); vP = O * t.x + vec3(0., t.y, 0.); vN = O * t.y - vec3(0., t.x, 0.);
    float c = calm(q, w), d = c * (A1 * wvL(uv1(vec2(s, q), g), 1.5).b + A2 * wvL(uv2(vec2(s, q), g), 2.5).b); vW = ringAt(s, g * (HALF - p.x), p.y) + vN * d; vQ = vec4(s, q, w, c); vec4 mv = viewMatrix * vec4(vW, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
/** the colors of light that has come through l metres of water; and how much water is there. For the walls, and for what is mirrored of them */
export const GLOW = `uniform vec3 uFire; uniform float uDim;
vec3 glow(float l) { return uFire * (vec3(1.15, .66, .30) * exp(-l * 1.35) + vec3(.17, .80, .74) * exp(-l * .36) * (1. - .75 * exp(-l * 1.1)) * .62 + vec3(.010, .135, .175) * exp(-l * .085) * .62) + vec3(.0012, .0075, .0125); }
/* m = the slow masses in it, -1 … 1 */
float deepAt(float q, float w, float top, float m) { float x = q / top, l = mix(17., 3.6, smoothstep(.38, 1.0, x)); l = mix(l, 4.6, exp(-q * q * .055)); l *= exp(-.95 * m); return mix(l, .28, smoothstep(.05, .95, w)); }
float mass(float s, float q, float g) { return wvL(vec2(s * .55, q - uTime * .35) / 62. + g * .31, 2.).b * 1.25; }
/* the wall from afar, in one number */
vec3 wallAt(float s, float y, float g, float l) { float top = topAt(s, g), w = clamp((y - top + 3.) / 3., 0., 1.), m = mass(s, y, g), h = wvL(uv2(vec2(s, y), g), 2. + l).b; vec3 c = glow(deepAt(y, w, top, m) * exp(-.9 * h)); return c * (.8 + .5 * h) + uKey * .10 * w; }
`;
const FRAG = `precision highp float; ${COMMON} ${FLOW} ${SHAPE} ${GLOW} uniform float uSide; uniform sampler2D uThru; uniform float uThruOn; varying vec3 vW, vN, vP, vS; varying vec4 vQ; varying float vD;
void main() {
    float g = uSide, s = vQ.x, q = vQ.y, w = vQ.z; vec2 p = vec2(s, q); vec3 V = normalize(vW - cameraPosition), N0 = normalize(vN), S = normalize(vS), P = normalize(vP);
    /* four sizes of wave, one tile */ vec4 a = wv(uv1(p, g)), b = wv(uv2(p, g)), c = wv(vec2(p.x * .88 - p.y * .47 + uTime * .22, p.y * .88 + p.x * .47 - uTime * .62) / L3), d = wv(vec2(p.x * .8 + p.y * .6, p.y * .8 - p.x * .6 - uTime * .35) / L4);
    float near_ = 1. / (1. + vD * .035); vec2 sb = vec2(b.x * .94 - b.y * .34, b.y * .94 + b.x * .34), sc = vec2(c.x * .88 + c.y * .47, c.y * .88 - c.x * .47), sd = vec2(d.x * .8 - d.y * .6, d.y * .8 + d.x * .6);
    vec2 sl = vQ.w * (a.xy * (A1 / L1) + sb * (A2 / L2)) + (.35 + .65 * vQ.w) * sc * (A3 / L3) + sd * (A4 / L4) * near_; vec3 n = normalize(N0 - S * sl.x - P * sl.y); { float k = dot(n, V); if (k > -.03) n = normalize(n - V * (k + .03)); }
    float cosv = clamp(-dot(n, V), 0., 1.), Fr = .02 + .98 * pow(1. - cosv, 5.), top = topAt(s, g); vec3 r = refract(V, n, .752), rr = vec3(dot(r, S), dot(r, P), max(-dot(r, N0), .30)); vec2 go = rr.xy / rr.z;
    /* HOW MUCH WATER the light has come through: the slow masses, thinner where a wave is drawn out to an edge */ float crest = a.b * .55 + b.b * .55 + c.b * .30, m = mass(s, q, g), l = deepAt(q, w, top, m) * exp(-.85 * crest) * mix(1., 1. / rr.z, .35);
    vec3 toFire = normalize(outward(s) * g * .75 + vec3(0., .45, 0.) + S * .35); float fwd = max(dot(V, toFire), 0.), into = pow(clamp(.5 - .5 * dot(n, toFire), 0., 1.), 2.);
    /* the light travels in it: two nets, one behind the other, that shift against each other as one walks */ float n1 = texture2D(uNet, (p + go * 1.1 + vec2(0., -uTime * .25)) / 6.5).r * 6., n2 = texture2D(uNet, (p + go * 4.2 + vec2(uTime * .2, -uTime * .3)) / 17., 1.).g * 6.;
    float veins = .42 + .34 * n1 * exp(-l * .06) + .38 * n2; vec3 col = glow(l) * veins * (.50 + .75 * into) * (.65 + .9 * fwd * fwd); col += glow(l * .45 + .8) * smoothstep(.15, .95, crest) * into * (.10 + .55 * fwd * fwd);
    /* THE NEIGHBORS: low down one looks right through, and there somebody walks */ if (uThruOn > .5 && q < 9.) { float see = smoothstep(9., 3., q); vec2 uv = gl_FragCoord.xy / uScreen + vec2(sl.x, sl.y) * vec2(uScreen.y / uScreen.x, 1.) * .075 / (1. + vD * .12); vec4 t = textureLod(uThru, uv, clamp(1.2 - vD * .02, 0., 2.)); col = mix(col, col * .22 + pow(t.rgb, vec3(1.8)) * vec3(.34, .62, .52) * .9, t.a * see * .85); }
    /* what is mirrored: the other wall, the sky, the ground, the fire behind */ vec3 M = reflect(V, n); { float in_ = dot(M, outward(s) * -g), t = 2. * HALF / max(in_, .06), y = vW.y + M.y * min(t, 60.); vec3 far = wallAt(s + dot(M, S) * min(t, 50.), max(y, 0.), -g, 1.5), sky = around(M) * 1.2; vec3 mir = mix(far, sky, smoothstep(topAt(s, -g) - 2., topAt(s, -g) + 3., y)); if (y < 0.) mir = far * .35; mir += uGlow * pow(max(dot(M, uGlowDir), 0.), 6.); col = mix(col, mir, Fr); }
    /* the fire itself, in every small wave that is turned that way */ { vec3 H = normalize(uKeyDir - V); float x = max(dot(n, H), 0.), y = max(dot(M, toFire), 0.); col += uKey * (pow(x, 900.) * 5. + pow(x, 160.) * .40 + pow(x, 22.) * .030); }
    /* FOAM: along the crest, drawn down in threads below it, on the sharpest waves, and where it stands on the ground */
    float below = top - vW.y, line = wvL(vec2(s / 21., uTime * .012), 2.).b; float fo = smoothstep(.25, .95, w + .25 * line) * 1.05; fo = max(fo, (.62 + .30 * line) * exp(-max(q - (top - 6.), 0.) * 0. - max(top - 5. - q, 0.) / 3.2)); fo = max(fo, smoothstep(.55, 1.7, b.a * .5 + c.a * .5 + a.b * .6) * .50); fo = max(fo, 1.05 * exp(-vW.y / (.45 + .35 * line)));
    float cover = 0.; if (fo > .02) { vec2 fp = p + sl * .5; float slide = uTime * .55; vec4 t0 = texture2D(uFoam, vec2(fp.x, fp.y - slide) * .105), t1 = texture2D(uFoam, vec2(fp.x * .155, (fp.y - slide * 1.5) * .045) + .37); float pat = t0.r * .55 + t1.r * .45; cover = smoothstep(1.05 - fo, 1.32 - fo, pat) * sqrt(min(fo, 1.));
      vec2 fg = (t0.ba - .5) * 6.7; vec3 fn = normalize(n - (S * fg.x + P * fg.y) * (.05 + .16 * fo)); float ao = mix(.45, 1., smoothstep(.15, .75, t0.g)), solid = smoothstep(.2, .9, fo * (.55 + .7 * t0.g)); vec3 alb = mix(vec3(.50, .74, .76), vec3(.90, .92, .88), solid), lit = uKey * (.10 + .80 * clamp(dot(fn, uKeyDir) * .8 + .2, 0., 1.)) * ao + around(fn) * 1.5 * ao + glow(1.2 + 2. * solid) * .75; col = mix(col, alb * lit * .62, cover * mix(.75, 1., solid)); }
    /* the crest is torn */ if (w > .55) { float e = texture2D(uFoam, vec2(s, q - uTime * .55) * .105).g * .30 + texture2D(uFoam, vec2(s * .05, uTime * .01)).g * .22; if (w + e > 1.22) discard; }
    gl_FragColor = vec4(develop(haze(max(col, 0.), vW, vD)), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
export const G_ = { uFire: W.uFire, uDim: { value: 1 } };
/** both walls. step = metres between two rows of points along the way, rows = how many up. → { group, sync(s of the eye, looks ahead?) } */
export function makeWalls({ step = .5, rows = 56, ahead = [80, 40], behind = 14, defines = {} } = {}) {
    const group = new THREE.Group(), parts = [];
    for (const [g, long] of [[1, ahead[0]], [-1, ahead[1]]]) {
        const cols = Math.ceil((long + behind) / step), P = new Float32Array((cols + 1) * (rows + 1) * 2), I = []; let k = 0; for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) { P[k++] = i; P[k++] = j / rows; if (i && j) { const a = i * (rows + 1) + j, b = a - 1, c = a - rows - 1, e = c - 1; I.push(e, c, b, b, c, a); } }
        const geo = new THREE.BufferGeometry(); geo.setAttribute("at2", new THREE.BufferAttribute(P, 2)); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((cols + 1) * (rows + 1) * 3), 3)); geo.setIndex(I);
        const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines, side: THREE.DoubleSide, uniforms: { ...U, ...W, ...F, ...G_, uSide: { value: g }, uFrom: { value: 0 }, uStep: { value: step } } }), m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.userData.noShadow = true; m.name = g > 0 ? "outer" : "inner"; group.add(m); parts.push({ m, mat, geo, long });
    }
    return { group, sync(s, fore = true) { for (const p of parts) p.mat.uniforms.uFrom.value = Math.floor((s - (fore ? behind : p.long)) / step) * step; }, dispose() { for (const p of parts) { p.geo.dispose(); p.mat.dispose(); } group.removeFromParent(); } };
}
