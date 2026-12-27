// features/space/moon/ground-look.js: 🌑 what the ground looks like. One light for everything that lies on it (MOON: the hills, the boulders, her prints, the dust): a small hard sun, no air, so no blue in the shade and nothing
// soft about its edge; old dust that throws the light back where it came from (bright with the sun behind her, dark and full of sparks toward it); in the shadows a breath of Earth and what the lit slopes across give back.
//  The hills are ONE draw: rings of squares round the camera, fine near it, wide far off, that take their heights from two maps (ground-form.js) and pass softly from one ring to the next.
import * as THREE from "three";
import { BALL, SKY } from "./ground-data.js";
import { CLEAR, D0, D1, IN, N0, N1, OUT, W0, W1, noise, rnd } from "./ground-form.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), v3 = a => new THREE.Vector3(...a);
export const TILE = 9;                         // metres one square of the small dust map covers
/** How it is lit. One place, so a picture can be tuned with numbers. */
export const TONE = { sun: [1.0, 0.965, 0.90], power: 1.5, tier: { low: 0.88, small: 0.88, medium: 0.94, high: 1 }, dust: [0.60, 0.585, 0.56], earth: [0.030, 0.050, 0.092], back: [0.040, 0.037, 0.034] };

/** A square of dust, seen from close: pits, crumbs, pebbles and the shadow each of them throws. r, g = its slope · b = lighter / darker · a = how much sun gets there. It repeats without a seam. */
export function* dustSteps(n) {
    const H = new Float32Array(n * n), px = TILE / n, R = rnd(31), wrap = i => ((i % n) + n) % n, [sx, sy, sz] = SKY.sun.dir;
    for (let j = 0; j < n; j++) { for (let i = 0; i < n; i++) { const u = i / n, v = j / n; H[j * n + i] = 0.030 * noise(u * 9, v * 9, 9) + 0.016 * noise(u * 22 + 5, v * 22, 22) + 0.0105 * noise(u * 53, v * 53 + 3, 53) + 0.0062 * noise(u * 127, v * 127, 127); } if (j % 16 === 15) yield; }
    const pits = 250; for (let k = 0; k < pits; k++) {
        const r = Math.min(0.62, 0.05 / Math.sqrt(1 - R() * 0.992)), x = R() * n, y = R() * n, f = Math.pow(R(), 2.6), q = Math.ceil(r * 1.9 / px), dp = r * (0.055 + 0.19 * f), up = r * (0.02 + 0.055 * f); for (let b = -q; b <= q; b++) for (let a = -q; a <= q; a++) { const u = Math.hypot(a + Math.floor(x) - x, b + Math.floor(y) - y) * px / r; if (u > 1.85) continue; const h = u < 1 ? -dp + (dp + up) * u * u * (0.6 + 0.4 * u) : up * Math.pow((1.85 - u) / 0.85, 2.2); H[wrap(b + Math.floor(y)) * n + wrap(a + Math.floor(x))] += h; } if (k % 30 === 29) yield; }
    // crumbs and pebbles, half sunk in
    const S = new Float32Array(n * n); for (let k = 0; k < 2300; k++) { const r = Math.min(0.075, 0.0085 / Math.pow(1 - R() * 0.985, 0.55)), x = R() * n, y = R() * n, e = 0.7 + 0.6 * R(), t = R() * 3, q = Math.ceil(r * 1.4 / px), c = Math.cos(t), s = Math.sin(t); for (let b = -q; b <= q; b++) for (let a = -q; a <= q; a++) { const p = (a + Math.floor(x) - x) * px / r, w = (b + Math.floor(y) - y) * px / r, u = Math.hypot((p * c + w * s) * e, (w * c - p * s) / e); if (u < 1) { const o = wrap(b + Math.floor(y)) * n + wrap(a + Math.floor(x)), h = r * 0.75 * Math.sqrt(1 - u * u); if (h > S[o]) S[o] = h; } } if (k % 80 === 79) yield; }
    for (let i = 0; i < H.length; i++) H[i] += S[i]; yield;
    // the shadows, twice round so they come in again on the other side
    const L = new Float32Array(n * n).fill(-1e3), sh = sz / sx, drop = px * Math.hypot(1, sh) * sy / Math.hypot(sx, sz); for (let p = 0; p < 2; p++) for (let c = n - 1; c >= 0; c--) { for (let j = 0; j < n; j++) { const y = j + sh, k = Math.floor(y), f = y - k, a = wrap(k) * n + wrap(c + 1), b = wrap(k + 1) * n + wrap(c + 1); L[j * n + c] = Math.max(H[a], L[a]) * (1 - f) + Math.max(H[b], L[b]) * f - drop; } if (c % 32 === 0) yield; }
    const M = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) { for (let i = 0; i < n; i++) { const q = j * n + i, nx = (H[j * n + wrap(i - 1)] - H[j * n + wrap(i + 1)]) / (2 * px), nz = (H[wrap(j - 1) * n + i] - H[wrap(j + 1) * n + i]) / (2 * px), l = 1 / Math.hypot(nx, 1, nz); M[q * 4] = 127.5 + 127.5 * nx * l; M[q * 4 + 1] = 127.5 + 127.5 * nz * l; M[q * 4 + 2] = clamp(128 + 70 * noise(i / n * 31, j / n * 31, 31) + 44 * (R() - 0.5) + (S[q] > 0 ? 26 : 0), 0, 255); M[q * 4 + 3] = 255 * clamp(0.5 + (H[q] - L[q]) / 0.010); } if (j % 16 === 15) yield; } return M;
}

/** GLSL: the light. p, n in the ground's own metres; alb how light the dust is there; sun 0..1 how much of the sun gets there; v toward the eye */
export const MOON = `
uniform vec3 uEye, uSun, uSunC, uDust, uEarthD, uEarthC, uBack; uniform vec2 uShow;
vec3 moonLight(vec3 n, float alb, float sun, vec3 v) {
    float m0 = dot(n, uSun), m = max(0.06, dot(n, v)), g = dot(v, uSun), a = max(0.0, m0);
    float body = mix(a * 1.55, 1.10 * a / (a + m), 0.42);                                            // (old dust: half a matt wall, half a thing that is as bright at its edge as in its middle)
    float ph = 0.50 + 0.52 * pow(0.5 + 0.5 * g, 1.5) + 0.34 * exp((g - 1.0) * 16.0) + 0.10 * pow(max(0.0, -g), 6.0);      // (brightest straight away from the sun: the glow round her own head's shadow)
    vec3 c = uSunC * (body * ph * sun * smoothstep(-0.03, 0.05, m0));
    c += uEarthC * (0.35 + 0.65 * max(0.0, dot(n, uEarthD))) + uBack * (0.45 + 0.55 * max(0.0, dot(n, normalize(vec3(-uSun.x, 0.25, -uSun.z)))));
    return c * uDust * alb;
}`;
/** GLSL: the shadows of things that stand on it: four squares of one map drawn from the sun (0 her, 1 the ship, 2 what lies still, 3 what else moves). uTile = middle x, y and half its size, in the sun's own plane; .w = 1 when there is one */
export const CAST = `
uniform sampler2D tCast; uniform vec4 uTile[4]; uniform vec3 uSunR, uSunU; uniform vec2 uCastP;
float castLit(vec3 p, float soft) {
    vec3 q = vec3(dot(p, uSunR), dot(p, uSunU), dot(p, uSun)); float k = 1.0;
    for (int i = 0; i < 4; i++) { vec4 T = uTile[i]; if (T.w < 0.5) continue; vec2 u = (q.xy - T.xy) / T.z; if (abs(u.x) > 0.985 || abs(u.y) > 0.985) continue;
        vec2 c = (u * 0.5 + 0.5 + vec2(float(i % 2), float(i / 2))) * 0.5; float z = min(0.5 - (q.z - uCastP.x) / uCastP.y, 0.9995), e = uShow.y * soft, s = 0.0;
        s += step(z - 0.00006, texture2D(tCast, c + vec2(e, e * 0.4)).r); s += step(z - 0.00006, texture2D(tCast, c + vec2(-e * 0.4, e)).r); s += step(z - 0.00006, texture2D(tCast, c + vec2(-e, -e * 0.4)).r); s += step(z - 0.00006, texture2D(tCast, c + vec2(e * 0.4, -e)).r); k = min(k, s * 0.25); }
    return k;
}`;
/** GLSL: what the maps say of a place on the ground */
export const PLACE = `
uniform sampler2D tM0, tM1, tS0, tS1, tDust;
float rim(vec2 p) { return smoothstep(${IN.toFixed(1)}, ${OUT.toFixed(1)}, max(abs(p.x), abs(p.y))); }
vec2 uv0(vec2 p) { return (p + ${(W0 + D0 / 2).toFixed(3)}) / ${(2 * W0).toFixed(1)}; } vec2 uv1(vec2 p) { return (p + ${(W1 + D1 / 2).toFixed(3)}) / ${(2 * W1).toFixed(1)}; }
/** metres over (+) or under (−) the shadow's edge: x with the boulders, y the hills alone */
vec2 clearOf(vec2 p) { float k = rim(p); vec2 a = k < 1.0 ? texture2D(tS0, (p + ${W0.toFixed(1)}) / ${(2 * W0).toFixed(1)}).rg : vec2(1.0), b = k > 0.0 ? texture2D(tS1, uv1(p)).rg : vec2(1.0); b = mix(b, vec2(1.0), smoothstep(860.0, 1000.0, max(abs(p.x), abs(p.y)))); return mix(a, b, k) * ${(CLEAR.hi - CLEAR.lo).toFixed(2)} + ${CLEAR.lo.toFixed(2)}; }
/** the ground itself: which way it faces, how light its dust is, and (own) how much of it stands in the shade of its own crumbs. d = how far the eye is */
void groundAt(vec2 p, float d, out vec3 n, out float alb, out float own) {
    float k = rim(p); vec4 m = k < 1.0 ? texture2D(tM0, uv0(p)) : texture2D(tM1, uv1(p)); if (k > 0.0 && k < 1.0) m = mix(m, texture2D(tM1, uv1(p)), k); vec2 g = m.xy * 2.0 - 1.0; float end = smoothstep(860.0, 1000.0, max(abs(p.x), abs(p.y))); g = mix(g, p / ${BALL.toFixed(1)}, end); alb = 0.62 + 0.76 * mix(m.b, 0.5, end);
    // the small dust: once as it is, once four times wider, so the eye never finds the square it repeats in
    vec4 a = texture2D(tDust, p / ${TILE.toFixed(1)}), b = texture2D(tDust, p / ${(TILE * 4.3).toFixed(2)} + 0.37); float nearK = 1.0 / (1.0 + d * d * 0.0009);
    g += (a.xy * 2.0 - 1.0) * (0.55 + 0.45 * nearK) + (b.xy * 2.0 - 1.0) * 0.55; alb *= 0.80 + 0.26 * a.b + 0.14 * b.b; own = mix(1.0, a.a, 0.92) * mix(1.0, b.a, 0.55);
    if (d < 9.0) { vec4 c = texture2D(tDust, p / 1.93 + 0.71); float f = smoothstep(9.0, 2.5, d); g += (c.xy * 2.0 - 1.0) * 0.75 * f; alb *= 1.0 + 0.34 * f * (c.b - 0.5); own *= mix(1.0, c.a, 0.5 * f); }      // (close to her boots: once more, five times finer)
    n = normalize(vec3(g.x, sqrt(max(0.04, 1.0 - dot(g, g))), g.y));
}`;

/** Everything the light needs, once for all of them. */
export function lightKit(tier) {
    const own = [], tex = (d, n, f, o = {}) => { const t = new THREE.DataTexture(d, n, n, f, o.type || THREE.UnsignedByteType); t.unpackAlignment = 1; t.wrapS = t.wrapT = o.wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.magFilter = o.near ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = o.near ? THREE.NearestFilter : o.mip === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.generateMipmaps = !o.near && o.mip !== false; t.anisotropy = tier === "low" ? (o.wrap ? 2 : 1) : o.wrap ? 8 : 4; t.needsUpdate = true; own.push(t); return t; };
    const s = v3(SKY.sun.dir), R = new THREE.Vector3(0, 1, 0).cross(s).normalize(), U = s.clone().cross(R), px = tier === "high" ? 1024 : tier === "low" ? 512 : tier === "small" ? 256 : 768, rt = new THREE.WebGLRenderTarget(px, px, { depthBuffer: true, stencilBuffer: false, generateMipmaps: false }); rt.depthTexture = new THREE.DepthTexture(px, px, THREE.UnsignedIntType); rt.texture.name = "moon_cast"; own.push(rt.depthTexture, rt);
    const u = {
        uEye: { value: new THREE.Vector3(0, 2, 5) }, uSun: { value: s }, uSunC: { value: v3(TONE.sun).multiplyScalar(TONE.power * TONE.tier[tier]) }, uDust: { value: v3(TONE.dust) }, uEarthD: { value: v3(SKY.earth.dir) }, uEarthC: { value: v3(TONE.earth) }, uBack: { value: v3(TONE.back) }, uShow: { value: new THREE.Vector2(1, 1.2 / px) },
        tCast: { value: rt.depthTexture }, uTile: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 1, 0)) }, uSunR: { value: R }, uSunU: { value: U }, uCastP: { value: new THREE.Vector2(0, 400) },
        tM0: { value: null }, tM1: { value: null }, tS0: { value: null }, tS1: { value: null }, tDust: { value: null }, tH0: { value: null }, tH1: { value: null }, uC: { value: new THREE.Vector2() },
    };
    return { u, rt, px, tex, own, R, U, S: s, dispose() { own.forEach(x => x.dispose()); } };
}
const TAIL = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";

const CUT = 24, _r = new THREE.Vector3();
/** The hills. n = half as many squares as a ring is wide */
export function hills(kit, tier) {
    const n = tier === "small" ? 10 : tier === "low" ? 16 : tier === "high" ? 32 : 24, LV = tier === "high" ? 7 : 8, P = [], ix = [];
    for (let l = 0; l < LV; l++) { const id = new Map(), at = (i, j) => { const k = (j + n) * 4096 + i + n; let v = id.get(k); if (v == null) { v = P.length / 3; P.push(i, l, j); id.set(k, v); } return v; }, q = l ? n / 2 - 1 : 0; for (let j = -n; j < n; j++) for (let i = -n; i < n; i++) { if (l && i >= -q && i < q && j >= -q && j < q) continue; const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); ix.push(a, c, b, a, d, c); } }
    // The nearest ring is a draw of its own, always whole. The others lie in the list by where they are round the camera, in slices like a cake, twice over: what is behind her back is left out with one range …
    const first = n * n * 24, near = ix.slice(0, first), far = ix.slice(first), cake = Array.from({ length: CUT }, () => []), len = far.length; for (let k = 0; k < len; k += 3) { let x = 0, z = 0; for (let c = 0; c < 3; c++) { const v = far[k + c] * 3; x += P[v]; z += P[v + 2]; } cake[Math.floor((Math.atan2(x, z) / (Math.PI * 2) + 1) * CUT) % CUT].push(far[k], far[k + 1], far[k + 2]); }
    const from = [0]; ix.length = 0; for (let t = 0; t < CUT * 2; t++) { for (const v of cake[t % CUT]) ix.push(v); from.push(ix.length); }
    // … and a third time by rings, the near ones first: for a look down, all round her but not far
    const rings = [ix.length, ix.length], base = rings[0]; for (let l = 1; l < LV; l++) { for (let t = 0; t < CUT; t++) { const c = cake[t]; for (let k = 0; k < c.length; k += 3) if (P[c[k] * 3 + 1] === l) ix.push(c[k], c[k + 1], c[k + 2]); } rings.push(ix.length); }
    const g = new THREE.BufferGeometry(); g.setDrawRange(0, len); g.setAttribute("position", new THREE.BufferAttribute(new Int16Array(P), 3)); g.setIndex(P.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(ix), 1) : new THREE.BufferAttribute(new Uint16Array(ix), 1));
    const mat = new THREE.ShaderMaterial({ name: "moonground", uniforms: kit.u, defines: { TIER: tier === "low" || tier === "small" ? 0 : tier === "high" ? 2 : 1 }, vertexShader: `
precision highp sampler2D; uniform sampler2D tH0, tH1; uniform vec2 uC; varying vec3 vP;
float wide(vec2 p) { float r2 = dot(p, p), f1 = smoothstep(860.0, 1000.0, max(abs(p.x), abs(p.y))), ball = ${BALL.toFixed(1)} - sqrt(max(0.0, ${(BALL * BALL).toFixed(1)} - r2)); if (f1 >= 1.0) return -ball; vec2 q = clamp((p + ${W1.toFixed(1)}) / ${D1.toFixed(1)}, 0.0, ${(N1 - 1.001).toFixed(3)}), i = floor(q), f = q - i; ivec2 k = ivec2(i); return mix(mix(mix(texelFetch(tH1, k, 0).r, texelFetch(tH1, k + ivec2(1, 0), 0).r, f.x), mix(texelFetch(tH1, k + ivec2(0, 1), 0).r, texelFetch(tH1, k + ivec2(1, 1), 0).r, f.x), f.y), -ball, f1); }
float hAt(vec2 p) { float m = max(abs(p.x), abs(p.y)); if (m >= ${OUT.toFixed(1)}) return wide(p); float y = texelFetch(tH0, ivec2(floor((p + ${W0.toFixed(1)}) / ${D0.toFixed(2)} + 0.5)), 0).r; return m <= ${IN.toFixed(1)} ? y : mix(y, wide(p), smoothstep(${IN.toFixed(1)}, ${OUT.toFixed(1)}, m)); }
void main() {
    float s = ${D0.toFixed(2)} * exp2(position.y), w = s * 2.0; vec2 o = floor(uC / w + 0.5) * w, p = o + position.xz * s; float y = hAt(p), far = max(abs(p.x - uC.x), abs(p.y - uC.y)) / (s * ${n.toFixed(1)}), k = smoothstep(0.68, 0.92, far);
    if (k > 0.0) { vec2 a = floor(p / w) * w, f = (p - a) / w; float y00 = hAt(a), y11 = hAt(a + w), z; if (f.x > f.y) { float y10 = hAt(a + vec2(w, 0.0)); z = y00 + (y10 - y00) * f.x + (y11 - y10) * f.y; } else { float y01 = hAt(a + vec2(0.0, w)); z = y00 + (y01 - y00) * f.y + (y11 - y01) * f.x; } y = mix(y, z, k); }
    vP = vec3(p.x, y, p.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.0);
}`, fragmentShader: `
varying vec3 vP; ${MOON}${CAST}${PLACE}
vec3 h33(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
void main() {
    vec2 p = vP.xz; vec3 e = uEye - vP; float d = length(e), alb, own; vec3 v = e / d, n; groundAt(p, d, n, alb, own); float c = clearOf(p).x;
    float w = max(0.012, fwidth(c) * 0.7), sun = smoothstep(-w, w + 0.02, c - 0.012); sun = min(sun, castLit(vP, 1.0));
    vec3 col = moonLight(n, alb, sun * own, v);
    // glass in the dust: a grain here and there looks straight at her, and as she moves it is another one
    if (d < 11.0 && sun > 0.1) { vec2 q = p * 46.0; vec2 i = floor(q), f = fract(q) - 0.5; vec3 r = h33(vec3(i, 7.0)); vec3 gn = normalize(vec3(r.x - 0.5, 0.38, r.y - 0.5)), hv = normalize(v + uSun); float s = max(0.0, dot(gn, hv)); s = smoothstep(0.9945, 0.9995, s) * step(0.55, r.z) * smoothstep(0.42, 0.10, length(f - (r.xy - 0.5) * 0.5)); col += uSunC * s * sun * own * 1.9 * smoothstep(11.0, 3.0, d) * uShow.x; }
    gl_FragColor = vec4(col, 1.0);${TAIL}}` });
    const o = new THREE.Mesh(g, mat); o.frustumCulled = false; o.name = "Moon_ground"; o.renderOrder = 2; kit.own.push(g, mat); const g1 = new THREE.BufferGeometry(); g1.setAttribute("position", g.attributes.position); g1.setIndex(P.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(near), 1) : new THREE.BufferAttribute(new Uint16Array(near), 1)); const o1 = new THREE.Mesh(g1, mat); o1.frustumCulled = false; o1.name = "Moon_near"; o1.renderOrder = 2; o.add(o1); kit.own.push(g1);
    /** What this camera sees of it (toLocal: from the camera to the ground; e = where it stands there, F = the heights): the slices in front of it, or the rings as far as its rays come, whichever is less */
    o.userData.see = (camera, toLocal, at, F) => {
        if (!camera || !camera.isPerspectiveCamera) return g.setDrawRange(0, len); const e = camera.projectionMatrix.elements, ray = (x, y) => _r.set((x + e[8]) / e[0], (y + e[9]) / e[5], -1).transformDirection(toLocal), f = ray(0, 0), yaw = Math.atan2(f.x, f.z); let lo = 0, hi = 0, low = 0, top = 0;
        for (let i = 0; i < 4; i++) { const d = ray(i & 1 ? 1 : -1, i & 2 ? 1 : -1), a = Math.atan2(d.x, d.z) - yaw, b = Math.atan2(Math.sin(a), Math.cos(a)); lo = Math.min(lo, b); hi = Math.max(hi, b); low = Math.min(low, d.y); top = Math.max(top, d.y); }
        for (let i = 0; i < 4; i++) { const d = ray(i < 2 ? 0 : i * 2 - 5, i < 2 ? i * 2 - 1 : 0); low = Math.min(low, d.y); top = Math.max(top, d.y); }      // (in the middle of an edge it's steeper than in the corners)
        const m = toLocal.elements, dz = m[9], foot = dz > 0 && Math.abs((-m[1] / dz) * e[0] - e[8]) < 1.02 && Math.abs((-m[5] / dz) * e[5] - e[9]) < 1.02;      // (her own feet are in the picture: every slice)
        let ring = LV; if (top < -0.02) { const t = -top / Math.sqrt(1 - top * top); for (ring = 1; ring < LV; ring++) { const R = D0 * 2 ** (ring - 1) * (n - 1.5); if (Math.max(Math.abs(at.x), Math.abs(at.z)) + R > OUT) { ring = LV; break; } if ((at.y - F.deep(at.x, at.z, R)) / t <= R) break; } }
        const round = ring < LV ? rings[ring] - base : len; if (foot || low < -0.985 || top > 0.96) return g.setDrawRange(round < len ? base : 0, round);
        // (a ring keeps step with her by whole squares, so a square stands a little off its slice)
        const more = 0.04 + 1.2 / (n / 2 - 2), one = Math.PI * 2 / CUT, a = Math.floor((yaw + lo - more) / one), b = Math.ceil((yaw + hi + more) / one), s = ((a % CUT) + CUT) % CUT, wide = b - a >= CUT ? len : from[s + b - a] - from[s];
        if (round <= wide) g.setDrawRange(round < len ? base : 0, round); else g.setDrawRange(from[s], wide);
    }; return o;
}

// ── boulders ──
/** One stone: a ball pushed in from many sides, flat where it broke */
function stoneGeo(det, seed) {
    const g0 = new THREE.IcosahedronGeometry(1, det), P = g0.attributes.position, R = rnd(seed), cuts = Array.from({ length: 15 }, () => { const a = R() * 6.283, y = R() * 1.5 - 0.6, q = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.cos(a) * q, y, Math.sin(a) * q, 0.60 + 0.30 * R()]; }), M = new Map(), pos = [], ix = [], v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const k = `${Math.round(v.x * 1e3)},${Math.round(v.y * 1e3)},${Math.round(v.z * 1e3)}`; let q = M.get(k); if (q == null) { q = pos.length / 3; M.set(k, q); let l = 1 + 0.34 * noise(v.x * 1.5 + seed, v.y * 1.5 + v.z) + 0.12 * noise(v.x * 4 + seed, v.z * 4 + v.y * 2); for (const [a, b, c, d] of cuts) { const t = (v.x * a + v.y * b + v.z * c) * l; if (t > d) l *= 1 - (1 - d / t) * 0.95; } pos.push(v.x * l, v.y * l, v.z * l); } ix.push(q); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); g0.dispose(); return g;
}
export const stoneMat = kit => { const m = new THREE.ShaderMaterial({ name: "moonstone", uniforms: kit.u, vertexShader: `attribute vec3 aAt; varying vec3 vP, vN, vO; varying vec2 vB; void main() { vO = position; mat4 M = instanceMatrix; vec4 q = M * vec4(position, 1.0); if (aAt.z > 0.0) q.xyz = mix(q.xyz, M[3].xyz, smoothstep(0.75, 1.0, length((modelViewMatrix * vec4(M[3].xyz, 1.0)).xyz) / aAt.z)); vP = q.xyz; vec3 s = vec3(dot(M[0].xyz, M[0].xyz), dot(M[1].xyz, M[1].xyz), dot(M[2].xyz, M[2].xyz)); vN = mat3(M) * (normal / s); vB = aAt.xy; gl_Position = projectionMatrix * modelViewMatrix * q; }`,
    fragmentShader: `varying vec3 vP, vN, vO; varying vec2 vB; ${MOON}${CAST}${PLACE}
void main() { vec3 e = uEye - vP, v = normalize(e), n = normalize(mix(normalize(vN), normalize(cross(dFdx(vP), dFdy(vP))), 0.45)); vec4 a = texture2D(tDust, vP.xy * 0.33 + vB.x), b = texture2D(tDust, vP.zy * 0.33 + vB.x), t = texture2D(tDust, vP.xz * 0.35); vec3 w = abs(n); w /= w.x + w.y + w.z; vec4 q = a * w.z + b * w.x + t * w.y; vec3 u = vec3((a.x - 0.5) * w.z + (t.x - 0.5) * w.y, (a.y - 0.5) * w.z + (b.y - 0.5) * w.x, (b.x - 0.5) * w.x + (t.y - 0.5) * w.y); n = normalize(n + u * 2.2);
    float h = vP.y - vB.y, dusty = smoothstep(0.45, 0.85, n.y) * 0.75, alb = mix(0.70 + 0.95 * (q.b - 0.5), 0.92, dusty) * mix(0.78, 1.0, smoothstep(0.0, 0.12, h)), c = clearOf(vP.xz).y + max(0.0, h), sun = smoothstep(-0.03, 0.05, c) * castLit(vP + n * 0.02, 1.0) * mix(1.0, q.a, 0.6);
    gl_FragColor = vec4(moonLight(n, alb, sun, v), 1.0);${TAIL}}` }); kit.own.push(m); return m; };
/** Only the stones in the picture: the others stay out of the list (it goes to the card again when it has changed). f = the camera's six planes in the ground's own metres, e = where it stands, far = from how many times its size on a stone is left out (it shrinks to nothing over the last quarter of the way there, in the shader, so none ever pops; its shadow stays) */
function pick(m, l, at, far) {
    const M0 = m.instanceMatrix.array.slice(), A0 = at.slice(), A = m.geometry.attributes.aAt, now = new Int16Array(l.length).fill(-1), B = new THREE.Sphere(); let n0 = l.length; for (let i = 0; i < l.length; i++) now[i] = i;
    return (f, e) => { let n = 0, same = true; for (let i = 0; i < l.length; i++) { const s = l[i]; B.center.set(s.x, s.y, s.z); B.radius = s.r * 1.9; if (!f.intersectsSphere(B) || (far && e && Math.hypot(s.x - e.x, s.z - e.z) > s.r * far)) continue; if (now[n] !== i) { now[n] = i; same = false; } n++; } if (same && n === n0) return; n0 = m.count = n; m.visible = n > 0; if (same) return;
        for (let k = 0; k < n; k++) { const i = now[k]; for (let c = 0; c < 16; c++) m.instanceMatrix.array[k * 16 + c] = M0[i * 16 + c]; for (let c = 0; c < 3; c++) A.array[k * 3 + c] = A0[i * 3 + c]; } m.instanceMatrix.needsUpdate = A.needsUpdate = true; };
}
export function* boulders(kit, F, tier) {
    const mat = stoneMat(kit), big = F.rocks.filter(s => s.r >= 0.55), small = tier === "small" ? [] : F.rocks.filter(s => s.r < 0.55).slice(0, tier === "low" ? 110 : 300), grp = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(); grp.name = "Moon_stones"; const see = []; grp.userData.see = (f, e) => { for (const q of see) q(f, e); };
    for (const [l, det, k] of [[tier === "small" ? big.slice(0, 26) : big, tier === "small" ? 1 : tier === "high" ? 3 : 2, 0], [small, tier === "low" ? 0 : 1, 1]]) { if (!l.length) continue; yield; const far = k && tier !== "high" ? 200 : 0, g = stoneGeo(det, 5 + k), m = new THREE.InstancedMesh(g, mat, l.length), at = new Float32Array(l.length * 3); l.forEach((s, i) => { M.compose(V.set(s.x, s.y, s.z), q.setFromEuler(e.set((s.s - 0.5) * 0.7, s.a, (s.s * 7 % 1 - 0.5) * 0.6)), S.set(s.r * s.long, s.r * s.flat, s.r / Math.sqrt(s.long))); m.setMatrixAt(i, M); at[i * 3] = s.s; at[i * 3 + 1] = F.h(s.x, s.z); at[i * 3 + 2] = s.r * far; }); g.setAttribute("aAt", new THREE.InstancedBufferAttribute(at, 3)); m.computeBoundingSphere(); m.frustumCulled = false; see.push(pick(m, l, at, far)); m.name = k ? "Moon_pebbles" : "Moon_boulders"; m.renderOrder = 1; kit.own.push(g, m); grp.add(m); } return grp;
}

/** The maps go onto the card one by one: → a list of things to hand to renderer.initTexture */
export function mapsOn(kit, F, dust, n) {
    const { u, tex } = kit, M = F.maps; u.tH0.value = tex(F.H0, N0, THREE.RedFormat, { type: THREE.FloatType, near: true }); u.tH1.value = tex(F.H1, N1, THREE.RedFormat, { type: THREE.FloatType, near: true }); u.tM0.value = tex(M.m0, N0, THREE.RGBAFormat); u.tM1.value = tex(M.m1, N1, THREE.RGBAFormat); u.tS0.value = tex(M.s0, M.s0n, THREE.RGFormat, { mip: false }); u.tS1.value = tex(M.s1, N1, THREE.RGFormat, { mip: false }); u.tDust.value = tex(dust, n, THREE.RGBAFormat, { wrap: true }); return [u.tH0.value, u.tH1.value, u.tM0.value, u.tM1.value, u.tS0.value, u.tS1.value, u.tDust.value];
}
