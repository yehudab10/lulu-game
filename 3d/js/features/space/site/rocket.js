// features/space/site/rocket.js: 🚀 THE LONG SCHLEP: the booster (the Shlepper) and the capsule (the Kneidel). A teapot that got into college: round, cream, tomato and teal, a checkered belt,
// a spout the steam comes out of, a handle for the crane, a knob on the lid. Built in code, a handful of draws, usable in any scene (the pad, the hangar, space). No game state in here.
//
//   makeShip({ tier, paint }) → { obj (origin = the pad's top, y up; the hatch looks to +x, the big window to +z), booster, capsule (groups; capsule's origin = its middle), flame(k, t, o), legs(k), hatch(k 0..1), vent(k, t), dispose() }
//   and: far(on) one draw instead of all of it · night(k) lit windows · heat(k) the fire's light on its own belly · fog(k) how much of the haze it takes (0 = none, high up) · tris · CAPSULE: where its windows and its hatch are
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PAINT, SHIP } from "../data.js";
import { fire, glow, puffs } from "./fx.js";
import { badge, canvas, logo, words } from "./art.js";

const _g = new THREE.Color(), _h = new THREE.Color(), GLASS = (x, y, z, i, n) => { const k = i ? Math.sin((i - 1) / (n - 2) * Math.PI * 2) : 0; return "#" + _g.set(k > 0 ? "#7FB4CA" : "#1B3240").lerp(_h.set("#3A6076"), 1 - Math.abs(k)).getHexString(); };          // (a pane: the sky in its upper half)
const TAU = Math.PI * 2, STEEL = "#B9C1C6", DARK = "#2B3036", BRASS = "#D9A441";
/** Where things are on the Kneidel, seen from its own middle: angle round it (0 = +z, toward the road; +90° = +x, the tower), height, size. B's inside is cut to these. */
export const CAPSULE = { r: SHIP.capsuleR, hatch: { a: Math.PI / 2, y: SHIP.hatchY + 0.25 - SHIP.capsuleY, w: 1.3, h: 1.9 }, windows: [{ a: 0, y: 0.35, r: 0.98 }, { a: -Math.PI / 2, y: 0.4, r: 0.66 }, { a: Math.PI, y: 0.35, r: 0.98 }, { a: Math.PI / 4, y: 0.85, r: 0.42 }, { a: -Math.PI / 4, y: 0.85, r: 0.42 }, { a: Math.PI * 0.75, y: 0.85, r: 0.42 }, { a: -Math.PI * 0.75, y: 0.85, r: 0.42 }] };
/** Its side seen as a line: [y, r], from the skirt to the ring. The belly is what makes it a teapot. */
const LINE = [[1.55, 3.0], [2.1, 3.4], [3.2, 3.76], [5, 4.14], [7.5, 4.46], [10, 4.58], [13, 4.5], [16.5, 4.2], [19.5, 3.84], [22.5, 3.52], [25, 3.32], [26.6, 3.24]];
/** Hull radius at height y (smooth through LINE). */
export function hullR(y) {
    const L = LINE; if (y <= L[0][0]) return L[0][1]; for (let i = 0; i < L.length - 1; i++) if (y <= L[i + 1][0]) { const [y0, a] = L[i], [y1, b] = L[i + 1], h = y1 - y0, u = (y - y0) / h, m = k => { const p = L[Math.max(0, k - 1)], q = L[Math.min(L.length - 1, k + 1)]; return (q[1] - p[1]) / (q[0] - p[0]); }, m0 = m(i) * h, m1 = m(i + 1) * h, u2 = u * u, u3 = u2 * u; return a * (2 * u3 - 3 * u2 + 1) + m0 * (u3 - 2 * u2 + u) + b * (3 * u2 - 2 * u3) + m1 * (u3 - u2); } return L[L.length - 1][1];
}

// ── the bag of parts: every one with its color, how much it shines by itself (x: + = lit windows at night, − = hot metal under the fire) and how glossy it is (y) ──
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
class Parts {
    constructor() { this.l = []; }
    add(g, color, o = {}) {
        if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); }
        if (o.m) g.applyMatrix4(o.m); else { _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.order || "XYZ")), _s.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1)); g.applyMatrix4(_m); }
        const n = g.attributes.position.count, c = new Float32Array(n * 3), f = new Float32Array(n * 2), p = g.attributes.position; _c.set(typeof color === "function" ? "#fff" : color); for (let i = 0; i < n; i++) { if (typeof color === "function") _c.set(color(p.getX(i), p.getY(i), p.getZ(i), i, n)); c[i * 3] = _c.r; c[i * 3 + 1] = _c.g; c[i * 3 + 2] = _c.b; f[i * 2] = o.glow || 0; f[i * 2 + 1] = o.gloss ?? 0.6; }
        for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.setAttribute("aFx", new THREE.BufferAttribute(f, 2)); this.l.push(g); return this;
    }
    /** A round body from a line of [y, r]: cells with their own color, smooth to the eye. color(i up, j round, y) */
    round(line, seg, color, o = {}) {
        const pos = [], nor = [], col = [], idx = [], fx = []; for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < seg; j++) {
            const [y0, r0] = line[i], [y1, r1] = line[i + 1], a0 = j / seg * TAU, a1 = (j + 1) / seg * TAU, sl = k => { const p = line[Math.max(0, k - 1)], q = line[Math.min(line.length - 1, k + 1)], dy = q[0] - p[0], dr = q[1] - p[1], L = Math.hypot(dy, dr) || 1; return [dy / L, -dr / L]; }, N0 = o.crisp ? null : sl(i), N1 = o.crisp ? null : sl(i + 1), F = (() => { const dy = y1 - y0, dr = r1 - r0, L = Math.hypot(dy, dr) || 1; return [dy / L, -dr / L]; })();
            const b = pos.length / 3; for (const [y, r, a, m] of [[y0, r0, a0, N0], [y0, r0, a1, N0], [y1, r1, a1, N1], [y1, r1, a0, N1]]) { const q = m || F; pos.push(Math.sin(a) * r, y, Math.cos(a) * r); nor.push(Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]); } _c.set(typeof color === "function" ? color(i, j, (y0 + y1) / 2) : color); for (let k = 0; k < 4; k++) { col.push(_c.r, _c.g, _c.b); fx.push(o.glow || 0, o.gloss ?? 0.75); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
        }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("aFx", new THREE.Float32BufferAttribute(fx, 2)); g.setIndex(idx); if (o.m) g.applyMatrix4(o.m); this.l.push(g); return this;
    }
    build() { const l = this.l.map(g => { const a = g.index.array; if (!(a instanceof Uint32Array)) g.setIndex(new THREE.BufferAttribute(new Uint32Array(a), 1)); return g; }), out = mergeGeometries(l, false); for (const g of this.l) g.dispose(); this.l = []; out.computeBoundingSphere(); return out; }
}
/** A bent pipe through points, its thickness following r(u). */
function pipe(pts, r, n = 18, m = 10) {
    const C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(C, n, 1, m, false), p = g.attributes.position, N = g.attributes.normal; let k = 0; const o = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { C.getPointAt(i / n, o); const R = typeof r === "function" ? r(i / n) : r; for (let j = 0; j <= m; j++, k++) p.setXYZ(k, o.x + N.getX(k) * R, o.y + N.getY(k) * R, o.z + N.getZ(k) * R); } return g;
}
/** Put a flat thing (made facing +z) on the round side: angle a, height y, out at radius r, leaning with the hull. */
const onto = (a, y, r, lean = 0) => new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, y, r)).multiply(new THREE.Matrix4().makeRotationX(-lean));

/** The paint of the ship: enamel. One material a ship (its fire, its night and its haze are its own), one program for all of them. */
function enamel(o = {}) {
    const u = { uNight: { value: 0 }, uHeat: { value: 0 }, uHeatY: { value: 0 }, uFogK: { value: 0.75 }, uSky: { value: new THREE.Color("#cfe4f5") } }, m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.5, metalness: 0 }, o)); m.name = "SpaceShip"; m.userData.u = u;
    m.onBeforeCompile = s => {
        Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aFx; varying vec2 vFx; varying float vSy; uniform float uHeatY;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvFx = aFx; vSy = (modelMatrix * vec4(position, 1.0)).y - uHeatY;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vFx; varying float vSy; uniform float uNight, uHeat, uFogK; uniform vec3 uSky;")
            .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(0.85, 0.24, vFx.y);")
            .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
                { vec3 V0 = normalize(vViewPosition); float fr = pow(1.0 - clamp(dot(normal, V0), 0.0, 1.0), 4.0); vec3 up0 = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); totalEmissiveRadiance += uSky * fr * vFx.y * (0.16 + 0.22 * clamp(dot(normal, up0) + 0.4, 0.0, 1.0)) * (1.0 - 0.8 * uNight);
                  totalEmissiveRadiance += max(vFx.x, 0.0) * uNight * vec3(1.55, 1.02, 0.5) + max(vFx.x, 0.0) * (1.0 - uNight) * uSky * (0.1 + 0.5 * pow(clamp(dot(normal, up0) * 0.5 + 0.5, 0.0, 1.0), 3.0));
                  float dn = clamp(0.62 - dot(normal, up0) * 0.75, 0.0, 1.2); totalEmissiveRadiance += uHeat * (exp(-max(vSy, 0.0) / 6.5) * dn + max(-vFx.x, 0.0) * 1.6) * vec3(1.7, 0.62, 0.16) * mix(vec3(0.5), diffuseColor.rgb, 0.7); }`)
            .replace("#include <fog_fragment>", THREE.ShaderChunk.fog_fragment.replace("mix( gl_FragColor.rgb, fogColor, fogFactor )", "mix( gl_FragColor.rgb, fogColor, fogFactor * uFogK )"));
    };
    m.customProgramCacheKey = () => "spaceship" + (o.map ? "m" : ""); return m;
}

/** What is painted on her side, one small sheet for the whole ship. */
const SHEET = { name: [0, 0, 1024, 256], badge: [0, 256, 256, 256], knei: [256, 256, 512, 128], up: [256, 384, 256, 128], own: [512, 384, 512, 128] };
const sheet = (P, o) => canvas(1024, 512, g => {
    g.clearRect(0, 0, 1024, 512); logo(g, 512, 128, 178, P.ink, { w: 980, wood: "#8A5636", straw: P.mustard, band: P.tomato }); badge(g, 128, 384, 124, P); words(g, "THE KNEIDEL", 512, 322, 74, P.ink, 480); words(g, "THIS", 330, 420, 44, P.cream, 120, { wt: 700 }); words(g, "SIDE UP", 330, 466, 44, P.cream, 140, { wt: 700 }); g.fillStyle = P.cream; g.beginPath(); g.moveTo(440, 394); g.lineTo(484, 444); g.lineTo(396, 444); g.closePath(); g.fill(); g.fillRect(427, 440, 26, 54);
    if (o.name) words(g, o.name, 768, 448, 92, P.ink, 490);
}, { aniso: 8 });
/** A patch of that sheet, bent round the hull: middle at angle a, height y, w × h metres. */
function decal(k, a, y, w, h, rOf, out, n = 10) { const [X, Y, W, H] = SHEET[k], g = new THREE.PlaneGeometry(w, h, n, 4), p = g.attributes.position, U = g.attributes.uv, N = g.attributes.normal; for (let i = 0; i < p.count; i++) { const yy = y + p.getY(i), r = rOf(yy) + out, b = a + p.getX(i) / rOf(y); U.setXY(i, (X + 1 + U.getX(i) * (W - 2)) / 1024, 1 - (Y + H - 1 - U.getY(i) * (H - 2)) / 512); p.setXYZ(i, Math.sin(b) * r, yy, Math.cos(b) * r); const sl = (rOf(yy + 0.1) - rOf(yy - 0.1)) / 0.2; N.setXYZ(i, Math.sin(b), -sl, Math.cos(b)); } g.computeBoundingSphere(); const c = new Float32Array(p.count * 3).fill(1), f = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) f[i * 2 + 1] = 0.6; g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.setAttribute("aFx", new THREE.BufferAttribute(f, 2)); return g; }

const dense = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), sph = (R, y0, y1, n, k = 1) => dense(y0, y1, n).map(y => [y * k, Math.sqrt(Math.max(0, R * R - y * y))]);
const LEGN = 4, LEG = { r: 4.12, y: 4.4, len: 6.1, up: 0.1 };          // (folded: along the belly; out: its foot on the ground, 45° between the fins)
LEG.out = Math.acos(-(LEG.y - 0.16) / LEG.len);                           // (from straight up to where the foot is on the ground)

function boosterGeo(P, seg, lean = false) {
    const B = new Parts(), n = seg, ys = [...new Set([...dense(1.55, 4.6, lean ? 2 : 4), 4.95, ...dense(4.95, 13.7, lean ? 3 : 7), 13.7, 14.55, 15.4, 16.25, ...dense(16.25, 23.4, lean ? 2 : 5), 23.4, 24, ...dense(24, 26.6, lean ? 1 : 2)])].sort((a, b) => a - b), line = ys.map(y => [y, hullR(y)]);
    B.round(line, n, (i, j, y) => (y < 4.6 ? P.tomato : y < 4.95 ? P.mustard : y > 13.7 && y < 16.25 ? ((j >> 1) + (y > 14.55 ? 1 : 0) + (y > 15.4 ? 1 : 0)) % 2 ? P.cream : P.ink : y > 23.4 && y < 24 ? P.mustard : y >= 24 ? P.teal : P.cream), { gloss: 0.8 });
    // the ring the Kneidel sits in, the skirt's lip, thin brass lines
    B.round([[26.6, 3.24], [26.7, 3.5], [27.25, 3.5], [27.4, 3.3], [27.4, 1.2]], n, STEEL, { crisp: true, gloss: 0.5 }); B.round([[1.35, 2.2], [1.35, 3.02], [1.5, 3.1], [1.72, 3.1], [1.78, 2.98]], n, BRASS, { crisp: true }); for (const y of [4.62, 13.62, 16.33, 23.32]) B.add(new THREE.TorusGeometry(hullR(y) + 0.01, 0.075, lean ? 3 : 5, n), BRASS, { y, rx: Math.PI / 2 });
    B.add(new THREE.CircleGeometry(2.9, n).rotateX(Math.PI / 2), DARK, { y: 1.42, gloss: 0.2, glow: -0.25 });
    // five bells, fat ones
    const bell = [[0.42, 0.98], [0.55, 0.95], [0.9, 0.76], [1.3, 0.5], [1.5, 0.42]]; if (!lean) for (let i = 0; i < 5; i++) { const a = i * TAU / 4 + TAU / 8, r = i < 4 ? 1.72 : 0, m = new THREE.Matrix4().makeTranslation(Math.sin(a) * r, 0, Math.cos(a) * r); B.round(bell, 14, (k, j, y) => (y > 1.2 ? STEEL : y > 0.6 ? "#5B4A44" : BRASS), { m, glow: -0.5, gloss: 0.5 }); const inn = bell.map(([y, q]) => [y, q - 0.05]).reverse(); B.round(inn, 14, "#6A3B22", { m, glow: -1, gloss: 0.1 }); }
    // four round fins: paddles, tomato with a cream eye
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4, m = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 4.55, 5.15)).multiply(new THREE.Matrix4().makeRotationX(0.12)), f = new THREE.SphereGeometry(1, lean ? 14 : 24, lean ? 6 : 10).rotateZ(Math.PI / 2).scale(0.38, 3.3, 2.75); B.add(f, P.tomato, { m, gloss: 0.85 }); for (const s of [-1, 1]) for (const [c, w, h, x] of [[P.cream, 1.55, 1.9, 0.29], [P.teal, 0.72, 0.88, 0.36]]) { const e = new THREE.CircleGeometry(1, lean ? 12 : 22), q = e.attributes.position; e.scale(w, h, 1); for (let i = 0; i < q.count; i++) { const X = q.getX(i), Y = q.getY(i); q.setZ(i, 0.38 * Math.sqrt(Math.max(0, 1 - (X / 2.75) ** 2 - (Y / 3.3) ** 2)) + (c === P.teal ? 0.035 : 0.02)); } e.computeVertexNormals(); B.add(e, c, { m: m.clone().multiply(new THREE.Matrix4().makeRotationY(s * Math.PI / 2)), gloss: 0.85 }); } }
    {
        // the spout (−x) with its lip, the handle (+x) with two brass collars: a teapot, whatever he says
        B.add(pipe([[-3.7, 7.9, 0], [-5.6, 8.6, 0], [-6.4, 10.8, 0], [-6.65, 13, 0], [-7.6, 15, 0]], u => 1.12 - 0.62 * u + 0.05 * Math.sin(u * 9), lean ? 6 : 18, lean ? 6 : 12), P.teal, { gloss: 0.85 }); B.add(new THREE.TorusGeometry(0.53, 0.13, 8, 18), P.mustard, { x: -7.63, y: 15.06, rx: Math.PI / 2 - 0.42, ry: 0, rz: 0, order: "ZXY" }); B.add(new THREE.TorusGeometry(1.12, 0.12, 8, 20), BRASS, { x: -4.42, y: 8.0, ry: Math.PI / 2, rz: 0.2 });
        B.add(pipe([[3.6, 19.7, 0], [5.6, 20.5, 0], [7.05, 18.9, 0], [7.15, 15.2, 0], [6.5, 11.6, 0], [4.2, 10.2, 0]], u => 0.42 + 0.06 * Math.sin(u * Math.PI), lean ? 8 : 20, lean ? 5 : 10), P.tomato, { gloss: 0.85 }); for (const [x, y, z] of [[4.12, 19.98, 0.35], [4.82, 10.5, -0.4]]) B.add(new THREE.TorusGeometry(0.46, 0.11, 8, 16), BRASS, { x, y, ry: Math.PI / 2, rz: z });
    }
    // rivets round the skirt and the ring, the rungs somebody forgot
    for (let i = 0; i < 28; i++) { const a = (i + 0.5) / 28 * TAU; if (!lean) for (const y of [2.5, 25.9]) B.add(new THREE.OctahedronGeometry(0.075, 0), BRASS, { x: Math.sin(a) * (hullR(y) + 0.02), y, z: Math.cos(a) * (hullR(y) + 0.02) }); }
    return B;
}
function legGeo(P) { const B = new Parts(); B.add(new THREE.CylinderGeometry(0.2, 0.3, LEG.len - 0.3, 10).translate(0, (LEG.len - 0.3) / 2, 0), P.cream); B.add(new THREE.CylinderGeometry(0.235, 0.27, 1.1, 10).translate(0, LEG.len * 0.52, 0), P.teal); B.add(new THREE.SphereGeometry(0.42, 12, 8), BRASS); const k = LEG.out; B.add(new THREE.CylinderGeometry(0.62, 0.8, 0.22, 16).translate(0, 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationX(-k)).translate(0, LEG.len, 0), P.tomato); B.add(new THREE.SphereGeometry(0.3, 10, 8).translate(0, LEG.len - 0.05, 0), STEEL); return B; }
const HATCH = CAPSULE.hatch, RC = SHIP.capsuleR;
/** A soft oblong (between a door and an egg): the point at angle a. */
const egg = (w, h, a) => { const n = 3.2, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), 1 / n); return [c * w / 2 * q, s * h / 2 * q]; };
/** That point laid on the ball round the capsule's middle, `out` metres over its skin (the door faces +z here, its middle at height HATCH.y). */
const lay = (x, y, out) => { const Y = y + HATCH.y, z = Math.sqrt(Math.max(0.2, RC * RC - x * x - Y * Y)), k = (RC + out) / RC; return [x * k, Y * k, z * k]; };
/** A round bead along the oblong. */
function rim(w, h, r, n = 40, m = 8) { const C = new THREE.CatmullRomCurve3(Array.from({ length: n }, (_, i) => new THREE.Vector3(...lay(...egg(w, h, i / n * TAU), 0.03))), true); return new THREE.TubeGeometry(C, n, r, m, true); }
/** A cushion filling it: rings from the middle out, `out` thick, its edge turned down. */
function pillow(w, h, out, n = 36) {
    const R = [0, 0.4, 0.75, 0.93, 1, 1], O = [1, 1, 1, 0.92, 0.6, -0.3], p = [], ix = []; R.forEach((k, j) => { for (let i = 0; i < n; i++) { const [x, y] = egg(w, h, i / n * TAU); p.push(...lay(x * k, y * k, out * O[j])); } });
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function capsuleGeo(P, seg, detail = true) {
    const B = new Parts(), R = SHIP.capsuleR, up = 2.05; B.round([[-3.82, 1.4], [-3.74, 2.75], [-3.3, 2.98], [-2.7, 2.62], [-2.4, 2.4]], seg, (i, j) => (i === 2 ? "#6E4A35" : STEEL), { gloss: 0.35 });          // (the skirt it sits in: the burnt side is down)
    B.round(sph(R, -2.72, up, detail ? 12 : 7), seg, (i, j, y) => (y < -1.72 ? P.teal : y < -1.4 ? P.mustard : P.cream), { gloss: 0.85 });
    B.round(sph(R, up, 3.36, detail ? 5 : 2), seg, P.tomato, { gloss: 0.9 }); B.add(new THREE.TorusGeometry(Math.sqrt(R * R - up * up) + 0.03, 0.13, 8, seg), P.mustard, { y: up, rx: Math.PI / 2 }); B.round([[3.3, 0.62], [3.55, 0.5], [3.78, 0.36], [4.0, 0.34]], 16, BRASS); B.add(new THREE.SphereGeometry(0.66, detail ? 18 : 8, detail ? 12 : 5), P.mustard, { y: 4.62, gloss: 0.95 });          // (the lid, its rim, the knob)
    if (!detail) { for (const w of CAPSULE.windows.slice(0, 3)) B.add(new THREE.CircleGeometry(w.r * 1.1, 8), "#2C4A5C", { m: onto(w.a, w.y, Math.sqrt(R * R - w.y * w.y) + 0.05, Math.asin(w.y / R)), glow: 0.8 }); return B; }
    for (const w of CAPSULE.windows) {
        const q = Math.sqrt(R * R - w.y * w.y), big = w.r > 0.5, back = -w.r * w.r / (2 * R), M = onto(w.a, w.y, q, Math.asin(w.y / R)), at = z => M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, z));
        B.add(new THREE.TorusGeometry(w.r, w.r * 0.15 + 0.04, big ? 8 : 6, big ? 28 : 16), P.mustard, { m: at(back + 0.03), gloss: 0.9 });
        { const g = new THREE.CircleGeometry(w.r, big ? 24 : 14); if (big) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); n.setXYZ(i, x * 0.45 / w.r, y * 0.45 / w.r, 0.9); } } B.add(g, GLASS, { m: at(back + 0.09 + (big ? 0.03 : 0)), gloss: 1, glow: 0.8 }); if (big) B.add(new THREE.CircleGeometry(w.r, 24), GLASS, { m: at(0.025), gloss: 1, glow: 0.8 }); }
        if (big) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = w.r * 1.02; B.add(new THREE.OctahedronGeometry(0.065, 0), BRASS, { m: at(back + 0.15 * w.r + 0.06).multiply(new THREE.Matrix4().makeTranslation(Math.cos(a) * r, Math.sin(a) * r, 0)) }); }
    }
    // the hatch's frame, and the warm little room behind it (a dish of light: what is inside is the ride's)
    B.add(rim(HATCH.w + 0.2, HATCH.h + 0.2, 0.15), P.mustard, { ry: HATCH.a, gloss: 0.9 }); B.add(pillow(HATCH.w + 0.1, HATCH.h + 0.1, 0.02), "#6B4530", { ry: HATCH.a, glow: 1.5, gloss: 0 });
    for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * TAU, r = Math.sqrt(R * R - 1.56 * 1.56); B.add(new THREE.OctahedronGeometry(0.06, 0), BRASS, { x: Math.sin(a) * (r + 0.02), y: -1.56, z: Math.cos(a) * (r + 0.02) }); }
    return B;
}
/** The door itself, made round its hinge (its left edge). */
function hatchGeo(P) { const B = new Parts(), R = SHIP.capsuleR; B.add(pillow(HATCH.w, HATCH.h, 0.12), P.tomato, { gloss: 0.85 }); { const g = pillow(HATCH.w - 0.04, HATCH.h - 0.04, 0.02), i = g.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } g.computeVertexNormals(); B.add(g, STEEL); } const M = onto(0, HATCH.y + 0.42, Math.sqrt(R * R - (HATCH.y + 0.42) ** 2) + 0.13, Math.asin((HATCH.y + 0.42) / R)); B.add(new THREE.TorusGeometry(0.27, 0.075, 8, 18), P.mustard, { m: M }); B.add(new THREE.CircleGeometry(0.26, 16), "#2C4A5C", { m: M, gloss: 1, glow: 0.8 }); const H = onto(0, HATCH.y - 0.3, Math.sqrt(R * R - (HATCH.y - 0.3) ** 2) + 0.22, Math.asin((HATCH.y - 0.3) / R)); B.add(new THREE.TorusGeometry(0.2, 0.045, 6, 16), STEEL, { m: H }); B.add(new THREE.BoxGeometry(0.38, 0.05, 0.05), STEEL, { m: H }); B.add(new THREE.BoxGeometry(0.05, 0.38, 0.05), STEEL, { m: H }); return B; }

export function makeShip(o = {}) {
    const tier = o.tier || "medium", P = Object.assign({}, PAINT, o.paint || {}), seg = tier === "low" ? 24 : tier === "high" ? 48 : 32, own = [], mat = enamel(), tex = sheet(P, { name: P.name }), dm = enamel({ map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
    const obj = new THREE.Group(), booster = new THREE.Group(), capsule = new THREE.Group(), near = []; obj.name = "Long_Schlep"; booster.name = "Shlepper"; capsule.name = "Kneidel"; capsule.position.y = SHIP.capsuleY; obj.add(booster, capsule);
    const put = (to, g, m = mat, cast = true) => { const q = new THREE.Mesh(g, m); q.castShadow = cast; q.receiveShadow = m === mat; own.push(g); to.add(q); near.push(q); return q; };
    put(booster, boosterGeo(P, seg).build()).name = "Shlepper_hull"; const R = y => hullR(y);
    put(booster, mergeGeometries([decal("name", 0, 12.25, 7, 1.75, R, 0.05, 14), decal("name", Math.PI, 12.25, 7, 1.75, R, 0.05, 14), decal("badge", 0, 19.9, 4.6, 4.6, R, 0.05, 8), decal("badge", Math.PI, 19.9, 4.6, 4.6, R, 0.05, 8), decal("up", Math.PI / 4, 3.4, 2, 1, R, 0.05, 6)].map(clean)), dm, false).renderOrder = 1;
    const rC = y => Math.sqrt(Math.max(1, SHIP.capsuleR ** 2 - y * y)), body = put(capsule, capsuleGeo(P, seg).build()); body.name = "Kneidel_hull";
    { const L = [decal("knei", -0.0, -1.02, 2.5, 0.62, rC, 0.045), decal("knei", Math.PI, -1.02, 2.5, 0.62, rC, 0.045)]; if (P.name) L.push(decal("own", 0, 1.62, 2.1, 0.52, rC, 0.045), decal("own", Math.PI, 1.62, 2.1, 0.52, rC, 0.045)); put(capsule, mergeGeometries(L.map(clean)), dm, false).renderOrder = 1; }
    // the hatch, on its hinge
    const hinge = new THREE.Group(), door = hatchGeo(P).build(), hx = -HATCH.w / 2, hz = Math.sqrt(SHIP.capsuleR ** 2 - HATCH.y ** 2 - hx * hx); door.translate(-hx, 0, -hz); hinge.position.set(hx, 0, hz).applyAxisAngle(new THREE.Vector3(0, 1, 0), HATCH.a); hinge.rotation.y = HATCH.a; capsule.add(hinge); put(hinge, door).name = "Kneidel_hatch";
    // the legs: four copies, one draw
    const lg = legGeo(P).build(), legM = new THREE.InstancedMesh(lg, mat, LEGN); own.push(lg); legM.castShadow = true; legM.frustumCulled = false; legM.name = "Shlepper_legs"; booster.add(legM); near.push(legM); let legK = -1; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, "YXZ"), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
    const legs = k => { if (Math.abs(k - legK) < 1e-4) return; legK = k; const s = k < 1 ? k : 1, t = LEG.up + (LEG.out - LEG.up) * s; for (let i = 0; i < LEGN; i++) { const a = (i + 0.5) / LEGN * TAU, r = LEG.r; legM.setMatrixAt(i, M4.compose(V.set(Math.sin(a) * r, LEG.y, Math.cos(a) * r), Q.setFromEuler(E.set(t, a, 0)), ONE)); } legM.instanceMatrix.needsUpdate = true; };
    legs(0);
    // far off: one lean copy of all of it
    let farM = null; const far = on => { if (on && !farM) { const B = boosterGeo(P, 16, true), C = capsuleGeo(P, 14, false), g = [B.build(), C.build().translate(0, SHIP.capsuleY, 0)], q = mergeGeometries(g); g.forEach(x => x.dispose()); own.push(q); farM = new THREE.Mesh(q, mat); farM.name = "Long_Schlep_far"; farM.visible = false; obj.add(farM); } if (farM) farM.visible = !!on; for (const m of near) m.visible = !on; api.isFar = !!on; };
    // the fire under it, its glow, the steam out of the spout
    const F = fire(2.75, tier), G = glow({ color: [1.25, 0.46, 0.13], near: 26 }); F.mesh.position.y = 0.95; G.mesh.position.y = -2; booster.add(F.mesh, G.mesh); let steam = null, dark = 0;
    const flame = (k, t = 0, q = {}) => { F.set(k, t, q); G.mesh.position.y = Math.max(-4.5, (q.cut ?? -9) * 0.5) - 0.5; G.set(k * (q.glare ?? 0.38 + 0.2 * dark) * (1 + 0.08 * Math.sin(t * 38)), 13 + 9 * k + (q.halo || 0)); };
    const vent = (k, t = 0) => { if (k > 0.004 && !steam) { const l = [], n = tier === "low" ? 14 : tier === "high" ? 40 : 26, r = i => (i * 0.7548776662) % 1, s = i => (i * 0.5698402909) % 1; for (let i = 0; i < n; i++) { const spout = i % 3 !== 2, a = r(i) * TAU, life = spout ? 5.2 : 6.5; l.push(spout ? { p: [-7.8, 15.3, 0], v: [-1.6 - r(i), 1.5 + s(i) * 0.9, (r(i + 7) - 0.5) * 1.4], birth: i / n * life, life, s0: 0.8, s1: 4.6, grow: 0.5, fade: 0.25 } : { p: [Math.sin(a) * 3.5, 26.9, Math.cos(a) * 3.5], v: [Math.sin(a) * 1.5, 0.2, Math.cos(a) * 1.5], birth: i / n * life, life, s0: 0.5, s1: 3, grow: 0.5, fade: 0.2 }); } steam = puffs(l, { loop: true, drag: 0.8, lift: 0, wind: [-0.55, -0.35, 0.25], alpha: 0.6, soft: 0.8, name: "Ship_steam" }); steam.u.uFire.value.set(0, -3, 0); booster.add(steam.mesh); } if (steam) { steam.mesh.visible = k > 0.004; steam.u.uT.value = t; steam.u.uAmount.value = k; steam.u.uAlpha.value = 0.6 * Math.min(1, k * 1.5); } };
    const U = mat.userData.u, D = dm.userData.u, both = (k, v) => { U[k].value = v; D[k].value = v; };
    const api = { obj, booster, capsule, flame, legs, vent, far, isFar: false, paint: P, mat, get steam() { return steam; },
        hatch: k => { hinge.rotation.y = HATCH.a - 1.95 * k; }, night: k => { both("uNight", k); G.u.uOver.value = 0.75 * (1 - k); F.u.uDay.value = 1 - 0.25 * k; dark = k; }, heat: k => both("uHeat", k), heatY: y => both("uHeatY", y), fog: k => both("uFogK", k), sky: c => { U.uSky.value.copy(c); D.uSky.value.copy(c); },
        get tris() { return near.reduce((n, m) => n + m.geometry.index.count / 3 * (m.isInstancedMesh ? m.count : 1), 0); },
        dispose() { obj.removeFromParent(); for (const g of own) g.dispose(); mat.dispose(); dm.dispose(); tex.dispose(); F.dispose(); G.dispose(); if (steam) steam.dispose(); legM.dispose(); } };
    return api;
}
const clean = g => { if (!(g.index.array instanceof Uint32Array)) g.setIndex(new THREE.BufferAttribute(new Uint32Array(g.index.array), 1)); return g; };
