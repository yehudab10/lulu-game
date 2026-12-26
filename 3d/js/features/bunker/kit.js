// features/bunker/kit.js — 🛖 the drawing board: one sheet for every painted thing of a place (signs, name plates, posters: one texture, one
// mesh), the hatch, the periscope, and Lulu's hands on a ladder. No game state.
import * as THREE from "three";
import { Bag, leafy, words, TAU } from "../works/parts.js";
import { GESTURES } from "../../core/people.js";

export { Bag, leafy, words, TAU };
export const FONT = "Fredoka, Arial, sans-serif", STEEL = "#7C8A83", DARK = "#33403D", MINT = "#8FBFA6", CREAM = "#F2E7CC", PINK = "#E4679A", RUST = "#A8603C", BULB = "#FFE3A1";
export const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;

/** Every painted thing of a place on ONE canvas: add(w, h, x, y, z, ry, draw(g, w, h), { px a metre, rx }) … then mesh(). redraw(name) paints one again. */
export class Sheet {
    constructor(W = 1024, H = 1024) { this.c = document.createElement("canvas"); this.c.width = W; this.c.height = H; this.g = this.c.getContext("2d"); this.x = this.y = this.row = 2; this.q = []; this.named = {}; }
    add(w, h, x, y, z, ry, draw, { px = 120, rx = 0, name = "" } = {}) {
        const pw = Math.min(this.c.width - 4, Math.round(w * px)), ph = Math.round(h * px);
        if (this.x + pw + 2 > this.c.width) { this.x = 2; this.y = this.row; } if (this.y + ph + 2 > this.c.height) { console.warn("[bunker] the sheet is full", name, w, h); return this; }
        const r = { x: this.x, y: this.y, w: pw, h: ph, draw }; this.x += pw + 3; this.row = Math.max(this.row, this.y + ph + 3); this.paint(r); if (name) this.named[name] = r;
        const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, W = this.c.width, H = this.c.height;
        for (let i = 0; i < 4; i++) uv.setXY(i, (r.x + 0.5 + uv.getX(i) * (r.w - 1)) / W, 1 - (r.y + 0.5 + (1 - uv.getY(i)) * (r.h - 1)) / H);
        g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, "YXZ")), new THREE.Vector3(1, 1, 1))); this.q.push(g); return this;
    }
    paint(r) { const g = this.g; g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); g.clearRect(r.x, r.y, r.w, r.h); g.translate(r.x, r.y); r.draw(g, r.w, r.h); g.restore(); }
    redraw(name, draw = null) { const r = this.named[name]; if (!r) return; if (draw) r.draw = draw; this.paint(r); if (this.tex) this.tex.needsUpdate = true; }
    mesh(glow = 0.12) {
        const P = [], N = [], U = [], I = []; for (const g of this.q) { const b = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); for (const i of g.index.array) I.push(b + i); g.dispose(); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
        const t = this.tex = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        const m = this.m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: glow, transparent: true, alphaTest: 0.05 })); m.name = "BunkerSheet"; m.receiveShadow = false; return m;
    }
    dispose() { if (this.m) { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); } if (this.tex) this.tex.dispose(); }
}
export const plain = bg => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); };
/** A tin sign: a border, screws, lines of [text, size share, colour]. */
export const tin = (bg, edge, lines) => (g, w, h) => {
    const b = Math.max(3, h * 0.035); g.fillStyle = edge; g.beginPath(); g.roundRect(0, 0, w, h, h * 0.06); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(b, b, w - 2 * b, h - 2 * b, h * 0.045); g.fill();
    g.fillStyle = edge; for (const [x, y] of [[0.03, 0.09], [0.97, 0.09], [0.03, 0.91], [0.97, 0.91]]) { g.beginPath(); g.arc(w * x + (x < 0.5 ? b : -b), h * y, Math.max(1.5, h * 0.018), 0, TAU); g.fill(); }
    const all = lines.reduce((n, l) => n + l[1], 0), gap = (1 - all) / (lines.length + 1); let y = gap; for (const [t, s, c] of lines) { words(g, t, w / 2, h * (y + s / 2), h * s * 0.92, c, w * 0.86); y += s + gap; }
};
/** Chalk on a wall: what will be dug here one day. */
export const chalk = (text, down = false) => (g, w, h) => {
    g.strokeStyle = "rgba(255,255,255,.62)"; g.lineWidth = Math.max(3, w * 0.012); g.setLineDash([w * 0.05, w * 0.03]); g.beginPath(); if (down) g.rect(w * 0.05, h * 0.05, w * 0.9, h * 0.9); else { g.moveTo(w * 0.07, h); g.lineTo(w * 0.07, h * 0.3); g.quadraticCurveTo(w * 0.07, h * 0.04, w / 2, h * 0.04); g.quadraticCurveTo(w * 0.93, h * 0.04, w * 0.93, h * 0.3); g.lineTo(w * 0.93, h); } g.stroke(); g.setLineDash([]);
    const L = text.split("\n"); L.forEach((t, i) => words(g, t, w / 2, h * (0.46 + (i - (L.length - 1) / 2) * 0.16), h * (i ? 0.075 : 0.1), "rgba(255,255,255,.8)", w * 0.72));
};

/** A hatch: the concrete ring into `k`, and → its lid as a group of its own (g.lid(open 0…1), g.wheel). x z = the ring's middle. */
export const RING = { r: 0.82, h: 0.42 };
export function ring(k, x, z, c = "#B9B3A4") {
    k.cyl(RING.r + 0.12, RING.r + 0.24, 0.12, "#8C8674", x, 0.06, z, {}, 20);
    const wall = new THREE.LatheGeometry([[RING.r + 0.12, 0.06], [RING.r + 0.06, RING.h], [RING.r - 0.14, RING.h], [RING.r - 0.14, 0.06]].map(p => new THREE.Vector2(...p)), 22); k.add(wall, c, x, 0, z);
    k.cyl(RING.r - 0.13, RING.r - 0.13, 0.02, "#120D10", x, 0.2, z, {}, 20); for (const s of [-0.24, 0.24]) k.cyl(0.03, 0.03, 0.5, "#D9A441", x + s, 0.32, z - RING.r + 0.3, {}, 6); k.beam([x - 0.24, 0.5, z - RING.r + 0.3], [x + 0.24, 0.5, z - RING.r + 0.3], 0.05, "#D9A441");
}
export function lid(color) {
    const g = new THREE.Group(), b = new Bag(), w = new Bag(), R0 = RING.r + 0.03; g.name = "BunkerLid";
    b.cyl(R0, R0, 0.09, color, 0, 0.05, R0, {}, 22); b.cyl(R0 * 0.8, R0 * 0.88, 0.07, color, 0, 0.12, R0, {}, 22); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.ball(0.035, "#E6E0CF", Math.sin(a) * R0 * 0.9, 0.11, R0 + Math.cos(a) * R0 * 0.9, {}, 6); } b.cyl(0.05, 0.05, 0.4, DARK, 0, 0.05, -0.02, { rz: Math.PI / 2 }, 8); b.cyl(R0 * 0.84, R0 * 0.84, 0.02, "#2B2523", 0, -0.005, R0, {}, 20);
    w.torus(0.26, 0.035, "#D6483B", 0, 0, 0, { rx: Math.PI / 2 }, TAU, 18); for (const a of [0, Math.PI / 3, -Math.PI / 3]) w.box(0.5, 0.035, 0.045, "#D6483B", 0, 0, 0, { ry: a }); w.cyl(0.06, 0.08, 0.14, DARK, 0, -0.04, 0, {}, 8);
    const B = b.build("BunkerLidBody", { shadow: true }), W = w.build("BunkerWheel"); W.position.set(0, 0.26, R0); g.add(B, W); g.position.y = RING.h; g.wheel = W; g.lid = k => { g.rotation.x = -k * 1.92; }; g.spin = a => { W.rotation.y = a; };
    return g;
}
/** Where a lid's hinge goes for a ring at x z. */
export const hinge = (g, x, z) => { g.position.set(x, RING.h, z - RING.r - 0.03); return g; };
/** The top of a periscope: the pole, the bend, the eye. Its eye looks along +z. */
export function scopeTop(c = "#6E7F78", h = 1.25) { const b = new Bag(); b.cyl(0.07, 0.09, h, c, 0, h / 2, 0, {}, 9); b.cyl(0.13, 0.13, 0.05, DARK, 0, 0.04, 0, {}, 10); b.ball(0.095, c, 0, h, 0, {}, 9); b.cyl(0.095, 0.075, 0.24, c, 0, h, 0.12, { rx: Math.PI / 2 }, 10); b.cyl(0.1, 0.1, 0.03, DARK, 0, h, 0.245, { rx: Math.PI / 2 }, 12); b.ball(0.08, "#BFE9F5", 0, h, 0.235, { sz: 0.45 }, 9); return b.build("BunkerScope"); }

// her hands on a ladder: one reaches while the other holds
if (!GESTURES.ladder) GESTURES.ladder = { dur: 1.5, beat: 0.3, fn(k, t, g) { const s = Math.sin(t * 7.2); g.armR = -2.35 + s * 0.6; g.armL = -2.35 - s * 0.6; g.armRz = g.armLz = 0; g.lean = 0.06; g.sway = s * 0.05; } };
if (!GESTURES.wheel) GESTURES.wheel = { dur: 1.4, beat: 0.3, fn(k, t, g) { const c = k * Math.PI * 6, u = Math.sin(Math.min(1, k / 0.95) * Math.PI); g.lean = 0.62 * u; g.armR = (-1.15 + Math.sin(c) * 0.3) * u; g.armL = (-1.15 - Math.sin(c) * 0.3) * u; g.armRz = 0.25 * Math.cos(c) * u; g.armLz = 0.25 * Math.cos(c) * u; g.turn = Math.sin(c) * 0.12; } };
