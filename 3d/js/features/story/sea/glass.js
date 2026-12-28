// features/story/sea/glass.js — THE WATER THAT STANDS. Clear, hard, laid of many pieces like stones set on one another (facts/1-the-sea.md, 4); still, and not quite still; the light of the fire travels in it. No picture is fetched: one small tile of noise is reckoned here.
// How it's done without looking twice at the world: behind the face of the wall two to six places along the bent ray are asked how much light goes by there (beams), and what it has lost on the way (drink: water swallows red first, so the fire is amber near the face and bottle green deeper in). Every block leans a little
// its own way, so everything behind it jumps at the joints: that is what makes it hard and clear. Whoever walks on the other side has been drawn once, small, beforehand (thru.js), and is read here blurred by how much water lies between.
import * as THREE from "three";
import { U } from "../look/light.js";
import { COMMON } from "../look/glsl.js";
import { R, HALF, WATER, UNDER, CROWN, SPRING, SH, DEEP } from "./way.js";
/** the tile: r = clouds, g = veins of light as on the bottom of a pool, b = small ripples, a = slow large clouds */
export function noiseTile(n = 256) {
    const P = (() => { let s = 7; const a = []; for (let i = 0; i < 4096; i++) { s = (s * 16807) % 2147483647; a.push(s / 2147483647); } return a; })(), H = (x, y, m, k) => P[((((x % m) + m) % m) * 57 + (((y % m) + m) % m) * 131 + k * 977) & 4095], sm = t => t * t * (3 - 2 * t);
    const val = (x, y, m, k) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j); return (H(i, j, m, k) * (1 - u) + H(i + 1, j, m, k) * u) * (1 - v) + (H(i, j + 1, m, k) * (1 - u) + H(i + 1, j + 1, m, k) * u) * v; };
    const fbm = (u, v, m, o, k) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * val(u * m, v * m, m, k + i); t += a; a *= 0.5; m *= 2; } return s / t; }, cell = (x, y, m, k) => { let a = 9, b = 9; const i = Math.floor(x), j = Math.floor(y); for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const X = i + q + H(i + q, j + w, m, k), Y = j + w + H(i + q, j + w, m, k + 3), d = Math.hypot(X - x, Y - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
    const d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const u = i / n, v = j / n, wx = fbm(u, v, 4, 3, 40) - 0.5, wy = fbm(u, v, 4, 3, 50) - 0.5, e = cell(u * 7 + wx * 1.6, v * 7 + wy * 1.6, 7, 60), e2 = cell(u * 13 + wy * 2.2, v * 13 + wx * 2.2, 13, 70), g = Math.pow(Math.max(0, 1 - e * 1.75), 5) * 0.75 + Math.pow(Math.max(0, 1 - e2 * 1.9), 5) * 0.4, o = (j * n + i) * 4;
        d[o] = 255 * Math.min(1, Math.max(0, (fbm(u, v, 5, 5, 0) - 0.5) * 1.7 + 0.5)); d[o + 1] = 255 * Math.min(1, g); d[o + 2] = 255 * fbm(u, v, 16, 4, 20); d[o + 3] = 255 * Math.min(1, Math.max(0, (fbm(u, v, 3, 3, 30) - 0.5) * 1.8 + 0.5)); }
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
export const W = { uN: { value: null }, uThru: { value: null }, uThruOn: { value: 0 }, uFire: { value: new THREE.Color() }, uDeepC: { value: new THREE.Color() }, uCamS: { value: 0 }, uWet: { value: new THREE.Vector2(16, 34) }, /* how far the light of the fire has come along the way, and how soft its edge is */ uFront: { value: new THREE.Vector2(1e5, 1) }, /* rise.js: seconds, where it begins, how deep the sea is there */ uRise: { value: new THREE.Vector3(1e3, 0, 1.3) }, /* a swell on its way to the shore: where, how high */ uSwell: { value: new THREE.Vector2(99, 0) }, /* whoever stands in it: x, z, how wide, when */ uWho: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, -1, 0)) } };
export const WATERY = `uniform sampler2D uN, uThru; uniform float uThruOn, uCamS; uniform vec3 uFire, uDeepC; uniform vec2 uWet, uFront;
const float RW = ${R}., HALF = ${HALF.toFixed(2)}, THICK = ${WATER.toFixed(2)}, UNDER = ${UNDER.toFixed(1)}, CROWN = ${CROWN.toFixed(2)}, SPRING = ${SPRING.toFixed(2)};
vec2 wayOf(vec2 xz) { vec2 q = xz + vec2(RW, 0.); return vec2(atan(q.y, q.x) * RW, length(q) - RW); }
/* what is left of the light after l metres of water: gold at first, then, soon, the green of deep glass; what lies between the two is dim, or it would be the color of mud */
vec3 drink(float l) { float k = smoothstep(1.5, 11., l); return mix(vec3(1.), vec3(.045, .66, .98), k) * exp(-l * .036) * (1. - 1.2 * k * (1. - k)); }
/* how thick the water is there (way.js › thin) */
float thin(float s) { return THICK - 4.0 * pow(.5 + .5 * cos((s - 15.) * .1496), 5.); }
/* how much light there is at all: it comes from behind and from above them, and the heights lose themselves */
float reach(float s, float h) { return (.03 + .97 * (1. - smoothstep(uFront.x - uFront.y, uFront.x, s + h * .22))) * (exp(-h / 19.) + .085 * exp(-h / 75.)) * (.16 + .84 * exp(-max(s - uCamS + 6., 0.) / 46.)); }
/* light going by at p = (along, high, across): long slanting beams that come down from behind, and veins in them that wander */
float beams(vec3 p, float soft) { vec2 a = vec2(p.y + p.x * .34, p.z * 1.2 + p.y * .15); float b = texture2D(uN, a * vec2(.020, .027) + vec2(uTime * .0032, -uTime * .0021)).r, c = textureLod(uN, vec2(a.x * .050 - uTime * .0050, a.y * .060 + p.x * .010 + uTime * .0037), soft).g; b = smoothstep(.36, .88, b); return b * (.16 + .5 * b + 2.1 * c); }
/* how much water the light has come through to get here */
float came(vec3 p) { return 1. + 24. * smoothstep(.28, .80, texture2D(uN, vec2(p.x * .0062 + p.y * .0030, p.y * .0105 + .31)).a) + p.y * .09; }
/* the wall from afar, in one number: for what is mirrored in the ground and in the other wall */
vec3 shine(float s, float h) { float e = came(vec3(s, h, 0.)); return uFire * drink(e + 2.) * reach(s, h) * (.10 + .55 * beams(vec3(s, h, 2.), 3.)) + uDeepC * exp(-h / 60.); }
`;
/** THE SEA GOES DOWN, THEN STANDS UP (rise.js; the same sums are there in JS). laneY = how high the water still is on the way, bankY = how high it has risen beside it, set = up to where it has become blocks */
export const RISING = `uniform vec3 uRise;
float laneY(float s) { float x = clamp((uRise.x - 6. - abs(s - uRise.y) / 24.) / 7., 0., 1.); return mix(uRise.z, -.16, x * x * (3. - 2. * x)); }
float bankAt(float s, float T) { float x = clamp((T - 11. - abs(s - uRise.y) / 45.) / 18., 0., 1.); return uRise.z + 288.7 * pow(x, 4.2) * smoothstep(${(1 - SH).toFixed(1)}, ${(9 - SH).toFixed(1)}, s); }
float bottom(float s) { float x = -s / ${SH.toFixed(1)}; return s >= 0. ? 0. : x < 1. ? ${DEEP.toFixed(2)} * x * x * (1.6 - .6 * x) : ${DEEP.toFixed(2)} + .55 * (1. - exp((s + ${SH.toFixed(1)}) * .2864)); }
float bankY(float s) { return bankAt(s, uRise.x); }
`;
const VERT = `${RISING} uniform float uTime; attribute vec3 way, nrmW, alongW; varying vec3 vW, vN, vS; varying vec2 vQ; varying float vD, vU; void main() { vW = position; vN = nrmW; vS = alongW; vQ = way.xy; vU = way.z;
#ifdef RISE
    /* (here way.y is how far up between the water's edge and its top: 0 … 1) */ { float s = way.x, lo = max(laneY(s), 0.), hi = bankY(s), d = hi - lo; vQ.y = lo + d * way.y; vW.y = vQ.y; float r = min(1.1, d * .5), k = clamp((vQ.y - hi + r) / max(r, .01), 0., 1.), out_ = r * (1. - sqrt(max(1. - k * k, 0.))); vW -= nrmW * out_; vN = normalize(nrmW + vec3(0., k * k * 1.2, 0.)); vU = uRise.x > 25. ? 1. : 0.; }
#endif
    vec4 mv = viewMatrix * vec4(vW, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
/* the blocks: courses of unequal height, each begun at another place. id = which one, ed = how far it is to its edges (metres), sg = on which side */
const LAID = `void laid(vec2 q, float sd, out vec2 id, out vec2 ed, out vec2 sg, out vec2 sz) { float y0 = q.y / 1.9 + sd, y = y0 + .30 * sin(y0 * 1.9 + .6) + .20 * sin(y0 * .83), c = floor(y), L = 2.2 + 3. * hash(vec2(c, 9.1 + sd)), x0 = q.x / L + hash(vec2(c, 3.7)) * 7., x = x0 + .26 * sin(x0 * 2.3 + c * 1.7), k = floor(x); id = vec2(k, c); vec2 f = vec2(x - k, y - c); sz = vec2(L, 1.9); ed = min(f, 1. - f) * sz; sg = vec2(f.x < .5 ? -1. : 1., f.y < .5 ? -1. : 1.); }`;
/** the wall and the vault: one material. STEPS = how many places behind the face are asked */
const WALL = `precision highp float; ${COMMON} ${WATERY} ${LAID} ${RISING} varying vec3 vW, vN, vS; varying vec2 vQ; varying float vD, vU;
void main() {
    vec3 N = normalize(vN), S = normalize(vS), B = cross(N, S); if (B.y < 0.) B = -B; vec3 V = normalize(vW - cameraPosition); vec2 q = vQ;
    vec2 id, ed, sg, sz; vec4 crook = textureLod(uN, q * vec2(.017, .023), 1.); vec2 ql = q + (crook.rb - .5) * vec2(1.0, .8) + (crook.a - .5) * vec2(0., 1.3); laid(ql, 0., id, ed, sg, sz); float wy = fwidth(q.y) / 1.9, wx = fwidth(q.x) / sz.x, kx = 1. - smoothstep(.12, .55, wx), ky = 1. - smoothstep(.12, .55, wy);
#ifdef RISE
    /* what rises is smooth, and runs in long folds; from below it sets, course by course */ float hard = smoothstep(0., 5., bankAt(q.x, uRise.x - 4.) - uRise.z - q.y * .9 + (hash(id + 3.) - .5) * 3.); kx *= hard; ky *= hard; float top_ = bankY(q.x);
#endif
    float h1 = hash(id), h2 = hash(id + 31.7), h3 = hash(id + 77.1);
    vec2 lean = (vec2(h1, h2) - .5) * vec2(.30, .22) * min(kx, ky) * (1. - .75 * smoothstep(12., 50., vD)); float rough = texture2D(uN, q * vec2(.23, .31) + h3 * vec2(3., 7.)).b - .5; vec2 edge = max(vec2(.020 + .05 * max(rough, 0.)), vec2(fwidth(q.x), fwidth(q.y)) * 1.3); vec2 round_ = sg * (1. - smoothstep(vec2(0.), vec2(.22, .19), ed)) * vec2(kx, ky) * .7;
    /* not quite still */ vec2 sway = vec2(texture2D(uN, q * .055 + vec2(uTime * .006, uTime * .011)).r, texture2D(uN, q * .047 + vec2(-uTime * .009, uTime * .005) + .5).r) - .5;
#ifdef RISE
    { float fold = q.y - min(top_, 40.) * .9; vec2 f1 = vec2(texture2D(uN, vec2(q.x * .060, fold * .016)).r, texture2D(uN, vec2(q.x * .045 + .4, fold * .022)).a) - .5, f2 = vec2(texture2D(uN, vec2(q.x * .21, fold * .05)).b, texture2D(uN, vec2(q.x * .15, fold * .07) + .3).b) - .5; sway += (f1 * 2.6 + f2 * 1.3) * (1. - hard); }
#endif
    /* a few pieces are set a hand deeper, and here and there one is crooked (Uri looks for it) */
    float sunk = step(.90, h3) * min(kx, ky) * smoothstep(40., 18., vD), skew = step(.955, h2) * min(kx, ky); vec2 lead = vec2(dot(V, S), dot(V, B)) / max(-dot(V, N), .12) * .16, past = ed - lead * sg; float reveal = sunk * max(smoothstep(.0, -.03, past.x), smoothstep(.0, -.03, past.y)); lean = mix(lean, (vec2(h1, h3) - .5) * vec2(.9, .5), skew);
    float wedge = skew * smoothstep(.02 + fwidth(q.y), .0, ed.y - .15 * (sg.x < 0. ? ed.x : sz.x - ed.x) / sz.x) * step(0., sg.y);
    /* (seen along the wall, an edge that turns away would mirror nothing but the dark) */ round_ *= smoothstep(.06, .62, -dot(N, V)); vec2 tilt = lean + round_ * .55 + sway * .16 + (rough * .10) * ky; vec3 n = normalize(N + S * tilt.x + B * tilt.y); if (dot(n, V) > -.02) n = normalize(n - V * (dot(n, V) + .02));
    float cosv = clamp(-dot(n, V), 0., 1.), F = .02 + .98 * pow(1. - cosv, 5.); vec3 r = refract(V, n, .752); vec3 q0 = vec3(q, 0.), rr = vec3(dot(r, S), dot(r, B), max(-dot(r, N), .25)), go = rr / rr.z;
    /* the light on its way through it */
    
#ifdef VAULT
    float up = reach(q.x, 0.);
#else
    float up = reach(q.x, q.y);
#endif
    vec3 col = vec3(0.); float e0 = came(vec3(q, 0.)), j = h3 * .9;
    for (int i = 0; i < STEPS; i++) { float d = i == 0 ? .35 + j : i == 1 ? 2.6 + j * 1.6 : i == 2 ? 5.2 + j : i == 3 ? 1.2 + j : 8. + float(i) * 2.; vec3 p = q0 + go * d; float l = d / rr.z; col += beams(p, min(d * .55, 3.5)) * drink(e0 + l * 1.15) * (i == 0 ? .50 : i == 1 ? .85 : .14); }
    /* the backs of the blocks, a good metre in: one sees the joints of the next ones through them */ vec2 id2, ed2, sg2, sz2; laid(ql + go.xy * 1.5 + 40., .37, id2, ed2, sg2, sz2); float in2 = max((1. - smoothstep(.0, .05 + wx * 3., ed2.x)) * kx, (1. - smoothstep(.0, .045 + wy * 2., ed2.y)) * ky); col *= .88 + .24 * hash(id2 + 5.); col += in2 * (col * .55 + uFire * drink(e0 + 2.) * .008 * up) * smoothstep(.35, .75, texture2D(uN, q * .13 + .6).r) * .8;
#ifdef VAULT
    /* under the sea: what one sees above is where the light comes in, a net that never rests, bright overhead and lost toward the sides; behind them, where the fire is, it's a wide glow */
    /* (broad and slow: long swells of light with much dark between them, the heavy water hanging down in its pieces; a thin net only where the fire comes in) */
    { float hi = 17., uw = max(r.y, .10), l = (hi - vW.y) / uw; vec2 P = vW.xz + r.xz / uw * (hi - vW.y), sw = (vec2(textureLod(uN, P * .013 + uTime * .0040, 1.5).r, textureLod(uN, P * .015 - uTime * .0034, 1.5).r) - .5) * 9.; float lod = clamp(log2(l * .12), 0., 3.);
      float s1 = textureLod(uN, (P + sw) * vec2(.021, .030) + vec2(uTime * .0036, uTime * .0024), lod).r, s2 = textureLod(uN, (P.yx - sw) * vec2(.026, .017) - vec2(uTime * .0030, -uTime * .0022), lod).a, swell = smoothstep(.43, .76, s1 * .62 + s2 * .48), soft2 = textureLod(uN, (P + sw * .7) * .030 + uTime * .0040, 3.2 + lod).g;
      float back_ = pow(max(dot(r, normalize(uKeyDir + vec3(0., .35, 0.))), 0.), 5.), open_ = smoothstep(.02, .80, r.y), mass = textureLod(uN, P * .0085 - uTime * .0012, 1.).a; float light = swell * swell * (.55 + 1.5 * soft2) * (.25 + 1.2 * smoothstep(.35, .70, mass)) + .05;
      vec3 ceil_ = drink(5. + l * .40 - 4. * back_ + 6. * (1. - swell)) * light * (.62 + 2.6 * back_) * (.70 + .5 * h1) * 1.25; /* each piece is thick: its lower rim keeps some light, its middle is dark */ ceil_ *= .62 + .55 * smoothstep(.55, .0, min(ed.x, ed.y)); col = col * (1. - open_) * .7 + ceil_ * open_; }
#endif
    col *= uFire * up * 1.3 * (.80 + .40 * h1); col += uDeepC * (exp(-q.y / 45.) + .05) * (.75 + .5 * h2) * max(1. + .8 * sway.x, .55);
    /* THE WINDOW: down where people walk one looks right through, five metres of water and less. It has depth of its own: long shafts of light that come down from the fire's side, one behind the other; slow dark masses between; and at the back the next way, its lit ground, and whoever walks there */
    if (vU > .5) { vec3 d0 = vec3(dot(V, S), dot(V, B), max(-dot(V, N), .02)); vec2 go0 = d0.xy / d0.z; float th = thin(q.x), path = min(th / d0.z, 40.), see = (1. - smoothstep(13., 46., path)) * exp(-max(q.y + go0.y * th * .5 - 2.2, 0.) / 9.);
      if (see > .01) { vec2 bend = vec2(texture2D(uN, q * .031 + vec2(uTime * .009, -uTime * .006)).r, texture2D(uN, q * .027 + vec2(-uTime * .007, uTime * .008) + .5).r) - .5; bend += (vec2(texture2D(uN, q * .11 + uTime * .014).r, texture2D(uN, q.yx * .10 - uTime * .012).r) - .5) * .30;
        /* toward the fire the water is brighter: it scatters forward */ float fwd = .30 + 1.5 * pow(max(dot(V, normalize(uKeyDir * vec3(1., .55, 1.))) * .5 + .5, 0.), 3.); vec3 lost = drink(1. + min(path, 24.) * .24), vol = vec3(0.); float left = 1.;
        for (int i = 0; i < SHAFTS; i++) { float z = th * (float(i) + .5) / float(SHAFTS); vec2 p = q + go0 * z + bend * .5; float a = p.y * .80 + p.x * .60, al = p.x * .80 - p.y * .60, f = float(i) * .37, sh = texture2D(uN, vec2(al * .066 + f + uTime * .0016, a * .0075 + f)).r, fine = texture2D(uN, vec2(al * .13 - uTime * .0024 + f, a * .012 + .3)).b, dark = texture2D(uN, p * vec2(.021, .028) + vec2(uTime * .0030, f - uTime * .0014)).a; sh = smoothstep(.46, .72, sh); sh *= sh * (.45 + 1.1 * fine); float mass = smoothstep(.40, .66, dark); vol += left * (sh * mix(vec3(.24, .92, .80), vec3(1., .84, .58), clamp(fwd * .50 - .38 - z * .06, 0., .55)) * 1.35 + vec3(.010, .085, .088) * (.35 + 1.1 * mass)) * (.35 + .65 * mass); left *= mix(.55, .92, mass); }
        vec3 behind = uFire * vol * .150 * fwd * reach(q.x, max(q.y, 0.) * .55) * (3. / float(SHAFTS)) + uDeepC * (.35 + .5 * left);
        /* the other way itself: first the floor of the sea under the water, then its lit ground, then its far wall */ float reachD = q.y / max(-go0.y, .004), D = min(reachD, 60.), gs = q.x + go0.x * D; float bed = 1. - smoothstep(th - .10, th + .45, D), way_ = (1. - bed) * (1. - smoothstep(th + 10.4, th + 11.6, reachD)); float patch_ = texture2D(uN, vec2(gs * .055, D * .085)).r; vec3 floor_ = uFire * vec3(1., .80, .54) * reach(gs, 0.) * (.020 + .10 * smoothstep(.40, .72, patch_)); vec3 bed_ = uFire * drink(9.) * reach(gs, 0.) * (.035 + .05 * patch_) * smoothstep(-.4, th, D); float foot = exp(-abs(D - th - 11.) * .5) * step(.0, q.y);
        behind = mix(behind, behind * .35, way_); behind += (floor_ * way_ + bed_ * bed + uFire * vec3(1., .82, .55) * .022 * foot * reach(gs, 0.)) * lost * (.45 + .55 * left);
        if (uThruOn > .5) { /* the water bends them, slowly; no joint ever cuts them */ vec2 uv = gl_FragCoord.xy / uScreen + bend * vec2(uScreen.y / uScreen.x, 1.) * .16 / (vD + 3.); float bl = clamp(log2(path * .16) + 1.4 * smoothstep(14., 55., vD), .2, 4.); vec4 t = textureLod(uThru, uv, bl) * .6 + textureLod(uThru, uv + bend.yx * .004, bl + 1.) * .4; behind = behind * (1. - .82 * t.a) + pow(t.rgb, vec3(1.7)) * 1.55 * lost * (.55 + .45 * left); }
        /* the piece itself is there, too: each a shade of its own */ behind *= .88 + .24 * h1; col = mix(col, behind, see * .95); col += behind * in2 * see * .22; } }
    /* its face: what is mirrored in it, the joints, the light caught on an edge */
    vec3 M = reflect(V, n); vec3 mir; { float a = max(dot(M, N), .05), l = 2. * HALF / a, h = q.y + M.y * l; mir = h > 0. ? shine(q.x + dot(M, S) * min(l, 60.), h) * exp(-min(l, 80.) / 60.) : uFire * .055 * reach(q.x, 0.); mir += uGlow * pow(max(dot(M, uGlowDir), 0.), 6.) * .9; }
    col = mix(col, mir, F); col += uKey * pow(max(dot(M, uKeyDir), 0.), 60.) * .55 * up;
    /* THE JOINTS: nothing lies between the pieces. One edge bends the light toward us and is a thread of brightness, the other bends it away and is only a little deeper green; from close by both are as wide as a finger and soft, and they come and go */
    { vec2 w2 = max(vec2(.016), vec2(fwidth(q.x), fwidth(q.y)) * 1.1), e2 = max(vec2(.075, .060), w2 * 2.); vec2 thread = (1. - smoothstep(vec2(0.), w2, ed)) * vec2(kx, ky), soft_ = (1. - smoothstep(vec2(0.), e2, ed)) * vec2(kx, ky); float seen = smoothstep(.30, .62, texture2D(uN, q * vec2(.071, .093) + .2).r), sideX = dot(S * sg.x, uKeyDir) > 0. ? 1. : 0., lit = max(soft_.x * sideX, soft_.y * step(0., sg.y)), dim = max(soft_.x * (1. - sideX), soft_.y * step(sg.y, 0.));
      vec3 inner = uFire * drink(2.5 + e0 * .45) * up; col *= 1. - .10 * dim * (.4 + .6 * seen); col += (col * .55 + inner * .030) * lit * (.25 + .75 * seen); col += (col * .5 + inner * .055 * (.3 + h2)) * max(thread.x, thread.y) * seen * (.35 + .65 * lit);
      /* the side of a piece that is set deeper: one looks into its thickness */ col = mix(col, max(col * .85, vec3(.004, .020, .018)) + inner * .17 * (.6 + h1), reveal * .85); col += inner * .11 * wedge; { float m_ = max(thread.x, thread.y) * (.15 + .85 * seen); col = max(col, mix(col, uFire * drink(9.) * .040 * (.4 + 1.1 * seen) * (.35 + .65 * up), m_)); } }
    /* where it stands on the ground it's dark and wet */ col *= mix(.45, 1., smoothstep(0., .5, q.y)) ;
    gl_FragColor = vec4(develop(haze(max(col, 0.), vW, vD)), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
/** the sea before it stands: black waves, close to the eye; what is left of it on the way grows shallow and clear */
export const WAVES = [[.8, .6, .70, .070], [-.45, .89, 1.25, .050], [.97, -.24, 2.3, .026], [.2, .98, 3.9, .014]];
const WAVE = `vec3 wave(vec2 p, float t) { vec3 o = vec3(0.); ${WAVES.map(([x, z, k, a]) => `{ float f = dot(p, vec2(${x.toFixed(2)}, ${z.toFixed(2)})) * ${k.toFixed(2)} + t * ${Math.sqrt(9.8 * k * .55).toFixed(2)}, c = cos(f) * ${(a * k).toFixed(4)}; o += vec3(sin(f) * ${a.toFixed(3)}, c * ${x.toFixed(2)}, c * ${z.toFixed(2)}); }`).join(" ")} return o; }`;
const SEA_V = `${RISING} ${WAVE} uniform float uTime; uniform vec2 uSwell; attribute vec3 way, nrmW, alongW; varying vec3 vW, vN, vS; varying vec2 vQ; varying float vD, vK, vA;
void main() { float s = way.x, u = way.z, a = abs(u), L = laneY(s), B = bankY(s); vec3 p = position; bool on = a < ${HALF.toFixed(2)} + .01; vK = on ? 0. : 1.; vA = on ? smoothstep(-.16, 1.1, L) : 1. - smoothstep(4., 30., B - uRise.z); float f = clamp((a - ${(HALF - 1.5).toFixed(2)}) / 1.5, 0., 1.), rise = min((B - L) * .5, .8) * smoothstep(-.16, .5, L); vec3 out_ = normalize(cross(vec3(0., 1., 0.), alongW)) * sign(u), w = wave(p.xz, uTime);
    p.y = on ? L + rise * f * f : B; float shal = smoothstep(.0, .5, uRise.z - bottom(s)); vA *= mix(.25, 1., shal); float sq = (s - uSwell.x) / (s > uSwell.x ? 1.25 : .75), sw = uSwell.y * exp(-sq * sq) * vA; p.y += w.x * vA + sw; vN = normalize(vec3(-w.y * vA, 1., -w.z * vA) + alongW * (2. * sq * sw / 1.0) - (on ? out_ * rise * f * 1.33 : vec3(0.))); vW = p; vS = alongW; vQ = vec2(s, u); vec4 mv = viewMatrix * vec4(p, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const SEA = `precision highp float; uniform vec4 uWho[10]; ${COMMON} ${WATERY} ${RISING} ${WAVE} varying vec3 vW, vN, vS; varying vec2 vQ; varying float vD, vK, vA;
void main() {
    vec3 V = normalize(vW - cameraPosition); vec3 w = wave(vW.xz, uTime); float nearK = 1. / (1. + vD * .10); vec2 p = vW.xz; vec4 a = texture2D(uN, p * .19 + vec2(uTime * .021, -uTime * .013)), b = texture2D(uN, p.yx * .47 + vec2(-uTime * .031, uTime * .024)), c = texture2D(uN, p * 1.3 + uTime * .05);
    vec3 n = normalize(vN + vec3((a.b - .5) * .46 + (b.b - .5) * .40 + (c.b - .5) * .30, 0., (a.r - .5) * .40 + (b.r - .5) * .42 + (c.r - .5) * .26) * (.25 + .75 * nearK) * mix(.25, 1., vA)); /* a ring around everybody who stands in it, and a small lip where it touches them */ float lip = 0.; if (vK < .5 && vD < 12.) { vec2 g = vec2(0.); for (int i = 0; i < 10; i++) { vec4 h = uWho[i]; if (h.z < 0.) continue; vec2 e = p - h.xy; float d = length(e); if (d > 2.6) continue; float f = d * 15. - uTime * 3.6 + h.w, m = exp(-max(d - h.z, 0.) * 1.9) * (.55 + .45 * sin(uTime * .9 + h.w * 3.)); g += e / max(d, .01) * cos(f) * m; lip = max(lip, exp(-abs(d - h.z) * 22.)); } g *= smoothstep(.0, .25, vA + .1); n = normalize(n + vec3(g.x, 0., g.y) * .20); } if (dot(n, V) > -.01) n = normalize(n - V * (dot(n, V) + .01)); float cosv = clamp(-dot(n, V), 0., 1.), F = .035 + .965 * pow(1. - cosv, 4.);
    vec3 M = reflect(V, n); M.y = abs(M.y); vec3 sky = around(M) * mix(4.4, 1.1, smoothstep(0., .6, M.y)) + uGlow * pow(max(dot(M, uGlowDir), 0.), 5.);
    /* what stands beside the way is mirrored in what lies on it */ if (vK < .5) { vec2 P = vW.xz + vec2(RW, 0.), D = M.xz; float dd = dot(D, D), pd = dot(P, D), pp = dot(P, P), t = (-pd + sqrt(max(pd * pd - dd * (pp - (RW + HALF) * (RW + HALF)), 0.))) / dd, i_ = pd * pd - dd * (pp - (RW - HALF) * (RW - HALF)); if (i_ > 0.) { float t2 = (-pd - sqrt(i_)) / dd; if (t2 > 0.) t = min(t, t2); } vec2 hit = P + D * t; float hs = atan(hit.y, hit.x) * RW, hh = vW.y + M.y * t; sky = mix(sky, shine(hs, hh) * 1.7, smoothstep(.0, 1.6, bankY(hs) - hh)); }
    /* black in itself; where the fire falls on the side of a wave from behind, a little of it goes in */ float s_ = max(dot(n, uKeyDir), 0.), thinK = smoothstep(-.05, .16, w.x); vec3 body = uDeepC * (.30 + .9 * thinK) + uKey * vec3(.20, .24, .16) * s_ * s_ * (.15 + 2.2 * thinK);
    body += (uKey * .05 + around(vec3(0., 1., 0.)) * .22) * lip; float deep = max(vW.y - bottom(vQ.x), 0.), al = vK > .5 && vQ.x > -2. ? 1. : mix(1. - exp(-deep * 2.6 / max(cosv, .12)), 1., F) * smoothstep(-.01, .05, vW.y - bottom(vQ.x)); vec3 col = mix(body, sky, F) + uKey * pow(max(dot(M, uKeyDir), 0.), 90.) * .5;
    if (al < .004) discard; gl_FragColor = vec4(develop(haze(max(col, 0.), vW, vD)), al); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
export function seaMaterial() { return new THREE.ShaderMaterial({ vertexShader: SEA_V, fragmentShader: SEA, uniforms: { ...U, ...W }, side: THREE.DoubleSide, transparent: true }); }
/** the ground: first wet, then hard and smooth; it holds the light of the walls */
const FLOOR = `precision highp float; ${COMMON} ${WATERY} ${RISING} varying vec3 vW, vN, vS; varying vec2 vQ; varying float vD, vU;
void main() {
    vec3 V = normalize(vW - cameraPosition), S = normalize(vS), O = normalize(cross(vec3(0., 1., 0.), S)); vec2 q = vec2(vQ.x, vU); vec4 a = texture2D(uN, q * .11), b = texture2D(uN, q * vec2(.42, .5) + .3); float wet = 1. - smoothstep(uWet.x, uWet.y, q.x + (a.r - .5) * 16.);
#ifdef SHORE
    wet *= smoothstep(uRise.z + .16, uRise.z + .04, vW.y + (a.r - .5) * .06);
#endif
    float pud = wet * smoothstep(.54, .72, texture2D(uN, q * vec2(.035, .06)).r), nearK = 1. / (1. + vD * .12);
    /* laid, too: large flat pieces, barely to be told apart */ float L = 3.1, c = floor(q.y / 1.45), x = q.x / L + hash(vec2(c, 5.)) * 5., k = floor(x), h1 = hash(vec2(k, c)); vec2 f = vec2(fract(x) * L, fract(q.y / 1.45) * 1.45), ed = min(f, vec2(L, 1.45) - f); float w1 = fwidth(q.x) + fwidth(q.y), gap = (1. - smoothstep(.0, .035 + w1 * .5, min(ed.x, ed.y))) * smoothstep(.7, .1, w1) * (1. - wet);
    
#ifdef SHORE
    gap *= smoothstep(-2., 8., q.x); h1 = mix(.5, h1, smoothstep(-2., 8., q.x));
#endif
    vec2 bump = (vec2(texture2D(uN, q * .42 + .3).b, texture2D(uN, q.yx * .42 + .7).b) - .5) * mix(.07, .16, wet * (1. - pud)) * nearK * 2. + (vec2(h1, hash(vec2(c, k) + 9.)) - .5) * .030 * (1. - wet); bump = mix(bump, bump * .05, pud); vec3 n = normalize(vec3(0., 1., 0.) + S * bump.x + O * bump.y);
    vec3 alb = mix(vec3(.30, .245, .175) * (.92 + .16 * a.r + .22 * (b.b - .5) + .10 * (h1 - .5)), vec3(.105, .080, .055) * (.85 + .3 * b.b), wet); alb *= 1. - .35 * gap;
    /* the fire from behind, through the tops of the walls: long bands of it, moving */ float band = beams(vec3(q.x, 2., q.y * 1.4), 2.), key = max(dot(n, uKeyDir), 0.) * (.42 + 1.15 * band) * reach(q.x, 0.) * keyShade(vW, vec3(0., 1., 0.));
    float dO = max(HALF - q.y, 0.), dI = max(HALF + q.y, 0.), wall_ = 1.;
#ifdef SHORE
    wall_ = smoothstep(-11., -5., q.x);
#endif
    vec2 vein = vec2(texture2D(uN, vec2(q.x * .10 + uTime * .010, dO * .16 - uTime * .013)).g, texture2D(uN, vec2(q.x * .10 - uTime * .009, dI * .16 - uTime * .012)).g);
    vec3 fall = vec3(0.);
#ifdef VAULT
    /* under the water the fire comes only through the ceiling: a net of light that never rests */ { float in_ = smoothstep(UNDER - 2., UNDER + 8., q.x), v1 = texture2D(uN, q * .046 + vec2(uTime * .0052, uTime * .0038), 2.2).g, v2 = texture2D(uN, q.yx * .034 + vec2(-uTime * .0044, uTime * .0034), 2.).g, m_ = texture2D(uN, q * .019 - uTime * .0024).r; key *= 1. - in_; fall = uFire * drink(9.) * (min(v1, v2) * 2.6 + v1 * .5) * (.25 + 1.5 * smoothstep(.42, .68, m_)) * in_ * 1.25; }
#endif
    vec3 E = uKey * key + around(n) * .5 + wall_ * (vein.x * exp(-dO / 2.6) + vein.y * exp(-dI / 2.6)) * uFire * drink(7.) * .8 * reach(q.x, 0.) + wall_ * (exp(-dO / 4.) + exp(-dI / 4.)) * uFire * drink(12.) * .12 * reach(q.x, 0.) + fall; vec3 col = alb * E;
    /* mirrored: the walls, as high as the ray goes */ vec3 M = reflect(V, n); M.y = abs(M.y); vec2 P = vW.xz + vec2(RW, 0.), D = M.xz; float dd = dot(D, D), pd = dot(P, D), pp = dot(P, P), t = 1e3; { float o = pd * pd - dd * (pp - (RW + HALF) * (RW + HALF)); t = (-pd + sqrt(max(o, 0.))) / dd; float i_ = pd * pd - dd * (pp - (RW - HALF) * (RW - HALF)); if (i_ > 0.) { float t2 = (-pd - sqrt(i_)) / dd; if (t2 > 0.) t = min(t, t2); } }
    float F = .03 + .97 * pow(1. - clamp(-dot(n, V), 0., 1.), 5.); vec2 hit = P + D * t; float hh = vW.y + M.y * t; vec3 mir = shine(atan(hit.y, hit.x) * RW, hh) * 1.7;
#ifdef SHORE
    mir = mix(around(M), mir, wall_ * smoothstep(.0, 2., bankY(atan(hit.y, hit.x) * RW) - hh));
#endif
    mir += uGlow * pow(max(dot(M, uGlowDir), 0.), 8.) * .8; float gloss = mix(.55, 1., wet); gloss = mix(gloss, 1., pud) * (1. - .5 * gap); col = mix(col, mir, F * gloss * .92);
    { vec3 H = normalize(uKeyDir - V); col += uKey * pow(max(dot(n, H), 0.), mix(60., 160., wet)) * .5 * F * 8. * gloss * reach(q.x, 0.); }
    float ao = 1. - .55 * wall_ * (exp(-dO / .5) + exp(-dI / .5)); col *= ao;
    gl_FragColor = vec4(develop(haze(max(col, 0.), vW, vD)), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
export function glassMaterial({ steps = 2, defines = {} } = {}) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: WALL, uniforms: { ...U, ...W }, defines: { STEPS: steps, SHAFTS: steps + 1, ...defines }, side: THREE.DoubleSide }); }
export function floorMaterial({ defines = {} } = {}) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FLOOR, uniforms: { ...U, ...W }, defines: { ...defines }, side: THREE.DoubleSide }); }
/** a sheet from a list of rows: rows[i][j] = { p, n, t, way } (place, which way its face looks, along, [s, h, u]) */
export function sheet(rows) {
    const nj = rows[0].length, n = rows.length * nj, P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 3), Q = new Float32Array(n * 3), I = []; rows.forEach((r, i) => r.forEach((v, j) => { const o = (i * nj + j) * 3; P.set(v.p, o); N.set(v.n, o); T.set(v.t, o); Q.set(v.way, o); if (i && j) { const a = i * nj + j, b = a - 1, c = a - nj, d = c - 1; I.push(d, c, b, b, c, a); } }));
    const g = new THREE.BufferGeometry(); for (const [k, a] of [["position", P], ["nrmW", N], ["alongW", T], ["way", Q]]) g.setAttribute(k, new THREE.BufferAttribute(a, 3)); g.setIndex(I); g.computeBoundingSphere(); return g;
}
