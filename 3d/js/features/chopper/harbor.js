// features/chopper/harbor.js — 🌳 WHAT SHE SEES COMING OUT OF THE CLOUD over Manhattan. From the street nobody ever looked at the ground between West St and
// the river; from 90 m up it is half the picture. So there's a park there now, all round the tip (town meters; the shore is x −296 and z −410):
//   the park   real, for walkers too: the quay, a promenade, lawns with paths, painted courts, trees, a boathouse, a café, two jetties, sailboats, lamps.
//              Three draws (flat paint · solid · glow), drawn from the air or within `near` m of it — in the streets nothing of it is
//   the sky's  only while she is over the town (ctx.town.above): the tunnels' long grass mounds, green planks across the water, are swapped for short ones
//              that end at the quay; the water goes on to the haze on the east side; and a pale far shore stands behind the city
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Bag, rng } from "../works/parts.js";
import { seeThrough, LEAF_FLAG } from "../../core/seethrough.js";
import { disposeObj } from "../decor/props.js";
import { ORIGIN, GRID } from "../manhattan/data.js";
import { WALL } from "./data.js";

export const HARBOR = { west: -296, south: -410, near: 120, lift: 0.4, tubes: { a: { x: -160, z: -340 }, b: { x: -290, z: 130 } }, pad: [-274, -178, 17] };
const H = HARBOR, C = { grass: "#86AF5C", grass2: "#77A150", path: "#D9C39B", brick: "#B98468", quay: "#8F8B84", line: "#FFF6DC", sand: "#E6D3A1", blue: "#3F7FB5", green: "#3E8E6B", red: "#C45A48" };
let P = null, LAMPS = [];
export const debug = { get P() { return P; } };
/** The way between two points on the ground, `w` wide, on layer k (0 lawns · 1 paths, courts · 2 lines): thin steps, or the feet would sink in. */
const Y = [0.03, 0.055, 0.08];
function flat(b, g, col, x, z, k, ry = 0) { g.rotateX(-Math.PI / 2); if (ry) g.rotateY(ry); b.add(g, col, x, Y[k], z); }
const rect = (b, x0, z0, x1, z1, col, k = 0) => flat(b, new THREE.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0)), col, (x0 + x1) / 2, (z0 + z1) / 2, k);
const disc = (b, x, z, r, col, k = 0, n = 22) => flat(b, new THREE.CircleGeometry(r, n), col, x, z, k);
const ring = (b, x, z, r, w, col, k = 2) => flat(b, new THREE.RingGeometry(r - w, r, 26), col, x, z, k);
const way = (b, x0, z0, x1, z1, w, col, k = 1) => flat(b, new THREE.PlaneGeometry(w, Math.hypot(x1 - x0, z1 - z0)), col, (x0 + x1) / 2, (z0 + z1) / 2, k, Math.atan2(x1 - x0, z1 - z0));
/** A painted court: its ground, the lines, two hoops (b2 = the solid bag). along: "x" | "z" */
function court(b, b2, x, z, w, d, col, inner) {
    rect(b, x - w / 2 - 1.6, z - d / 2 - 1.6, x + w / 2 + 1.6, z + d / 2 + 1.6, col); rect(b, x - w / 2, z - d / 2, x + w / 2, z + d / 2, inner, 1); const l = 0.22;
    for (const s of [-1, 1]) { rect(b, x - w / 2, z + s * d / 2 - l / 2, x + w / 2, z + s * d / 2 + l / 2, C.line, 2); rect(b, x + s * w / 2 - l / 2, z - d / 2, x + s * w / 2 + l / 2, z + d / 2, C.line, 2); ring(b, x, z + s * (d / 2 - 4.4), 3.6, l, C.line); b2.cyl(0.09, 0.11, 3.4, "#5A6470", x, 1.7, z + s * (d / 2 + 0.7), {}, 6); b2.box(1.7, 1.1, 0.08, "#FFF6DC", x, 3.4, z + s * (d / 2 + 0.3)); }
    rect(b, x - w / 2, z - l / 2, x + w / 2, z + l / 2, C.line, 2); ring(b, x, z, 2.6, l, C.line);
}
/** 🧱 The handball wall (features/handball plays on it): one wall, its painted court in front, a fish on its back. Everything where rules.js says the lines are. */
function handballWall(f, b, cols) {
    const { x, z } = WALL, w = 3.6, l = 0.09; rect(f, x - 9, z - 3.4, x + 9, z + 14.4, C.green); rect(f, x - w, z, x + w, z + 10.4, C.blue, 1);
    for (const s of [-1, 1]) rect(f, x + s * w - l / 2, z, x + s * w + l / 2, z + 10.4, C.line, 2); for (const q of [4.9, 10.4]) rect(f, x - w, z + q - l / 2, x + w, z + q + l / 2, C.line, 2);
    b.box(7.5, 5.0, 0.34, "#D9CDB4", x, 2.5, z - 0.17); b.box(7.8, 0.14, 0.5, "#8F8B84", x, 5.04, z - 0.17); for (const s of [-1, 1]) b.box(l, 4.9, 0.02, "#C45A48", x + s * w, 2.45, z + 0.008); b.box(w * 2, l, 0.02, "#C45A48", x, 4.86, z + 0.008);
    for (const [q, h, c] of [[-2.2, 1.1, "#3F7FB5"], [0, 1.7, "#E4B04A"], [2.2, 1.1, "#3E8E6B"]]) b.cyl(h, h, 0.03, c, x + q, 2.5, z - 0.355, { rx: Math.PI / 2 }, 20);          // (its back: three suns, seen from the street)
    b.box(3.2, 0.09, 0.5, "#A5744A", x + 6.6, 0.46, z + 6); for (const s of [-1, 1]) b.box(0.1, 0.42, 0.45, "#37474F", x + 6.6 + s * 1.3, 0.22, z + 6); for (let i = -4; i <= 4; i++) cols.push([x + i * 0.9, z - 0.17, 0.42]); for (const s of [-1, 0, 1]) cols.push([x + 6.6 + s, z + 6, 0.35]);
}
/** (a tree between the lens and her is cut away like every town's own: core/seethrough.js) */
let LEAFY = null; const leafy = () => (LEAFY = LEAFY || seeThrough(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, name: "HarborSolid" })));
function tree(b, x, z, r, R, cols) { const n0 = b.parts.solid.length, h = 2.0 + R() * 1.1; b.cyl(0.16, 0.22, h, "#7A5A3A", x, h / 2, z, {}, 5); const g = new THREE.IcosahedronGeometry(r, 1); g.scale(1, 0.92 + R() * 0.2, 1); g.rotateY(R() * 6); b.add(g, ["#4E8F45", "#5C9C4C", "#6BA653", "#43803F"][Math.floor(R() * 4)], x, h + r * 0.66, z); for (const q of b.parts.solid.slice(n0)) { const c = q.attributes.color; for (let i = 0; i < c.count; i++) c.setX(i, c.getX(i) + LEAF_FLAG); } cols.push([x, z, 0.4]); }
function boat(b, x, z, h, s, sail) { b.sub(k => { k.box(1.5, 0.7, 4.6, "#FFFFFF", 0, 0.35, 0); k.box(1.1, 0.7, 1.4, "#FFFFFF", 0, 0.35, 2.6, { ry: Math.PI / 4 }); k.box(1.2, 0.1, 3.8, "#B98468", 0, 0.74, 0); k.cyl(0.06, 0.08, 7, "#E8EEF2", 0, 4, 0.5, {}, 5); const t = new THREE.BufferGeometry(); t.setAttribute("position", new THREE.Float32BufferAttribute([0, 1.3, 0.3, 0, 7.3, 0.4, 0.5, 1.3, -2.5, 0, 1.3, 0.3, 0.5, 1.3, -2.5, 0, 7.3, 0.4, 0, 1.3, 0.8, 0, 6.6, 0.6, -0.3, 1.3, 2.7, 0, 1.3, 0.8, -0.3, 1.3, 2.7, 0, 6.6, 0.6], 3)); t.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(24).fill(0), 2)); t.setIndex([...Array(12).keys()]); t.computeVertexNormals(); k.add(t, sail, 0, 0, 0); }, x, 0.05, z, { ry: h, s }); }

function park() {
    LAMPS = [];
    const f = new Bag(), b = new Bag(), R = rng(102), cols = [], W = H.west, S = H.south, trees = [], open = [], N = 96, E = 250;
    const free = (x, z, r) => open.every(([a, c, d]) => Math.hypot(a - x, c - z) > d + r) && Math.hypot(x - H.pad[0], z - H.pad[1]) > H.pad[2] + r && !(x > -186 - r && x < -134 + r) ;
    // the quay's edge and the promenade, round the tip
    b.box(1.1, 0.5, N - S, C.quay, W + 0.3, 0.12, (N + S) / 2); b.box(E - W, 0.5, 1.1, C.quay, (E + W) / 2, 0.12, S + 0.3); rect(f, W + 0.9, S + 0.9, W + 8, N, C.brick, 1); rect(f, W + 8, S + 0.9, -186, S + 8, C.brick, 1); rect(f, -134, S + 0.9, E, S + 8, C.brick, 1);
    for (let z = S + 16; z < N; z += 24) lamp(b, W + 8.6, z); for (let x = W + 32; x < E; x += 24) if (x < -190 || x > -130) lamp(b, x, S + 8.6);
    for (let z = S + 10; z < N - 4; z += 12) if (Math.abs(z - H.pad[1]) > 20) { b.box(0.6, 0.09, 2.2, "#A5744A", W + 7.2, 0.46, z); b.box(0.09, 0.5, 2.2, "#A5744A", W + 7.6, 0.72, z); for (const s of [-1, 1]) b.box(0.5, 0.42, 0.1, "#37474F", W + 7.3, 0.22, z + s * 0.8); }
    // the west strip, from the tip up to the tunnel: lawn · courts · the heliport's own place · lawn · courts · garden
    const lawn = (x0, z0, x1, z1) => { rect(f, x0, z0, x1, z1, C.grass); way(f, x0, z0, x1, z1, 2.2, C.path); way(f, x0, z1, x1, z0, 2.2, C.path); disc(f, (x0 + x1) / 2, (z0 + z1) / 2, 4.6, C.path, 1); disc(f, (x0 + x1) / 2, (z0 + z1) / 2, 2.6, C.grass2, 2); lamp(b, (x0 + x1) / 2, (z0 + z1) / 2); };
    lawn(W + 10, -396, -256, -350); lawn(W + 10, -344, -256, -300); court(f, b, -271, -283, 13, 20, C.green, C.blue); court(f, b, -271, -254, 13, 20, C.blue, C.red); handballWall(f, b, cols);
    lawn(W + 10, -150, -256, -108); court(f, b, -271, -90, 13, 20, C.red, C.green); lawn(W + 10, -72, -256, -30); disc(f, -271, -10, 13, C.sand, 0); ring(f, -271, -10, 13, 1.2, C.path, 1); lawn(W + 10, 12, -256, 56); court(f, b, -271, 74, 13, 20, C.green, C.blue);
    for (const [x, z] of [[-271, -283], [-271, -254], [-271, -90], [-271, 74]]) open.push([x, z, 13]); open.push([-271, WALL.z + 6, 11]);
    // things to climb on, in the sand
    b.box(3, 0.2, 3, "#FFD54F", -274, 2.4, -12); for (const s of [-1, 1]) for (const t of [-1, 1]) b.cyl(0.1, 0.1, 2.4, "#E4572E", -274 + s * 1.3, 1.2, -12 + t * 1.3, {}, 6); b.cone(2.4, 1.5, "#E4572E", -274, 4.2, -12, {}, 4); b.beam([-272.4, 2.4, -12], [-267, 0.3, -12], 1.0, "#29B6F6", 0.1); cols.push([-274, -12, 1.8]); open.push([-271, -10, 13]);
    // the tip: Dead Battery Park. A big round lawn, paths out of it like spokes, the café, the boathouse
    for (const [x0, x1, cx] of [[-244, -190, -217], [-130, 30, -52], [38, 240, 138]]) { rect(f, x0, S + 11, x1, -276, C.grass); way(f, x0, -343, x1, -343, 3, C.path); const n = Math.max(1, Math.round((x1 - x0) / 62)); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; way(f, x, S + 11, x, -276, 2.6, C.path); disc(f, x, -343, 8, C.path, 1); disc(f, x, -343, 5, C.grass2, 2); open.push([x, -343, 9]); for (const [q, w] of [[6.6, 6.6], [-6.6, -6.6], [2.6, 34], [-2.6, -34]]) lamp(b, x + q, -343 + w); if (n > 1) for (const s of [-1, 1]) way(f, x, -343, x + s * (x1 - x0) / n / 2, -276, 2, C.path); } }
    open.push([-80, -285, 27]); rect(f, -102, -300, -58, -276, "#C9BFA8", 1);          // (Kugel Green keeps its paving)
    b.cyl(1.5, 1.9, 0.7, C.quay, -31, 0.35, -343, {}, 14); b.cyl(0.35, 0.5, 5.5, "#5FA08A", -31, 3.4, -343, {}, 8); b.box(1.6, 0.9, 0.7, "#5FA08A", -31, 6.5, -343); b.cyl(0.26, 0.26, 0.3, "#5FA08A", -31, 7.1, -343, {}, 8); cols.push([-31, -343, 1.9]);          // (the dead battery, in bronze, on its side of history)
    for (const [x, z, w, d, wall, roof] of [[70, -388, 16, 9, "#EFE3CB", "#3E8E6B"], [190, -300, 11, 8, "#B4583F", "#3A4A5A"], [-228, -300, 9, 8, "#EFE3CB", "#C45A48"]]) { b.box(w, 3.4, d, wall, x, 1.7, z); b.cone(1, 2.6, roof, x, 4.7, z, { ry: Math.PI / 4, sx: w * 0.8, sz: d * 0.8 }, 4); open.push([x, z, 11]); for (let i = -1; i <= 1; i++) cols.push([x + i * w * 0.33, z, d * 0.55]); }
    for (let i = 0; i < 5; i++) { const x = 90 + i * 6.5, z = -388 + (i % 2) * 5; b.cyl(0.05, 0.05, 2.4, "#ECEFF1", x, 1.2, z, {}, 5); b.cone(1.9, 0.8, ["#E4572E", "#FFD54F", "#29B6F6"][i % 3], x, 2.6, z, {}, 8); b.cyl(0.6, 0.6, 0.08, "#FFFFFF", x, 0.8, z, {}, 10); open.push([x, z, 2.4]); }
    // two jetties and who is moored there; the rest are out for the day
    for (const [z, l] of [[-46, 34], [-118, 26]]) { b.box(l, 0.3, 4, "#A5744A", W - l / 2 + 0.5, 0.32, z); for (let i = 0; i < l; i += 6) for (const s of [-1, 1]) b.cyl(0.22, 0.22, 1.6, "#6E4B30", W - i - 2, 0.5, z + s * 2, {}, 6); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) boat(b, W - 8 - i * 8, z + s * 5, i * 0.2 - 0.1, 1, ["#FFFFFF", "#FFF1D6", "#FFFFFF"][i]); }
    const SAIL = ["#FFFFFF", "#FFF1D6", "#E4572E", "#FFFFFF", "#FFD54F", "#FFFFFF"]; for (const [x, z, h] of [[-390, -300, 0.6], [-430, -170, 2.2], [-370, 30, 1.1], [-470, -60, 0.3], [-350, -470, 1.9], [-240, -500, 0.9], [-80, -470, 2.6], [40, -540, 1.4], [150, -480, 0.4], [-20, -620, 2.0], [-450, -420, 1.2], [260, -600, 0.8]]) boat(b, x, z, h, 1.5 + R() * 0.5, SAIL[Math.floor(R() * 6)]);
    // the trees: along the street, along the promenade, some on their own
    const plant = (x, z, r) => { if (free(x, z, r)) { tree(b, x, z, r, R, cols); trees.push([x, z]); } };
    for (let z = S + 14; z < N; z += 11) { plant(W + 12.4 + R(), z + R() * 2, 1.7 + R() * 0.5); plant(-255.5 - R(), z + 5 + R() * 2, 1.8 + R() * 0.6); }
    for (let x = -238; x < E - 8; x += 11) { plant(x + R() * 3, S + 15 + R() * 2, 1.8 + R() * 0.7); plant(x + R() * 4, -280 - R() * 3, 1.8 + R() * 0.7); if (R() < 0.7) plant(x + R() * 8, S + 26 + R() * 34, 2.0 + R() * 0.9); if (R() < 0.6) plant(x + R() * 8, -332 + R() * 38, 2.0 + R() * 0.9); }
    return { f, b, cols, trees: trees.length };
}
function lamp(b, x, z) { LAMPS.push([x, z]); b.cyl(0.06, 0.09, 3.6, "#37474F", x, 1.8, z, {}, 5); b.ball(0.19, "#FFE9B0", x, 3.7, z, { m: "glow" }, 6); }

/** At night, from up there: a lamp is a light on the ground, not a dot on a pole. One draw. */
function glows(at) {
    const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, "rgba(255,240,205,1)"); q.addColorStop(0.25, "rgba(255,214,140,.55)"); q.addColorStop(1, "rgba(255,190,100,0)"); x.fillStyle = q; x.fillRect(0, 0, 32, 32);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(at.flatMap(([a, z]) => [a, 2.6, z]), 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 11, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, name: "HarborLamps" })); m.name = "HarborLamps";
    // (a glow is flat and as wide as a room: its lower half sank into the lawn. It is drawn where it is, but counts as 9 m nearer)
    m.material.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vec4 nearer = projectionMatrix * vec4( mvPosition.xy, mvPosition.z + 9.0, 1.0 ); gl_Position.z = nearer.z / nearer.w * gl_Position.w;"); };
    return m;
}
/** The short mounds (a = down the harbor, b = into the river), and the far shore. */
function mound(b, x, z, h, len) {
    b.sub(k => { const w0 = 24, w1 = 9.6, y = 7.4, e = len + 13, q = (a, c, d, o, col) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...c, ...d, ...a, ...d, ...o], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.setIndex([0, 1, 2, 3, 4, 5]); g.computeVertexNormals(); k.add(g, col, 0, 0, 0); };
        q([-w1, y, 0], [-w1, y, len], [w1, y, len], [w1, y, 0], C.grass); q([w1, y, 0], [w1, y, len], [w0, 0, len], [w0, 0, 0], C.grass2); q([-w0, 0, 0], [-w0, 0, len], [-w1, y, len], [-w1, y, 0], C.grass2); q([-w1, y, len], [-w0, 0, len], [w0, 0, len], [w1, y, len], C.grass2); q([-w1, y, len], [-w1 - 3, 0, e], [w1 + 3, 0, e], [w1, y, len], C.grass);
        k.box(29, 4.2, 0.9, "#B9B1A2", 0, 8.4, -0.3); for (const s of [-1, 1]) k.box(4.8, 10.5, 0.9, "#B9B1A2", s * 11.9, 5.25, -0.3); k.box(29.4, 0.5, 1.3, "#7A7368", 0, 10.6, -0.3); k.box(19, 6.4, 0.3, "#14161A", 0, 3.2, 0.5);
        k.cyl(4.2, 4.6, 9, "#B4583F", 0, 11, len * 0.62, {}, 8); k.cone(5.2, 2.6, "#3E8E6B", 0, 16.8, len * 0.62, {}, 8); for (let i = 0; i < 16; i++) { const t = (i * 0.618) % 1 * (len - 4) + 3, r = (i % 2 ? 1 : -1) * (3 + (i * 7) % 12), up = Math.abs(r) < w1 ? y : y * (w0 - Math.abs(r)) / (w0 - w1); k.add(new THREE.IcosahedronGeometry(1.1 + (i % 3) * 0.35, 1), i % 2 ? "#4E8F45" : "#5C9C4C", r, up + 0.5, t); } }, x, 0, z, { ry: h });          // (the tunnel has to breathe: its little tower)
}
function shore() {
    const R = rng(74), G = [], M = new THREE.Matrix4(); for (let i = 0; i < 150; i++) { const a = -0.9 + i / 150 * 4.9 + R() * 0.02, r = 760 + R() * 110, h = 24 + R() * R() * 72, w = 26 + R() * 34; if (Math.sin(a) < -0.52) continue; const g = new THREE.BoxGeometry(w, h, 20).toNonIndexed(); g.deleteAttribute("uv"); g.deleteAttribute("normal"); g.applyMatrix4(M.makeRotationY(-a + Math.PI / 2).setPosition(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r)); G.push(g.attributes.position.array); }
    const n = G.reduce((s, a) => s + a.length, 0), pos = new Float32Array(n); let o = 0; for (const a of G) { pos.set(a, o); o += a.length; } const col = new Float32Array(n / 3 * 4).fill(1); for (let i = 0; i < n / 3; i++) col[i * 4 + 3] = Math.max(0, Math.min(1, (pos[i * 3 + 1] - 5) / 30)); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 4)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ fog: false, vertexColors: true, transparent: true, depthWrite: false, name: "HarborFarShore" })); m.name = "HarborFarShore"; m.renderOrder = -1; return m;
}

/** Where a thing stands: [x0, z0, x1, z1] of the four pieces the park is cut into (by its triangles), each drawn only when it is near and in the picture. */
const PIECES = [[-700, -245, -252, 200], [-700, -245, -252, 200], [-700, -900, -140, -245], [-140, -900, 700, -245]], pieceOf = (x, z) => (z > -245 ? (z > -70 ? 0 : 1) : x < -140 ? 2 : 3);
PIECES[0][1] = -70; PIECES[1][3] = -70;
function cut(root) {
    const out = []; for (const m of root.children.slice()) {
        if (!m.isMesh) continue; const g = m.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, L = [[], [], [], []], at = i => (ix ? ix.getX(i) : i);
        for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2); L[pieceOf((p.getX(a) + p.getX(b) + p.getX(c)) / 3, (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3)].push(a, b, c); }
        L.forEach((l, k) => { if (!l.length) return; const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(l); const B = new THREE.Box3(), v = new THREE.Vector3(); for (const i of l) B.expandByPoint(v.fromBufferAttribute(p, i)); q.boundingBox = B; q.boundingSphere = B.getBoundingSphere(new THREE.Sphere()); const o = new THREE.Mesh(q, m.material); o.name = m.name + k; o.userData.piece = k; o.userData.ownGeometry = true; root.add(o); out.push(o); }); m.removeFromParent();
    }
    return out;
}
const far = (k, x, z) => { const [a, b, c, d] = PIECES[k]; return Math.hypot(Math.max(Math.max(a, H.west) - x, 0, x - c), Math.max(Math.max(b, H.south) - z, 0, z - d)); };

export function build() {
    drop(); const g = new THREE.Group(); g.name = "HarborPark"; g.position.set(ORIGIN.x, 0, ORIGIN.z); const k = park(), flats = k.f.build("HarborGround"), solid = k.b.build("HarborThings"); for (const m of solid.children) if (m.isMesh && m.material.name === "DecorSolid") m.material = leafy(); g.add(flats, solid); const cuts = [...cut(flats), ...cut(solid)]; g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = o.parent === flats || o === flats; } });
    P = { g, flats, solid, cuts, sky: null, up: false, cols: [], over: [], trees: k.trees, hid: [] }; for (const [x, z, r] of k.cols) { const c = ctx.town.addCollider({ x: ORIGIN.x + x, z: ORIGIN.z + z, r, kind: "tree" }); if (c) P.cols.push(c); } g.visible = false; ctx.scene.add(g); return P;
}
/** The sky's own things: made the first time she is up there, kept while the town stands. */
function lift(on) {
    P.up = on; P.flats.scale.y = on ? 5 : 1; P.flats.position.y = on ? 0.06 : 0; const root = ctx.manhattan && ctx.manhattan.root && ctx.manhattan.root();
    if (on && !P.sky) {
        const s = P.sky = new THREE.Group(), b = new Bag(); s.name = "HarborSky"; mound(b, H.tubes.a.x, H.tubes.a.z, Math.PI, 46); mound(b, H.tubes.b.x, H.tubes.b.z, -Math.PI / 2, 26); b.box(52, 0.9, 62, C.quay, H.west - 24, 0.1, H.tubes.b.z); b.box(46, 0.3, 56, C.grass, H.west - 24, 0.55, H.tubes.b.z); s.add(b.build("HarborMounds")); s.add(P.shore = shore()); s.add(P.glow = glows(LAMPS));
        const w = ctx.town.built && ctx.town.built.waters && ctx.town.built.waters[0]; if (w) for (const [x0, z0, x1, z1] of [[330, H.south, 1900, 1500], [603, -1780, 1900, H.south]]) { const q = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), uv = q.attributes.uv, gp = w.geometry.parameters; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / gp.width, uv.getY(i) * (z1 - z0) / gp.height); const m = new THREE.Mesh(q, w.material); m.position.set((x0 + x1) / 2, H.lift + 0.02, (z0 + z1) / 2); m.name = "HarborWater"; m.userData.shared = true; s.add(m); }
        // the tunnels' roads lay on the river out to the haze: asphalt is painted with a depth bias (-4 for its lines), stronger than the 40 cm the water is lifted. So: the same water once more over the two, with that bias
        const W = (ctx.town.built && ctx.town.built.waters) || [], wa = W[0], wb = W[1], over = (o, x0, z0, x1, z1) => { if (!o) return; const B = new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position), q = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), p = q.attributes.position; for (let i = 0; i < 4; i++) q.attributes.uv.setXY(i, (p.getX(i) - B.min.x) / (B.max.x - B.min.x), (B.max.z - p.getZ(i)) / (B.max.z - B.min.z));
            const mt = o.material.clone(); mt.polygonOffset = true; mt.polygonOffsetFactor = mt.polygonOffsetUnits = -4; const m = new THREE.Mesh(q, mt); m.position.y = H.lift + 0.03; m.name = "HarborOver"; m.userData.shared = true; P.over.push(m); s.add(m); }, ta = GRID.tunnels.a, tb = GRID.tunnels.b;
        over(wa, ta.c - 14, ta.from - 60, ta.c + 14, H.south); over(wb, tb.from - 60, tb.c - 14, H.west - 52, tb.c + 14);
        P.g.add(s);
    }
    if (P.sky) P.sky.visible = on;
    for (const o of P.hid) o.visible = true; P.hid = []; if (on && root) root.traverse(o => { if (o.visible && (/^MhTube[AB]$/.test(o.name) || (o.name === "MhBoard" && (o.position.z < H.tubes.a.z - 5 || o.position.x < H.tubes.b.x - 5) && Math.abs(o.position.y - 5.6) < 0.1))) { o.visible = false; P.hid.push(o); } });
}
const _c = new THREE.Color();
export function tick(me) {
    if (!P) return; const up = !!ctx.town.fromAbove; if (up !== P.up) lift(up); const x = me.x - ORIGIN.x, z = me.z - ORIGIN.z; for (const o of P.cuts) o.visible = up || far(o.userData.piece, x, z) < H.near; P.g.visible = up || P.cuts.some(o => o.visible);
    if (up && P.shore && ctx.scene.fog) { const n = ctx.atmos ? ctx.atmos.night || 0 : 0; P.shore.material.color.copy(ctx.scene.fog.color).lerp(_c.set("#6F8CB0"), 0.3 * (1 - n)).multiplyScalar(1 - n * 0.2); P.glow.material.opacity = Math.max(0, n - 0.15); P.glow.visible = n > 0.2; }
}
export function drop() {
    if (!P) return; if (P.up) lift(false); for (const c of P.cols) c.r = 0; P.g.traverse(o => { if (o.userData.shared) o.geometry.dispose(); }); for (const m of P.over) m.material.dispose(); if (P.shore) for (const o of [P.shore, P.glow]) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } disposeObj(P.g); P = null;
}
