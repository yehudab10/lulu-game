// features/story/sea/flow.js — THE WATER'S MOVEMENT, in three small tiles that repeat. Nothing is fetched.
//   wave  every frame: 28 long and short waves of one spectrum, each at its own speed (r, g = slope; b = height, about -1 … 1; a = how sharply it is pinched). Everything that is water reads this one tile at several sizes.
//   net   every frame: the light that such a surface throws on what lies under it (r = near, sharp; g = deeper, wide). Mean 1/6.
//   foam  once: r = lace, g = how high the bubbles are heaped, b, a = the slope of that.
// `net` and `foam` are taken over from Ultra Water, `Caustics.js` and `bakeTextures.js` (MIT, © 2026 Humpalumps; the hash in it MIT, © 2014 David Hoskins), made smaller: see NOTICES.md in this folder.
import * as THREE from "three";
const N = 28, QUAD = `varying vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
/** the waves: whole numbers of them across the tile, so that it repeats. Most climb (second number > 0). [across, up, height, phase] */
function spectrum(seed = 5) {
    let r = seed; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647), L = [], seen = new Set();
    while (L.length < N) { const i = L.length / N, k = 1.6 * Math.pow(15, i * .92 + .08 * rnd()), wide = .55 + .75 * i, a = (rnd() + rnd() + rnd() - 1.5) * 1.5 * wide, x = Math.round(Math.sin(a) * k), y = Math.round(Math.cos(a) * k), id = x + "," + y; if ((!x && !y) || (seen.has(id) && rnd() < .9)) continue; seen.add(id); L.push(new THREE.Vector4(x, y, Math.pow(Math.hypot(x, y), -1.45), rnd() * 6.283)); }
    // (a crest is steeper than a trough: exp(sin - 1). How far it swings is known, so the whole swings about as far as 1)
    const e = Math.sqrt(L.reduce((s, w) => s + w.z * w.z * .1115, 0)); for (const w of L) w.z *= .42 / e; return L;
}
const WAVE = `precision highp float; varying vec2 v; uniform vec4 uW[${N}]; uniform float uT; uniform vec2 uPut;
void main() { vec4 o = vec4(0.); for (int i = 0; i < ${N}; i++) { vec4 w = uW[i]; float k = length(w.xy), f = 6.283185 * dot(w.xy, v) - uT * .62 * sqrt(k) + w.w, s = sin(f), c = cos(f), e = w.z * exp(s - 1.), K = 6.283185 * k; o += vec4(e * c * 6.283185 * w.xy, e - w.z * .4658, -e * (c * c - s) * K * K * .0016); } gl_FragColor = o * uPut.x + uPut.y; }`;
const FOAM = `precision highp float; varying vec2 v;
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec2 voronoi(vec2 p, float period) { vec2 i = floor(p), f = fract(p); float f1 = 8., f2 = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y); float d = length(g + hash22(mod(i + g, period)) - f); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; } return vec2(f1, f2); }
float billow(vec2 q) { vec2 a = voronoi(q * 7. + .3, 7.), b = voronoi(q * 17. + .7, 17.), c = voronoi(q * 41. + .1, 41.); return .5 * sqrt(clamp((a.y - a.x) * 2.2, 0., 1.)) + .32 * sqrt(clamp((b.y - b.x) * 2.2, 0., 1.)) + .18 * sqrt(clamp((c.y - c.x) * 2.2, 0., 1.)); }
void main() {
    /* (pulled about a little, or the cells look like cells) */ vec2 q = v + .021 * vec2(sin(6.283 * (v.y * 3. + .2 * sin(6.283 * v.x * 2.))), sin(6.283 * (v.x * 4. + .25 * sin(6.283 * v.y * 3.)))) + .008 * vec2(sin(6.283 * v.y * 11.), cos(6.283 * v.x * 13.));
    vec2 a = voronoi(q * 9., 9.), b = voronoi(q * 23. + .5, 23.), c = voronoi(v * 61., 61.); float lace = 1. - smoothstep(0., .22, a.y - a.x), fine = 1. - smoothstep(0., .16, b.y - b.x), bubbles = smoothstep(.55, .15, c.x), f = lace * .55 + fine * .3 + bubbles * .25 + (1. - a.x) * .25; const float e = 1. / 1024.;
    vec2 g = vec2(billow(v + vec2(e, 0.)) - billow(v - vec2(e, 0.)), billow(v + vec2(0., e)) - billow(v - vec2(0., e))) / (2. * e); gl_FragColor = vec4(clamp(f * .85, 0., 1.), billow(v), clamp(.5 + g / 64., 0., 1.)); }`;
/* a grid is bent by the slopes of the waves and laid on the bottom; where it lands denser than it was, there is more light. The slopes are read through a cubic B-spline (bilinear ones would make beads) */
const NET_V = `precision highp float; uniform sampler2D uWave; uniform vec2 uGet; uniform vec2 uDeep; uniform float uCells, uLod, uRes; varying vec2 vOld;
vec2 slope(vec2 uv) { vec2 size = vec2(textureSize(uWave, int(uLod))), st = uv * size - .5, i = floor(st), f = st - i, f2 = f * f, f3 = f2 * f, w0 = (1. - 3. * f + 3. * f2 - f3) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w2 = (1. + 3. * f + 3. * f2 - 3. * f3) / 6., w3 = f3 / 6., g0 = w0 + w1, g1 = w2 + w3, h0 = (i - .5 + w1 / g0) / size, h1 = (i + 1.5 + w3 / g1) / size;
    vec2 s = g0.y * (g0.x * textureLod(uWave, h0, uLod).xy + g1.x * textureLod(uWave, vec2(h1.x, h0.y), uLod).xy) + g1.y * (g0.x * textureLod(uWave, vec2(h0.x, h1.y), uLod).xy + g1.x * textureLod(uWave, h1, uLod).xy); return (s - uGet.y) * uGet.x; }
void main() { vec2 t = (position.xy + .5 * uCells + .5) / uCells, d = clamp(-slope(t) * uDeep.x, -uDeep.y, uDeep.y); vOld = t * uRes; gl_Position = vec4((t + d) * 2. - 1., 0., 1.); }`;
const NET = `precision highp float; varying vec2 vOld; uniform vec2 uMask; void main() { vec2 a = dFdx(vOld), b = dFdy(vOld); gl_FragColor = vec4(uMask * min(abs(a.x * b.y - a.y * b.x), 12.) / 6., 0., 0.); }`;
export const F = { uWave: { value: null }, uFoam: { value: null }, uNet: { value: null }, uNetOn: { value: 0 }, /* 0 = everything … 1 = the plain water for a phone that can't keep up (plain.js) */ uPlain: { value: 0 }, /* how the wave tile is read: value = (what lies there - y) * x */ uGet: { value: new THREE.Vector2(1, 0) } };
/** for whoever reads them */
export const FLOW = `uniform sampler2D uWave, uFoam, uNet; uniform vec2 uGet;
vec4 wv(vec2 p) { return (texture2D(uWave, p) - uGet.y) * uGet.x; }
vec4 wvL(vec2 p, float l) { return (textureLod(uWave, p, l) - uGet.y) * uGet.x; }
`;
export function makeFlow(renderer, { size = 256, cells = 48, net = 256 } = {}) {
    const half = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float"), rt = (n, o) => new THREE.WebGLRenderTarget(n, n, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()), ...o });
    const wave = rt(size, half ? { type: THREE.HalfFloatType } : {}), foam = rt(512), nets = rt(net, { samples: 4 }), get = half ? [1, 0] : [32, .5]; F.uGet.value.set(...get); F.uWave.value = wave.texture; F.uFoam.value = foam.texture; F.uNet.value = nets.texture;
    const S = new THREE.Scene(), C = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; S.add(quad); const M = (f, u) => new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
    const mw = M(WAVE, { uW: { value: spectrum() }, uT: { value: 0 }, uPut: { value: new THREE.Vector2(1 / get[0], get[1]) } }), mf = M(FOAM, {}), S2 = new THREE.Scene(), grids = [];
    for (const [ch, deep, n, m] of [[0, .012, cells, 5], [1, .030, cells >> 1, 5]]) { const span = n + 2 * m, g = new THREE.Mesh(new THREE.PlaneGeometry(span, span, span, span), new THREE.ShaderMaterial({ vertexShader: NET_V, fragmentShader: NET, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uWave: F.uWave, uGet: F.uGet, uDeep: { value: new THREE.Vector2(deep, (m - 1) / n) }, uCells: { value: n }, uLod: { value: Math.max(0, Math.round(Math.log2(size / n)) - 1) }, uRes: { value: net }, uMask: { value: new THREE.Vector2(1 - ch, ch) } } })); g.frustumCulled = false; S2.add(g); grids.push(g); }
    const old = new THREE.Color(), run = (scene, to) => { renderer.setRenderTarget(to); renderer.clear(true, false, false); renderer.render(scene, C); }; let first = true;
    return { half, /** t = seconds */ draw(t) {
        const was = renderer.getRenderTarget(), a = renderer.getClearAlpha(), au = renderer.autoClear; renderer.getClearColor(old); renderer.setClearColor(0, 0); renderer.autoClear = false; if (first) { first = false; quad.material = mf; run(S, foam); }
        mw.uniforms.uT.value = t; quad.material = mw; run(S, wave); run(S2, nets); renderer.setRenderTarget(was); renderer.setClearColor(old, a); renderer.autoClear = au;
    }, dispose() { [wave, foam, nets].forEach(t => t.dispose()); [mw, mf].forEach(m => m.dispose()); quad.geometry.dispose(); grids.forEach(g => (g.geometry.dispose(), g.material.dispose())); F.uWave.value = F.uFoam.value = F.uNet.value = null; } };
}
