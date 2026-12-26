// features/deadsea/shore.js — 🧂 what stands at Ein Kvetch (ci/il-sea): the cliffs, the grit, the white crust, the salt in the
// shallows, the thatch, the showers, the mud, the lifeguard's chair, the kiosk, the people who came and stayed. All of it merged
// (jerusalem/geo.js); the water and the far hills are water.js. Frame + sizes: layout.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Parts, person, thin, mats, Boards, tile, seeded, nightK } from "../coney/kit.js";
import { nearOnly } from "../jerusalem/geo.js";
import { cover } from "../sherut/model.js";
import { Patches } from "../town/spill.js";
import { SHORE, SHOWER, MUD, KIOSK, TOWER, STOP, UMBRELLAS, BUOY, ORIGIN, toWorld } from "./layout.js";
import { addPiece, solid, tier } from "./index.js";
import { buildWater, tickWater } from "./water.js";

export const SEATS = [];
const SEAT0 = 3700;
function addSeat(x, z, h, label, o = {}) { const w = toWorld(x, z); SEATS.push(Object.assign({ x: w.x, z: w.z, rot: h, kind: "bench", id: SEAT0 + SEATS.length, seat: 0.05, label }, o)); }
export const S = { M: null, B: null, spill: null, lamps: [], hz: null, drops: null, dropT: 0, day: null };
/** Things a blind person walks into: { x, z, r, kind } (eyes.js). */
export const BUMPS = [];
const TOPS = ["#FFFFFF", "#4FC3F7", "#F8BBD0", "#FFE082", "#A5D6A7", "#80CBC4", "#CE93D8"];
/** A white plastic chair, its back toward −(facing h). */
function chair(P, x, z, h, hex = "#FAFAFA") {
    const c = Math.cos(h), s = Math.sin(h), b = (w, hh, d, dx, y, dz, rx = 0) => P.box(w, hh, d, x + dx * c + dz * s, y, z - dx * s + dz * c, hex, { ry: h, rx });
    b(0.52, 0.05, 0.5, 0, 0.43, 0); b(0.52, 0.5, 0.05, 0, 0.7, -0.26, -0.18);
    for (const [a, d] of [[-0.22, 0.2], [0.22, 0.2], [-0.22, -0.2], [0.22, -0.2]]) b(0.05, 0.43, 0.05, a, 0.21, d);
    for (const a of [-0.27, 0.27]) b(0.05, 0.04, 0.46, a, 0.63, -0.02);
}
function thatch(P, x, z, k) {
    P.cyl(0.06, 0.08, 2.5, x, 1.25, z, "#8A6B4A", 6);
    P.cone(1.85, 0.62, x, 2.52, z, k % 2 ? "#B99457" : "#C7A468", 11); P.cone(1.15, 0.5, x, 2.86, z, k % 2 ? "#A9864C" : "#B8955A", 9); P.cone(0.35, 0.3, x, 3.14, z, "#8F6F3E", 6);
    P.cyl(1.86, 1.8, 0.1, x, 2.22, z, "#9C7A44", 11, { open: true });
}
function build(root) {
    const M = S.M = Object.assign(mats(), { salt: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color("#FFF6EA"), emissiveIntensity: 0.22 }) }), P = new Parts(), D = new Parts(), R = seeded(111), low = tier() === "low";
    SEATS.length = 0; BUMPS.length = 0; S.lamps = [];
    // ── the white web: salt cells (the crust on land, the floor under the shallows — one picture for both) ──
    const web = tile(256, 256, (g, W, H) => {
        g.fillStyle = "#6E6E6E"; g.fillRect(0, 0, W, H);
        const pts = []; for (let i = 0; i < 46; i++) pts.push([R() * W, R() * H]);
        const im = g.getImageData(0, 0, W, H), px = im.data;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 1e9, b = 1e9; for (const [u, v] of pts) { let dx = Math.abs(x - u), dy = Math.abs(y - v); if (dx > W / 2) dx = W - dx; if (dy > H / 2) dy = H - dy; const q = dx * dx + dy * dy; if (q < a) { b = a; a = q; } else if (q < b) b = q; } const e = Math.sqrt(b) - Math.sqrt(a), l = Math.max(0, 1 - e / 7), k = 96 + l * 150 + ((x * 7 + y * 13) % 11); px[(y * W + x) * 4] = px[(y * W + x) * 4 + 1] = px[(y * W + x) * 4 + 2] = Math.min(255, k); }
        g.putImageData(im, 0, 0);
    }, 1, 1);
    web.colorSpace = THREE.NoColorSpace;
    S.water = buildWater(root, web); S.web = web;
    // (in short pieces: a plane this wide in two triangles loses so much depth precision that the grass comes up through the sand — world.js › ground)
    const flat = (wd, d, x, z, y, mat, name) => { const g = new THREE.PlaneGeometry(wd, d, wd > 100 ? 40 : 1, d > 60 ? 6 : 2); g.rotateX(-Math.PI / 2); g.translate(x, y, z); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = name; root.add(m); return m; };
    // ── the grit, and the crust that is half land and half salt ──
    const grit = tile(256, 256, (g, W, H) => { g.fillStyle = "#D8C3A0"; g.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const v = R(); g.fillStyle = v < 0.45 ? "rgba(150,118,84,.35)" : v < 0.8 ? "rgba(255,246,228,.5)" : "rgba(116,88,64,.3)"; g.fillRect(R() * W, R() * H, 1 + R() * 2.5, 1 + R() * 2); } }, 420, 10);
    flat(1700, 46, 0, -28, 0.04, new THREE.MeshStandardMaterial({ map: grit, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), "DeadSea_grit");
    flat(1700, 160, 0, 86, 0.012, new THREE.MeshStandardMaterial({ color: "#D8C3A0", roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 }), "DeadSea_back");
    const crust = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d");
        for (let i = 0; i < 900; i++) { const y = Math.pow(R(), 1.0) * 128, k = Math.max(0, 1 - Math.abs(y - 66) / 56), r = 3 + R() * 9; if (R() > k * 0.95) continue; g.fillStyle = `rgba(${246 + R() * 9 | 0},${244 + R() * 9 | 0},${238 + R() * 10 | 0},${0.35 + 0.6 * k})`; g.beginPath(); g.ellipse(R() * 512, y, r * 1.5, r * 0.8, R() * 3, 0, 7); g.fill(); }
        const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(46, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
    const cm = new THREE.MeshStandardMaterial({ map: crust, transparent: true, roughness: 0.75, color: "#EDE6DC", depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 });
    const cr = flat(720, 8, 0, SHORE + 1.0, 0.085, cm, "DeadSea_crust"); cr.renderOrder = 1;
    // ── salt: lumps on the crust, white mushrooms in the shallows, two little islands ──
    const lump = (x, z, r, y = 0, sy = 0.6) => { const g = new THREE.IcosahedronGeometry(r, low ? 0 : 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = 0.86 + 0.22 * Math.abs(Math.sin(p.getX(i) * 9 + p.getZ(i) * 13 + p.getY(i) * 7)); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * sy, p.getZ(i) * q); } g.computeVertexNormals(); g.translate(x, y, z); P.add(g, R() < 0.7 ? "#FFFFFF" : "#F6EDE2", "salt"); };
    for (let i = 0; i < 110; i++) { const x = -105 + i * 1.92 + R() * 1.6; if (x > -7 && x < 17) continue; lump(x, SHORE + 0.4 + (R() - 0.5) * 3.4, 0.14 + R() * 0.26); }
    for (const [x, z, k] of [[-46, -58, 1.2], [-50, -61, 0.8], [47, -57, 1.0], [52, -62, 1.35], [44, -64, 0.6], [-62, -70, 1.6], [66, -76, 1.5], [-40, -80, 0.9], [80, -60, 1.3], [-84, -58, 1.5], [90, -74, 1.8], [-92, -80, 1.9]]) {
        P.cyl(0.32 * k, 0.55 * k, 0.6 * k, x, 0.25 * k, z, "#F3E9DC", 8, { look: "salt" }); lump(x, z, 0.95 * k, 0.62 * k, 0.42); lump(x + 0.5 * k, z + 0.4 * k, 0.5 * k, 0.75 * k, 0.5);
    }
    for (const [x, z, r] of [[-70, -112, 6], [58, -121, 8], [120, -96, 7]]) for (let i = 0; i < 9; i++) lump(x + (R() - 0.5) * r * 2, z + (R() - 0.5) * r, r * (0.2 + R() * 0.22), 0.05, 0.3);
    // ── the buoys and their rope ──
    for (let x = BUOY.x0; x <= BUOY.x1; x += 13) P.sphere(0.32, x, 0.16, BUOY.z, (x / 13 | 0) % 2 ? "#FF7043" : "#FFFFFF", { seg: 8 });
    // ── the thatch, chairs under it, who sits there ──
    UMBRELLAS.forEach(([x, z], i) => {
        thatch(P, x, z, i); solid(x, z, 0.35, "post"); BUMPS.push({ x, z, r: 0.45, kind: "umbrella" });
        for (const s of [-1, 1]) {
            const cx = x + s * 0.95, h = Math.PI + s * 0.18, n = i * 3 + (s > 0 ? 1 : 0);
            chair(P, cx, z - 0.2, h, i % 4 === 3 ? "#CDE7F0" : "#FAFAFA"); solid(cx, z - 0.2, 0.42, "chair"); BUMPS.push({ x: cx, z: z - 0.2, r: 0.6, kind: n % 3 === 0 ? "person" : "chair" });
            if (n % 3 === 0) person(D, cx, z - 0.24, h, { sit: true, y: 0.02, seed: 300 + n, top: TOPS[n % 7], bottom: ["#263238", "#5D4037", "#1A237E"][n % 3], hat: n % 2 ? "#FFF3E0" : "#8D6E63" });
            else addSeat(cx, z - 0.22, h, () => (nightK() > 0.5 ? "Sit under the stars" : "Sit and look at the water"), { seat: 0.03 });
        }
        if (i % 3 === 0) { P.box(0.55, 0.34, 0.36, x + 0.1, 0.17, z + 0.75, "#1E88E5"); P.box(0.58, 0.08, 0.39, x + 0.1, 0.37, z + 0.75, "#FFFFFF"); BUMPS.push({ x: x + 0.1, z: z + 0.75, r: 0.55, kind: "cooler" }); }
        else D.box(0.85, 0.02, 1.7, x + 1.9, 0.055, z - 0.3, TOPS[(i * 2 + 1) % 7]);
    });
    // (people who only stand: at the edge, hands on hips, deciding)
    for (const [x, z, h, sd, hat] of [[-3, -44.6, Math.PI, 401, "#FFF3E0"], [24.5, -40, 2.5, 404, null], [25.6, -40.4, -2.6, 407, "#F48FB1"], [-26, -41, 2.9, 409, null], [44, -43, 3.4, 412, "#FFE082"], [-41, -29, 2.4, 416, null]]) { person(D, x, z, h, { seed: sd, skirt: sd % 2 === 0, hat, top: TOPS[sd % 7], arms: sd === 407 ? "up" : "down" }); BUMPS.push({ x, z, r: 0.5, kind: "person" }); solid(x, z, 0.35, "person"); }
    // ── the lifeguard's chair ──
    const { x: TX, z: TZ } = TOWER;
    for (const [a, b] of [[-0.8, -0.7], [0.8, -0.7], [-0.8, 0.7], [0.8, 0.7]]) P.box(0.14, 2.3, 0.14, TX + a, 1.15, TZ + b, "#F5F5F5");
    P.box(2.0, 0.12, 1.8, TX, 2.3, TZ, "#E53935"); for (let k = 0; k < 4; k++) P.box(0.9, 0.07, 0.12, TX, 0.45 + k * 0.5, TZ + 0.78, "#F5F5F5");
    // (Shuka sits UP there: his chair stood on the sand under him, his thatch cut through the platform, and nobody was in it)
    const top = 2.36, U = { box: (w, h, d, x, y, z, ...r) => P.box(w, h, d, x, y + top, z, ...r), cyl: (a, b, h, x, y, z, ...r) => P.cyl(a, b, h, x, y + top, z, ...r), cone: (r, h, x, y, z, ...q) => P.cone(r, h, x, y + top, z, ...q) };
    chair(U, TX, TZ - 0.05, Math.PI, "#FFFFFF"); person(D, TX, TZ - 0.1, Math.PI, { sit: true, y: top + 0.02, seed: 431, top: "#E53935", bottom: "#1A237E", hat: "#FFFFFF" });
    thatch(U, TX + 0.8, TZ + 0.65, 1); solid(TX, TZ, 1.25, "tower"); BUMPS.push({ x: TX, z: TZ, r: 1.4, kind: "tower" });
    // ── the showers: a slab, three posts, the big one with a chain ──
    const { x: SX, z: SZ } = SHOWER;
    P.box(6.2, 0.1, 2.6, SX, 0.06, SZ + 0.4, "#CFC8BC"); P.box(6.2, 1.5, 0.18, SX, 0.8, SZ + 1.65, "#3FA7B5"); P.box(6.3, 0.12, 0.26, SX, 1.6, SZ + 1.65, "#FFFFFF");
    for (const d of [-2.1, 0, 2.1]) { P.cyl(0.07, 0.07, 2.7, SX + d, 1.35, SZ + 1.2, "#B0BEC5", 7, { look: "shiny" }); P.box(0.07, 0.07, 1.1, SX + d, 2.68, SZ + 0.68, "#B0BEC5", { look: "shiny" }); P.cyl(0.24, 0.13, 0.12, SX + d, 2.6, SZ + 0.15, "#90A4AE", 9, { look: "shiny" }); P.cyl(0.012, 0.012, 0.8, SX + d + 0.32, 2.2, SZ + 0.4, "#78909C", 4); P.sphere(0.05, SX + d + 0.32, 1.78, SZ + 0.4, "#E53935", { seg: 6 }); solid(SX + d, SZ + 1.35, 0.35, "post"); }
    // ── the mud: a warm hole in the ground, a rim, buckets ──
    const mg = new THREE.CircleGeometry(MUD.r, 28); mg.scale(1.25, 1, 1); mg.rotateX(-Math.PI / 2); mg.translate(MUD.x, 0.07, MUD.z);
    const mudM = new THREE.MeshStandardMaterial({ color: "#667064", roughness: 0.2, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -9 });
    const mud = new THREE.Mesh(mg, mudM); mud.receiveShadow = true; mud.matrixAutoUpdate = false; mud.name = "DeadSea_mud"; root.add(mud);
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, g = new THREE.IcosahedronGeometry(0.26 + R() * 0.24, 0); g.scale(1.2, 0.5, 1); g.translate(MUD.x + Math.cos(a) * MUD.r * 1.28, 0.05, MUD.z + Math.sin(a) * MUD.r * 1.03); P.add(g, R() < 0.5 ? "#B9AE96" : "#A79C86"); }
    for (let i = 0; i < 7; i++) { const a = R() * 6.28, q = R() * 2.8; P.sphere(0.12 + R() * 0.22, MUD.x + Math.cos(a) * q, 0.06, MUD.z + Math.sin(a) * q, "#5C665A", { sy: 0.35, look: "shiny", seg: 8 }); }
    for (const [dx, dz, c] of [[5.9, 0.4, "#29B6F6"], [5.6, 1.5, "#EC407A"], [-5.9, 1.2, "#FDD835"]]) P.cyl(0.2, 0.15, 0.34, MUD.x + dx, 0.18, MUD.z + dz, c, 9);
    // (three who are already done, drying; they haven't moved in a while)
    for (const [dx, dz, h, arms] of [[-6.6, -2.6, 2.6, "up"], [-7.9, -1.4, 2.2, "down"], [7.4, -3.2, -2.5, "down"]]) { person(D, MUD.x + dx, MUD.z + dz, h, { top: "#B4B5A5", bottom: "#A6A898", skin: "#BCBDAD", hair: "#9FA192", skirt: dx < -7, arms, seed: 5 }); solid(MUD.x + dx, MUD.z + dz, 0.35, "person"); BUMPS.push({ x: MUD.x + dx, z: MUD.z + dz, r: 0.5, kind: "person" }); }
    // ── the kiosk ──
    const { x: KX, z: KZ } = KIOSK;
    P.box(5, 1.05, 0.5, KX, 0.52, KZ - 1.3, "#F2E3C6"); P.box(5.2, 0.09, 0.8, KX, 1.08, KZ - 1.35, "#8D6E63"); P.box(5, 3, 0.2, KX, 1.5, KZ + 1.7, "#4DB6AC"); for (const s of [-2.45, 2.45]) P.box(0.2, 3, 3.1, KX + s, 1.5, KZ + 0.1, "#4DB6AC");
    P.box(5.9, 0.16, 4.6, KX, 3.05, KZ - 0.3, "#B99457"); for (let i = 0; i < 9; i++) P.cone(0.36, 0.5, KX - 2.7 + i * 0.68, 2.8, KZ - 2.55, i % 2 ? "#A9864C" : "#C7A468", 5);
    P.box(1.1, 1.9, 0.7, KX - 1.7, 0.95, KZ + 1.1, "#E3F2FD", { look: "shiny" }); for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) P.cyl(0.07, 0.07, 0.24, KX + 0.1 + k * 0.32, 1.35 + i * 0.4, KZ + 1.45, ["#E53935", "#FDD835", "#43A047", "#29B6F6", "#FF7043", "#6D5D50"][(i + k) % 6], 6);
    for (let i = 0; i < 5; i++) P.cyl(0.09, 0.09, 0.16, KX + 0.9 + i * 0.25, 1.2, KZ - 1.35, "#1F6F78", 7); person(D, KX - 0.3, KZ - 0.2, Math.PI, { seed: 77, top: "#FF7043", hat: "#FFFFFF" });
    for (const dx of [-2, -0.7, 0.7, 2]) solid(KX + dx, KZ - 1.2, 0.75, "kiosk"); for (const dx of [-2.2, 0, 2.2]) solid(KX + dx, KZ + 1.3, 1.1, "kiosk"); BUMPS.push({ x: KX, z: KZ - 1.4, r: 2.2, kind: "kiosk" });
    for (const [dx, dz] of [[-5.2, -2], [5.4, -2.2]]) { P.cyl(0.55, 0.55, 0.05, KX + dx, 0.74, KZ + dz, "#FFFFFF", 12); P.cyl(0.05, 0.05, 0.74, KX + dx, 0.37, KZ + dz, "#B0BEC5", 5); solid(KX + dx, KZ + dz, 0.6, "table"); for (const s of [-1, 1]) { chair(P, KX + dx + s * 0.95, KZ + dz, -s * Math.PI / 2, "#26A69A"); addSeat(KX + dx + s * 0.93, KZ + dz, -s * Math.PI / 2, "Sit in the shade", { seat: 0.03 }); } }
    // ── the sherut, waiting ──
    const { x: BX, z: BZ } = STOP.bus, bus = (w, h, d, dx, y, dz, hex, look) => P.box(w, h, d, BX + dz, y, BZ + dx, hex, { ry: Math.PI / 2, look });
    bus(2.05, 1.55, 6.2, 0, 1.25, 0, "#FDD835"); bus(2.08, 0.62, 5.0, 0, 1.62, -0.35, "#263238", "shiny"); bus(1.86, 0.62, 0.08, 0, 1.6, 3.12, "#37474F", "shiny"); bus(1.95, 0.5, 0.7, 0, 0.82, 3.35, "#FBC02D"); bus(2.0, 0.1, 6.0, 0, 2.06, 0, "#F9A825"); bus(0.9, 0.3, 0.3, 0, 2.26, 2.4, "#212121");
    for (const a of [-2.1, 2.1]) for (const b of [-0.95, 0.95]) P.cyl(0.38, 0.38, 0.26, BX + a, 0.38, BZ + b, "#212121", 10, { rx: Math.PI / 2 });
    for (const a of [-2.1, 0, 2.1]) solid(BX + a, BZ, 1.15, "sherut");
    // ── date palms by the promenade, the low wall, lamps ──
    const palm = (x, z, k) => { const dir = k % 2 ? 1 : -1; let px = x, py = 0; for (let i = 0; i < 6; i++) { thin(P.cyl(0.19 - i * 0.012, 0.23 - i * 0.012, 1.15, px, py + 0.57, z, i % 2 ? "#8D7355" : "#7C6448", 6)); px += dir * 0.07; py += 1.12; } for (let f = 0; f < 9; f++) { const g = new THREE.BoxGeometry(0.42, 0.05, 2.7); g.translate(0, 0, 1.25); g.rotateX(0.45 + (f % 3) * 0.2); g.rotateY(f * 0.7 + k); g.translate(px, py + 0.2, z); thin(P.add(g, f % 2 ? "#6B8F3F" : "#587C33")); } for (const a of [0.4, 2.4, 4.4]) P.sphere(0.26, px + Math.cos(a) * 0.4, py - 0.25, z + Math.sin(a) * 0.4, "#A4632A", { seg: 6 }); solid(x, z, 0.4, "tree"); };
    [-62, -46, 24, 38, 54].forEach((x, i) => palm(x, 7.4, i)); [-70, 30, 66].forEach((x, i) => palm(x, -7.6, i + 5));
    for (let x = -88; x < 88; x += 2.2) { if ((x > -40 && x < -16) || (x > -6 && x < 12) || (x > 17 && x < 28)) continue; P.box(2.16, 0.42, 0.42, x + 1.1, 0.21, -8.6, "#C9A47E"); solid(x + 1.1, -8.6, 0.5, "wall"); }
    // ── the boards ──
    const Bd = S.B = new Boards({
        name: { lines: ["EIN KVETCH", "THE LOWEST BEACH ON EARTH · MIND YOUR HEAD"], bg: "#8D4B2B", fg: ["#FFF3E0", "#FFCC80"], border: "#FFE0B2" },
        rules: { lines: ["NO SPLASHING", "not even a little · not even as a joke"], bg: "#FFFFFF", fg: ["#C62828", "#263238"], border: "#C62828" },
        float: { lines: ["LIE BACK. IT KNOWS WHAT TO DO.", "do not stand · nobody has ever stood"], bg: "#00695C", fg: ["#FFFFFF", "#B2DFDB"] },
        shower: { lines: ["SHOWER", "on the left"], bg: "#0277BD", fg: ["#FFFFFF", "#B3E5FC"] },
        mud: { lines: ["MUD · FREE", "in Tel Aviv this is 90 a jar"], bg: "#4E342E", fg: ["#FFE0B2", "#D7CCC8"], border: "#A1887F" },
        kiosk: { lines: ["THE LOWEST KIOSK ON EARTH", "so are the portions"], bg: "#FFF8E1", fg: ["#BF360C", "#5D4037"] },
        bus: { lines: ["🚐 SHERUT", "UP. everywhere is up."], bg: "#212121", fg: ["#FDD835", "#FFFFFF"], border: "#FDD835" },
        rows: { lines: ["EYES?", "do not rub · shout · somebody will help"], bg: "#FDD835", fg: ["#111111", "#5D4037"], border: "#111111" },
    });
    const post = (key, w, h, x, y, z, ry, two = true) => { const c = Math.cos(ry), s = Math.sin(ry); for (const q of [-w * 0.42, w * 0.42]) P.box(0.1, y + h / 2, 0.1, x + q * c, (y + h / 2) / 2, z - q * s, "#8A6B4A", { ry }); P.box(w + 0.1, h + 0.1, 0.06, x, y, z, "#6D4C33", { ry }); Bd.add(key, w, h, x + s * 0.045, y, z + c * 0.045, ry); if (two) Bd.add(key, w, h, x - s * 0.045, y, z - c * 0.045, ry + Math.PI); solid(x, z, 0.3, "post"); };
    post("name", 6.4, 1.6, 2.5, 3.6, -9.4, 0); post("float", 3.2, 0.8, 17, 1.75, -44, 0); post("rules", 3.2, 0.8, -12, 1.75, -42.5, 0); post("mud", 3, 0.75, MUD.x - 1.5, 1.7, MUD.z - 6.2, 0.1); post("rows", 2.6, 0.65, 10.5, 1.6, -21, 0);
    Bd.add("shower", 3, 0.75, SX, 0.95, SZ + 1.55, Math.PI); Bd.add("kiosk", 4.8, 1.0, KX, 3.62, KZ - 2.4, Math.PI); P.box(4.9, 1.06, 0.08, KX, 3.62, KZ - 2.35, "#6D4C33"); post("bus", 2.2, 0.55, -35.4, 2.3, -5.2, Math.PI);
    // ── the cliffs: three broken terraces in tan, cream and rose ──
    const cl = [], cc = [], TAN = ["#CBB08C", "#DCC5A2", "#C6A283", "#E6D6B8", "#BC9A7C"].map(h => new THREE.Color(h));
    const H = (i, k) => { const a = i * 0.31; return [0, 13, 21, 38, 52][k] * (0.8 + 0.28 * Math.sin(a * 1.7 + k) + 0.18 * Math.sin(a * 4.1 + k * 2)); }, Zc = (i, k) => 62 + [0, 9, 24, 38, 74][k] + 9 * Math.sin(i * 0.53) + 5 * Math.sin(i * 1.31 + k), NC = 56, dx = 13;
    const pt = (i, k) => { const x = (i - NC / 2) * dx + 3 * Math.sin(i * 2.3 + k), side = Math.max(0, Math.abs(x) - 120) / 240; return [x, Math.max(0, H(i, k)) , Zc(i, k) - side * side * 90]; };
    for (let i = 0; i < NC; i++) for (let k = 0; k < 4; k++) { const a = pt(i, k), b = pt(i + 1, k), c = pt(i + 1, k + 1), d = pt(i, k + 1), col = TAN[(k * 2 + (i % 3 === 0 ? 1 : 0)) % 5]; for (const t of [[a, c, b], [a, d, c]]) for (const v of t) { cl.push(...v); cc.push(col.r, col.g, col.b); } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(cl, 3)); cg.setAttribute("color", new THREE.Float32BufferAttribute(cc, 3)); cg.computeVertexNormals();
    const cliff = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.DoubleSide })); cliff.name = "DeadSea_cliffs"; cliff.matrixAutoUpdate = false; root.add(cliff);
    // ── drops that never stop falling from the middle shower ──
    S.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 5, 4), new THREE.MeshBasicMaterial({ color: "#D8F3FF" }), 40); S.drops.frustumCulled = false; S.drops.name = "DeadSea_shower"; root.add(S.drops);
    // (ci/il-road: under its cloth on Shabbos + Yom Tov, nobody at the wheel)
    { const Q = new Parts(); cover(Q, 0, 0); for (const g of Object.values(Q.lists).flat()) { g.rotateY(Math.PI / 2); g.translate(BX, 0, BZ); } S.cloth = Q.build(root, M); S.clothT = 0; }
    const still = P.build(root, M, { cell: 60 }), folk = D.build(root, M, { cell: 60 });
    S.near = nearOnly(folk, () => (tier() === "low" ? 75 : 130), () => ctx.camera && ctx.camera.position);
    const L = new Patches(); L.disc(KIOSK.x, KIOSK.z - 2.4, 6, { k: 1.1, hex: "#ffcf8a" }); L.disc(SX, SZ, 4.5, { k: 0.9, hex: "#cfeaff" }); S.spill = L.build(root);
    for (const [x, z] of [[KX, KZ - 2.6], [SX, SZ + 1.3]]) S.lamps.push({ x: ORIGIN.x + x, y: 2.9, z: ORIGIN.z + z, r: 7, k: 0.5, glow: 0 });
    Bd.build(root);
    const HZ = ctx.horizon; if (HZ && S.hz == null) { S.hz = HZ.on; HZ.on = false; if (HZ.mesh) HZ.mesh.visible = false; }
    void still;
}
const _o = new THREE.Object3D();
/** How hard the shower runs: 0 = a drip, 1 = on (eyes.js, mud.js). */
export const FLOW = { k: 0 };
function tick(dt, t) {
    if ((S.clothT -= dt) <= 0) { S.clothT = 1; const v = !!(ctx.sherut && ctx.sherut.on && ctx.sherut.rest()); for (const m of S.cloth) if (m.visible !== v) m.visible = v; }
    tickWater(dt); S.near();
    const k = nightK(); S.B.night(k); S.M.salt.emissiveIntensity = 0.24 - 0.17 * k; S.spill.userData.night(k);
    const n = S.drops.count, on = FLOW.k > 0.5;
    for (let i = 0; i < n; i++) {
        const show = on || i < 2, T = on ? 0.42 : 0.9, u = ((t / T + i * 0.377) % 1), a = i * 2.4, r = on ? 0.05 + (i % 7) * 0.035 : 0.02;
        _o.position.set(SHOWER.x + Math.cos(a) * r * (1 + u * 1.6), show ? 2.52 - (on ? 2.4 * (0.35 * u + 0.65 * u * u) : 2.4 * u * u) : -3, SHOWER.z + 0.15 + Math.sin(a) * r * (1 + u * 1.6)); _o.scale.set(1, on ? 3.4 : 1.5, 1); _o.updateMatrix(); S.drops.setMatrixAt(i, _o.matrix);
    }
    S.drops.instanceMatrix.needsUpdate = true;
}
export function register() {
    addPiece("shore", root => { build(root); return { tick, dispose() { S.water.dispose(); S.web.dispose(); for (const m of Object.values(S.M || {})) m.dispose(); SEATS.length = 0; BUMPS.length = 0; FLOW.k = 0; if (S.hz != null && ctx.horizon) ctx.horizon.on = S.hz; Object.assign(S, { M: null, B: null, spill: null, lamps: [], hz: null, drops: null, near: null, water: null, web: null }); } }; });
}
