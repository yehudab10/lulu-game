// features/works/parts.js — the bag of parts everything she builds is made of: decor's Kit (coloured primitives merged into
// one mesh a material) + beams, sub-assemblies and painted boards. No game state in here: the contact sheet
// (scripts/works-sheet.js) builds the same things on a bare page.
import * as THREE from "three";
import { Kit } from "../decor/props.js";
import { seeThrough, LEAF_FLAG } from "../../core/seethrough.js";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
export class Bag extends Kit {
    /** (A little bulb is eight faces: there are hundreds, and a glowing dot has no shading to show more.) */
    ball(r, col, x, y, z, o, seg) { return o && o.m === "glow" && r < 0.2 ? this.add(new THREE.OctahedronGeometry(r * 1.12, 0), col, x, y, z, o) : super.ball(r, col, x, y, z, o, seg); }
    /** A beam w × d from a to b ([x, y, z]). */
    beam(a, b, w, col, d = w, m = "solid") {
        _a.fromArray(a); _b.fromArray(b); const l = _a.distanceTo(_b); if (l < 0.02) return this;
        _q.setFromUnitVectors(_y, _s.subVectors(_b, _a).divideScalar(l));
        const n = this.parts[m].length; this.box(w, l, d, col, 0, 0, 0, { m });
        this.parts[m][n].applyMatrix4(_m.compose(_a.add(_b).multiplyScalar(0.5), _q, _s.set(1, 1, 1))); return this;
    }
    /** fn(bag) built on its own, then put here: x y z, s (scale), rx ry rz. */
    sub(fn, x = 0, y = 0, z = 0, o = {}) {
        const b = new Bag(); fn(b); const s = o.s ?? 1;
        _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set(o.sx ?? s, o.sy ?? s, o.sz ?? s));
        for (const k in b.parts) for (const g of b.parts[k]) { g.applyMatrix4(_m); this.parts[k].push(g); }
        return this;
    }
    /** What fn adds is a tree: cut away between the lens and her, like every tree of the towns (core/seethrough.js; the built group goes through leafy()). */
    leaf(fn) {
        const n = this.parts.solid.length; fn(this);
        for (const g of this.parts.solid.slice(n)) { const c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setX(i, c.getX(i) + LEAF_FLAG); }
        return this;
    }
    /** Sort the parts from the ground up: with a draw range that grows, the thing goes up bottom first (site.js). */
    rising() { const y = g => { g.computeBoundingBox(); return g.boundingBox.min.y + 0.15 * (g.boundingBox.max.y - g.boundingBox.min.y); }; for (const k in this.parts) this.parts[k] = this.parts[k].map(g => [y(g), g]).sort((a, b) => a[0] - b[0]).map(q => q[1]); return this; }
    /** Sort the parts big ones first → { material: how many of its indices are parts at least `min` metres across } (far off, the small ones aren't drawn). */
    bigFirst(min) {
        const at = {}; for (const k in this.parts) { const L = this.parts[k].map(g => { g.computeBoundingBox(); const b = g.boundingBox; return [Math.hypot(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z), g]; }).sort((a, b) => b[0] - a[0]); this.parts[k] = L.map(q => q[1]); at[k] = L.filter(q => q[0] >= min).reduce((n, q) => n + (q[1].index ? q[1].index.count : q[1].attributes.position.count), 0); } return at;
    }
    /** A row of balusters + two rails from (x0, z0) to (x1, z1). */
    fence(x0, z0, x1, z1, col, post, h = 1, step = 0.9) {
        const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / step));
        for (const y of [h * 0.5, h * 0.95]) this.beam([x0, y, z0], [x1, y, z1], 0.07, col);
        for (let i = 0; i <= n; i++) this.box(0.08, h, 0.08, post, x0 + (x1 - x0) * i / n, h / 2, z0 + (z1 - z0) * i / n);
        return this;
    }
}
export const TAU = Math.PI * 2;
/** Numbers 0–1 out of a seed: the same ones on every screen. */
export function rng(seed) { let a = (seed | 0) + 0x6D2B79F5 | 0; return () => { a = Math.imul(a ^ a >>> 15, a | 1); a ^= a + Math.imul(a ^ a >>> 7, a | 61); a = a + 0x6D2B79F5 | 0; return ((a ^ a >>> 14) >>> 0) / 4294967296; }; }
export function h01(a, b) { let h = Math.imul(a ^ 0x2545F491, 0x9E3779B1) ^ Math.imul(b + 0x6C8E9CF5, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0xC2B2AE3D); h ^= h >>> 13; return (h >>> 0) / 4294967296; }

const FONT = "Fredoka, Arial, sans-serif";
export function words(g, t, x, y, size, fill, w = 0, stroke = null, lw = 0) {
    g.font = `800 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    if (w) { const k = g.measureText(t).width; if (k > w) g.font = `800 ${Math.floor(size * w / k)}px ${FONT}`; }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.strokeText(t, x, y); }
    g.fillStyle = fill; g.fillText(t, x, y);
}
/** A painted board w × h metres: draw(g, w, h) on a canvas px wide. userData.lit(k): how bright it glows by itself. */
export function board(w, h, px, draw) {
    const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w); draw(c.getContext("2d"), c.width, c.height);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.15, transparent: true, alphaTest: 0.05 }));
    m.userData.lit = k => { m.material.emissiveIntensity = k; }; m.name = "works_board";
    return m;
}
/** A built group with trees in it (Bag.leaf): its solid mesh gets a material that knows the flag. Last, after matte(). */
const LEAFY = new Map();
export function leafy(root) {
    root.traverse(o => { if (!o.isMesh || !o.receiveShadow || !o.material.vertexColors) return; let m = LEAFY.get(o.material); if (!m) LEAFY.set(o.material, m = seeThrough(o.material.clone())); o.material = m; });
    return root;
}
