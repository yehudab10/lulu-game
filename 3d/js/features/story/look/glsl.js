// WHAT LIGHT DOES HERE. Pieces of shader every material of the story shares, so stone, skin and sky are one picture.
import { LAMPS } from "./light.js";
export const COMMON = `
uniform float uTime, uExpo, uSat, uContrast, uGrain, uShadowOn, uShadowPx, uLampShadowOn; uniform vec3 uSkyUp, uSkyLow, uGround, uGlow, uGlowDir, uKeyDir, uKey, uFill, uFog, uFogD, uLift, uGain;
uniform vec4 uLampP[${LAMPS}]; uniform vec3 uLampC[${LAMPS}]; uniform highp sampler2DShadow uShadow, uLampShadow; uniform mat4 uShadowM, uLampM;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
/* the sky and the ground all round, seen by a surface that faces n */
vec3 around(vec3 n) { float u = n.y; vec3 c = mix(uSkyLow, uSkyUp, smoothstep(-.1, .9, u)); c = mix(c, uGround, smoothstep(.15, -.75, u)); float g = max(dot(n, uGlowDir) * .5 + .5, 0.); return c + uGlow * g * g * g; }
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
vec3 haze(vec3 c, vec3 w, float d) { float f = 1. - exp(-d * uFogD.x * (1. + 1.2 * exp(-max(w.y, 0.) * .55))); vec3 v = normalize(w - cameraPosition); return mix(c, uFog + uGlow * .35 * pow(max(dot(v, uGlowDir), 0.), 4.), f); }
/* light → picture: a soft shoulder, colour kept in the brights, then the moment's grade */
#ifdef BLOCK
vec3 print(vec3 c) { /* four blocks: ink, slate, clay, paper — the change from one to the next is cut in lines */
    c *= uExpo; float l = pow(dot(c, vec3(.3, .55, .15)), .5) * 1.12, warm = clamp((c.r - c.b) / (c.r + c.b + .02) * 1.5 - .15, 0., 1.); vec2 p = gl_FragCoord.xy / uShadowPx * .0009765; float a = fract((p.x * .5 + p.y + 5. * vnoise(p * .035)) / 4.6), h = abs(a - .5) * 2.; h = (h - .5) * .30 + (vnoise(p * .33) - .5) * .06; l += h * step(.02, l);
    vec3 ink = vec3(.075, .075, .115), sl = mix(vec3(.20, .23, .34), vec3(.34, .20, .17), warm), cl = mix(vec3(.47, .49, .56), vec3(.74, .46, .28), warm), pa = mix(vec3(.80, .78, .72), vec3(.97, .80, .53), warm); float e = .035; return mix(mix(mix(ink, sl, smoothstep(.17 - e, .17 + e, l)), cl, smoothstep(.40 - e, .40 + e, l)), pa, smoothstep(.70 - e, .70 + e, l)); }
#endif
vec3 develop(vec3 c) {
#ifdef BLOCK
    return print(c);
#endif
    c *= uExpo; float l = dot(c, vec3(.25, .62, .13)); vec3 a = c * (1. + c * .11) / (1. + c * .92), b = c * ((1. + l * .11) / (1. + l * .92)); c = mix(a, b, .35); c = pow(max(c, 0.), vec3(1. / 2.2));
    l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, uSat); c = (c - .42) * uContrast + .42; c = c * uGain + uLift * (1. - c); return clamp(c, 0., 1.);
}
`;
