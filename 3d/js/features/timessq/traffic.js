// features/timessq/traffic.js — 🚕🚌🛺 THE TRAFFIC, on purpose: flow.js' stream of cabs crawling round the bow-tie, the tour bus that stops for a
// picture, the pedicabs everybody waits behind, the vans "for two minutes", the light at the crossing. Where a car should be is flow.js' look-up
// (the world's clock: friends see the same jam); on THIS screen it holds back behind whoever is in its way, then catches up.
//   • ALWAYS A WAY THROUGH: the stream keeps to one side of every street; the other side is open for as long as she likes. A car she stands in
//     front of waits `pass` s, leans on the horn, and goes round her.
//   • Every car is an ordinary ctx.traffic car (crashes, honks, near misses, ✋ carjack at a standstill), never knocked off its journey; what is
//     DRAWN is three instanced meshes (cars.js › the kerb cars' build, the bus, the pedicab) + the signs on the roofs.
//   TRAFFIC = { cars, vans, stats, light } · piece "traffic" (state.js › addPiece)
import * as THREE from "three";
import { Geo } from "../farm/geo.js";
import { ctx, on } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { registerKind, kindSpec } from "../../traffic.js";
import { nearCarsMesh, setShapeAt } from "../town/carshape.js";
import { skyUniforms } from "../town/nearcars.js";
import { sayAt } from "../world/places.js";
import { addPiece, secs, night, fail, T } from "./state.js";
import { BX, SEC, aveX } from "./layout.js";
import { LEN, LAPS, SLOTS, KIND, SLOW, HALF_OF, LINES, BOX, ZEBRA, CROSSINGS, VAN_T, uAt, wayAt, wayOf, swingAt, vansAt, lightAt, walkOn } from "./flow.js";
import { CROWD } from "./crowd.js";
import { L } from "./data.js";
import { sfx } from "./sfx.js";

export const TUNE = { see: 24, room: 1.5, brake: 6, pick: 3, extra: 3, pass: 9, honk: 3.2, chat: 11 };
export const TRAFFIC = { cars: [], vans: [], obstacles: [], stats: { held: 0, honks: 0, passes: 0 }, light: { broadway: "red", avenue: "red" }, t: 0 };

registerKind("tsq_bus", { len: 10.6, halfW: 1.25, circles: [-3.9, -1.3, 1.3, 3.9], r: 1.3, mass: 5, model: "sedan" });
registerKind("tsq_pedicab", { len: 3.3, halfW: 0.7, circles: [0.8, -0.6], r: 0.8, mass: 0.6, model: "sedan" });

const mod = (a, n) => ((a % n) + n) % n, wrap = d => mod(d + LEN / 2, LEN) - LEN / 2;
// who drives in slot (p, j): mostly yellow
const CAB = { kind: "rides_taxi", shape: "sedan", paint: "#F6BE18", sign: true }, CABVAN = { kind: "rides_taxi", shape: "minivan", paint: "#F6BE18", sign: true };
const BLACK = { kind: "town_carsvc", shape: "sedan", paint: "#1C1C1E" }, SILVER = { kind: "town_van", shape: "minivan", paint: "#C3C8CE" }, SUV = { kind: "town_van", shape: "suv", paint: "#22304A" };
const FLEET = [[CAB, CABVAN, BLACK, null, CAB, CAB, SILVER], [CAB, CAB, CABVAN, null, CAB, SUV, CAB], [CABVAN, CAB, CAB, null, BLACK, CAB, CABVAN]];
const what = (p, j) => (KIND[j] === "slow" ? { kind: "tsq_" + SLOW[p] } : FLEET[p][j]);
const VAN_PAINT = ["#ECEFF1", "#8D6E63", "#ECEFF1", "#37474F", "#ECEFF1", "#6D4C41"];

// ── the tour bus: a red double-decker without a roof ──
function busGeo() {
    const G = new Geo(5), R = "#C62828", D = "#8E1717", W = "#FFF3E0", K = "#22222A", GL = "#5E7F93";
    G.box(-1.22, 1.22, 0.42, 1.15, -5.2, 5.2, R); G.box(-1.22, 1.22, 1.15, 2.15, -5.2, 5.15, GL); G.box(-1.24, 1.24, 2.15, 2.5, -5.22, 5.18, R);
    for (const x of [-1.235, 1.235]) for (let i = 0; i < 8; i++) G.box(x - 0.012, x + 0.012, 1.15, 2.15, -5.15 + i * 1.44, -5.03 + i * 1.44, D);
    G.box(-1.0, 1.0, 0.95, 2.1, 5.15, 5.22, "#9FC3D4"); G.box(-1.18, 1.18, 0.42, 0.72, 5.18, 5.34, K); G.box(-1.18, 1.18, 0.42, 0.72, -5.34, -5.18, K);
    for (const x of [-0.95, 0.95]) { G.box(x - 0.17, x + 0.17, 0.78, 0.96, 5.2, 5.27, "#FFF8E1"); G.box(x - 0.13, x + 0.13, 0.8, 1.1, -5.27, -5.2, "#E53935"); }
    G.box(-0.03, 0.03, 0.95, 2.1, 5.2, 5.24, D); for (const x of [-0.5, 0.5]) G.stick(x - 0.35, 1.0, 5.25, x + 0.12, 1.55, 5.25, 0.025, K); G.box(-0.55, 0.55, 0.76, 0.9, 5.19, 5.24, "#90A4AE"); for (const x of [-1.42, 1.42]) { G.stick(x * 0.86, 2.2, 5.05, x, 1.95, 5.3, 0.035, K); G.box(x - 0.09, x + 0.09, 1.6, 1.95, 5.27, 5.33, K); }
    // upstairs: the rail, the windscreen, the seats
    for (const x of [-1.2, 1.2]) { G.box(x - 0.03, x + 0.03, 2.5, 3.0, -5.15, 5.1, R); G.box(x - 0.04, x + 0.04, 3.0, 3.07, -5.15, 5.1, "#ECEFF1"); }
    G.box(-1.2, 1.2, 2.5, 3.0, -5.2, -5.13, R); G.box(-1.2, 1.2, 2.5, 2.9, 5.05, 5.12, R); G.quad([-1.15, 2.9, 5.1], [1.15, 2.9, 5.1], [1.1, 3.45, 4.85], [-1.1, 3.45, 4.85], "#B3E5FC", true);
    for (let r = 0; r < 7; r++) for (const x of [-0.72, 0.72]) { const z = 3.9 - r * 1.25; G.box(x - 0.4, x + 0.4, 2.5, 2.88, z - 0.22, z + 0.22, "#1565C0"); G.box(x - 0.4, x + 0.4, 2.88, 3.3, z - 0.26, z - 0.18, "#1976D2"); }
    for (const z of [-3.3, 3.3]) for (const x of [-1.12, 1.12]) wheel(G, x, 0.5, z, 0.5, 0.26, K);
    // (the boards along the sides: cream, the words are the painted mesh's)
    for (const x of [-1.245, 1.245]) G.box(x - 0.012, x + 0.012, 2.46, 3.02, -4.4, 4.4, W);
    return G.geometry();
}
function wheel(G, x, y, z, r, w, c, hub = "#B0BEC5") { const n = 12; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, p = (t, xx, rr = r) => [xx, y + Math.sin(t) * rr, z + Math.cos(t) * rr]; G.quad(p(a, x - w / 2), p(b, x - w / 2), p(b, x + w / 2), p(a, x + w / 2), c, true); for (const s of [-1, 1]) { const xx = x + s * w / 2; G.tri([xx, y, z], p(a, xx), p(b, xx), c); G.tri([xx, y, z], p(b, xx), p(a, xx), c); if (hub) { const h = xx + s * 0.01; G.tri([h, y, z], p(a, h, r * 0.55), p(b, h, r * 0.55), hub); G.tri([h, y, z], p(b, h, r * 0.55), p(a, h, r * 0.55), hub); } } } }
/** A bicycle's wheel: a tyre and its spokes, air between. */
function rim(G, x, y, z, r, w, c) { const n = 14, p = (t, xx, rr) => [xx, y + Math.sin(t) * rr, z + Math.cos(t) * rr]; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, q = r * 0.84; G.quad(p(a, x - w / 2, r), p(b, x - w / 2, r), p(b, x + w / 2, r), p(a, x + w / 2, r), c, true); for (const s of [-1, 1]) G.quad(p(a, x + s * w / 2, q), p(b, x + s * w / 2, q), p(b, x + s * w / 2, r), p(a, x + s * w / 2, r), c, true); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI, A = p(a, x, r * 0.86), B = p(a + Math.PI, x, r * 0.86); G.stick(...A, ...B, 0.018, "#CFD8DC"); } G.prim("ico0", x, y, z, 0, 0.05, 0.05, 0.05, "#90A4AE"); }
// ── the pedicab: half a bicycle, half a sofa ──
function pedicabGeo() {
    const G = new Geo(9), K = "#22222A", F = "#FF7043", S = "#7B1FA2", C = "#FDD835";
    rim(G, 0, 0.36, 1.5, 0.36, 0.06, K); for (const x of [-0.62, 0.62]) rim(G, x, 0.38, -0.75, 0.38, 0.07, K);
    G.stick(0, 0.4, 1.5, 0, 1.12, 1.2, 0.05, F); G.stick(0, 0.95, 1.25, 0, 0.45, 0.65, 0.055, F); G.stick(0, 0.42, 0.7, 0, 0.5, -0.6, 0.06, F); G.stick(0, 0.45, 0.65, 0, 0.92, 0.42, 0.05, F); G.box(-0.12, 0.12, 0.92, 1.0, 0.25, 0.55, K); G.box(-0.32, 0.32, 1.12, 1.16, 1.14, 1.2, K);
    G.stick(-0.62, 0.38, -0.75, 0.62, 0.38, -0.75, 0.06, K);
    // the bench, its sides, the roof with a fringe
    G.box(-0.6, 0.6, 0.5, 0.6, -1.15, -0.1, S); G.box(-0.58, 0.58, 0.6, 0.78, -1.1, -0.5, "#9C27B0"); G.box(-0.6, 0.6, 0.6, 1.4, -1.22, -1.1, S); for (const x of [-0.62, 0.62]) { G.box(x - 0.04, x + 0.04, 0.6, 1.0, -1.2, -0.45, S); G.stick(x, 1.0, -0.5, x, 2.05, -0.3, 0.04, K); G.stick(x, 1.35, -1.18, x, 2.05, -1.25, 0.04, K); }
    G.box(-0.72, 0.72, 2.05, 2.12, -1.4, -0.12, C); for (let i = 0; i < 9; i++) for (const z of [-1.4, -0.12]) G.tri([-0.72 + i * 0.16, 2.05, z], [-0.56 + i * 0.16, 2.05, z], [-0.64 + i * 0.16, 1.9, z], i % 2 ? "#E53935" : "#43A047").tri([-0.56 + i * 0.16, 2.05, z], [-0.72 + i * 0.16, 2.05, z], [-0.64 + i * 0.16, 1.9, z], i % 2 ? "#E53935" : "#43A047");
    // a boom box that has been on since 1998
    G.box(-0.3, 0.3, 1.45, 1.75, -1.34, -1.2, K); for (const x of [-0.16, 0.16]) G.prim("cyl12", x, 1.6, -1.35, 0, 0.09, 0.02, 0.09, "#90A4AE", 0, [Math.PI / 2, 0]);
    return G.geometry();
}
// ── what stands round a van "for two minutes": its back door up, cartons on the road behind it (z- = behind), a hand truck ──
function vanKitGeo() {
    const G = new Geo(3), B = "#C49A6C";
    G.box(-0.85, 0.85, 1.86, 1.94, -3.35, -2.35, "#CFD8DC"); G.box(-0.7, 0.7, 1.88, 1.95, -3.2, -2.5, "#37474F");
    G.rbox(0.35, 0, -3.05, 0.2, 0.62, 0.5, 0.55, B); G.rbox(0.38, 0.5, -3.02, 0.05, 0.55, 0.42, 0.5, "#B98B5A"); G.rbox(-0.4, 0, -3.15, -0.3, 0.55, 0.45, 0.6, "#B98B5A"); G.rbox(0.33, 0.92, -3.0, 0.3, 0.42, 0.34, 0.4, B);
    for (const [x, z, y] of [[0.35, -3.05, 0.5], [-0.4, -3.15, 0.45]]) G.box(x - 0.07, x + 0.07, y, y + 0.01, z - 0.3, z + 0.3, "#EFE3CF");
    return G.geometry();
}
// ── the light at the crossing: four yellow masts, a two-faced head each · the zebras + the stop bars (the town paints none here) ──
const MASTS = (() => { const m = (street, z, side) => { const nx = 1 / SEC, nz = -(66 / 130) / SEC; return street === "broadway" ? { street, x: BX + side * 6.5, z, ax: -side, az: 0, h: 0 } : { street, x: aveX(z) + side * 6.5 * nx, z: z + side * 6.5 * nz, ax: -side * nx, az: -side * nz, h: Math.atan2(66 / 130, 1) }; };
    return [m("broadway", ZEBRA.bwS + 3, 1), m("broadway", ZEBRA.bwN - 3, -1), m("avenue", ZEBRA.avS + 2, -1), m("avenue", ZEBRA.avN - 2, 1)]; })();
function lightGeo(paint) {
    const G = new Geo(4), Y = "#F2B705", D = "#23232B";
    for (const m of MASTS) { const hx = m.x + m.ax * 4.7, hz = m.z + m.az * 4.7; G.prim("cyl12", m.x, 0.06, m.z, 0, 0.24, 0.5, 0.24, D); G.prim("cyl", m.x, 0.06, m.z, 0, 0.1, 6.3, 0.1, D); G.stick(m.x, 6.1, m.z, hx, 6.45, hz, 0.1, D); G.rbox(hx, 5.0, hz, m.h, 0.46, 1.42, 0.4, Y); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const ox = Math.sin(m.h) * s * 0.3, oz = Math.cos(m.h) * s * 0.3; G.rbox(hx + ox, 5.0 + 0.42 + i * 0.44, hz + oz, m.h, 0.34, 0.05, 0.24, "#D49E00"); } }
    const Wt = "#F2F2EE", y = 0.045, quad = (cx, cz, h, w, l) => { const s = Math.sin(h), c = Math.cos(h), P = (u, v) => [cx + u * c + v * s, y, cz - u * s + v * c]; paint.quad(P(-w / 2, -l / 2), P(-w / 2, l / 2), P(w / 2, l / 2), P(w / 2, -l / 2), Wt, true); };
    const zebra = (street, z, stop) => { const bw = street === "broadway", h = bw ? 0 : Math.atan2(66 / 130, 1), nx = Math.cos(h), nz = -Math.sin(h), cx = bw ? BX : aveX(z); for (let k = -4; k <= 4; k++) quad(cx + nx * k * 1.2, z + nz * k * 1.2, h, 0.62, ZEBRA.wide - 0.6); const f = stop * 2.7; quad(cx + Math.sin(h) * f - Math.sign(-stop) * nx * 2.8, z + Math.cos(h) * f - Math.sign(-stop) * nz * 2.8, h, 5.0, 0.45); };
    // (stop: which side of the zebra the bar is on, − = south; it is painted across the lane that comes from there)
    zebra("broadway", ZEBRA.bwS, -1); zebra("broadway", ZEBRA.bwN, 1); zebra("avenue", ZEBRA.avS, -1); zebra("avenue", ZEBRA.avN, 1);
    // the BOX: a hatched rhombus where the two roads lie on top of each other (u across Broadway, v across the avenue, −1 … 1)
    const P = (u, v) => { const x = BX + u * 5.3, z = 330 + (x - BX - v * 5.3 * SEC) / (66 / 130); return [x, y, z]; }, seg = (a, b, w) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); quad((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, Math.atan2(dx, dz), w, l); };
    for (let i = -3; i <= 3; i++) { const k = i / 3, w = i === -3 || i === 3 ? 0.34 : 0.2; seg(P(k, -1), P(k, 1), w); seg(P(-1, k), P(1, k), w); }
    return G.geometry();
}
/** The words on the bus' boards + the roof signs + the vans' doors: one little painted sheet. */
function sheet() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const g = c.getContext("2d"), W = (s, x, y, w, px, col) => { g.fillStyle = col; g.font = `900 ${px}px Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y, w); };
    g.fillStyle = "#FFF3E0"; g.fillRect(0, 0, 1024, 96); W("BIG KNISH TOURS", 330, 52, 600, 74, "#B71C1C"); W(L.traffic.board, 822, 50, 370, 34, "#1A237E");
    g.fillStyle = "#FFFDE7"; g.fillRect(0, 100, 256, 80); W("TAXI", 128, 143, 230, 74, "#1B1020");
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function uvBox(pieces) { // [[corners…4 (as seen), u0, v0, u1, v1 (px)] …]
    const p = [], u = []; for (const [q, a, b, c, d] of pieces) { const U = [[a, d], [c, d], [c, b], [a, b]].map(([x, y]) => [x / 1024, 1 - y / 256]); for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...q[i]); u.push(...U[i]); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g;
}
const BOARD = () => uvBox([[[[1.262, 2.47, 4.35], [1.262, 2.47, -4.35], [1.262, 3.01, -4.35], [1.262, 3.01, 4.35]], 0, 0, 1024, 96], [[[-1.262, 2.47, -4.35], [-1.262, 2.47, 4.35], [-1.262, 3.01, 4.35], [-1.262, 3.01, -4.35]], 0, 0, 1024, 96], [[[-0.95, 2.18, 5.19], [0.95, 2.18, 5.19], [0.95, 2.47, 5.19], [-0.95, 2.47, 5.19]], 20, 6, 640, 92]]);
const ROOF = () => uvBox([[[[-0.42, 0, 0.09], [0.42, 0, 0.09], [0.38, 0.24, 0.07], [-0.38, 0.24, 0.07]], 0, 100, 256, 180], [[[0.42, 0, -0.09], [-0.42, 0, -0.09], [-0.38, 0.24, -0.07], [0.38, 0.24, -0.07]], 0, 100, 256, 180], [[[-0.38, 0.24, 0.07], [0.38, 0.24, 0.07], [0.38, 0.24, -0.07], [-0.38, 0.24, -0.07]], 4, 104, 12, 108]]);

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0), _w = {}, _c = new THREE.Color();
const inst = (geo, mat, n, name) => { const m = new THREE.InstancedMesh(geo, mat, n); m.name = name; m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.receiveShadow = true; return m; };
const put = (m, i, x, y, z, h) => { _m.compose(_v.set(x, y, z), _q.setFromAxisAngle(UP, h), _one); m.setMatrixAt(i, _m); };

/** Everybody whose way this could be (town-local): her, the friends + strangers drawn here, other traffic. */
function obstacles(mine) {
    const O = ctx.manhattan.origin, out = TRAFFIC.obstacles; out.length = 0;
    const foot = ctx.foot && ctx.foot.active && ctx.foot.pos, car = ctx.car, add = (x, z, h, r, speed, who, ends) => { x -= O.x; z -= O.z; if (z < 180 || z > 470 || x < -260 || x > 80) return; out.push({ x, z, h, r, speed, who, pts: ends ? [[x + Math.sin(h) * ends, z + Math.cos(h) * ends], [x, z], [x - Math.sin(h) * ends, z - Math.cos(h) * ends]] : [[x, z]] }); };
    if (foot) add(foot.x, foot.z, 0, 0.45, 0, "her", 0); else if (car) add(car.pos.x, car.pos.z, car.h, 0.95, Math.hypot(car.vx || 0, car.vz || 0), "her", 1.35);
    try { const mv = []; if (ctx.party && ctx.party.active && ctx.party.friendMovers) ctx.party.friendMovers(mv); else if (ctx.mp && ctx.mp.drawnPeers) ctx.mp.drawnPeers(mv); for (const p of mv) add(p.x, p.z, p.h || 0, p.foot ? 0.45 : 1.1, p.mps || 0, "peer", 0); } catch (e) { /* (nobody online) */ }
    for (const c of ctx.traffic.cars) if (!mine.has(c)) add(c.x, c.z, c.h, 0.95, c.speed || 0, "car", 1.35);
    if (TRAFFIC.agent) out.push({ x: TRAFFIC.agent.x, z: TRAFFIC.agent.z, h: 0, r: 0.45, speed: 1, who: "agent", pts: [[TRAFFIC.agent.x, TRAFFIC.agent.z]] });
    return out;
}

addPiece("traffic", root => {
    try { ensureModels(["rides_taxi", "sedan", "town_minivan"]); } catch (e) { /* the tick waits */ }
    const g = new THREE.Group(); g.name = "TimesSqTraffic"; root.add(g);
    const lambert = new THREE.MeshLambertMaterial({ vertexColors: true }), tex = sheet(), words = new THREE.MeshLambertMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.15 }), lamp = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    const body = nearCarsMesh(SLOTS * LAPS + 4, false, { solid: true }); body.name = "TimesSqTraffic_cars"; body.frustumCulled = false; body.receiveShadow = true;
    const bus = inst(busGeo(), lambert, 1, "TimesSqTraffic_bus"), board = inst(BOARD(), words, 1, "TimesSqTraffic_board"), ped = inst(pedicabGeo(), lambert, 2, "TimesSqTraffic_pedicabs"), roof = inst(ROOF(), words, SLOTS * LAPS, "TimesSqTraffic_taxi"), kit = inst(vanKitGeo(), lambert, 4, "TimesSqTraffic_vans");
    const paint = new Geo(2), masts = new THREE.Mesh(lightGeo(paint), lambert), zebra = new THREE.Mesh(paint.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    masts.name = "TimesSqTraffic_masts"; zebra.name = "TimesSqTraffic_zebras"; zebra.receiveShadow = true;
    const lens = inst(new THREE.CircleGeometry(0.15, 14), lamp, MASTS.length * 6 + 8, "TimesSqTraffic_lamps"); lens.setColorAt(0, _c.set("#000")); lens.instanceColor.setUsage(THREE.DynamicDrawUsage);
    g.add(body, bus, board, ped, roof, kit, masts, zebra, lens);
    const O = ctx.manhattan.origin, cars = TRAFFIC.cars = [], vans = TRAFFIC.vans = [], mine = new Set();
    for (const m of MASTS) { const w = ctx.manhattan.toWorld(m.x, m.z), c = { x: w.x, z: w.z, r: 0.25, kind: "pole", manhattan: true }; ctx.town.addCollider(c); }
    CROWD.cars = () => cars;
    let lightKey = "", round = null, chat = 6, ready = false, prev = null, hornT = 0, lastT = 0;
    TRAFFIC.stats = { held: 0, honks: 0, passes: 0 };
    const has = k => { const s = kindSpec(k); return !!(s && models[s.model || k]); };
    const addCar = (kind, o) => { const c = ctx.traffic.add(kind, ctx.car.s, 0, 1, 0, { ai: () => {}, keep: true, immune: true, noNearMiss: true, data: Object.assign({ timessq: true, streetsHold: true }, o) }); c.free = true; c.obj.visible = false; mine.add(c); return c; };
    function start(t) {
        const holy = !!T.holy;
        for (let p = 0; p < LAPS; p++) for (let j = 0; j < SLOTS; j++) { const w = what(p, j); if (!has(w.kind)) return false; }
        for (let p = 0; p < LAPS; p++) for (let j = 0; j < SLOTS; j++) {
            const w = what(p, j); if (holy && (KIND[j] === "slow" || j > 4)) continue;
            const S = { p, j, w, half: HALF_OF(j), at: uAt(p, j, t), lag: 0, v: 0, side: 0, pass: 0, stood: 0, honkAt: 0, x: 0, z: 0, h: 0, ph: p * 3 + j }; S.half = w.kind === "tsq_pedicab" ? 1.75 : S.half; S.u = S.at; S.c = addCar(w.kind, { tsq: S }); cars.push(S);
        }
        return true;
    }
    function setVans(t) {
        // (a new round of them: only where nobody is looking, or when she has just come)
        const n = Math.floor(t / VAN_T), want = T.holy ? [] : vansAt(n), key = T.holy ? "holy" : n; if (round === key) return;
        const cam = ctx.camera.position, seen = v => ctx.timessq.in(30) && Math.hypot(v.x + O.x - cam.x, v.z + O.z - cam.z) < 130; if (round != null && want.concat(vans.map(q => q.v)).some(seen)) return;
        round = key; for (const q of vans.splice(0)) { mine.delete(q.c); if (!(q.c.data && q.c.data.streetsJack)) ctx.traffic.remove(q.c); }
        for (const v of want) { const c = addCar("town_van", { jackParked: true, tsqVan: v.id }); c.x = v.x + O.x; c.z = v.z + O.z; c.h = v.h; c.speed = 0; ctx.traffic.place(c, 0); vans.push({ v, c, gone: false }); }
    }
    const say = (S, list, y = 2.1, dur = 2.2) => { const o = say.o || (say.o = new THREE.Object3D()); if (!o.parent) g.add(o); o.position.set(S.x, 0, S.z); o.updateMatrixWorld(true); sayAt(list[Math.floor(Math.random() * list.length)], o, { y, dur }); };

    function drive(dt, t, her) {
        const ob = obstacles(mine), Lt = lightAt(t), standing = vans.filter(q => !q.gone).map(q => q.v), tv = TUNE;
        const sec = Math.max(1e-3, Math.min(0.5, t - lastT)); lastT = t; TRAFFIC.light = Lt; let held = 0;      // (the clock's own seconds: a slow phone's cars stop as well as a fast one's)
        // (who is in the crossing now, by street: her own car standing in it is agent.js' business)
        const cam = ctx.camera.position, cx = cam.x - O.x, cz = cam.z - O.z; ctx.camera.getWorldDirection(_v); const dx = _v.x, dz = _v.z, unseen = (x, z) => { const a = x - cx, b = z - cz; return Math.hypot(a, b) > 45 && a * dx + b * dz < -4 && !ob.some(o => o.who === "peer" && Math.hypot(o.x - x, o.z - z) < 70); };
        const inBox = k => cars.some(S => !S.gone && S.lag > 0.6 && wrap(S.u + S.half - BOX[k][0]) > 0.3 && wrap(S.u - S.half - BOX[k][1]) < 0), bwBusy = inBox("broadway"), avBusy = inBox("avenue");
        for (const S of cars) {
            const D = S.c.data; if (S.gone) continue;
            if (!ctx.traffic.cars.includes(S.c)) { S.gone = true; mine.delete(S.c); continue; }
            if (D.streetsJack) { S.gone = true; S.c.obj.visible = true; mine.delete(S.c); continue; }
            const goal = uAt(S.p, S.j, t), du = Math.max(0, Math.min(40, goal - S.at)), jump = goal - S.at > 40 || goal < S.at; S.at = goal;
            if (jump) { S.u = goal; S.lag = 0; S.side = 0; S.pass = 0; } else S.lag = goal - S.u;
            // (far behind, and nobody sees it here or where it should be: it slips back onto its time)
            if (S.lag > 40 && unseen(S.x, S.z)) { const w = wayAt(goal, 0, {}); if (unseen(w.x, w.z) && !cars.some(Q => Q !== S && !Q.gone && Math.hypot(Q.x - w.x, Q.z - w.z) < 12)) { S.u = goal; S.lag = 0; S.side = 0; S.pass = 0; S.stood = S.waited = 0; } }
            const off = S.lag > du + 0.5; let room = 1e9, who = null, lead = 0;
            // the car in front of it
            for (const Q of cars) { if (Q === S || Q.gone) continue; const d = wrap(Q.u - S.u); if (d <= 0 || d > 40) continue; const r = d - Q.half - S.half - 0.9; if (r < room) { room = r; lead = Q.v; } }        // (it moves too: she who follows it needn't brake for where it was)
            if (off) {
                const line = (at, stop) => { const d = wrap(at - S.half - S.u); if (stop && d > -0.6 && d < 40 && d < room) { room = Math.max(0, d); lead = 0; } };
                line(LINES.broadway, Lt.broadway !== "green" || avBusy); line(LINES.avenue, Lt.avenue !== "green" || bwBusy);
                for (const x of CROSSINGS) line(x.at - x.wide / 2 - 0.9, walkOn(x, t));
            } else { const line = (at, busy) => { const d = wrap(at - S.half - S.u); if (busy && d > -0.3 && d < 12 && d < room) { room = Math.max(0, d); lead = 0; } }; line(LINES.broadway, avBusy); line(LINES.avenue, bwBusy); }
            // whoever is in its way
            let blocker = null;
            for (const o of ob) {
                if (Math.abs(o.x - S.x) > 34 || Math.abs(o.z - S.z) > 34) continue;
                for (const [px, pz] of o.pts) {
                    const w = wayOf(px, pz, S.u + 15, 20), d = wrap(w.u - S.u); if (d < (S.pass ? S.half + 0.6 : 0.2) || d > tv.see + S.half || w.d > 6) continue;      // (going round her: beside her already is past her)
                    wayAt(w.u, 0, _w); const lat = (px - _w.x) * Math.cos(_w.h) - (pz - _w.z) * Math.sin(_w.h), mine2 = S.pass ? S.pass.side : swingAt(w.u, standing);
                    if (Math.abs(lat - mine2) > (S.w.kind === "tsq_bus" ? 1.3 : 0.92) + o.r + 0.12) continue;
                    const r = d - S.half - o.r - tv.room, along = o.speed > 0.5 ? o.speed * Math.max(0, Math.cos(o.h - _w.h)) : 0;
                    if (r < room) { room = r; lead = o.who === "peer" ? 0 : along; blocker = o; blocker.u = w.u; blocker.lat = lat; who = o.who; }
                }
            }
            // its step: on time as long as nothing is in the way
            const cap = room < 1e8 ? Math.sqrt(lead * lead + 2 * tv.brake * Math.max(0, room)) : 1e9; let step = du;
            if (S.lag > du + 0.02) step = Math.min(S.lag, Math.min(du / sec + tv.extra, S.v + tv.pick * sec) * sec);
            step = Math.max(0, Math.min(step, cap * sec, Math.max(0, room) + lead * sec));
            S.u += step; S.lag = goal - S.u; S.v = step / sec;
            // stood behind her: the horn, then round her
            const stuck = blocker && step < 0.15 * sec && blocker.speed < 0.6; if (stuck) held++;
            S.stood = stuck ? S.stood + dt : Math.max(0, S.stood - dt * 2);
            if (stuck && S.stood > tv.honk && t - S.honkAt > 4.5 + S.ph % 3 && who === "her") { S.honkAt = t; TRAFFIC.stats.honks++; if (hornT <= 0) { hornT = 0.5; sfx.horn(S.ph % 3); } if (chat < 5 && !T.holy) { chat = tv.chat; say(S, L.traffic.stuck); } }
            if (!S.pass && stuck && S.stood > tv.pass) {
                // (left of her or right of her, whichever is less of a way round and has nothing in it; stood there for ages: it squeezes by on the left regardless)
                const need = blocker.r + (S.w.kind === "tsq_bus" ? 1.75 : 1.35), free = side => side < 4.7 && side > -2.3 && !ob.some(o => { if (o === blocker) return false; const w = wayOf(o.x, o.z, S.u + 12, 18), d = wrap(w.u - S.u); if (d < -3 || d > 22 || w.d > 8) return false; wayAt(w.u, 0, _w); return Math.abs((o.x - _w.x) * Math.cos(_w.h) - (o.z - _w.z) * Math.sin(_w.h) - side) < o.r + 1.05; }) && !standing.some(v => Math.abs(wrap(wayOf(v.x, v.z).u - S.u - 6)) < 16 && (v.stream ? side < 1.4 : side > 1.4)) && !cars.some(Q => Q !== S && !Q.gone && Q.pass && Math.abs(wrap(Q.u - S.u)) < 16);
                const to = [blocker.lat + need, blocker.lat - need].sort((p, q) => Math.abs(p) - Math.abs(q)).find(free), side = to != null ? to : S.waited > 3 ? Math.min(4.7, blocker.lat + need) : null;
                if (side != null) { S.pass = { side, to: blocker.u + S.half + 4 }; S.waited = 0; TRAFFIC.stats.passes++; } else { S.stood = tv.pass - 2; S.waited = (S.waited || 0) + 1; }
            }
            if (S.pass && stuck && S.stood > tv.pass + 14) { S.pass = 0; S.stood = tv.pass - 1; S.waited = 4; }                      // (she moved over too: think again)
            if (S.pass && wrap(S.u - S.pass.to) > 0) { S.pass = 0; S.stood = 0; }
            const wantSide = S.pass ? S.pass.side : swingAt(S.u + 2, standing), ds = wantSide - S.side, most = (S.pass || S.side > 1.7 || S.side < 0 ? 1.7 : 6) * dt; S.side += Math.max(-most, Math.min(most, ds));
            if (S.pass && Math.abs(S.pass.side - S.side) > 0.6) { S.u -= Math.max(0, step - 0.5 * dt); S.lag = goal - S.u; }        // (over first, then past)
            const a = wayAt(S.u, S.side, _w); S.x = a.x; S.z = a.z; const b = wayAt(S.u + 1.2, S.side + ds * 0.12, {}); S.h = Math.atan2(b.x - a.x, b.z - a.z); wayAt(S.u, S.side, a);
            const c = S.c; c.x = S.x + O.x; c.z = S.z + O.z; c.h = S.h; c.speed = Math.min(9, step / sec); D.jackParked = S.v < 0.6; if (!D.streetsJack) c.obj.visible = false; ctx.traffic.place(c, 0);
        }
        TRAFFIC.stats.held = held;
    }
    function draw(t, n) {
        let k = 0, r = 0, p = 0, b = 0, s = 0; const cam = ctx.camera.position, cx = cam.x - O.x, cz = cam.z - O.z;
        ctx.camera.getWorldDirection(_v); const dx = _v.x, dz = _v.z, far = ctx.gfx && ctx.gfx.tier === "high" ? 240 : ctx.gfx && ctx.gfx.tier === "low" ? 105 : 150;
        const see = (x, z) => { const a = x - cx, b = z - cz, d = Math.hypot(a, b); return d < far && (d < 14 || a * dx + b * dz > d * 0.12); };      // (what's behind her isn't drawn)
        for (const S of cars) {
            if (S.gone || !see(S.x, S.z)) continue;
            if (S.w.kind === "tsq_bus") { put(bus, b, S.x, 0, S.z, S.h); put(board, b++, S.x, 0, S.z, S.h); riders(S, t); continue; }
            if (S.w.kind === "tsq_pedicab") { put(ped, p++, S.x, 0, S.z, S.h); pedalers(S, t); continue; }
            put(body, k, S.x, 0, S.z, S.h); body.setColorAt(k, _c.set(S.w.paint)); setShapeAt(body, k++, S.w.shape);
            if (S.w.sign) put(roof, r++, S.x - Math.sin(S.h) * 0.35, S.w.shape === "minivan" ? 1.84 : 1.49, S.z - Math.cos(S.h) * 0.35, S.h);
        }
        for (const q of vans) { const D = q.c.data; if (!q.gone && (D.streetsJack || !ctx.traffic.cars.includes(q.c))) { q.gone = true; mine.delete(q.c); q.c.obj.visible = true; } if (q.gone || !see(q.v.x, q.v.z)) continue; q.c.obj.visible = false; const i = vans.indexOf(q); put(body, k, q.v.x, 0, q.v.z, q.v.h); body.setColorAt(k, _c.set(VAN_PAINT[i])); setShapeAt(body, k++, "minivan"); put(kit, s++, q.v.x, 0, q.v.z, q.v.h); vanMan(q, i, t); }
        body.count = k; roof.count = r; ped.count = p; bus.count = board.count = b; kit.count = s;
        body.instanceMatrix.needsUpdate = true; if (body.instanceColor) body.instanceColor.needsUpdate = true; body.geometry.attributes.ishape.needsUpdate = true; for (const m of [roof, ped, bus, board, kit]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
        words.emissiveIntensity = 0.12 + 0.75 * n; skyUniforms();
        // the light, and the vans' blinkers
        const blink = Math.floor(t * 1.7) % 2, key = TRAFFIC.light.broadway + TRAFFIC.light.avenue + blink + vans.filter(q => !q.gone).length; if (key === lightKey) return; lightKey = key; let i = 0;
        const face = (x, y, z, h, col) => { put(lens, i, x, y, z, h); lens.setColorAt(i++, _c.set(col)); };
        for (const m of MASTS) { const st = TRAFFIC.light[m.street], hx = m.x + m.ax * 4.7, hz = m.z + m.az * 4.7; for (const d of [0, Math.PI]) { const h = m.h + d, ox = Math.sin(h) * 0.215, oz = Math.cos(h) * 0.215; [["green", "#00E676", "#0B3A20"], ["amber", "#FFC400", "#3E2F05"], ["red", "#FF1744", "#3F0A12"]].forEach(([w, on2, dark], a) => face(hx + ox, 5.25 + a * 0.44, hz + oz, h, st === w ? on2 : dark)); } }
        for (const q of vans) if (!q.gone) { const c = Math.cos(q.v.h), sn = Math.sin(q.v.h); for (const x of [-0.8, 0.8]) face(q.v.x + x * c - 2.53 * sn, 0.95, q.v.z - x * sn - 2.53 * c, q.v.h + Math.PI, blink ? "#FFA000" : "#5D3A00"); }
        lens.count = i; lens.instanceMatrix.needsUpdate = true; lens.instanceColor.needsUpdate = true;
    }
    // the people on wheels: crowd.js draws them with everybody else
    const at = (S, x, y, z, o) => { const c = Math.cos(S.h), s = Math.sin(S.h); CROWD.extra.push(Object.assign({ x: S.x + x * c + z * s, z: S.z - x * s + z * c, y, h: S.h }, o)); };
    function riders(S, t) { for (let i = 0; i < 11; i++) { const row = (i * 3) % 7, sd = i % 2 ? 0.72 : -0.72, k = Math.sin(t * 0.7 + i * 2.1), photo = i % 3 === 0; at(S, sd + (i > 6 ? (i % 2 ? -0.3 : 0.3) : 0), 2.47, 3.9 - row * 1.25, { id: 9100 + i, dh: k * 0.5 + (i % 2 ? 0.5 : -0.5), a: Object.assign({ sit: 1, legL: -1.5, legR: -1.5, kneeL: 1.45, kneeR: 1.45, bodyX: -0.08 }, photo ? { armL: -1.75, armR: -1.75, elbowL: 0.9, elbowR: 0.9 } : { armL: -0.5, elbowL: 0.4, armR: k > 0.6 ? -2.7 + Math.sin(t * 8) * 0.25 : -0.5, elbowR: 0.3 }) }); } }
    function pedalers(S, t) { const w = S.u * 1.9, a = Math.sin(w), b = Math.cos(w); at(S, 0, 0.45, 0.36, { id: 9200 + S.p, a: { sit: 1, bodyX: 0.32, armL: -1.02, armR: -1.02, elbowL: 0.12, elbowR: 0.12, legL: -1.05 + a * 0.35, legR: -1.05 - a * 0.35, kneeL: 1.2 + b * 0.35, kneeR: 1.2 - b * 0.35 } });
        for (const s of [-1, 1]) at(S, s * 0.29, 0.38, -0.78, { id: 9210 + S.p * 2 + (s > 0), s: 0.92, a: { sit: 1, legL: -1.5, legR: -1.5, kneeL: 1.45, kneeR: 1.45, armL: s < 0 ? -2.6 + Math.sin(t * 6) * 0.2 : -0.6, armR: s > 0 ? -1.8 : -0.6, elbowR: s > 0 ? 0.8 : 0.3, elbowL: 0.3, bodyX: -0.1 } }); }
    function vanMan(q, i, t) { const c = Math.cos(q.v.h), s = Math.sin(q.v.h), x = -1.45, z = -2.9, k = Math.sin(t * 2.4 + i); CROWD.extra.push({ id: 9300 + i, x: q.v.x + x * c + z * s, z: q.v.z - x * s + z * c, y: 0.02, h: q.v.h + 1.2 + Math.sin(t * 0.3 + i) * 0.4, a: { armR: -2.35, armRz: 0.35, elbowR: 1.5, armL: -0.7 + k * 0.45, armLz: 0.35, elbowL: 0.5, bodyX: 0.03 * k } }); }

    const offHonk = on("honk", () => { const h = T.near && her0; if (!h || T.holy) return; let best = null, bd = 16; for (const S of cars) { if (S.gone) continue; const d = Math.hypot(S.x - h.x, S.z - h.z); if (d < bd) { bd = d; best = S; } } const v = vans.find(q => !q.gone && Math.hypot(q.v.x - h.x, q.v.z - h.z) < 14);
        if (v && chat < 9) { chat = TUNE.chat; say({ x: v.v.x, z: v.v.z }, L.traffic.van); } else if (best) { setTimeout(() => sfx.horn(best.ph % 3), 350); if (chat < 7) { chat = TUNE.chat; say(best, best.w.kind === "tsq_bus" ? L.traffic.bus : best.w.kind === "tsq_pedicab" ? L.traffic.pedicab : L.traffic.honk, best.w.kind === "tsq_bus" ? 4.2 : 2.1); } } });
    let her0 = null;
    return {
        tick(dt, _t, her) {
            her0 = her; const t = secs(); TRAFFIC.t = t; hornT -= dt; chat = Math.max(0, chat - dt);
            const close = !!her && her.z > 40; g.visible = close;
            if (!close) { if (ready) clear(); return; }
            if (!ready) { if (!start(t)) return; ready = true; prev = T.holy; round = null; }
            if (prev !== T.holy) { clear(); return; }
            setVans(t); drive(dt, t, her); draw(t, night());
            // somebody always leans on a horn somewhere
            if (!T.holy && her.z > 170 && (hornT < -7 - (Math.floor(t) % 5))) { hornT = 0; sfx.horn(Math.floor(t) % 3, 0.35); }
        },
        dispose() { offHonk(); clear(); CROWD.extra.length = 0; for (const m of [bus, board, ped, roof, kit, lens, masts, zebra]) { m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); } body.geometry.deleteAttribute && (() => { const own = body.geometry; for (const k of Object.keys(own.attributes)) if (k !== "ishape") own.deleteAttribute(k); own.dispose(); body.dispose(); })(); for (const m of [lambert, words, lamp, zebra.material]) m.dispose(); tex.dispose(); g.removeFromParent(); },
    };
    function clear() { ready = false; for (const S of cars.splice(0)) { mine.delete(S.c); if (!S.gone && ctx.traffic && ctx.traffic.cars.includes(S.c)) { S.c.obj.visible = true; ctx.traffic.remove(S.c); } } for (const q of vans.splice(0)) if (!q.gone && ctx.traffic && ctx.traffic.cars.includes(q.c)) { q.c.obj.visible = true; ctx.traffic.remove(q.c); } mine.clear(); round = null; lightKey = ""; }
}, true);
