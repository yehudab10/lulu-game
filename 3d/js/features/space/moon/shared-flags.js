// features/space/moon/shared-flags.js: 🏳️ everybody's flag: a tablecloth on a mop handle, with a wire in the hem because nothing blows up there. One draw for all of them (their shadows: shared-shade.js); the pattern is worked out in the shader.
// Who planted it is written small over the nearest one. The sun bleaches them: after a year or so a flag is pale, and still there. And the sign of whoever was first.
import * as THREE from "three";
import { paint } from "../orbit/room.js";
import { Parts } from "../site/parts.js";
import { CLOTH } from "./there-data.js";
import { SIGN } from "./shared-rules.js";
import { Cut } from "./shared-shade.js";

const W = 1.16, H = 0.80, TOP = 2.02, PAT = { check: 0, dots: 1, vine: 2, stripe: 3 }, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler();
const HEAD = `varying vec3 vCl; varying vec3 vLk; uniform vec3 uCA[8], uCB[8]; uniform float uCP[8];
float aa(float d, float w) { return smoothstep(-w, w, d); }
vec4 cloth(vec2 q, float id, float edge) {
    int i = int(id + 0.5); vec3 a = uCA[i], b = uCB[i]; float p = uCP[i], w = max(0.004, max(fwidth(q.x), fwidth(q.y)) * 0.7), far = smoothstep(0.03, 0.09, w); vec3 c;
    if (p < 0.5) { vec2 g = abs(fract(q / 0.232) - 0.5) - 0.25; vec2 k = vec2(aa(g.x, w / 0.232), aa(g.y, w / 0.232)); c = mix(b, a, mix((k.x + k.y) * 0.5, 0.5, far)); }
    else if (p < 1.5) { vec2 t = q / 0.20; t.x += 0.5 * mod(floor(t.y), 2.0); vec2 f = fract(t) - 0.5; f = mat2(0.8, 0.6, -0.6, 0.8) * f; float d = length(f * vec2(1.0, 1.55)) - 0.30; c = mix(b, a, mix(aa(d, w / 0.2), 0.7, far)); }
    else if (p < 2.5) { float y = q.y + 0.05 * sin(q.x * 13.0), r = abs(fract(y / 0.26) - 0.5) * 0.26 - 0.010; vec2 t = vec2(q.x / 0.121, y / 0.26); vec2 f = (fract(t) - 0.5) * vec2(0.121, 0.26); float l = length(vec2(f.x * 0.8 + abs(f.y) * 0.3, abs(f.y) - 0.045)) - 0.026; c = mix(b * 0.86, a, mix(min(aa(r, w), aa(l, w)), 0.85, far)); }
    else { float g = abs(fract(q.x / 0.232) - 0.5) - 0.25; c = mix(b, a, mix(aa(g, w / 0.232), 0.5, far)); }
    // the hem, below and on the free side
    float d = min(q.y, ${W.toFixed(2)} - q.x), al = q.y < ${W.toFixed(2)} - q.x ? q.x : q.y, on = 1.0; int e = int(edge + 0.5); float o = 0.055;
    if (e == 0) c = mix(c, a * 0.78, 1.0 - aa(abs(d - 0.030) - 0.011, w));
    else if (e == 1) { float s = abs(fract(al / 0.09) - 0.5) * 0.09, r = length(vec2(s, d - o)) ; on = aa(d - o, w) + (1.0 - aa(r - 0.043, w)); c = mix(vec3(0.95, 0.93, 0.88), c, aa(d - o - 0.012, w)); if (r < 0.014) on = 0.0; }
    else if (e == 2) { float z = abs(fract(al / 0.10) - 0.5) * 2.0; on = aa(d - o * z, w); c = mix(b * 0.92, c, aa(d - o * z - 0.018, w)); }
    else { float t = abs(fract(al / 0.032) - 0.5) * 2.0; on = max(aa(d - o, w), 1.0 - aa(t - 0.55, 0.2)); c = mix(b * 0.9, c, aa(d - o, w)); }
    return vec4(c, on);
}`;
const COLS = (k, n = 8) => Array.from({ length: n }, (_, i) => new THREE.Color(CLOTH[i % CLOTH.length][k]));
/** The cloth's own material: `lit` = the ground's light (G.L). Shapes that wear it have aCl (metres along, metres up, 1) and an instance attribute aLk (cloth, hem, pale 0..1) */
function clothMat(lit) {
    const u = { uCA: { value: COLS(1) }, uCB: { value: COLS(2) }, uCP: { value: Array.from({ length: 8 }, (_, i) => PAT[CLOTH[i % CLOTH.length][3]] ?? 0) } }, m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aCl, aLk; varying vec3 vCl, vLk;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCl = aCl; vLk = aLk;"); };
    // (thin cloth: some of the sun comes through to the side that is turned away)
    const p = paint(lit, { id: "flag", uniforms: u, head: HEAD, mat: { side: THREE.DoubleSide }, body: `if (vCl.z > 0.5) { vec4 c = cloth(vCl.xy, vLk.x, vLk.y); if (c.a < 0.5) discard; diffuseColor.rgb = 0.52 * mix(c.rgb, vec3(0.86, 0.83, 0.77) * (0.45 + 0.55 * dot(c.rgb, vec3(0.3, 0.6, 0.1))), vLk.z * 0.72); if (dot(rn, uRSun) < 0.0) totalEmissiveRadiance += diffuseColor.rgb * uRSunC * -dot(rn, uRSun) * 0.30; }` });
    const was = p.onBeforeCompile; p.onBeforeCompile = function (s, r) { was.call(p, s, r); m.onBeforeCompile(s); }; m.dispose(); return p;
}
/** The cloth's folds: metres out of its plane, u along, v down */
const wave = (u, v) => 0.045 * Math.sin(u * 7.2) * (0.35 + 0.65 * u) + 0.030 * Math.abs(Math.sin(u * Math.PI * 1.5 + 0.4)) * v - 0.05 * v * v * u;
function shape(tier) {
    const P = new Parts(), wood = "#C99A5B", few = tier === "low", rod = (x0, y0, x1, y1, w, c) => P.beam([x0, y0, 0], [x1, y1, 0], w, c, { round: few ? 3 : 5 }); rod(0, 0, 0, TOP + 0.10, 0.042, wood); rod(0, TOP - 0.01, W + 0.02, TOP - 0.01, 0.022, "#AEB6BD"); P.add(new THREE.OctahedronGeometry(0.044), "#D8432E", { y: TOP + 0.11 }); if (!few) P.add(new THREE.ConeGeometry(0.13, 0.06, 7, 1, true), "#8F8B85", { y: 0.03 });
    const a = P.build(); const n = a.attributes.position.count; a.setAttribute("aCl", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    // the cloth: creased from the basket, never moving. Two folds down, one across, a wave in it that somebody bent into the wire
    const nx = few ? 5 : 9, ny = few ? 2 : 3, g = new THREE.PlaneGeometry(W, H, nx, ny); g.translate(W / 2 + 0.012, TOP - 0.02 - H / 2, 0); const p = g.attributes.position, cl = new Float32Array(p.count * 3), c = new Float32Array(p.count * 3).fill(1), f = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) - 0.012, y = p.getY(i) - (TOP - 0.02 - H), u = x / W, v = 1 - y / H; p.setZ(i, wave(u, v)); p.setY(i, p.getY(i) - 0.02 * u * (1 - v * 0.5)); cl.set([x, y, 1], i * 3); } g.computeVertexNormals();
    g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.setAttribute("aFx", new THREE.BufferAttribute(f, 2)); g.setAttribute("aCl", new THREE.BufferAttribute(cl, 3)); g.deleteAttribute("uv");
    const o = new THREE.BufferGeometry(); for (const k of ["position", "normal", "color", "aFx", "aCl"]) { const A = a.attributes[k], B = g.attributes[k], z = new Float32Array(A.array.length + B.array.length); z.set(A.array); z.set(B.array, A.array.length); o.setAttribute(k, new THREE.BufferAttribute(z, A.itemSize)); } o.setIndex([...a.index.array, ...Array.from(g.index.array, i => i + n)]); a.dispose(); g.dispose(); return o;
}
/** How pale: t = when it was planted (ms), now likewise */
export const pale = (t, now) => (Number.isFinite(t) && t > 0 ? 1 - Math.exp(-Math.max(0, now - t) / 86400000 / 150) : 0);
const plant = (G, f, out) => { _e.set(0.025 * Math.sin(f.x * 3), f.yaw, 0.03 * Math.cos(f.z * 5)); return out.compose(_p.set(f.x, G.h(f.x, f.z) - 0.02, f.z), _q.setFromEuler(_e), _s); };
/** Many of them: set([{ cloth, edge, x, z, yaw, t }], now) ; → { set, mesh, dispose } */
export function flagField(G, tier, max, shade) {
    const g = shape(tier), lk = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3), m = clothMat(G.L); g.setAttribute("aLk", lk); const mesh = new THREE.InstancedMesh(g, m, max); Object.assign(mesh, { name: "Moon_flags", count: 0, frustumCulled: false, visible: false }); G.obj.add(mesh);
    // its shadow: the pole from its foot on, the cloth with its folds and its hem
    const S = shade.S, cut = f => { const C = new Cut(), M = plant(G, f, new THREE.Matrix4()), v = (x, y, z) => _p.set(x, y, z).applyMatrix4(M).toArray(), nx = tier === "low" ? 4 : 6, ny = tier === "low" ? 1 : 2; C.strip(v(0, 0, 0), v(0, TOP + 0.12, 0), 0.075, S, tier === "low" ? 4 : 6); C.strip(v(0, TOP - 0.01, 0), v(W, TOP - 0.01, 0), 0.05, S, tier === "low" ? 2 : 3); const b = C.p.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = i / nx * W, y = j / ny * H, q = v(x + 0.012, TOP - 0.02 - H + y, wave(x / W, 1 - y / H)); C.v(q[0], q[1], q[2], [x, y, f.edge]); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i, c = a + nx + 1; C.i.push(a, a + 1, c, c, a + 1, c + 1); } return C.down(G, S); };
    return { mesh, tris: g.index.count / 3, set(L, now) { const c = Math.min(max, L.length); for (let i = 0; i < c; i++) { const f = L[i]; mesh.setMatrixAt(i, plant(G, f, _m)); lk.setXYZ(i, f.cloth, f.edge, pale(f.t, now)); } mesh.count = c; mesh.visible = c > 0; mesh.instanceMatrix.needsUpdate = lk.needsUpdate = true; shade.set("flags", L.slice(0, c).filter(f => shade.sunny(f.x, f.z)).map(f => ({ key: "f" + [f.x.toFixed(2), f.z.toFixed(2), f.yaw.toFixed(2), f.edge].join(":"), make: () => cut(f) }))); }, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); mesh.dispose(); } };
}
/** One flag by itself, to hold and to plant (there.js): the same shape, the same cloth, 0,0,0 = where the handle goes into the ground */
export function oneFlag(G, cloth, edge, tier = "medium") { const g = shape(tier); g.setAttribute("aLk", new THREE.InstancedBufferAttribute(new Float32Array([cloth, edge, 0]), 3)); const m = clothMat(G.L), o = new THREE.InstancedMesh(g, m, 1); o.setMatrixAt(0, _m.identity()); o.frustumCulled = false; o.name = "Moon_flag"; return { obj: o, dispose() { o.removeFromParent(); g.dispose(); m.dispose(); o.dispose(); } }; }

/** The board of whoever was first: two poles from a crate, letters by hand, all one draw (the wood takes its color from a white strip under the letters). name "" = nobody's any more */
export function firstSign(G, name, real = true) {
    const P = new Parts(); for (const s of [-1, 1]) P.beam([s * 0.46, -0.1, 0], [s * 0.44, 0.92, 0], 0.055, "#A9793F"); P.slab(0, 1.02, 0.03, 1.24, 0.66, 0.045, "#D9B27A", { rz: 0.025 }); P.slab(0, 1.02, 0.0, 1.30, 0.72, 0.03, "#8A5F30", { rz: 0.025 }); P.add(new THREE.PlaneGeometry(1.20, 0.62), "#fff", { y: 1.02, z: 0.056, rz: 0.025 });
    const g = P.build(), uv = new Float32Array(g.attributes.position.count * 2), V = 16 / 288, o = new THREE.Group(); for (let i = 0; i < uv.length; i += 2) { uv[i] = 0.5; uv[i + 1] = V / 2; } uv.set([0, 1, 1, 1, 0, V, 1, V], uv.length - 8); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); o.name = "Moon_first";
    const c = document.createElement("canvas"); c.width = 512; c.height = 288; const x = c.getContext("2d"), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; x.fillStyle = "#fff"; x.fillRect(0, 272, 512, 16); x.fillStyle = "#E3BE88"; x.fillRect(0, 0, 512, 272); x.strokeStyle = "rgba(120,78,34,.28)"; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, 18 + i * 31); x.bezierCurveTo(150, 8 + i * 31, 330, 34 + i * 31, 512, 14 + i * 31); x.stroke(); }
    x.fillStyle = "#3A2413"; x.textAlign = "center"; x.textBaseline = "middle"; const line = (s, y, px, w = 700) => { let k = px; do { x.font = `${w} ${k}px Fredoka, Arial, sans-serif`; k -= 2; } while (x.measureText(s).width > 470 && k > 18); x.fillText(s, 256, y); };
    line("FIRST ONE HERE", 52, 46); if (name) { x.fillStyle = "#B4311F"; line(name, 134, 74); x.fillStyle = "#3A2413"; line("Looked around. Asked for kugel.", 218, 32, 500); } else { line("Somebody.", 134, 66); line("Didn't leave a name.", 218, 32, 500); }
    const m = paint(G.L, { id: "signface", mat: { map: t } }), b = new THREE.Mesh(g, m); o.add(b);
    o.position.set(SIGN.x, G.h(SIGN.x, SIGN.z), SIGN.z); o.rotation.y = SIGN.yaw; G.obj.add(o); if (real) G.cast(b, "still"); return { obj: o, name, dispose() { if (real) G.cast(b, false); o.removeFromParent(); g.dispose(); m.dispose(); t.dispose(); } };
}
