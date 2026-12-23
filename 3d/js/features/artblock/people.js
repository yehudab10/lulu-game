// features/artblock — THE PEOPLE: one skeleton, one mesh of every garment, wig and hat (3d/assets/artblock/people.glb), one picture — and
// ONE DRAW for everybody on the block. Each person holds a SLOT in a shared buffer: the triangles of what they wear (nothing hidden
// is sent), near or far figure; their bones, colours and face sit in one row of a small picture the shader reads.
//   const folk = new Folk({ glb, moves, map }, 28); const p = folk.spawn({ wear: ["trousers", "torsoM", …], colors, build, cells });
//   p.pos.set(x, y, z); p.h = heading; p.pose.play("walkM"); p.tick(dt, metresMoved); folk.end()   — see `dress()` for whole outfits
import * as THREE from "three";
import { Pose, makeBuild, NB, NX } from "./moves.js";
const SLOTS = ["skin", "hair", "top", "bottom", "acc"], WIDE = NX * 3 + 8, TIGHTS = 8;          // (a row: the bones, five colours, two texels of cells, the tights' colour)
export const SKINS = ["#f3c6a2", "#e9b48c", "#f7d2b4", "#d99f78", "#c98c66"];
/** The bodies: today's people and their sizes (makeBuild's proportions). */
export const BUILDS = {
    man: {}, big: { fat: 1.18, wide: 1.06, head: 1.0 }, thin: { fat: 0.9, leg: 1.05 }, woman: { fat: 0.95, leg: 0.97, spine: 0.97, wide: 0.92 },
    bubbe: { fat: 1.16, leg: 0.84, spine: 0.90, arm: 0.92, lean: 0.16, head: 0.98 }, zeide: { fat: 1.05, leg: 0.90, spine: 0.94, lean: 0.14 },
    lulu: { fat: 1.02, leg: 0.97, spine: 0.97, wide: 0.90, head: 1.07 },
    kid: { fat: 0.76, leg: 0.58, spine: 0.70, arm: 0.64, head: 0.86, hand: 0.74, wide: 0.82 }, teen: { fat: 0.84, leg: 0.90, spine: 0.88, arm: 0.88, head: 0.95, wide: 0.9 },
};
const BONES_GLSL = `attribute vec4 abone; attribute vec4 awt; attribute vec4 aks; uniform highp sampler2D abRows;
vec4 abR(int c) { return texelFetch(abRows, ivec2(c, int(abone.w + 0.5)), 0); }
void abBone(float b, float w, inout vec4 x, inout vec4 y, inout vec4 z) { if (w <= 0.0) return; int c = int(b + 0.5) * 3; x += abR(c) * w; y += abR(c + 1) * w; z += abR(c + 2) * w; }`;
const BONES_MAT = `vec4 abX = vec4(0.0), abY = vec4(0.0), abZ = vec4(0.0); abBone(abone.x, awt.x, abX, abY, abZ); abBone(abone.y, awt.y, abX, abY, abZ); abBone(abone.z, awt.z, abX, abY, abZ); abBone(aks.z, awt.w, abX, abY, abZ);
`, POS_GLSL = "vec4 abP = vec4(position * 2.0, 1.0); vec3 transformed = vec3(dot(abX, abP), dot(abY, abP), dot(abZ, abP));";
export function folkMaterial(map, U) {
    const m = new THREE.MeshLambertMaterial({ map }); m.name = "ArtblockFolk"; const D = { value: null }; m.userData.row = D;
    m.onBeforeCompile = sh => {
        sh.uniforms.abRows = D; sh.uniforms.abNight = U.night;
        sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
attribute vec4 acol; varying vec4 vAc; varying float vAk;
${BONES_GLSL}`)
            .replace("#include <uv_vertex>", `#include <uv_vertex>
{ int s = int(aks.y + 0.5), f = int(aks.w + 0.5); vec3 t = s > 0 ? abR(${NX * 3 - 1} + s).rgb : pow(acol.rgb, vec3(2.2)); vAc = vec4(t, acol.a); vAk = aks.x;
  vec4 a = abR(${NX * 3 + 5}), b = abR(${NX * 3 + 6}); float sh = f == 1 ? a.x * 0.25 : f == 2 ? a.y * 0.25 : f == 3 ? a.z * 0.1875 : f == 4 ? a.w * 0.09375 : f == 5 ? b.x * 0.125 : f == 6 ? b.y * 0.25 : 0.0; vMapUv.x += sh; }`)
            .replace("#include <beginnormal_vertex>", `${BONES_MAT}vec3 objectNormal = normalize(vec3(dot(abX.xyz, normal), dot(abY.xyz, normal), dot(abZ.xyz, normal)));`)
            .replace("#include <begin_vertex>", POS_GLSL);
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float abNight; varying vec4 vAc; varying float vAk; vec3 abGlow;")
            .replace("#include <map_fragment>", `vec4 abT = texture2D(map, vMapUv); abT.a = clamp(abT.a * 2.0 - 1.0, 0.0, 1.0);
if (vAk > 0.5 && abT.a < 0.45) discard;
vec3 abAO = mix(vec3(0.50, 0.36, 0.40), vec3(1.0), vAc.a);
diffuseColor.rgb = (vAk > 0.5 && vAk < 1.5 ? abT.rgb : abT.rgb * mix(vec3(1.0), vAc.rgb, abT.a)) * abAO;
abGlow = diffuseColor.rgb * mix(vec3(0.24, 0.21, 0.20), vec3(0.17, 0.15, 0.21), abNight);
if (vAk > 1.5) { diffuseColor.rgb = vAc.rgb * 0.5; abGlow = vAc.rgb * mix(0.55, 1.1, abNight); }`)          // (2: a phone's screen, lit by itself)
            .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += abGlow;");
    };
    m.customProgramCacheKey = () => "artfolk3"; return m;
}
function table(node) {      // the mesh's plain arrays + its triangles by part
    const g = node.geometry, A = g.attributes, n = A.position.count, v = new THREE.Vector3(), P = new Float32Array(n * 3), N = new Int8Array(n * 4), T = new Float32Array(n * 2), C = new Uint8Array(n * 4), K = new Uint8Array(n * 4), B = new Uint8Array(n * 4), W = new Uint8Array(n * 4); node.updateMatrix();
    for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(A.position, i).applyMatrix4(node.matrix).toArray(P, i * 3); T[i * 2] = A.uv.getX(i); T[i * 2 + 1] = A.uv.getY(i);
        for (let k = 0; k < 4; k++) { if (k < 3) N[i * 4 + k] = Math.round(A.normal.getComponent(i, k) * 127); C[i * 4 + k] = Math.round(A.color.getComponent(i, k) * 255); K[i * 4 + k] = A.uv1.getComponent(i, k); B[i * 4 + k] = A.skinIndex.getComponent(i, k); W[i * 4 + k] = Math.round(A.skinWeight.getComponent(i, k) * 255); }
    }
    for (let i = 0; i < n; i++) { let m = 0; for (let k = 1; k < 4; k++) if (W[i * 4 + k] > W[i * 4 + m]) m = k; W[i * 4 + m] += 255 - W[i * 4] - W[i * 4 + 1] - W[i * 4 + 2] - W[i * 4 + 3]; }      // (they add up to EXACTLY one: 1/255 short × 250 m from the town's middle = a metre of torn skirt)
    const I = g.index.array, by = new Map(); for (let t = 0; t < I.length; t += 3) { const p = K[I[t] * 4 + 2]; let l = by.get(p); if (!l) by.set(p, l = []); l.push(I[t], I[t + 1], I[t + 2]); }
    return { P, N, T, C, K, B, W, by };
}
/** A place in the shared buffer: corners, index entries (scripts/artblock/sheet.js rich prints the richest outfits) · most: near figures at once. All of them stay under 65,536 corners, 32 bytes each. */
export const NEAR = { n: 2150, i: 9990, most: 14 }, FAR = { n: 1310, i: 5760 };
export class Folk {
    constructor({ near, far, moves, map }, max = 26, U = { night: { value: 0 } }) {
        this.M = moves; this.max = max; this.near = table(near); this.far = table(far); this.near0 = Math.min(NEAR.most, Math.ceil(max * 0.37)); const small = Math.max(1, max - Math.floor(this.near0 * 0.8)); this.builds = {}; this.people = [];
        let V = 0; this.rooms = []; const room = (n, v) => { for (let i = 0; i < n; i++) { this.rooms.push({ base: V, n: v, used: false }); V += v; } }; room(this.near0, NEAR.n); room(small, FAR.n);          // (places in the shared buffer: some big enough for the near figure, the rest for the far one)
        const g = this.geo = new THREE.BufferGeometry(), at = (n, C, s, z) => { const a = new THREE.BufferAttribute(new C(V * s), s, z); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
        this.A = { position: at("position", Int16Array, 4, true), normal: at("normal", Int8Array, 4, true), uv: at("uv", Uint16Array, 2, true), acol: at("acol", Uint8Array, 4, true), aks: at("aks", Uint8Array, 4, false), abone: at("abone", Uint8Array, 4, false), awt: at("awt", Uint8Array, 4, true) };
        g.setIndex(new THREE.BufferAttribute(new (V > 65535 ? Uint32Array : Uint16Array)(this.near0 * NEAR.i + small * FAR.i), 1)); g.index.setUsage(THREE.DynamicDrawUsage); g.setDrawRange(0, 0);
        this.rows = new Float32Array(WIDE * max * 4); const t = this.tex = new THREE.DataTexture(this.rows, WIDE, max, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false;
        this.mat = folkMaterial(map, U); this.mat.userData.row.value = t; this.mesh = new THREE.Mesh(g, this.mat); this.mesh.name = "artblock:folk"; this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.receiveShadow = true;
        this.slots = Array.from({ length: max }, (_, i) => ({ i, key: "", n: 0, idx: null, used: false, v: null })); this.dirty = true;
    }
    /** The near figures throw the sun's shadow (one more draw in the shadow pass): main.js calls shadow(true / false) round it. */
    casts(on) { this.cast = on; if (!on || this.mesh.customDepthMaterial) return; const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = sh => { sh.uniforms.abRows = this.mat.userData.row; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + BONES_GLSL).replace("#include <begin_vertex>", BONES_MAT + POS_GLSL); }; d.customProgramCacheKey = () => "artfolkdepth3"; this.mesh.customDepthMaterial = d; }
    shadow(v) { if (!this.cast) return; this.mesh.castShadow = v && this.nearN > 0; this.geo.setDrawRange(0, v ? this.nearN : this.allN); }
    build(name) { return this.builds[name] || (this.builds[name] = makeBuild(this.M, BUILDS[name] || {})); }
    get free() { let n = 0; for (const s of this.slots) if (!s.used) n++; return n; }
    spawn(o) { const s = this.slots.find(q => !q.used); if (!s) return null; s.used = true; const p = new Someone(this, s, o); this.people.push(p); this.dirty = true; return p; }
    drop(p) { if (!p.slot) return; p.slot.used = false; if (p.slot.v) { p.slot.v.used = false; p.slot.v = null; } p.slot.key = ""; p.slot = null; this.people.splice(this.people.indexOf(p), 1); this.dirty = true; }
    /** Copy a person's triangles into their slot (only when they're new, or change clothes / figure). */
    fill(p, far) {
        const S = p.slot; if (!far && !(S.v && S.v.n === NEAR.n) && !this.rooms.some(q => !q.used && q.n === NEAR.n)) far = true;          // (every big place taken: the far figure, close up, rather than nobody)
        const key = (far ? "f" : "n") + p.mask.join(","); if (S.key === key) return; S.key = key; const want = far ? FAR.n : NEAR.n; if (!S.v || S.v.n !== want) { const v = this.rooms.find(q => !q.used && q.n === want) || S.v || this.rooms.find(q => !q.used); if (v !== S.v) { if (S.v) S.v.used = false; v.used = true; S.v = v; } }
        const G = far ? this.far : this.near, A = this.A, base = S.v.base, VN = S.v.n, map = new Map(), idx = [];
        for (const part of p.mask) for (const v of G.by.get(part) || []) {
            let k = map.get(v);
            if (k === undefined) {
                k = map.size; if (k >= VN) { console.warn("[artblock] a person too rich for the slot"); break; } map.set(v, k); const o = base + k;
                for (let q = 0; q < 3; q++) A.position.array[o * 4 + q] = Math.round(G.P[v * 3 + q] * 16383.5); A.uv.array[o * 2] = Math.round(G.T[v * 2] * 65535); A.uv.array[o * 2 + 1] = Math.round(G.T[v * 2 + 1] * 65535);          // (half-millimetres would do: ± 2 m in 16 bits)
               
                for (let q = 0; q < 4; q++) { A.normal.array[o * 4 + q] = G.N[v * 4 + q]; A.acol.array[o * 4 + q] = G.C[v * 4 + q]; A.aks.array[o * 4 + q] = q === 2 ? G.B[v * 4 + 3] : G.K[v * 4 + q]; A.abone.array[o * 4 + q] = q === 3 ? S.i : G.B[v * 4 + q]; A.awt.array[o * 4 + q] = G.W[v * 4 + q]; }
            }
            idx.push(base + k);
        }
        S.idx = idx; S.n = map.size; for (const a of Object.values(A)) { a.addUpdateRange(base * a.itemSize, map.size * a.itemSize); a.needsUpdate = true; } this.dirty = true;
    }
    end() {
        const vis = this.people.filter(p => p.visible).sort((a, b) => (a.slot.key[0] === "n" ? 0 : 1) - (b.slot.key[0] === "n" ? 0 : 1)); let key = ""; for (const p of vis) key += p.slot.i + "@" + (p.slot.v ? p.slot.v.base : 0) + p.slot.key + ";";
        if (key !== this.key) { this.key = key; let n = 0; this.nearN = 0; const I = this.geo.index; for (const p of vis) { I.array.set(p.slot.idx, n); n += p.slot.idx.length; if (p.slot.key[0] === "n") this.nearN = n; } I.clearUpdateRanges(); I.addUpdateRange(0, n); I.needsUpdate = true; this.geo.setDrawRange(0, n); this.allN = n; this.tris = n / 3; }
        this.mesh.visible = vis.length > 0; this.tex.needsUpdate = true;
    }
    dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.tex.dispose(); this.mat.dispose(); if (this.mesh.customDepthMaterial) this.mesh.customDepthMaterial.dispose(); }
}
const _c = new THREE.Color();
export class Someone {
    constructor(F, slot, { wear = [], colors = {}, build = "man", cells = {}, seed = Math.random(), crowd = false } = {}) {
        this.crowd = crowd; this.F = F; this.slot = slot; this.B = F.build(build); this.pose = new Pose(F.M); this.pos = new THREE.Vector3(); this.h = 0; this.visible = true; this.seed = seed; this.blink = 1 + seed * 3; this.say = 0; this.mood = 0; this.t = seed * 40; this.root = null; this.dress(wear, colors, cells); this.pose.time = seed * 9;
    }
    dress(wear, colors = {}, cells = {}) { this.wear = wear; if (!wear.some(w => COVERS.has(w))) wear = [...wear, "ears"]; this.pose.skirt = wear.includes("skirt"); this.mask = [0, ...wear.map(w => F_PART(this.F, w)).filter(i => i > 0)]; this.cells = Object.assign({ torso: 0, skirt: 0, shoe: 0, hat: 0 }, cells); this.colors = colors; const R = this.F.rows, o = (this.slot.i * WIDE + NX * 3) * 4; SLOTS.forEach((s, i) => { _c.set(colors[s] || { skin: "#f3c6a2", hair: "#4a2f22", top: "#7aa7c7", bottom: "#3b4252", acc: "#2b2430" }[s]); R[o + i * 4] = _c.r; R[o + i * 4 + 1] = _c.g; R[o + i * 4 + 2] = _c.b; R[o + i * 4 + 3] = 1; }); _c.set(colors.tights || "#4a3f4c"); const t = o + (TIGHTS - 1) * 4; R[t] = _c.r; R[t + 1] = _c.g; R[t + 2] = _c.b; }
    /** move: metres walked this frame. talk: is she talking? */
    tick(dt, move = 0, { far = false, talk = false, mood = null } = {}) {
        this.t += dt; this.F.fill(this, far); this.pose.step(dt, this.B, move); this.pose.solve(this.B); this.face(dt, talk, mood); this.write();
    }
    face(dt, talk, mood) {
        this.blink -= dt; if (this.blink < -0.17) this.blink = 1.6 + ((this.t * 7.3 + this.seed * 11) % 1) * 3.4; const m = mood || this.moodName; let e = this.blink < 0 ? (this.blink > -0.04 || this.blink < -0.13 ? 1 : 2) : 0, q = 0;
        if (m === "laugh") { e = 3; q = 2; } else if (m === "smile") q = 6; else if (m === "flat") q = 4; else if (m === "oops") { q = 7; }
        if (talk) { const k = Math.floor(this.t * 8.5 + this.seed * 9); q = [1, 0, 5, 3, 1, 5, 0, 2, 3, 1, 4, 5][(k * 5 + (k >> 2)) % 12]; }
        this.eye = e; this.lips = q;
    }
    write() {
        const R = this.F.rows, r = this.slot.i * WIDE * 4, Q = this.pose.Q, J = this.pose.J, B = this.B, bj = this.F.M.joints, c = Math.cos(this.h), s = Math.sin(this.h), X = this.pos.x, Y = this.pos.y, Z = this.pos.z;
        for (let b = 0; b < NB; b++) {
            const e = b * 4, x = Q[e], y = Q[e + 1], z = Q[e + 2], w = Q[e + 3], a = B.sc[b * 3], d = B.sc[b * 3 + 1], f = B.sc[b * 3 + 2], o = r + b * 12, jx = bj[b][0], jy = bj[b][1], jz = bj[b][2];
            const m0 = (1 - 2 * (y * y + z * z)) * a, m1 = 2 * (x * y - z * w) * d, m2 = 2 * (x * z + y * w) * f, m4 = 2 * (x * y + z * w) * a, m5 = (1 - 2 * (x * x + z * z)) * d, m6 = 2 * (y * z - x * w) * f, m8 = 2 * (x * z - y * w) * a, m9 = 2 * (y * z + x * w) * d, m10 = (1 - 2 * (x * x + y * y)) * f;
            const tx = J[b * 3] - (m0 * jx + m1 * jy + m2 * jz), ty = J[b * 3 + 1] - (m4 * jx + m5 * jy + m6 * jz), tz = J[b * 3 + 2] - (m8 * jx + m9 * jy + m10 * jz);
            R[o] = c * m0 + s * m8; R[o + 1] = c * m1 + s * m9; R[o + 2] = c * m2 + s * m10; R[o + 3] = c * tx + s * tz + X; R[o + 4] = m4; R[o + 5] = m5; R[o + 6] = m6; R[o + 7] = ty + Y; R[o + 8] = -s * m0 + c * m8; R[o + 9] = -s * m1 + c * m9; R[o + 10] = -s * m2 + c * m10; R[o + 11] = -s * tx + c * tz + Z;
        }
        for (let b = 0, V = this.pose.X; b < NX - NB; b++) {          // (the cloth + what hangs from a hand: moves.js › cloth has them ready)
            const i = b * 12, o = r + (NB + b) * 12; for (let k = 0; k < 4; k++) { const x = V[i + k], z = V[i + 8 + k]; R[o + k] = c * x + s * z; R[o + 4 + k] = V[i + 4 + k]; R[o + 8 + k] = -s * x + c * z; } R[o + 3] += X; R[o + 7] += Y; R[o + 11] += Z;
        }
        if (this.root) {          // (a tumble: the whole figure turned, rolled and squashed by a matrix of its own, instead of place + heading)
            const e = this.root.elements; for (let b = 0; b < NX; b++) { const o = r + b * 12; for (let k = 0; k < 4; k++) { const i = o + k, wx = R[i] - (k === 3 ? X : 0), wy = R[i + 4] - (k === 3 ? Y : 0), wz = R[i + 8] - (k === 3 ? Z : 0), x = c * wx - s * wz, z = s * wx + c * wz; R[i] = e[0] * x + e[4] * wy + e[8] * z + (k === 3 ? e[12] : 0); R[i + 4] = e[1] * x + e[5] * wy + e[9] * z + (k === 3 ? e[13] : 0); R[i + 8] = e[2] * x + e[6] * wy + e[10] * z + (k === 3 ? e[14] : 0); } }
        }
        const o = r + (NX * 3 + 5) * 4; R[o] = this.cells.torso; R[o + 1] = this.cells.skirt; R[o + 2] = this.eye || 0; R[o + 3] = this.lips || 0; R[o + 4] = this.cells.shoe; R[o + 5] = this.cells.hat;
    }
    /** A bone's place + turn in the street (for a thing held: a leash, a book). → m */
    boneMatrix(name, m = new THREE.Matrix4()) { const b = this.F.M.I[name], R = this.F.rows, o = (this.slot.i * WIDE + b * 3) * 4, j = this.F.M.joints[b]; m.set(R[o], R[o + 1], R[o + 2], R[o + 3], R[o + 4], R[o + 5], R[o + 6], R[o + 7], R[o + 8], R[o + 9], R[o + 10], R[o + 11], 0, 0, 0, 1); return m.multiply(new THREE.Matrix4().makeTranslation(j[0], j[1], j[2])); }
}
const CAPS = ["#a8483c", "#2f4a7a", "#3d5a45", "#33333d", "#b98a3a", "#7a7f88"];
/** a tichel's colours (and her shoes', her bag's) */ export const SCARVES = ["#7d3f5a", "#2f5d73", "#8a4b32", "#4a5a3c", "#5a3f6e", "#2c3352", "#a34a55", "#6b5a48"];
/** what goes over the ears */ const COVERS = new Set(["hairBob", "hairLong", "hairLulu", "snood"]);
const F_PART = (F, w) => F.M.parts.indexOf(w);
/** Whole outfits (today's people by their look → what they wear here). r = 0..1, a person's own number. */
export function outfit(look, r, c = {}) {
    const q = n => { const x = Math.sin(r * 917.3 + n * 71.7) * 43758.5; return x - Math.floor(x); }, skin = SKINS[Math.floor(q(1) * 3.99)], hair = c.hair || ["#3a2519", "#5b3825", "#241a17", "#7a4d2e", "#a5764a"][Math.floor(q(2) * 5)], top = c.top, bottom = c.bottom;
    const old = q(3) < 0.2, grey = "#cfc9c2";
    if (look === "woman") { const h = ["hairBob", "hairLong", "hairBob", "snood", "hairLong"][Math.floor(q(4) * 5)]; return { build: old ? "bubbe" : "woman", wear: ["torsoW", "skirt", h, ...(q(5) < 0.45 ? ["handbag"] : []), ...(h !== "snood" && q(6) < 0.18 ? ["ladyHat"] : []), ...(old || q(7) < 0.15 ? ["glasses"] : [])], cells: { torso: q(8) < 0.5 ? 3 : 2, skirt: q(9) < 0.5 ? 0 : 1, shoe: q(10) < 0.4 ? 0 : 1, hat: h === "snood" ? Math.floor(q(12) * 4) : 0 }, colors: { skin, hair: old && h !== "snood" ? grey : hair, top: top || "#c9607a", bottom: bottom || "#34435e", acc: SCARVES[Math.floor(q(11) * SCARVES.length)] } }; }
    if (look === "bochur") return { build: q(4) < 0.5 ? "thin" : "man", wear: ["torsoM", "trousers", "tails", "hairShort", "blackHat", ...(q(5) < 0.5 ? ["peyos"] : []), ...(q(6) < 0.35 ? ["beard"] : []), ...(q(7) < 0.5 ? ["glasses"] : [])], cells: { torso: 1, shoe: 1, hat: 0 }, colors: { skin, hair, top: "#2c2c36", bottom: "#24242c", acc: "#26242b" } };
    if (look === "kid") { const girl = q(4) < 0.45; return girl ? { build: "kid", wear: ["torsoW", "skirt", "hairLong"], cells: { torso: 2, skirt: 1, shoe: 0 }, colors: { skin, hair, top: top || "#f19bb0", bottom: bottom || "#5b6fae", acc: "#f4f0ea" } } : { build: "kid", wear: ["torsoM", "trousers", "hairShort", "kippah", ...(q(5) < 0.4 ? ["peyos"] : [])], cells: { torso: q(6) < 0.5 ? 0 : 2, shoe: 0 }, colors: { skin, hair, top: top || "#ffb03a", bottom: bottom || "#3e6bb0", acc: "#2f63a8" } }; }
    const b = q(4), hat = b < 0.55 ? "kippah" : b < 0.8 ? "cap" : "blackHat"; return { build: old ? "zeide" : q(5) < 0.25 ? "big" : "man", wear: ["torsoM", "trousers", "hairShort", hat, ...(old || q(6) < 0.4 ? ["beard"] : []), ...(q(7) < 0.3 ? ["glasses"] : [])], cells: { torso: hat === "blackHat" ? 1 : [0, 2, 1][Math.floor(q(8) * 3)], shoe: 1, hat: 0 }, colors: { skin, hair: old ? grey : hair, top: top || "#5f8f6f", bottom: bottom || "#3c4356", acc: hat === "cap" ? CAPS[Math.floor(q(9) * CAPS.length)] : hat === "blackHat" ? "#25232a" : ["#2b3f74", "#26242b", "#6b2f3a", "#33543f"][Math.floor(q(9) * 4)] } };
}
