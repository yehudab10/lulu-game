// features/bunker/walls.js — the inside's shell: the foot of the ladder, the hall, the round door that rolls, the long room under its tin vault, and an arch
// wherever something has been dug on (else chalk: what will be). Room metres: x right, z away from the ladder; the big room is x ±W, z ±D.
import * as THREE from "three";
import { Bag, words, tin, chalk, ease, clamp, TAU, STEEL, DARK, MINT, CREAM, BULB, RUST } from "./kit.js";
import { L } from "./data.js";

export const W = 5, D = 5, SP = 2.25, RISE = 1.85, HALL = { x: 1.5, z0: -11.4, h: 2.95 }, HOLE = 1.12, HY = HOLE + 0.04;
/** Where things open off the room: side −1 west / +1 east, z = the arch's middle. */
export const ARCH = { lane: { s: -1, z: -3.1 }, cellar: { s: 1, z: -3.1 }, cinema: { s: 1, z: 2.3 } }, AW = 1.0, AH = 2.1;
export const LANE = { x: -6.95, w: 1.75, z0: -4.7, z1: 9.6, foul: -1.4, head: 6.9 }, CELLAR = { x0: 5.2, x1: 9.4, z0: -4.9, z1: -0.7, h: 2.5 }, CINE = { x0: 5.2, x1: 11.2, z0: 0.1, z1: 4.9, h: 2.9 };
export const vaultY = x => SP + RISE * Math.sqrt(Math.max(0, 1 - (x / W) ** 2));

/** Painted steel to 1.25 m, cream above it, rivets, a few honest stains. */
function wallTex(rt) {
    const c = document.createElement("canvas"), n = 512; c.width = c.height = n; const g = c.getContext("2d"), y = m => n - m / 4.2 * n; g.fillStyle = CREAM; g.fillRect(0, 0, n, n); g.fillStyle = "#8DB8A0"; g.fillRect(0, y(1.25), n, n); g.fillStyle = "#D6483B"; g.fillRect(0, y(1.31), n, n * 0.012); g.fillStyle = "#5F7A6C"; g.fillRect(0, y(0.14), n, n);
    for (let i = 0; i < 260; i++) { const x = (i * 97.3) % n, q = (i * 57.7) % n, r = 1 + (i % 5) * 2.4; g.fillStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(60,40,20,.045)"; g.beginPath(); g.ellipse(x, q, r * 3, r, i, 0, TAU); g.fill(); }
    for (const x of [0.02, 0.5]) { g.fillStyle = "rgba(40,50,45,.28)"; g.fillRect(x * n, 0, 3, n); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(x * n + 3, 0, 2, n); for (let i = 0; i < 16; i++) { g.fillStyle = "rgba(40,50,45,.5)"; g.beginPath(); g.arc(x * n + 12, i * 33 + 12, 3, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(x * n + 11, i * 33 + 11, 1.4, 0, TAU); g.fill(); } }
    for (const [x, l] of [[0.23, 0.2], [0.71, 0.33], [0.88, 0.12]]) { const s = g.createLinearGradient(0, 0, 0, l * n); s.addColorStop(0, "rgba(168,96,60,.4)"); s.addColorStop(1, "rgba(168,96,60,0)"); g.fillStyle = s; g.fillRect(x * n, 0, 9, l * n); }
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function tinTex(rt) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); for (let i = 0; i < 8; i++) { const s = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0); s.addColorStop(0, "#8FA39A"); s.addColorStop(0.3, "#D3DDD4"); s.addColorStop(0.55, "#B4C2B8"); s.addColorStop(1, "#7D9087"); g.fillStyle = s; g.fillRect(i * 32, 0, 32, 64); } g.fillStyle = "rgba(150,90,60,.16)"; g.fillRect(70, 0, 40, 64);
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function floorTex(rt) {
    const c = document.createElement("canvas"), n = 512; c.width = c.height = n; const g = c.getContext("2d"); g.fillStyle = "#A9A294"; g.fillRect(0, 0, n, n); for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(50,40,30,.07)"; g.beginPath(); g.ellipse((i * 83.7) % n, (i * 47.1) % n, 2 + i % 9, 1 + i % 5, i, 0, TAU); g.fill(); } g.strokeStyle = "rgba(60,52,42,.35)"; g.lineWidth = 3; g.strokeRect(1, 1, n - 2, n - 2); g.strokeStyle = "rgba(60,52,42,.4)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(90, 0); g.lineTo(130, 90); g.lineTo(108, 170); g.lineTo(170, 260); g.stroke();
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
/** Flat pieces with a hole in them, all in one mesh: outline in (u, y), put(u, y) → [x, y, z], its normal. */
class Walls {
    constructor() { this.P = []; this.N = []; this.U = []; this.I = []; }
    add(shape, put, n) { const g = new THREE.ShapeGeometry(shape, 14), a = g.attributes.position, b = this.P.length / 3; for (let i = 0; i < a.count; i++) { const u = a.getX(i), y = a.getY(i); this.P.push(...put(u, y)); this.N.push(...n); this.U.push(u / 4.2, y / 4.2); } for (const i of g.index.array) this.I.push(b + i); g.dispose(); }
    mesh(rt, m, name) { const g = rt.own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(this.U, 2)); g.setIndex(this.I); return shell(rt, new THREE.Mesh(g, m), name); }
}
/** A piece of the shell: the lens stays on this side of it, it never fades. */
export function shell(rt, m, name) { m.name = name; m.receiveShadow = true; m.castShadow = false; m.userData.fadeOk = false; m.userData.wallLike = true; rt.add(m); return m; }
/** A Bag into the room (its shapes freed with it). kind: "shell" | "thing" (may fade) */
export function put(rt, bag, name, kind = "thing", shadow = true) { const g = bag.build(name, { shadow: shadow && kind !== "shell" }); g.traverse(o => { if (!o.isMesh) return; rt.own(o.geometry); if (kind === "shell") { o.userData.fadeOk = false; o.userData.wallLike = true; } else if (kind === "thing") o.userData.fadeOk = true; }); rt.add(g); return g; }
const arch = (z, w = AW, h = AH, r = 0.55) => { const p = new THREE.Path(); p.moveTo(z - w, 0); p.lineTo(z - w, h - r); p.quadraticCurveTo(z - w, h, z - w + r, h); p.lineTo(z + w - r, h); p.quadraticCurveTo(z + w, h, z + w, h - r); p.lineTo(z + w, 0); p.closePath(); return p; };
/** Steel round an arch in a side wall: two posts and a bend. */
function frame(k, s, z, c = "#6B7A70") { const x = s * W, w = AW + 0.05, h = AH + 0.05, r = 0.55; for (const q of [-1, 1]) { k.box(0.4, h - r, 0.15, c, x, (h - r) / 2, z + q * w); for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI / 2, y = h - r + Math.sin(a) * r, u = w - r + Math.cos(a) * r; k.box(0.4, 0.19, 0.15, c, x, y, z + q * u, { rx: -q * a }); } } k.box(0.4, 0.15, (w - r) * 2 + 0.1, c, x, h, z); k.box(0.5, 0.05, w * 2, c, x, 0.02, z); }

/** The whole shell. has(id) → is it dug; sheet: the room's painted things. → { door(k 0…1 open), bulbs } */
export function build(rt, has, sheet, { show = false } = {}) {
    const wm = rt.own(new THREE.MeshStandardMaterial({ map: wallTex(rt), roughness: 0.85, side: THREE.DoubleSide })), tm = rt.own(new THREE.MeshStandardMaterial({ map: tinTex(rt), roughness: 0.62, metalness: 0.15, side: THREE.DoubleSide })), fm = rt.own(new THREE.MeshStandardMaterial({ map: floorTex(rt), roughness: 0.88 })), Q = new Walls(), k = new Bag(), col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    // the two ends, the two sides
    const end = hole => { const s = new THREE.Shape(); s.moveTo(-W, 0); s.lineTo(W, 0); s.lineTo(W, SP); for (let i = 1; i <= 24; i++) { const a = i / 24 * Math.PI; s.lineTo(Math.cos(a) * W, SP + Math.sin(a) * RISE); } s.lineTo(-W, 0); if (hole) { const h = new THREE.Path(); h.absarc(0, HY, HOLE, 0, TAU, true); s.holes.push(h); } return s; };
    Q.add(end(true), (u, y) => [u, y, -D], [0, 0, 1]); Q.add(end(false), (u, y) => [u, y, D], [0, 0, -1]);
    for (const s of [-1, 1]) { const q = new THREE.Shape(); q.moveTo(-D, 0); q.lineTo(D, 0); q.lineTo(D, SP); q.lineTo(-D, SP); q.closePath(); for (const id in ARCH) { const A = ARCH[id]; if (A.s !== s) continue; if (has(id)) q.holes.push(arch(A.z)); } Q.add(q, (u, y) => [s * W, y, u], [-s, 0, 0]); }
    // the hall
    const hz = -D - 0.02, hall = (x, n) => { const q = new THREE.Shape(); q.moveTo(HALL.z0, 0); q.lineTo(hz, 0); q.lineTo(hz, HALL.h); q.lineTo(HALL.z0, HALL.h); q.closePath(); Q.add(q, (u, y) => [x, y, u], [n, 0, 0]); }; hall(-HALL.x, 1); hall(HALL.x, -1); { const q = new THREE.Shape(); q.moveTo(-HALL.x, 0); q.lineTo(HALL.x, 0); q.lineTo(HALL.x, 5.2); q.lineTo(-HALL.x, 5.2); q.closePath(); Q.add(q, (u, y) => [u, y, HALL.z0], [0, 0, 1]); }
    Q.mesh(rt, wm, "BunkerWalls");
    const slab = (x0, x1, z0, z1, y, m, name, r = 2.4) => { const g = rt.own(new THREE.PlaneGeometry(x1 - x0, z1 - z0)); g.rotateX(y > 0.5 ? Math.PI / 2 : -Math.PI / 2); const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * (x1 - x0) / r, a.getY(i) * (z1 - z0) / r); const o = new THREE.Mesh(g, m); o.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); return shell(rt, o, name); };
    slab(-W, W, -D, D, 0, fm, "BunkerFloor"); slab(-HALL.x, HALL.x, HALL.z0, -D, 0.001, fm, "BunkerHallFloor"); slab(-HALL.x, HALL.x, -10.15, -D, HALL.h, tm, "BunkerHallTop", 1.6);
    // the vault, its ribs
    { const n = 28, P = [], N = [], U = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(c / W, s / RISE); for (const z of [-D, D]) { P.push(c * W, SP + s * RISE, z); N.push(-c / W / l, -s / RISE / l, 0); U.push((z + D) / 2.0, i / n * 3); } if (i < n) { const b = i * 2; I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } } const g = rt.own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); shell(rt, new THREE.Mesh(g, tm), "BunkerVault"); }
    for (const z of [-4.94, -2.5, 0, 2.5, 4.94]) { let was = null; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI, q = [Math.cos(a) * (W - 0.05), SP + Math.sin(a) * (RISE - 0.05), z]; if (was) k.beam(was, q, 0.13, "#6B7A70", 0.16); was = q; } for (const s of [-1, 1]) if (![...Object.keys(ARCH)].some(id => ARCH[id].s === s && Math.abs(ARCH[id].z - z) < AW + 0.1)) k.box(0.14, SP, 0.16, "#6B7A70", s * (W - 0.06), SP / 2, z); }
    // pipes: along the spring of the vault, down to a gauge, round the hall
    for (const s of [-1, 1]) for (const [y, r, c] of [[2.36, 0.07, RUST], [2.55, 0.045, "#5F8A9C"]]) { k.cyl(r, r, D * 2, c, s * (W - 0.16 - (y > 2.5 ? 0.1 : 0)), y, 0, { rx: Math.PI / 2 }, 9); for (const z of [-3.7, -1.2, 1.3, 3.7]) k.cyl(r + 0.03, r + 0.03, 0.1, "#E0D5BC", s * (W - 0.16 - (y > 2.5 ? 0.1 : 0)), y, z, { rx: Math.PI / 2 }, 9); }
    for (const [x, y, c, r] of [[-1.34, 2.72, RUST, 0.06], [1.34, 2.74, "#5F8A9C", 0.05], [1.2, 2.82, "#C9A646", 0.035]]) k.cyl(r, r, 6.1, c, x, y, -8.05, { rx: Math.PI / 2 }, 8); for (const z of [-10.1, -8.4, -6.7, -5.2]) { for (const s of [-1, 1]) k.box(0.1, HALL.h, 0.14, "#6B7A70", s * (HALL.x - 0.04), HALL.h / 2, z); k.box(HALL.x * 2, 0.12, 0.14, "#6B7A70", 0, HALL.h - 0.05, z); }
    // the foot of the ladder and the daylight on it
    for (const s of [-0.26, 0.26]) k.cyl(0.035, 0.035, 5.2, "#D9A441", s, 2.6, HALL.z0 + 0.22, {}, 8); for (let i = 0; i < 15; i++) k.cyl(0.024, 0.024, 0.52, "#D9A441", 0, 0.32 + i * 0.33, HALL.z0 + 0.22, { rz: Math.PI / 2 }, 7); k.box(1.3, 0.035, 0.8, "#6D4C33", 0, 0.02, HALL.z0 + 0.95); for (let i = 0; i < 6; i++) k.box(0.035, 0.05, 0.8, "#8A5A34", -0.5 + i * 0.2, 0.03, HALL.z0 + 0.95);
    for (const s of [-1, 1]) k.box(0.06, 2.3, 1.25, "#B9B3A4", s * 0.86, 4.1, HALL.z0 + 0.62); k.box(1.75, 2.3, 0.06, "#B9B3A4", 0, 4.1, HALL.z0 + 1.27); k.box(HALL.x * 2, 0.06, 0.05, "#B9B3A4", 0, HALL.h, HALL.z0 + 1.27); for (const s of [-1, 1]) k.box(0.66, 0.05, 1.3, "#B9B3A4", s * 1.18, HALL.h, HALL.z0 + 0.62); k.box(1.7, 0.04, 1.25, "#D8F1FA", 0, 5.1, HALL.z0 + 0.62, { m: "glow" });
    // the round door's seat, its rail, a sill to step over
    k.torus(HOLE + 0.09, 0.13, "#5F7A6C", 0, HY, -D, {}, TAU, 30); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (Math.cos(a) > -0.9) k.ball(0.05, "#E0D5BC", Math.sin(a) * (HOLE + 0.11), HY + Math.cos(a) * (HOLE + 0.11), -D + 0.13, {}, 7); } k.box(4.9, 0.05, 0.3, "#5F7A6C", 1.25, 0.025, -D + 0.3); k.box(3.5, 0.03, 0.07, "#C9A646", 1.4, 0.06, -D + 0.3);
    // skirting
    for (const s of [-1, 1]) k.box(0.07, 0.12, D * 2, "#4D5C54", s * (W - 0.03), 0.06, 0);
    for (const id in ARCH) if (has(id)) frame(k, ARCH[id].s, ARCH[id].z);
    put(rt, k, "BunkerIron", "shell");
    // 🖼️ a picture hangs BETWEEN two ribs: the gallery feels a wall at a few points across a piece and a thin rib slips through, so each rib has a wider one nobody sees
    if (!show) { const f = new Bag(); for (const s of [-1, 1]) { for (const z of [-4.94, -2.5, 0, 2.5, 4.94]) f.box(0.14, SP, 0.56, "#6B7A70", s * (W - 0.06), SP / 2, z); for (const z of [-10.1, -8.4, -6.7, -5.2]) f.box(0.1, HALL.h, 0.56, "#6B7A70", s * (HALL.x - 0.04), HALL.h / 2, z); } const g = put(rt, f, "BunkerRibFeelers", "shell", false), m = rt.own(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); g.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; o.renderOrder = 99; } }); }
    for (const id in ARCH) if (!has(id)) { const A = ARCH[id]; sheet.add(AW * 2, AH, A.s * (W - 0.03), AH / 2, A.z, -A.s * Math.PI / 2, chalk(L.chalk[id]), { px: 90 }); }
    // what stands in her way
    col("sl", -99, -0.86, -D - 0.35, -D + 0.1); col("sr", 0.86, 99, -D - 0.35, -D + 0.1); col("hl", -99, -HALL.x + 0.12, -99, -D); col("hr", HALL.x - 0.12, 99, -99, -D);
    for (const s of [-1, 1]) { const G = Object.keys(ARCH).filter(id => ARCH[id].s === s && has(id)).map(id => ARCH[id].z).sort((a, b) => a - b); let z = -D; const x0 = s < 0 ? -W - 0.25 : W - 0.1, x1 = s < 0 ? -W + 0.1 : W + 0.25; for (const a of G) { col("w" + s, x0, x1, z, a - AW + 0.08); z = a + AW - 0.08; } col("w" + s, x0, x1, z, 99); }
    rt.bounds = { x0: has("lane") ? LANE.x - LANE.w + 0.3 : -W + 0.35, x1: has("cinema") ? CINE.x1 - 0.35 : has("cellar") ? CELLAR.x1 - 0.35 : W - 0.35, z0: HALL.z0 + 0.5, z1: has("lane") ? LANE.z1 - 0.3 : D - 0.35 };
    if (!has("lane")) col("n", -99, 99, D - 0.35, 99); else col("n", -W, 99, D - 0.35, 99);

    // the round door: it rolls
    const d = new Bag(), dc = "#8FA39A"; d.cyl(HOLE + 0.06, HOLE + 0.06, 0.2, dc, 0, 0, 0, { rx: Math.PI / 2 }, 30); d.torus(HOLE - 0.02, 0.07, "#5F7A6C", 0, 0, 0.1, {}, TAU, 30); d.torus(HOLE - 0.02, 0.07, "#5F7A6C", 0, 0, -0.1, {}, TAU, 30); for (const z of [0.12, -0.12]) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; d.box(0.12, 0.62, 0.05, i % 2 ? "#D6483B" : "#E0D5BC", Math.sin(a) * 0.62, Math.cos(a) * 0.62, z, { rz: -a }); d.ball(0.05, "#E0D5BC", Math.sin(a + 0.39) * 0.92, Math.cos(a + 0.39) * 0.92, z, {}, 7); } d.torus(0.3, 0.045, "#D6483B", 0, 0, z * 1.5, {}, TAU, 20); d.cyl(0.08, 0.08, 0.1, DARK, 0, 0, z * 1.2, { rx: Math.PI / 2 }, 10); for (const a of [0, 1.05, 2.1]) d.box(0.56, 0.04, 0.04, "#D6483B", 0, 0, z * 1.5, { rz: a }); }
    const door = put(rt, d, "BunkerRoundDoor", "other"), dcol = { id: "round", x0: -1.2, x1: 1.2, z0: -D - 0.1, z1: -D + 0.42, on: true }; rt.cols.push(dcol); const far = 2.36;
    const roll = q => { const x = far * q; door.position.set(x, HY + 0.06, -D + 0.3); door.rotation.z = -x / (HOLE + 0.06); dcol.on = q < 0.62; }; roll(0);
    // lamps in cages down the hall, one that thinks about it
    const lamps = []; for (const z of [-9.4, -7.6, -5.9]) { const b = new Bag(); b.cyl(0.1, 0.12, 0.06, DARK, 0, 0, 0, {}, 10); b.ball(0.085, BULB, 0, -0.1, 0, { m: "glow" }, 9); for (const a of [0, Math.PI / 2]) b.torus(0.12, 0.012, DARK, 0, -0.08, 0, { ry: a }, TAU, 12); const g = put(rt, b, "BunkerLamp", "other", false); g.position.set(0, HALL.h - 0.1, z); lamps.push(g); }
    return { roll, door, lamps, q: 0 };
}
