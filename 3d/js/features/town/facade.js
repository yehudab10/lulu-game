// features/town — 🏠 FACADES (ci/facades, the coordinator 2026-12-05, golden rule 12: "a plain rectangle of a building =
// not done"). The towns' houses + shops were flat single-colour slabs; now walls have clapboard / brick courses / stucco /
// limestone blocks, roofs have shingle rows and a dark fascia, sidings get white corner boards, every wall a foundation
// band + a soft shadow under the eaves, awnings their stripes; windows a frame, a mullion cross, a sill, curtains or a blind
// and the sky in the glass by day (the warm glow at dusk kept exactly — features/life still lights them one by one);
// shop windows a dark frame, a transom, a kick plate and goods on display; door panels their raised panels.
//
// ALL IN THE SHADERS of the merged looks — ZERO extra triangles and draw calls (the towns sit at their budgets):
//   · kit.js bakes two small vertex attributes beside position / normal / colour:
//       facade = (class, edge, top) on the solid look — the surface's kind (from the material name + the town's tint) and the
//                metres to its slab's side edge / top (walls) or eave (roofs), measured once per model part
//       win    = (seed + u, v, w, ±h) on the glow look — where in its own window a vertex is (u, v 0..1), its size in metres,
//                a per-window seed (curtains, goods), h < 0 = a shop window
//   · the look materials (kit.js › lookMaterials) are patched here: walls / roofs read ONE generated 256 px RGBA texture
//     (R clapboard · G brick · B shingles · A stucco speckle, each a tile that repeats — no image file), mapped by the
//     world position on the wall's own plane, tinted by the vertex colour (every house keeps its town colour, merging +
//     instancing untouched); the rest (corner boards, limestone joints, stripes, window frames) is a few filtered lines
//   · LOW: `FAC.on` = 0 (a uniform: the branch is skipped — not one texture read), and a town built on LOW bakes no
//     attributes at all (`facadeBake()`); ?facade=0 = today's flat look everywhere (before/after pictures)
// Mipmaps + 4× anisotropy: far walls fade to their average colour, no shimmer down a long street.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";

const OFF = typeof location !== "undefined" && /[?&]facade=0\b/.test(location.search || "");
/** The surface kinds (the facade attribute's x). */
export const FC = { SIDING: 1, BRICK: 2, STUCCO: 3, LIMESTONE: 4, ROOF: 5, CONCRETE: 6, AWNING: 7, DECK: 8, GARAGE: 9, SHOPWALL: 12 };
// (10 / 11 are packed: a dark house's window / a door merged into its model — the attribute's x carries their u)
/** Uniforms shared by every patched material: on (0 on LOW), the texture. */
export const FAC = { on: { value: OFF ? 0 : 1 }, tex: { value: null }, snow: { value: 0 } };
/** Bake the attributes into a town being built now? (not on LOW, not with ?facade=0) */
export const facadeBake = () => !OFF && !(ctx.gfx && ctx.gfx.tier === "low");
/** Called every frame by the town: LOW turns the detail off (the attributes stay, unread). */
export function facadeTier(tier) { FAC.on.value = OFF || tier === "low" ? 0 : 1; }

// ── which surface a model part is ─────────────────────────────────────────
const SIDING_KEYS = /^(town_duplex|town_townhouses|house)$/;
const BRICK_KEYS = /^(town_mw_rowhouse|town_mw_apts|town_mw_store|town_mw_bakery|apt_tower)$/;
const STUCCO_KEYS = /^(town_shop|town_pizza)$/;
const brickish = c => c.r > 0.32 && c.r < 0.82 && c.r > c.g * 1.35 && c.r > c.b * 1.4;
/** → a FC class (0 = plain) for material `name` of model `key`, tinted `col` (THREE.Color). */
export function facadeClass(key, name, col) {
    // (a town built in stone — ci/jerusalem's `stone: true`: its walls get the limestone courses whatever the model)
    if ((name === "Walls" || name === "Siding") && key.startsWith("stone:")) return FC.LIMESTONE;
    switch (name) {
        case "Walls": case "Siding":
            if (SIDING_KEYS.test(key)) return FC.SIDING;
            if (BRICK_KEYS.test(key)) return FC.BRICK;
            if (STUCCO_KEYS.test(key)) return FC.SHOPWALL;
            return col && brickish(col) ? FC.BRICK : FC.STUCCO;
        case "Brick": return FC.BRICK;
        case "Limestone": case "Stone": return FC.LIMESTONE;
        case "Roof": case "TankRoof": return FC.ROOF;
        case "Concrete": return FC.CONCRETE;
        case "Deck": case "TankWood": return FC.DECK;
        case "Garage": case "GarageDoor": return FC.GARAGE;
        case "GarageWalls": return FC.LIMESTONE;          // (the rest area's garage: cinder blocks)
        case "MartWalls": return FC.SHOPWALL;
        case "GarageRoof": case "MartRoof": return FC.ROOF;
    }
    return 0;
}

// ── per model part: each vertex's metres to its slab's side edge + top (walls) / eave (roofs) ──
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _n = new THREE.Vector3();
/** p: a kit part ({ g, local }) → Float32Array [edge, top] per vertex (cached on the part, template space). */
function edgesOf(p, roof) {
    const key = roof ? "facEdgeR" : "facEdge";
    if (p[key]) return p[key];
    const g = p.g, P = g.attributes.position, n = P.count, ix = g.index;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { _a.fromBufferAttribute(P, i).applyMatrix4(p.local); pos[i * 3] = _a.x; pos[i * 3 + 1] = _a.y; pos[i * 3 + 2] = _a.z; }
    const out = new Float32Array(n * 2).fill(99);
    const tri = ix ? ix.count / 3 : n / 3, at = k => ix ? ix.getX(k) : k;
    // group triangles by plane, then by connected piece (vertices joined by index or position)
    const groups = new Map();
    for (let t = 0; t < tri; t++) {
        const ia = at(t * 3), ib = at(t * 3 + 1), ic = at(t * 3 + 2);
        _a.fromArray(pos, ia * 3); _b.fromArray(pos, ib * 3); _c.fromArray(pos, ic * 3);
        _n.subVectors(_b, _a).cross(_c.sub(_a));
        const L = _n.length(); if (L < 1e-9) continue;
        _n.divideScalar(L);
        const d = _n.dot(_a), k = Math.round(_n.x * 25) + "," + Math.round(_n.y * 25) + "," + Math.round(_n.z * 25) + "," + Math.round(d * 20);
        let gr = groups.get(k); if (!gr) groups.set(k, gr = { n: _n.clone(), tris: [] });
        gr.tris.push(ia, ib, ic);
    }
    for (const gr of groups.values()) {
        const N = gr.n, h = Math.hypot(N.x, N.z);
        const wall = !roof && Math.abs(N.y) < 0.6, slope = roof && N.y > 0.15 && N.y < 0.92;
        if (!wall && !slope) continue;
        const tx = -N.z / h, tz = N.x / h;
        // connected pieces (union-find over the group's vertices, welded by position)
        const par = new Map(), find = v => { while (par.get(v) !== v) { const q = par.get(par.get(v)); par.set(v, q); v = q; } return v; };
        const weld = new Map(), id = v => { const k = Math.round(pos[v * 3] * 500) + "," + Math.round(pos[v * 3 + 1] * 500) + "," + Math.round(pos[v * 3 + 2] * 500); let w = weld.get(k); if (w == null) { weld.set(k, v); w = v; par.set(v, v); } return w; };
        const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par.set(a, b); };
        const vs = [];
        for (let i = 0; i < gr.tris.length; i += 3) { const a = id(gr.tris[i]), b = id(gr.tris[i + 1]), c = id(gr.tris[i + 2]); join(a, b); join(b, c); }
        for (const v of gr.tris) vs.push(v);
        const box = new Map();
        for (const v of vs) {
            const r = find(id(v)), t = pos[v * 3] * tx + pos[v * 3 + 2] * tz, y = pos[v * 3 + 1];
            let b = box.get(r); if (!b) box.set(r, b = { t0: t, t1: t, y0: y, y1: y });
            if (t < b.t0) b.t0 = t; if (t > b.t1) b.t1 = t; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y;
        }
        for (const v of vs) {
            const b = box.get(find(id(v))), t = pos[v * 3] * tx + pos[v * 3 + 2] * tz, y = pos[v * 3 + 1];
            out[v * 2] = Math.min(t - b.t0, b.t1 - t);
            out[v * 2 + 1] = wall ? b.y1 - y : (y - b.y0) / Math.max(h, 0.2);
        }
    }
    return (p[key] = out);
}
/** The facade attribute for a part baked as a vertex list of n (bakeGeometry's order = the part's own). */
export function facadeAttr(p, cls, scale = 1) {
    const n = p.g.attributes.position.count, A = new Float32Array(n * 3);
    const E = cls >= 1 && cls <= 5 ? edgesOf(p, cls === FC.ROOF) : null;
    for (let i = 0; i < n; i++) { A[i * 3] = cls; A[i * 3 + 1] = E ? E[i * 2] * scale : 99; A[i * 3 + 2] = E ? E[i * 2 + 1] * scale : 99; }
    return new THREE.BufferAttribute(A, 3);
}

// ── the windows: each welded piece's box → (seed + u, v, w, ±h) ──
const _v = new THREE.Vector3();
function piecesOf(p) {
    if (p.facWin) return p.facWin;
    const g = p.g, P = g.attributes.position, n = P.count, ix = g.index;
    const par = new Int32Array(n), key = new Map(), pos = new Float32Array(n * 3);
    const find = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
    for (let i = 0; i < n; i++) {
        par[i] = i; _v.fromBufferAttribute(P, i).applyMatrix4(p.local); pos[i * 3] = _v.x; pos[i * 3 + 1] = _v.y; pos[i * 3 + 2] = _v.z;
        const k = Math.round(_v.x * 1000) + "," + Math.round(_v.y * 1000) + "," + Math.round(_v.z * 1000);
        const j = key.get(k); if (j == null) key.set(k, i); else join(i, j);
    }
    const tri = ix ? ix.count : n;
    for (let t = 0; t < tri; t += 3) { const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2; join(a, b); join(b, c); }
    const boxes = new Map();
    for (let i = 0; i < n; i++) { const r = find(i); let b = boxes.get(r); if (!b) boxes.set(r, b = new THREE.Box3()); b.expandByPoint(_v.fromArray(pos, i * 3)); }
    const root = new Int32Array(n); for (let i = 0; i < n; i++) root[i] = find(i);
    return (p.facWin = { pos, root, boxes });
}
const _s = new THREE.Vector3(), _ctr = new THREE.Vector3();
/** The window attribute for a glow part placed at world matrix W (the seed hashes where each window stands). packed: a dark
 *  house's windows merged into the solid look → the facade attribute instead (10 + u, w cm + v, h cm + seed / 16). */
export function windowAttr(p, W, shop, packed = false, base = 10) {
    const { pos, root, boxes } = piecesOf(p), n = root.length, A = new Float32Array(n * 4);
    const seeds = new Map();
    for (let i = 0; i < n; i++) {
        const b = boxes.get(root[i]); b.getSize(_s);
        let seed = seeds.get(root[i]);
        if (seed == null) { b.getCenter(_ctr).applyMatrix4(W); seed = Math.floor(Math.abs(Math.sin(_ctr.x * 12.9898 + _ctr.z * 78.233 + _ctr.y * 3.17) * 43758.5453) % 1 * 16); seeds.set(root[i], seed); }
        const sideways = _s.x < _s.z;            // (a window on a side wall: its width runs along z)
        const w = sideways ? _s.z : _s.x, h = _s.y;
        const u = sideways ? (pos[i * 3 + 2] - b.min.z) / Math.max(w, 1e-3) : (pos[i * 3] - b.min.x) / Math.max(w, 1e-3);
        const v = (pos[i * 3 + 1] - b.min.y) / Math.max(h, 1e-3);
        const uu = 0.01 + 0.98 * Math.min(1, Math.max(0, u));
        if (packed) { A[i * 3] = base + uu; A[i * 3 + 1] = Math.round(w * 100) + 0.01 + 0.98 * Math.min(1, Math.max(0, v)); A[i * 3 + 2] = Math.round(h * 100) + (shop ? 1000 : 0) + seed / 16; continue; }
        A[i * 4] = seed + uu; A[i * 4 + 1] = v; A[i * 4 + 2] = w; A[i * 4 + 3] = shop ? -h : h;
    }
    return new THREE.BufferAttribute(packed ? A.subarray(0, n * 3) : A, packed ? 3 : 4);
}

// ── the texture: 256 px RGBA, four tiles that repeat (made from code, once) ──
function makeTexture() {
    const S = 256, D = new Uint8Array(S * S * 4);
    let s = 1234567;
    const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    // smooth value noise for the speckle (period S)
    const G = 16, grid = Array.from({ length: G * G }, rnd);
    const vn = (x, y, f) => { const gx = x / S * f, gy = y / S * f, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
        const at = (i, j) => grid[((j % f + f) % f) * G + ((i % f + f) % f)], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
        return (at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy; };
    const brickTone = Array.from({ length: 64 }, () => rnd()), tabTone = Array.from({ length: 64 }, () => rnd()), grain = Array.from({ length: S }, () => rnd());
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        // R · clapboard: 8 boards a tile (y up). The lap's shadow at the top of each board, the board lighter toward its butt edge
        const r = y % 32;
        let R = 240 - (r / 26) * 20 + (grain[(x * 7 + y * 3) % S] - 0.5) * 3;
        if (r >= 29) R = 146; else if (r >= 27) R = 176;
        else if (r <= 1) R = 250;
        // G · brick: 16 courses, bricks 64 px, every other course offset half a brick; 255 = mortar
        const c = y >> 4, off = (c & 1) * 32, bx = ((x + off) & 255) >> 6, inB = (x + off) & 63, inC = y & 15;
        let Gc = 206 + (brickTone[(c * 4 + bx) & 63] - 0.5) * 30 - (inC / 15) * 4;
        if (inC <= 1 || inB <= 1) Gc = 255;
        // B · shingles: 8 rows of 32 px, tabs 64 px staggered; the row's bottom edge in shadow, a dark slot between tabs
        const rr = y >> 5, ry = y & 31, toff = (rr & 1) * 32, tb = ((x + toff) & 255) >> 6, tx = (x + toff) & 63;
        let B = 212 + (tabTone[(rr * 4 + tb) & 63] - 0.5) * 40 + (ry / 31) * 12;
        if (ry <= 3) B = 128 + ry * 20; else if (tx <= 1 && ry < 27) B = 140;
        // A · stucco speckle: soft blotches + a few fine dark grains (low contrast — never a noise soup)
        let A = 230 + (vn(x, y, 8) - 0.5) * 20 + (vn(x, y, 16) - 0.5) * 10;
        if (rnd() < 0.025) A -= 22;
        D[o] = Math.max(0, Math.min(255, R)); D[o + 1] = Math.max(0, Math.min(255, Gc)); D[o + 2] = Math.max(0, Math.min(255, B)); D[o + 3] = Math.max(0, Math.min(255, A));
    }
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 4;
    t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
}
function texture() { return FAC.tex.value || (FAC.tex.value = makeTexture()); }

// ── the shaders ──────────────────────────────────────────────────────────
const HASH = "float facHash(float n) { return fract(sin(n * 91.345 + 7.13) * 47453.5453); }\n";
const COMMON = `
float facLine(float x, float period, float width) {      // 1 on a thin line every period (filtered: fades to its average far away)
    float f = fwidth(x / period) + 1e-4;
    float d = abs(fract(x / period + 0.5) - 0.5);
    float w = width / period;
    float l = 1.0 - smoothstep(w - f, w + f, d);
    return mix(l, w * 2.0, clamp(f * 2.0 - 0.6, 0.0, 1.0));
}
float facBand(float d, float w) { float f = fwidth(d) + 1e-4; return 1.0 - smoothstep(w - f, w + f, d); }
float facPanels(float px, float py, float W, float H) {   // a door's two columns × three rows of raised panels → a shade factor
    float m = 0.11, cw = (W - 3.0 * m) * 0.5;
    float col = px < W * 0.5 ? px - m : px - 2.0 * m - cw;
    float rowH = (H - 4.0 * m) / 3.0, ry = py - m;
    float rk = floor(ry / (rowH + m)), ryl = ry - rk * (rowH + m);
    float inP = step(0.0, col) * step(col, cw) * step(0.0, ryl) * step(ryl, rowH) * step(0.0, ry) * step(rk, 2.0);
    float gd = min(min(col, cw - col), min(ryl, rowH - ryl));
    return mix(1.0, mix(0.72, 1.06, smoothstep(0.0, 0.035, gd)), inP) * (1.0 - 0.3 * facBand(min(px, W - px), 0.03));
}
`;
const SOLID_VERT_PARS = "attribute vec3 facade;\nvarying vec3 vFac;\nvarying vec3 vFacW;\nvarying vec3 vFacN;\n";
const SOLID_VERT = `
    vFac = facade;
    {
        vec4 fw = vec4(transformed, 1.0);
        vec3 fn = objectNormal;
        #ifdef USE_INSTANCING
            fw = instanceMatrix * fw; fn = mat3(instanceMatrix) * fn;
        #endif
        vFacW = (modelMatrix * fw).xyz;
        vFacN = mat3(modelMatrix) * fn;
    }`;
/** ❄️ Snow lies on what looks up: roofs, awnings, hedges, crowns of trees, the parked cars (carshape.js); a thin, trodden layer on what lies on the
 *  ground (ci/polish-home; the same hand as artblock/material.js). On every tier. uSnow = ctx.atmos.snowCover. */
const SNOW_FRAG = `
    if (uSnow > 0.01) {
        float lie = smoothstep(0.35, 0.72, vFacN.y) * uSnow * (vFacW.y < 0.12 ? 0.4 : 0.94);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.90, 0.97), lie);
    }`;
const SOLID_FRAG_PARS = "uniform float uFacOn;\nuniform float uSnow;\nuniform sampler2D uFacTex;\nvarying vec3 vFac;\nvarying vec3 vFacW;\nvarying vec3 vFacN;\n" + COMMON + HASH;
const SOLID_FRAG = `
    if (uFacOn > 0.5 && vFac.x > 9.5 && vFac.x < 10.5) {
        // 10 · a window of a house nobody's home in (merged solid — no glow): x = 10 + u, y = w cm + v, z = h cm (+ 1000: a shop's) + seed / 16
        float em;
        diffuseColor.rgb = facWin(diffuseColor.rgb, floor(fract(vFac.z) * 16.0 + 0.5), clamp((fract(vFac.x) - 0.01) / 0.98, 0.0, 1.0),
            clamp((fract(vFac.y) - 0.01) / 0.98, 0.0, 1.0), floor(vFac.y) / 100.0, (vFac.z >= 1000.0 ? -1.0 : 1.0) * mod(floor(vFac.z), 1000.0) / 100.0, em);
    } else if (uFacOn > 0.5 && vFac.x > 10.5 && vFac.x < 11.995) {
        // 11 · a front door merged into its house (Lulu's): raised panels, packed like a window (11 + u, w cm + v, h cm)
        float W = floor(vFac.y) / 100.0, H = floor(vFac.z) / 100.0;
        float px = clamp((fract(vFac.x) - 0.01) / 0.98, 0.0, 1.0) * W, py = clamp((fract(vFac.y) - 0.01) / 0.98, 0.0, 1.0) * H;
        diffuseColor.rgb *= facPanels(px, py, W, H);
    } else if (uFacOn > 0.5 && vFac.x > 0.5) {
        float cls = floor(vFac.x + 0.001);
        vec3 n = normalize(vFacN);
        float hz = length(n.xz);
        vec2 tn = hz > 1e-3 ? vec2(-n.z, n.x) / hz : vec2(1.0, 0.0);
        bool isRoof = cls > 4.5 && cls < 5.5;
        bool vert = abs(n.y) < 0.6 && !(isRoof && n.y > 0.15);
        vec2 fuv = vert ? vec2(dot(vFacW.xz, tn), vFacW.y)
                 : (isRoof && n.y > 0.15 && n.y < 0.92) ? vec2(dot(vFacW.xz, tn), vFacW.y / max(hz, 0.2))
                 : vFacW.xz;
        vec3 col = diffuseColor.rgb;
        float edge = vFac.y, top = vFac.z;
        float near = smoothstep(2.5, 7.0, length(vFacW - cameraPosition));       // (calmer right next to the camera: she + the HUD stay the subject)
        bool wallKind = (cls < 3.5 || cls > 11.5) && vert;      // siding, brick, stucco walls (the foundation band, the eave shadow)
        if (cls > 11.5) {                                         // 12 · a shop's stucco wall: + a cornice band along its top
            float a = texture2D(uFacTex, fuv / 1.5).a / 0.9;
            col *= mix(1.0, a, mix(0.6, 1.0, near));
            if (vert) {
                col = mix(col, col * 1.12 + 0.04, facBand(abs(top - 0.32), 0.16));                 // (the cornice's face, lighter)
                col *= 1.0 - 0.28 * facBand(abs(top - 0.52), 0.035) - 0.12 * facBand(abs(top - 0.07), 0.025);   // (its shadow line + the cap)
            }
        } else if (cls < 1.5) {                                          // 1 · clapboard siding + white corner boards
            float s = texture2D(uFacTex, fuv / 1.6).r / 0.9;
            col *= vert ? s : 1.0;
            float cb = vert ? facBand(edge, 0.13) : 0.0;
            col = mix(col, vec3(0.93, 0.92, 0.88) * mix(0.92, 1.0, s), cb * 0.9);
        } else if (cls < 2.5) {                                   // 2 · brick: per-brick tone, light mortar
            float b = texture2D(uFacTex, fuv / 2.0).g;
            float mortar = smoothstep(0.93, 0.99, b);
            col *= mix(1.0, b / 0.81, mix(0.45, 0.7, near));
            col = mix(col, mix(col, vec3(0.80, 0.77, 0.72), 0.7), mortar * mix(0.32, 0.52, near));
            if (vert) col = mix(col, col * 0.86, facBand(edge, 0.12) * 0.6);          // (the corner's soldier bricks a touch darker)
        } else if (cls < 3.5) {                                   // 3 · stucco
            float a = texture2D(uFacTex, fuv / 1.5).a / 0.9;
            col *= a;
        } else if (cls < 4.5) {                                   // 4 · limestone blocks (courses + staggered joints)
            float a = texture2D(uFacTex, fuv / 1.2).a / 0.9;
            float course = floor(fuv.y / 0.45);
            float j = max(facLine(fuv.y, 0.45, 0.012), facLine(fuv.x + mod(course, 2.0) * 0.45, 0.9, 0.012));
            col *= mix(1.0, a, 0.6) * (1.0 - 0.16 * j * (vert ? 1.0 : 0.0));
        } else if (cls < 5.5) {                                   // 5 · roof: shingle rows on a slope, gravel on a flat roof, a dark fascia + drip edge
            if (n.y > 0.15 && n.y < 0.92) {
                float s = texture2D(uFacTex, fuv / 2.0).b / 0.86;
                col *= s;
                col *= 1.0 - 0.38 * facBand(top, 0.14) - 0.22 * facBand(edge, 0.10);
            } else if (n.y >= 0.92) {
                float a = texture2D(uFacTex, fuv / 0.8).a / 0.9;
                col *= mix(1.0, a, 0.9) * 0.94;
            } else col *= 0.72;                                   // (the roof's vertical edge: the fascia board in shadow)
        } else if (cls < 6.5) {                                   // 6 · concrete
            float a = texture2D(uFacTex, fuv / 1.0).a / 0.9;
            col *= mix(1.0, a, 0.9);
        } else if (cls < 7.5) {                                   // 7 · awning: canvas stripes along its length
            float u = vert ? fuv.x : dot(vFacW.xz, abs(n.y) > 0.99 ? vec2(1.0, 0.0) : normalize(vec2(-n.z, n.x)));
            float f = fwidth(u / 0.9) + 1e-4, st = smoothstep(0.25 - f, 0.25 + f, abs(fract(u / 0.9) - 0.5));
            st = mix(st, 0.5, clamp(f * 2.0 - 0.6, 0.0, 1.0));
            col = mix(col, vec3(0.96, 0.94, 0.88), st * 0.85);
        } else if (cls < 8.5) {                                   // 8 · deck planks
            float s = texture2D(uFacTex, (vert ? fuv : fuv.yx) / 1.6).r / 0.9;
            col *= mix(1.0, s, 0.7);
        } else if (cls < 9.5) {                                   // 9 · garage door: panel ribs
            col *= vert ? 1.0 - 0.18 * facLine(fuv.y, 0.52, 0.02) - 0.08 * facLine(fuv.y + 0.035, 0.52, 0.015) : 1.0;
        }
        if (wallKind) {
            // a soft shadow under the eaves + at the ground, and the foundation band (poured concrete under the wall)
            col *= mix(0.72, 1.0, smoothstep(0.0, 1.3, top)) * mix(0.80, 1.0, smoothstep(0.0, 0.7, vFacW.y));
            float fb = 1.0 - smoothstep(0.42, 0.42 + fwidth(vFacW.y) + 0.004, vFacW.y);
            float a = texture2D(uFacTex, fuv / 1.0).a / 0.9;
            col = mix(col, vec3(0.62, 0.61, 0.58) * a, fb * 0.92);
            col *= 1.0 - 0.25 * facBand(abs(vFacW.y - 0.43), 0.025);
        }
        diffuseColor.rgb = col;
    }`;

const GLOW_VERT_PARS = "attribute vec4 win;\nvarying vec4 vWin;\n";
const GLOW_FRAG_PARS = "uniform float uFacOn;\nvarying vec4 vWin;\n" + COMMON + HASH;
const WIN_FN = `
// one window: g = the glass's own colour, seed 0..15, (u, v) 0..1 inside it, W × |Hs| metres (Hs < 0: a shop window) → its
// colour; em = how much of the night glow shows (0 on the frame)
vec3 facWin(vec3 g, float seed, float u, float v, float W, float Hs, out float em) {
    float H = abs(Hs), px = u * W, py = v * H;
    float dx = min(px, W - px), dy = min(py, H - py);
    // the sky in the glass: a bright top fading to a dark room at the bottom, one soft diagonal glint
    vec3 glass = mix(g * 0.42, g * 1.18 + vec3(0.10, 0.12, 0.14), smoothstep(0.0, 1.0, v));
    float gl = facBand(abs(fract((px + py * 0.7) / max(W, 0.6) * 0.9 + seed * 0.13) - 0.5), 0.09);
    glass += vec3(0.10, 0.11, 0.12) * gl;
    vec3 col = glass;
    em = 1.0;
    if (Hs > 0.0) {
        // a house window: curtains (6 in 10), a half-drawn blind (some), the frame, the mullion cross, a deeper sill
        float r1 = facHash(seed), r2 = facHash(seed + 3.1);
        vec3 cc = r2 < 0.33 ? vec3(0.95, 0.90, 0.78) : r2 < 0.66 ? vec3(0.86, 0.62, 0.62) : vec3(0.66, 0.76, 0.62);
        float cw = W * 0.2;
        float curt = r1 < 0.6 ? max(facBand(px, cw), facBand(W - px, cw)) * smoothstep(0.08, 0.2, v) : 0.0;
        col = mix(col, cc * mix(0.55, 0.9, v), curt * 0.8);
        em = mix(em, 0.55, curt);
        float blind = (r1 >= 0.6 && r1 < 0.85) ? 1.0 - smoothstep(0.7 - fwidth(v), 0.7 + fwidth(v), 1.0 - v) : 0.0;
        col = mix(col, vec3(0.93, 0.91, 0.86) * (0.9 + 0.1 * facLine(py, 0.06, 0.008)), blind * 0.85);
        em = mix(em, 0.7, blind);
        float pw = max(fwidth(px), fwidth(py));
        float fw = max(0.075, pw * 1.2), mw = max(0.03, pw * 0.75);
        float fr = max(facBand(dx, fw), facBand(py, max(0.11, pw * 1.6)));
        float mu = W > 0.75 ? facBand(abs(px - W * 0.5), mw) : 0.0;
        mu = max(mu, H > 0.75 ? facBand(abs(py - H * 0.56), mw) : 0.0);
        mu *= 1.0 - smoothstep(W * 0.07, W * 0.14, pw);
        vec3 trim = vec3(0.95, 0.94, 0.91);
        col = mix(col, trim, max(fr, mu));
        col = mix(col, trim * 0.72, facBand(abs(py - 0.11), 0.018) * (1.0 - facBand(dx, 0.075)));     // (the sill's shadow line)
        em *= 1.0 - max(fr, mu);
    } else {
        // a shop window: goods on two display shelves (small domed jars + boxes in muted colours), a painted sticker,
        // a dark frame + transom bar, a low rail at the bottom
        float pw = max(fwidth(px), fwidth(py));
        float item = 0.0; vec3 goods = vec3(0.0);
        for (int k = 0; k < 2; k++) {
            float base = k == 0 ? 0.16 : 0.74, cell = k == 0 ? 0.30 : 0.24;
            float c1 = floor(px / cell), cx = abs(fract(px / cell) - 0.5) * cell;
            float hh = facHash(seed * 7.0 + c1 + float(k) * 31.0);
            float hw = cell * (0.22 + 0.16 * hh), hgt = (k == 0 ? 0.16 : 0.12) + 0.2 * facHash(seed * 3.0 + c1 * 1.3 + float(k));
            float dome = hh > 0.5 ? (cx / hw) * (cx / hw) * 0.07 : 0.0;
            float it = step(cx, hw) * step(base, py) * step(py, base + hgt - dome) * step(0.3, facHash(seed + c1 * 2.9 + float(k) * 5.0));
            vec3 gc = 0.55 + 0.4 * cos(6.2831 * (facHash(seed + c1 * 1.7 + float(k)) + vec3(0.0, 0.33, 0.67)));
            goods = mix(goods, gc * mix(0.7, 0.95, (py - base) / max(hgt, 0.01)), it); item = max(item, it);
        }
        item *= 1.0 - smoothstep(0.03, 0.08, pw);                                                       // (far away: just the glass)
        col = mix(col, goods, item * 0.9);
        col = mix(col, vec3(0.88, 0.86, 0.82), max(facBand(abs(py - 0.15), 0.018), facBand(abs(py - 0.73), 0.015)) * (1.0 - smoothstep(0.03, 0.08, pw)));
        float stk = step(0.0, px - 0.3) * step(px, 0.3 + min(0.8, W * 0.22)) * step(H * 0.6, py) * step(py, H * 0.6 + 0.36) * step(0.5, facHash(seed + 9.0));
        col = mix(col, mix(vec3(0.98, 0.84, 0.25), vec3(0.95, 0.35, 0.3), facHash(seed + 4.0)), stk * 0.9);
        float kick = facBand(py, 0.07);
        float fr = max(facBand(dx, max(0.06, pw * 1.2)), facBand(abs(py - H * 0.82), max(0.035, pw * 0.8)));
        vec3 dk = vec3(0.13, 0.13, 0.14);
        col = mix(col, dk, max(fr, kick));
        em *= (1.0 - max(fr, kick)) * (1.0 - item * 0.45);
    }
    return col;
}
`;
const GLOW_FRAG = `
    float facEm = 1.0;
    if (uFacOn > 0.5 && vWin.z > 0.05) {
        float seed = floor(vWin.x), u = clamp((fract(vWin.x) - 0.01) / 0.98, 0.0, 1.0), v = clamp(vWin.y, 0.0, 1.0);
        diffuseColor.rgb = facWin(diffuseColor.rgb, seed, u, v, vWin.z, vWin.w, facEm);
    }`;

/** Patch a town look material (kit.js › lookMaterials): "solid" or "glow". Composes with any earlier onBeforeCompile. */
export function patchLook(m, look) {
    if (!m || OFF || (m.onBeforeCompile && m.onBeforeCompile.__facade)) return m;
    m.userData.facade = look;
    const tex = look === "solid" ? texture() : null;
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        sh.uniforms.uFacOn = FAC.on;
        if (look === "solid") {
            sh.uniforms.uFacTex = { value: tex }; sh.uniforms.uSnow = FAC.snow;
            sh.vertexShader = SOLID_VERT_PARS + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>" + SOLID_VERT);
            sh.fragmentShader = SOLID_FRAG_PARS + WIN_FN + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>" + SOLID_FRAG + SNOW_FRAG);
        } else {
            sh.vertexShader = GLOW_VERT_PARS + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n    vWin = win;");
            sh.fragmentShader = GLOW_FRAG_PARS + WIN_FN + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>" + GLOW_FRAG)
                .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n    totalEmissiveRadiance *= facEm;");
        }
    };
    m.onBeforeCompile.__facade = true;
    m.customProgramCacheKey = function () { return (prevKey ? prevKey.call(this) : "") + "|facade-" + look; };
    m.needsUpdate = true;
    return m;
}

/** 🚪 Door leaves (kit.js › doorMaterial, instanced unit boxes): raised panels on the front face, a garage door's ribs. */
export function patchDoor(m, kind) {
    if (!m || OFF || /Glass/.test(kind) || (m.onBeforeCompile && m.onBeforeCompile.__facade)) return m;
    m.userData.facade = "door";
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
    const roll = kind === "GarageDoor";
    m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        sh.uniforms.uFacOn = FAC.on;
        sh.vertexShader = "varying vec3 vDoorL;\nvarying vec2 vDoorS;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
    vDoorL = position;
    #ifdef USE_INSTANCING
        vDoorS = vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz));
    #else
        vDoorS = vec2(1.0);
    #endif`);
        sh.fragmentShader = "uniform float uFacOn;\nvarying vec3 vDoorL;\nvarying vec2 vDoorS;\n" + COMMON + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
    if (uFacOn > 0.5 && dot(diffuseColor.rgb, vec3(0.333)) > 0.09 && abs(vDoorL.z) > 0.49 && vDoorS.x > 0.4) {
        float px = (vDoorL.x + 0.5) * vDoorS.x, py = (vDoorL.y + 0.5) * vDoorS.y, W = vDoorS.x, H = vDoorS.y;
        ${roll ? `diffuseColor.rgb *= 1.0 - 0.2 * facLine(py, 0.5, 0.02);` : `
        // two columns × three rows of raised panels: a dark groove round each, the panel's face a touch lighter
        diffuseColor.rgb *= facPanels(px, py, W, H);`}
    }`);
    };
    m.onBeforeCompile.__facade = true;
    m.customProgramCacheKey = function () { return (prevKey ? prevKey.call(this) : "") + "|facade-door-" + (roll ? "r" : "s"); };
    m.needsUpdate = true;
    return m;
}

/** 🏠 A single building drawn from its own model (not a town merge) — Lulu's house (features/world/home.js), the roadside
 *  places: its meshes get the facade attributes + their materials the patch, by material name (`MAP`, else
 *  facadeClass). Glass-pane "Window" meshes → the window look (frames, curtains, sky); a door merged into the model
 *  ("HomeDoor", "Door") → raised panels. The geometry is the model's own (shared with its template: one build), so a second
 *  copy costs nothing more. → the number of meshes dressed. */
const HOUSE_MAP = { HomeWalls: FC.SIDING, Siding: FC.SIDING, HomeRoof: FC.ROOF, PorchWood: FC.DECK, Path: FC.CONCRETE };
export function facadeModel(root, opts = {}) {
    if (OFF || !root) return 0;
    const map = Object.assign({}, HOUSE_MAP, opts.map || {});
    root.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert();
    let n = 0;
    root.traverse(o => {
        if (!o.isMesh || !o.geometry || Array.isArray(o.material) || !o.material || o.isInstancedMesh || o.isSkinnedMesh) return;
        if (opts.skip && opts.skip(o)) return;
        const name = o.material.name || "", g = o.geometry;
        const p = g.userData.facPart || (g.userData.facPart = { g, local: inv.clone().multiply(o.matrixWorld) });
        if (name === "Window" || name === "ShopWindow") {
            if (!g.attributes.facade) g.setAttribute("facade", windowAttr(p, o.matrixWorld, name === "ShopWindow", true, 10));
        } else if (/^(HomeDoor|Door)$/.test(name)) {
            if (!g.attributes.facade) g.setAttribute("facade", windowAttr(p, o.matrixWorld, false, true, 11));
        } else {
            const cls = map[name] != null ? map[name] : facadeClass(opts.key || "", name, o.material.color);
            if (!cls) return;
            if (!g.attributes.facade) g.setAttribute("facade", facadeAttr(p, cls));
        }
        patchLook(o.material, "solid");
        n++;
    });
    return n;
}

/** 🚪 A door leaf cut out as its own mesh (town/doors.js › Ima's front door): its raised panels (packed class 11). */
export function facadeDoorLeaf(mesh) {
    if (OFF || !mesh || !mesh.geometry || mesh.geometry.attributes.facade) return;
    mesh.geometry.setAttribute("facade", windowAttr({ g: mesh.geometry, local: new THREE.Matrix4() }, new THREE.Matrix4(), false, true, 11));
    patchLook(mesh.material, "solid");
}

/** 🚗 An open garage's inside (town/doors.js › Ima's garage — the plane just behind the roll-up door): one painted
 *  canvas instead of a flat black rectangle — the back + side walls in perspective, a concrete floor with an oil stain,
 *  a shelf with boxes, a bike on the wall, a pegboard, a bulb's warm pool. 0 extra triangles (the same plane). */
let GARAGE_MAT = null;
export function garageInsideMaterial(fallbackHex = "#17120e") {
    if (OFF || typeof document === "undefined") return new THREE.MeshStandardMaterial({ color: fallbackHex, roughness: 1 });
    if (GARAGE_MAT) return GARAGE_MAT;
    const W = 512, H = 384, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const bx0 = W * 0.2, bx1 = W * 0.8, by0 = H * 0.16, by1 = H * 0.66;          // the back wall's rectangle
    const poly = (pts, fill) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = fill; g.fill(); };
    poly([[0, 0], [W, 0], [bx1, by0], [bx0, by0]], "#211c18");                   // ceiling
    poly([[0, 0], [bx0, by0], [bx0, by1], [0, H]], "#3a322b");                    // left wall
    poly([[W, 0], [bx1, by0], [bx1, by1], [W, H]], "#342d27");                    // right wall
    poly([[0, H], [bx0, by1], [bx1, by1], [W, H]], "#56514a");                    // floor
    g.fillStyle = "#4a4139"; g.fillRect(bx0, by0, bx1 - bx0, by1 - by0);           // back wall
    // an oil stain + the floor's expansion joint
    g.fillStyle = "rgba(20,18,16,0.45)"; g.beginPath(); g.ellipse(W * 0.52, H * 0.84, W * 0.12, H * 0.035, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2; g.beginPath(); g.moveTo(W * 0.5, by1); g.lineTo(W * 0.5, H); g.stroke();
    // the shelf on the back wall + boxes on it and on the floor
    g.fillStyle = "#8d7b66"; g.fillRect(bx0 + 10, by0 + (by1 - by0) * 0.42, (bx1 - bx0) - 20, 7);
    const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y - h, w, h); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x, y - h, w, 5); g.fillStyle = "rgba(255,240,210,0.25)"; g.fillRect(x + w * 0.42, y - h, w * 0.16, h); };
    const sy = by0 + (by1 - by0) * 0.42;
    box(bx0 + 24, sy, 46, 34, "#9c7a4c"); box(bx0 + 76, sy, 34, 26, "#8a6a40"); box(bx1 - 120, sy, 52, 40, "#a3834f"); box(bx1 - 62, sy, 30, 22, "#6f8a9c");
    box(bx1 - 150, by1 + 6, 70, 48, "#94744a"); box(bx1 - 96, by1 + 8, 52, 70, "#a07e4e"); box(bx1 - 140, by1 - 40, 48, 30, "#8d6c42");
    // a bike hung on the left wall (Dina's: pink)
    g.strokeStyle = "#1c1b1b"; g.lineWidth = 6;
    const wl = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
    wl(W * 0.08, H * 0.48, 30); wl(W * 0.155, H * 0.42, 30);
    g.strokeStyle = "#d6588f"; g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.08, H * 0.48); g.lineTo(W * 0.115, H * 0.38); g.lineTo(W * 0.155, H * 0.42); g.lineTo(W * 0.105, H * 0.47); g.closePath(); g.stroke();
    // a pegboard with tools on the right wall
    g.fillStyle = "#6b5a46"; poly([[W * 0.86, H * 0.2], [W * 0.95, H * 0.12], [W * 0.95, H * 0.5], [W * 0.86, H * 0.52]], "#6b5a46");
    g.fillStyle = "#2b2b2b"; for (const [x, y, h] of [[0.875, 0.26, 0.12], [0.9, 0.24, 0.16], [0.925, 0.2, 0.1]]) g.fillRect(W * x, H * y, 5, H * h);
    g.fillStyle = "#c0392b"; g.fillRect(W * 0.9, H * 0.4, 18, 12);
    // a garden hose coil + a kid's ball on the floor
    g.strokeStyle = "#2e7d32"; g.lineWidth = 5; wl(W * 0.27, H * 0.74, 20); wl(W * 0.27, H * 0.74, 13);
    g.fillStyle = "#e5b62e"; g.beginPath(); g.arc(W * 0.4, H * 0.8, 13, 0, 7); g.fill();
    // the bulb's warm pool from the ceiling, darker toward the door edges (depth)
    let gr = g.createRadialGradient(W * 0.5, by0 + 10, 4, W * 0.5, H * 0.45, W * 0.55);
    gr.addColorStop(0, "rgba(255,214,150,0.45)"); gr.addColorStop(0.5, "rgba(255,200,130,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = "#fff3d6"; g.beginPath(); g.arc(W * 0.5, by0 + 6, 6, 0, 7); g.fill();
    gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "rgba(0,0,0,0.45)"); gr.addColorStop(0.18, "rgba(0,0,0,0)"); gr.addColorStop(0.82, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.45)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    GARAGE_MAT = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.22 });
    return GARAGE_MAT;
}
