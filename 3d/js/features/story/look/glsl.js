// WHAT LIGHT DOES HERE. Pieces of shader every material of the story shares, so stone, skin and sky are one picture.
import { LAMPS } from "./light.js";
const ALL = `
uniform float uTime, uExpo, uSat, uContrast, uGrain, uShadowOn, uShadowPx, uLampShadowOn; uniform vec3 uSkyUp, uSkyLow, uGround, uGlow, uGlowDir, uKeyDir, uKey, uFill, uFog, uFogD, uLift, uGain;
uniform float uVig; uniform vec2 uScreen; uniform vec4 uCapA[6], uCapB[6];
uniform vec4 uLampP[${LAMPS}]; uniform vec3 uLampC[${LAMPS}]; uniform highp sampler2DShadow uShadow, uLampShadow; uniform mat4 uShadowM, uLampM;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
/* the sky and the ground all round, seen by a surface that faces n */
vec3 around(vec3 n) { float u = n.y; vec3 c = mix(uSkyLow, uSkyUp, smoothstep(-.1, .9, u)); c = mix(c, uGround, smoothstep(.15, -.75, u)); float g = max(dot(n, uGlowDir) * .5 + .5, 0.); return c + uGlow * g * g * g; }
uniform vec4 uTread; uniform vec3 uTreadC;
/* dust that many feet have raised, on the way from the eye to w: thick at the ground, thin above the heads. uTread = strength, how high it stands, how bright toward the sun, where it begins */
float dustOn(vec3 w) { vec3 r = w - cameraPosition; float d = length(r), h = uTread.y, a = exp(-max(cameraPosition.y, 0.) / h), b = exp(-max(w.y, 0.) / h), s = w.y - cameraPosition.y; return uTread.x * max(d - uTread.w, 0.) * (abs(s) < .02 ? a : h * abs(a - b) / abs(s)); }
vec3 dustLight(vec3 v, float lit) { float g = max(dot(v, uKeyDir), 0.); return uTreadC * (.10 + uTread.z * (.30 * g * g + pow(g, 9.))) * lit + around(vec3(0., 1., 0.)) * .16; }
float tap(highp sampler2DShadow m, vec4 q, float bias) {
    vec3 p = q.xyz / q.w * .5 + .5; if (q.w <= 0. || any(lessThan(p.xy, vec2(.004))) || any(greaterThan(p.xy, vec2(.996))) || p.z > 1.) return 1.; p.z -= bias;
#ifdef SOFT
    float a = hash(gl_FragCoord.xy) * 6.283, s = 0.; for (int i = 0; i < 8; i++) { float r = sqrt(float(i) + .5) * uShadowPx * 1.15, t = a + float(i) * 2.4; s += texture(m, vec3(p.xy + vec2(cos(t), sin(t)) * r, p.z)); } return s / 8.;
#else
    vec2 e = vec2(uShadowPx, -uShadowPx) * .75; return (texture(m, vec3(p.xy + e.xx, p.z)) + texture(m, vec3(p.xy + e.yy, p.z)) + texture(m, vec3(p.xy + e.xy, p.z)) + texture(m, vec3(p.xy + e.yx, p.z))) * .25;
#endif
}
float keyShade(vec3 w, vec3 n) { return uShadowOn < .5 ? 1. : tap(uShadow, uShadowM * vec4(w + n * .018, 1.), .0012); }
float lampShade(vec3 w, vec3 n) { return uLampShadowOn < .5 ? 1. : tap(uLampShadow, uLampM * vec4(w + n * .018, 1.), .0008); }
/* what people standing here take away: .x of the open sky, .y of the far light, .z of the first lamp */
vec3 folk(vec3 p, vec3 n) { vec3 o = vec3(1.); for (int i = 0; i < 6; i++) { if (uCapA[i].w <= 0.) continue; vec3 a = uCapA[i].xyz, b = uCapB[i].xyz, pa = p - a, ba = b - a; if (dot(pa, pa) > 16.) continue; float bb = dot(ba, ba), h = clamp(dot(pa, ba) / bb, 0., 1.), r = mix(uCapA[i].w, uCapB[i].w, h); vec3 d = h * ba - pa; float l = length(d); o.x *= 1. - clamp(max(.25, dot(-n, -d) / l * .5 + .5) * r * r * 1.9 / (l * l), 0., .82);
#ifndef SOFT
#ifndef SHADOWED
    for (int k = 0; k < 2; k++) { vec3 tl = uLampP[0].xyz - p; float far = k == 0 ? 99. : length(tl); vec3 L = k == 0 ? uKeyDir : tl / far, d0 = a - p; float b1 = dot(L, ba), s = clamp((b1 * dot(L, d0) - dot(ba, d0)) / max(bb - b1 * b1, .0005), 0., 1.); vec3 c = d0 + ba * s; float t = dot(c, L); if (t <= .03 || t > far - .05) continue; float R = mix(uCapA[i].w, uCapB[i].w, s) * .92, q = length(c - L * t) - R, e = smoothstep(-.35 * R - .02 * t, .03 + t * (k == 0 ? .12 : .10), q); if (k == 0) o.y *= e; else o.z *= e; }
#endif
#endif
    } return o; }
/* bright toward the sun, dark behind whoever walks in it: MEDIUM looks at the shadow picture 3 times on the way, HIGH 6, LOW never */
vec3 dusty(vec3 c, vec3 w) { vec3 r = w - cameraPosition, v = normalize(r); float od = dustOn(w), n = vnoise(w.xz * .55 + vec2(-uTime * .22, uTime * .05)) * .6 + vnoise(vec2(dot(w.xz, vec2(-v.z, v.x)) * 1.7, w.y * 2.3 - uTime * .12)) * .4; od *= .55 + .9 * n; float lit = 1.;
#if defined(SHADOWED) || defined(SOFT)
#ifdef SOFT
    const int RAYS = 6; const float DARK = .28;
#else
    const int RAYS = 3; const float DARK = .5;
#endif
    if (uShadowOn > .5) { float d = min(length(r), 16.), j = hash(gl_FragCoord.xy + fract(uTime) * 17.), s = 0., k = 0.; for (int i = 0; i < RAYS; i++) { vec3 p = cameraPosition + v * mix(min(2., d * .5), d, (float(i) + j) / float(RAYS)); float wt = exp(-max(p.y, 0.) / uTread.y) + .05; s += wt * texture(uShadow, (uShadowM * vec4(p, 1.)).xyz * .5 + .5 - vec3(0., 0., .001)); k += wt; } lit = mix(DARK, 1., s / k); }
#endif
    return mix(c, dustLight(v, lit), 1. - exp(-od)); }
vec3 air(vec3 c, vec3 w, float d) { float f = 1. - exp(-d * uFogD.x * (1. + 1.2 * exp(-max(w.y, 0.) * .55))); vec3 v = normalize(w - cameraPosition); return mix(c, uFog + uGlow * .35 * pow(max(dot(v, uGlowDir), 0.), 4.), f); }
vec3 haze(vec3 c, vec3 w, float d) { c = air(c, w, d); return uTread.x > 0. ? dusty(c, w) : c; }
/* light → picture: a soft shoulder, colour kept in the brights, then the moment's grade */
#ifdef BLOCK
vec3 print(vec3 c) { /* four blocks: ink, slate, clay, paper — the change from one to the next is cut in lines */
    c *= uExpo; float l = pow(dot(c, vec3(.3, .55, .15)), .5) * 1.12, warm = clamp((c.r - c.b) / (c.r + c.b + .02) * 1.5 - .15, 0., 1.); vec2 p = gl_FragCoord.xy / uShadowPx * .0009765; float a = fract((p.x * .5 + p.y + 5. * vnoise(p * .035)) / 4.6), h = abs(a - .5) * 2.; h = (h - .5) * .30 + (vnoise(p * .33) - .5) * .06; l += h * step(.02, l);
    vec3 ink = vec3(.075, .075, .115), sl = mix(vec3(.20, .23, .34), vec3(.34, .20, .17), warm), cl = mix(vec3(.47, .49, .56), vec3(.74, .46, .28), warm), pa = mix(vec3(.80, .78, .72), vec3(.97, .80, .53), warm); float e = .035; return mix(mix(mix(ink, sl, smoothstep(.17 - e, .17 + e, l)), cl, smoothstep(.40 - e, .40 + e, l)), pa, smoothstep(.70 - e, .70 + e, l)); }
#endif
uniform float uMountRaw, uMountLook; vec3 mountFilm(vec3 x) { x = max(x, 0.); return clamp((x * (2.30 * x + .05)) / (x * (2.18 * x + .60) + .12), 0., 1.); }
vec3 develop(vec3 c) { if (uMountRaw > .5) return c * 1.5; if (uMountRaw < -.5) { c *= .69 * uMountLook; float l = dot(c, vec3(.3, .55, .15)); c = mix(mountFilm(c), c / max(l, 1e-4) * mountFilm(vec3(l)), .55); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
#ifdef BLOCK
    return print(c);
#endif
    c *= uExpo; float l = dot(c, vec3(.25, .62, .13)); vec3 a = c * (1. + c * .11) / (1. + c * .92), b = c * ((1. + l * .11) / (1. + l * .92)); c = mix(a, b, .35); c = pow(max(c, 0.), vec3(1. / 2.2));
    l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, uSat); c = (c - .42) * uContrast + .42; c = c * uGain + uLift * (1. - c); if (uVig > 0.) { vec2 p = gl_FragCoord.xy / uScreen - .5; c *= 1. - uVig * smoothstep(.15, .85, dot(p, p) * 2.2); } return clamp(c, 0., 1.);
}
`;

/** for a vertex shader: only the light, nothing that needs a pixel */
export const COMMON = ALL, LIGHT = ALL.slice(0, ALL.indexOf("float tap("));
/** light that has come through moving water, on whoever stands beside it */
export const NETS = `uniform sampler2D uNetT; uniform float uNets; vec3 netsOn(vec3 w, vec3 n) { if (uNets <= 0.) return vec3(0.); vec2 p = vec2(w.x + w.z * .55 + w.y * .30, w.z - w.x * .45 + w.y * .85) * .30; float a = texture2D(uNetT, p + vec2(uTime * .031, uTime * .022)).g, b = texture2D(uNetT, p.yx * 1.31 + vec2(-uTime * .027, uTime * .035)).g; return vec3(.40, 1., .90) * uNets * (.10 + 3.4 * pow(min(a, b) * 1.5 + a * b * 1.5, 1.2)) * (.55 + .45 * n.y); }
`;
