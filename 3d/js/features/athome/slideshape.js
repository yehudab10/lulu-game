// features/athome/slideshape.js — THE SLIDE'S SHAPES (slide.js, roofs.js, supper.js, bath.js): a list of boxes and balls becomes one geometry with its colors in it (a color above 1 shines). A block with its roof, the front of a house with its door open, the paving; and whether somebody wants it calm.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { feetFrame } from "../../core/feet.js";
const C = new THREE.Color();
/** parts: [x, y (foot), z, w, h, d, color, shine = 1, turn = 0] or ["g", x, y (foot), z, w, h, d, how wide the gap, how high, color, shine] (a wall with a doorway, in one piece) or ["o", x, y, z, r, color, shine] or ["c", x, y, z, r, h, color, shine] (a drum, standing) or ["q", x, y, z, turned, w, h, color, shine] (flat, seen from one side: a window) */
export function shape(parts) {
    const P = [], N = [], K = [], I = []; for (const p of parts) { let g, m = new THREE.Matrix4(), col, sh; if (p[0] === "o") { g = new THREE.IcosahedronGeometry(p[4], 1); m.setPosition(p[1], p[2], p[3]); col = p[5]; sh = p[6]; } else if (p[0] === "q") { g = new THREE.PlaneGeometry(p[5], p[6]); m.makeRotationY(p[4]); m.setPosition(p[1], p[2], p[3]); col = p[7]; sh = p[8]; } else if (p[0] === "c") { g = new THREE.CylinderGeometry(p[4], p[4], p[5], 10); m.setPosition(p[1], p[2] + p[5] / 2, p[3]); col = p[6]; sh = p[7]; } else if (p[0] === "g") { const [, x, y, z, w, h, d, gw, gh] = p, q = new THREE.Shape(); [[-w / 2, 0], [-gw / 2, 0], [-gw / 2, gh], [gw / 2, gh], [gw / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); g = new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: false }); m.setPosition(x, y, z - d / 2); col = p[9]; sh = p[10]; } else { g = new THREE.BoxGeometry(p[3], p[4], p[5]); m.makeRotationX(p[8] || 0); m.setPosition(p[0], p[1] + p[4] / 2, p[2]); col = p[6]; sh = p[7]; }
        g.applyMatrix4(m); C.set(col).multiplyScalar(sh || 1); const a = g.attributes.position, n = g.attributes.normal, b = P.length / 3; for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(C.r, C.g, C.b); } if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < a.count; i++) I.push(b + i); g.dispose(); }
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(K, 3)); o.setIndex(I); return o;
}
/** One kind of block. Its roof is at y = 0 and it hangs down from there: so it may be any height. x across, z along (−z: ahead), W × D its roof. seed: which windows are lit */
export function block({ W, D, H = 9, wall, trim = "#8D8780", bumps = [], seed = 0, awning = "#B5574C", car = "#8FA0AE" }) {
    const w2 = W / 2, d2 = D / 2, L = [[0, -H, 0, W, H - 0.24, D, wall], [0, -0.24, 0, W + 0.3, 0.24, D + 0.3, "#C6BFB4"], [0, -0.42, d2 + 0.1, W + 0.2, 0.18, 0.1, trim], /* (its edge, cold) */ [0, -0.075, d2 + 0.165, W + 0.34, 0.085, 0.05, "#A9C6F2", 3.4], ...[-1, 1].map(s => [s * (w2 + 0.165), -0.06, 0, 0.04, 0.065, D + 0.3, "#A9C6F2", 3.4])]; const lit = i => (i * 7 + seed * 5) % 11 < 6;
    let i = 0; for (let y = -2.2; y > -H + 1; y -= 2.7) { for (let x = -w2 + 1; x < w2 - 0.4; x += 1.5, i++) L.push([x, y, d2 + 0.02, 0.85, 1.25, 0.06, lit(i) ? "#FFD27A" : "#5B6472", lit(i) ? 1.7 : 1]); for (let z = -d2 + 1.2; z < d2 - 0.6; z += 2.1, i++) for (const s of [-1, 1]) L.push([s * (w2 + 0.02), y, z, 0.06, 1.25, 0.95, lit(i + (s > 0 ? 3 : 0)) ? "#FFD27A" : "#5B6472", lit(i + (s > 0 ? 3 : 0)) ? 1.7 : 1]); }
    for (let k = 0; k < 5; k++) L.push([-w2 + (k + 0.5) * W / 5, -2.62, d2 + 0.85, W / 5, 0.12, 1.75, k % 2 ? "#EFE6D6" : awning, 1, 0.12]);          // (the awning at its front, that catches whoever didn't get there)
    for (const b of bumps) L.push([b.x, 0, -b.w, b.r * 2, b.h, b.r * 2, "#9A6F5E"], [b.x, b.h, -b.w, b.r * 2 + 0.16, 0.12, b.r * 2 + 0.16, "#7F5B4E"]);
    for (const s of [-1, 1]) L.push([s * (w2 + 1.4), -H, d2 - 1.5, 0.3, 2, 0.3, "#6E5F52"], ["o", s * (w2 + 1.4), -H + 3.1, d2 - 1.5, 1.35, "#75866A"]); L.push([0, -H, d2 + 1.1, W, 0.9, 0.7, "#66785C"], [w2 + 1.6, -H + 0.3, -1.6, 1.7, 0.7, 3.8, car], [w2 + 1.6, -H + 1, -1.8, 1.45, 0.55, 2, "#4C5560"], [0, -H, d2 + 0.7, 2.2, 0.8, 1.2, "#A79F94"]);
    return shape(L);
}
/** The paving: a road, its stones, the sidewalks (one tile, 48 m across and 6 m along) */
export function paving() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 64; const g = c.getContext("2d"), r = (x0, x1, col) => { g.fillStyle = col; g.fillRect((x0 + 24) / 48 * 512, 0, (x1 - x0) / 48 * 512, 64); }; r(-24, 24, "#6D7260"); r(-9.5, 9.5, "#A9A196"); r(-5.6, 5.6, "#6F6D6D"); g.fillStyle = "#5F5D5E"; for (let i = 0; i < 4; i++) for (let j = 0; j < 14; j++) if ((i * 3 + j * 5) % 4 < 2) g.fillRect((-5.6 + j * 0.8 + (i % 2) * 0.4 + 24) / 48 * 512, i * 16, 7.6, 14.5); g.fillStyle = "rgba(60,50,45,.45)"; g.fillRect(0, 0, 512, 1.5); g.fillRect((-9.5 + 24) / 48 * 512, 32, 3.9 / 48 * 512, 1.5); g.fillRect((5.6 + 24) / 48 * 512, 32, 3.9 / 48 * 512, 1.5); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

/** The front of a house, its door open, and the hall behind it (y = 0: the floor in there, z = 0: the front, −z: in). K: { room: [half its width, how high, where the hall ends], look: { wall, trim, out } } (supper.js › T5) */
export function front(K) {
    const [, h, z0] = K.room, { trim, out } = K.look, s_ = 1.95, W = [["g", 0, -1, 0.1, 10.8, 9, 0.3, 2.4, 4.3, out], /* (out of three boxes, one saw two dark lines over the door, where they met) */ [0, 8, 0.1, 11.4, 0.4, 0.7, "#C6BFB4"], [0, 3.15, 0.34, 2.9, 0.22, 0.14, trim], [-1.3, 0, 0.34, 0.2, 3.2, 0.14, trim], [1.3, 0, 0.34, 0.2, 3.2, 0.14, trim], [0, -0.3, 1.0, 3.4, 0.28, 1.6, "#A79F94"]];
    for (const x of [-3.6, 3.6]) for (const y of [1.1, 4.9]) W.push([x, y, 0.27, 1.3, 1.7, 0.06, "#FFD27A", 1.7], [x, y - 0.16, 0.36, 1.6, 0.14, 0.24, trim]); W.push([0, 4.9, 0.27, 1.3, 1.7, 0.06, "#FFD27A", 1.7], [1.86, 0.05, 0.85, 1.1, 2.9, 0.07, "#4B7A6A"]);
    for (const s of [-1, 1]) W.push([s * 1.45, 0, z0 / 2, 0.1, h, -z0, "#B9A07C"], [s * 1.38, 1.0, z0 / 2, 0.06, 0.08, -z0, trim]); W.push([0, h, z0 / 2, 3, 0.1, -z0, "#D8C8A8"], [s_, 0, 1.9, 0.5, 0.45, 0.5, "#B4685A"], ["o", s_, 0.78, 1.9, 0.42, "#75866A"], [-s_, 0, 1.9, 0.5, 0.45, 0.5, "#B4685A"], ["o", -s_, 0.78, 1.9, 0.42, "#75866A"]); return W;
}
/** What one sees of its kitchen from outside, before one is in there: the walls, the floor, the back door */
export function inside(K) {
    const [w, h, z0, z1] = K.room, { wall, dado, trim, tiles, tile } = K.look, L = z0 - z1, m = (z0 + z1) / 2, W = [[0, -0.12, m, w * 2, 0.1, L, tiles[0]], [0, h, m, w * 2, 0.1, L, "#E4D9C4"], [0, 3.1, z1, 2.4, h - 3.1, 0.14, wall], [0, 3.1, z1 + 0.09, 2.5, 0.16, 0.12, trim], [0, -0.1, z0 / 2, 2.9, 0.1, -z0, "#7A5238"], [0, -0.095, z0 / 2, 1.3, 0.1, -z0 - 0.6, "#8C3F3A"]];
    for (const s of [-1, 1]) W.push([s * (w + 0.05), 0, m, 0.1, h, L, wall], [s * (w - 0.02), 0, m, 0.06, 1.05, L, dado], [s * (1.1 + (w - 1.1) / 2), 0, z1, w - 1.1, h, 0.14, wall], [s * (1.1 + (w - 1.1) / 2), 0, z1 + 0.06, w - 1.1, 1.05, 0.08, dado], [s * 1.18, 0, z1 + 0.09, 0.16, 3.2, 0.12, trim]);
    const n = tile / 2; for (let i = 0; i * n < w * 2 - 0.01; i++) for (let j = i % 2; j * n < L - 0.01; j += 2) W.push([-w + (i + 0.5) * n, -0.022, z0 - (j + 0.5) * n, n, 0.02, n, tiles[1]]); return W;
}
/** a warm light that falls out of an open door (at z 0, toward +z), flat on the ground */
export function doorlight(own) {
    const c = document.createElement("canvas"); c.width = c.height = 64; const q = c.getContext("2d"), G = q.createRadialGradient(32, 6, 2, 32, 10, 50); G.addColorStop(0, "rgba(255,196,120,.95)"); G.addColorStop(0.4, "rgba(255,170,90,.42)"); G.addColorStop(1, "rgba(255,150,80,0)"); q.fillStyle = G; q.beginPath(); q.moveTo(22, 0); q.lineTo(42, 0); q.lineTo(64, 64); q.lineTo(0, 64); q.fill();
    const x = own(new THREE.CanvasTexture(c)); x.colorSpace = THREE.SRGBColorSpace; const p = own(new THREE.PlaneGeometry(5.6, 7.5)); p.rotateX(-Math.PI / 2); p.translate(0, 0.02, 4.0); const l = new THREE.Mesh(p, own(new THREE.MeshBasicMaterial({ map: x, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }))); l.frustumCulled = false; l.name = "DoorLight"; return l;
}
/** Ima as one sees her from far away: a coat, a head, a pot */
export const sketch = () => shape([["c", 0, 0, 0, 0.32, 0.72, "#6E5470", 1.2], ["c", 0, 0.75, 0, 0.27, 0.60, "#D0208C", 1.4], ["o", 0, 1.47, 0.02, 0.17, "#F5DEC2", 1.3], ["o", 0, 1.54, -0.04, 0.19, "#6A4238"], [0.24, 0.80, 0.26, 0.34, 0.24, 0.3, "#C9D2D6", 1.4]]);
/** Less motion, please: the device's setting, or the address (&calm=1) */
export const calmly = () => { const q = new URLSearchParams(location.search).get("calm"); if (q !== null) return q !== "0"; try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
/** EVERYTHING THIS SCENE WILL EVER SHOW IS READY BEFORE IT BEGINS: its shaders, its pictures and its shapes are on the graphics card, also what only comes later (the look back, the hand, the hedge, the soft shade under everybody's feet). It takes its time while the last picture's still standing there (chapter.js: the cut), and never in the middle of a joke. Longer than `most` seconds nobody waits: then the rest is made when it's looked at */
export async function warm(s, most = 3) {
    const R = ctx.renderer, S = s.set && s.set.scene, C = s.set && s.set.camera; if (!R || !S || !R.compileAsync) return s;
    try {
        const v = ctx.view; ctx.view = { scene: S, camera: C }; try { feetFrame([]); } finally { ctx.view = v; }
        await Promise.race([R.compileAsync(S, C), new Promise(r => setTimeout(r, most * 1000))]); if (s.gone) return s;
        // (the pictures; and the shapes, by drawing all of it once, in one plain color, onto eight points nobody sees)
        const hid = [], flat = new THREE.MeshBasicMaterial(), T = new THREE.WebGLRenderTarget(8, 8), was = R.getRenderTarget(), sh = R.shadowMap.autoUpdate, bg = S.background; S.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of ["map", "emissiveMap", "alphaMap", "normalMap"]) if (m[k] && m[k].image) R.initTexture(m[k]); hid.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
        S.overrideMaterial = flat; S.background = null; R.shadowMap.autoUpdate = false; R.setRenderTarget(T); try { R.render(S, C); } finally { R.setRenderTarget(was); R.shadowMap.autoUpdate = sh; S.overrideMaterial = null; S.background = bg; for (const [o, a, b] of hid) { o.visible = a; o.frustumCulled = b; } T.dispose(); flat.dispose(); }
    } catch (e) { console.warn("[story] not all of it could be got ready", e); } return s;
}
