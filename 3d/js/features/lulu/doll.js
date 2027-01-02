// features/lulu/doll.js — THE NEW LULU, DRAWN: head, hair and everything she wears put together into ONE skinned mesh with one material and one picture, so she is one draw
// (+ one in the shadow map) whatever she has on. Today's is eleven, a coat and a bag two or three more.
//   • a SHAPE (3d/blender/lulu/pieces.py → assets/lulu/<shape>.bin) = her corners in three levels (near, middle, far), in bits; loaded the first time somebody wears it.
//   • wear(look) picks the shapes and leaves out what a layer hides (nothing hidden is sent); the made-up geometry is shared by every Lulu dressed the same way, whatever the colours.
//   • her colours and her face live in the material (one per Lulu, all on one shader): changing a colour or blinking costs nothing.
import * as THREE from "three";
import { unpack } from "./unpack.js";
export const DIR = "assets/lulu/", STRIDE = { P: 8, N: 4, T: 4, C: 4, K: 4, J: 4, W: 4 };
const SHAPES = new Map(), WAIT = new Map(), GEO = new Map(), KEEP = 10;
/** One shape's file → its levels: typed arrays + { bit: [from, how many corners' numbers] } */
export function parseShape(buf) {
    const l = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, l))), at = 4 + l;
    return { name: h.name, lods: h.lods.map(d => { const n = d.n; let o = at + d.at; const take = (T, k) => { const a = new T(buf, o, n * k); o += a.byteLength; return a; }; const L = { n, bits: d.bits, P: take(Int16Array, 4), N: take(Int8Array, 4), T: take(Uint16Array, 2), C: take(Uint8Array, 4), K: take(Uint8Array, 4), J: take(Uint8Array, 4), W: take(Uint8Array, 4) }; L.I = new Uint16Array(buf, o, d.i); return L; }) };
}
/** level 0 = near (a file of its own, fetched the first time she is seen close up), 1 = middle, 2 = far */
const file = (s, l) => (l ? s : s + ".near");
/** Shapes made on the spot, over what she has on (features/jewels: "jw:<set>"): prefix → { ready(), load() → promise, make(name, parts, level, levelOf) → a level's arrays } */
export const MAKERS = new Map(), maker = s => { const i = s.indexOf(":"); return i > 0 ? MAKERS.get(s.slice(0, i)) : undefined; };
export const has = (s, l = 1) => { const m = maker(s); return m ? m.ready() : SHAPES.has(file(s, l)); };
export function loadShape(s, l = 1) {
    if (maker(s)) return Promise.resolve(maker(s).load()).catch(e => console.warn("[lulu]", s, e));          /* (she is never left undressed for it) */ const f = file(s, l); if (SHAPES.has(f)) return Promise.resolve(SHAPES.get(f));
    if (!WAIT.has(f)) WAIT.set(f, fetch(DIR + f + ".bin").then(r => { if (!r.ok) throw new Error(f + " " + r.status); return r.arrayBuffer(); }).then(unpack).then(b => { const x = parseShape(b); SHAPES.set(f, x); return x; }).finally(() => WAIT.delete(f)));
    return WAIT.get(f);
}
export const loadShapes = (l, level = 1) => Promise.all(l.map(s => loadShape(s, level)));
/** A shape made on the device (a job's uniform): corners [{ p, n, c: linear colour, w: [[bone, weight]] }] + their numbers; the same at every level. */
export function addShape(s, V, I, info = {}) {
    const n = V.length, L = { n, bits: { all: [0, I.length] }, P: new Int16Array(n * 4), N: new Int8Array(n * 4), T: new Uint16Array(n * 2), C: new Uint8Array(n * 4), K: new Uint8Array(n * 4), J: new Uint8Array(n * 4), W: new Uint8Array(n * 4), I: Uint16Array.from(I) }, uv = [992 / 1024 * 65535, 288 / 1024 * 65535];
    V.forEach((v, i) => { for (let e = 0; e < 3; e++) { L.P[i * 4 + e] = Math.round(v.p[e] / 2.5 * 32767); L.N[i * 4 + e] = Math.round(v.n[e] * 127); L.C[i * 4 + e] = Math.round(Math.sqrt(v.c[e]) * 255); } L.C[i * 4 + 3] = 255; L.K[i * 4 + 2] = 90; L.T.set(uv, i * 2); let left = 255; v.w.forEach(([b, k], e) => { const q = e === v.w.length - 1 ? left : Math.min(left, Math.round(k * 255)); L.J[i * 4 + e] = b; L.W[i * 4 + e] = q; left -= q; }); });
    const x = { name: s, lods: [L, L] }; SHAPES.set(s, x); SHAPES.set(s + ".near", x); addShape.info[s] = info;
}
addShape.info = {};
/** a level's arrays as attributes the material below reads (a piece of jewelry on today's Lulu: features/jewels/worn.js) */
export function geometryOf(L) { const P = new Float32Array(L.n * 3), geo = new THREE.BufferGeometry(), at = (k, a, s, z) => geo.setAttribute(k, new THREE.BufferAttribute(a, s, z)); for (let i = 0; i < L.n; i++) for (let e = 0; e < 3; e++) P[i * 3 + e] = L.P[i * 4 + e] * 2.5 / 32767; at("position", P, 3, false); at("normal", L.N, 4, true); at("uv", L.T, 2, true); at("luTint", L.C, 4, true); at("luKind", L.K, 4, false); at("skinIndex", L.J, 4, false); at("skinWeight", L.W, 4, true); geo.setIndex(new THREE.BufferAttribute(L.I, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.3); return geo; }
const levelOf = (s, l) => (l ? SHAPES.get(s).lods[l - 1] : SHAPES.get(s + ".near").lods[0]);
let uses = 0;
/** Does nobody wear this any more? (The dolls are only looked at, not held: one that somebody took off the scene without a word, a whole Lulu with her bones, goes by herself.) */
const idle = g => { for (const r of g.users) if (!r.deref()) g.users.delete(r); return !g.users.size; };
/** parts [[shape, hidden bits]] at a level → { geo, users } (shared) */
function madeUp(parts, lod) {
    const key = lod + "|" + parts.map(([s, h]) => s + (h.length ? "-" + h.join("-") : "")).join("+"); let g = GEO.get(key); if (g) { g.at = ++uses; return g; }
    const runs = []; let n = 0, i = 0;
    for (const [s, hide] of parts) {
        const M = maker(s), L = M ? M.make(s, parts, lod, levelOf) : levelOf(s, lod), map = new Int32Array(L.n).fill(-1), from = []; const idx = [];
        for (const [b, [a, c]] of Object.entries(L.bits)) if (!hide.includes(b)) for (let k = a; k < a + c; k++) { const v = L.I[k]; if (map[v] < 0) { map[v] = n + from.length; from.push(v); } idx.push(map[v]); }
        runs.push([L, from, idx, n, hide.includes("skirttop") && !hide.includes("skirt"), hide.includes("tuck"), hide.includes("slimmer") ? 0.23 : hide.includes("slimtop") ? 0.13 : 0, hide.includes("legin"), hide.includes("flarein"), hide.includes("tuckin")]); n += from.length; i += idx.length;
    }
    const P = new Float32Array(n * 3), N = new Int8Array(n * 4), T = new Uint16Array(n * 2), C = new Uint8Array(n * 4), K = new Uint8Array(n * 4), J = new Uint8Array(n * 4), W = new Uint8Array(n * 4), I = new Uint16Array(i); let q = 0;
    for (const [L, from, idx, o, under, tuck, slim, legin, flarein, tuckin] of runs) {
        from.forEach((v, k) => { const d = o + k; for (let e = 0; e < 3; e++) P[d * 3 + e] = L.P[v * 4 + e] * 2.5 / 32767; if (under && P[d * 3 + 1] > 0.385 && P[d * 3 + 1] < 0.93) { P[d * 3] *= 0.8; P[d * 3 + 1] += 0.05; P[d * 3 + 2] *= 0.8; }          /* (a skirt under a coat begins well inside it, above the coat's lining: its cut edge never shows, however high a heel goes) */ if (tuck) { const q = 1 - 0.24 * Math.min(1, Math.max(0, (P[d * 3 + 1] - 0.665) / 0.135)); P[d * 3] *= q; P[d * 3 + 2] *= q; }          /* ("flarein": a gown's wide skirt comes out from under a coat's hem, not through it) */ if (flarein && P[d * 3 + 1] <= 0.46) { const q = 0.68 + 0.32 * Math.min(1, Math.max(0, (0.36 - P[d * 3 + 1]) / 0.2)); P[d * 3] *= q; P[d * 3 + 2] *= q; }          /* ("legin": wide trousers inside a long coat keep close to her knees) */ if (legin) { const y = P[d * 3 + 1], q = 1 - 0.42 * Math.min(1, Math.max(0, (y - 0.3) / 0.12)), x = P[d * 3] < 0 ? -0.095 : 0.095; P[d * 3] = x + (P[d * 3] - x) * q; P[d * 3 + 2] *= q; }          /* ("slimtop": a thick top under a jacket is drawn in at the chest and the back) */ if (slim) { const y = P[d * 3 + 1], q = 1 - slim * (slim > 0.2 ? 1 : Math.min(1, Math.max(0, (y - 0.87) / 0.06))) * Math.min(1, Math.max(0, (1.35 - y) / 0.05)); P[d * 3] *= q; P[d * 3 + 2] *= q; }          /* ("tuckin": the hips of trousers lie closer under the hem of a sweater or a short jacket, so no step pushes them through it) */ if (tuckin) { const y = P[d * 3 + 1], q = 1 - 0.1 * Math.min(1, Math.max(0, (y - 0.78) / 0.07)) * Math.min(1, Math.max(0, (0.95 - y) / 0.04)); P[d * 3] *= q; P[d * 3 + 2] *= q; }          /* ("tuck", under a jacket: from its hem up a skirt lies closer to her, so no knee pushes it through the jacket) */ T[d * 2] = L.T[v * 2]; T[d * 2 + 1] = L.T[v * 2 + 1]; for (let e = 0; e < 4; e++) { N[d * 4 + e] = L.N[v * 4 + e]; C[d * 4 + e] = L.C[v * 4 + e]; K[d * 4 + e] = L.K[v * 4 + e]; J[d * 4 + e] = L.J[v * 4 + e]; W[d * 4 + e] = L.W[v * 4 + e]; } });
        I.set(idx, q); q += idx.length;
    }
    const geo = new THREE.BufferGeometry(), at = (k, a, s, z) => geo.setAttribute(k, new THREE.BufferAttribute(a, s, z));
    at("position", P, 3, false); at("normal", N, 4, true); at("uv", T, 2, true); at("luTint", C, 4, true); at("luKind", K, 4, false); at("skinIndex", J, 4, false); at("skinWeight", W, 4, true); geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.3);
    g = { key, geo, users: new Set(), at: ++uses }; GEO.set(key, g);
    if (GEO.size > KEEP) for (const x of [...GEO.values()].filter(x => x !== g && idle(x)).sort((a, b) => a.at - b.at).slice(0, GEO.size - KEEP)) { x.geo.dispose(); GEO.delete(x.key); }
    return g;
}
// ── the one material ──
const EYES = [0, 640, 200, 112], MOUTH = [0, 752, 96, 80], NOTHING = [1012, 696], f = (...v) => v.map(x => (x / 1024).toFixed(6)).join(", ");
/** the lamp of every cloth: gloss = a tight light (silk, leather, patent), fuzz = a soft edge that catches it (velour, wool), metal = a little sky and floor of its own (rooms have no reflections) */
export function material(map, soft = false) {
    const m = soft ? new THREE.MeshLambertMaterial({ map }) : new THREE.MeshStandardMaterial({ map, roughness: 0.9, metalness: 0 }); m.name = "Lulu"; const U = m.userData.U = { luPal: { value: Array.from({ length: 9 }, () => new THREE.Color(1, 1, 1)) }, luFace: { value: new THREE.Vector2(0, 0) } };
    m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
attribute vec4 luTint; attribute vec4 luKind; uniform vec3 luPal[9]; uniform vec2 luFace; varying vec4 vLu; varying vec3 vLf; varying vec2 vLo;`)
            .replace("#include <uv_vertex>", `#include <uv_vertex>
{ int s = int(luKind.x + 0.5), k = int(luKind.y + 0.5); bool face = k == 1 || k == 2; vLu = vec4((face ? vec3(1.0) : luTint.rgb * luTint.rgb) * (s > 0 ? luPal[s] : vec3(1.0)), luTint.a); vLf = vec3(luKind.zw / 255.0, k == 3 ? 1.0 : k == 4 ? 2.0 : k == 5 ? 3.0 : k == 6 ? 4.0 : 0.0);
  vLo = luFace.x < -0.5 ? vec2(${f(...NOTHING)}) : k == 1 ? (vec2(${f(EYES[0], EYES[1])}) + (luTint.xy * vec2(${EYES[2]}.0, ${EYES[3]}.0) + vec2(luFace.x * ${EYES[2]}.0, 0.0)) / 1024.0) : k == 2 ? (vec2(${f(MOUTH[0], MOUTH[1])}) + (luTint.xy * vec2(${MOUTH[2]}.0, ${MOUTH[3]}.0) + vec2(luFace.y * ${MOUTH[2]}.0, 0.0)) / 1024.0) : vec2(${f(...NOTHING)}); }`);
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vLu; varying vec3 vLf; varying vec2 vLo;")
            .replace("#include <map_fragment>", `vec4 luT = texture2D(map, vMapUv), luO = texture2D(map, vLo); diffuseColor.rgb = mix(luT.rgb * mix(vec3(1.0), vLu.rgb, luT.a), luO.rgb, luO.a) * mix(vec3(0.46, 0.34, 0.40), vec3(1.0), vLu.a);`)
            .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.94, 0.24, vLf.x);")
            .replace("#include <opaque_fragment>", `{ float nv = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); vec3 d = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
  outgoingLight += d * vLf.y * (1.5 * pow(1.0 - nv, 2.4) - 0.16);
  if (vLf.z > 3.5) { float hi = pow(clamp(dot(normal, normalize(vec3(-0.35, 0.55, 0.75))), 0.0, 1.0), 22.0); outgoingLight = d * (0.92 + 0.30 * nv) + d * vec3(0.10, 0.02, 0.06) * pow(1.0 - nv, 1.6) * 3.0 + vec3(0.55) * hi * min(1.0, dot(d, vec3(0.6))); }          // a pearl: soft all the way round, one small window of light in it
  else if (vLf.z > 2.5) {          // a cut stone (features/jewels): every facet throws back another piece of the room, so they flash one after another as she or the lens moves
    vec3 v = normalize(vViewPosition), r = reflect(-v, normal), q = refract(-v, normal, 0.62); float a = dot(q, vec3(13.1, 17.7, 9.3)), b = dot(r, vec3(9.7, -12.3, 15.1)), l = dot(d, vec3(0.333)) / max(0.06, dot(diffuseColor.rgb, vec3(0.333)));
    float in1 = 0.5 + 0.5 * sin(a), fl = pow(0.5 + 0.5 * sin(b + a * 0.7), 6.0), sky = smoothstep(0.30, 0.85, r.y); vec3 fire = 0.5 + 0.5 * cos(b * 1.7 + vec3(0.0, 2.1, 4.2)), body = diffuseColor.rgb;
    outgoingLight = min(1.5, l) * (body * (0.16 + 1.45 * in1 * in1) + body * body * 0.30 + mix(vec3(1.0), fire, 0.45) * mix(min(vec3(1.0), body * 2.2 + 0.12), vec3(1.0), 0.35) * (2.8 * fl + 0.45 * sky) + 0.10 * pow(1.0 - nv, 3.0)); }
  else if (vLf.z > 1.5) outgoingLight = max(outgoingLight, diffuseColor.rgb * 0.95); else if (vLf.z > 0.5) { vec3 r = reflect(-normalize(vViewPosition), normal); float y = r.y + 0.25 * r.x; outgoingLight += d * (1.5 * smoothstep(0.15, 0.75, y) - 0.45 * smoothstep(0.1, -0.35, y) + 0.5 * smoothstep(-0.45, -0.9, y)); } }
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => "lulu1" + (soft ? "s" : ""); return m;
}
/** One Lulu: mesh = the skinned mesh of base.glb's skeleton. */
export class Doll {
    constructor(mesh, map, soft = false) { this.mesh = mesh; mesh.material = material(map, soft); this.U = mesh.material.userData.U; this.level = 1; this.g = null; this.look = null; this.n = 0; this.ref = typeof WeakRef === "function" ? new WeakRef(this) : { deref: () => this }; /* (very old phones haven't got it: there it's held, as it always was) */ }
    /** Dress her (lookOf's answer). Shapes still on their way: she keeps what she has on until they are here. → a promise when she's dressed */
    wear(look) {
        const t = ++this.n, need = look.parts.map(p => p[0]).filter(s => !has(s, this.level)), l = this.level, go = () => { if (t !== this.n) return; this.look = look; look.pal.forEach((c, i) => this.U.luPal.value[i + 1].set(c)); this.make(); };
        if (!need.length) { go(); return Promise.resolve(); } return loadShapes(need, l).then(go);
    }
    make() { const g = madeUp(this.look.parts, this.level); if (g === this.g) return; if (this.g) this.g.users.delete(this.ref); g.users.add(this.ref); this.g = g; this.mesh.geometry = this.clay ? this.clay(g.geo) : g.geo; }
    /** (features/drlulu: a face somebody made. fn(the shared geometry) → her own, every time she's drawn from another one; null = her own face again) */
    own(fn) { this.clay = fn; if (this.g) this.mesh.geometry = fn ? fn(this.g.geo) : this.g.geo; }
    /** Nearer or farther. The close-up shapes are fetched when first asked for: until then the middle ones. */
    lod(l) {
        if (l === this.level) return; const L = this.look; if (!L) { this.level = l; return; } const need = L.parts.map(p => p[0]).filter(s => !has(s, l));
        if (!need.length) { this.level = l; this.make(); } else if (this.asked !== L) { this.asked = L; loadShapes(need, l).catch(e => console.warn("[lulu] close up", e)); }
    }
    face(eyes, mouth) { this.U.luFace.value.set(eyes, mouth); }
    free() { this.n++; if (this.g) this.g.users.delete(this.ref); this.g = null; this.mesh.material.dispose(); }
}
export const DEBUG = { SHAPES, GEO };
