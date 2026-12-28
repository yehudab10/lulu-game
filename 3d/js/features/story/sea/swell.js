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
    w = max(v - FACE, 0.) / (1. - FACE); q = Q * x + w * L; float b = sin(3.14159 * x); p = vec2(.1 * exp(-q * 1.1) - .45 - 2.4 * b * b, Q * x); if (w > 0.) { float a = th * w; p += vec2((1. - cos(a)) * r, sin(a) * r); } return p; }
/* the long waves in it: height and slope. They climb */
const float L1 = 34., A1 = 1.15, L2 = 10.3, A2 = .27, L3 = 3.1, A3 = .050, L4 = .83, A4 = .0105;
vec2 uv1(vec2 p, float g) { return vec2(p.x + uTime * .22 * g, p.y - uTime * .85) / L1 + g * .23; }
vec2 uv2(vec2 p, float g) { return vec2(p.x * .94 + p.y * .34 - uTime * .30, p.y * .94 - p.x * .34 - uTime * 1.25) / L2 + g * .41; }
float calm(float q, float w) { return mix(.06, 1., smoothstep(.8, 7.5, q)) * (1. - .55 * w); }
`;
const VERT = `uniform float uTime, uSide, uFrom, uStep; ${FLOW} ${SHAPE} attribute vec2 at2; varying vec3 vW, vN, vP, vS; varying vec4 vQ; varying float vD;
void main() { float g = uSide, s = uFrom + at2.x * uStep, q, w, q2, w2, v = at2.y; vec2 p = shape(s, v, g, q, w), p2 = shape(s, v + .004, g, q2, w2), t = normalize(p2 - p); vec3 O = outward(s) * -g; vS = onward(s); vP = O * t.x + vec3(0., t.y, 0.); vN = O * t.y - vec3(0., t.x, 0.);
    float c = calm(q, w), d = c * (A1 * wvL(uv1(vec2(s, q), g), 1.5).b + A2 * wvL(uv2(vec2(s, q), g), 2.5).b); vW = ringAt(s, g * (HALF - p.x), p.y) + vN * d; vQ = vec4(s, q, w, c); vec4 mv = viewMatrix * vec4(vW, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
/** the colors of light that has come through l metres of water; and how much water is there. For the walls, and for what is mirrored of them */
export const GLOW = `uniform vec3 uFire; uniform float uDim;
vec3 glow(float l) { return uFire * (vec3(.62, .80, .70) * exp(-l * 1.5) + vec3(.17, .80, .74) * exp(-l * .36) * (1. - .75 * exp(-l * 1.1)) * .62 + vec3(.010, .135, .175) * exp(-l * .085) * .62) + vec3(.0012, .0075, .0125); }
/* where the fire stands behind the water: beside them and behind them, and it goes along with them. 0 … 1 */
uniform float uCamS; float fireAt(float s, float q, float g) { float a = s - uCamS; return exp(-pow(max(a - 9., 0.) / 24., 1.8) - pow((q - 9.) / 9.5, 2.)) * (g > 0. ? 1. : .22); }
/* the same light, warmed: turquoise → sea green → gold. Never the two laid over each other: orange and turquoise together are gray, and gray is stone */
vec3 warmed(vec3 c, float k) { float y = c.g * .8 + c.b * .2; k *= smoothstep(.0, .42, y); y = y / (1. + .55 * k * y); vec3 t = k < .5 ? mix(c, y * vec3(.62, 1.18, .62), k * 2.) : mix(y * vec3(.62, 1.18, .62), y * vec3(1.85, 1.05, .34), k * 2. - 1.); return t * (1. + .15 * k); }
vec3 ember(float l) { return vec3(1.2, .66, .24) * exp(-l * .15); }
/* m = the slow masses in it, -1 … 1 */
float deepAt(float q, float w, float top, float m) { float x = q / top, l = mix(21., 3.4, smoothstep(.40, 1.0, x)); l = mix(l, 4.6, exp(-q * q * .055)); l *= exp(-.95 * m); return mix(l, .28, smoothstep(.05, .95, w)); }
float mass(float s, float q, float g) { return wvL(vec2(s * .55, q - uTime * .35) / 62. + g * .31, 2.).b * 1.25; }
/* the wall from afar, in one number */
vec3 wallAt(float s, float y, float g, float l) { float top = topAt(s, g), w = .55 * clamp((y - top + 5.) / 5., 0., 1.), m = mass(s, y, g), h = wvL(uv2(vec2(s, y), g), 2. + l).b; float l_ = deepAt(y, w, top, m) * exp(-.9 * h); vec3 c = warmed(glow(l_), fireAt(s, y, g) * .9); return c * (.8 + .5 * h) ; }
`;
const FRAG = `precision highp float; ${COMMON} ${FLOW} ${SHAPE} ${GLOW} uniform float uSide; uniform sampler2D uThru; uniform float uThruOn; varying vec3 vW, vN, vP, vS; varying vec4 vQ; varying float vD;
void main() {
    float g = uSide, s = vQ.x, q = vQ.y, w = vQ.z; vec2 p = vec2(s, q); vec3 V = normalize(vW - cameraPosition), N0 = normalize(vN), S = normalize(vS), P = normalize(vP);
    float line_ = wvL(vec2(s / 21., uTime * .012), 2.).b; /* four sizes of wave, one tile */ vec4 a = wv(uv1(p, g)), b = wv(uv2(p, g)), c = wv(vec2(p.x * .88 - p.y * .47 + uTime * .22, p.y * .88 + p.x * .47 - uTime * 1.05) / L3), d = wv(vec2(p.x * .8 + p.y * .6, p.y * .8 - p.x * .6 - uTime * .60) / L4);
    vec2 fw = fwidth(p); float foot_ = max(fw.x, fw.y), near_ = 1. / (1. + vD * .035), fine = smoothstep(.55, .05, foot_); vec2 sb = vec2(b.x * .94 - b.y * .34, b.y * .94 + b.x * .34), sc = vec2(c.x * .88 + c.y * .47, c.y * .88 - c.x * .47), sd = vec2(d.x * .8 - d.y * .6, d.y * .8 + d.x * .6);
    vec2 sl = vQ.w * (a.xy * (A1 / L1) + sb * (A2 / L2)) + (.35 + .65 * vQ.w) * fine * sc * (A3 / L3) + sd * (A4 / L4) * near_; vec3 n = normalize(N0 - S * sl.x - P * sl.y); { float k = dot(n, V); if (k > -.03) n = normalize(n - V * (k + .03)); }
    float cosv = clamp(-dot(n, V), 0., 1.), Fr = .02 + .72 * pow(1. - cosv, 5.), top = topAt(s, g); vec3 r = refract(V, n, .752), rr = vec3(dot(r, S), dot(r, P), max(-dot(r, N0), .30)); vec2 go = rr.xy / rr.z;
    /* HOW MUCH WATER the light has come through: the slow masses, thinner where a wave is drawn out to an edge */ float crest = a.b * .55 + b.b * .55 + c.b * .30, m = mass(s, q, g), l = deepAt(q, w, top, m) * exp(-.85 * crest) * mix(1., 1. / rr.z, .35);
    vec3 toFire = normalize(outward(s) * g * .75 + vec3(0., .45, 0.) + S * .35); float fwd = max(dot(V, toFire), 0.), into = pow(clamp(.5 - .5 * dot(n, toFire), 0., 1.), 2.);
    /* the light travels in it: two nets, one behind the other, that shift against each other as one walks */ float soft = 1.8 * smoothstep(.55, .12, -dot(V, N0)); vec2 bend = sl * .6; vec2 wide = vec2(.42, 1.); float n1 = texture2D(uNet, wide * (p + go * 1.1 + bend + vec2(0., -uTime * .80)) / 7.5, soft).r * 6., n2 = texture2D(uNet, vec2(.55, 1.) * (p + go * 4.2 + bend * 2. + vec2(uTime * .3, -uTime * .6)) / 19., 1. + soft).g * 6.;
    float veins = .50 + .30 * mix(1., n1, fine) * exp(-l * .06) + .34 * n2; vec3 col = glow(l) * veins * (.50 + .75 * into) * (.65 + .9 * fwd * fwd); col += glow(l * .45 + .8) * smoothstep(.15, .95, crest) * into * (.10 + .55 * fwd * fwd); /* the fire behind it, in shafts that move */ /* every wave is a lens: what leans up gathers light, what leans down is dark */ col *= clamp(1. + dot(vQ.w * (a.xy * (A1 / L1) + sb * (A2 / L2)) + sc * (A3 / L3) * fine * .5, vec2(.35, 1.0)), .35, 1.9); float fire = clamp(fireAt(s, q, g) * (.86 + .16 * n2 + .45 * m + .30 * crest), 0., 1.); col = warmed(col, fire);
    /* THE NEIGHBORS: low down one looks right through, and there somebody walks */ if (uThruOn > .5 && q < 9.) { float see = smoothstep(9., 3., q); vec2 uv = gl_FragCoord.xy / uScreen + vec2(sl.x, sl.y) * vec2(uScreen.y / uScreen.x, 1.) * .015 / (1. + vD * .10); vec4 t = textureLod(uThru, uv, clamp(.5 - vD * .02, 0., 2.)); col = mix(col, col * .16 + pow(t.rgb, vec3(1.7)) * vec3(.62, .90, .74) * 1.25, t.a * see * .88); }
    /* what is mirrored: the other wall, the sky, the ground, the fire behind */ vec3 M = reflect(V, n); { float in_ = dot(M, outward(s) * -g), t = 2. * HALF / max(in_, .06), y = vW.y + M.y * min(t, 60.); vec3 far = wallAt(s + dot(M, S) * min(t, 50.), max(y, 0.), -g, 1.5), sky = mix(uSkyLow, uSkyUp, smoothstep(.0, .8, M.y)); vec3 mir = mix(far, sky, smoothstep(TALL - 9., TALL + 9., y)); if (y < 0.) mir = far * .35; col = mix(col, mir, Fr); }
    /* the fire itself, in every small wave that is turned that way. How rough the water is inside one pixel makes the light wider and fainter instead of letting it flicker */ { float var = .0016 + .045 * smoothstep(.01, .5, foot_); vec3 warm = vec3(1.35, .92, .50); float sum = 0.; for (int i = 0; i < 3; i++) { vec3 L = normalize(S * (i == 0 ? -1.1 : i == 1 ? -.1 : 1.) + vec3(0., i == 1 ? .62 : .30, 0.) + outward(s) * -g * .85), H = normalize(L - V); float nh = max(dot(n, H), .05), D = exp(-(1. - nh * nh) / (nh * nh * var)) / var; sum += D * smoothstep(0., .12, dot(n, L)) * (i == 1 ? 1. : .5); }
      col += warm * (min(sum * .0040, 2.4) * smoothstep(.0, 1.6, sum * .0040)) * 1.15 * (.06 + .94 * smoothstep(17., 1., vW.y)) * smoothstep(-.25, .75, wvL(vec2(s, q - uTime * .4) / 27. + .6, 2.).b + .25 * line_); }
    /* FOAM: along the crest, drawn down in threads below it, on the sharpest waves, and where it stands on the ground */
    float line = line_, rim = -9., keep = 1.; /* the crest is torn: tongues of it, holes, then drops (mist.js). rim = how near one is to the torn edge, 0 = there */
    if (w > .2) { float thrown = q - uTime * 1.1, big = texture2D(uFoam, vec2(s * .045 + g * .3, thrown * .012)).g, mid = texture2D(uFoam, vec2(s * .105 + .03 * sin(thrown * .7 + s), thrown * .090)).g, thread = texture2D(uFoam, vec2(s * .46, thrown * .10) + .5).r; rim = w + .08 * line + 2.5 * max(w - .88, 0.) - (.34 + .62 * big + .24 * mid + .08 * thread); /* it ends as mist ends, not as paper does: worn thin over a hand or two */ float soft_ = max(fwidth(rim) * 1.4, .15); keep = clamp(-rim / soft_ + .25 * (thread - .5) + .22 * (hash(gl_FragCoord.xy) - .5), 0., 1.); if (keep < .04) discard; }
    float white = smoothstep(-.34, -.03, rim), fo = max(white * 1.15, .55 * smoothstep(.0, .5, w + .25 * line)); fo = max(fo, (.60 + .28 * line) * exp(-max(top - 5. - q, 0.) / 2.8)); { float sharp = wvL(uv2(p, g), 2.5 + soft).a; fo = max(fo, smoothstep(.35, 1.5, sharp + a.b * .7) * .44); } fo = max(fo, 1.12 * exp(-vW.y / (.90 + .75 * line)));
    if (fo > .02) { float slide = uTime * .80; vec2 fp = p + sl * .4; vec4 t0 = texture2D(uFoam, vec2(fp.x * .60, fp.y - slide) * .125), t1 = texture2D(uFoam, vec2(fp.x * .060, (fp.y - slide * 1.5) * .070) + .37), t2 = texture2D(uFoam, vec2(fp.x * .7, fp.y - slide * 1.2) * .41 + .2); float pat = t0.r * .45 + t1.r * .32 + t2.r * .23, cover = smoothstep(1.02 - fo, 1.34 - fo, pat) * sqrt(min(fo, 1.)), heap = t0.g * .65 + t2.g * .35;
      vec2 fg = (t0.ba - .5) * vec2(4., 7.) + (t2.ba - .5) * vec2(6., 9.) * fine; vec3 fn = normalize(N0 * .6 + n * .4 - (S * fg.x + P * fg.y) * (.05 + .14 * fo)); float ao = mix(.30, 1., smoothstep(.15, .75, heap)), solid = smoothstep(.2, .9, fo * (.45 + .8 * heap)); vec3 L = normalize(-S * .80 + vec3(0., .42, 0.) + outward(s) * -g * .42);
      vec3 alb = mix(vec3(.46, .78, .80), vec3(1., 1., .97), solid), lit = uKey * mix(vec3(1., .86, .66), vec3(.62, .74, .70), smoothstep(.0, .4, w)) * .85 * pow(clamp(dot(fn, L), 0., 1.), 2.) * exp(-max(s - uCamS, 0.) / 60.) + vec3(.26, .46, .54) * ao * ao * (.65 + .5 * fn.y) + warmed(glow(.9 + 2.2 * solid), fire) * (.30 + .5 * into) * mix(.5, 1., ao); lit *= 1. + 1.2 * white * heap; /* froth against the night is cold and bright */ lit += vec3(.42, .60, .60) * white * (.2 + .8 * heap) * exp(-max(s - uCamS - 4., 0.) / 60.); col = mix(col, alb * lit * 1.05, cover * mix(.7, 1., solid)); }
    gl_FragColor = vec4(develop(haze(max(col, 0.), vW, vD)), keep); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
export const G_ = { uFire: W.uFire, uDim: { value: 1 } };
/** both walls. step = metres between two rows of points along the way, rows = how many up. → { group, sync(s of the eye, looks ahead?) } */
export function makeWalls({ step = .5, rows = 56, ahead = [80, 40], behind = 14, defines = {} } = {}) {
    const group = new THREE.Group(), parts = [];
    for (const [g, long] of [[1, ahead[0]], [-1, ahead[1]]]) {
        const cols = Math.ceil((long + behind) / step), P = new Float32Array((cols + 1) * (rows + 1) * 2), I = []; let k = 0; for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) { P[k++] = i; P[k++] = j / rows; if (i && j) { const a = i * (rows + 1) + j, b = a - 1, c = a - rows - 1, e = c - 1; I.push(e, c, b, b, c, a); } }
        const geo = new THREE.BufferGeometry(); geo.setAttribute("at2", new THREE.BufferAttribute(P, 2)); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((cols + 1) * (rows + 1) * 3), 3)); geo.setIndex(I);
        const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines, side: THREE.DoubleSide, alphaToCoverage: true, uniforms: { ...U, ...W, ...F, ...G_, uSide: { value: g }, uFrom: { value: 0 }, uStep: { value: step } } }), m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.userData.noShadow = true; m.name = g > 0 ? "outer" : "inner"; group.add(m); parts.push({ m, mat, geo, long });
    }
    return { group, sync(s, fore = true) { for (const p of parts) p.mat.uniforms.uFrom.value = Math.floor((s - (fore ? behind : p.long)) / step) * step; }, dispose() { for (const p of parts) { p.geo.dispose(); p.mat.dispose(); } group.removeFromParent(); } };
}
