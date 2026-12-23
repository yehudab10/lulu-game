// features/jewels/forge.js — THE TOOLS THE PIECES ARE MADE WITH: metal, stones, pearls, built into plain corners that go straight into Lulu's one mesh (lulu/doll.js), on frames fit.js measured on her.
// q = how fine: 0 near (a mirror, a face to talk to: cut stones with their facets, links, claws), 1 middle, 2 far (a glint).
// A corner knows what the light does with it (KIND): the doll's own metal and cloth, and GEM = a cut stone, whose facets flash as she or the lens moves. No picture, no draw of its own.
import * as THREE from "three";
import { V3 } from "./fit.js";
const { add, sub, cross, norm, dot } = V3;
export const CLOTH = 0, METAL = 3, GLOW = 4, GEM = 5, PEARL = 6;
const lin = new Map(), C = new THREE.Color();
export const color = h => { let c = lin.get(h); if (!c) { C.set(h); c = [C.r, C.g, C.b]; lin.set(h, c); } return c; };
export const GOLD = "#f0b93a", ROSE = "#e59a7c", WHITE = "#dfe6ee", DARK = "#8b6a22", STONES = { diamond: "#eef7ff", ruby: "#e3122f", emerald: "#0aa45a", sapphire: "#1f4fe0", citrine: "#f3a21a", topaz: "#49b9e8", amethyst: "#9a45dc", pink: "#ff7fb6", onyx: "#17151c", glass: "#dfeee6" };
/** p in a frame: x along, y up, z out */
const at = (F, x, y, z) => [F.o[0] + F.x[0] * x + F.y[0] * y + F.z[0] * z, F.o[1] + F.x[1] * x + F.y[1] * y + F.z[1] * z, F.o[2] + F.x[2] * x + F.y[2] * y + F.z[2] * z];
const dir = (F, x, y, z) => [F.x[0] * x + F.y[0] * y + F.z[0] * z, F.x[1] * x + F.y[1] * y + F.z[1] * z, F.x[2] * x + F.y[2] * y + F.z[2] * z];
/** a frame moved (and turned round its own z by `t`) */
export const move = (F, x = 0, y = 0, z = 0, t = 0) => { const c = Math.cos(t), s = Math.sin(t); return { ...F, o: at(F, x, y, z), x: dir(F, c, s, 0), y: dir(F, -s, c, 0) }; };
/** a frame tipped back round its own x (+ = its top away from us) */
export const tip = (F, a) => { const c = Math.cos(a), s = Math.sin(a); return { ...F, y: dir(F, 0, c, -s), z: dir(F, 0, s, c) }; };
export const yaw = (F, a) => { const c = Math.cos(a), s = Math.sin(a); return { ...F, x: dir(F, c, 0, -s), z: dir(F, s, 0, c) }; };

export class Work {
    constructor(q = 0) { this.q = q; this.P = []; this.N = []; this.C = []; this.K = []; this.J = []; this.W = []; this.I = []; }
    get n() { return this.P.length / 3; }
    corner(p, n, c, kind, gloss, fuzz, F, ao = 1) { const i = this.P.length / 3; this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); this.C.push(c[0], c[1], c[2], ao); this.K.push(kind, gloss, fuzz); for (let e = 0; e < 4; e++) { this.J.push(F.J[e]); this.W.push(F.W[e]); } return i; }
    /** a flat little face */
    facet(a, b, c, col, kind, F, gloss = 1, flip = null) { let n = norm(cross(sub(b, a), sub(c, a))); if (flip && dot(n, flip) < 0) { [b, c] = [c, b]; n = n.map(q => -q); } const i = this.corner(a, n, col, kind, gloss, 0, F); this.corner(b, n, col, kind, gloss, 0, F); this.corner(c, n, col, kind, gloss, 0, F); this.I.push(i, i + 1, i + 2); }
    /** A CUT STONE, its table toward z. pts: its outline [[x, y]] counter-clockwise; r = its size, h = how high it stands, deep: a point behind it too (one that hangs free) */
    stone(F, pts, h, hex, { deep = 0, table = 0.56, z = 0, cx = 0, cy = 0 } = {}) {
        const c = color(hex), n = pts.length, big = Math.abs(pts[0][0] - cx) + Math.abs(pts[0][1] - cy) > 0.0085, O = pts.map(([x, y]) => at(F, x, y, z)), out = F.z;
        if (this.q > 1) { const top = at(F, cx, cy, z + h); for (let i = 0; i < n; i += 2) this.facet(O[i], O[(i + 2) % n], top, c, GEM, F, 1, out); return; }
        if (this.q > 0) { const T = pts.map(([x, y]) => at(F, cx + (x - cx) * table, cy + (y - cy) * table, z + h)); for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; this.facet(O[i], O[j], T[(i + 1) % n], c, GEM, F, 1, out); this.facet(O[j], T[(j + 1) % n], T[(i + 1) % n], c, GEM, F, 1, out); } for (let i = 3; i < n - 1; i += 2) this.facet(T[1], T[i], T[i + 2 > n - 1 ? n - 1 : i + 2], c, GEM, F, 1, out); }
        else if (n <= 8 && !big) { const T = pts.map(([x, y], i) => { const [u, v] = pts[(i + 1) % n]; return at(F, cx + ((x + u) / 2 - cx) * (table + 0.06), cy + ((y + v) / 2 - cy) * (table + 0.06), z + h); }), m = at(F, cx, cy, z + h * 1.10); for (let i = 0; i < n; i++) { const k = (i + n - 1) % n; this.facet(O[i], O[(i + 1) % n], T[i], c, GEM, F, 1, out); this.facet(T[k], O[i], T[i], c, GEM, F, 1, out); if (n > 5) this.facet(m, T[k], T[i], c, GEM, F, 1, out); else if (i > 1) this.facet(T[0], T[i - 1], T[i], c, GEM, F, 1, out); } }
        else {
            // (the crown in two rows: kites from the girdle, stars up to the table: every one of them catches the light on its own)
            const M = pts.map(([x, y], i) => { const [u, v] = pts[(i + 1) % n], a = (x + u) / 2, b = (y + v) / 2; return at(F, cx + (a - cx) * 0.80, cy + (b - cy) * 0.80, z + h * 0.62); }), T = pts.map(([x, y]) => at(F, cx + (x - cx) * table, cy + (y - cy) * table, z + h));
            for (let i = 0; i < n; i++) { const j = (i + 1) % n, k = (i + n - 1) % n; this.facet(O[i], O[j], M[i], c, GEM, F, 1, out); this.facet(M[k], O[i], M[i], c, GEM, F, 1, out); this.facet(M[k], M[i], T[i], c, GEM, F, 1, out); this.facet(T[i], M[i], T[j], c, GEM, F, 1, out); } const m = at(F, cx + 0.0001, cy, z + h * 1.10); for (let i = 0; i < n; i++) this.facet(m, T[i], T[(i + 1) % n], c, GEM, F, 1, out);
        }
        if (deep && this.q < 2) { const b = at(F, cx, cy, z - deep), back = dir(F, 0, 0, -1); for (let i = 0; i < n; i += this.q ? 2 : 1) this.facet(O[i], O[(i + (this.q ? 2 : 1)) % n], b, c, GEM, F, 1, back); }
    }
    /** a round one of radius r */
    gem(F, r, hex, { x = 0, y = 0, z = 0, h = 0.62, deep = 0, ry = 1, claws = null, n = 0 } = {}) {
        if (this.q > 1 && r < 0.0055) return; n = n || (this.q ? 8 : r > 0.009 ? 12 : 8); const p = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.13; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r * ry]); }
        this.stone(F, p, r * h, hex, { z: z + (claws ? r * 0.42 : 0.0008), cx: x, cy: y, deep: deep * r }); if (claws) this.setting(F, r, claws, { x, y, z, ry, h: r * 0.62 });
    }
    /** what holds it: a little cup and four claws over its edge */
    setting(F, r, hex, { x = 0, y = 0, z = 0, ry = 1, h = 0.004, claw = 4 } = {}) {
        if (this.q > 1) return; const n = this.q ? 6 : r > 0.0085 ? 12 : r > 0.0036 ? 8 : 6, c = color(hex), a = i => (i / n) * Math.PI * 2, ring = (k, zz) => Array.from({ length: n }, (_, i) => at(F, x + Math.cos(a(i)) * r * k, y + Math.sin(a(i)) * r * k * ry, zz)), A = ring(0.78, z - 0.0006), B = ring(1.07, z + h), D = ring(0.94, z + h * 1.02), N = i => dir(F, Math.cos(a(i)), Math.sin(a(i)), 0.1), I = [];
        for (let i = 0; i < n; i++) I.push([this.corner(A[i], N(i), c, METAL, 0.8, 0, F), this.corner(B[i], N(i), c, METAL, 0.8, 0, F), ...(r > 0.0085 ? [this.corner(D[i], F.z, c, METAL, 0.8, 0, F)] : [])]); for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const [p, q] of r > 0.0085 ? [[0, 1], [1, 2]] : [[0, 1]]) this.I.push(I[i][p], I[j][p], I[j][q], I[i][p], I[j][q], I[i][q]); }
        if (!this.q && claw && r > 0.0072) for (let i = 0; i < claw; i++) { const t = (i + 0.5) / claw * Math.PI * 2; this.ball(F, r * 0.17, hex, { x: x + Math.cos(t) * r * 0.99, y: y + Math.sin(t) * r * ry * 0.99, z: z + h * 1.25, n: 4, m: 2 }); }
    }
    /** a ball (stretched: rx, ry, rz) of metal, or a pearl: a light of its own and a soft glowing edge */
    ball(F, r, hex, { x = 0, y = 0, z = 0, ry = 1, rz = 1, n = 0, m = 0, kind = METAL, gloss = 0.85, fuzz = 0 } = {}) {
        if (this.q > 1 && r < 0.006) return; n = n || [r > 0.008 ? 12 : 8, 6, 4][this.q]; m = m || [r > 0.008 ? 7 : 5, 4, 3][this.q]; const c = color(hex), b = this.n;
        for (let i = 0; i <= m; i++) { const t = Math.PI * i / m, s = Math.sin(t), k = Math.cos(t); for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, u = Math.cos(a) * s, v = k, w = Math.sin(a) * s; this.corner(at(F, x + u * r, y + v * r * ry, z + w * r * rz), norm(dir(F, u, v / ry, w / rz)), c, kind, gloss, fuzz, F); } }
        for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const p = b + i * n + j, q = b + i * n + (j + 1) % n; if (i) this.I.push(p, q, p + n); if (i < m - 1) this.I.push(q, q + n, p + n); }
    }
    pearl(F, r, o = {}) { this.ball(F, r, o.hex || "#fffaf2", { ...o, kind: PEARL, gloss: 1, fuzz: 0 }); }
    /** A wire along frames (its middle = their o): a, b = half its width and half its height (numbers or i → number) */
    wire(Fs, a, b, hex, { sides = 0, kind = METAL, gloss = 0.85, fuzz = 0, loop = false, z = 0 } = {}) {
        const n = sides || [6, 5, 3][this.q], c = color(hex), g = this.n, L = Fs.length, A = typeof a === "function" ? a : () => a, B = typeof b === "function" ? b : () => b;
        Fs.forEach((F, i) => { for (let j = 0; j < n; j++) { const t = (j + 0.5) / n * Math.PI * 2, u = Math.cos(t), v = Math.sin(t); this.corner(at(F, 0, u * A(i), v * B(i) + z), norm(dir(F, 0, u / Math.max(1e-4, A(i)), v / Math.max(1e-4, B(i)))), c, kind, gloss, fuzz, F); } });
        for (let i = 0; i < (loop ? L : L - 1); i++) for (let j = 0; j < n; j++) { const p = g + i * n + j, q = g + i * n + (j + 1) % n, r = g + ((i + 1) % L) * n + j, s = g + ((i + 1) % L) * n + (j + 1) % n; this.I.push(p, r, s, p, s, q); }
    }
    /** a ring of wire in the plane of a frame: R wide, r thick; from, to: only an arc */
    hoop(F, R, r, hex, { x = 0, y = 0, z = 0, ry = 1, from = 0, to = Math.PI * 2, n = 0, thick = null, flat = 1, kind = METAL, sides = 0 } = {}) {
        n = n || [Math.max(12, Math.min(28, Math.round(R * 900))), 10, 6][this.q]; const loop = to - from > 6.28, Fs = []; for (let i = 0; i < (loop ? n : n + 1); i++) { const a = from + (to - from) * i / n, u = Math.cos(a), v = Math.sin(a); Fs.push({ o: at(F, x + u * R, y + v * R * ry, z), x: dir(F, -v, u, 0), y: F.z, z: dir(F, u, v, 0), J: F.J, W: F.W }); }
        this.wire(Fs, r * flat, thick ? i => thick(from + (to - from) * i / n) * r : r, hex, { loop, kind, sides });
    }
    /** a flat shape cut out of a sheet, its edge rounded: pts [[x, y]] round it, d = how thick; holes none */
    plate(F, pts, d, hex, { kind = METAL, gloss = 0.8, bevel = 0.0016, puff = 0, z = 0, fuzz = 0 } = {}) {
        if (THREE.ShapeUtils.area(pts.map(p => new THREE.Vector2(p[0], p[1]))) < 0) pts = pts.slice().reverse(); const n = pts.length, c = color(hex), T = THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p[0], p[1])), []), nn = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
        const row = (k, zz, tilt) => pts.map((p, i) => this.corner(at(F, p[0] - nn[i][0] * k, p[1] - nn[i][1] * k, zz), norm(dir(F, nn[i][0] * (1 - tilt), nn[i][1] * (1 - tilt), 0.05 + tilt)), c, kind, gloss, fuzz, F)); const A = row(0, z, 0), B = this.q > 1 ? A : row(0, z + d - bevel, 0.25), D = row(this.q > 1 ? 0 : bevel, z + d, puff ? 0.72 : 0.95);
        const join = (p, q) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.I.push(p[i], p[j], q[j], p[i], q[j], q[i]); } }; if (B !== A) join(A, B); join(B, D); for (const t of T) this.I.push(D[t[0]], D[t[1]], D[t[2]]);
    }
    /** → a level of a doll's shape (lulu/doll.js › parseShape's answer) */
    done() {
        // (every face turned the way its corners look: nobody above has to think about it)
        { const P = this.P, N = this.N, I = this.I; for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[c] - P[a], y2 = P[c + 1] - P[a + 1], z2 = P[c + 2] - P[a + 2]; if ((y1 * z2 - z1 * y2) * (N[a] + N[b] + N[c]) + (z1 * x2 - x1 * z2) * (N[a + 1] + N[b + 1] + N[c + 1]) + (x1 * y2 - y1 * x2) * (N[a + 2] + N[b + 2] + N[c + 2]) < 0) { const q = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = q; } } }
        const n = this.n, L = { n, bits: { all: [0, this.I.length] }, P: new Int16Array(n * 4), N: new Int8Array(n * 4), T: new Uint16Array(n * 2), C: new Uint8Array(n * 4), K: new Uint8Array(n * 4), J: new Uint8Array(n * 4), W: new Uint8Array(n * 4), I: Uint16Array.from(this.I) }, u = 992 / 1024 * 65535, v = 288 / 1024 * 65535;
        for (let i = 0; i < n; i++) {
            for (let e = 0; e < 3; e++) { L.P[i * 4 + e] = Math.round(this.P[i * 3 + e] / 2.5 * 32767); L.N[i * 4 + e] = Math.round(this.N[i * 3 + e] * 127); L.C[i * 4 + e] = Math.min(255, Math.round(Math.sqrt(this.C[i * 4 + e]) * 255)); } L.C[i * 4 + 3] = Math.round(this.C[i * 4 + 3] * 255); L.T[i * 2] = u; L.T[i * 2 + 1] = v;
            L.K[i * 4 + 1] = this.K[i * 3]; L.K[i * 4 + 2] = Math.round(this.K[i * 3 + 1] * 255); L.K[i * 4 + 3] = Math.round(this.K[i * 3 + 2] * 255); let left = 255; for (let e = 0; e < 4; e++) { const w = e === 3 ? left : Math.min(left, Math.round(this.W[i * 4 + e] * 255)); L.J[i * 4 + e] = this.J[i * 4 + e]; L.W[i * 4 + e] = w; left -= w; } if (left > 0) L.W[i * 4] += left;
        } return L;
    }
}
