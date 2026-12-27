// features/space/site/parts.js: 🧱 the bag everything here is built from: round, square and flat pieces, each with its color, merged into one mesh. No game state in here.
import * as THREE from "three";

const TAU = Math.PI * 2;
// ── the bag of parts: every one with its color, how much it shines by itself (x: + = lit windows at night, − = hot metal under the fire) and how glossy it is (y) ──
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const lean = () => Parts.q < 1;                       // (the lightest phones: small things with fewer sides)
const many = n => (Parts.q === 1 ? n : Math.max(5, Math.round(n * Parts.q)));
export class Parts {
    constructor() { this.l = []; }
    add(g, color, o = {}) {
        if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); }
        let thick = 0; if (g.type === "TorusGeometry") { const p = g.parameters; thick = p.tube * 3; if (lean()) g = new THREE.TorusGeometry(p.radius, p.tube, Math.min(p.radialSegments, p.tube < 0.12 ? 3 : 5), Math.max(8, Math.round(p.tubularSegments * 0.6)), p.arc); }
        { g.computeBoundingBox(); const b = g.boundingBox, d = [(b.max.x - b.min.x) * (o.m ? 1 : o.sx ?? 1), (b.max.y - b.min.y) * (o.m ? 1 : o.sy ?? 1), (b.max.z - b.min.z) * (o.m ? 1 : o.sz ?? 1)].sort((p, q) => q - p); g.userData.s = Math.min(Math.hypot(...d) / 2, 1.2 * d[1], thick || 1e9); g.boundingBox = null; }      // (how big it looks from far off: a rail is as big as it is thick)
        if (o.m) g.applyMatrix4(o.m); else { _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.order || "XYZ")), _s.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1)); g.applyMatrix4(_m); }
        const n = g.attributes.position.count, c = new Float32Array(n * 3), f = new Float32Array(n * 2), p = g.attributes.position; _c.set(typeof color === "function" ? "#fff" : color); for (let i = 0; i < n; i++) { if (typeof color === "function") _c.set(color(p.getX(i), p.getY(i), p.getZ(i), i, n)); c[i * 3] = _c.r; c[i * 3 + 1] = _c.g; c[i * 3 + 2] = _c.b; f[i * 2] = o.glow || 0; f[i * 2 + 1] = o.gloss ?? 0.6; }
        for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.setAttribute("aFx", new THREE.BufferAttribute(f, 2)); this.l.push(g); return this;
    }
    /** A round body from a line of [y, r]: cells with their own color, smooth to the eye. color(i up, j round, y) (null = a plate that isn't on yet) */
    round(line, seg, color, o = {}) {
        if (Parts.q !== 1) seg = Math.max(6, seg > 11 ? Math.round(seg * Parts.q / 4) * 4 : seg);
        const pos = [], nor = [], col = [], idx = [], fx = []; for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < seg; j++) {
            const [y0, r0] = line[i], [y1, r1] = line[i + 1], a0 = j / seg * TAU, a1 = (j + 1) / seg * TAU, sl = k => { const p = line[Math.max(0, k - 1)], q = line[Math.min(line.length - 1, k + 1)], dy = q[0] - p[0], dr = q[1] - p[1], L = Math.hypot(dy, dr) || 1; return [dy / L, -dr / L]; }, N0 = o.crisp ? null : sl(i), N1 = o.crisp ? null : sl(i + 1), F = (() => { const dy = y1 - y0, dr = r1 - r0, L = Math.hypot(dy, dr) || 1; return [dy / L, -dr / L]; })();
            const cc = typeof color === "function" ? color(i, j, (y0 + y1) / 2) : color; if (cc == null) continue; const b = pos.length / 3; for (const [y, r, a, m] of [[y0, r0, a0, N0], [y0, r0, a1, N0], [y1, r1, a1, N1], [y1, r1, a0, N1]]) { const q = m || F; pos.push(Math.sin(a) * r, y, Math.cos(a) * r); nor.push(Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]); } _c.set(cc); for (let k = 0; k < 4; k++) { col.push(_c.r, _c.g, _c.b); fx.push(o.glow || 0, o.gloss ?? 0.75); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
        }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("aFx", new THREE.Float32BufferAttribute(fx, 2)); g.setIndex(idx); if (o.m) g.applyMatrix4(o.m); this.l.push(g); return this;
    }
    /** A box by its extents; its foot a little darker (nothing stands in full light at the ground). */
    box(x0, x1, y0, y1, z0, z1, color, o = {}) { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); if (y0 <= 0.06) { const a = Array.from(g.index.array); a.splice(18, 6); g.setIndex(a); } return this.add(g, color, Object.assign({}, o, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2 })); }
    /** A box round its own middle, turned. */
    slab(x, y, z, w, h, d, color, o = {}) { return this.add(new THREE.BoxGeometry(w, h, d), color, Object.assign({ x, y, z }, o)); }
    /** One flat three-cornered (or more) piece in the air, seen from the side its corners go round anticlockwise. */
    flat3(P, color, o = {}) { const g = new THREE.BufferGeometry(), ix = []; g.setAttribute("position", new THREE.Float32BufferAttribute(P.flat(), 3)); for (let i = 1; i < P.length - 1; i++) ix.push(0, i, i + 1); g.setIndex(ix); g.computeVertexNormals(); return this.add(g, color, o); }
    cyl(x, y0, y1, z, r0, r1, color, o = {}) { const s = lean() && r0 < 0.2 && r1 < 0.2; return this.add(new THREE.CylinderGeometry(r1, r0, y1 - y0, s ? 4 : many(o.n || 10), 1, s || !!o.open), color, Object.assign({ x, y: (y0 + y1) / 2, z }, o)); }
    ball(x, y, z, r, color, o = {}) { const s = lean() && r < 0.3; return this.add(s ? new THREE.SphereGeometry(r, r < 0.16 ? 4 : 6, r < 0.16 ? 3 : 4) : new THREE.SphereGeometry(r, many(o.n || 12), Math.ceil(many(o.n || 12) * 0.62)), color, Object.assign({ x, y, z }, o)); }
    /** A beam from a to b, square (w) or round (o.round = sides). */
    beam(a, b, w, color, o = {}) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (L < 1e-3) return this; const g = lean() && w < 0.13 && !o.d ? new THREE.CylinderGeometry(w * 0.58, w * 0.58, L, 3, 1, true) : o.round ? new THREE.CylinderGeometry(w / 2, w / 2, L, o.round, 1, true) : new THREE.BoxGeometry(w, L, o.d || w); _q.setFromUnitVectors(_p.set(0, 1, 0), _s.set((b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L)); return this.add(g, color, Object.assign({}, o, { m: new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, new THREE.Vector3(1, 1, 1)) })); }
    /** Flat pieces on the ground, painted one over the other in the order they come (site/mat.js › ground). pts = [[x, z] …], a fan. */
    flat(pts, color, y = 0.05) { const n = pts.length, p = new Float32Array(n * 3), N = new Float32Array(n * 3), ix = []; pts.forEach((q, i) => { p.set([q[0], y, q[1]], i * 3); N[i * 3 + 1] = 1; }); let A = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } for (let i = 1; i < n - 1; i++) A < 0 ? ix.push(0, i, i + 1) : ix.push(0, i + 1, i); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex(ix); return this.add(g, color, { gloss: 0 }); }
    rect(x0, x1, z0, z1, color) { return this.flat([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], color); }
    disc(x, z, r, color, n = 28) { return this.flat(Array.from({ length: n }, (_, i) => [x + Math.sin(i / n * 6.28318) * r, z + Math.cos(i / n * 6.28318) * r]), color); }
    ring(x, z, r0, r1, color, n = 32) { for (let i = 0; i < n; i++) { const a = i / n * 6.28318, b = (i + 1) / n * 6.28318, p = (r, t) => [x + Math.sin(t) * r, z + Math.cos(t) * r]; this.flat([p(r0, a), p(r1, a), p(r1, b), p(r0, b)], color); } return this; }
    /** A road through points, w wide, round corners. */
    way(pts, w, color, n = 24) { const C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, "centripetal"), P = C.getPoints(n), E = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [-(b.z - a.z) / L * w / 2, (b.x - a.x) / L * w / 2]; }); for (let i = 0; i < n; i++) this.flat([[P[i].x - E[i][0], P[i].z - E[i][1]], [P[i].x + E[i][0], P[i].z + E[i][1]], [P[i + 1].x + E[i + 1][0], P[i + 1].z + E[i + 1][1]], [P[i + 1].x - E[i + 1][0], P[i + 1].z - E[i + 1][1]]], color); return this; }
    build() { if (!this.l.length) return null; const l = this.l; this.l = []; for (const q = merge(l);;) { const r = q.next(); if (r.done) return r.value; } }
    /** The same, a slice a step. */
    *slices() { const l = this.l; this.l = []; return l.length ? yield* merge(l) : null; }
}
const A = { position: 3, normal: 3, color: 3, aFx: 2 };
/** Pieces of the bag into one shape, about 12000 corners a step; what each was is kept in userData.parts: [first, count, how big it looks, its middle x, y, z, its radius]. */
export function* merge(L) {
    let n = 0, m = 0, done = 0; for (const g of L) { n += g.attributes.position.count; m += g.index.count; } const out = new THREE.BufferGeometry(), I = new Uint32Array(m), parts = [], arr = {}; let i0 = 0, v0 = 0; for (const k in A) arr[k] = new Float32Array(n * A[k]);
    for (const g of L) {
        const c = g.attributes.position.count, ix = g.index.array; if ((done += c) > 12000) { done = c; yield; } for (const k in A) if (g.attributes[k]) arr[k].set(g.attributes[k].array, v0 * A[k]); for (let i = 0; i < ix.length; i++) I[i0 + i] = ix[i] + v0;
        g.computeBoundingSphere(); const b = g.boundingSphere, p = b.center; parts.push([i0, ix.length, g.userData.s || b.radius, p.x, p.y, p.z, b.radius]); i0 += ix.length; v0 += c; g.dispose();
    }
    for (const k in A) out.setAttribute(k, new THREE.BufferAttribute(arr[k], A[k])); out.setIndex(new THREE.BufferAttribute(I, 1)); out.userData.parts = parts; out.computeBoundingSphere(); return out;
}
/** A bent pipe through points, its thickness following r(u). */
export function pipe(pts, r, n = 18, m = 10) {
    const C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(C, n, 1, m, false), p = g.attributes.position, N = g.attributes.normal; let k = 0; const o = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { C.getPointAt(i / n, o); const R = typeof r === "function" ? r(i / n) : r; for (let j = 0; j <= m; j++, k++) p.setXYZ(k, o.x + N.getX(k) * R, o.y + N.getY(k) * R, o.z + N.getZ(k) * R); } return g;
}
/** How round the round things are made (1 = as written): the maker of a place sets it for a while. */
Parts.q = 1;
