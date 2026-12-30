// features/fivemin/ringfolk.js — FOUR HUNDRED PEOPLE WHO DANCE (chapter 3.7, 3.8). One figure, made here in code, drawn many times in one go; its arms, legs, skirt and head move in the vertex shader, so four hundred cost the processor
// four hundred short lines of numbers. Hands are given as points: whoever has the same point as her neighbour holds her hand. Feet stand still on the ground while they carry (a step is as long as she's fast).
//   const c = new Crowd({ n: 420, near: 24, men: false }); scene.add(c.group);
//   every frame: c.begin(cam); c.put(look, x, y, z, yaw, { ph, v, twist, hop, tilt, size, L: Vector3, R: Vector3, glow, ground }) …; c.end();
// turn: her head, to her left. cut: she stands at a window, only what's above her waist is there.
// ph: how many double steps she has danced (from the beat). twist: how far the shoulders are turned from the hips. L, R: where her hands are, in the scene's metres (left out: they swing). glow: 0 … 1, a lit phone in her right hand.
import * as THREE from "three";
const TAU = Math.PI * 2;
/** Clothes, hair (or scarf), skin. Shabbos and wedding colours: deep ones and light ones, so that no two next to each other are the same. */
export const PAL = ["#b23a4c", "#3b6ea5", "#e3b85a", "#3f8f80", "#7d5596", "#e58c9c", "#34406b", "#d9784c", "#74aed0", "#efe2cc", "#8c3a5c", "#6d8f5a",          // 0–11 dresses
    "#2b1b14", "#5a3420", "#8a4a26", "#b98247", "#2a2530", "#7a3a34",          // 12–17 hair
    "#f1c9a8", "#e3ad84", "#c98d63", "#f6d6bd",          // 18–21 skin
    "#fffaf0", "#1f1e27", "#f7f3ea", "#30333f", "#3a4460", "#4a3d38"];          // 22 eye white, 23 dark, 24 white shoes and shirts, 25–27 suits
const SLOT = { cloth: 0, skin: 1, hair: 2, shoe: 3, trim: 4, white: 5, dark: 6, lip: 7, shirt: 8, phone: 9, top: 10, stock: 11 };
/** Every figure's own look, always the same for the same number. style 0: hair to the shoulders, 1: a ponytail, 2: a scarf, tied, 3: hair up · men 0: hat, 1: hat and beard, 2: no hat, 3: a grey beard under it */
export function look(i, men = false) {
    const h = k => { const q = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return q - Math.floor(q); };
    return men ? { a: 25 + Math.floor(h(1) * 3), b: 12 + Math.floor(h(2) * 5), c: 18 + Math.floor(h(3) * 4), s: Math.floor(h(4) * 4), k: 0.89 + h(5) * 0.08, d: h(6) } : { a: (i * 5 + Math.floor(h(1) * 3)) % 12, b: 12 + Math.floor(h(2) * 6), c: 18 + Math.floor(h(3) * 4), s: Math.floor(h(4) * 4), k: 0.79 + h(5) * 0.11, d: h(6) };
}

// ── the figure ──
/** part: 0 body and skirt, 1 head, 2 left arm, 3 right arm, 4 left leg, 5 right leg, 6 hangs from the head (a ponytail, a scarf's ends) */
const HEAD = 1.42;
class Build {
    /** kind: only what this kind of hair (or hat) needs; any: a shadow, one kind does for all */
    constructor(tiny, kind = -1, any = false) { this.tiny = tiny; this.kind = kind; this.any = any; this.p = []; this.n = []; this.k = []; this.ix = []; }
    v(x, y, z, nx, ny, nz, part, slot, style, w) { const l = Math.hypot(nx, ny, nz) || 1; this.p.push(x, y, z); this.n.push(nx / l, ny / l, nz / l); this.k.push(part, slot, style, w); return this.p.length / 3 - 1; }
    not(style) { return this.kind >= 0 && style >= 0 && style < 8 && style !== this.kind; }
    /** Turned on a lathe: rows [y, half width, half depth, z forward, weight, slot?] from the bottom up. */
    lathe(rows, seg, part, slot, style = -1, o = {}) {
        if (this.not(style)) return this; if (this.any) style = -1; if (this.tiny) seg = Math.min(seg, 5);
        const id = []; rows.forEach((r, j) => {
            const a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)], dy = b[0] - a[0], dr = (b[1] + b[2] - a[1] - a[2]) / 2, line = [];
            for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, c = Math.sin(t), s = Math.cos(t), f = o.wave ? 1 + o.wave * (r[4] || 0) * Math.cos(t * o.folds) : 1; line.push(this.v((o.x || 0) + c * r[1] * f, r[0], (r[3] || 0) + s * r[2] * f, c * (r[2] || 0.01) * dy, -dr * 0.5 * (r[1] + r[2]), s * (r[1] || 0.01) * dy, part, r[5] ?? slot, style, r[4] || 0)); } id.push(line);
        });
        for (let j = 0; j < id.length - 1; j++) for (let i = 0; i < seg; i++) this.ix.push(id[j][i], id[j][i + 1], id[j + 1][i], id[j][i + 1], id[j + 1][i + 1], id[j + 1][i]); return this;
    }
    ball(x, y, z, rx, ry, rz, seg, rows, part, slot, style = -1, w = 0, o = {}) {
        if (this.not(style)) return this; if (this.any) style = -1; if (this.tiny) { seg = Math.min(seg, 5); rows = Math.min(rows, 3); } if (o.seg) { seg = o.seg; rows = o.rows; } const id = [], t0 = o.from || 0, t1 = o.to ?? 1; for (let j = 0; j <= rows; j++) { const a = Math.PI * (t0 + (t1 - t0) * j / rows), line = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, nx = Math.sin(a) * Math.sin(t), ny = -Math.cos(a), nz = Math.sin(a) * Math.cos(t); line.push(this.v(x + nx * rx, y + ny * ry, z + nz * rz, nx / rx, ny / ry, nz / rz, part, slot, style, typeof w === "function" ? w(ny) : w)); } id.push(line); }
        for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) this.ix.push(id[j][i], id[j][i + 1], id[j + 1][i], id[j][i + 1], id[j + 1][i + 1], id[j + 1][i]); return this;
    }
    /** Two triangles, facing front. */
    dot(x, y, z, w, h, part, slot) { const q = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, c]) => this.v(x + a, y + c, z, 0, 0, 1, part, slot, -1, 0)); this.ix.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this; }
    /** Along a limb: x, y across it, z along it beyond its end, w: how far down it is. rows [u, radius, slot] */
    limb(rows, seg, part) {
        if (this.tiny) { seg = 3; rows = [rows[0], rows[rows.length - 2]]; }
        const id = rows.map(([u, r, slot, over = 0]) => { const line = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU; line.push(this.v(Math.sin(t) * r, Math.cos(t) * r, over, Math.sin(t), Math.cos(t), 0, part, slot, -1, u)); } return line; });
        for (let j = 0; j < id.length - 1; j++) for (let i = 0; i < seg; i++) this.ix.push(id[j][i], id[j + 1][i], id[j][i + 1], id[j][i + 1], id[j + 1][i], id[j + 1][i + 1]); return this;
    }
    done() { for (let i = 0; i < this.p.length / 3; i++) { const q = this.k[i * 4]; if (q !== 1 && q !== 6) continue; for (let j = 0; j < 3; j++) { const o = [0, 1.37, 0][j]; this.p[i * 3 + j] = (this.p[i * 3 + j] - o) * HEAD + o - (j === 1 ? 0.03 : 0); } }          // (big heads, as everybody here has)
        const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute("aK", new THREE.Float32BufferAttribute(this.k, 4)); g.setIndex(this.ix); return g; }
}
const S = SLOT;
function woman(fine, tiny, kind, any) {
    const b = new Build(tiny, kind, any), q = fine ? 1 : 0, sg = fine ? 16 : 7;
    // skirt, bodice, neck
    b.lathe(fine ? [[0.33, 0.29, 0.27, 0, 1, S.trim], [0.36, 0.292, 0.272, 0, 1, S.trim], [0.37, 0.288, 0.268, 0, 1], [0.55, 0.245, 0.225, 0, 0.68], [0.75, 0.195, 0.170, 0, 0.32], [0.88, 0.158, 0.130, 0, 0.1], [0.95, 0.128, 0.100, 0, 0]] : [[0.33, 0.29, 0.27, 0, 1], [0.68, 0.215, 0.19, 0, 0.45], [0.95, 0.128, 0.1, 0, 0]], sg, 0, S.cloth, -1, fine ? { wave: 0.07, folds: 6 } : {});
    b.lathe(fine ? [[0.94, 0.130, 0.102, 0, 0, S.trim], [0.975, 0.130, 0.102, 0, 0, S.trim], [0.98, 0.128, 0.100, 0, 0], [1.08, 0.147, 0.118, 0.008, 0], [1.17, 0.160, 0.122, 0.010, 0], [1.25, 0.158, 0.105, 0, 0], [1.295, 0.115, 0.082, 0, 0], [1.30, 0.098, 0.078, 0.004, 0, S.trim], [1.33, 0.058, 0.056, 0.006, 0, S.trim]] : [[0.95, 0.128, 0.1, 0, 0], [1.16, 0.160, 0.12, 0, 0], [1.26, 0.150, 0.1, 0, 0], [1.325, 0.05, 0.05, 0, 0]], sg, 0, S.top);
    if (fine) b.lathe([[1.31, 0.045, 0.045, 0.004, 0], [1.40, 0.043, 0.043, 0.012, 0]], 8, 0, S.skin);
    // arms: sleeves to the wrist, a hand
    for (const p of [2, 3]) { b.limb(fine ? [[0, 0.062, S.top, -0.02], [0.12, 0.060, S.top], [0.35, 0.050, S.top], [0.55, 0.045, S.top], [0.78, 0.040, S.top], [0.90, 0.043, S.trim], [0.905, 0.028, S.skin], [0.95, 0.036, S.skin], [1, 0.042, S.skin, 0.01], [1, 0.034, S.skin, 0.045], [1, 0.004, S.skin, 0.062]] : [[0, 0.058, S.top], [0.5, 0.046, S.top], [0.88, 0.040, S.top], [0.9, 0.036, S.skin], [1, 0.04, S.skin, 0.03], [1, 0.004, S.skin, 0.06]], fine ? 8 : 4, p); }
    legs(b, fine, 0.036, S.stock, 0.55);
    head(b, fine);
    // hair to the shoulders · a ponytail · a scarf · up
    const hs = fine ? 14 : 7, hr = fine ? 8 : 4, cap = (st, sl, k = 1, z = -0.022) => b.ball(0, 1.545, z, 0.158 * k, 0.172 * k, 0.160 * k, hs, hr, 1, sl, st, 0, { from: 0.36 });
    for (const st of [0, 1, 2, 3]) cap(st, S.hair, st === 2 ? 1.05 : 1, st === 2 ? -0.038 : -0.022);          // (the scarf is bigger all round, but behind the face, not over it)
    b.lathe(fine ? [[1.27, 0.135, 0.070, -0.075, 0.5], [1.34, 0.158, 0.088, -0.070, 0.3], [1.46, 0.166, 0.110, -0.062, 0], [1.56, 0.150, 0.112, -0.050, 0]] : [[1.28, 0.14, 0.075, -0.07, 0.4], [1.48, 0.162, 0.11, -0.06, 0]], fine ? 12 : 6, 6, S.hair, 0);
    b.ball(0, 1.60, -0.185, 0.045, 0.045, 0.04, fine ? 8 : 4, fine ? 5 : 3, 1, S.trim, 1); b.lathe(fine ? [[1.16, 0.006, 0.006, -0.27, 1], [1.24, 0.040, 0.036, -0.265, 0.8], [1.38, 0.058, 0.050, -0.245, 0.45], [1.52, 0.050, 0.045, -0.222, 0.15], [1.60, 0.028, 0.028, -0.19, 0]] : [[1.17, 0.01, 0.01, -0.27, 1], [1.38, 0.058, 0.05, -0.245, 0.45], [1.6, 0.03, 0.03, -0.19, 0]], fine ? 8 : 4, 6, S.hair, 1);
    b.ball(0, 1.47, -0.175, 0.060, 0.050, 0.045, fine ? 8 : 4, fine ? 5 : 3, 1, S.hair, 2); for (const s of fine ? [-1, 1] : [1]) b.lathe([[1.15, 0.030, 0.008, -0.225, 1], [1.30, 0.036, 0.012, -0.215, 0.5], [1.46, 0.018, 0.012, -0.185, 0]], fine ? 6 : 4, 6, S.hair, 2, { x: s * 0.035 });
    b.ball(0, 1.70, -0.090, 0.075, 0.066, 0.075, fine ? 10 : 5, fine ? 6 : 3, 1, S.hair, 3);
    // the phone: only there when it's lit (the shader folds it away)
    if (fine) b.ball(0.03, 0, 0.05, 0.012, 0.045, 0.072, 4, 2, 3, S.phone, 9, 1);
    return b.done();
}
function legs(b, fine, r, slot, up) {
    for (const p of [4, 5]) {
        b.limb(fine ? [[up, r * 1.25, slot], [0.72, r * 1.2, slot], [0.86, r * 0.95, slot], [0.97, r * 0.8, slot]] : [[up, r * 1.2, slot], [0.97, r * 0.85, slot]], fine ? 7 : 3, p);
        b.ball(0, 0.036, 0.045, 0.047, 0.038, 0.105, fine ? 8 : 5, fine ? 5 : 3, p, S.shoe, -1, 2, b.tiny ? { seg: 3, rows: 2 } : {});          // (w 2: a shoe, in the foot's own metres)
    }
}
function head(b, fine) {
    b.ball(0, 1.525, 0, 0.148, 0.152, 0.140, fine ? 16 : 7, fine ? 11 : 5, 1, S.skin); if (!fine) { if (b.tiny) { if (!b.any) for (const s of [-1, 1]) b.dot(s * 0.057, 1.536, 0.140, 0.024, 0.034, 1, S.dark); return; } if (!b.tiny) { for (const s of [-1, 1]) b.ball(s * 0.056, 1.538, 0.124, 0.022, 0.030, 0.014, 4, 2, 1, S.dark); b.ball(0, 1.462, 0.126, 0.040, 0.016, 0.014, 4, 2, 1, S.lip); } return; }
    for (const s of [-1, 1]) { b.ball(s * 0.056, 1.540, 0.119, 0.030, 0.036, 0.016, 8, 5, 1, S.white); b.ball(s * 0.054, 1.538, 0.131, 0.019, 0.026, 0.009, 7, 4, 1, S.dark); b.ball(s * 0.054 + 0.006, 1.548, 0.139, 0.005, 0.007, 0.004, 4, 3, 1, S.white); b.ball(s * 0.056, 1.600, 0.126, 0.028, 0.006, 0.010, 5, 3, 1, S.hair); b.ball(s * 0.090, 1.490, 0.106, 0.026, 0.017, 0.012, 6, 4, 1, S.lip, -1, 0.5); b.ball(s * 0.145, 1.525, -0.004, 0.018, 0.032, 0.024, 5, 4, 1, S.skin); }
    b.ball(0, 1.510, 0.146, 0.016, 0.014, 0.016, 6, 4, 1, S.skin); b.ball(0, 1.462, 0.124, 0.044, 0.024, 0.018, 10, 5, 1, S.lip); b.ball(0, 1.471, 0.134, 0.034, 0.010, 0.012, 8, 4, 1, S.white);
}
function man(fine, tiny, kind, any) {
    const b = new Build(tiny, kind, any), sg = fine ? 14 : 7;
    b.lathe(fine ? [[0.70, 0.170, 0.125, 0, 0.12], [0.84, 0.172, 0.128, 0, 0.05], [1.00, 0.162, 0.122, 0, 0], [1.15, 0.186, 0.130, 0.004, 0], [1.26, 0.190, 0.115, 0, 0], [1.31, 0.120, 0.085, 0, 0], [1.335, 0.060, 0.058, 0, 0]] : [[0.70, 0.170, 0.125, 0, 0.12], [1.0, 0.162, 0.122, 0, 0], [1.24, 0.19, 0.12, 0, 0], [1.335, 0.055, 0.055, 0, 0]], sg, 0, S.cloth);
    b.ball(0, 1.17, 0.098, 0.050, 0.130, 0.040, fine ? 8 : 4, fine ? 5 : 3, 0, S.shirt); if (fine) { b.ball(0, 1.15, 0.134, 0.016, 0.115, 0.010, 5, 5, 0, S.trim); b.lathe([[1.31, 0.052, 0.052, 0.004, 0], [1.355, 0.050, 0.050, 0.008, 0]], 8, 0, S.shirt); b.lathe([[1.34, 0.047, 0.047, 0.004, 0], [1.42, 0.046, 0.046, 0.012, 0]], 8, 0, S.skin); }
    for (const p of [2, 3]) b.limb(fine ? [[0, 0.070, S.cloth, -0.02], [0.14, 0.066, S.cloth], [0.5, 0.054, S.cloth], [0.86, 0.049, S.cloth], [0.87, 0.043, S.shirt], [0.91, 0.043, S.shirt], [0.915, 0.032, S.skin], [1, 0.046, S.skin, 0.01], [1, 0.036, S.skin, 0.05], [1, 0.004, S.skin, 0.068]] : [[0, 0.066, S.cloth], [0.5, 0.053, S.cloth], [0.88, 0.047, S.cloth], [0.9, 0.04, S.skin], [1, 0.044, S.skin, 0.03], [1, 0.004, S.skin, 0.06]], fine ? 8 : 4, p);
    legs(b, fine, 0.058, S.cloth, 0.02); head(b, fine);
    const hs = fine ? 14 : 7; b.ball(0, 1.545, -0.018, 0.152, 0.160, 0.152, hs, fine ? 7 : 4, 1, S.hair, -1, 0, { from: 0.42 });
    for (const st of [0, 1, 3]) { b.lathe(fine ? [[1.612, 0.150, 0.158, -0.006, 0], [1.606, 0.262, 0.272, 0, 0], [1.616, 0.266, 0.276, 0, 0], [1.628, 0.158, 0.166, -0.006, 0, S.trim], [1.662, 0.156, 0.164, -0.006, 0, S.trim], [1.665, 0.153, 0.161, -0.006, 0], [1.760, 0.138, 0.150, -0.006, 0], [1.785, 0.090, 0.110, -0.006, 0], [1.770, 0.004, 0.004, -0.006, 0]] : [[1.612, 0.265, 0.275, 0, 0], [1.625, 0.16, 0.17, 0, 0], [1.77, 0.135, 0.148, 0, 0], [1.785, 0.004, 0.004, 0, 0]], hs, 1, S.dark, st); }
    for (const st of [1, 3]) b.ball(0, 1.425, 0.055, 0.108, 0.115, 0.090, fine ? 12 : 6, fine ? 7 : 4, 1, st === 3 ? S.white : S.hair, st);
    return b.done();
}

// ── how it moves ──
const MOVES = /* glsl */`
attribute vec4 aK; attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD; attribute vec4 iE; attribute vec4 iF;
uniform vec3 uPal[28]; uniform float uCyc; uniform float uMen; varying vec3 vCol; varying float vSide;
vec3 ry(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z); }
vec3 rx(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
// a foot: [ahead, up, heel up]. While it carries it stays where it is and she goes on
vec3 footAt(float ph, float v) { float p = fract(ph), d = mix(0.62, 0.40, clamp(v / 4.0, 0.0, 1.0)), S = v * d * uCyc; if (p < d) return vec3(S * (0.5 - p / d), 0.0, max(0.0, p / d - 0.7) * 1.6); float t = (p - d) / (1.0 - d), e = t * t * (3.0 - 2.0 * t); return vec3(S * (e - 0.5), sin(3.14159 * t) * (0.13 + 0.030 * v), (1.0 - t) * (0.5 + 0.16 * v) - t * 0.25); }
void limb(vec3 a, vec3 h, vec3 pole, float len, float u, vec3 q, vec3 n, out vec3 P, out vec3 N) {
    vec3 d = h - a; float l = max(length(d), 0.02), b = sqrt(max(0.0004, len * len - l * l)) * 0.5; vec3 m = (a + h) * 0.5 + normalize(pole - d * dot(pole, d) / (l * l) + vec3(0.0, 1e-4, 0.0)) * b * 1.7;
    vec3 c = mix(mix(a, m, u), mix(m, h, u), u), t = normalize(mix(m - a, h - m, u) + vec3(1e-5)), s = normalize(cross(t, pole) + vec3(1e-5, 0.0, 0.0)), w = cross(s, t); P = c + s * q.x + w * q.y + t * q.z; N = s * n.x + w * n.y + t * n.z;
}
void dance(out vec3 P, out vec3 N) {
    float part = aK.x, slot = aK.y, w = aK.w, ph = iB.w, hop = iC.w, v = iE.x, tw = iE.y, k = iE.w, yaw = iA.w, lit = iF.x; vec3 q = position, n = normal;
    float run = clamp(v / 4.0, 0.0, 1.0), beat = ph * 6.28318, bob = (0.030 + 0.028 * run) * abs(sin(beat + 0.6)) - 0.02 * (1.0 - min(1.0, hop * 6.0)), lean = 0.035 + 0.030 * v, up = bob + hop, st = v * 0.42 * uCyc, spin = iF.y;
    if (aK.z > -0.5 && aK.z < 8.5 && abs(aK.z - iD.w) > 0.4) { P = vec3(0.0, -50.0, 0.0); N = vec3(0.0, 1.0, 0.0); vCol = vec3(0.0); vSide = 0.0; return; } if (aK.z > 8.5 && lit < 0.05) q *= 0.0;
    if (part < 0.5) {
        float yk = smoothstep(0.80, 1.20, q.y); q.z *= 1.0 + w * st * 0.62; q.x *= 1.0 + w * (0.10 * hop * 6.0 + 0.10 * abs(spin)); q.x += w * 0.055 * sin(beat) + 0.014 * sin(beat) * (1.0 - w); q.z += w * (0.03 * cos(beat * 2.0) - 0.022 * v) + (q.y - 0.7) * lean * step(0.7, q.y); q.y += w * (0.05 * min(1.0, hop * 5.0) + 0.012 * sin(beat * 2.0));
        float tl = 0.05 * sin(beat); q.x += (q.y - 0.9) * tl * yk; q = ry(q, yaw + tw * yk); n = ry(n, yaw + tw * yk); q.y += up; P = q; N = n;
    } else if (part < 1.5 || part > 5.5) {
        vec3 o = vec3(0.0, 1.37, 0.0); float hy = tw * 0.35 + (iF.z > 5.0 ? iF.z - 10.0 : iF.z) + 0.16 * sin(beat * 0.5 + iF.w * 6.28), nod = -0.10 + 0.05 * sin(beat * 2.0), rl = 0.09 * sin(beat); if (part > 5.5) { q.x += w * 0.10 * sin(beat - 0.9); q.z -= w * (0.035 * v + 0.05 * abs(spin)); q.y += w * (0.05 * sin(beat * 2.0 - 0.8) * run + 0.018 * v + 0.25 * hop); }
        q -= o; float c = cos(rl), s = sin(rl); q = vec3(c * q.x - s * q.y, s * q.x + c * q.y, q.z); n = vec3(c * n.x - s * n.y, s * n.x + c * n.y, n.z); q = rx(q, nod); n = rx(n, nod); q = ry(q, yaw + hy); n = ry(n, yaw + hy); P = q + o + ry(vec3(0.0, up, 0.67 * lean), yaw); N = n;
    } else if (part < 3.5) {
        float s = part < 2.5 ? 1.0 : -1.0; vec3 a = ry(vec3(s * 0.150, 1.245, 0.0), yaw + tw) + ry(vec3(0.0, up, 0.54 * lean), yaw), h = (s > 0.0 ? iB.xyz : iC.xyz) / k, pole = ry(vec3(s * 0.75, -0.75, -0.35), yaw + tw); limb(a, h, pole, 0.56, clamp(w, 0.0, 1.0), q, n, P, N);
    } else {
        float s = part < 4.5 ? 1.0 : -1.0; vec3 f = footAt(ph + (s > 0.0 ? 0.0 : 0.5), v), a = vec3(s * 0.075, 0.80 + up, 0.02), h = vec3(s * 0.070 + 0.03 * sin(beat) * (1.0 - run), f.y + hop * 1.25 + 0.075, f.x); h.z -= f.z * 0.05; if (w > 1.5) { q = rx(q - vec3(0.0, 0.0, 0.09), f.z) + vec3(0.0, 0.0, 0.09); q += vec3(h.x, h.y - 0.075, h.z); n = rx(n, f.z); P = q; N = n; } else limb(a, h, vec3(s * 0.10, 0.12, 1.0), mix(0.745, 0.80, uMen), w, q, n, P, N); P = ry(P, yaw); N = ry(N, yaw);
    }
    if (part > 3.5 && part < 5.5) P.y += dot(P.xz, vec2(sin(yaw), cos(yaw))) * iE.z;          // (uphill: the foot in front stands higher)
    if (iF.z > 5.0) { float cy = 0.94; if (part > 3.5 && part < 5.5) { P = vec3(0.0, cy, 0.0); } else if (P.y < cy) { P.y = cy; } }          // (at a window: what's under the sill isn't there)
    vSide = 0.62 * abs(N.z) + 0.30 * max(N.y, 0.0) + 0.38; P *= k; vec3 col = slot < 0.5 ? uPal[int(iD.x + 0.5)] : slot < 1.5 ? uPal[int(iD.z + 0.5)] : slot < 2.5 ? uPal[int(iD.y + 0.5)] : slot < 3.5 ? uPal[iF.w > 0.55 && uMen < 0.5 ? 24 : 23] : slot < 4.5 ? uMen > 0.5 ? uPal[25] : (fract(iF.w * 5.0) < 0.5 ? uPal[24] * 0.95 : uPal[int(iD.x + 0.5)] * 0.55) : slot < 5.5 ? uPal[22] : slot < 6.5 ? uPal[23] : slot < 7.5 ? (w > 0.25 ? uPal[int(iD.z + 0.5)] * vec3(1.0, 0.80, 0.76) : vec3(0.42, 0.07, 0.09)) : slot < 8.5 ? uPal[24] : slot < 9.5 ? vec3(1.0, 0.97, 0.9) * (1.0 + 2.0 * lit) : slot < 10.5 ? uPal[int((iF.w < 0.38 ? (iF.w < 0.2 ? 24.0 : 9.0) : iD.x) + 0.5)] : (fract(iF.w * 7.0) < 0.5 ? uPal[int(iD.z + 0.5)] * 0.9 : uPal[25]);
    if (uMen < 0.5 && iD.w > 1.5 && iD.w < 2.5 && slot > 1.5 && slot < 2.5) col = uPal[int(mod(iD.x + 5.0, 12.0) + 0.5)]; if (part < 0.5) col *= mix(1.0, 0.80, w); vCol = col; P += iA.xyz;
}`;
const patch = (m, U, depth) => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + MOVES).replace("#include <begin_vertex>", depth ? "vec3 rgP, rgN; dance(rgP, rgN); vec3 transformed = rgP;" : "vec3 transformed = rgP;"); if (!depth) { sh.vertexShader = sh.vertexShader.replace("#include <beginnormal_vertex>", "vec3 rgP, rgN; dance(rgP, rgN); vec3 objectNormal = rgN;"); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCol; varying float vSide; uniform float uGlow; uniform vec3 uWarm;").replace("#include <color_fragment>", "diffuseColor.rgb *= vCol;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vCol * uWarm * uGlow * vSide;"); } }; m.customProgramCacheKey = () => "ringfolk" + (depth ? "D" : ""); return m; };

const NAMES = ["iA", "iB", "iC", "iD", "iE", "iF"], _s = new THREE.Sphere(), _f = new THREE.Frustum(), _m = new THREE.Matrix4();
export class Crowd {
    /** n: how many at most; near: how many of them close enough to have a face; shadow: the near ones throw a real one. close, simple: metres; nobody farther off has a face, and beyond that they're drawn simpler still. */
    constructor({ n = 400, near = 24, men = false, shadow = true, close = 26, simple = 30 } = {}) {
        this.n = n; this.men = men; this.nearN = near; this.group = new THREE.Group(); this.group.name = "rgCrowd"; this.U = { uPal: { value: PAL.map(c => new THREE.Color(c)) }, uCyc: { value: 0.45 }, uMen: { value: men ? 1 : 0 }, uGlow: { value: men ? 0.72 : 0.56 }, uWarm: { value: new THREE.Color("#ffcf9a") } };
        const mat = patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), this.U), dep = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), this.U, true); this.mats = [mat, dep];
        const mk = (g, c, sh) => { g.instanceCount = 0; for (const k of NAMES) { const a = new THREE.InstancedBufferAttribute(new Float32Array(c * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.castShadow = sh; m.customDepthMaterial = dep; m.userData.shared = true; m.renderOrder = 2; m.userData.cap = c; this.group.add(m); return m; };
        const fig = men ? man : woman, four = (name, fine, tiny, c) => [0, 1, 2, 3].map(k => { const m = mk(fig(fine, tiny, k), c, false); m.name = name; return m; }); this.near = four("rgNear", true, false, Math.max(1, near)); this.far = four("rgFar", false, false, n); this.tiny = four("rgTiny", false, true, n); this.close = close; this.simple = simple;
        // the shadows of the near ones are the simple figure's: it's drawn when the light looks, and not when we do
        if (shadow) { const m = this.shade = mk(fig(false, true, 0, true), Math.max(1, near), true); m.name = "rgShade"; m.onBeforeShadow = () => { m.geometry.instanceCount = this.shades; }; m.onAfterShadow = () => { m.geometry.instanceCount = 0; }; } this.shades = 0;
        // under everybody a soft dark spot; in every hand that has one, a light
        const spot = new THREE.InstancedBufferGeometry(); spot.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); spot.setIndex([0, 2, 1, 0, 3, 2]); this.spotA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.spotA.setUsage(THREE.DynamicDrawUsage); spot.setAttribute("iA", this.spotA);
        const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { k: { value: 0.42 } }, vertexShader: "attribute vec4 iA; varying vec2 v; void main() { v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(iA.xyz + vec3(position.x * iA.w, 0.0, position.z * iA.w), 1.0); }", fragmentShader: "varying vec2 v; uniform float k; void main() { float d = 1.0 - min(1.0, length(v)); gl_FragColor = vec4(0.0, 0.0, 0.02, k * d * d * (3.0 - 2.0 * d)); }" });
        this.spots = new THREE.Mesh(spot, sm); this.spots.frustumCulled = false; this.spots.renderOrder = 1; this.spots.name = "rgSpots"; this.group.add(this.spots); this.mats.push(sm);
        const pg = new THREE.BufferGeometry(); this.glowP = new THREE.BufferAttribute(new Float32Array(n * 3), 3); this.glowK = new THREE.BufferAttribute(new Float32Array(n), 1); pg.setAttribute("position", this.glowP); pg.setAttribute("k", this.glowK); const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: { value: 400 } }, vertexShader: "attribute float k; varying float a; uniform float h; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; a = k; gl_PointSize = clamp(h * 0.55 * projectionMatrix[1][1] / -p.z, 5.0, 90.0); }", fragmentShader: "varying float a; void main() { float d = 1.0 - min(1.0, length(gl_PointCoord - 0.5) * 2.0); float c = smoothstep(0.72, 0.95, d); gl_FragColor = vec4(mix(vec3(1.0, 0.86, 0.62), vec3(1.0, 0.98, 0.94), c) * a, (d * d * 0.55 + c) * a); }" });
        this.glows = new THREE.Points(pg, pm); this.glows.frustumCulled = false; this.glows.renderOrder = 5; this.glows.name = "rgGlow"; this.group.add(this.glows); this.mats.push(pm); this.L = Array.from({ length: n }, (_, i) => look(i, men)); this.rows = []; for (let i = 0; i < n; i++) this.rows.push({ d: 0, a: new Float32Array(24) }); this.count = 0; this.list = [];
    }
    begin(cam) { this.cam = cam; this.count = this.spotN = this.glowN = 0; this.list.length = 0; if (cam) { cam.updateMatrixWorld(); this.group.updateWorldMatrix(true, false); _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, _m.copy(cam.matrixWorld).invert()).multiply(this.group.matrixWorld)); this.eye = (this.eye || new THREE.Vector3()).setFromMatrixPosition(cam.matrixWorld); this.group.worldToLocal(this.eye); } }
    put(i, x, y, z, yaw, o) {
        const L = this.L[i % this.n], k = L.k * (o.size || 1), hop = o.hop || 0, lit = o.glow || 0, H = o.R; if (this.spotN < this.n) { const s = this.spotN++ * 4, a = this.spotA.array; a[s] = x; a[s + 1] = (o.ground ?? y) + 0.02; a[s + 2] = z; a[s + 3] = 0.42 * Math.max(0.5, 1 - hop); }
        if (lit > 0.02 && H && this.glowN < this.n) { const g = this.glowN++; this.glowP.setXYZ(g, H.x, H.y + 0.06, H.z); this.glowK.setX(g, lit); }
        if (this.cam) { _s.center.set(x, y + 0.9, z); _s.radius = 1.3; if (!_f.intersectsSphere(_s)) return; } if (this.count >= this.n) return; const r = this.rows[this.count++], a = r.a, e = this.eye; r.d = e ? (x - e.x) ** 2 + (y + 1 - e.y) ** 2 + (z - e.z) ** 2 : 0; const c = Math.cos(yaw), s = Math.sin(yaw), ph = o.ph || 0, v = o.v || 0, sw = Math.sin(ph * TAU) * (0.10 + 0.04 * v);
        a[0] = x; a[1] = y; a[2] = z; a[3] = yaw; const P = o.L, fr = (j, S) => { const lx = S * 0.24, lz = 0.12 + S * sw; a[j] = c * lx + s * lz; a[j + 1] = 0.92 + 0.03 * v + hop * 1.4; a[j + 2] = -s * lx + c * lz; }; if (P) { a[4] = P.x - x; a[5] = P.y - y; a[6] = P.z - z; } else fr(4, 1); a[7] = ph; if (H) { a[8] = H.x - x; a[9] = H.y - y; a[10] = H.z - z; } else fr(8, -1); a[11] = hop;
        a[12] = L.a; a[13] = L.b; a[14] = L.c; a[15] = L.s; a[16] = v; a[17] = o.twist || 0; a[18] = o.tilt || 0; a[19] = k; a[20] = lit; a[21] = o.spin || 0; a[22] = (o.turn || 0) + (o.cut ? 10 : 0); a[23] = L.d; this.list.push(r);
    }
    end() {
        const l = this.list, c2 = this.close ** 2, s2 = this.simple ** 2; l.sort((a, b) => a.d - b.d); const nn = Math.min(this.nearN, l.length); let k = 0; while (k < nn && l[k].d < c2) k++; const row = (g, i, r) => { const o = i * 4; NAMES.forEach((q, j) => { const a = g.attributes[q].array, f = j * 4; a[o] = r[f]; a[o + 1] = r[f + 1]; a[o + 2] = r[f + 2]; a[o + 3] = r[f + 3]; }); }, sent = (g, c) => { for (const q of NAMES) { const A = g.attributes[q]; A.clearUpdateRanges(); A.addUpdateRange(0, c * 4); A.needsUpdate = true; } };
        const fill = (M, from, to) => { const c = [0, 0, 0, 0]; for (let i = from; i < to; i++) { const r = l[i].a, s = r[15] & 3; row(M[s].geometry, c[s]++, r); } M.forEach((m, s) => { m.geometry.instanceCount = c[s]; m.visible = c[s] > 0; if (c[s]) sent(m.geometry, c[s]); }); };
        fill(this.near, 0, k); let e = k; while (e < l.length && l[e].d < s2) e++; fill(this.far, k, e); fill(this.tiny, e, l.length); if (this.shade) { this.shades = Math.min(k, this.nearN); for (let i = 0; i < this.shades; i++) row(this.shade.geometry, i, l[i].a); this.shade.visible = this.shades > 0; if (this.shades) sent(this.shade.geometry, this.shades); } this.spots.geometry.instanceCount = this.spotN; this.spotA.needsUpdate = true; this.glows.geometry.setDrawRange(0, this.glowN); this.glows.visible = this.glowN > 0; this.glowP.needsUpdate = this.glowK.needsUpdate = true; this.drawn = [k, e - k, l.length - e];
    }
    dispose() { this.group.removeFromParent(); for (const m of [...this.near, ...this.far, ...this.tiny, ...(this.shade ? [this.shade] : []), this.spots, this.glows]) m.geometry.dispose(); for (const m of this.mats) m.dispose(); }
}
