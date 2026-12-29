// features/fivemin/oldstreet.js — THE STREET THAT WAS HERE: Avenue J in Mirel's head, 1962, a shop on every lot (chapter 2.3; puddle.js shows it in the water and in the splashes).
// One model with its light painted in (nothing is lit while it's drawn), in the street's own metres: x along it, z across (+ = to the right going up in x), y up. The still part is one draw, what moves is one each.
import * as THREE from "three";
const V = new THREE.Vector3(), N = new THREE.Vector3(), M4 = new THREE.Matrix4(), N3 = new THREE.Matrix3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), C = new THREE.Color();
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = i => { const q = Math.sin(i * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };
/** Late in the afternoon, for good: the sun low from the front left, warm; the shade blue, never dark. */
const SUN = new THREE.Vector3(-0.42, 0.62, 0.52).normalize(), WARM = [1.02, 0.84, 0.58], SHADE = [0.44, 0.47, 0.60];
export const FRONT = 7.4, KERB = 4.0;

// ── the signs, all on one sheet ──
const WORDS = [["FISH", "#1d5c8c", "#fff6dc"], ["BAKERY", "#c8443e", "#fff1c9"], ["HATS", "#2c2a33", "#f3c65a"], ["SHOES", "#7a3d1d", "#ffe7b0"], ["CANDY", "#e86a92", "#fffbe8"], ["TAILOR", "#2f6b57", "#fbeec4"], ["LAUNDRY", "#e9eef0", "#2b6ea6"], ["FRUIT", "#3f8a3c", "#fff3bd"], ["KEYS", "#d9a21f", "#3a2412"], ["RADIOS", "#51306e", "#ffd98a"], ["BUTTONS", "#b9432b", "#fff0d0"], ["LUNCH", "#0f7f86", "#fff4d2"], ["ICE", "#cfe9f2", "#1c5a80"], ["TOYS", "#d8452e", "#ffe04a"]];
function sheet() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 1024, 1024); g.textAlign = "center"; g.textBaseline = "middle";
    WORDS.forEach(([w, bg, fg], i) => { const x = i % 2 * 512, y = (i >> 1) * 128; g.fillStyle = bg; g.fillRect(x, y, 512, 128); g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(x + 11, y + 11, 490, 106); g.fillStyle = fg; let s = 92; do { g.font = `900 ${s}px Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`; s -= 4; } while (g.measureText(w).width > 440); g.fillText(w, x + 256, y + 69); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; return t;
}
const cell = w => { const i = WORDS.findIndex(q => q[0] === w); return [i % 2 / 2, 1 - ((i >> 1) + 1) / 8, 0.5, 1 / 8]; };

// ── a heap of triangles with the light painted on ──
/** A box without its back: nobody walks round these houses. */
function open(g) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, P = [], N_ = [], U = []; for (let i = 0; i < p.count; i++) { if (n.getZ(i) < -0.5) continue; P.push(p.getX(i), p.getY(i), p.getZ(i)); N_.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u.getX(i), u.getY(i)); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); q.setAttribute("normal", new THREE.Float32BufferAttribute(N_, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); return q; }
const TRI = (() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0.5, 0, 0, -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, 0, -0.5, 0, -0.5, 0.5, 0], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); return g; })(), FULL = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const BOX = open(new THREE.BoxGeometry(1, 1, 1).toNonIndexed()), CYL = new Map(), BALL = new THREE.IcosahedronGeometry(1, 1), CRUMB = new THREE.OctahedronGeometry(1, 0), PANE = new THREE.PlaneGeometry(1, 1).toNonIndexed();
const cyl = (n, top = 1) => { const k = n + "/" + top; if (!CYL.has(k)) CYL.set(k, new THREE.CylinderGeometry(top, 1, 1, n).toNonIndexed()); return CYL.get(k); };
class Heap {
    constructor() { this.p = []; this.c = []; this.u = []; this.base = new THREE.Matrix4(); this.turn = this.base; }
    /** o: { r: [rx, ry, rz], uv: a cell of the sheet, glow: 0…1 its own light, flat: no darker near the ground } */
    add(geo, col, x, y, z, sx, sy, sz, o = {}) {
        M4.compose(P3.set(x, y, z), Q.setFromEuler(E.set(...(o.r || [0, 0, 0]))), S3.set(sx, sy, sz)).premultiply(this.base); N3.getNormalMatrix(M4); const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; C.set(col);
        for (let i = 0; i < p.count; i++) {
            V.fromBufferAttribute(p, i).applyMatrix4(M4); N.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); const s = Math.max(0, N.dot(SUN)), up = 0.82 + 0.18 * N.y, g = o.glow || 0, d = o.flat ? 1 : 0.7 + 0.3 * cl(V.y / 2.6);
            this.p.push(V.x, V.y, V.z); const rgb = [C.r, C.g, C.b], L = k => cl(rgb[k] * ((SHADE[k] * up + WARM[k] * s) * d * (1 - g) + g * 1.15)); this.c.push(Math.sqrt(L(0)) * 255, Math.sqrt(L(1)) * 255, Math.sqrt(L(2)) * 255);
            if (o.uv) this.u.push(o.uv[0] + uv.getX(i) * o.uv[2], o.uv[1] + uv.getY(i) * o.uv[3]); else this.u.push(-1, -1);
        }
        return this;
    }
    box(col, x, y, z, w, h, d, o) { return this.add(o && o.round ? FULL : BOX, col, x, y + h / 2, z, w, h, d, o); }
    rod(col, x, y, z, r, h, o = {}) { return this.add(cyl(o.n || 6, o.top ?? 1), col, x, y + h / 2, z, r, h, r, o); }
    crumb(col, x, y, z, a, b, c, o) { return this.add(CRUMB, col, x, y, z, a, b, c, o); }
    ball(col, x, y, z, a, b, c, o) { return this.add(BALL, col, x, y, z, a, b, c, o); }
    pane(col, x, y, z, w, h, o) { return this.add(PANE, col, x, y, z, w, h, 1, o); }
    mesh(mat, name) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(this.c), 3, true)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(this.u), 2)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = name; m.matrixAutoUpdate = true; return m; }
}

/** The colours go into the picture as their square root (8 bits are enough for the shade then); direct: straight onto the screen, for when she's in it. */
export function paint(map, direct = false) {
    return new THREE.ShaderMaterial({ uniforms: { map: { value: map }, haze: { value: new THREE.Color("#ffdca6") }, far: { value: 0.0042 } }, vertexColors: true, defines: direct ? { DIRECT: 1 } : {},
        vertexShader: "varying vec3 c;varying vec2 u;varying float d;void main(){c=color*color;u=uv;vec4 q=modelViewMatrix*vec4(position,1.);d=-q.z;gl_Position=projectionMatrix*q;}",
        fragmentShader: "uniform sampler2D map;uniform vec3 haze;uniform float far;varying vec3 c;varying vec2 u;varying float d;void main(){vec3 k=c;if(u.x>=0.)k*=texture2D(map,u).rgb;k=mix(k,haze,1.-exp(-max(0.,d-14.)*far));\n#ifdef DIRECT\ngl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#else\ngl_FragColor=vec4(sqrt(k),1.);\n#endif\n}" });
}

// ── one shop: u along the front, n out toward the street; front at n = 0, the sidewalk before it ──
const THINGS = {      // the big thing over the door
    FISH: h => { h.ball("#7fb6cf", 0, 0, 0, 1.75, 0.72, 0.3); h.ball("#e9f3ee", -0.1, -0.22, 0.03, 1.45, 0.48, 0.3); h.add(cyl(3, 0), "#5c9dbd", 1.95, 0, 0, 0.75, 1.0, 0.2, { r: [0, 0, Math.PI / 2] }); h.add(cyl(3, 0), "#5c9dbd", 0.1, 0.78, 0, 0.6, 0.7, 0.15); h.ball("#1b1b22", -1.15, 0.14, 0.26, 0.13, 0.13, 0.08); },
    BAKERY: h => { h.ball("#d9913f", 0, 0, 0, 1.5, 0.62, 0.5); for (const u of [-0.85, -0.3, 0.25, 0.8]) h.ball("#f2c98a", u, 0.32, 0.12, 0.13, 0.36, 0.34, { r: [0, 0, -0.45] }); },
    HATS: h => { h.rod("#23222b", 0, -0.62, 0, 1.45, 0.16, { n: 12 }); h.rod("#2b2a35", 0, -0.5, 0, 0.85, 1.15, { n: 12, top: 0.9 }); h.rod("#c23b35", 0, -0.46, 0, 0.88, 0.26, { n: 12 }); },
    SHOES: h => { h.box("#6e3517", 0.35, -0.7, 0, 1.0, 1.5, 0.7); h.ball("#6e3517", -0.55, -0.42, 0, 0.95, 0.42, 0.42); h.box("#2a1a12", -0.3, -0.92, 0, 2.2, 0.18, 0.75); },
    CANDY: h => { h.ball("#f0527e", 0, 0, 0, 0.75, 0.75, 0.42); for (const s of [-1, 1]) h.add(cyl(5, 0), "#ffd1de", s * 1.05, 0, 0, 0.5, 0.75, 0.24, { r: [0, 0, s * Math.PI / 2] }); },
    KEYS: h => { h.add(new THREE.TorusGeometry(0.55, 0.17, 5, 10).toNonIndexed(), "#e8b530", -0.9, 0, 0, 1, 1, 1); h.box("#e8b530", 0.45, -0.12, 0, 1.9, 0.24, 0.24); h.box("#e8b530", 1.0, -0.5, 0, 0.22, 0.45, 0.2); h.box("#e8b530", 1.35, -0.42, 0, 0.18, 0.36, 0.2); },
};
function shop(h, w, o) {
    const { wall, trim, word, awn, floors = 2, seed = 1, depth = 9 } = o, H = 3.9 + (floors - 1) * 3.05;
    h.box(wall, 0, 0, -depth / 2, w - 0.12, H, depth); h.box(trim, 0, H, -depth / 2 + 0.1, w + 0.1, 0.35, depth + 0.5); h.box(wall, 0, H + 0.35, -0.2, w - 0.6, 0.55, 0.5); h.box(trim, 0, H + 0.9, -0.15, w - 0.4, 0.16, 0.7);
    // below: glass to the knee, a door, the goods in the light behind it
    const door = seed % 2 ? 1 : -1, gw = w - 3.0, gx = -door * 1.25; h.box(trim, 0, 0, 0.02, w - 0.3, 0.62, 0.24); h.box("#ffd892", gx, 0.66, 0.0, gw, 2.0, 0.12, { glow: 0.62 }); h.box("#ffeec0", gx, 0.66, 0.05, gw, 0.75, 0.1, { glow: 0.5 }); for (let i = 0; i < 5; i++) h.box(["#d9603b", "#efb53c", "#5b8f5a", "#4a86ae", "#b94c70", "#f3e7c7"][Math.floor(rnd(seed * 9 + i) * 6)], gx - gw / 2 + gw * (i + 0.5) / 5, 0.7, 0.1, gw / 8, 0.4 + rnd(seed + i * 3) * 0.8, 0.1, { glow: 0.35 });
    for (const u of [-gw / 2, -gw / 6, gw / 6, gw / 2]) h.box(trim, gx + u, 0.6, 0.1, 0.13, 2.1, 0.16); const dx = door * (w / 2 - 1.05); h.box("#3a2a22", dx, 0, -0.02, 1.35, 2.72, 0.16); h.box("#f7cf8d", dx, 0.95, 0.07, 0.85, 1.45, 0.04, { glow: 0.5 }); h.box(trim, dx, 0, 0.1, 0.12, 2.7, 0.05);
    // the sign, the awning in stripes, the thing over it
    h.box(trim, 0, 2.95, 0.14, w - 0.5, 1.0, 0.22); h.pane("#ffffff", 0, 3.45, 0.27, Math.min(w - 0.9, 4.4), 0.94, { uv: cell(word), flat: true, glow: 0.35 });
    const ns = 9; for (let i = 0; i < ns; i++) { const aw = (w - 0.5) / ns, x = -(w - 0.5) / 2 + aw * (i + 0.5), col = i % 2 ? "#fff4dc" : awn; h.box(col, x, 2.55, 0.95, aw, 0.09, 1.75, { r: [0.38, 0, 0], flat: true }); h.box(col, x, 1.98, 1.72, aw, 0.3, 0.06, { flat: true }); }
    if (THINGS[word]) { const b = h.base.clone(); h.base.multiply(new THREE.Matrix4().makeTranslation(0, 5.05, 1.05)); THINGS[word](h); h.base.copy(b); h.box("#4b4038", 0, 4.9, 0.3, 0.12, 0.12, 1.2); }
    // above: people live there
    const nw = Math.max(2, Math.round(w / 2.9)); for (let f = 1; f < floors; f++) for (let i = 0; i < nw; i++) { const x = -w / 2 + w * (i + 0.5) / nw, y = 4.55 + (f - 1) * 3.05; if (f === 1 && THINGS[word] && Math.abs(x) < 1.2 && nw % 2) continue; h.box("#fff3d8", x, y - 0.1, 0.02, 1.42, 1.95, 0.16); h.box(rnd(seed * 5 + i + f) < 0.4 ? "#ffd27e" : "#5d87a6", x, y, 0.08, 1.12, 1.72, 0.1, { glow: rnd(seed * 5 + i + f) < 0.4 ? 0.55 : 0.12 }); h.box("#fffaf0", x + (i % 2 ? 0.36 : -0.36), y, 0.12, 0.34, 1.72, 0.06); h.box("#fff3d8", x, y + 0.82, 0.13, 1.12, 0.09, 0.06); h.box(trim, x, y - 0.24, 0.16, 1.6, 0.16, 0.42); if (rnd(seed * 3 + i * 7 + f) < 0.5) { h.box("#a3532f", x, y - 0.08, 0.3, 1.25, 0.26, 0.3); for (let k = 0; k < 3; k++) h.crumb(["#e2433c", "#f3c33c", "#ee7fa6"][k], x - 0.4 + k * 0.4, y + 0.28, 0.3, 0.2, 0.2, 0.18); h.box("#4f9a3c", x, y + 0.12, 0.3, 1.15, 0.1, 0.26); } }
    // the wall at the end of a row: a name painted on the brick, two windows
    for (const s of o.ends || []) { const x = s * (w / 2 - 0.05); h.pane("#fff", x + s * 0.02, H - 2.3, -depth / 2, 6.4, 1.6, { uv: cell(o.paint || word), r: [0, s * Math.PI / 2, 0], flat: true }); for (const z of [-depth * 0.3, -depth * 0.7]) { h.box("#fff3d8", x, 1.5, z, 0.16, 1.75, 1.3, { round: 1 }); h.box("#ffd27e", x + s * 0.05, 1.62, z, 0.14, 1.5, 1.05, { glow: 0.5, round: 1 }); } }
    return H;
}
/** Who stands before which door, and what's on the sidewalk there. */
function stuff(h, word) {
    if (word === "FRUIT") for (let i = 0; i < 4; i++) { h.box("#9a6a38", -2.4 + i * 1.3, 0.35, 1.5, 1.15, 0.45, 0.9, { r: [0.2, 0, 0] }); for (let k = 0; k < 6; k++) h.crumb(["#f08a24", "#d63b2f", "#8dbb3c", "#f1cf3e"][i], -2.75 + i * 1.3 + (k % 3) * 0.34, 0.92 + (k > 2 ? 0.04 : -0.06), 1.3 + (k > 2 ? 0 : 0.35), 0.19, 0.19, 0.19); }
    if (word === "FISH") for (const x of [-2.2, -1.1, 2.9]) { h.rod("#8a5a30", x, 0, 1.6, 0.42, 0.85, { n: 8 }); h.rod("#e9f6fb", x, 0.85, 1.6, 0.4, 0.08, { n: 8 }); h.crumb("#7fb6cf", x, 1.0, 1.6, 0.42, 0.12, 0.13, { r: [0, 0.6, 0.35] }); }
    if (word === "TOYS") { h.ball("#e2433c", 2.4, 0.38, 1.6, 0.38, 0.38, 0.38); h.box("#3b7fc0", -2.4, 0.2, 1.6, 0.9, 0.4, 0.5); }
}
const PEOPLE = [["#b8405e", "#2c2230"], ["#3c6fa5", "#3a2a1c"], ["#e0a63a", "#4b2c1c"], ["#4f8a5e", "#201a1c"], ["#7a4a86", "#5a3520"], ["#d0633a", "#2a2a33"]];
/** Somebody: a coat or a dress, a head, hair or a hat. Small in the water; close up other people stand in (people.js). */
function somebody(h, x, z, i, o = {}) {
    const [coat, hair] = PEOPLE[i % PEOPLE.length], b = h.base.clone(); h.base.multiply(new THREE.Matrix4().makeTranslation(x, o.y || 0, z)).multiply(new THREE.Matrix4().makeRotationY(o.h || 0));
    if (o.skirt ?? i % 2) { h.rod(coat, 0, 0.42, 0, 0.36, 0.72, { n: 7, top: 0.5 }); for (const s of [-0.1, 0.1]) h.rod("#e9b98f", s, 0, 0, 0.06, 0.46, { n: 5 }); } else for (const s of [-0.12, 0.12]) h.box("#3a3a46", s, 0, 0, 0.19, 0.95, 0.22);
    h.rod(coat, 0, 0.95, 0, 0.25, 0.62, { n: 7, top: 0.8 }); for (const s of [-1, 1]) h.rod(coat, s * 0.3, o.up && s > 0 ? 1.35 : 0.85, 0, 0.075, 0.62, { n: 5, r: [0, 0, o.up && s > 0 ? -0.5 : s * 0.14] }); h.rod("#f0c49c", 0, 1.56, 0, 0.19, 0.4, { n: 6 }); h.rod(hair, 0, 1.8, -0.04, 0.23, 0.22, { n: 6, top: 0.7 }); if (!(i % 2)) { h.rod(hair, 0, 1.92, 0, 0.36, 0.05, { n: 9 }); h.rod(hair, 0, 1.95, 0, 0.22, 0.2, { n: 9 }); }
    h.base.copy(b);
}
/** A car as they were: round, two colours, whitewalls. */
function auto(h, x, z, col, dir = 1) {
    const b = h.base.clone(); h.base.multiply(new THREE.Matrix4().makeTranslation(x, 0, z)).multiply(new THREE.Matrix4().makeRotationY(dir < 0 ? Math.PI : 0)); h.ball(col, 0, 0.72, 0, 2.45, 0.42, 0.95); h.box(col, 0, 0.42, 0, 4.4, 0.42, 1.72); h.ball("#fff3dc", -0.15, 1.2, 0, 1.25, 0.46, 0.74); h.ball("#6d93ab", -0.15, 1.17, 0, 1.3, 0.34, 0.77);
    h.box("#e8edf0", 2.3, 0.4, 0, 0.14, 0.2, 1.75); h.box("#e8edf0", -2.3, 0.4, 0, 0.14, 0.2, 1.75); for (const s of [-1, 1]) { h.ball("#fff7d8", 2.25, 0.78, s * 0.62, 0.1, 0.14, 0.14, { glow: 0.5 }); h.ball("#d03028", -2.32, 0.78, s * 0.66, 0.08, 0.12, 0.12); for (const u of [-1.35, 1.4]) { h.add(cyl(9), "#22222a", u, 0.36, s * 0.8, 0.37, 0.24, 0.37, { r: [Math.PI / 2, 0, 0] }); h.add(cyl(9), "#f6f1e4", u, 0.36, s * 0.83, 0.24, 0.24, 0.24, { r: [Math.PI / 2, 0, 0] }); } }
    h.base.copy(b);
}
/** Where a shop stands: u = along the street, side = +1 (z > 0) or −1; looking at the street from both. */
const lot = (u, side) => new THREE.Matrix4().makeTranslation(u, 0, side * FRONT).multiply(new THREE.Matrix4().makeRotationY(side > 0 ? Math.PI : 0));
const LOOK = {
    FISH: { wall: "#cfe0dd", trim: "#2f6f93", awn: "#2f7fb0" }, BAKERY: { wall: "#f2d7ab", trim: "#a8443a", awn: "#e2574c", seed: 2 }, HATS: { wall: "#b7563a", trim: "#33303a", awn: "#403c48", floors: 3 }, SHOES: { wall: "#c98a4e", trim: "#5e3018", awn: "#a8622f" }, CANDY: { wall: "#f4c3cc", trim: "#fff3e6", awn: "#ee6f98" }, TAILOR: { wall: "#a5452f", trim: "#e9dcc0", awn: "#3d8068", floors: 3 },
    LAUNDRY: { wall: "#9fc3cf", trim: "#f6f3ea", awn: "#4d93bd" }, FRUIT: { wall: "#d98e55", trim: "#3d6b34", awn: "#4f9a45" }, KEYS: { wall: "#93402c", trim: "#e5c98d", awn: "#e0ac34", floors: 3 }, RADIOS: { wall: "#c9a07c", trim: "#4d3268", awn: "#7a549a" }, BUTTONS: { wall: "#e6cf9c", trim: "#8f3524", awn: "#c7553a" }, LUNCH: { wall: "#7fb5ac", trim: "#f7ead0", awn: "#159097" }, TOYS: { wall: "#f0b04c", trim: "#b9382a", awn: "#dd4c36" }, ICE: { wall: "#8a4a38", trim: "#d9e8ee", awn: "#7fb6cf", floors: 3 },
};
/** rows: { side, at: where the first begins, shops: [[word, width], …] }; movers: words that get a mesh of their own. → { root, still, movers: { WORD: mesh }, … } */
export function build(rows, { movers = [], poles = [], cars = [], wire = [-200, 60], ladder = null, lines = [] } = {}) {
    const map = sheet(), mat = paint(map), root = new THREE.Group(), h = new Heap(), out = {}; root.name = "smOld"; let n = 3;
    for (const r of rows) { let u = r.at; for (const [i, [word, w]] of r.shops.entries()) {
        const o = Object.assign({ word, seed: ++n, ends: [...(i ? [] : [r.side > 0 ? 1 : -1]), ...(i < r.shops.length - 1 ? [] : [r.side > 0 ? -1 : 1])], paint: ["TOYS", "BUTTONS", "RADIOS", "LUNCH"][n % 4] }, LOOK[word]), mid = u + w / 2; u += w;
        if (movers.includes(word)) { const q = new Heap(); q.base.makeRotationY(r.side > 0 ? Math.PI : 0); shop(q, w, o); stuff(q, word); const m = q.mesh(mat, "smOld" + word); m.position.set(mid, 0, r.side * FRONT); root.add(m); out[word] = m; m.userData.side = r.side; continue; }
        h.base.copy(lot(mid, r.side)); shop(h, w, o); stuff(h, word); if (n % 3) somebody(h, (rnd(n) - 0.5) * w * 0.6, 2.4 + rnd(n * 2) * 1.4, n, { h: rnd(n * 5) * 6.2 }); if (n % 4 === 0) { somebody(h, 1.6, 3.2, n + 1, { h: 1.2 }); somebody(h, 2.3, 3.3, n + 2, { h: -1.6 }); }
        if (ladder && word === ladder) { for (const s of [-0.28, 0.28]) h.rod("#caa46a", 1.9 + s, 0, 1.6, 0.05, 5.4, { n: 5, r: [-0.13, 0, 0] }); for (let i = 0; i < 9; i++) h.box("#caa46a", 1.9, 0.5 + i * 0.55, 1.92 - i * 0.07, 0.6, 0.06, 0.08); somebody(h, 1.9, 1.7, 4, { y: 3.15, h: Math.PI, skirt: 0, up: true }); h.rod("#e9eef0", 2.5, 3.9, 1.6, 0.16, 0.26, { n: 7 }); }
    } }
    h.base.identity();
    // the two wires the trolley hangs on, and what holds them
    for (const z of [-1.6, 1.6]) for (let u = wire[0]; u < wire[1]; u += 31) h.box("#3b3530", u + 15.5, 6.1, z, 31, 0.07, 0.07, { flat: true, round: 1 });
    for (const u of poles) { for (const s of [-1, 1]) { h.rod("#4d5a4c", u, 0, s * (KERB + 0.7), 0.13, 7.2, { n: 7, top: 0.7 }); h.box("#4d5a4c", u + 0.9, 6.0, s * (KERB + 0.7), 1.8, 0.09, 0.09); h.ball("#fff2cc", u + 1.8, 5.8, s * (KERB + 0.7), 0.3, 0.24, 0.3, { glow: 0.7 }); } h.box("#3b3530", u, 6.35, 0, 0.055, 0.055, 2 * KERB + 1.4, { flat: true }); }
    lines.forEach(([u, y, kind], n_) => { const w = FRONT - 0.2, N_ = kind ? 13 : 9; for (let i = 0; i < N_; i++) { const a = (i + 0.5) / N_, z = -w + 2 * w * a, sag = y - 0.9 * 4 * a * (1 - a), q = rnd(n_ * 31 + i * 7); h.box("#efe6d2", u, sag, z, 0.04, 0.04, 2 * w / N_ + 0.05, { flat: true, round: 1 });
        if (kind) h.add(TRI, ["#e2433c", "#fff3d6", "#3b7fc0", "#f1b73a", "#4f9a45"][i % 5], u, sag - 0.42, z, 0.72, 0.85, 1, { flat: true, r: [0, Math.PI / 2, 0], glow: 0.25 });
        else if (q < 0.22) h.box("#fbf6ea", u, sag - 1.7, z, 0.05, 1.7, 1.25, { flat: true, round: 1 }); else if (q < 0.55) { const c_ = ["#4d86b8", "#d9604f", "#f3d27a", "#7fae7a", "#fbf6ea"][Math.floor(q * 29) % 5]; h.box(c_, u, sag - 1.05, z, 0.06, 1.05, 0.72, { flat: true, round: 1 }); h.box(c_, u, sag - 0.42, z, 0.06, 0.34, 1.35, { flat: true, round: 1 }); } else if (q < 0.8) { for (const s of [-0.16, 0.16]) h.box("#6a5a86", u, sag - 1.15, z + s, 0.05, 1.15, 0.26, { flat: true, round: 1 }); } else for (const s of [-0.3, 0, 0.3]) h.box(["#e88ba6", "#fff3d6", "#5c9aa3"][(i + (s > 0 ? 1 : 0)) % 3], u, sag - 0.42, z + s, 0.05, 0.42, 0.2, { flat: true, round: 1 }); } });
    for (const [u, side, col, dir] of cars) auto(h, u, side * (KERB - 1.1), col, dir);
    // in pieces, so that what's behind her isn't drawn
    const cut = 62, bits = new Map(); for (let i = 0; i < h.p.length; i += 9) { const key = Math.floor((h.p[i] + h.p[i + 3] + h.p[i + 6]) / 3 / cut); let q = bits.get(key); if (!q) bits.set(key, q = new Heap()); for (let e = 0; e < 9; e++) { q.p.push(h.p[i + e]); q.c.push(h.c[i + e]); } for (let e = 0; e < 6; e++) q.u.push(h.u[i / 3 * 2 + e]); }
    const parts = [...bits].map(([k, q]) => { const m = q.mesh(mat, "smOldStreet"); m.userData.mid = (k + 0.5) * cut; root.add(m); return m; });
    return { root, bits: parts, movers: out, mat, map, tris: () => { let t = 0; root.traverse(o => { if (o.isMesh) t += o.geometry.attributes.position.count / 3; }); return t; }, dispose() { root.removeFromParent(); root.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); mat.dispose(); map.dispose(); } };
}
