// features/km101/place.js — 🐪 KILOMETER 101, the place (1 unit = 1 m): a tin roof on posts in the middle of nothing, the kitchen along the back
// (−z), the road in front (+z) with its two pumps, Salim's rug and coals on the right (+x) and Madam, who looks over the low wall at the best table.
// Everything that stands still is merged; lamps, cars, the camel's neck and the steam move.
import * as THREE from "three";
import { Parts, mats } from "../jerusalem/geo.js";
import { camel, carGeo, PAINT, KINDS } from "../sherut/outside.js";
import { minibus, cover } from "../sherut/model.js";
import { sign } from "../wallst/kit.js";
import { L } from "./data.js";

export const HALL = { x0: -9, x1: 8.6, z0: -7.4, z1: 4.6, h: 3.3 };
/** Her table: its middle; she sits at +x with her back to the wall and the camel, looking into the hall. */
export const TABLE = { x: 6.2, z: -0.7, w: 1.35, d: 1.95, top: 0.76 }, CHAIR = { x: 7.35, z: -0.7, ry: -Math.PI / 2 }, MATE = [{ x: 5.05, z: -0.7, ry: Math.PI / 2 }, { x: 6.2, z: 0.85, ry: Math.PI }];
export const CAMEL = { x: 10.25, z: 0.05, ry: -Math.PI / 2 }, RUG = { x: 14.2, z: -3.2 }, MILK = { x: -7.6, z: -3.0 }, HATCH = { x: 0.6, z: -5.2 }, VAN = { x: -9.5, z: 13.6 }, CAR = { x: 1.6, z: 13.8 }, PUMP = { x: 9.5, z: 13.2 };
/** The guests' tables: the middle, the seats round it ([dx, dz, ry]). */
export const GUESTS = [{ x: -4.6, z: 1.9 }, { x: 0.2, z: 1.9 }, { x: -3.6, z: -2.4 }];
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

export function build(rt) {
    const d = rt.data, low = d.low, M = mats(), A = new Parts(), G = new Parts(), R = rnd(77), root = d.world = new THREE.Group(); rt.add(root);
    const own = m => { for (const x of m) rt.own(x.geometry); return m; };
    // the ground: sand out to the haze, the packed lot, the road, the hall's floor
    const flat = (w, h, x, y, z, c) => { const o = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 1 }))); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; root.add(o); return o; };
    flat(420, 420, 0, -0.03, 0, "#D3AC78"); flat(44, 13, 0, -0.015, 11.5, "#C3A077"); flat(420, 9, 0, -0.01, 23, "#5F6164");
    for (let i = -14; i <= 14; i++) A.box(3, 0.012, 0.14, i * 9, 0.005, 23, "#EFEFEA"); A.box(420, 0.012, 0.14, 0, 0.005, 18.8, "#E9C84B");
    const W = HALL.x1 - HALL.x0, D = HALL.z1 - HALL.z0, cx = (HALL.x0 + HALL.x1) / 2, cz = (HALL.z0 + HALL.z1) / 2;
    A.box(W + 0.6, 0.06, D + 0.6, cx, 0.0, cz, "#C9B99A"); for (let i = 0; i < 12; i++) for (let k = 0; k < 8; k++) if ((i + k) % 2) A.box(W / 12, 0.012, D / 8, HALL.x0 + (i + 0.5) * W / 12, 0.031, HALL.z0 + (k + 0.5) * D / 8, "#B25B3E");
    // posts, the roof (tin over reeds), its edge of faded cloth
    for (const x of [HALL.x0, -3.1, 2.8, HALL.x1]) for (const z of [HALL.z1, HALL.z0 + 0.2]) A.cyl(0.09, 0.11, HALL.h, x, HALL.h / 2, z, "#4E7C86", 8);
    A.box(W + 1.8, 0.1, D + 1.8, cx, HALL.h + 0.12, cz, "#E6DBBE"); for (let i = 0; i < 26; i++) A.box(0.1, 0.07, D + 1.8, HALL.x0 - 0.7 + i * (W + 1.4) / 25, HALL.h + 0.2, cz, "#9FB0B0");
    for (let i = 0; i < 22; i++) A.box((W + 1.8) / 22, 0.34 + (i % 2) * 0.08, 0.03, HALL.x0 - 0.9 + (i + 0.5) * (W + 1.8) / 22, HALL.h - 0.06, HALL.z1 + 0.92, i % 2 ? "#B0503C" : "#EDE2C4");
    // the back: the kitchen wall with its hatch, tiles, the grill's hood, pots, a string of peppers
    const kz = HALL.z0; A.box(W, 1.02, 0.25, cx, 0.51, kz + 1.4, "#DAD0B8"); A.box(W, 0.07, 0.7, cx, 1.05, kz + 1.45, "#8A5D38"); A.box(W, HALL.h, 0.2, cx, HALL.h / 2, kz - 0.4, "#E6DCC2"); for (let i = 0; i < 40; i++) if (i % 2) A.box(W / 40, 0.5, 0.02, HALL.x0 + (i + 0.5) * W / 40, 1.75, kz - 0.29, "#4E8C96");
    A.box(2.6, 0.9, 0.7, 2.8, 0.45, kz + 0.25, "#4A4D50"); G.box(2.4, 0.05, 0.5, 2.8, 0.92, kz + 0.25, "#FF7A35"); A.box(2.8, 0.7, 0.8, 2.8, 2.75, kz + 0.1, "#8E9396"); for (let i = 0; i < 7; i++) A.box(0.05, 0.05, 0.62, 1.85 + i * 0.32, 0.98, kz + 0.25, i % 3 ? "#7A4A2C" : "#C9452F");
    for (const [x, c, r] of [[-0.6, "#B5713A", 0.24], [-1.4, "#9AA3A6", 0.2], [-2.3, "#B5713A", 0.28]]) A.cyl(r, r * 0.9, 0.36, x, 1.1 - 0.1, kz + 0.2, c, 12); A.box(3.2, 0.9, 0.6, -1.6, 0.42, kz + 0.2, "#D7DBDC");
    for (let i = 0; i < 30; i++) { const u = i / 29; A.cyl(0.035, 0.012, 0.16, HALL.x0 + 1.4 + u * 14, HALL.h - 0.42 - Math.sin(u * Math.PI * 4) ** 2 * 0.16, kz + 1.3, i % 5 === 4 ? "#F4EEDC" : "#B0352A", 5); }
    { const W2 = W - 0.8, at = i => [HALL.x0 + 0.4 + i / 15 * W2, HALL.h - 0.14 - Math.sin(i / 15 * Math.PI) * 0.35]; for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) { const [xa, ya] = at(i), [xb, yb] = at(i + 1); A.box(Math.hypot(xb - xa, yb - ya) + 0.01, 0.015, 0.015, (xa + xb) / 2, (ya + yb) / 2, -3.6 + r * 3.4, "#2B2B2B", { rz: Math.atan2(yb - ya, xb - xa) }); } }      // (the bulbs' wires)
    // jars and a radio on the counter; the fridge with The Milk
    for (let i = 0; i < 9; i++) A.cyl(0.11, 0.11, 0.26, -3.4 + i * 0.36, 1.21, kz + 1.45, ["#7CA340", "#B83A2A", "#E8B93A", "#6E4B7E"][i % 4], 8); A.box(0.42, 0.24, 0.16, 4.9, 1.2, kz + 1.45, "#A8503C"); A.box(0.12, 0.12, 0.01, 4.8, 1.2, kz + 1.54, "#EFE6D0");
    A.box(1.1, 2.1, 0.8, HALL.x0 + 0.65, 1.05, -3.0, "#EDEFEF", { ry: Math.PI / 2 }); G.box(0.04, 1.5, 0.86, HALL.x0 + 1.07, 1.2, -3.0, "#D8F0F4"); for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) A.box(0.05, 0.22, 0.12, HALL.x0 + 1.1, 0.62 + r * 0.36, -3.32 + q * 0.16, "#6E452C"); A.box(0.6, 1.0, 1.9, MILK.x + 0.55, 0.5, MILK.z, "#4E7C86"); A.box(0.75, 0.07, 2.0, MILK.x + 0.55, 1.03, MILK.z, "#EDE2C4");
    rt.cols.push({ id: "milk", x0: MILK.x + 0.1, x1: MILK.x + 1.0, z0: MILK.z - 1.1, z1: MILK.z + 1.1, on: true }, { id: "fridge", x0: -9.6, x1: -7.8, z0: -3.6, z1: -2.4, on: false }, { id: "counter", x0: -12, x1: 9, z0: -9, z1: kz + 1.85, on: true });
    // the tables
    const table = (x, z, w, dp, cloth) => { A.box(w, 0.05, dp, x, 0.735, z, "#8A5D38"); A.box(w * 1.01, 0.012, dp * 0.98, x, 0.765, z, cloth); for (let i = 0; i < 5; i += 2) A.box(w * 1.012, 0.013, dp / 5, x, 0.766, z - dp / 2 + (i + 0.5) * dp / 5, "#F2EAD6"); for (const a of [-1, 1]) for (const b of [-1, 1]) A.cyl(0.03, 0.03, 0.72, x + a * (w / 2 - 0.1), 0.36, z + b * (dp / 2 - 0.1), "#5B5F62", 6); };
    const chair = (x, z, ry, c) => { const s = Math.sin(ry), k = Math.cos(ry); A.box(0.42, 0.05, 0.42, x, 0.46, z, c, { ry }); A.box(0.42, 0.42, 0.04, x - s * 0.21, 0.74, z - k * 0.21, c, { ry }); for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) A.cyl(0.018, 0.018, 0.45, x + a, 0.23, z + b, "#6B6F72", 5); };
    table(TABLE.x, TABLE.z, TABLE.w, TABLE.d, "#4E8C96"); for (const c of [CHAIR, ...MATE]) chair(c.x, c.z, c.ry, "#E8E2D2"); rt.cols.push({ id: "hers", x0: TABLE.x - 0.85, x1: TABLE.x + 0.85, z0: TABLE.z - 1.15, z1: TABLE.z + 1.15, on: true });
    for (const [i, t] of GUESTS.entries()) { table(t.x, t.z, 1.5, 0.95, ["#B0503C", "#7A8C4A", "#4E6C96"][i]); for (const s of [-1, 1]) chair(t.x + s * 1.05, t.z, -s * Math.PI / 2, ["#D9A441", "#E8E2D2", "#A8503C"][i]); rt.cols.push({ id: "g" + i, x0: t.x - 0.95, x1: t.x + 0.95, z0: t.z - 0.65, z1: t.z + 0.65, on: true }); }
    // the low wall on the right (Madam leans over it), a barrel table, tires with cactus, a bench that was a boat
    A.box(0.3, 0.78, 6.4, HALL.x1 + 0.1, 0.39, -1.9, "#CDBB95"); A.box(0.42, 0.08, 6.5, HALL.x1 + 0.1, 0.82, -1.9, "#E0D2B0"); rt.cols.push({ id: "wall", x0: HALL.x1 - 0.2, x1: HALL.x1 + 0.45, z0: -5.2, z1: 1.4, on: true });
    for (const [x, z] of [[-10.6, 5.6], [9.6, 5.4], [-10.8, 3.8]]) { A.cyl(0.5, 0.5, 0.3, x, 0.15, z, "#2C2C2E", 12); A.cyl(0.42, 0.42, 0.3, x, 0.36, z, "#3A3A3C", 12); A.cyl(0.12, 0.14, 0.9, x, 0.9, z, "#5E8F4A", 8); A.cyl(0.07, 0.07, 0.3, x + 0.2, 1.05, z, "#6A9C54", 7); A.sphere(0.06, x, 1.38, z, "#D85B7E", { seg: 6 }); }
    // the pumps, under one little roof; the big sign by the road
    A.box(6.4, 0.16, 2.6, PUMP.x, 3.5, PUMP.z, "#EDE2C4"); A.box(6.5, 0.24, 2.7, PUMP.x, 3.36, PUMP.z, "#A8503C"); for (const x of [-1.7, 1.7]) { A.cyl(0.08, 0.08, 3.3, PUMP.x + x, 1.65, PUMP.z - 0.9, "#8E9396", 7); A.box(0.7, 1.5, 0.45, PUMP.x + x, 0.85, PUMP.z, "#4E7C86"); A.box(0.55, 0.4, 0.47, PUMP.x + x, 1.25, PUMP.z, "#F2EAD6"); A.box(1.2, 0.16, 0.9, PUMP.x + x, 0.08, PUMP.z, "#D0C4A6"); rt.cols.push({ id: "pump" + x, x0: PUMP.x + x - 0.6, x1: PUMP.x + x + 0.6, z0: PUMP.z - 0.5, z1: PUMP.z + 0.5, on: true }); }
    for (const x of [-3.0, 0.4]) A.cyl(0.09, 0.09, 5.2, x + 2, 2.6, 17.6, "#8E9396", 7); sign(rt, 4.6, 2.1, 0.7, 4.9, 17.52, Math.PI, (g, w, h) => board(g, w, h)); { const b = sign(rt, 4.6, 2.1, 0.7, 4.9, 17.68, 0, (g, w, h) => board(g, w, h)); void b; }
    // Salim's corner: rugs, cushions, the coals with the kettle, a shade of goat hair, water jars
    for (const [dx, dz, w, h, c, y] of [[0, 0, 4.4, 3.2, "#8E3A34", 0], [0, 0, 3.8, 2.6, "#C08A3E", 1], [0, 0, 3.2, 2.0, "#5E3A4E", 2], [0, 0, 2.2, 1.1, "#C9A45A", 3]]) A.box(w, 0.012, h, RUG.x + dx, 0.012 + y * 0.008, RUG.z + dz, c);
    for (const [x, z, c] of [[-1.5, -1.0, "#A8503C"], [-0.4, -1.25, "#4E7C86"], [0.8, -1.2, "#D9A441"], [1.6, -0.6, "#7A5A8A"]]) A.box(0.75, 0.22, 0.5, RUG.x + x, 0.13, RUG.z + z, c, { ry: x * 0.14 });
    for (let i = 0; i < 9; i++) { const a = i * 0.7; A.sphere(0.13, RUG.x + 0.2 + Math.cos(a) * 0.42, 0.08, RUG.z + 0.75 + Math.sin(a) * 0.42, "#8C7B66", { seg: 5 }); } G.sphere(0.27, RUG.x + 0.2, 0.02, RUG.z + 0.75, "#FF6A2A", { sy: 0.35, seg: 8 }); A.cyl(0.12, 0.15, 0.2, RUG.x + 0.2, 0.26, RUG.z + 0.75, "#3C3F42", 10); A.cyl(0.02, 0.03, 0.2, RUG.x + 0.36, 0.32, RUG.z + 0.75, "#3C3F42", 5, { rz: -0.9 }); A.sphere(0.05, RUG.x + 0.2, 0.39, RUG.z + 0.75, "#B5713A", { seg: 6 });
    for (const [x, z] of [[-2.6, -2.2], [2.6, -2.2], [-2.6, 1.6], [2.6, 1.6]]) A.cyl(0.05, 0.06, z < 0 ? 2.0 : 2.7, RUG.x + x, z < 0 ? 1.0 : 1.35, RUG.z + z, "#7A5C3C", 6); A.box(5.8, 0.07, 4.2, RUG.x, 2.34, RUG.z - 0.3, "#8C6F5B", { rx: -0.18 }); for (const z of [-1.4, 0, 1.4]) A.box(5.82, 0.075, 0.16, RUG.x, 2.345 + z * 0.18, RUG.z - 0.3 + z, "#C9B58A", { rx: -0.18 });
    // the desert: rocks, bushes, acacias, flat-topped hills all round (one mesh)
    const put = (id, x, z, s, ry) => { const B = new Parts(); KINDS[id].make(B); for (const l of Object.values(B.lists)) for (const g of l) { g.scale(s, s, s); g.rotateY(ry); g.translate(x, -0.03, z); const q = A; (q.lists.solid || (q.lists.solid = [])).push(g); } };
    for (let i = 0; i < (low ? 26 : 44); i++) { const a = R() * 6.28, r = 26 + R() * 62, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z - 23) < 8 || Math.hypot(x, z) < 24) continue; put(["rock", "bush", "acacia", "rock", "bush"][i % 5], x, z, 0.8 + R() * 0.7, R() * 6); }
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28 + 0.2, r = 120 + R() * 60; put("mesa", Math.cos(a) * r, Math.sin(a) * r, 1.0 + R() * 0.9, R() * 6); }
    // the van that waits
    const V = new Parts(); minibus(V, 0, 0, 0); for (const l of Object.values(V.lists)) for (const g of l) { g.rotateY(Math.PI / 2); g.translate(VAN.x, 0, VAN.z); } for (const k in V.lists) (A.lists[k] || (A.lists[k] = [])).push(...V.lists[k]);
    if (rt.data.closed) { const Q1 = new Parts(); cover(Q1, 0, 0); for (const g of Object.values(Q1.lists).flat()) { g.rotateY(Math.PI / 2); g.translate(VAN.x, 0, VAN.z); (A.lists.solid = A.lists.solid || []).push(g); } }
    rt.cols.push({ id: "van", x0: VAN.x - 3.6, x1: VAN.x + 3.9, z0: VAN.z - 1.2, z1: VAN.z + 1.2, on: true });
    const glow = d.glow = rt.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color("#FF8A45"), emissiveIntensity: 0.7 }));
    own(A.build(root, M)); own(G.build(root, { solid: glow }));
    // strings of bulbs under the roof (on after dark), the lamps' light
    const bulbs = new Parts(); for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const u = i / 15; bulbs.sphere(0.05, HALL.x0 + 0.4 + u * (W - 0.8), HALL.h - 0.18 - Math.sin(u * Math.PI) * 0.35, -3.6 + r * 3.4, ["#FFE7A8", "#FFD27A", "#FFF3CF"][i % 3], { seg: 5 }); }
    d.bulb = rt.own(new THREE.MeshBasicMaterial({ vertexColors: true })); own(bulbs.build(root, { solid: d.bulb })).forEach(m => { m.castShadow = false; });
    for (const [x, z, c, k] of [[3.6, -0.5, "#FFD9A0", 9], [-4.5, -0.6, "#FFD9A0", 9], [RUG.x, RUG.z + 1.2, "#FF9A55", 5]]) { const l = new THREE.PointLight(c, 0, 13, 1.5); l.position.set(x, k === 5 ? 0.9 : 2.7, z); rt.set.add(l); (d.lamps || (d.lamps = [])).push([l, k]); }
    // Madam: her body, and a neck that goes where it likes
    const cam = d.camel = new THREE.Group(), body = new Parts(), head = new Parts(); camel(body, { sit: true, part: "body" }); camel(head, { sit: true, part: "head" }); own(body.build(cam, M)); const neck = d.neck = new THREE.Group(); neck.position.set(0, 1.0, 0.85); own(head.build(neck, M)).forEach(m => { m.matrixAutoUpdate = true; m.position.set(0, -1.0, -0.85); }); cam.add(neck);
    { const t = new Parts(); for (const [r, c, z] of [[0.66, "#A8503C", 0.36], [0.665, "#E6C877", 0.09]]) { const g = new THREE.CylinderGeometry(r, r, z * 2, 14, 1, true, -1.25, 2.5); g.rotateX(-Math.PI / 2); g.translate(0, 0.76, 0.42); t.add(g, c); } for (let i = 0; i < 7; i++) t.sphere(0.045, Math.sin((i - 3) * 0.42) * 0.45, 0.77 + Math.cos((i - 3) * 0.42) * 0.45, 0.8, ["#D9A441", "#4E8C96", "#A8503C"][i % 3], { seg: 5 }); own(t.build(cam, M)); }
    cam.position.set(CAMEL.x, 0, CAMEL.z); cam.rotation.y = CAMEL.ry; root.add(cam); rt.cols.push({ id: "camel", x0: CAMEL.x - 1.0, x1: CAMEL.x + 1.4, z0: CAMEL.z - 0.75, z1: CAMEL.z + 0.75, on: true });
    // cars that go by on the road (some slow down, look, and are sorry they didn't stop)
    const n = low ? 3 : 5, cars = d.cars = rt.own(new THREE.InstancedMesh(rt.own(carGeo()), rt.own(new THREE.MeshLambertMaterial({ vertexColors: true })), n)); cars.frustumCulled = false; root.add(cars); d.carList = [];
    for (let i = 0; i < n; i++) { d.carList.push({ x: -170 + R() * 340, dir: i % 2 ? 1 : -1, v: 20 + R() * 8 }); cars.setColorAt(i, new THREE.Color(PAINT[Math.floor(R() * PAINT.length)])); }
}
function board(g, w, h) {
    g.fillStyle = "#F4EAD0"; g.fillRect(0, 0, w, h); g.fillStyle = "#A8503C"; g.fillRect(w * 0.02, h * 0.04, w * 0.96, h * 0.92); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#FFF3D6";
    g.font = `800 ${h * 0.26}px Arial, sans-serif`; g.fillText(L.sign[0], w / 2, h * 0.24); g.font = `800 ${h * 0.2}px Fredoka, Arial, sans-serif`; g.fillText(L.sign[1], w / 2, h * 0.53, w * 0.9); g.fillStyle = "#FFD98A"; g.font = `700 ${h * 0.16}px Fredoka, Arial, sans-serif`; g.fillText(L.sign[2], w / 2, h * 0.79, w * 0.9);
}
const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
/** Every frame: the cars, the lamps by the hour, the camel's neck toward `look` { x, z } (down = she's eating / being given something, 0…1). */
export function tick(rt, dt, look, down = 0) {
    const d = rt.data, n = ((ctxAtmos() && ctxAtmos().night) || 0), t = rt.t;
    d.carList.forEach((c, i) => { c.x += c.dir * c.v * dt; if (Math.abs(c.x) > 190) c.x = -c.dir * 190; Q.setFromAxisAngle(UP, c.dir * Math.PI / 2); d.cars.setMatrixAt(i, Mx.compose(P.set(c.x, 0, 23 + c.dir * 2.2), Q, S1)); }); d.cars.instanceMatrix.needsUpdate = true;
    for (const [l, k] of d.lamps) l.intensity = k * Math.max(0, Math.min(1, (n - 0.2) * 1.8)) * (k === 5 ? 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.06 : 1); d.glow.emissiveIntensity = 0.55 + Math.sin(t * 5) * 0.08 + n * 0.5; d.bulb.color.setScalar(0.55 + n * 0.45);
    // (the neck: turned to whoever she's judging, a slow chew)
    const nk = d.neck, a = Math.atan2(look.x - CAMEL.x, look.z - CAMEL.z) - CAMEL.ry, y = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(a), Math.cos(a)))), k = Math.min(1, dt * 1.6);
    nk.rotation.y += (y - nk.rotation.y) * k; nk.rotation.x += ((down ? 0.34 * down : 0.02 + Math.sin(t * 0.5) * 0.04) - nk.rotation.x) * Math.min(1, dt * 3.2); nk.rotation.z = Math.sin(t * 2.6) * 0.018;
}
import { ctx } from "../../core/ctx.js";
const ctxAtmos = () => ctx.atmos;
