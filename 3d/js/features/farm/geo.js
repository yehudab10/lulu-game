// features/farm/geo.js — a tiny geometry baker for code-built places: boxes, primitives, raw quads, sticks between two
// points, discs — all vertex-coloured, non-indexed (flat-shaded), baked into ONE BufferGeometry (one draw call).
import * as THREE from "three";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
const PRIM = {};
function prim(name) {
    if (PRIM[name]) return PRIM[name];
    let g;
    switch (name) {
        case "ico0": g = new THREE.IcosahedronGeometry(1, 0); break;
        case "ico1": g = new THREE.IcosahedronGeometry(1, 1); break;
        case "cone": g = new THREE.ConeGeometry(1, 1, 8).translate(0, 0.5, 0); break;
        case "cone4": g = new THREE.ConeGeometry(1, 1, 4).translate(0, 0.5, 0); break;
        case "cone12": g = new THREE.ConeGeometry(1, 1, 14).translate(0, 0.5, 0); break;
        case "cyl": g = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0); break;
        case "cyl12": g = new THREE.CylinderGeometry(1, 1, 1, 14).translate(0, 0.5, 0); break;
        case "dome": g = new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2); break;
        default: g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    }
    g = g.index ? g.toNonIndexed() : g;
    return (PRIM[name] = g.attributes.position.array);
}
export const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export class Geo {
    constructor(seed = 7) { this.pos = []; this.col = []; this.uv = []; this.rnd = mulberry(seed); }
    get tris() { return this.pos.length / 9; }
    _v(x, y, z, r, g, b, u = 0, v = 0) { this.pos.push(x, y, z); this.col.push(r, g, b); this.uv.push(u, v); }
    /** a primitive: base centre (x, y, z), yaw `rot`, scaled; `jit` = a little brightness per face; `tilt` = [rx, rz] */
    prim(name, x, y, z, rot, sx, sy, sz, color, jit = 0, tilt = null) {
        const P = prim(name);
        if (tilt) _q.setFromEuler(_e.set(tilt[0], rot, tilt[1], "YXZ")); else _q.setFromAxisAngle(_p.set(0, 1, 0), rot);
        _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
        _c.set(color);
        const e = _m.elements;
        for (let i = 0; i < P.length; i += 9) {
            const k = jit ? 1 + (this.rnd() - 0.5) * jit : 1;
            for (let j = 0; j < 9; j += 3) {
                const a = P[i + j], b = P[i + j + 1], c = P[i + j + 2];
                this._v(e[0] * a + e[4] * b + e[8] * c + e[12], e[1] * a + e[5] * b + e[9] * c + e[13], e[2] * a + e[6] * b + e[10] * c + e[14], _c.r * k, _c.g * k, _c.b * k);
            }
        }
        return this;
    }
    /** an axis-aligned box by its extents */
    box(x0, x1, y0, y1, z0, z1, color, jit = 0) { return this.prim("box", (x0 + x1) / 2, y0, (z0 + z1) / 2, 0, x1 - x0, y1 - y0, z1 - z0, color, jit); }
    /** a box centred on (x, z), turned */
    rbox(x, y, z, rot, w, h, d, color, jit = 0) { return this.prim("box", x, y, z, rot, w, h, d, color, jit); }
    /** one triangle (counter-clockwise from its visible side) */
    tri(a, b, c, color, k = 1) { _c.set(color); for (const p of [a, b, c]) this._v(p[0], p[1], p[2], _c.r * k, _c.g * k, _c.b * k); return this; }
    /** a quad a → b → c → d (counter-clockwise); `two` = the back face as well (a touch darker) */
    quad(a, b, c, d, color, two = false, k = 1) {
        this.tri(a, b, c, color, k); this.tri(a, c, d, color, k);
        if (two) { this.tri(c, b, a, color, k * 0.72); this.tri(d, c, a, color, k * 0.72); }
        return this;
    }
    /** a convex polygon (a fan), both faces when `two` */
    poly(pts, color, two = false, k = 1) { for (let i = 1; i < pts.length - 1; i++) { this.tri(pts[0], pts[i], pts[i + 1], color, k); if (two) this.tri(pts[i + 1], pts[i], pts[0], color, k * 0.72); } return this; }
    /** a square stick between two points (a brace, a rafter, a leg, an arm) */
    stick(ax, ay, az, bx, by, bz, t, color) {
        const dx = bx - ax, dy = by - ay, dz = bz - az, len = Math.hypot(dx, dy, dz);
        if (len < 1e-4) return this;
        _q.setFromUnitVectors(_p.set(0, 1, 0), _s.set(dx / len, dy / len, dz / len));
        _m.compose(_p.set(ax, ay, az), _q, _s.set(t, len, t));
        _c.set(color);
        const P = prim("box"), e = _m.elements;
        for (let i = 0; i < P.length; i += 3) {
            const a = P[i], b = P[i + 1], c = P[i + 2];
            this._v(e[0] * a + e[4] * b + e[8] * c + e[12], e[1] * a + e[5] * b + e[9] * c + e[13], e[2] * a + e[6] * b + e[10] * c + e[14], _c.r, _c.g, _c.b);
        }
        return this;
    }
    /** a flat chip lying on the ground (a wisp of straw, a stone, a grain): 2 triangles */
    chip(x, y, z, rot, w, l, color) {
        const c = Math.cos(rot), s = Math.sin(rot), hx = w / 2, hz = l / 2, P = (u, v) => [x + u * c + v * s, y, z - u * s + v * c];
        return this.quad(P(-hx, hz), P(hx, hz), P(hx, -hz), P(-hx, -hz), color);
    }
    /** a tuft of grass: a three-sided spike, no base (3 triangles) */
    spike(x, y, z, r, h, color) {
        const a0 = this.rnd() * 6.28, p = [0, 1, 2].map(i => [x + Math.cos(a0 + i * 2.094) * r, y, z + Math.sin(a0 + i * 2.094) * r]), top = [x, y + h, z];
        for (let i = 0; i < 3; i++) this.tri(p[(i + 1) % 3], p[i], top, color, 0.9 + i * 0.08);
        return this;
    }
    /** a flat disc / ellipse facing up (a fan of `n`), wobbling by `wob` for a natural edge */
    disc(x, y, z, rx, rz, color, n = 16, wob = 0, k = 1) {
        const r = [];
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, w = 1 + (wob ? (this.rnd() - 0.5) * wob : 0); r.push([x + Math.sin(a) * rx * w, y, z + Math.cos(a) * rz * w]); }
        for (let i = 0; i < n; i++) this.tri([x, y, z], r[i], r[(i + 1) % n], color, k);
        return this;
    }
    /** a textured quad into a second builder's uv space: bottom-left → clockwise corners given, uv rect [u0, v0, u1, v1] */
    face(a, b, c, d, uvr, two = false) {
        const P = [a, b, c, d], U = [[uvr[0], uvr[1]], [uvr[2], uvr[1]], [uvr[2], uvr[3]], [uvr[0], uvr[3]]];
        for (const i of [0, 1, 2, 0, 2, 3]) this._v(P[i][0], P[i][1], P[i][2], 1, 1, 1, U[i][0], U[i][1]);
        // (the back: the picture turned round, or its words stand in a mirror — PETTING ZOO from inside the farm)
        if (two) for (const i of [2, 1, 0, 3, 2, 0]) this._v(P[i][0], P[i][1], P[i][2], 1, 1, 1, U[i ^ 1][0], U[i][1]);
        return this;
    }
    geometry() {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
        g.computeVertexNormals();
        g.computeBoundingSphere();
        return g;
    }
}
