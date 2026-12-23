// features/ruckus — 🍉 THINGS THAT BREAK. What stands outside the shops (melons, a table of china, seltzer crates, a sandwich board, a trash can)
// and the shop windows themselves. She swings at one, somebody flies into one, a pie misses — it goes; whoever owns it comes out, she pays or
// she walks (then the whole avenue knows what she owes), they sweep, and after a while there's a new one. Nothing in here ever pays her.
// One mesh for all of it near her (rebuilt only when something changes); a frame costs a distance check a thing.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { spawnPerson } from "../../core/people.js";
import { STUFF, THINGS } from "./data.js";
import { ACT, impact, say1, tell, shake, ON } from "./engine.js";
import { quietPlaces } from "./people.js";
import { bake } from "./food.js";
import { watch } from "../town/detail.js";
import { snd } from "./sound.js";
import * as fx from "./fx.js";

const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), Sp = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), Cy = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
const WOOD = [0.6, 0.42, 0.24], WOOD2 = [0.72, 0.52, 0.31], GREEN = [0.2, 0.5, 0.2], GREEN2 = [0.36, 0.66, 0.28], WHITE = [0.95, 0.95, 0.93], BLUE = [0.25, 0.45, 0.8], RED = [0.82, 0.2, 0.18], GLASS = [0.62, 0.86, 0.95];
// each: what it looks like standing · lying about in bits (till somebody sweeps)
const LOOKS = {
    melons: [() => { const p = [[B(1.3, 0.1, 0.8), WOOD2, 0, 0.55, 0, 1, 1, 1, 0.18], [B(1.3, 0.16, 0.05), WOOD, 0, 0.56, 0.4]]; for (const x of [-0.58, 0.58]) for (const z of [-0.32, 0.32]) p.push([B(0.07, 0.55, 0.07), WOOD, x, 0.27, z]); let i = 0; for (const [y, z, n] of [[0.74, 0.2, 4], [0.8, -0.14, 4], [0.98, 0.04, 3]]) for (let k = 0; k < n; k++) p.push([Sp(0.17), i++ % 2 ? GREEN : GREEN2, (k - (n - 1) / 2) * 0.31, y, z, 1, 0.92, 1.12]); return p; },
        () => { const p = [[B(1.3, 0.08, 0.8), WOOD2, 0.1, 0.12, 0, 1, 1, 1, 0.1, 0.4, 0.14], [B(0.07, 0.55, 0.07), WOOD, -0.7, 0.04, 0.4, 1, 1, 1, 1.5, 0.5]]; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.35 + i * 0.09, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.7 + 0.2; p.push([Sp(0.17, 8, 5), GREEN, x, 0.02, z, 1, 0.45, 1], [Cy(0.15, 0.15, 0.02), [0.93, 0.28, 0.3], x, 0.1, z]); } return p; }],
    pies: [() => { const p = [[B(1.3, 0.06, 0.7), [0.98, 0.93, 0.85], 0, 0.72, 0], [B(1.34, 0.2, 0.74), [0.93, 0.45, 0.5], 0, 0.61, 0], [B(0.08, 0.6, 0.5), WOOD, -0.5, 0.3, 0], [B(0.08, 0.6, 0.5), WOOD, 0.5, 0.3, 0], [B(0.5, 0.26, 0.03), WHITE, 0, 0.42, 0.385]]; for (const [x, z, y] of [[-0.42, 0.13, 0], [0, 0.13, 0], [0.42, 0.13, 0], [-0.21, -0.17, 0], [0.21, -0.17, 0], [0, -0.05, 0.14]]) p.push([Cy(0.17, 0.12, 0.05, 12), [0.82, 0.8, 0.76], x, 0.775 + y, z], [Cy(0.18, 0.175, 0.025, 12), [0.86, 0.6, 0.31], x, 0.805 + y, z], [Sp(0.145, 10, 6), WHITE, x, 0.815 + y, z, 1, 0.55, 1], [Sp(0.028, 5, 4), RED, x, 0.905 + y, z]); return p; },
        () => { const p = [[B(1.3, 0.06, 0.7), [0.98, 0.93, 0.85], 0, 0.2, 0, 1, 1, 1, 0, 0.2, 0.26]]; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.3 + i * 0.09; p.push([Sp(0.17, 9, 5), WHITE, Math.cos(a) * r, 0.015, Math.sin(a) * r * 0.75 + 0.1, 1.2, 0.25, 1], [B(0.09, 0.03, 0.07), [0.86, 0.6, 0.31], Math.cos(a) * r + 0.1, 0.05, Math.sin(a) * r * 0.75 + 0.1, 1, 1, 1, 0.3, a, 0]); } return p; }],
    china: [() => { const p = [[B(1.3, 0.06, 0.65), [0.9, 0.86, 0.95], 0, 0.72, 0], [B(1.34, 0.22, 0.69), [0.86, 0.8, 0.93], 0, 0.6, 0], [B(0.08, 0.6, 0.5), WOOD, -0.5, 0.3, 0], [B(0.08, 0.6, 0.5), WOOD, 0.5, 0.3, 0]]; for (const x of [-0.45, 0.02]) for (let i = 0; i < 6; i++) p.push([Cy(0.16, 0.1, 0.022, 12), i % 3 ? WHITE : BLUE, x + (i % 2) * 0.012, 0.765 + i * 0.03, 0.02]); p.push([Sp(0.13), WHITE, 0.45, 0.88, 0, 1, 0.9, 1], [Cy(0.05, 0.07, 0.07), BLUE, 0.45, 1.01, 0], [B(0.16, 0.035, 0.035), WHITE, 0.6, 0.9, 0, 1, 1, 1, 0, 0, 0.5]); return p; },
        () => { const p = [[B(1.3, 0.06, 0.65), [0.9, 0.86, 0.95], 0, 0.2, 0, 1, 1, 1, 0, 0.2, 0.26]]; for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.25 + i * 0.045; p.push([B(0.12 + (i % 3) * 0.03, 0.015, 0.09), i % 3 ? WHITE : BLUE, Math.cos(a) * r, 0.02, Math.sin(a) * r * 0.8, 1, 1, 1, 0, a, 0.12]); } return p; }],
    seltzer: [() => { const p = []; for (const [x, y] of [[-0.24, 0], [0.26, 0], [0, 0.36]]) { p.push([B(0.46, 0.2, 0.4), BLUE, x, y + 0.1, 0]); for (let i = 0; i < 6; i++) p.push([Cy(0.05, 0.06, 0.2, 7), GLASS, x - 0.14 + (i % 3) * 0.14, y + 0.25, i < 3 ? -0.09 : 0.09], [Cy(0.03, 0.03, 0.06, 6), [0.75, 0.75, 0.78], x - 0.14 + (i % 3) * 0.14, y + 0.37, i < 3 ? -0.09 : 0.09]); } return p; },
        () => { const p = [[Cy(0.95, 0.95, 0.012, 14), [0.5, 0.62, 0.72], 0, 0.012, 0.1, 1, 1, 0.7], [B(0.46, 0.2, 0.4), BLUE, -0.4, 0.1, 0, 1, 1, 1, 0, 0.6, 0], [B(0.46, 0.2, 0.4), BLUE, 0.45, 0.2, 0.1, 1, 1, 1, 1.5, 0.3, 0]]; for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.3 + i * 0.05; p.push([B(0.07, 0.02, 0.05), GLASS, Math.cos(a) * r, 0.03, Math.sin(a) * r * 0.7, 1, 1, 1, 0.3, a, 0]); } return p; }],
    board: [() => [[B(0.66, 1.0, 0.04), WOOD, 0, 0.5, 0.17, 1, 1, 1, -0.22], [B(0.56, 0.8, 0.02), [0.14, 0.18, 0.16], 0, 0.52, 0.195, 1, 1, 1, -0.22], [B(0.66, 1.0, 0.04), WOOD, 0, 0.5, -0.17, 1, 1, 1, 0.22], [B(0.4, 0.05, 0.01), WHITE, 0, 0.74, 0.165, 1, 1, 1, -0.22], [B(0.44, 0.1, 0.01), [1, 0.85, 0.3], 0, 0.55, 0.206, 1, 1, 1, -0.22], [B(0.3, 0.05, 0.01), WHITE, 0, 0.38, 0.243, 1, 1, 1, -0.22]],
        () => [[B(0.66, 0.6, 0.04), WOOD, -0.25, 0.04, 0.1, 1, 1, 1, 1.5, 0, 0.4], [B(0.56, 0.4, 0.03), [0.14, 0.18, 0.16], 0.4, 0.05, 0.25, 1, 1, 1, 1.5, 0, -0.5], [B(0.3, 0.4, 0.04), WOOD, 0.2, 0.04, -0.3, 1, 1, 1, 1.5, 0, 1.1]]],
    // (standing: a chalk X, the cleat the rope is tied to, the movers' sign)
    piano: [() => [[B(1.9, 0.012, 0.13), WHITE, 0, 0.012, 0, 1, 1, 1, 0, 0.785], [B(1.9, 0.012, 0.13), WHITE, 0, 0.013, 0, 1, 1, 1, 0, -0.785], [B(0.1, 1.15, 0.1), [0.35, 0.35, 0.38], 1.9, 0.57, -2.2], [B(0.34, 0.07, 0.07), [0.8, 0.65, 0.2], 1.9, 1.08, -2.17], [B(0.6, 0.5, 0.04), [1, 0.85, 0.2], 1.0, 0.45, -2.1, 1, 1, 1, -0.15], [B(0.44, 0.06, 0.02), [0.1, 0.1, 0.1], 1.0, 0.54, -2.06, 1, 1, 1, -0.15], [B(0.34, 0.06, 0.02), [0.1, 0.1, 0.1], 1.0, 0.4, -2.04, 1, 1, 1, -0.15]],
        () => { const D = [0.4, 0.17, 0.1], D2 = [0.52, 0.24, 0.14], p = [[B(0.9, 0.5, 0.4), D, -1.25, 0.2, -0.5, 1, 1, 1, 0.3, 0.4, 0.5], [B(0.8, 0.45, 0.4), D, 1.25, 0.18, -0.6, 1, 1, 1, -0.2, -0.5, -0.4], [B(1.5, 0.06, 0.5), D2, 0.1, 0.3, -1.25, 1, 1, 1, 0.4, 0.2, 0.16], [B(0.5, 0.3, 0.02), WHITE, -0.7, 0.03, 0.75, 1, 1, 1, 1.5, 0, 0.4], [B(0.09, 0.6, 0.09), D2, 0.95, 0.06, 0.5, 1, 1, 1, 1.5, 0.7]]; for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 0.8 + i * 0.05; p.push([B(0.05, 0.03, 0.2), i % 3 ? WHITE : [0.08, 0.07, 0.09], Math.cos(a) * r, 0.02, Math.sin(a) * r * 0.8 + 0.2, 1, 1, 1, 0, a, 0]); } for (let i = 0; i < 4; i++) p.push([new THREE.TorusGeometry(0.16 + i * 0.03, 0.008, 4, 12, 5), [0.8, 0.7, 0.4], -0.5 + i * 0.3, 0.5 + (i % 2) * 0.1, -1.15, 1, 1, 1, i, i * 2]); return p; }],
    can: [() => [[Cy(0.27, 0.22, 0.75, 12), [0.42, 0.47, 0.5], 0, 0.38, 0], [Cy(0.29, 0.29, 0.04, 12), [0.34, 0.38, 0.41], 0, 0.77, 0], [Cy(0.28, 0.28, 0.03, 12), [0.34, 0.38, 0.41], 0, 0.55, 0], [Sp(0.24, 8, 4), [0.18, 0.18, 0.2], 0, 0.76, 0, 1, 0.55, 1]],
        () => { const p = [[Cy(0.27, 0.22, 0.75, 12), [0.42, 0.47, 0.5], 0, 0.26, 0, 1, 1, 0.85, 1.57, 0, 1.1], [Cy(0.29, 0.29, 0.03, 12), [0.34, 0.38, 0.41], 0.7, 0.03, 0.35]]; const C = [WHITE, [1, 0.85, 0.2], RED, BLUE, WOOD2]; for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.4 + i * 0.05; p.push([B(0.12, 0.05, 0.1), C[i % 5], Math.cos(a) * r - 0.3, 0.03, Math.sin(a) * r * 0.7, 1, 1, 1, 0, a, 0]); } return p; }],
};

// ── where they stand: by the shops' walls, the same for everybody (from the front's own number) ──
/** Where toys.js stands: { fishel } — a front of this town's, clear of everything holy. */
export const SPOTS = { fishel: null };
export const LIST = [];          // { id, kind, x, z, h, f (the front's name), door, st: "up" | "bits" | "gone", t }
let townId = "", root = null, mesh = null, mat = null, dirty = true, lastAt = null;
const h01 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function lay() {
    const T = ctx.town, id = T && T.active ? T.id : ""; if (id === townId && (LIST.length || !id)) return;
    townId = id; LIST.length = 0; SPOTS.fishel = null; dirty = true; if (!id || !THINGS.towns.includes(id)) return;
    const Q = quietPlaces(), KW = Object.entries(STUFF).filter(([, s]) => s.w), sum = KW.reduce((a, [, s]) => a + s.w, 0);
    // (🧳 + 🎹: two fronts of their own up the avenue from the pizza shop, the same two for everybody)
    const mid = ["pizza", "bakery", "bank"].map(k => { try { return T.spot(k); } catch (e) { return null; } }).find(s => s && s.x != null), good = mid ? (T.fronts || []).filter(f => f.ux != null && f.facade && f.door && !Q.some(q => Math.hypot(q.x - f.facade.x, q.z - f.facade.z) < 40)).map(f => ({ f, d: Math.hypot(f.facade.x - mid.x, f.facade.z - mid.z) })).filter(o => o.d > 14).sort((a, b) => a.d - b.d) : [];
    const fi = good[0] && good[0].f, pf = fi && (good.find(o => Math.hypot(o.f.facade.x - fi.facade.x, o.f.facade.z - fi.facade.z) > 24) || {}).f;
    for (const f of T.fronts || []) {
        if (f.ux == null || !f.facade) continue;          // (world coords already)
        const u = { x: f.ux, z: f.uz }, n = { x: f.nx, z: f.nz }, at = f.facade;
        if (Q.some(q => Math.hypot(q.x - at.x, q.z - at.z) < 36)) continue;
        const W = Math.min(9, f.w || 8), h = Math.atan2(n.x, n.z), base = { f: f.name || "the shop", door: f.door, h, n, u };
        LIST.push(Object.assign({ id: `w${f.i}`, kind: "window", x: at.x + u.x * W * 0.25 + n.x * 0.1, z: at.z + u.z * W * 0.25 + n.z * 0.1, st: "up", t: 0 }, base));
        if (f === fi || f === pf) { const o = W * 0.5 - 1.6, out = f === fi ? 0.75 : 2.6, q = Object.assign({ id: `p${f.i}`, kind: "piano", x: at.x + u.x * o + n.x * out, z: at.z + u.z * o + n.z * out, st: "up", t: 0 }, base); if (f === fi) SPOTS.fishel = q; else LIST.push(q); continue; }
        if (h01(f.i, 3) > THINGS.share) continue;
        let r = h01(f.i, 7) * sum, kind = KW[0][0]; for (const [k, s] of KW) { r -= s.w; if (r <= 0) { kind = k; break; } }
        const side = 1, off = W * 0.5 - 0.95 - h01(f.i, 11) * 0.6;          // (the window's end of the front: the door is at the other)
       
        LIST.push(Object.assign({ id: `s${f.i}`, kind, x: at.x + u.x * off * side + n.x * 0.62, z: at.z + u.z * off * side + n.z * 0.62, st: "up", t: 0 }, base));
    }
}
const parts = {}, partOf = (kind, bits) => parts[kind + bits] || (parts[kind + bits] = bake(LOOKS[kind][bits]()));
/** One mesh of all that stands (or lies) within 70 m: built again when something changed or she's walked 25 m. */
function draw(me) {
    if (!dirty && lastAt && Math.hypot(me.x - lastAt.x, me.z - lastAt.z) < 25) return;
    dirty = false; lastAt = { x: me.x, z: me.z };
    if (!root) { root = new THREE.Group(); root.name = "ruckusThings"; mat = new THREE.MeshLambertMaterial({ vertexColors: true }); }
    if (!root.parent) ctx.scene.add(root);
    if (mesh) { root.remove(mesh); mesh.geometry.dispose(); mesh = null; }
    const near = LIST.filter(o => o.kind !== "window" && o.st !== "gone" && Math.hypot(o.x - me.x, o.z - me.z) < (ctx.gfx && ctx.gfx.tier === "low" ? 45 : 70)); if (!near.length) return;
    let n = 0; const G = near.map(o => { const g = partOf(o.kind, o.st === "bits" ? 1 : 0); n += g.attributes.position.count; return g; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let q = 0;
    near.forEach((o, i) => { const p = G[i].attributes.position.array, m = G[i].attributes.normal.array, c = G[i].attributes.color.array, s = Math.sin(o.h), k = Math.cos(o.h);
        for (let j = 0; j < p.length; j += 3, q += 3) { P[q] = p[j] * k + p[j + 2] * s; P[q + 1] = p[j + 1]; P[q + 2] = -p[j] * s + p[j + 2] * k; P[q] += o.x - me.x; P[q + 2] += o.z - me.z; N[q] = m[j] * k + m[j + 2] * s; N[q + 1] = m[j + 1]; N[q + 2] = -m[j] * s + m[j + 2] * k; C[q] = c[j]; C[q + 1] = c[j + 1]; C[q + 2] = c[j + 2]; } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3));
    mesh = new THREE.Mesh(g, mat); mesh.position.set(me.x, 0.03, me.z); mesh.name = "ruckusThings"; mesh.castShadow = false; mesh.receiveShadow = true; root.add(mesh); watch(mesh);
}
// ── a shop window: cracked → boarded up → new
const PANES = new Map(); let crackT = null, boardT = null;
const canvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
function pane(o) {
    const old = PANES.get(o.id); if (old) { root && root.remove(old); PANES.delete(o.id); old.geometry.dispose(); old.material.dispose(); }
    if (o.st === "up") return;
    if (!crackT) crackT = canvas(256, 256, (g, w) => { const c = w / 2; g.fillStyle = "rgba(18,24,34,.94)"; g.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = c * (i % 2 ? 0.34 + (i * 7 % 5) * 0.03 : 0.62 + (i * 5 % 7) * 0.035); g[i ? "lineTo" : "moveTo"](c + Math.cos(a) * r, c + Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = "rgba(240,250,255,.95)"; g.lineWidth = 3; g.stroke(); g.lineWidth = 2; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + 0.2; g.beginPath(); g.moveTo(c + Math.cos(a) * c * 0.5, c + Math.sin(a) * c * 0.5); g.lineTo(c + Math.cos(a + 0.09) * c * 0.78, c + Math.sin(a + 0.09) * c * 0.78); g.lineTo(c + Math.cos(a - 0.03) * c * 0.99, c + Math.sin(a - 0.03) * c * 0.99); g.stroke(); } });
    if (!boardT) boardT = canvas(256, 256, (g, w, h) => { for (let i = 0; i < 5; i++) { g.fillStyle = ["#C9A26A", "#BE955C", "#D0AB75"][i % 3]; g.fillRect(6, 8 + i * 49, w - 12, 46); g.fillStyle = "#6B4A26"; for (const x of [18, w - 24]) g.fillRect(x, 26 + i * 49, 6, 6); } g.save(); g.translate(w / 2, h / 2); g.rotate(-0.06); g.fillStyle = "#FFF8E1"; g.fillRect(-98, -44, 196, 88); g.fillStyle = "#B71C1C"; g.textAlign = "center"; g.font = "900 38px sans-serif"; g.fillText("YES, WE'RE", 0, -6, 180); g.fillText("OPEN", 0, 32, 180); g.restore(); });
    const w = o.st === "bits" ? 1.7 : 1.9, m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: o.st === "bits" ? crackT : boardT, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(o.x + o.n.x * THINGS.paneOut, 1.42, o.z + o.n.z * THINGS.paneOut); m.rotation.y = o.h; if (!root) draw(ctx.foot.pos); root.add(m); PANES.set(o.id, m);
}

// ── it goes ──────────────────────────────────────────────────────────────
/** how: "hit" (she swung at it) · "body" (somebody flew into it) · "food" · "bump" (she ran into it) · "other" (another player's) */
export function smash(o, how, W, power = 0.6) {
    if (!o || o.st !== "up") return false;
    const D = STUFF[o.kind], y = o.kind === "window" || o.kind === "piano" ? 1.4 : 0.7; o.st = "bits"; o.t = 0; o.how = how;
    snd(D.snd); if (how === "hit" && W) snd(W.snd, power);
    fx.starBurst(o.x + o.n.x * 0.2, y, o.z + o.n.z * 0.2, 14, 4, D.pal, 1); fx.burst(o.x, y, o.z, D.pal, 16, 2.6, 0.45, 0.8, 1); fx.word(o.x, y + 1.1, o.z, say1(D.word), true); shake(0.22);
    if (o.kind === "window") pane(o); else dirty = true;
    tell("broke", { id: o.id, what: o.kind, how, x: o.x, z: o.z, f: o.f });
    if (how !== "other") owner(o);
    return true;
}
/** The nearest thing standing in front of her: { thing, x, z, o, d } | null. windows: only when she has something to swing. */
export function thingNear(me, ux, uz, r, windows) {
    let best = null, bd = r;
    for (const o of LIST) { if (o.st !== "up" || o.kind === "piano" || (o.kind === "window" && !windows)) continue; const dx = o.x - me.x, dz = o.z - me.z, d = Math.hypot(dx, dz); if (d < bd && (dx * ux + dz * uz) / (d || 1) > 0.35) { bd = d; best = o; } }
    return best && { thing: true, id: best.id, o: best, d: bd, x: best.x, z: best.z, get stunt() { return null; } };
}
/** The nearest one standing within r of a spot. */
export function thingAt(x, z, r, windows = false) { let best = null, bd = r; for (const o of LIST) { if (o.st !== "up" || o.kind === "piano" || (!windows && o.kind === "window")) continue; const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } } return best; }

// ✋ a stack of cream pies off a table (a coin sink; what she does with them is her business)
let pieT = null;
export const pieSpot = {
    r: 1.7, short: "PIES",
    pos() { const me = ctx.foot && ctx.foot.pos; pieT = me && ctx.ruckus && ctx.ruckus.on && LIST.find(o => o.kind === "pies" && o.st === "up" && Math.hypot(o.x - me.x, o.z - me.z) < 1.9) || null; return pieT ? { x: pieT.x, z: pieT.z } : null; },
    label: () => `🥧 BUY 3 PIES · ${STUFF.pies.price} 💰`,
    act() {
        const L = ctx.foot.obj, say = t => { try { ctx.foot.say(L, t, 2.8, { own: true }); } catch (e) { /* */ } }, h = ctx.houseitems; if (!pieT || !h) return;
        if (h.has("pie") || (h.bag || []).length >= 3) { say(THINGS.full); return; }
        if (wallet.coins < STUFF.pies.price) { say(THINGS.poor); return; }
        wallet.spend(STUFF.pies.price); h.add("pie", null, false); snd("pop"); say(say1(THINGS.pie)); tell("pies", {});
    },
};

// ── whose it was: out they come, the bill, the broom ─────────────────────
const K = { p: null, o: null, ph: "", t: 0, busy: null };
export const keeper = () => K;
let owe = null;          // (set by index.js: { get(), add(n), clear() } in her save)
export const setTab = t => { owe = t; };
function owner(o) {
    if (K.p) { K.more = (K.more || 0) + STUFF[o.kind].cost; return; }          // (already out here: it goes on the same bill)
    K.o = o; K.ph = "wait"; K.t = 0; K.more = 0;
}
function out(o) {
    const w = h01(o.id.length * 3 + parseInt(o.id.slice(1), 10), 5) < 0.5; let p = null;
    try { p = spawnPerson(w ? "npcWoman" : "npcMan", { colors: { Top: w ? "#8E24AA" : "#FAFAFA", Bottom: "#37474F" } }); } catch (e) { return false; }
    const d = o.door || { x: o.x, z: o.z }; p.obj.position.set(d.x, 0.03, d.z); ctx.scene.add(p.obj); K.p = p; K.x = d.x; K.z = d.z; return true;
}
const sayK = (t, s = 3) => { try { ctx.foot.say(K.p.obj, t, s, { own: true }); } catch (e) { /* */ } };
function off() { if (K.p && K.p.obj.parent) K.p.obj.parent.remove(K.p.obj); if (K.broom && K.broom.parent) K.broom.parent.remove(K.broom); K.p = null; K.o = null; K.ph = ""; }
function walkK(x, z, sp, dt) { const dx = x - K.x, dz = z - K.z, d = Math.hypot(dx, dz); if (d < 0.15) { K.p.update(dt, {}); return true; } const s = Math.min(d, sp * dt) / d; K.x += dx * s; K.z += dz * s; K.p.obj.position.set(K.x, 0.03, K.z); K.p.face(x, z, dt, 9); K.p.update(dt, { walk: sp }); return false; }
function tickKeeper(dt, me) {
    if (!K.o) return; const o = K.o, D = STUFF[o.kind], hd = me ? Math.hypot(me.x - o.x, me.z - o.z) : 99; K.t += dt;
    if (hd > 60) { off(); return; }
    if (K.ph === "wait") { if (K.t > 1.3) { if (!out(o)) { K.o = null; return; } K.ph = "come"; K.t = 0; sayK(say1(o.how === "body" ? THINGS.body : D.lines)); } return; }
    // (they stop beside it, on the street's side of it)
    if (K.side == null || K.for !== o) { K.for = o; K.side = me && (me.x - o.x) * o.u.x + (me.z - o.z) * o.u.z > 0 ? -1 : 1; }          // (not on her toes)
    const sx = o.x + o.n.x * 0.85 + o.u.x * 1.05 * K.side, sz = o.z + o.n.z * 0.85 + o.u.z * 1.05 * K.side;
    if (K.ph === "come") { if (walkK(sx, sz, 3.4, dt) || K.t > 5) { K.ph = "bill"; K.t = 0; } return; }
    if (K.ph === "bill") {
        if (me) K.p.face(me.x, me.z, dt, 8); K.p.update(dt, { point: K.t < 1.4, talk: true });
        if (K.t < 1.6) return;
        const busy = ACT.some(a => a.mode === "tumble" || a.mode === "fight" || a.food); if (busy && K.t < 12) return;          // (not in the middle of it)
        const tab = owe ? owe.get() : 0, n = D.cost + (K.more || 0) + tab;
        if (hd > THINGS.stay) { if (owe) owe.add(D.cost + (K.more || 0)); sayK(say1(THINGS.ran)); tell("bill", { n: 0, owed: n, ran: true }); }
        else { const paid = Math.min(n, wallet.coins); if (paid > 0) wallet.spend(paid); if (owe) { owe.clear(); if (paid < n) owe.add(n - paid); } sayK((tab ? say1(THINGS.tab) : say1(paid < n ? THINGS.broke : THINGS.paid)).replace("{n}", paid), 3.2); if (paid) { H.toast(`−${paid} 💰`, "red"); } tell("bill", { n: paid, owed: n - paid }); }
        K.ph = "beat"; K.t = 0; return;
    }
    if (K.ph === "beat") { K.p.update(dt, { talk: K.t < 1.5 }); if (K.t > 2.6) { K.ph = "sweep"; K.t = 0; K.sw = 0; try { K.broom = ctx.ruckus.prop("broom"); const a = K.p.limbs && K.p.limbs.Arm_R; if (K.broom && a) { K.broom.position.set(0, -1.1, 0.1); a.add(K.broom); } } catch (e) { /* bare hands */ } } return; }
    if (K.ph === "sweep") {
        K.p.face(o.x, o.z, dt, 6); if ((K.sw -= dt) <= 0) { K.sw = 1.15; try { K.p.act("sweep"); } catch (e) { /* */ } fx.burst(o.x, 0.15, o.z, "dust", 6, 1.4, 0.4, 0.5, 0.4); } K.p.update(dt, {});
        if (K.t > THINGS.sweep) { for (const q of LIST) if (q.st === "bits" && Math.hypot(q.x - o.x, q.z - o.z) < 9) { q.st = q.kind === "window" ? "board" : "gone"; q.t = 0; if (q.kind === "window") pane(q); } dirty = true; K.ph = "in"; K.t = 0; tell("swept", { id: o.id }); } return;
    }
    if (K.ph === "in") { const d = o.door || o; if (walkK(d.x, d.z, 1.8, dt) || K.t > 8) off(); }
}

// ── the tick ─────────────────────────────────────────────────────────────
let bumpT = 0;
export function tickThings(dt) {
    lay(); const me = ctx.foot && ctx.foot.active ? ctx.foot.pos : null;
    if (!LIST.length) { if (root && root.parent) root.parent.remove(root); return; }
    const c = me || (ctx.car && ctx.car.pos); if (!c) return;
    draw(c); bumpT -= dt;
    for (const o of LIST) {
        if (o.st !== "up") { o.t += dt; if ((o.st === "gone" || o.st === "board") && o.t > THINGS.back || o.t > THINGS.back * 2) { if (Math.hypot(o.x - c.x, o.z - c.z) > 14) { o.st = "up"; o.t = 0; if (o.kind === "window") pane(o); else dirty = true; } } continue; }
        if (o.kind === "window" || o.kind === "piano" || !me) continue;
        const dx = me.x - o.x, dz = me.z - o.z; if (dx > 0.95 || dx < -0.95 || dz > 0.95 || dz < -0.95) continue;
        // (she walks round it; at a run she goes through it)
        const d = Math.hypot(dx, dz) || 1e-3, R = 0.72, f = ctx.foot.debug.F, v = f ? Math.hypot(f.vel.x, f.vel.z) : 0;
        if (d < R) { if (v > THINGS.run && bumpT <= 0 && ctx.ruckus.on) { bumpT = 3; smash(o, "bump", null); } else { me.x = o.x + dx / d * R; me.z = o.z + dz / d * R; } }
    }
    for (const a of ACT) if (a.tum && (a.tum.ph === "fly" || a.tum.ph === "bounce" || a.tum.ph === "splat")) { const S = a.b.S, o = S.y < 1.3 && thingAt(S.x, S.z, a.tum.ph === "splat" ? 1.5 : 0.85, a.tum.ph === "splat"); if (o) smash(o, a.theirs ? "other" : "body", null, a.pw); }
    tickKeeper(dt, me);
}
export function clearThings() { off(); K.more = 0; }
export function resetThings() { off(); townId = ""; LIST.length = 0; lastAt = null; dirty = true; for (const [, m] of PANES) { root && root.remove(m); m.geometry.dispose(); m.material.dispose(); } PANES.clear(); if (mesh) { root.remove(mesh); mesh.geometry.dispose(); mesh = null; } if (root && root.parent) root.parent.remove(root); }
export { impact, ON };
