// features/broadway/kit.js — the carpentry: Bag = many boxes / cylinders / balls in their own colours, one draw. painted() = a canvas flat.
import * as THREE from "three";
import { readBoth } from "../../core/twoway.js";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color(), _v = new THREE.Vector3(), _n3 = new THREE.Matrix3();
export class Bag {
    constructor() { this.P = []; this.N = []; this.C = []; this.I = []; this.base = null; }
    /** Everything added from here on is placed by this matrix as well (null = none). */
    at(x = 0, y = 0, z = 0, ry = 0) { this.base = x || y || z || ry ? new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)) : null; return this; }
    geo(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
        _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); if (this.base) _m.premultiply(this.base);
        _n3.getNormalMatrix(_m); _c.set(color);
        const p = g.attributes.position, n = g.attributes.normal, b = this.P.length / 3, ix = g.index;
        for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(_m); this.P.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(n, i).applyMatrix3(_n3).normalize(); this.N.push(_v.x, _v.y, _v.z); this.C.push(_c.r, _c.g, _c.b); }
        if (ix) for (let i = 0; i < ix.count; i++) this.I.push(b + ix.getX(i)); else for (let i = 0; i < p.count; i++) this.I.push(b + i);
        g.dispose(); return this;
    }
    /** A box from corner to corner. */
    box(c, x0, x1, y0, y1, z0, z1) { return this.geo(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); }
    /** A box by its middle + size, turned. */
    slab(c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) { return this.geo(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz); }
    cyl(c, x, y, z, r, h, { r2 = r, seg = 12, rx = 0, rz = 0, ry = 0, open = false } = {}) { return this.geo(new THREE.CylinderGeometry(r2, r, h, seg, 1, open), c, x, y, z, rx, ry, rz); }
    ball(c, x, y, z, r, { sx = 1, sy = 1, sz = 1, seg = 12, half = 0 } = {}) { return this.geo(new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.7 | 0), 0, Math.PI * 2, half < 0 ? Math.PI / 2 : 0, half ? Math.PI / 2 : Math.PI), c, x, y, z, 0, 0, 0, sx, sy, sz); }
    ring(c, x, y, z, r, tube, { rx = 0, ry = 0, rz = 0, seg = 20, arc = Math.PI * 2 } = {}) { return this.geo(new THREE.TorusGeometry(r, tube, 6, seg, arc), c, x, y, z, rx, ry, rz); }
    /** → one mesh. */
    mesh(own, mat = null) {
        const g = own(new THREE.BufferGeometry());
        g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.C, 3)); g.setIndex(this.I);
        const m = new THREE.Mesh(g, mat || own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 })));
        m.receiveShadow = false; return m;
    }
}
/** A painted flat: w × h metres, draw(g, W, H) on a canvas `px` wide. `cut`: the clear parts are cut out (a tree, an arch). */
export function painted(own, w, h, draw, { px = 512, cut = false, lit = true, double = true } = {}) {
    const c = document.createElement("canvas"); c.width = px; c.height = Math.max(8, Math.round(px * h / w));
    const g = c.getContext("2d"); draw(g, c.width, c.height);
    const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const o = { map: t, side: double ? THREE.DoubleSide : THREE.FrontSide }; if (cut) o.alphaTest = 0.5;
    const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(lit ? new THREE.MeshStandardMaterial(Object.assign(o, { roughness: 0.95 })) : new THREE.MeshBasicMaterial(Object.assign(o, { toneMapped: false }))));
    if (double && !cut) readBoth(m.material);      // (a card with words is read from behind the ropes too)
    m.userData.keepClear = true; return m;
}
/** A soft round light picture (glows, the pool of the follow spot). */
export function glowTex(own, inner = 0.15) {
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 32 * inner, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,.45)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return own(new THREE.CanvasTexture(c));
}
export const FONT = "Fredoka, Arial, sans-serif", SERIF = "Georgia, 'Times New Roman', serif";
/** Words that fit: centred, shrunk to maxW. */
export function words(g, s, x, y, maxW, size, fill, { font = SERIF, weight = 700, stroke = null, lw = 0, align = "center" } = {}) {
    g.textAlign = align; g.textBaseline = "middle"; g.font = `${weight} ${size}px ${font}`; const w = g.measureText(s).width; if (w > maxW) g.font = `${weight} ${size * maxW / w}px ${font}`;
    if (stroke) { g.lineJoin = "round"; g.lineWidth = lw || size * 0.16; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y);
}
/** Brush-work: scenery is painted by hand, so its flat colours are never quite flat. */
export function brush(g, w, h, n, colors, seed = 1, a = 0.1) {
    let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    g.save(); g.globalAlpha = a; g.lineCap = "round";
    for (let i = 0; i < n; i++) { g.strokeStyle = colors[Math.floor(r() * colors.length)]; g.lineWidth = 3 + r() * w * 0.02; const x = r() * w, y = r() * h, l = w * (0.03 + r() * 0.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * l, y + (r() - 0.3) * l); g.stroke(); }
    g.restore();
}
export const own = rt => (...x) => rt.own(...x);
