// features/gallery/make.js — 🖼️ A ROOM'S ART, AS FEW DRAWS AS IT CAN BE: every picture (and wall label) of a room lies in ONE atlas painted for that room, at the size this
// device deserves → one mesh; every frame, lamp and object in one vertex-coloured mesh (+ one for what shines); their light on the wall + the shadow under them in one. Only
// a piece that moves is a mesh of its own. Nothing of it exists before somebody makes a set, dispose() takes all of it away.
//   new ArtSet([{ id, x, y, z, ry, flip?, lamp?, label?, sold?, eaten? }]) → { group, tick(dt, t, her), dispose(), draws }
//   (a wall piece: x, y, z = its middle ON the wall, ry = the way the wall faces · a floor piece: the floor under it)
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { PIECE, ARTISTS } from "./data.js";
import { PAINT, picture, rng } from "./paint.js";
import { Geo, SOLID, MOVE, FRAME_W, FRAME_Z, frame, lamp } from "./solids.js";

const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";
/** Pixels a metre of picture gets (a picture never more than `max` px on its long side). */
export const DENSITY = { low: [170, 220], medium: [260, 384], high: [380, 512] };
export const pictured = id => { const p = PIECE[id]; return !!p && (p.id === "label" || !!PAINT[p.of || p.id]); };
/** A piece's outside size on the wall (with its frame) — what has to fit. */
export const outer = id => { const p = PIECE[id], f = FRAME_W[p.frame] || 0; return { w: p.w + f * 2, h: p.h + f * 2 }; };

export function labelCard(id, px = 256, stamp = "") {
    const p = PIECE[id], a = ARTISTS[p.by], c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * 0.56); const g = c.getContext("2d"), w = c.width, h = c.height; g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); g.strokeStyle = "#E2DFD8"; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    g.fillStyle = "#1E1B22"; g.textAlign = "left"; g.textBaseline = "alphabetic"; let s = h * 0.15; g.font = `600 ${s}px Georgia, serif`; g.fillText(a.name, w * 0.07, h * 0.24, w * 0.86); g.font = `${h * 0.095}px Georgia, serif`; g.fillStyle = "#77727C"; g.fillText(a.years, w * 0.07, h * 0.37, w * 0.86); g.fillStyle = "#1E1B22"; g.font = `italic ${s}px Georgia, serif`;
    const words = p.title.split(" "), L = [""]; for (const x of words) { if (g.measureText(L[L.length - 1] + x).width > w * 0.84 && L[L.length - 1]) L.push(""); L[L.length - 1] += x + " "; } L.slice(0, 2).forEach((t, i) => g.fillText(t.trim(), w * 0.07, h * (0.58 + i * 0.17), w * 0.86)); g.fillStyle = "#9A95A0"; g.font = `${h * 0.085}px Georgia, serif`; g.fillText("Price on request. Request quietly.", w * 0.07, h * 0.91, w * 0.86); if (stamp) { g.save(); g.translate(w * 0.8, h * 0.27); g.rotate(-0.16); g.strokeStyle = g.fillStyle = stamp === "in" ? "#C2185B" : "#8A8590"; g.lineWidth = h * 0.022; g.strokeRect(-w * 0.13, -h * 0.12, w * 0.26, h * 0.24); g.font = `800 ${h * 0.17}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(stamp.toUpperCase(), 0, h * 0.01); g.restore(); } return c;
}
/** The work that is only a label. */
function onlyLabel(px) {
    const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * 0.2 / 0.34); const g = c.getContext("2d"), w = c.width, h = c.height; g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); g.fillStyle = "#1E1B22"; g.textAlign = "left"; g.font = `600 ${h * 0.14}px Georgia, serif`; g.fillText("Shprintza Void", w * 0.07, h * 0.24, w * 0.86); g.font = `italic ${h * 0.14}px Georgia, serif`; g.fillText("You Had to Be There", w * 0.07, h * 0.45, w * 0.86); g.fillStyle = "#6E6974"; g.font = `${h * 0.1}px Georgia, serif`; g.fillText("Label on wall. Dimensions: this.", w * 0.07, h * 0.7, w * 0.86); g.fillText("Edition of one. Do not laminate.", w * 0.07, h * 0.85, w * 0.86); return c;
}
/** Cells into one canvas, shelf by shelf, tallest first. → { canvas, uv: Map(key → [u0, v0, u1, v1]) } */
function pack(cells) {
    const area = cells.reduce((n, c) => n + (c.c.width + 4) * (c.c.height + 4), 0); let W = 128; while ((W < 2048 && W * W < area * 1.12) || W < Math.max(...cells.map(c => c.c.width)) + 4) W *= 2; let H = 0;
    const list = cells.slice().sort((a, b) => b.c.height - a.c.height); let x = 2, y = 2, row = 0; for (const c of list) { const w = c.c.width + 4, h = c.c.height + 4; if (x + w > W) { x = 2; y += row; row = 0; } c.x = x; c.y = y; x += w; row = Math.max(row, h); H = Math.max(H, y + h); } let h2 = 64; while (h2 < H) h2 *= 2; if (H <= h2 * 0.75) h2 = Math.ceil(H / 64) * 64;
    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = h2; const g = canvas.getContext("2d"), uv = new Map(); g.fillStyle = "#888"; g.fillRect(0, 0, W, h2); for (const c of list) { g.drawImage(c.c, c.x - 1, c.y - 1, c.c.width + 2, c.c.height + 2); g.drawImage(c.c, c.x, c.y); uv.set(c.key, [c.x / W, 1 - (c.y + c.c.height) / h2, (c.x + c.c.width) / W, 1 - c.y / h2]); } return { canvas, uv };
}
let glowTex = null;
/** Left half: a lamp's pool of light on a wall. Right half: a soft shadow. (kept: one small texture for the whole game) */
function glow() {
    if (glowTex) return glowTex; const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"), a = g.createRadialGradient(64, 30, 2, 64, 58, 66); a.addColorStop(0, "rgba(255,226,166,.85)"); a.addColorStop(0.45, "rgba(255,222,160,.36)"); a.addColorStop(1, "rgba(255,220,155,0)"); g.fillStyle = a; g.fillRect(0, 0, 128, 128);
    const b = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const s = t => { const k = Math.min(1, Math.max(0, (Math.min(t, 127 - t) - 2) / 26)); return k * k * (3 - 2 * k); }, i = (y * 128 + x) * 4; b.data[i] = 24; b.data[i + 1] = 16; b.data[i + 2] = 28; b.data[i + 3] = 150 * s(x) * s(y); } g.putImageData(b, 128, 0); glowTex = new THREE.CanvasTexture(c); glowTex.colorSpace = THREE.SRGBColorSpace; return glowTex;
}
const _p = new THREE.Vector3();
class Quads {
    constructor() { this.pos = []; this.nor = []; this.uv = []; }
    /** A w × h quad at (x, y, z) of frame M, facing +z (or lying down: flat), its picture [u0, v0, u1, v1]. */
    add(M, x, y, z, w, h, [u0, v0, u1, v1], flat = false) { const n = new THREE.Vector3(0, flat ? 1 : 0, flat ? 0 : 1).transformDirection(M), q = [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, -1, u0, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]; for (const [a, b, u, v] of q) { _p.set(x + a * w / 2, flat ? y : y + b * h / 2, flat ? z - b * h / 2 : z).applyMatrix4(M); this.pos.push(_p.x, _p.y, _p.z); this.nor.push(n.x, n.y, n.z); this.uv.push(u, v); } }
    geometry() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2)); g.computeBoundingSphere(); return g; }
}
/** A Geo as up to two meshes: what is matte, what shines. */
function meshes(G, own) {
    const out = [], cut = [[], []]; for (let i = 0; i < G.rm.length / 2; i += 3) cut[G.rm[i * 2 + 1] > 0.5 ? 1 : 0].push(i);
    cut.forEach((T, k) => { if (!T.length) return; const g = new THREE.BufferGeometry(), take = src => { const a = new Float32Array(T.length * 9); T.forEach((i, n) => { for (let j = 0; j < 9; j++) a[n * 9 + j] = src[i * 3 + j]; }); return new THREE.BufferAttribute(a, 3); }; g.setAttribute("position", take(G.pos)); g.setAttribute("normal", take(G.nor)); g.setAttribute("color", take(G.col)); g.computeBoundingSphere(); const m = new THREE.MeshStandardMaterial(k ? { vertexColors: true, roughness: 0.34, metalness: 0.42 } : { vertexColors: true, roughness: 0.8 }); own.push(g, m); const o = new THREE.Mesh(g, m); o.receiveShadow = true; out.push(o); }); return out;
}
export class ArtSet {
    constructor(items, o = {}) { this.group = new THREE.Group(); this.group.name = "Art"; this.own = []; this.moving = []; this.items = items; this.t = 0; for (const _ of this.steps(o)) void _; }
    static *make(items, o = {}) { const s = Object.create(ArtSet.prototype); s.group = new THREE.Group(); s.group.name = "Art"; s.own = []; s.moving = []; s.items = items; s.t = 0; yield* s.steps(o); return s; }
    *steps(o) {
        const [dens, max] = DENSITY[o.tier || tier()] || DENSITY.medium, cells = [], seen = new Set(), put = (key, fn) => { if (!seen.has(key)) { seen.add(key); cells.push({ key, c: fn() }); } };
        for (const it of this.items) { const p = PIECE[it.id]; if (pictured(it.id) && !it.gone) { const q = PIECE[p.of || p.id], long = Math.max(p.post ? 0 : 128, p.post ? 110 : 0, Math.min(max, Math.max(q.w, q.h) * dens * (p.post ? 0.35 : 1))) | 0; put("p:" + it.id + (it.copy ? "~" : ""), () => (p.id === "label" ? onlyLabel(Math.max(256, long)) : picture(it.id, long, it.copy))); yield "picture"; } if (it.label) put("l:" + it.id, () => labelCard(it.id, max > 300 ? 256 : 176, it.mood || "")); }
        const A = cells.length ? pack(cells) : null; yield "atlas"; const G = new Geo(), Q = new Quads(), S = new Quads(), LIT = [0.004, 0.01, 0.496, 0.99], DARK = [0.504, 0.01, 0.996, 0.99];
        for (const it of this.items) {
            const p = PIECE[it.id], M = new THREE.Matrix4().makeRotationY(it.ry || 0).setPosition(it.x, it.y || 0, it.z), up = M.clone(); if (it.flip && p.kind === "wall") M.multiply(new THREE.Matrix4().makeRotationZ(Math.PI));
            if (it.gone) { /* sold: its card stays, with a red dot */ } else if (p.kind === "wall") {
                const f = FRAME_W[p.frame] || 0; G.at.copy(M); if (!p.solid || p.id === "frame" || p.id === "sock") frame(G, p.frame, p.w, p.h); if (p.solid && SOLID[p.id]) SOLID[p.id](G, p, rng("solid:" + p.id), it);
                if (pictured(it.id)) Q.add(M, 0, 0, p.id === "label" ? 0.0105 : FRAME_Z[p.frame], p.w, p.h, A.uv.get("p:" + it.id + (it.copy ? "~" : "")));
                const ow = p.w + f * 2, oh = p.h + f * 2; if (!p.post && p.id !== "label" && p.id !== "frame") S.add(up, 0.018, -0.035, 0.0035, ow + 0.13, oh + 0.13, DARK); if (it.lamp && !p.post && !p.low && ow > 0.52) { G.at.copy(up); lamp(G, oh / 2, ow); S.add(up, 0, 0.02, 0.0025, ow + 1.3, oh + 1.15, LIT); }
            } else { G.at.copy(M); SOLID[p.id](G, p, rng("solid:" + p.id), it); S.add(M, 0, 0.006, 0, p.w + 0.36, (p.d || p.w) + 0.36, DARK, true); }
            if (it.label) { const k = p.kind === "wall"; if (k) { const f = FRAME_W[p.frame] || 0, y = Math.max(-p.h / 2 + 0.1, -0.18 - (it.y - 1.55)); Q.add(up, p.w / 2 + f + 0.24, y, 0.006, 0.3, 0.168, A.uv.get("l:" + it.id)); if (it.sold) { G.at.copy(up); G.ball("#D8232F", p.w / 2 + f + 0.24 + 0.12, y - 0.055, 0.008, 0.035, 0.035, 0.012, { seg: 10 }); } } else { const T = up.clone().multiply(new THREE.Matrix4().makeRotationX(-0.75).setPosition(p.w / 2 + 0.24, 0.74, 0.14)); G.at.copy(up); G.cyl("#33333A", p.w / 2 + 0.24, 0, 0.12, 0.17, 0.02); G.cyl("#33333A", p.w / 2 + 0.24, 0, 0.12, 0.018, 0.74); G.at.copy(T); G.box("#33333A", 0, 0, -0.008, 0.32, 0.19, 0.012); Q.add(T, 0, 0, 0.002, 0.3, 0.168, A.uv.get("l:" + it.id)); if (it.sold) G.ball("#D8232F", 0.12, -0.055, 0.005, 0.035, 0.035, 0.012, { seg: 10 }); } }
            const mv = MOVE[p.id]; if (mv && !it.gone) { const g2 = new Geo(); mv.build(g2, rng("move:" + p.id)); const o2 = new THREE.Group(), base = new THREE.Group(); base.applyMatrix4(M); for (const m of meshes(g2, this.own)) o2.add(m); o2.position.set(mv.x || 0, mv.y, 0); base.add(o2); this.group.add(base); this.moving.push({ o: o2, mv, inv: M.clone().invert(), it }); }
            yield "piece";
        }
        if (A && Q.pos.length) { const t = new THREE.CanvasTexture(A.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = tier() === "low" ? 2 : 4; const m = new THREE.MeshStandardMaterial({ map: t, color: new THREE.Color().setScalar(o.pic || 1), roughness: 0.85, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.16 }), g = Q.geometry(); this.own.push(t, m, g); this.pics = new THREE.Mesh(g, m); this.pics.receiveShadow = true; this.pics.name = "ArtPictures"; this.pics.userData.keepClear = true; this.group.add(this.pics); this.atlas = A.canvas; }
        if (G.pos.length) for (const m of meshes(G, this.own)) { m.name = "ArtSolid"; this.group.add(m); }
        if (S.pos.length && o.light !== false) { const m = new THREE.MeshBasicMaterial({ map: glow(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), g = S.geometry(); this.own.push(m, g); const q = new THREE.Mesh(g, m); q.name = "ArtLight"; q.renderOrder = 1; this.group.add(q); }
        this.tris = G.tris;
    }
    get draws() { let n = 0; this.group.traverse(o => { if (o.isMesh) n++; }); return n; }
    /** her: { x, z } in the group's own frame. */
    tick(dt, her = null) { this.t += dt; for (const m of this.moving) { let h = null; if (her) { _p.set(her.x, 0, her.z).applyMatrix4(m.inv); h = { x: _p.x, z: _p.z }; } m.mv.tick(m.o, dt, this.t, h); } }
    dispose() { this.group.removeFromParent(); for (const x of this.own) x.dispose(); this.own.length = 0; this.moving.length = 0; }
}
const THUMB = new Map();
/** A small picture of a piece for a card (a data URL): the painting itself, or the object, photographed. */
export function thumb(id, px = 168) {
    if (THUMB.has(id)) return THUMB.get(id); let url = null; const p = PIECE[id];
    try { if (pictured(id) && p.id !== "label") url = picture(id, px).toDataURL("image/jpeg", 0.8); else url = photo(id, px); } catch (e) { console.warn("[gallery] thumb", id, e); } THUMB.set(id, url); return url;
}
/** An object's portrait, taken with the game's own renderer into a small target. */
function photo(id, px) {
    const R = ctx.renderer; if (!R) return null; const p = PIECE[id], set = new ArtSet([{ id, x: 0, y: 0, z: 0, ry: 0 }], { light: false, tier: "medium" }), sc = new THREE.Scene(); sc.add(set.group); sc.add(new THREE.HemisphereLight("#ffffff", "#b9b2c0", 1.9)); const s = new THREE.DirectionalLight("#fff2dc", 1.9); s.position.set(1.5, 3, 4); sc.add(s); set.tick(0.1);
    const cy = p.kind === "wall" ? 0 : p.h / 2, r = Math.max(p.w, p.h) * 0.62, cam = new THREE.PerspectiveCamera(28, 1, 0.05, 30), d = r / Math.tan(14 * Math.PI / 180) * 1.08; cam.position.set(d * 0.42, cy + d * 0.14, d * 0.9); cam.lookAt(0, cy, 0); const T = new THREE.WebGLRenderTarget(px, px, { samples: 4 }); T.texture.colorSpace = THREE.SRGBColorSpace; const prev = R.getRenderTarget(), ca = R.getClearAlpha(), cc = new THREE.Color(); R.getClearColor(cc); const sh = R.shadowMap.enabled, au = R.autoClear;
    const buf = new Uint8Array(px * px * 4); try { R.autoClear = true; R.setRenderTarget(T); R.setClearColor("#ECE7DE", 1); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(T, 0, 0, px, px, buf); } finally { R.setRenderTarget(prev); R.setClearColor(cc, ca); R.autoClear = au; R.shadowMap.enabled = sh; } T.dispose(); set.dispose();
    const c = document.createElement("canvas"); c.width = c.height = px; const g = c.getContext("2d"), im = g.createImageData(px, px); for (let y = 0; y < px; y++) im.data.set(buf.subarray((px - 1 - y) * px * 4, (px - y) * px * 4), y * px * 4); g.putImageData(im, 0, 0); return c.toDataURL("image/jpeg", 0.85);
}
