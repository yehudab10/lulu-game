// WHAT STANDS IN FRONT OF THE HILL: the great wall with its half pillars, the royal hall, and the roofs of the town between, real and in stone. Made from the places session's table (the blocks hill_wall, hill_hall, roofs1…17:
// whoever moves them there moves them here), in the same light and the same finished colors as the painted picture behind it (hill.js).
//   const town = makeTown("sunrise" | "night" | "siege" | "burning" | "steps", blocks, { low, feast }); scene.add(town.obj); town.light(0…1); town.dispose()
// own: { sets, stairs } adds the baker's own roof (roof.js), on which she stands; feet([[x, z, size], …]) = who else does.
// One draw for all of it, one more for the neighbors' sukkos (feast: only on Sukkos). Nobody walks here. The wall stands at a third of its size, a third as far (the table): so do its stones.
import * as THREE from "three";
import { U } from "./light.js";
import { bakersRoof, ROOF_LIGHT } from "./roof.js";
import { lane, STREET_LIGHT, sunMap, skyDome } from "./street.js";
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* linear light, not paint. key: where the strong light comes from (x east, y up, z south), its color · up, low: the sky over it and around it · back: what the ground throws up · haze: the air between, how thick · lamp: windows at night */
export const LIGHT = {
    sunrise: { dir: [.975, .16, .14], key: [2.30, 1.52, .84], up: [.235, .27, .42], low: [.285, .215, .20], back: [.16, .105, .07], haze: [.60, .42, .33], thick: .0036, win: [.03, .03, .045] },
    night: { dir: [.70, .17, -.69], key: [.50, .29, .11], up: [.016, .020, .050], low: [.024, .019, .030], back: [.014, .009, .008], haze: [.052, .034, .042], thick: .0034, win: [.42, .19, .055] },
    siege: { dir: [-.35, .80, .48], key: [.92, .78, .54], up: [.33, .33, .32], low: [.36, .32, .24], back: [.20, .165, .11], haze: [.50, .42, .285], thick: .0062, win: [.05, .045, .04] },
    burning: { dir: [.60, .24, -.76], key: [.86, .235, .058], up: [.024, .008, .011], low: [.036, .010, .009], back: [.018, .006, .004], haze: [.088, .019, .012], thick: .0036, win: [.012, .006, .006] },
    steps: { dir: [-.88, .42, .22], key: [1.25, .98, .60], up: [.27, .27, .27], low: [.33, .285, .20], back: [.18, .14, .085], haze: [.50, .42, .285], thick: .0058, win: [.05, .045, .04] },
    // (in the street: the morning of Sukkos, the sun low at the lane's lower end; and late in the day nine years later, the sun in the west, dust)
    day: { dir: [.80, .44, .41], key: [3.0, 2.32, 1.42], up: [.295, .305, .335], low: [.30, .265, .235], back: [.20, .145, .085], haze: [.74, .72, .67], thick: .0042, win: [.085, .062, .046] },
    dust: { dir: [-.88, .42, .22], key: [2.0, 1.42, .74], up: [.265, .255, .235], low: [.265, .225, .16], back: [.17, .125, .07], haze: [.58, .47, .305], thick: .0085, win: [.05, .045, .04] },
};
const VERT = `attribute vec4 mat; varying vec3 vW, vN; varying vec2 vU; varying vec4 vM; uniform float uLift;
#ifdef LIT
#include <common>
#include <shadowmap_pars_vertex>
#endif
void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz - vec3(0., uLift, 0.); vN = mat3(modelMatrix) * normal; vU = uv; vM = mat; gl_Position = projectionMatrix * viewMatrix * w;
#ifdef LIT
    vec3 transformedNormal = normalMatrix * normal; vec4 worldPosition = w;
#include <shadowmap_vertex>
#endif
}`;
/* mat: x = what it is (0 stone of the great wall, 1 a house's wall, 2 a roof's floor, 3 an edge's top, 4 mats, 5 branches, 6 an opening), y = a number of its own, z = shade in the corners, w = how far under a roof's edge or a ledge */
const FRAG = `precision highp float;
#ifdef LIT
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#endif
varying vec3 vW, vN; varying vec2 vU; varying vec4 vM; uniform vec3 uDir, uKeyC, uUp, uLow, uBack, uHaze, uWin; uniform float uOwn, uThick, uK, uSun, uTime, uGrain, uLift;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
#ifdef LOW
float fb(vec2 p) { return ns(p) * .7 + ns(p * 3.1 + 7.) * .3; }
#else
float fb(vec2 p) { return ns(p) * .55 + ns(p * 2.3 + 7.) * .29 + ns(p * 5.1 + 3.) * .16; }
#endif
ROOF_LIGHT_HERE
/* rows of cut stone: x how deep the joint, y a number for each stone, z how far up in its row */
vec3 rows(vec2 u, float hgt, float len, float jt) {
#ifdef STREET
    jt *= .45;
#endif
    float y = u.y / hgt, r = floor(y), l = len * (.7 + 1.1 * hash(vec2(r, 3.7))), a = u.x / l + 17. * hash(vec2(r, 1.3)), c = floor(a), dx = min(fract(a), 1. - fract(a)) * l, dy = min(fract(y), 1. - fract(y)) * hgt, px = max(fwidth(u.x), fwidth(u.y)) * .8, w = jt + px; return vec3((1. - smoothstep(w * .45, w * 1.15, min(dx, dy))) * jt / w, hash(vec2(c, r)), fract(y)); }
STREET_LIGHT_HERE
void main() {
    vec3 n = normalize(vN), alb; if (!gl_FrontFacing) n = -n; float t = floor(vM.x + .5), ao = 1. - vM.z, j = 0., glow = 0., lump = 0.;
    if (t > 8.5 && t < 9.5) { t = 0.; }
#ifdef STREET
    if (t > 11.5) { alb = street(t, j, ao, n); } else
#endif
    if (t > 7.5 && t < 8.5) { /* branches laid across each other, with gaps one hardly sees through */ vec2 a = vU * 1.; float s1 = ns(vec2(a.x * 3. + a.y * 1.2, a.y * 16. - a.x * 3.) + vM.y * 40.), s2 = ns(vec2(a.y * 3.4 - a.x, a.x * 15. + a.y * 4.) + vM.y * 70.), s = max(s1, s2); if (s < .40) discard; float fi = max(ns(vec2(a.x * 13. + a.y * 4., a.y * 66. - a.x * 9.)), ns(vec2(a.y * 14. - a.x * 5., a.x * 61. + a.y * 14.))); alb = mix(vec3(.040, .054, .023), vec3(.180, .190, .074), smoothstep(.40, .95, s) * .55 + .45 * smoothstep(.35, .95, fi)) * (.62 + .55 * ns(a * 2.)) * mix(1., .45 + .75 * fi, .8); } else if (t < .5 || (t > 6.5 && t < 7.5)) { /* long stones, a flat rim round each */ if (t > 6.5) { float pit = vM.y * 10., e = abs(fract(vU.x / pit) - .5) * pit - .16 * pit; ao *= mix(1. - .80 * exp(-max(e, 0.) / (.15 * pit)), 1., step(e, -.0)) * (1. - .55 * exp(vM.w / .30)); } vec3 r = rows(vU, .40, 1.25, .026); alb = vec3(.56, .455, .315) * (vM.x > 8.5 ? 1.22 : 1.) * (.87 + .22 * r.y) * (.88 + .24 * fb(vU * 1.7)); alb = mix(alb, vec3(.42, .36, .29), .5 * smoothstep(.55, .85, fb(vU * vec2(.35, .10) + 5.))); j = r.x; alb *= 1. + .10 * smoothstep(.75, .97, r.z) - .08 * smoothstep(.2, .0, r.z); }
#ifdef STREET
    else if (t < 1.5) { /* a house, close by: stones as they were found, under plaster that has come off here and there */ float s = floor(vM.y * 2000. + .5) / 50., f = fb(vU * .62 + s), off = smoothstep(.47, .56, f + .16 * (ns(vU * 5.) - .5)); float px = max(fwidth(vU.x), fwidth(vU.y)), nr = 1. - smoothstep(.004, .016, px); vec3 pl = mix(vec3(.58, .485, .355), vec3(.70, .60, .455), hash(vec2(s, 1.))) * mix(vec3(1.), vec3(1.04, .94, .84), hash(vec2(s, 5.))) * (.86 + .26 * fb(vU * 1.6 + s)); { float k = abs(ns(vU * 1.9 + s + .35 * ns(vU * 7.)) - .5); pl *= 1. - .34 * nr * smoothstep(.012, .0, k) * smoothstep(.45, .7, ns(vU * .8 + s + 5.)); } /* straw in it, and grains of sand */ pl *= 1. + nr * (.20 * (ns(vU * 38.) - .5) + .22 * (ns(vU * 95.) - .5) + .18 * (ns(vec2(vU.x * 26. + vU.y * 9., vU.y * 150.)) - .5));
        alb = pl; if (off > .001) { vec2 c = rubble((vU + s + .035 * vec2(ns(vU * 6.), ns(vU * 6. + 9.))) * vec2(5.6, 8.4)); float e = smoothstep(.0, .13 + px * 7., c.x); alb = mix(pl, mix(vec3(.31, .245, .17), vec3(.52, .435, .32) * (.62 + .62 * c.y) * (.82 + .30 * ns(vU * 21.) + .12 * nr * ns(vU * 80.)), e), off); lump = off * (smoothstep(-.02, .34, c.x) - .5); } j = .40 * (1. - abs(off * 2. - 1.)); alb *= 1. - .20 * smoothstep(.45, .9, ns(vec2(vU.x * 2.2 + s, vU.y * .25))) * smoothstep(-2.4, .2, vM.w); }
#endif
    else if (t < 1.5) { /* a house: field stones under old plaster, that has come off here and there */ float s = vM.y * 40., off = smoothstep(.50, .70, fb(vU * .75 + s)); vec3 r = rows(vU + s, .17, .27, .012); vec3 pl = mix(vec3(.60, .52, .40), vec3(.68, .56, .42), hash(vec2(s, 1.))) * (.88 + .24 * fb(vU * 1.3 + s)); alb = mix(pl, vec3(.50, .43, .33) * (.80 + .32 * r.y), off * .8); j = r.x * mix(.05, .75, off); alb *= 1. - .22 * smoothstep(.45, .9, ns(vec2(vU.x * 2.2 + s, vU.y * .25))) * smoothstep(-2.4, .2, vM.w); }
    else if (t < 2.5) { /* lime and clay, rolled flat after every rain */ alb = vec3(.63, .555, .43) * (.84 + .30 * fb(vU * .8 + vM.y * 30.)) * (.95 + .09 * ns(vec2(vU.x * .5, vU.y * 7.))); alb = mix(alb, vec3(.44, .37, .28), .45 * smoothstep(.58, .8, fb(vU * .45 + vM.y * 11.))); }
    else if (t < 3.5) alb = vec3(.70, .61, .47) * (.85 + .28 * fb(vU * 2.));
    else if (t < 4.5) { float w = sin(vU.x * 95.) * sin(vU.y * 60. + 3.14 * step(0., sin(vU.x * 95.))); alb = vec3(.55, .43, .25) * (.82 + .10 * w / (1. + 60. * fwidth(vU.x)) + .25 * ns(vU * 3.)); }
    else if (t < 5.5) alb = mix(vec3(.060, .082, .034), vec3(.150, .165, .066), ns(vU * 6. + vM.y * 9.)) * (.7 + .6 * ns(vU * 17.));
    else if (t > 9.5 && t < 10.5) alb = vec3(.30, .20, .12) * (.62 + .5 * ns(vec2(vU.x * 60., vU.y * 3. + vM.y * 30.)) + .2 * vM.y); else if (t > 10.5) { float s = vM.y * 5.; vec3 a = s < 1. ? vec3(.46, .36, .23) : s < 2. ? vec3(.30, .17, .11) : s < 3. ? vec3(.52, .47, .37) : s < 4. ? vec3(.20, .215, .24) : vec3(.40, .29, .13); alb = a * (.72 + .5 * ns(vec2(vU.x * 26., vU.y * 5. + s))) * (.85 + .2 * step(.5, fract(vU.y * 5.)) * step(3., s)); }
    else { alb = vec3(.05); glow = step(.62, vM.y) * (.55 + .45 * vM.y); }
#ifdef STREET
    if (t > 3.5 && t < 4.5) alb *= vec3(.72, .70, .66); if (t > 11.5 && t < 18.5) { float px = max(fwidth(vU.x), fwidth(vU.y)), nr = 1. - smoothstep(.004, .016, px); alb *= 1. + nr * (.16 * (ns(vU * 34.) - .5) + .20 * (ns(vU * 90.) - .5)); }
#endif
    alb *= 1. - .50 * j;
    // the light: from there, over the edge of the town, first on what is highest (sunrise); from the hill (night, fire): it lies on the roofs and on whatever looks that way
    float ndl = dot(n, uDir), hi = uSun > 0. ? smoothstep(-1.4, 1.4, vW.y - mix(7., -4.5, uK) + 1.2 * (fb(vW.xz * .16) - .5)) : 1., amt = uSun > 0. ? smoothstep(.0, .35, uK) : uK, key = max(ndl, 0.) * hi * (t < 1.5 || t > 3.5 ? 1. : 1.15) * (t > 6.5 && t < 7.5 ? .9 : 1.); vec3 L = mix(uLow, uUp, .5 + .5 * n.y) + uBack * max(.35 - n.y * .5, 0.);
    if (uSun > 0.) L *= mix(.62, 1., smoothstep(0., .45, uK)); L *= mix(.34, 1., ao) * mix(1., .70, smoothstep(-.5, .0, vM.w) * step(t, 1.5) * step(-.001, .5 - abs(n.y)));
#ifdef STREET
    { float up = vW.y - ground(vW), wall = step(abs(n.y), .5), in_ = step(10.05, vW.z) * step(vW.z, 13.95) * step(vW.x, 44.05) * step(-8.4, vW.x), sky = mix(1., mix(.46, 1., smoothstep(-.1, 4.2, up)), in_), sun = sunny(vW, n);
#ifdef LIT
        sun = min(sun, getShadowMask());
#endif
        ao *= 1. - wall * .42 * exp(-max(up, 0.) / .32); alb *= mix(vec3(1.), vec3(.80, .74, .66), wall * smoothstep(.75, .0, up + .35 * ns(vW.xz * 1.3 + vW.y)) * step(-.3, up)); amt *= sun; L = L * sky + uKeyC * vec3(.075, .062, .045) * in_ * (1. - .5 * uDusty); if (n.y > .5 && up < .3) { float f = feet(vW); L *= f; amt *= mix(1., f, .5); } }
#else
    if (uOwn > .5 && within(vW)) { float s = through(vW + n * .02, uDir); amt *= t > 4.5 && t < 5.5 ? 1. : s; L *= open_(vW) * (n.y > .5 && vW.y < .06 ? feet(vW) : 1.); }
#endif
#if defined(STREET) && !defined(LOW)
    if (t < 1.5 || (t > 11.5 && t < 12.5) || (t > 14.5 && t < 15.5)) { vec2 g = vec2(.055, .045); float rough = t < .5 ? .45 : t < 1.5 ? 1. : .5; float px = max(fwidth(vU.x), fwidth(vU.y)), n1 = 1. - smoothstep(.002, .010, px), n2 = 1. - smoothstep(.006, .03, px); key *= clamp(1. + rough * (.50 * (ns(vU * 8.) - ns((vU + g) * 8.)) + .75 * n2 * (ns(vU * 27.) - ns((vU + g * .32) * 27.)) + 1.1 * n1 * (ns(vU * 80.) - ns((vU + g * .11) * 80.))) + .9 * lump, .3, 1.7); }
#endif
    vec3 c = alb * (L * 1.55 + uKeyC * key * amt * mix(.55, 1., ao)); c += uKeyC * alb * .055 * amt * (1. - vM.z); if (t > 3.5 && t < 5.5) c += alb * uKeyC * max(-ndl, 0.) * hi * (t < 4.5 ? .30 : .55) * (uSun > 0. ? smoothstep(.0, .35, uK) : uK);          /* (straw and leaves let light through) */
#ifdef STREET
    if (t > 23.5) { /* (the cloth over a door: the light comes through it, and one line of sun lies across it) */ float b = vU.y + vU.x * .55; c = alb * (L * 1.45 + uKeyC * (.10 + .55 * max(key * amt, smoothstep(.62, .70, b) * (1. - smoothstep(.90, .98, b))))); }
#endif
    if (glow > 0.) c = uWin * glow * (.9 + .1 * sin(uTime * 1.3 + vM.y * 50.)); else if (t > 5.5 && t < 6.5)
#ifdef STREET
        c = uWin * vec3(1.3, .95, .68) * (.35 + .5 * ns(vU * 2.) + .8 * smoothstep(.5, .0, fract(vU.y * .5)));
#else
        c = uWin * .25 * step(uWin.r, .1);
#endif
    float d = length(vW + vec3(0., uLift, 0.) - cameraPosition), hz = 1. - exp(-max(d - 9., 0.) * uThick * (1. + .6 * smoothstep(3., -7., vW.y))); c = mix(c, uHaze * (uSun > 0. ? mix(.55, 1., smoothstep(0., .4, uK)) : mix(.45, 1., amt)), hz);
    gl_FragColor = vec4(pow(max(c, 0.) / (1. + .30 * c), vec3(1. / 2.2)) + (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain, 1.);
}`;
export function makeTown(kind, blocks, { low = false, own = null, street = null, /* the whole of it stands so much higher than the table says: the roof seen from its own courtyard (play/house.js) */ lift = 0, feast = kind === "sunrise" || kind === "night" || kind === "day" } = {}) {
    const P = LIGHT[kind]; if (!P) throw new Error(`town: no light "${kind}"`); const obj = new THREE.Group(), trash = []; obj.name = "town";
    const book = () => ({ p: [], n: [], u: [], m: [], i: [] }), town = book(), huts = book(), away = book(), awayHuts = book();          // (away: what isn't there while one looks up to the hill from the lane)
    // one surface: corners a b c d going round, seen from outside; uv in metres; mat for all four or for each
    const quad = (B, q, uv, m) => { const k = B.p.length / 3, e = (a, b) => q[b].map((v, i) => v - q[a][i]), a = e(0, 1), b = e(0, 3), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n) || 1; q.forEach((v, i) => { B.p.push(...v); B.n.push(n[0] / l, n[1] / l, n[2] / l); B.u.push(...uv[i]); B.m.push(...(m[0].length ? m[i] : m)); }); B.i.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    // a turned box's own metres → the stage: x along, z across, y up from the ground of the block
    const frame = b => { const t = (b.turn || 0) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return (x, y, z) => [b.x + x * c + z * s, y, b.z - x * s + z * c]; };
    const box = (B, F, x0, x1, y0, y1, z0, z1, m, { top = 3, bottom = false, sides = "nswe", hang = null } = {}) => {
        const L = x1 - x0, D = z1 - z0, H = v => (hang == null ? v - y1 : v - hang), w = (a, b, len, u0) => { const lo = [m[0], m[1], m[2] ?? .35, H(y0)], up = [m[0], m[1], m[3] ?? 0, H(y1)]; quad(B, [a(y0), b(y0), b(y1), a(y1)], [[u0, y0], [u0 + len, y0], [u0 + len, y1], [u0, y1]], [lo, lo, up, up]); };
        if (sides.includes("s")) w(y => F(x0, y, z1), y => F(x1, y, z1), L, x0); if (sides.includes("n")) w(y => F(x1, y, z0), y => F(x0, y, z0), L, x0 + 31); if (sides.includes("e")) w(y => F(x1, y, z1), y => F(x1, y, z0), D, z0 + 57); if (sides.includes("w")) w(y => F(x0, y, z0), y => F(x0, y, z1), D, z0 + 83);
        if (top != null) quad(B, [F(x0, y1, z1), F(x1, y1, z1), F(x1, y1, z0), F(x0, y1, z0)], [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], [top, m[1], 0, 0]); if (bottom) quad(B, [F(x0, y0, z0), F(x1, y0, z0), F(x1, y0, z1), F(x0, y0, z1)], [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], [m[0], m[1], .5, 0]);
    };
    const wall = (b, k = 1) => {          // flat long stones below; above them half pillars, and a ledge over their heads
        const F = frame(b), L = b.w / 2, D = b.d / 2, top = b.y + b.h, foot = top - 4.7 * k, led = .5 * k, s = b.id === "hill_hall" ? 11 : 3; box(town, F, -L, L, b.y, foot, -D, D, [0, .5, .30, .04], { top: null }); { const y0 = foot, y1 = top - led, pit = b.w / Math.floor(b.w / (1.53 * k)), lo = [7, pit / 10, .06, y0 - y1], up = [7, pit / 10, .06, 0], uv = [[0, y0], [b.w, y0], [b.w, y1], [0, y1]]; quad(town, [F(-L, y0, D), F(L, y0, D), F(L, y1, D), F(-L, y1, D)], uv, [lo, lo, up, up]); quad(town, [F(L, y0, -D), F(-L, y0, -D), F(-L, y1, -D), F(L, y1, -D)], uv, [lo, lo, up, up]); for (const [x, s] of [[-L, 1], [L, -1]]) quad(town, [F(x, y0, -D * s), F(x, y0, D * s), F(x, y1, D * s), F(x, y1, -D * s)], [[0, y0], [b.d, y0], [b.d, y1], [0, y1]], [[0, .5, .06, y0 - y1], [0, .5, .06, y0 - y1], [0, .5, .1, 0], [0, .5, .1, 0]]); } box(town, F, -L, L, top - led, top, -D - .20 * k, D + .20 * k, [0, .5, .05, 0], { bottom: true, hang: top });
        const step = 1.53 * k, n = Math.floor(b.w / step); for (let i = 0; i < n; i++) { const x = -L + (i + .5) * b.w / n, w = .235 * k; for (const [z0, z1, side] of [[D, D + .17 * k, "s"], [-D - .17 * k, -D, "n"]]) { box(town, F, x - w, x + w, foot, top - led, z0, z1, [9, rnd(i + s), .0, .0], { top: null, sides: side }); box(town, F, x - w, x + w, foot, top - led, z0, z1, [0, rnd(i + s), .42, .50], { top: null, sides: "we" }); /* (where it meets the wall it's a little darker) */ } }
        for (const [z0, z1, side] of [[D, D + .10 * k, "s"], [-D - .10 * k, -D, "n"]]) box(town, F, -L, L, foot - .16 * k, foot, z0, z1, [0, .3, .1, 0], { sides: side });
    };
    const house = (b, i, { K = town, sides = "nswe", win = "swe", huts: sukkah = true } = {}) => {
        const F = frame(b), L = b.w / 2, D = b.d / 2, top = b.y + b.h, r = q => rnd(i * 13.7 + q), rail = .55 + .35 * r(1), th = .24, m = [1, r(2)];
        box(K, F, -L, L, b.y, top + rail, -D, D, [...m, .75, .0], { top: null, sides }); quad(K, [F(-L, top, D), F(L, top, D), F(L, top, -D), F(-L, top, -D)], [[-L, D], [L, D], [L, -D], [-L, -D]], [2, r(3), 0, 0]);
        for (const [x0, x1, z0, z1, inn] of [[-L, L, D - th, D, "n"], [-L, L, -D, -D + th, "s"], [-L, -L + th, -D + th, D - th, "e"], [L - th, L, -D + th, D - th, "w"]]) box(K, F, x0, x1, top, top + rail, z0, z1, [...m, .30, 0], { sides: inn });          // (a rail round every roof: Devarim 22:8)
        // openings, few and small; at night there's a light behind one or the other
        for (const [side, len] of [["s", b.w], ["w", b.d], ["e", b.d]]) if (win.includes(side)) for (let q = 0; q < Math.floor(len / 2.6); q++) { if (r(20 + q * 3 + len) < .45) continue; const a = -len / 2 + (q + .5) * len / Math.floor(len / 2.6) + (r(q + 5) - .5) * .7, y = top - 1.25 - .5 * r(q + 6) - (r(q + 9) > .6 ? 2.7 : 0), w = .20 + .10 * r(q + 7), h = .32 + .14 * r(q + 8), e = .012, P4 = side === "s" ? [[a - w, D + e], [a + w, D + e]] : side === "e" ? [[L + e, -a + w], [L + e, -a - w]] : [[-L - e, a - w], [-L - e, a + w]]; quad(K, [F(P4[0][0], y - h, P4[0][1]), F(P4[1][0], y - h, P4[1][1]), F(P4[1][0], y + h, P4[1][1]), F(P4[0][0], y + h, P4[0][1])], [[0, 0], [1, 0], [1, 1], [0, 1]], [6, r(q + 40 + len), 0, -1]); }
        // what stands on a roof: the head of the stair, the stone roller, a jar's place
        if (b.w * b.d > 34 && r(10) > .3) { const w = 1.0 + .5 * r(11), d = 1.1 + .5 * r(12), x = (r(13) > .5 ? 1 : -1) * (L - th - w), z = (r(14) > .4 ? 1 : -1) * (D - th - d); box(K, F, x - w, x + w, top, top + 1.75 + .3 * r(15), z - d, z + d, [1, r(16), .45, 0], { top: 2 }); }
        if (r(17) > .45) { const x = (r(18) - .5) * b.w * .5, z = (r(19) - .5) * b.d * .4, g = 8, R = .15, l = .42; for (let q = 0; q < g; q++) { const a0 = q / g * 6.2832, a1 = (q + 1) / g * 6.2832, A = a => [Math.sin(a) * R, R + Math.cos(a) * R]; const [u0, v0] = A(a0), [u1, v1] = A(a1); quad(K, [F(x - l, top + v1, z + u1), F(x + l, top + v1, z + u1), F(x + l, top + v0, z + u0), F(x - l, top + v0, z + u0)], [[0, q * .1], [l * 2, q * .1], [l * 2, q * .1 + .1], [0, q * .1 + .1]], [3, r(3), .1, 0]); } }
        // on Sukkos a sukkah on nearly every roof: mats on three sides, branches over it
        if (sukkah && r(21) > .22 && b.w > 7 && b.d > 4.2) { const w = 1.3 + .7 * r(22), d = 1.05 + .5 * r(23), x = (r(24) - .5) * (b.w - 2 * w - 1.4), z = (r(25) - .5) * Math.max(0, b.d - 2 * d - .9), hh = 1.9, m4 = [4, r(26), .35, .05]; box(huts, F, x - w, x + w, top, top + hh, z - d, z + d, m4, { top: null, sides: r(27) > .5 ? "swn" : "sen" });
            { const y = top + hh, g = .28; for (const [dy, s] of [[0, .2], [.07, .7]]) quad(huts, [F(x - w - g, y + dy, z + d + g), F(x + w + g, y + dy, z + d + g), F(x + w + g, y + dy + .03, z - d - g), F(x - w - g, y + dy + .03, z - d - g)], [[0, 0], [2 * (w + g), 0], [2 * (w + g), 2 * (d + g)], [0, 2 * (d + g)]], [8, s, .25, 0]); }          // (it has to give more shade than sun: a thick layer, and single branches over it)
            for (let q = 0; q < 90; q++) { const a = rnd(i * 91 + q) * 6.283, px = x + (rnd(i * 7 + q * 3) - .5) * (2 * w + .5), pz = z + (rnd(i * 5 + q * 7) - .5) * (2 * d + .5), l = .24 + .34 * rnd(q + i * 3), wd = .035 + .035 * rnd(q * 9 + i), y = top + hh + .02 + .10 * rnd(q * 3 + i), dy = -.03 - .20 * rnd(q * 11 + i), c = Math.cos(a), s = Math.sin(a); quad(huts, [F(px - s * wd, y, pz + c * wd), F(px + c * l, y + dy, pz + s * l), F(px + s * wd, y + .02, pz - c * wd), F(px - c * l * .7, y + dy * .4, pz - s * l * .7)], [[0, 0], [1, 0], [1, 1], [0, 1]], [5, rnd(q + i * 17), .1, 0]); } }
        return rail;
    };
    if (street) lane({ quad, box, house, rnd, near: town, far: away, leaf: huts, leafFar: awayHuts }, { blocks, ...street }, feast); else for (const b of blocks) { if (b.id === "hill_wall" || b.id === "wall") wall(b); else if (b.id === "hill_hall") wall(b, 1.6); else if (/^roofs\d/.test(b.id) && kind !== "steps") house(b, +b.id.slice(5)); }
    if (kind !== "steps" && !street) quad(town, [[-70, -8.98, 24], [70, -8.98, 24], [70, -8.98, -170], [-70, -8.98, -170]], [[0, 0], [140, 0], [140, 194], [0, 194]], [2, .4, .55, 0]);
    if (own) bakersRoof({ quad, box, frame, stone: town, leaf: huts, rnd }, blocks, own.sets, own.stairs, feast);
    const v3 = a => ({ value: new THREE.Vector3(...a) }), u = { uDir: { value: new THREE.Vector3(...P.dir).normalize() }, uKeyC: v3(P.key), uUp: v3(P.up), uLow: v3(P.low), uBack: v3(P.back), uHaze: v3(P.haze), uWin: v3(P.win), uThick: { value: P.thick }, uOwn: { value: own ? 1 : 0 }, uFeast: { value: feast ? 1 : 0 }, uFeet: { value: Array.from({ length: 14 }, () => new THREE.Vector3()) }, uK: { value: 1 }, uLift: { value: lift }, uSun: { value: kind === "sunrise" ? 1 : 0 }, uTime: U.uTime, uGrain: U.uGrain }; const lit = street && !low; let sun = null;
    if (street) { sun = sunMap(low ? 1024 : 2048, P.dir, [new THREE.Vector3(-26, -12, -60), new THREE.Vector3(62, 15, 42)]); Object.assign(u, { uSunMap: { value: sun.texture }, uSunM: { value: sun.matrix }, uSunPx: { value: sun.px }, uDusty: { value: feast ? 0 : 1 } }, lit ? THREE.UniformsUtils.clone(THREE.UniformsLib.lights) : {}); trash.push(sun); }
    const make = (B, side) => { if (!B.i.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(B.u, 2)); g.setAttribute("mat", new THREE.Float32BufferAttribute(B.m, 4)); g.setIndex(B.i); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: { ...(low ? { LOW: 1 } : {}), ...(street ? { STREET: 1 } : {}), ...(lit ? { LIT: 1 } : {}) }, lights: !!lit, uniforms: u, vertexShader: VERT, fragmentShader: FRAG.replace("ROOF_LIGHT_HERE", street ? "" : ROOF_LIGHT).replace("STREET_LIGHT_HERE", street ? STREET_LIGHT : ""), side })); m.receiveShadow = !!lit; m.userData.noShadow = true; trash.push(g, m.material); obj.add(m); return m; };
    const a = make(town, THREE.FrontSide), h = make(huts, THREE.DoubleSide); if (a) a.name = "town_stone"; if (h) { h.name = "town_sukkos"; h.visible = feast; }
    const fa = make(away, THREE.FrontSide), fh = make(awayHuts, THREE.DoubleSide); let dome = null; if (street) { fa.name = "town_far"; if (fh) fh.name = "town_far_leaves"; dome = skyDome(kind, P.dir); obj.add(dome); trash.push(dome.geometry, dome.material); const all = [a, h, fa, fh].filter(Boolean).map(m => m.geometry); for (const m of [a, h, fa, fh, dome]) if (m) m.onBeforeRender = r => sun.draw(r, all); }
    return { obj, kind, /** the street's own sun shadow (street.js › sunMap) */ sun, triangles: (town.i.length + away.i.length + awayHuts.i.length + (feast ? huts.i.length : 0)) / 3, /** (from the steps, looking up: the sheet with the hill is the sky, and what would hide it is away) */ up(on) { for (const m of [fa, fh, dome]) if (m) m.visible = !on; }, /** as in hill.js: how far the light has come */ light(k) { u.uK.value = Math.max(0, Math.min(1, k)); return this; }, feet(l) { u.uFeet.value.forEach((v, i) => l[i] ? v.set(...l[i]) : v.set(0, 0, 0)); }, dispose() { obj.removeFromParent(); trash.forEach(t => t.dispose()); } };
}
