// features/story/sea/glass.js — WHAT ALL THE WATER SHARES: the tile of clouds (uN; reckoned here, nothing is fetched), the numbers that go to its shaders (W), the long waves of the open sea, and how a sheet is laid out of rows. The walls: swell.js; the moving tiles: flow.js.
import * as THREE from "three";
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
export const W = { uN: { value: null }, uThru: { value: null }, uThruOn: { value: 0 }, uFire: { value: new THREE.Color() }, uDeepC: { value: new THREE.Color() }, uCamS: { value: 0 }, /* the opening: its clock (front.js) */ uRise: { value: new THREE.Vector3(1e3, 0, 1.3) }, /* a swell on its way to the shore: where, how high */ uSwell: { value: new THREE.Vector2(99, 0) }, /* whoever stands in it: x, z, how wide, when */ uWho: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, -1, 0)) } };
/** the sea before it stands: black waves, close to the eye; what is left of it on the way grows shallow and clear */
export const WAVES = [[.8, .6, .70, .070], [-.45, .89, 1.25, .050], [.97, -.24, 2.3, .026], [.2, .98, 3.9, .014]];
/** the same for the shaders: height, slopes */
export const WAVE = `vec3 wave(vec2 p, float t) { vec3 o = vec3(0.); ${WAVES.map(([x, z, k, a]) => `{ float f = dot(p, vec2(${x.toFixed(2)}, ${z.toFixed(2)})) * ${k.toFixed(2)} + t * ${Math.sqrt(9.8 * k * .55).toFixed(2)}, c = cos(f) * ${(a * k).toFixed(4)}; o += vec3(sin(f) * ${a.toFixed(3)}, c * ${x.toFixed(2)}, c * ${z.toFixed(2)}); }`).join(" ")} return o; }`;
/** a sheet from a list of rows: rows[i][j] = { p, n, t, way } (place, which way its face looks, along, [s, h, u]) */
export function sheet(rows) {
    const nj = rows[0].length, n = rows.length * nj, P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 3), Q = new Float32Array(n * 3), I = []; rows.forEach((r, i) => r.forEach((v, j) => { const o = (i * nj + j) * 3; P.set(v.p, o); N.set(v.n, o); T.set(v.t, o); Q.set(v.way, o); if (i && j) { const a = i * nj + j, b = a - 1, c = a - nj, d = c - 1; I.push(d, c, b, b, c, a); } }));
    const g = new THREE.BufferGeometry(); for (const [k, a] of [["position", P], ["nrmW", N], ["alongW", T], ["way", Q]]) g.setAttribute(k, new THREE.BufferAttribute(a, 3)); g.setIndex(I); g.computeBoundingSphere(); return g;
}
