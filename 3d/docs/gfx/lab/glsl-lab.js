// (in the place of look/glsl.js for dawn.html) the same light, and DUST that many feet have raised: thick at the ground, thin above the heads, bright toward the sun, dark behind whoever walks in it.
// Worked out per pixel from the two ends of the look, so it needs no picture of the depth and lies right behind and in front of everybody; 3 looks at the shadow picture (HIGH: 6) make the gaps of light between the walkers.
import { COMMON as C0 } from "/3d/js/features/story/look/glsl.js?plain";
const HEAD = `uniform vec4 uDust; uniform vec3 uDustC;
/* how much dust lies on the way from the eye to w (uDust: strength, how high it stands, how bright toward the sun, where it begins) */
float dustOn(vec3 w) { vec3 r = w - cameraPosition; float d = length(r), h = uDust.y, a = exp(-max(cameraPosition.y, 0.) / h), b = exp(-max(w.y, 0.) / h), s = w.y - cameraPosition.y; return uDust.x * max(d - uDust.w, 0.) * (abs(s) < .02 ? a : h * abs(a - b) / abs(s)); }
vec3 dustLight(vec3 v, float lit) { float g = max(dot(v, uKeyDir), 0.); return uDustC * (.10 + uDust.z * (.30 * g * g + pow(g, 9.))) * lit + around(vec3(0., 1., 0.)) * .16; }
`, BODY = `
vec3 dusty(vec3 c, vec3 w) { if (uDust.x <= 0.) return c; vec3 r = w - cameraPosition, v = normalize(r); float od = dustOn(w), n = vnoise(w.xz * .55 + vec2(-uTime * .22, uTime * .05)) * .6 + vnoise(vec2(dot(w.xz, vec2(-v.z, v.x)) * 1.7, w.y * 2.3 - uTime * .12)) * .4; od *= .55 + .9 * n; float f = 1. - exp(-od), lit = 1.;
#ifdef SHADOWED
#define RAYS 3
#define DARK .5
#endif
#ifdef SOFT
#define RAYS 6
#define DARK .28
#endif
#ifdef RAYS
    if (uShadowOn > .5) { float d = min(length(r), 16.), j = hash(gl_FragCoord.xy + fract(uTime) * 17.), s = 0., k = 0.; for (int i = 0; i < RAYS; i++) { float t = (float(i) + j) / float(RAYS); vec3 p = cameraPosition + v * mix(min(2., d * .5), d, t); vec4 q = uShadowM * vec4(p, 1.); float wt = exp(-max(p.y, 0.) / uDust.y) + .05; s += wt * texture(uShadow, q.xyz * .5 + .5 - vec3(0., 0., .001)); k += wt; } lit = mix(DARK, 1., s / k); }
#endif
    return mix(c, dustLight(v, lit), f); }
`;
const cut = "float tap(", all = C0.replace(cut, HEAD + cut).replace("vec3 haze(vec3 c, vec3 w, float d) {", BODY + "vec3 haze0(vec3 c, vec3 w, float d) {").replace("/* light → picture", "vec3 haze(vec3 c, vec3 w, float d) { return dusty(haze0(c, w, d), w); }\n/* light → picture");
export const COMMON = all, LIGHT = all.slice(0, all.indexOf(cut));
