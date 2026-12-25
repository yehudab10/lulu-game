// features/space/orbit/earth.js: 🌍 Earth from far up. One draw: every pixel of the sky asks "does this look hit the ball, and through how much air?", so the edge is a true circle at any
// distance, never a polygon, and the air is worked out where it is (thin and white at the edge, blue above it, orange where the sun is just coming). The maps are ours: scripts/space/earthmaps.py.
//
//  const E = makeEarth({ tier }); await E.load(step); scene.add(E.obj); each frame: E.set(camera, { up, alt, rot, sun, t }); … E.dispose()
//  Lengths are in Earth's radii. The scene's own metres don't matter: the ball is as far as the horizon says.
import * as THREE from "three";

const TAU = Math.PI * 2;
/** What the light does. One place, so the ride, the window and the walk look out at the same planet. */
export const AIR = { H: 0.0020, top: 0.026, rc: 1.0019, sun: 2.55 };
const VERT = `varying vec3 vD; uniform mat4 uInv; void main() { vec4 a = uInv * vec4(position.xy, -1.0, 1.0), b = uInv * vec4(position.xy, 1.0, 1.0); vD = b.xyz / b.w - a.xyz / a.w; gl_Position = vec4(position.xy, 1.0, 1.0); }`;

const COMMON = `
const float PI = 3.14159265; const float H = ${AIR.H.toFixed(5)}; const float TOP = ${AIR.top.toFixed(4)};
const vec3 BR = vec3(0.058, 0.132, 0.315) / H;                                  // how much each color is thrown about, a radius
const vec3 BO = vec3(0.026, 0.050, 0.004) / H;                                  // what the high ozone keeps for itself: evenings stay blue above
const float BM = 0.016 / H;
/** How much air the sun's light went through to get to a point r from the middle, m = cosine of its height (Chapman's function, near enough). */
float chap(float r, float m) { float x = r / H, c = sqrt(1.5707963 * x); if (m >= 0.0) return c / ((c - 1.0) * m + 1.0); float s = sqrt(max(0.0, 1.0 - m * m)); return max(0.0, 2.0 * c * exp(min(x - x * s, 14.0)) - c / ((c - 1.0) * -m + 1.0)); }
vec3 sunAt(float r, float m) { return exp(-(BR + BO * 1.4 + BM) * H * exp(-(r - 1.0) / H) * chap(r, m)); }
`;
const FRAG = `
precision highp float; precision highp sampler2D;
varying vec3 vD; uniform vec3 uO; uniform mat3 uM; uniform vec3 uSun; uniform float uT, uTurn, uGrain, uNight, uGlowK, uFull, uNear; uniform vec4 uFlash; uniform vec3 uTint;
uniform sampler2D tLand, tForm, tLight, tCloud, tDet;
${COMMON}
/** One picture round the ball, without the seam at 180°. */
vec4 pic(sampler2D t, vec2 u, vec2 dx, vec2 dy) { return textureGrad(t, u, dx, dy); }
vec2 ball(vec3 p) { return vec2(atan(p.x, p.z) / (2.0 * PI) + 0.5, asin(clamp(p.y, -1.0, 1.0)) / PI + 0.5); }
void grads(vec2 u, out vec2 dx, out vec2 dy) { vec2 v = vec2(fract(u.x + 0.5) - 0.5, u.y); vec2 a = dFdx(u), b = dFdy(u), c = dFdx(v), d = dFdy(v); dx = abs(a.x) < abs(c.x) ? a : c; dy = abs(b.x) < abs(d.x) ? b : d; }
float gFlat;      // 1 = she looks down on them; toward the rim they close up to one soft band (their small lumps would draw thin arcs there)
float cloudAt(vec2 u, vec2 dx, vec2 dy, vec2 q, vec2 qx, vec2 qy, float more) {
    float m = pic(tCloud, u, dx, dy).r; if (m < 0.03) return 0.0; float d = textureGrad(tDet, q, qx, qy).r;
#if TIER > 0
    if (more > 0.5) d = d * 0.52 + textureGrad(tDet, q * 5.0 + 0.37, qx * 5.0, qy * 5.0).r * 0.48;
#endif
    d = 0.5 + (d - 0.5) * gFlat; float e = m + (d - 0.5) * 1.05 * smoothstep(0.02, 0.22, m) * (1.15 - m); return smoothstep(0.13, 0.98, e) * smoothstep(0.03, 0.12, m);
}
void main() {
    vec3 d = normalize(vD), o = uO; float b = dot(o, d); vec3 pp = o - b * d; float ip = length(pp), w = max(fwidth(ip), 1e-6);
    bool inAir = dot(o, o) < (1.0 + TOP) * (1.0 + TOP); if (b > 0.0 ? !inAir : ip > 1.0 + TOP) discard;      // (she may still be in the air: then there is sky over her too)
    float far = b > 0.0 ? 1.0 : smoothstep(1.0 - w, 1.0 + w, ip), cs = dot(d, uSun), sig = sqrt(H * 1.0);
    // ── the ground under it
    vec3 ground = vec3(0.0); float cover = 1.0 - far, sHit = 0.0;
    if (ip < 1.0 + w && b < 0.0) {
        sHit = -sqrt(max(0.0, 1.0 - ip * ip)); vec3 n = normalize(pp + d * sHit), q = uM * n; float mu = dot(n, uSun), mv = max(0.0, -dot(n, d)), day = smoothstep(-0.055, 0.17, mu);
        vec2 u = ball(q), ux, uy; grads(u, ux, uy); float mer = log(tan(PI * 0.25 + 0.5 * asin(clamp(q.y, -0.985, 0.985)))) / (2.0 * PI); vec2 k = vec2(u.x, mer) * 22.0, kx = vec2(ux.x, dFdx(mer)) * 22.0, ky = vec2(uy.x, dFdy(mer)) * 22.0;
        vec4 det = textureGrad(tDet, k, kx, ky); float fine = det.g;
#if TIER > 0
        vec4 det2 = det.gbra; if (uFull > 0.5) { det2 = textureGrad(tDet, k * 6.0 + 0.21, kx * 6.0, ky * 6.0); fine = det.g * 0.6 + det2.g * 0.4; }
#else
        vec4 det2 = det;
#endif
        float f0 = pic(tForm, u, ux, uy).r, polar = smoothstep(0.80, 0.97, abs(q.y)), fm = f0 + (fine - 0.5) * 0.125 * smoothstep(0.96, 0.80, abs(q.y)), soft = 0.010 + 0.075 * polar, land = smoothstep(0.5 - soft, 0.5 + soft, fm), high = clamp((fm - 0.7) / 0.3, 0.0, 1.0);
        vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), q) + 1e-5), north = cross(q, east), ls = uM * uSun, lv = uM * d;
        // clouds: a shell a little higher, so they slide over the ground, and their shadow lies where the sun puts it
        vec3 qc = q; { float ic2 = AIRC * AIRC - ip * ip; vec3 pc = pp - d * sqrt(max(0.0, ic2)); qc = uM * normalize(pc); } float ca = uTurn; vec3 qr = vec3(qc.x * cos(ca) + qc.z * sin(ca), qc.y, qc.z * cos(ca) - qc.x * sin(ca)); vec2 uc = ball(qr), cx, cy; grads(uc, cx, cy); gFlat = smoothstep(0.05, 0.40, mv); { float wide = mix(3.2, 1.0, gFlat); cx *= wide; cy *= wide; }
        float mc = log(tan(PI * 0.25 + 0.5 * asin(clamp(qr.y, -0.985, 0.985)))) / (2.0 * PI); vec2 g = vec2(uc.x, mc) * 30.0, gx = vec2(cx.x, dFdx(mc)) * 30.0, gy = vec2(cy.x, dFdy(mc)) * 30.0; float cl = cloudAt(uc, cx, cy, g, gx, gy, uFull);
        float cosl = max(0.15, sqrt(1.0 - qr.y * qr.y)); vec2 toSun = vec2(dot(ls, east), dot(ls, north)) / max(0.10, abs(mu) + 0.02); toSun *= min(1.0, 5.0 / (length(toSun) + 1e-4));      // (in heights of cloud, along the ground)
        vec2 st = vec2(toSun.x / cosl, toSun.y) * 0.0011; vec2 su = vec2(st.x / (2.0 * PI), st.y / PI), sg = vec2(st.x, toSun.y * 0.0011 / cosl) / (2.0 * PI) * 30.0; float cl2 = cl, shade = 1.0; if (mu > -0.09 && cl > 0.02) {
#if TIER > 0
            if (uFull > 0.5) cl2 = cloudAt(uc + su, cx, cy, g + sg, gx, gy, 0.0); else
#endif
            { float a2 = pic(tCloud, uc + su * 2.2, cx, cy).r; cl2 = smoothstep(0.13, 0.98, a2) * 0.55 + cl * 0.45; } }
#if TIER > 1
        if (uFull > 0.5 && mu > 0.02 && cl < 0.95) shade = 1.0 - 0.62 * cloudAt(uc + su * 1.9, cx * 1.5, cy * 1.5, g + sg * 1.9, gx * 1.6, gy * 1.6, 0.0) * smoothstep(0.02, 0.2, mu);
#endif
        vec3 sunC = sunAt(1.0002, mu) * day, sunK = sunAt(AIRC, mu + 0.012) * smoothstep(-0.075, 0.12, mu), sky = vec3(0.075, 0.150, 0.33) * smoothstep(-0.12, 0.35, mu);
        // land: color from the map, broken by the small noise; mountains throw their own shade
        vec3 lc = vec3(0.0); if (land > 0.0 && mu > -0.07 && cl < 0.98) lc = pic(tLand, u, ux, uy).rgb; lc = lc * lc * (lc * 0.30 + 0.70); lc = mix(vec3(dot(lc, vec3(0.3, 0.55, 0.15))), lc, 1.22) * 0.46; lc *= 0.34 + 1.32 * fine; float bump = 0.0;
#if TIER > 0
        if (uFull > 0.5 && land > 0.0 && f0 > 0.6 && mu > 0.0) { float e = 0.0016; vec2 s2 = normalize(vec2(dot(ls, east), dot(ls, north)) + 1e-5); float h2 = pic(tForm, u + vec2(s2.x / (cosl * 2.0 * PI), s2.y / PI) * e, ux, uy).r + (textureGrad(tDet, k + s2 / (cosl * 2.0 * PI) * e * 22.0, kx, ky).g - 0.5) * 0.09 * smoothstep(0.02, 0.25, high); bump = (f0 + (det.g - 0.5) * 0.09 * smoothstep(0.02, 0.25, high) - h2) * land * smoothstep(0.52, 0.72, fm); }
#endif
        float ml = max(0.0, mu); vec3 landC = lc * (sunC * AIRSUN * clamp(ml + bump * 6.0 * (1.0 - ml * 0.55), 0.0, 1.3) * shade + sky * 0.9);
        // sea: deep blue, a breath of turquoise over the shallows, the sky on it at a flat look, and the sun laid out on the waves
        float shal = smoothstep(0.36, 0.10, f0) * (0.45 + 0.55 * smoothstep(0.2, 0.7, det.a)); vec3 deep = mix(vec3(0.0022, 0.0105, 0.036), vec3(0.0035, 0.018, 0.050), det.a), wc = mix(deep, vec3(0.018, 0.165, 0.185), clamp(shal, 0.0, 1.0) * 0.75);
        float fr = 0.02 + 0.98 * pow(1.0 - mv, 5.0); vec3 hv = normalize(uSun - d); float nh = max(0.08, dot(n, hv)), wind = det.a;
#if TIER > 0
        if (nh > 0.86 && land < 1.0 && uFull > 0.5) wind = det.a * 0.4 + textureGrad(tDet, k * 0.2727 + 0.4, kx * 0.2727, ky * 0.2727).a * 0.6;
#endif
        // the sun on the water: every slope has its own mirror. A white-hot heart, a wide field round it, slicks where the wind sleeps, and single waves that flash far out
        float slope = (1.0 - nh * nh) / (nh * nh), slick = smoothstep(0.22, 0.72, wind), flick = TIER > 0 ? smoothstep(0.34, 0.74, det2.b * 0.65 + det2.g * 0.40) : 0.45 * smoothstep(0.30, 0.80, det.b * 0.35 + det.g * 0.60), fz = 0.030 + 0.6 * pow(1.0 - max(0.0, dot(hv, uSun)), 5.0);
        float gl = fz * (exp(-slope / 0.0032) * 260.0 * (0.55 + 0.45 * slick) + exp(-slope / 0.020) * 40.0 * (0.18 + 0.95 * slick) * (0.55 + 1.6 * flick * uNear) + exp(-slope / 0.075) * 7.0 * (0.06 + 0.35 * slick + 2.6 * flick * slick * uNear));
        vec3 seaC = wc * (sunC * AIRSUN * ml * shade * 1.5 + sky * 0.6) + sky * fr * 0.55 + sunC * mix(vec3(0.66, 0.88, 1.10), vec3(1.0, 0.95, 0.86), smoothstep(0.15, 2.2, gl)) * AIRSUN * gl * 0.115 * shade * smoothstep(0.0, 0.10, mu);
        ground = mix(seaC, landC, land);
        // night: lamps along the coasts, broken into streets, warm; a cloud over them glows a little instead
        float dark = smoothstep(0.045, -0.13, mu); if (dark > 0.0) { float li = 0.0; if (fm > 0.47) li = pic(tLight, u, ux, uy).r; li = li * li * 1.15 + li * 0.10; float grit = 0.30 + 1.15 * det.b + 1.5 * det2.b * det.b; vec3 lamp = mix(vec3(1.0, 0.43, 0.13), vec3(1.0, 0.80, 0.52), smoothstep(0.10, 0.75, li));
            ground += lamp * li * grit * dark * uGlowK * (1.0 - 0.88 * cl); ground += vec3(0.010, 0.017, 0.034) * dark * uNight * mix(0.35, 1.0, land); }
        // the clouds themselves: lit from the side they face, thicker = whiter, pink where the day ends
        float relief = clamp(0.74 + (cl - cl2) * mix(1.7, 1.15, ml) * (0.35 + 0.65 * gFlat), 0.22, 1.5), thin = smoothstep(0.1, 0.95, cl); vec3 cc = mix(vec3(0.62, 0.70, 0.82), vec3(1.0), thin) * (sunK * AIRSUN * (0.42 + 0.58 * smoothstep(0.0, 0.75, mu + 0.05)) * relief * 0.62 + sky * 0.9 * smoothstep(0.0, 0.3, mu)) + vec3(0.020, 0.030, 0.055) * dark * uNight;
        cc += vec3(0.62, 0.74, 1.0) * uFlash.w * exp(-dot(q - uFlash.xyz, q - uFlash.xyz) * 1400.0) * cl * dark * (0.5 + det.r); ground = mix(ground, cc, cl * 0.97);
    }
    // ── the air in front of it: a few steps through the part that counts
    float se = min(sHit, 0.0), s0 = ip > 1.0 - w ? -2.7 * sqrt(ip * H) : -sqrt(max(0.0, (1.0 + 5.5 * H) * (1.0 + 5.5 * H) - ip * ip)); s0 = min(s0, -sqrt(max(0.0, (1.0 + 5.5 * H) * (1.0 + 5.5 * H) - ip * ip))); float sOut = -s0; s0 = max(s0, b); float sIn = max(0.0, b); vec3 sum = vec3(0.0); float od = 0.0, odM = 0.0; vec3 mie = vec3(0.0);
    if (se > s0) for (int i = 0; i < NS; i++) { float x0 = float(i) / float(NS), x1 = float(i + 1) / float(NS); x0 = 1.0 - (1.0 - x0) * (1.0 - x0); x1 = 1.0 - (1.0 - x1) * (1.0 - x1); float ds = (se - s0) * (x1 - x0), s = mix(s0, se, 0.5 * (x0 + x1)); vec3 p = pp + d * s; float r = length(p), m = dot(p, uSun) / r, e = exp(-(max(r, 1.0) - 1.0) / H); od += e * ds * 0.5; vec3 T = exp(-(BR + BM) * od) * sunAt(max(r, 1.0), m) * e * ds; sum += T; mie += T; od += e * ds * 0.5; }
    float odN = od; if (far > 0.0) for (int i = 0; i < NS; i++) { float x0 = float(i) / float(NS), x1 = float(i + 1) / float(NS); x0 *= x0; x1 *= x1; float ds = max(0.0, sOut - sIn) * (x1 - x0) * far, s = mix(sIn, sOut, 0.5 * (x0 + x1)); vec3 p = pp + d * s; float r = length(p), m = dot(p, uSun) / r, e = exp(-(max(r, 1.0) - 1.0) / H); od += e * ds * 0.5; vec3 T = exp(-(BR + BM) * od) * sunAt(max(r, 1.0), m) * e * ds; sum += T; od += e * ds * 0.5; }
    float ph = 0.75 * (1.0 + cs * cs), gM = 0.80, pm = (1.0 - gM * gM) / pow(1.0 + gM * gM - 2.0 * gM * cs, 1.5); vec3 inS = sum * (BR * ph * 0.205 + vec3(BM) * pm * 0.11) * AIRSUN * mix(1.22, 0.46, cover * smoothstep(0.0, 0.42, 1.0 - ip)), Tv = exp(-(BR + BM) * od);
    vec3 night = vec3(0.0); { float hh = (ip - 1.0) / H, mt = dot(pp / ip, uSun); night = vec3(0.105, 0.170, 0.115) * exp(-(hh - 5.4) * (hh - 5.4) * 0.34) * smoothstep(0.05, -0.55, mt) * (0.55 + 0.45 * sin(atan(d.x, -d.z) * 3.0 + 1.1)) * 0.055 * uNight * uNear * far; }      // the night air has a breath of green in it, more here, less there; not seen from far off
    vec3 col = ground * cover * exp(-(BR * 0.8 + BM) * odN) + inS + night;
    // the sun's own disc, seen through the air: red and flat at the very edge
    float a = 1.0 - (1.0 - cover) * dot(Tv, vec3(0.3, 0.5, 0.2)); float disc = smoothstep(cos(0.0125), cos(0.0100), cs) * far; col += disc * vec3(1.0, 0.95, 0.86) * 9.0 * Tv; a = max(a, disc);
    col *= uTint; float dn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5; col += dn * uGrain * (0.0035 + pow(max(col, 0.0), vec3(0.58)) * 0.0105); col = max(col, 0.0);
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`;

// ── the small noise that makes a 20 km dot of the map look like land, cloud, water, streets. Made on the spot, in slices, no download.
/** size × size, tiles; r = cauliflower (cloud), g = rough ground, b = streets, a = wind on the water */
export function* detail(size) {
    const out = new Uint8Array(size * size * 4), hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const val = (u, v, n, s, sx = 1) => { const x = u * n * sx, y = v * n, i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const N = n * sx, h = (p, q) => hash(((p % N) + N) % N, ((q % n) + n) % n, s); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
    const cell = (u, v, n, s) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let m = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const a = (((i + p) % n) + n) % n, b = (((j + q) % n) + n) % n, dx = i + p + hash(a, b, s) - x, dy = j + q + hash(a, b, s + 9) - y, d = dx * dx + dy * dy; if (d < m) m = d; } return 1 - Math.min(1, Math.sqrt(m) * 1.05); };
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const u = x / size, v = y / size, wx = u + (val(u, v, 6, 1) - 0.5) * 0.10, wy = v + (val(u, v, 6, 2) - 0.5) * 0.10, k = (y * size + x) * 4;
            const c = cell(wx, wy, 9, 3) * 0.40 + cell(wx, wy, 21, 4) * 0.30 + cell(u, v, 47, 5) * 0.18 + val(u, v, 90, 6) * 0.12;
            let g = 0, a = 0.5, n = 8; for (let i = 0; i < 5; i++) { g += a * (i < 3 ? 1 - Math.abs(val(wx, wy, n, 20 + i) * 2 - 1) : val(u, v, n, 20 + i)); n *= 2; a *= 0.56; }
            const web = n => Math.max(0, 1 - Math.abs(val(u, v, n, 40 + n) * 2 - 1) * 4), blk = Math.max(web(24), web(52) * 0.8) * 0.22 + Math.pow(hash(x, y, 40), 3) * 0.55 + hash(x >> 1, y >> 1, 41) * 0.23, wind = val(wx, wy, 5, 50) * 0.42 + val(wx + wy * 0.25, wy, 7, 51, 3) * 0.33 + val(wx, wy, 23, 52) * 0.25;
            out[k] = Math.max(0, Math.min(255, (c - 0.5) * 255 * 1.25 + 128)); out[k + 1] = Math.max(0, Math.min(255, (g / 1.05 - 0.5) * 255 * 1.35 + 128)); out[k + 2] = blk * 255; out[k + 3] = Math.max(0, Math.min(255, ((wind - 0.5) * 2.1 + 0.5) * 255));
        }
        if (y % 8 === 7) yield y / size;
    }
    return out;
}

const URL0 = new URL("../../../../assets/space/", import.meta.url).href;
/** tier → { which maps, size of the small noise, steps through the air } */
export const TIERS = { low: { n: 0, land: "-1k", form: "-1k", light: "-15k", cloud: "-1k", det: 256, steps: 3 }, medium: { n: 1, land: "-1k", form: "", light: "", cloud: "", det: 512, steps: 5 }, high: { n: 2, land: "", form: "-3k", light: "-3k", cloud: "", det: 512, steps: 8 } };
/** Room on the card, bytes (whole mip chains). */
export const weight = tier => { const T = TIERS[tier], px = s => ({ "-1k": 1024 * 512, "-15k": 1536 * 768, "-3k": 3072 * 1536 }[s] || 2048 * 1024) * 4 / 3; return Math.round((T.land ? px("-1k") : px("-3k") / 4) * 4 + px(T.form) + px(T.light) + px(T.cloud) + T.det * T.det * 4 * 4 / 3); };

export function makeEarth({ tier = "high", base = URL0 } = {}) {
    const T = TIERS[tier] || TIERS.high, tex = [], U = {
        uInv: { value: new THREE.Matrix4() }, uO: { value: new THREE.Vector3(0, 1.2, 0) }, uM: { value: new THREE.Matrix3() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uT: { value: 0 }, uTurn: { value: 0 }, uGrain: { value: 1 }, uNight: { value: 1 }, uGlowK: { value: 1.9 }, uFlash: { value: new THREE.Vector4() }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uFull: { value: 1 }, uNear: { value: 1 },
        tLand: { value: null }, tForm: { value: null }, tLight: { value: null }, tCloud: { value: null }, tDet: { value: null },
    };
    const mat = new THREE.ShaderMaterial({ name: "earth", vertexShader: VERT, fragmentShader: FRAG.replace(/AIRC/g, AIR.rc.toFixed(5)).replace(/AIRSUN/g, AIR.sun.toFixed(3)), uniforms: U, defines: { TIER: T.n, NS: T.steps }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    mat.depthFunc = THREE.LessEqualDepth; const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const obj = new THREE.Mesh(geo, mat); obj.frustumCulled = false; obj.renderOrder = -20; obj.name = "earth";
    const load1 = async (name, small, red) => { const r = await fetch(base + "earth-" + name + small + ".webp"); if (!r.ok) throw new Error("earth map " + name + " " + r.status); const im = await createImageBitmap(await r.blob(), { imageOrientation: "flipY", colorSpaceConversion: "none" }); const t = new THREE.Texture(im); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; if (red) t.format = THREE.RedFormat; t.anisotropy = T.n ? 4 : 2; t.needsUpdate = true; tex.push(t); return t; };
    let dead = false, ready = null; const M = new THREE.Matrix4(), q = new THREE.Vector3();
    return {
        obj, mat, U, tier, tex,
        /** Bring the maps and make the noise; `slice()` = "let a frame go by" (a promise), so nothing stands still. */
        load(slice = () => new Promise(r => setTimeout(r))) {
            return ready || (ready = (async () => {
                const [a, b, c, d] = await Promise.all([load1("land", T.land), load1("form", T.form, true), load1("light", T.light, true), load1("cloud", T.cloud, true)]); const G = detail(T.det); let r, t0 = performance.now(); while (!(r = G.next()).done) if (performance.now() - t0 > 3) { await slice(); t0 = performance.now(); }
                const n = new THREE.DataTexture(r.value, T.det, T.det, THREE.RGBAFormat); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.minFilter = THREE.LinearMipmapLinearFilter; n.magFilter = THREE.LinearFilter; n.generateMipmaps = true; n.anisotropy = T.n ? 4 : 1; n.needsUpdate = true; tex.push(n); U.tLand.value = a; U.tForm.value = b; U.tLight.value = c; U.tCloud.value = d; U.tDet.value = n; if (dead) tex.forEach(x => x.dispose()); return true;
            })());
        },
        /** One map after the other onto the card (a frame each), before she sees it. */
        upload(renderer, i) { const t = tex[i]; if (t) renderer.initTexture(t); return i < tex.length - 1; },
        /** camera: where the look comes from. o = { pos: Vector3 (from Earth's middle, radii, scene axes), rot: Matrix3 / Quaternion scene → Earth, sun: Vector3 (scene axes), t } */
        set(camera, o) {
            camera.updateMatrixWorld(); M.copy(camera.matrixWorld).setPosition(0, 0, 0); U.uInv.value.multiplyMatrices(M, camera.projectionMatrixInverse); if (o.pos) { U.uO.value.copy(o.pos); const a = o.pos.length() - 1; U.uNear.value = Math.max(0, Math.min(1, (1.1 - a) / 0.7)); } if (o.rot) { if (o.rot.isQuaternion) U.uM.value.setFromMatrix4(M.makeRotationFromQuaternion(o.rot)); else U.uM.value.copy(o.rot); } if (o.sun) U.uSun.value.copy(q.copy(o.sun).normalize()); if (o.t != null) { U.uT.value = o.t; U.uTurn.value = o.t * 0.00016; }
        },
        /** Long frames: leave out the second noise, the shadows, the slopes (a number, not another shader: nothing to build). */
        full(on) { U.uFull.value = on ? 1 : 0; }, get isFull() { return U.uFull.value > 0.5; },
        dispose() { dead = true; tex.forEach(t => { if (t.image && t.image.close) t.image.close(); t.dispose(); }); tex.length = 0; mat.dispose(); geo.dispose(); if (obj.parent) obj.parent.remove(obj); },
    };
}
