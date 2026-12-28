// THE HOUSE ITSELF: white marble with real grain, gold that takes the sky and the sun, cedar, the great curtain. The light that lies still is baked into the corners (3d/blender/story/mikdash/light.py); the sun, its shadow, and whatever shines are worked out here.
//   const h = makeHouse(buffer, { marble: [color, lean], low, plates }) → { obj, u, dispose } · FRONT = the opening of the Ulam, for what gold inside it sees · makeGlow(renderer, w, h) = the picture's own light: what is brighter than white bleeds a little
import * as THREE from "three";
import { sunMap } from "./street.js";
export const ENV = `uniform vec3 uSun, uSunC, uUp, uLow, uGroundC, uWallC, uFrontC, uGildC; uniform vec4 uOpen; /* z half, y from, y to, x of the front */
/* what one sees in that direction, blurred by q (0 sharp): sky, the white walls round the court, the paving in the sun */
vec3 sky(vec3 d) { float h = max(d.y, 0.); return mix(uLow, uUp, 1. - exp(-h * 3.0)) * 1.25; }
vec3 around(vec3 d, float q) { float g = smoothstep(.02 + q * .5, -.02 - q * .5, d.y), w = smoothstep(.30 + q * .4, .20 - q * .4, d.y) * (1. - g); vec3 c = mix(sky(d), uWallC, w * (.55 + .45 * abs(d.z))); return mix(c, uGroundC, g); }
vec3 env(vec3 p, vec3 d, float q) { if (p.x < uOpen.w - .6 && p.x > -9. && abs(p.z) < 14.6 && p.y > 2.7 && p.y < 48.) { /* inside the Ulam: through its opening one sees the day, else only gold in the half dark */ float t = d.x > .02 ? (uOpen.w - p.x) / d.x : 1e3; vec2 h = vec2(p.z + d.z * t, p.y + d.y * t); float e = .25 + q * min(t, 60.) * .35, in_ = smoothstep(uOpen.x + e, uOpen.x - e, abs(h.x)) * smoothstep(uOpen.y - e, uOpen.y + e, h.y) * smoothstep(uOpen.z + e, uOpen.z - e, h.y); return mix(uGildC * (.66 + .34 * d.y), around(d, q) * 1.05, in_ * step(.02, d.x)); }
    /* out in the court: what looks west sees the white front itself, with its dark opening (polished paving, and gold turned that way) */ if (d.x < -.02 && p.x > 0. && p.x < 45. && abs(p.z) < 34.) { float t = p.x / -d.x; vec2 h = vec2(p.z + d.z * t, p.y + d.y * t); float e = .3 + q * t * .30, f = smoothstep(23.4 + e, 23.4 - e, abs(h.x)) * smoothstep(46.4 + e, 46.4 - e, h.y) * smoothstep(-e, e, h.y); float o = smoothstep(uOpen.x + e, uOpen.x - e, abs(h.x)) * smoothstep(uOpen.y - e, uOpen.y + e, h.y) * smoothstep(uOpen.z + e, uOpen.z - e, h.y); return mix(around(d, q), mix(uFrontC, vec3(.30, .19, .09), o), f); } return around(d, q); }`;
const VERT = `
#ifdef PACKED
#define CLOTH .0
#else
#define CLOTH .05
#endif
varying vec3 vW, vN, vL; varying vec2 vU; flat varying vec2 vK; uniform float uT, uTop;
#ifdef PACKED
attribute vec4 light, kind; varying float vSeen;
#else
attribute vec3 light; attribute vec2 kind;
#endif
#ifdef NIGHT
varying vec4 vL4;
#endif
void main() { vec3 p = position; if (kind.x > 6.5 && kind.x < 7.5) p.x += CLOTH * sin(uT * .7 + p.z * 1.1 + p.y * .25) * smoothstep(0., 1., 1. - uv.y / 9.4); vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * normal;
#ifdef PACKED
 vec4 l4 = light * light * uTop; vL = l4.rgb; vSeen = light.w; vU = uv / 50.; vK = vec2(kind.x, kind.y / 255.);
#else
 vL = light; vU = uv; vK = kind;
#endif
#ifdef NIGHT
 vL4 = l4; vL = vec3(0.);
#endif
 gl_Position = projectionMatrix * viewMatrix * w; }`;
const LIGHTS = `
#ifdef NIGHT
varying vec4 vL4; uniform vec3 uLamp[4], uFire; uniform vec4 uFl;
uniform vec4 uTorch;
#define BASE (uFire * (dot(vL4, uFl) + uTorch.w * max(.25, dot(n, normalize(uTorch.xyz - vW))) / (2.2 + dot(uTorch.xyz - vW, uTorch.xyz - vW))) + uUp * (1.6 + n.y))
#else
#define BASE vL
#endif
#ifdef PACKED
varying float vSeen;
#define SEEN vSeen
#else
#define SEEN 1.
#endif
`;
/** what a picture without a second pass does with its light (LOW): the same film as makeGlow */
export const FILM = `vec3 film(vec3 x) { x = max(x, 0.); return clamp((x * (2.30 * x + .05)) / (x * (2.18 * x + .60) + .12), 0., 1.); } vec3 shown(vec3 c) { c *= uExpo; float l = dot(c, vec3(.3, .55, .15)); c = mix(film(c), c / max(l, 1e-4) * film(vec3(l)), .55); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }`;
export const AIR = `
#ifdef NIGHT
/* the air round each fire: how much of its light the way from the eye to here gathers */
vec3 air(vec3 o, vec3 p) { vec3 d = p - o; float L = length(d); d /= L; float s = 0.; for (int i = 0; i < 4; i++) { vec3 q = uLamp[i] - o; float b = dot(q, d), h = sqrt(max(dot(q, q) - b * b, .8)); s += uFl[i] * (atan((L - b) / h) + atan(b / h)) / h; } return uFire * s * uAir; }
#endif
`;
const END = `
#ifdef NIGHT
    c += air(cameraPosition, vW);
#endif
#ifdef DIRECT
    gl_FragColor = vec4(shown(c), 1.);
#else
    gl_FragColor = vec4(max(c, 0.), 1.);
#endif
`;
const FRAG = `precision highp float; uniform float uExpo, uAir; precision highp sampler2DShadow; varying vec3 vW, vN, vL; varying vec2 vU; flat varying vec2 vK; uniform sampler2D uMarC, uMarN; 
#ifndef NIGHT
uniform sampler2DShadow uMap; uniform mat4 uMapM;
#endif
 uniform float uPx, uT, uPlates, uGold; uniform vec3 uFr, uFs; ${LIGHTS} ${ENV} ${FILM} ${AIR}
float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float no(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }

#ifdef NIGHT
float sunny(vec3 p, vec3 n) { return 0.; }
#else
float sunny(vec3 p, vec3 n) { float g = dot(n, uSun); if (g <= 0.) return 0.; vec3 q = (uMapM * vec4(p + n * .05, 1.)).xyz; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return SEEN; q.z -= 1.1 * uPx / max(g, .12);
#ifdef LOW
    vec2 o = vec2(uPx, 0.) * .7; return .25 * (texture(uMap, vec3(q.xy + o.xy, q.z)) + texture(uMap, vec3(q.xy - o.xy, q.z)) + texture(uMap, vec3(q.xy + o.yx, q.z)) + texture(uMap, vec3(q.xy - o.yx, q.z)));
#else
    float a = hs(gl_FragCoord.xy) * 6.283, s = 0.; for (int i = 0; i < 10; i++) { float r = sqrt((float(i) + .5) / 10.) * uPx * 2.4, t = a + float(i) * 2.4; s += texture(uMap, vec3(q.xy + vec2(cos(t), sin(t)) * r, q.z)); } return s / 10.;
#endif
}
#endif
float ggx(float nh, float a) { float d = nh * nh * (a * a - 1.) + 1.; return a * a / (3.1416 * d * d); }
/* two rows of acanthus and the stems that carry the volutes: x counts leaves, y in metres */
float blade(vec2 p) { if (p.y < 0. || p.y > 1.) return 0.; float x = abs(p.x), lob = .85 + .15 * cos(p.y * 22.), ed = .50 * lob * pow(1. - p.y * p.y * .92, .55); float b = clamp(1. - x / ed, 0., 1.); float veins = .5 + .5 * cos((x * 1.5 - p.y) * 24.); return smoothstep(0., .22, b) * (.055 + .05 * p.y + .010 * veins * smoothstep(.0, .3, b)) - .03 * smoothstep(.06, .0, x) * step(.01, b); }
float acanthus(vec2 u) { float x0 = fract(u.x) - .5, x1 = fract(u.x + .5) - .5, h = blade(vec2(x1, u.y / 1.80)) * .75; h = max(h, blade(vec2(x0, u.y / .98)) * 1.15); float st = smoothstep(.10, .04, abs(x0 * .8 + .22 * sin(u.y * 2.))) * smoothstep(1.4, 1.7, u.y) * .06; return max(h, st); }
/* a flower in a ring, beaten out of the sheet; a string of pearls round the panel */
float relief(vec2 p) { float r = length(p), a = atan(p.y, p.x), pet = pow(abs(cos(a * 4.)), .55), h = .045 * smoothstep(.02, .10, pet * .50 + .02 - r) * smoothstep(.10, .20, r) * (1. - .5 * abs(cos(a * 4.)) * smoothstep(.2, .5, r)); float pe2 = pow(abs(sin(a * 4.)), .8); h = max(h, .025 * smoothstep(.0, .06, pe2 * .56 - r) * step(.2, r)); h = max(h, .06 * sqrt(max(0., 1. - r * r / .0144))); h = max(h, .035 * sqrt(max(0., 1. - pow((r - .60) / .035, 2.)))); float an = fract(a * 36. / 6.283) - .5; h = max(h, .022 * sqrt(max(0., 1. - pow(length(vec2(an * r * .1745, r - .69)) / .024, 2.)))); return h; }
void main() { vec3 F = (vW - uFr) * uFs;
    int k = int(vK.x + .5); vec3 n = normalize(vN), V = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n; vec3 T = abs(n.y) > .95 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), n)), B = cross(n, T), alb = vec3(1.), F0 = vec3(.045); float rough = .5, metal = 0., s = vK.y, occ = 1., thin = 0.; float px = max(fwidth(vU.x), fwidth(vU.y));
    bool stone = k <= 3; if (uPlates > .5 && stone && k != 3 && F.x > -.02 && F.x < .2 && F.y > 2.9 && abs(n.x) > .9) { k = 11; stone = false; }
    if (stone) { /* blocks of 3 to 7 m, each from another place in the quarry; hair-thin joints */
        float L = k == 3 ? 2.4 : 3.2 + 3.4 * hs(vec2(s * 91., F.x < -.03 ? floor(vU.y / 2.46) : 3.)), row = k == 3 ? floor(vU.y / 1.25) : k == 0 && abs(n.y) < .5 && F.x > .6 ? floor(vU.y / 1.55) : abs(n.y) < .5 && (F.x < -.03 || abs(n.z) > .5) ? floor((vU.y - 10.82) / 2.46) : 0., a = vU.x / L + 7. * hs(vec2(s * 57., row)), c = floor(a), id = hs(vec2(c, s * 133. + row)), dx = min(fract(a), 1. - fract(a)) * L, dy = k == 3 ? min(fract(vU.y / 1.25), 1. - fract(vU.y / 1.25)) * 1.25 : row != 0. || (k == 0 && F.x > .6 && abs(n.y) < .5) ? min(fract(vU.y / 1.55), 1. - fract(vU.y / 1.55)) * 1.55 : 9., j = 1. - smoothstep(.004, .010 + px, min(dx, dy)); j *= .010 / (.010 + px * .7);
        /* some courses are two thin ones; every edge is a little round and a little worn */ bool wall = k < 3 && abs(n.y) < .5; if (wall && F.x < .3 && id > .60 && vU.y > .06 && vU.y < 2.3) { float yy = abs(vU.y - 1.13 - .25 * (hs(vec2(id * 77., 1.)) - .5)); dy = yy; j = max(j, (1. - smoothstep(.004, .010 + px, yy)) * .010 / (.010 + px * .7)); id = fract(id * 17.3 + step(1.13, vU.y) * .37); }
        float sx = fract(a) < .5 ? -1. : 1.; vec2 bev = vec2(sx * smoothstep(.045, .0, dx), 0.) * .5 * (1. - smoothstep(.015, .05, px)), lean = (vec2(hs(vec2(id, 5.)), hs(vec2(id, 8.))) - .5) * .05;
        vec2 q = vU * (.13 + .12 * fract(id * 31.)) + vec2(id * 7.3, id * 3.1); if (id > .5) q = q.yx * vec2(1., -1.); vec3 m = texture2D(uMarC, q).rgb, l = texture2D(uMarN, q).rgb, far = texture2D(uMarC, q * .23 + .4).rgb; m *= m; m *= mix(vec3(1.), far * far * 1.22, .45); vec3 d2 = texture2D(uMarN, vU * 1.7 + id).rgb; vec2 b = bev + lean + (l.xy - .5) * .55 + (d2.xy - .5) * .35 * (1. - smoothstep(.004, .02, px));
        vec3 tint = k == 1 ? vec3(.90, .945, .985) : k == 2 ? vec3(.925, .965, .905) : k == 3 ? vec3(.92, .84, .71) : vec3(1.03, 1., .955); alb = m * tint * (.80 + .24 * id) * mix(vec3(1.), id > .5 ? vec3(1.02, .985, .93) : vec3(.97, .99, 1.01), .8) * (1. - .70 * j);
        if (wall) { /* years of weather: rain that ran down from every ledge, dust that came up from the floor */ float in_ = step(F.x, .02) * step(-.02, F.x) * step(.8, abs(n.x)), run = no(vec2(F.z * 5.5, vU.y * .22 + s * 9.)) * .6 + no(vec2(F.z * 15., vU.y * .5)) * .4; alb *= mix(vec3(1.), vec3(.60, .55, .47), in_ * smoothstep(1.1 * run + .12, .0, 2.34 - vU.y) * .75); 
#ifdef PACKED
    float ax = abs(vW.z), f = vW.x > 26. && vW.x < 34.5 && ax < 25. ? vW.y - 10.82 : vW.x > 0. && vW.x < 69.8 && ax < 32. ? vW.y - (vW.x > 64.6 ? 6.64 : 7.87) : vW.x > 69.8 && vW.x < 135.4 && ax < 33.8 ? (length(vW.xz - vec2(72.06, 0.)) < 6.5 ? 9. : vW.y - 2.95) : vW.y < -.1 ? (vW.z > 250. ? vW.y + 19. : 9.) : vW.y; f = f < -.05 ? 9. : max(f, 0.);
#else
    float f = F.y > 2.80 && F.x < 1. ? F.y - 2.80 : F.y + (F.x > 30. ? 1.17 : 0.);
#endif
    alb *= mix(vec3(1.), vec3(.86, .74, .57), exp(-f * 1.3) * (.35 + .6 * no(vU * vec2(1.6, 3.)))); alb *= mix(vec3(1.), vec3(.95, .88, .76), .55 * smoothstep(.42, .75, no(vec2(F.z * .11 + F.x * .3, F.y * .05) + 13.))); } alb *= mix(vec3(1.), vec3(.93, .86, .75), .35 * smoothstep(.45, .8, no(vec2(F.z * .35 + F.x, F.y * .06) + 3.)) * step(abs(n.y), .5)); rough = mix(.52, .20, l.z * l.z) * (k == 3 ? .55 : 1.); if (k == 3) b *= .22; n = normalize(n + T * b.x + B * b.y); occ = 1. - .5 * j; thin = .10;
    } else if (k == 11) { /* heavy plates (War V.5.4), beaten by hand, none quite like its neighbor; their size is ours: from here plates of one amah look like tiles */
        const vec2 PS = vec2(1.9, 2.34); vec2 u = vU / PS; u.x += .5 * mod(floor(u.y), 2.); vec2 c = floor(u), f = (.5 - abs(fract(u) - .5)) * PS; float e = .234 - min(f.x, f.y), id = hs(c + s), g = smoothstep(.224 - px, .232, e); vec2 t = (vec2(hs(c + 3.7), hs(c + 9.1)) - .5) * .075, h = vec2(no(vU * 9. + id * 9.) - no(vU * 9. + id * 9. + vec2(.4, 0.)), no(vU * 9. + id * 9.) - no(vU * 9. + id * 9. + vec2(0., .4))) * .07 * (1. - smoothstep(.01, .06, px)); { /* long, soft waves of the hammer: a sum of slow sines, so that light runs over them in one sweep */ float o = id * 40.; h += vec2(cos(vU.x * 2.1 + o) * .035 + cos(vU.x * 1.3 + vU.y * 1.9 + o * 1.7) * .04, cos(vU.y * 2.3 + o * 2.3) * .035 + cos(vU.x * 1.7 - vU.y * 1.2 + o) * .04); } vec2 d = (fract(u) - .5); h += d * abs(d) * .85; n = normalize(n + T * (t.x + h.x) + B * (t.y + h.y)); metal = 1.; F0 = mix(vec3(1.02, .70, .285), vec3(.98, .62, .22), id); rough = .13 + .07 * hs(c + 5.) + .05 * no(vU * 3.); F0 *= .90 + .14 * hs(c + 31.); occ = 1. - .75 * smoothstep(.222 - px, .231, e); /* nails along the edge */ vec2 nn = fract((vU + s) / .312) - .5; if (e > .17 && e < .21) occ *= 1. - .3 * smoothstep(.5, .2, length(nn)) * (1. - smoothstep(.01, .03, px));
    } else if (k == 4) { metal = 1.; F0 = vec3(1.03, .72, .30); rough = .17 + .12 * no(F.zy * 14.); vec2 h = vec2(no(F.zy * 11.) - .5, no(F.zx * 11. + 5.) - .5) * .16 * (1. - smoothstep(.01, .05, fwidth(F.y) + fwidth(F.z))); if (s > .95) { vec2 e = vec2(.03 + fwidth(vU.x) * 1.2, .014 + fwidth(vU.y) * 1.2); float h0 = acanthus(vU); vec2 sl = vec2((h0 - acanthus(vU + vec2(e.x, 0.))) / (e.x * .36), (h0 - acanthus(vU + vec2(0., e.y))) / e.y); h += sl / (1. + 1.3 * length(sl)); occ = .30 + .70 * smoothstep(.0, .10, h0); } n = normalize(n + T * h.x + B * h.y);
    } else if (k == 5) { float g = no(vec2(vU.x * 1.1, vU.y * 26.) + s * 9.), r = no(vec2(vU.x * 4., vU.y * 90.)); alb = mix(vec3(.21, .105, .05), vec3(.42, .24, .125), g) * (.8 + .35 * r); /* carved: a running row of rounds */ vec2 u = vec2(fract(vU.x / .46) - .5, (vU.y - .234) / .46); float R = length(u * vec2(1., 1.)); float cv = smoothstep(.40, .37, R) - smoothstep(.30, .27, R) + smoothstep(.17, .14, R); if (abs(n.x) > .8 && F.x > 0.) { alb *= .72 + .5 * cv; n = normalize(n + (T * u.x + B * u.y) * (smoothstep(.02, .0, abs(R - .385)) + smoothstep(.02, .0, abs(R - .155)) - smoothstep(.02, .0, abs(R - .285))) * 1.6); } rough = .48;
    } else if (k == 6) { alb = vec3(.05, .048, .05); rough = .4; F0 = vec3(.35);
    } else if (k == 7) { /* the curtain: blue, crimson, purple and white linen, woven in bands (War V.5.4) */
        float y = vU.y, w = no(vec2(vU.x * 70., y * 8.)) * .5 + no(vec2(vU.x * 9., y * 90.)) * .5; vec3 blu = vec3(.016, .036, .135), cri = vec3(.185, .013, .016), pur = vec3(.075, .012, .062), lin = vec3(.55, .50, .40), gd = vec3(.50, .33, .10); float ed = min(vU.x + 2.34, 2.34 - vU.x), b = y / 9.4; vec2 g = vec2(vU.x, y - .3); alb = blu; vec2 st = fract(g / .78 + vec2(.5 * mod(floor(g.y / .78), 2.), 0.)) - .5; float R = length(st), A = atan(st.y, st.x), star = smoothstep(.17, .13, R * (1. + .35 * cos(A * 8.))); alb = mix(alb, gd, star * .85); /* round the blue field a border: crimson, linen, purple */ float q = min(ed, min(y, 9.4 - y)); alb = q < .10 ? gd : q < .42 ? pur : q < .47 ? lin : q < .86 ? cri : q < .91 ? gd : alb; if (q > .10 && q < .42) { float m = fract((ed < min(y, 9.4 - y) ? y : vU.x) / .40) - .5; alb = mix(alb, lin, .7 * smoothstep(.10, .07, length(vec2(m * .40, q - .26)))); } alb *= .75 + .45 * w; rough = .92; F0 = vec3(.03); thin = .25;
    } else if (k == 10) { /* the copper of Corinth, that shone like gold (Yoma 38a) */ metal = 1.; F0 = vec3(.96, .47, .20) * (.62 + .5 * no(vU * 1.7)); rough = .26 + .14 * no(vU * 7.); vec2 h = vec2(no(vU * 5.) - .5, no(vU * 5. + 9.) - .5) * .05; if (s > .92) { float e = .010 + px * .8, h0 = relief(vU); vec2 sl = vec2(h0 - relief(vU + vec2(e, 0.)), h0 - relief(vU + vec2(0., e))) / e; h += sl / (1. + 1.7 * length(sl)) * .85; occ = .45 + .55 * smoothstep(-.01, .035, h0); } n = normalize(n + T * h.x + B * h.y);
    } else if (k == 12) { /* limewash over rough stones that no iron touched, new for the festival */ vec2 q = vU * 1.25; vec2 i = floor(q), f = fract(q); float d1 = 9., d2 = 9., id = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(hs(i + g + s * 9.), hs(i + g + 7. + s * 9.)); float e = length((g + o - f) * vec2(.8, 1.2)); if (e < d1) { d2 = d1; d1 = e; id = hs(i + g); } else d2 = min(d2, e); } float e = d2 - d1; vec2 b = vec2(dFdx(e), 0.) * 0.; float w = no(vU * 5.), w2 = no(vU * vec2(9., 1.4) + 5.); alb = vec3(.86, .83, .77) * (.88 + .12 * id) * (.90 + .12 * w) * mix(vec3(.80, .74, .66), vec3(1.), smoothstep(.0, .13, e)) * (1. - .10 * w2); n = normalize(n + (T * (no(vU * 2.6) - .5) + B * (no(vU * 2.6 + 4.) - .5)) * .45); rough = .9; F0 = vec3(.03);
    } else if (k == 13) { alb = mix(vec3(.10, .17, .045), vec3(.30, .36, .14), s); rough = .45; thin = .35; } else if (k == 16) { /* the great wall: every stone with its flat rim, no mortar */ const float CH = 1.12; float r = floor(vU.y / CH), Lw = 1.7 + 2.6 * hs(vec2(r, 3.)), a0 = vU.x / Lw + 5. * hs(vec2(r, 9.)), id = hs(vec2(floor(a0), r)); vec2 q = vec2(min(fract(a0), 1. - fract(a0)) * Lw, min(fract(vU.y / CH), 1. - fract(vU.y / CH)) * CH), sg = vec2(fract(a0) < .5 ? -1. : 1., fract(vU.y / CH) < .5 ? -1. : 1.); float e = min(q.x, q.y), j = (1. - smoothstep(.004, .012 + px, e)) * .012 / (.012 + px * .7), rim = smoothstep(.085, .10, e), st = (1. - smoothstep(.0, .022, abs(e - .092))) * (1. - smoothstep(.01, .04, px)); vec2 q2 = vU * .16 + id * 7.; vec3 m = texture2D(uMarC, q2).rgb, l = texture2D(uMarN, q2).rgb; vec2 b = (l.xy - .5) * .7 * (.4 + .6 * rim) + (q.x < q.y ? vec2(sg.x, 0.) : vec2(0., sg.y)) * st * .55 + vec2(no(vU * 7.) - .5, no(vU * 7. + 5.) - .5) * .20 * rim * (1. - smoothstep(.01, .06, px)); alb = m * m * vec3(1.02, .88, .66) * (.78 + .30 * id) * (1. - .6 * j) * mix(.96, 1.04, rim) * mix(vec3(1.), vec3(.80, .70, .54), .5 * no(vec2(vU.x * .5, vU.y * .12) + 3.)); n = normalize(n + T * b.x + B * b.y); rough = .82; occ = 1. - .5 * j; thin = .05;
    } else if (k == 17) { /* roof tiles in rows */ float r = fract(vU.x / .32), h = .5 + .5 * cos(r * 6.283); vec2 c2 = floor(vU / vec2(.32, .55)); alb = mix(vec3(.30, .13, .07), vec3(.50, .24, .13), hs(c2)) * (.55 + .55 * h) * (1. - .4 * smoothstep(.10, .02, fract(vU.y / .55))); n = normalize(n + T * sin(r * 6.283) * .6); rough = .85;
    } else if (k == 19) { alb = vec3(.62, .52, .38) * (.7 + .5 * s) * (.8 + .3 * no(vU * .8)); rough = .95; } else if (k == 18) { alb = vec3(.6, .4, .2); rough = 1.; } else if (k == 15) { alb = vec3(.36, .035, .02) * (.8 + .4 * no(vU * 6.)); rough = .9; } else if (k == 14) { alb = vec3(.13, .08, .045) * (.7 + .5 * no(vU * vec2(3., 40.))); rough = .8;
    } else if (k == 8) { alb = vec3(.80, .74, .62) * (.9 + .15 * no(vU * 1.3)); rough = .8;
#ifdef PACKED
        if (vW.y < -.5) { /* the carved ceiling of the passage: rounds of vines, still there today */ vec2 q = (fract(vW.xz / 2.67) - .5) * 1.7; float e = .02 + px, h0 = relief(q), r = length(q); vec2 sl = vec2(h0 - relief(q + vec2(e, 0.)), h0 - relief(q + vec2(0., e))) / e; alb *= .62 + 7. * h0; float bd = max(abs(q.x), abs(q.y)); alb *= 1. - .35 * smoothstep(.80, .83, bd); n = normalize(n + (T * sl.x + B * sl.y) * .5); }
#endif
        } else alb = vec3(.02);
    float nl = max(dot(n, uSun), 0.), sh = nl > 0. ? sunny(vW, normalize(vN) * (gl_FrontFacing ? 1. : -1.)) : 0., nv = max(dot(n, V), .02); vec3 H = normalize(uSun + V), R = reflect(-V, n); float a = rough * rough, spec = min(ggx(max(dot(n, H), 0.), max(a, .03)), 60.) * .25 / max(.35, nv + .2); vec3 Fr = F0 + (max(vec3(1. - rough), F0) - F0) * pow(1. - nv, 5.);
    float lum = dot(BASE, vec3(.3, .55, .15)), so = clamp(lum * 1.5, 0., 1.) * occ; if (k == 3) { vec2 p2 = abs(fract(vW.xz / vec2(9.6, 9.6)) - .5) * 9.6; float bd = smoothstep(.62, .60, 4.8 - max(p2.x, p2.y)); alb *= mix(vec3(1.), vec3(.80, .86, .93), bd); 
#ifdef PACKED
        /* the open court: laid with stones of many kinds (War V.5.2): a net of darker bands, in every field a square of red, gray-blue or honey */ { bool out_ = vW.y < 1.5; vec2 g = vW.xz / (out_ ? 7.2 : 4.8), ce = floor(g), l2 = abs(fract(g) - .5); float m = max(l2.x, l2.y), dia = l2.x + l2.y, id2 = hs(ce + 3.), w = fwidth(g.x) + fwidth(g.y); vec3 kind_ = id2 < .33 ? vec3(.86, .60, .48) : id2 < .62 ? vec3(.62, .70, .78) : id2 < .8 ? vec3(.92, .76, .50) : vec3(.95, .92, .86); float in2 = smoothstep(.36 + w, .36 - w, dia), ring = smoothstep(w, -w, abs(dia - .40) - .022); alb *= mix(vec3(1.), kind_, in2 * .62) * mix(vec3(1.), vec3(.50, .46, .44), ring * .7) * mix(vec3(1.), vec3(.78, .72, .66), smoothstep(.455 - w, .455 + w, m) * .8); if (out_) alb *= vec3(.93, .88, .80); }
#endif
        } vec3 c = alb * (1. - metal) * (BASE * occ + uSunC * (nl * sh * (1. - thin) + thin * sh * .5)); vec3 e = env(F, R, rough);
#ifdef PACKED
    if (vW.y < -.3 && vW.z > 196. && vW.z < 247.) e = mix(vec3(.10, .055, .025), e, smoothstep(206., 196., vW.z)); /* (down there no sky) */
#endif
    if (metal > .5) { /* (gold makes its own color of a blue sky) */ float le = dot(e, vec3(.3, .5, .2)); e = mix(e, vec3(le) * vec3(1.12, 1., .82), .78) * 1.05;
#ifdef NIGHT
        e = vec3(le) * vec3(1.55, .95, .50) + uFire * .05;
#endif
        float nh = max(dot(n, H), 0.); e += uSunC * nl * sh * (.30 * pow(nh, 5.) + 1.1 * pow(nh, 22.) + 3.2 * pow(nh, 160.)); } if (metal > .5) c += Fr * e * (F.x < uOpen.w - .6 ? 2.1 : 1.) * mix(.45, 1., so) + Fr * uSunC * spec * nl * sh * uGold; else c += Fr * e * (k == 3 ? sqrt(so) : so) * (1. - rough * .7) + Fr * uSunC * spec * nl * sh * .8; 
    
#ifdef PACKED
    if (abs(vW.z) < 2.40 && vW.x > 67. && vW.x < 72.08 && vW.y > 6.5) c *= mix(1., .55, smoothstep(67., 70.5, vW.x));
#else
    if (abs(F.z) < 2.36) c *= mix(1., .40, smoothstep(35.6, 38.4, F.x + max(F.y, 0.) * .2));
#endif
    /* (the eye stands in the dark and looks into the day) */ 
#ifdef NIGHT
    for (int i = 0; i < 4; i++) { vec3 q = uLamp[i] - vW; float d2 = dot(q, q); q /= sqrt(d2); float nl2 = max(dot(n, q), 0.), nh2 = max(dot(n, normalize(q + V)), 0.); if (metal > .5) c += F0 * uFire * uFl[i] * (380. / d2) * smoothstep(.0, .06, vL4[i]) * (.35 * pow(nh2, 6.) + 1.6 * pow(nh2, 40.) + 6. * pow(nh2, 300.)); else c += F0 * uFire * uFl[i] * (380. / d2) * nl2 * smoothstep(.0, .06, vL4[i]) * ggx(nh2, max(a, .06)) * .12; }
#endif
    
#ifdef NIGHT
    /* the town: no courtyard that wasn't lit (Sukkah 5:3). Every yard has its glow on the walls round it; from above, over the wall, comes the light of the great lamps */
    if (k == 18) { /* a lamp in the middle, its light on the ground round it, a tree or a sukkah that stands before it */ vec2 q = vU + vec2(s - .5, .3 * sin(s * 50.)); float r = length(q), fl = 1. + .22 * sin(uT * (2. + 3. * s) + s * 60.), dark_ = smoothstep(.35, .55, no(vU * 1.1 + s * 40.)); c = uFire * fl * (.16 + (.55 + 1.1 * s) * exp(-r * r * .42) * mix(.35, 1., dark_) + 3.4 * exp(-r * r * 26.)); } else if (vW.z > 118. && (k == 19 || k == 13 || k == 14)) { vec3 up_ = normalize(vec3(101., 26., 0.) - vW); c = alb * (uFire * (vL4.x * (.94 + .06 * sin(uT * 3. + s * 40.)) * 2.3 + .15 * max(dot(n, up_), 0.) + .012) + uUp * (1.8 + n.y)); float far_ = 1. - exp(-max(length(vW - cameraPosition) - 60., 0.) * .0042); c = mix(c, uFire * vec3(.085, .10, .16), far_ * .75); }
    else if (vW.z > 240.) c += alb * (1. - metal) * uFire * .045 * (1. + n.y);
#endif
    float D = length(vW - cameraPosition); vec3 hz = mix(uLow, sky(normalize(vW - cameraPosition) + vec3(0., .1, 0.)), .5) * .92; c = mix(c, hz, 1. - exp(-max(D - 12., 0.) * .0014 - max(F.y - 8., 0.) * .0048)); ${END}
}`;
/** what else the shader asks for: where the front stands and how it is stretched, the light of the picture, the fires */
export const houseU = () => ({ uFr: { value: new THREE.Vector3() }, uFs: { value: new THREE.Vector3(1, 1, 1) }, uExpo: { value: .46 }, uTop: { value: 1 }, uAir: { value: .012 }, uFrontC: { value: new THREE.Vector3(1.75, 1.55, 1.25) }, uGildC: { value: new THREE.Vector3(1.05, .62, .22) }, uLamp: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uFire: { value: new THREE.Vector3(2.6, 1.32, .46) }, uFl: { value: new THREE.Vector4(1, 1, 1, 1) }, uTorch: { value: new THREE.Vector4(0, -99, 0, 0) } });
export const houseMaterial = (u, defines) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: THREE.DoubleSide, defines });
export function makeHouse(buf, { marble, low = false, plates = false, dir = null, sunC = [3.7, 3.05, 2.2] } = {}) {
    const n = new DataView(buf).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), g = new THREE.BufferGeometry(); let o = 4 + n; const F = (k, s) => { g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(buf, o, M.n * s), s)); o += M.n * s * 4; }; F("position", 3); F("normal", 3); F("uv", 2); F("kind", 2); F("light", 3); g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, o, M.t * 3), 1));
    const S = dir || M.sun.dir, sun = sunMap(low ? 2048 : 4096, S, [new THREE.Vector3(-14, -1, -34), new THREE.Vector3(48, 50, 34)]), v = a => ({ value: new THREE.Vector3(...a) }), u = { uMarC: { value: marble[0] }, uMarN: { value: marble[1] }, uMap: { value: sun.texture }, uMapM: { value: sun.matrix }, uPx: { value: sun.px }, uT: { value: 0 }, uPlates: { value: plates ? 1 : 0 }, uGold: { value: .55 }, uSun: { value: new THREE.Vector3(...S).normalize() }, uSunC: v(sunC), uUp: v(M.sun.up), uLow: v(M.sun.low), uGroundC: v([1.35, 1.10, .80]), uWallC: v([1.25, 1.10, .92]), uOpen: { value: new THREE.Vector4(4.68, 2.81, 21.5, 0) }, ...houseU() };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: THREE.DoubleSide, defines: low ? { LOW: 1 } : {} }), obj = new THREE.Mesh(g, mat); obj.frustumCulled = false; obj.name = "house"; const casters = []; obj.onBeforeRender = r => sun.draw(r, [g, ...casters]); return { casters, obj, u, sun, triangles: M.t, dispose() { g.dispose(); mat.dispose(); sun.dispose(); obj.removeFromParent(); } };
}
/** the morning over it, with thin high clouds */
export function makeHeaven(u, defines = {}) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, defines, vertexShader: "varying vec3 q; void main() { q = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `precision highp float; varying vec3 q; ${ENV} uniform float uT, uExpo, uAir; ${FILM}
#ifdef NIGHT
uniform vec3 uLamp[4], uFire; uniform vec4 uFl;
#endif
${AIR}
float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float no(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); } float fb(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * no(p); p = p * mat2(1.6, 1.2, -1.2, 1.6) + 3.1; a *= .5; } return s; }
void main() { vec3 d = normalize(q);
#ifdef NIGHT
    vec3 c = mix(uLow, uUp, smoothstep(0., .55, d.y)); vec3 a = abs(d); vec2 g = a.x > a.z ? d.yz / a.x : d.yx / a.z; if (a.y > max(a.x, a.z)) g = d.xz / a.y + 9.; for (int i = 0; i < 2; i++) { vec2 k = g * (i == 0 ? 46. : 95.) + float(i) * 31., f = fract(k) - .5; float h = hs(floor(k)); vec2 o = (vec2(hs(floor(k) + 3.), hs(floor(k) + 8.)) - .5) * .7; float r = length(f - o), m = smoothstep(.90, 1., h); c += vec3(.8, .9, 1.1) * m * m * exp(-r * r * (i == 0 ? 160. : 90.)) * (.7 + .3 * sin(uT * (2. + h * 3.) + h * 50.)) * (i == 0 ? 1.8 : .5) * smoothstep(.02, .3, d.y); } c += air(cameraPosition, cameraPosition + d * 400.);
#else
    vec3 c = sky(d); float h = max(d.y, 0.); vec2 p = d.xz / (h + .18); float f = fb(p * vec2(.9, 2.6) + vec2(uT * .004, 0.)), g = fb(p * vec2(3., 7.) + 9.), w = smoothstep(.56, .92, f * .8 + g * .28) * smoothstep(.02, .30, h) * .42; c = mix(c, vec3(1.7, 1.62, 1.55), w); float s = max(dot(d, uSun), 0.); c += uSunC * (.05 * pow(s, 6.) + .22 * pow(s, 60.) + 30. * smoothstep(.99985, .99995, s)); 
#endif
#ifdef DIRECT
    c = shown(c);
#endif
    gl_FragColor = vec4(c, 1.); }` })); m.frustumCulled = false; m.renderOrder = -9; return m;
}
/** the picture as an eye takes it: a soft shoulder, and a little of what's brighter than white all round it. Four small passes. */
export function makeGlow(r, w, h, { samples = 4 } = {}) {
    const S = new THREE.Scene(), C = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; S.add(q); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, A = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples }), P = [4, 12, 32].map(k => [0, 1].map(() => new THREE.WebGLRenderTarget(Math.ceil(w / k), Math.ceil(h / k), o))), u = { t: { value: null }, d: { value: new THREE.Vector2() }, g0: { value: P[0][0].texture }, g1: { value: P[1][0].texture }, g2: { value: P[2][0].texture }, k: { value: 1 }, expo: { value: 1 }, time: { value: 0 } }, V = "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }", M = f => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: "precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 d;" + f, uniforms: u, depthTest: false, depthWrite: false });
    const bright = M("void main() { vec3 s = vec3(0.); float w = 0.; for (int i = 0; i < 16; i++) { vec2 o = (vec2(i & 3, i >> 2) - 1.5) * d; vec3 c = clamp(texture2D(t, v + o).rgb, 0., 24.); if (!(c.r + c.g + c.b < 99.)) c = vec3(0.); /* (one broken pixel must never spread) */ float l = dot(c, vec3(.3, .55, .15)), k = 1. / (1. + l * .25); s += c * smoothstep(2.9, 7., l) * k; w += k; } gl_FragColor = vec4(s / w, 1.); }"), gauss = M("void main() { vec3 s = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 13.); s += texture2D(t, v + d * float(i)).rgb * k; w += k; } gl_FragColor = vec4(s / w, 1.); }"), last = M("uniform sampler2D g0, g1, g2; uniform float k, expo, time; float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } vec3 film(vec3 x) { x = max(x, 0.); return clamp((x * (2.30 * x + .05)) / (x * (2.18 * x + .60) + .12), 0., 1.); } void main() { vec3 c = texture2D(t, v).rgb + k * (texture2D(g0, v).rgb * .34 + texture2D(g1, v).rgb * .26 + texture2D(g2, v).rgb * .16); c *= expo; float l = dot(c, vec3(.3, .55, .15)); c = mix(film(c), c / max(l, 1e-4) * film(vec3(l)), .55); vec2 p = v - .5; c *= 1. - .22 * smoothstep(.18, .75, dot(p, p) * 2.); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)) + (h(gl_FragCoord.xy + time) - .5) * .012; gl_FragColor = vec4(c, 1.); }");
    const go = (m, to, t, x = 0, y = 0) => { q.material = m; u.t.value = t; u.d.value.set(x, y); r.setRenderTarget(to); r.render(S, C); }; return { A, u, render(scene, cam) { r.setRenderTarget(A); r.clear(); r.render(scene, cam); let src = A.texture, pw = w, ph = h; P.forEach(([a, b], i) => { if (i) go(gauss, a, src, 1 / pw, 0); else go(bright, a, src, 1 / w, 1 / h); pw = a.width; ph = a.height; go(gauss, b, a.texture, 1 / pw, 0); go(gauss, a, b.texture, 0, 1 / ph); src = a.texture; }); go(last, null, A.texture); }, dispose() { A.dispose(); P.flat().forEach(t => t.dispose()); q.geometry.dispose(); [bright, gauss, last].forEach(m => m.dispose()); } };
}
