// features/coneypark/coaster.js — 🎢 THE KRECHTZER: a wooden coaster that groans. The structure is one instanced mesh of
// planks + one of rails, the two trains two more; where a train is comes from the clock (track.js), so it's the same on
// every screen and a friend can sit down next to her. She walks up, talks to Izzy, sits, the bar comes down.
import * as THREE from "three";
import { ctx, pick, emit } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { input, rumble } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { say as dlgSay, choose } from "../../core/dialog.js";
import { Kit } from "../decor/props.js";
import { track, sAt, placeAt, place, trainAt, RIDE } from "./track.js";
import { COASTER as C, L } from "./data.js";
import * as K from "./kit.js";
import { makePrint, canPrint } from "./print.js";
import { whenBack } from "../../core/comeback.js";

// (it stands in x −38 … 42, z −14 … 17; people stand and queue in front, to z 20)
const WOOD = ["#EFE0C0", "#E7D4AE", "#F5E9CF", "#DEC898"], TIE = "#9C7A54", RAIL = "#D63A34";
const CARS = RIDE.cars, SEAT_Y = 0.21, N = CARS * 2;
const GATE = { x: 7.2, z: 18.6 }, OUTG = { x: -9.5, z: 18.2 }, BOOTH = { x: 10.4, z: 17.2 }, BOARD = { x: -13.2, z: 16.4 };

const S = { group: null, trains: null, bars: null, barK: [0, 0], had: [], snap: null, people: {}, ride: null, photo: null, sign: null, bulbs: null, clickAt: 0, creakAt: 0, unseat: null, waits: 0, calm: false };
const _P = place(), _Q = place(), _t = {}, _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s1 = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler();
const _pos = new THREE.Vector3(), _look = new THREE.Vector3(), _up = new THREE.Vector3();

// ── the wood ──
function* structure() {          // (a yield every few ms of work: coney/index.js › pieces)
    const T = track(), W = new K.Planks(), R = new K.Planks(), h = i => WOOD[(i * 7 + (i >> 2)) % 4];
    const crossed = (x, z, y) => { for (let j = 0; j < T.N; j += 2) if (T.P[j][1] < y - 1.6 && Math.abs(T.P[j][0] - x) < 1.55 && Math.abs(T.P[j][2] - z) < 1.55) return T.P[j][1]; return -1; };
    const step = Math.round(4 / T.ds); let last = null;
    for (let i = 0; i < T.N; i += step) {
        const p = T.P[i], r = T.R[i], y = p[1] - 0.32, rl = Math.hypot(r[0], r[2]) || 1, rx = r[0] / rl, rz = r[2] / rl;
        const spread = 1.05 + y * 0.045, top = [1, -1].map(s => [p[0] + r[0] * s, y + r[1] * s, p[2] + r[2] * s]), foot = [1, -1].map(s => [p[0] + rx * s * spread, 0, p[2] + rz * s * spread]);
        [0, 1].forEach(k => { const c = crossed(foot[k][0], foot[k][2], y); if (y < 0.4) return; const f = foot[k].slice(); if (c >= 0) { const u = (c + 2.9) / y; if (u > 0.85) return; f[0] += (top[k][0] - f[0]) * u; f[1] = c + 2.9; f[2] += (top[k][2] - f[2]) * u; } W.beam(f, top[k], 0.2, 0.2, h(i + k)); });
        W.beam(top[0], top[1], 0.16, 0.24, h(i + 3), true);          // (the ties hide it from afar)
        const at = (k, v) => [foot[k][0] + (top[k][0] - foot[k][0]) * v / y, v, foot[k][2] + (top[k][2] - foot[k][2]) * v / y];
        const low = Math.max(crossed(foot[0][0], foot[0][2], y), crossed(foot[1][0], foot[1][2], y)), from = low >= 0 ? low + 2.9 : 0.1;
        let b = 0; for (let v = y - 2.8; v > from; v -= 2.8, b++) { W.beam(at(0, v), at(1, v), 0.12, 0.16, h(b + i)); W.beam(at(b & 1, v), at(1 - (b & 1), Math.min(y, v + 2.8)), 0.09, 0.12, h(b), true); }
        // along the track: a stringer half-way down + a long diagonal, on both sides (they make it look like a coaster)
        if (last && y > 3 && last.y > 3) for (const k of [0, 1]) { const a = last.at(k, last.y * 0.55), c = at(k, y * 0.55); if (crossed(c[0], c[2], y) < 0) { W.beam(a, c, 0.1, 0.14, h(i)); W.beam(last.at(k, last.y * (b & 1 ? 0.55 : 0.98)), at(k, y * (b & 1 ? 0.98 : 0.55)), 0.08, 0.11, h(i + 1)); } }
        last = { y, at }; if ((i / step) % 24 === 23) yield;
    }
    const q = (p, r, u, a, b) => [p[0] + r[0] * a + u[0] * b, p[1] + r[1] * a + u[1] * b, p[2] + r[2] * a + u[2] * b];
    for (let i = 0; i < T.N; i += 2) R.turned(q(T.P[i], T.R[i], T.U[i], 0, -0.17), T.R[i], T.U[i], T.F[i], i % 8 ? 1.7 : 2.6, 0.1, 0.2, TIE, i % 4 > 0);
    yield;
    // the rails, 1.5 m a piece (1 m on the bends is no different to the eye)
    for (let i = 0; i < T.N; i += 3) { const j = (i + 3) % T.N, J = i + 3 >= T.N ? 0 : j; for (const s of [0.55, -0.55]) R.beam(q(T.P[i], T.R[i], T.U[i], s, -0.06), q(T.P[J], T.R[J], T.U[J], s, -0.06), 0.09, 0.12, RAIL, false, true); }
    // the chain on the hill
    for (let i = T.liftIn; i < T.top; i += 3) R.beam(q(T.P[i], T.R[i], T.U[i], 0, -0.1), q(T.P[i + 3], T.R[i + 3], T.U[i + 3], 0, -0.1), 0.06, 0.04, "#4A4A4A", true);
    // a handrail + walk boards up the hill
    for (let i = T.liftIn; i < T.top - 6; i += 6) { const a = T.P[i], b = T.P[i + 6]; R.beam([a[0], a[1] + 0.85, a[2] - 1.45], [b[0], b[1] + 0.85, b[2] - 1.45], 0.05, 0.05, "#F5E9CF"); R.beam([a[0], a[1] - 0.2, a[2] - 1.3], [a[0], a[1] + 0.85, a[2] - 1.45], 0.05, 0.05, "#F5E9CF", true); }
    yield; return S.planks = [W.build("krechtzer_wood", true, R)];
}

function* station(g) {
    const k = new Kit(), Z = 11;
    // the deck in front of the track, its steps in + out, the roof on posts, the booth
    k.box(27, 0.9, 3.6, "#B98B58", 0, 0.45, Z + 3.2); for (let i = 0; i < 14; i++) k.box(0.05, 0.02, 3.6, "#8A6238", -13 + i * 2, 0.91, Z + 3.2);
    k.box(27, 0.14, 0.12, "#FFD54F", 0, 0.86, Z + 1.42);
    for (const x of [GATE.x, OUTG.x]) for (let i = 0; i < 3; i++) k.box(2.4, 0.3 * (3 - i), 0.42, i % 2 ? "#C99B68" : "#A97B48", x, 0.15 * (3 - i), Z + 5.2 + i * 0.42);
    for (const x of [-13, -4.4, 4.4, 13]) { k.box(0.24, 4.1, 0.24, "#F5E9CF", x, 2.95, Z + 4.8); k.box(0.24, 5, 0.24, "#F5E9CF", x, 2.5, Z - 1.9); k.box(0.34, 0.2, 0.34, "#D63A34", x, 4.9, Z + 4.8); }
    k.box(28.4, 0.14, 4.6, "#C62828", 0, 5.55, Z + 3.35, { rx: 0.27 }); k.box(28.4, 0.14, 4.6, "#A81F1F", 0, 5.55, Z - 0.65, { rx: -0.27 });
    for (let i = 0; i < 15; i++) k.box(1.0, 0.16, 4.62, "#FFF3DC", -14 + i * 2, 5.56, Z + 3.35, { rx: 0.27 });
    k.box(28.6, 0.34, 0.12, "#FFD54F", 0, 4.86, Z + 5.62);
    // railings along the front with a gap at the gates
    for (const [a, b] of [[-13.4, OUTG.x - 1.3], [OUTG.x + 1.3, GATE.x - 1.3], [GATE.x + 1.3, 13.4]]) { const w = b - a, x = (a + b) / 2; k.box(w, 0.09, 0.09, "#D63A34", x, 1.85, Z + 4.9); k.box(w, 0.06, 0.06, "#FFF3DC", x, 1.4, Z + 4.9); const n = Math.max(1, Math.round(w / 1.6)); for (let i = 0; i <= n; i++) k.box(0.07, 0.95, 0.07, "#FFF3DC", a + w * i / n, 1.38, Z + 4.9); }
    // Izzy's booth: a half door, a big lever, a bell, a thermos
    k.box(1.7, 1.0, 0.12, "#2E7D6B", BOOTH.x + 0.6, 1.4, Z + 4.3); k.box(1.9, 0.08, 0.5, "#F5E9CF", BOOTH.x + 0.6, 1.93, Z + 4.3);
    k.cyl(0.03, 0.03, 0.7, "#B0BEC5", BOOTH.x - 0.7, 1.3, Z + 3.2, { rx: 0.35, m: "shiny" }, 8); k.ball(0.09, "#D63A34", BOOTH.x - 0.7, 1.66, Z + 3.33);
    k.cyl(0.08, 0.09, 0.3, "#1565C0", BOOTH.x + 1.1, 2.12, Z + 4.3, {}, 10); k.cone(0.12, 0.12, "#E8B923", BOOTH.x + 0.2, 2.03, Z + 4.3, { m: "shiny" });
    // the picture board by the way out
    k.box(2.5, 1.9, 0.1, "#5D4037", BOARD.x, 1.95, BOARD.z + 0.92); for (const s of [-1.1, 1.1]) k.box(0.12, 1.4, 0.12, "#5D4037", BOARD.x + s, 0.6, BOARD.z + 0.9);
    // the queue: two bent rails
    for (const z of [19.2, 20.4]) { k.box(4.6, 0.06, 0.06, "#D63A34", 11.4, 1.0, z); for (const x of [9.1, 11.4, 13.7]) k.box(0.07, 1.0, 0.07, "#FFF3DC", x, 0.5, z); }
    // half a bookcase, standing by itself on the deck: Zelig's
    k.box(1.0, 1.9, 0.34, "#7B4B2A", -5.9, 1.85, Z + 4.3); for (let i = 0; i < 4; i++) { k.box(0.88, 0.36, 0.3, "#3E2415", -5.9, 1.2 + i * 0.45, Z + 4.36); for (let j = 0; j < 5; j++) if ((i + j) % 4) k.box(0.1, 0.28, 0.2, ["#C62828", "#1565C0", "#2E7D32", "#F9A825"][(i * 3 + j) % 4], -6.22 + j * 0.16, 1.17 + i * 0.45, Z + 4.42); }
    yield;
    // THE sign, on top of the roof: the name over a groaning face
    const sg = K.sign(14, 3.4, 1024, (c, w, h) => {
        c.clearRect(0, 0, w, h); const r = 40; c.fillStyle = "#7A1712"; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, r); c.fill(); c.fillStyle = "#D63A34"; c.beginPath(); c.roundRect(16, 16, w - 32, h - 32, r - 8); c.fill();
        c.strokeStyle = "#FFD54F"; c.lineWidth = 7; c.beginPath(); c.roundRect(24, 24, w - 48, h - 48, r - 14); c.stroke();
        K.words(c, C.name, w / 2 + 60, h * 0.42, 122, "#FFF8E1", { stroke: "#5B100C", lw: 18, w: w - 300 }); K.words(c, C.tag, w / 2 + 60, h * 0.77, 42, "#FFD54F", { w: w - 320 });
        // the face: two tired eyes, a moustache, an open groan
        c.fillStyle = "#F2C48D"; c.beginPath(); c.arc(130, h / 2, 88, 0, 7); c.fill(); for (const s of [-1, 1]) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(130 + s * 32, h / 2 - 22, 22, 24, 0, 0, 7); c.fill(); c.fillStyle = "#2B1B2E"; c.beginPath(); c.arc(130 + s * 30, h / 2 - 14, 9, 0, 7); c.fill(); c.fillStyle = "#D9A56B"; c.fillRect(130 + s * 32 - 24, h / 2 - 48, 48, 24); c.strokeStyle = "#5D3A1A"; c.lineWidth = 9; c.beginPath(); c.moveTo(130 + s * 12, h / 2 - 60); c.lineTo(130 + s * 54, h / 2 - 48); c.stroke(); }
        c.fillStyle = "#5B100C"; c.beginPath(); c.ellipse(130, h / 2 + 50, 26, 22, 0, 0, 7); c.fill(); c.fillStyle = "#5D3A1A"; c.beginPath(); c.ellipse(105, h / 2 + 22, 32, 12, 0.2, 0, 7); c.ellipse(155, h / 2 + 22, 32, 12, -0.2, 0, 7); c.fill();
    });
    sg.material.transparent = true; sg.position.set(0, 7.9, Z + 4.4); g.add(sg); S.sign = sg;
    yield; const bk = k; bk.box(13.6, 3.0, 0.16, "#5B100C", 0, 7.9, Z + 4.28); for (const x of [-5, 0, 5]) bk.box(0.16, 2, 0.16, "#5D4037", x, 6.4, Z + 4.1, { rx: -0.2 }); 
    yield; g.add(K.matte(k.build("krechtzer_station"))); yield;
    // the picture board's paper: the last ride's photo goes up here
    S.board = K.sign(2.2, 1.4, 512, blankBoard); S.board.material.emissiveIntensity = 0.25; S.board.position.set(BOARD.x, 2.0, BOARD.z + 0.98); g.add(S.board);
    const cap = K.sign(2.2, 0.26, 512, (c, w, h) => { c.fillStyle = "#FFD54F"; c.fillRect(0, 0, w, h); K.words(c, "YOUR FACE AT THE TOP", w / 2, h / 2 + 2, 40, "#5B100C", { w: w - 30 }); }); cap.position.set(BOARD.x, 2.96, BOARD.z + 0.98); g.add(cap);
}
function blankBoard(c, w, h) { c.fillStyle = "#3E2723"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8D6E63"; c.lineWidth = 6; c.setLineDash([18, 12]); c.strokeRect(24, 24, w - 48, h - 48); c.setLineDash([]); K.words(c, "NOBODY YET", w / 2, h / 2 - 18, 54, "#BCAAA4"); K.words(c, "somebody be brave", w / 2, h / 2 + 40, 34, "#A1887F"); }

// ── the train: a wooden crate on wheels, the first one with the face ──
function carKit(front) {
    const k = new Kit(), red = "#D63A34", dk = "#8E1F1B", gold = "#FFD54F";
    k.box(1.5, 0.12, 2.15, "#5D4037", 0, 0.16, 0); k.box(1.62, 0.1, 2.25, dk, 0, 0.26, 0);
    for (const s of [-1, 1]) { k.box(0.09, 0.62, 2.1, red, s * 0.76, 0.6, 0); k.box(0.11, 0.07, 2.16, gold, s * 0.77, 0.92, 0); k.box(0.1, 0.05, 1.7, gold, s * 0.775, 0.5, 0); for (const z of [-0.7, 0.7]) k.cyl(0.16, 0.16, 0.1, "#37474F", s * 0.56, 0.06, z, { rz: Math.PI / 2, m: "shiny" }, 10); }
    k.box(1.5, 0.75, 0.1, red, 0, 0.62, 1.05); k.box(1.56, 0.08, 0.14, gold, 0, 1.0, 1.05);
    // the seat: a bench, a high back with buttons
    k.box(1.38, 0.3, 0.62, "#6D3B1F", 0, 0.46, -0.42); k.box(1.4, 0.1, 0.6, "#2E7D6B", 0, 0.62, -0.4); k.box(1.44, 1.0, 0.14, "#2E7D6B", 0, 1.0, -0.82); k.box(1.5, 0.08, 0.2, gold, 0, 1.52, -0.82);
    for (const x of [-0.45, -0.15, 0.15, 0.45]) k.ball(0.03, gold, x, 1.2, -0.74, {}, 5);
    if (front) {
        const y = -0.3;
        k.ball(0.55, "#F2C48D", 0, 0.62 + y, 1.12, { sz: 0.55, sy: 0.85 }, 16);
        for (const s of [-1, 1]) { k.ball(0.15, "#FFFFFF", s * 0.2, 0.76 + y, 1.36, { sz: 0.5 }); k.ball(0.07, "#2B1B2E", s * 0.18, 0.72 + y, 1.44, { sz: 0.5 }, 8); k.box(0.32, 0.12, 0.1, "#D9A56B", s * 0.2, 0.87 + y, 1.4, { rz: s * -0.16 }); k.box(0.32, 0.06, 0.08, "#5D3A1A", s * 0.22, 0.98 + y, 1.37, { rz: s * -0.3 }); k.ball(0.16, "#5D3A1A", s * 0.14, 0.5 + y, 1.43, { sy: 0.45, sz: 0.5, sx: 1.2 }); }
        k.ball(0.1, "#E09B6A", 0, 0.62 + y, 1.46, {}, 8); k.ball(0.12, "#5B100C", 0, 0.38 + y, 1.36, { sz: 0.4 }, 8);
    } else k.box(0.3, 0.1, 0.5, "#37474F", 0, 0.2, 1.2);
    const g = K.matte(k.build("car")), out = {};
    g.children.forEach(m => { out[m.material.name] = m; });
    return g.children.map(m => ({ geo: m.geometry, mat: m.material }));
}
function trains(g) {
    S.trains = [];
    for (const [front, n] of [[true, 1], [false, CARS - 1]]) for (const { geo, mat } of carKit(front)) {
        const m = new THREE.InstancedMesh(geo, mat, n * RIDE.trains); m.frustumCulled = false; m.name = "krechtzer_train"; m.userData.ownGeometry = true; m.castShadow = true;
        S.trains.push({ m, front, n }); g.add(m);
    }
    const k = new Kit(); k.cyl(0.028, 0.028, 1.38, "#CFD8DC", 0, 0, 0.54, { rz: Math.PI / 2, m: "shiny" }, 8); for (const s of [-0.67, 0.67]) k.box(0.045, 0.05, 0.58, "#CFD8DC", s, 0, 0.26, { m: "shiny" }); k.cyl(0.05, 0.05, 1.1, "#2E7D6B", 0, 0, 0.54, { rz: Math.PI / 2, m: "shiny" }, 10);
    const b = K.matte(k.build("bar")).children[0]; S.bars = new THREE.InstancedMesh(b.geometry, b.material, CARS * RIDE.trains); S.bars.frustumCulled = false; S.bars.name = "krechtzer_bars"; g.add(S.bars);
    // cheap riders so a train is never empty: a body, a head, hair (one instanced mesh; they leave the seats real people take)
    const r = new Kit(); r.cyl(0.17, 0.22, 0.55, "#FFFFFF", 0, 0.92, 0, {}, 8); r.ball(0.15, "#F0C49C", 0, 1.34, 0.02, {}, 10); r.ball(0.16, "#4E342E", 0, 1.39, -0.03, { sy: 0.8 }, 8); r.box(0.4, 0.16, 0.5, "#37474F", 0, 0.7, 0.2);
    const rm = K.matte(r.build("rider")).children[0]; S.extras = new THREE.InstancedMesh(rm.geometry, rm.material, N * RIDE.trains); S.extras.frustumCulled = false; S.extras.name = "krechtzer_extras"; K.shirts(S.extras); S.shirts = ["#FFE0B2", "#FFF9C4", "#D1C4E9", "#C8E6C9", "#F8BBD0", "#B3E5FC"].map(c => new THREE.Color(c)); for (let i = 0; i < N * RIDE.trains; i++) S.extras.setColorAt(i, S.shirts[i % 6]); g.add(S.extras);
}
/** Car c of train k's matrix, in the ride's frame → m (its place in _P). */
function carMatrix(s, c, m, P = _P) {
    placeAt(s + (1.5 - c) * RIDE.gap, P);
    _x.fromArray(P.r).negate(); _y.fromArray(P.u); _z.fromArray(P.f);
    return m.makeBasis(_x, _y, _z).setPosition(P.p[0], P.p[1], P.p[2]);
}
const seatX = i => (i & 1 ? -0.35 : 0.35);
/** Seat i of a train at s → world position + quaternion for a person's feet. */
function seatWorld(s, i, pos, quat) {
    carMatrix(s, i >> 1, _m2); _m2.multiply(_m.makeTranslation(seatX(i), SEAT_Y, -0.42)).premultiply(S.group.matrixWorld);
    _m2.decompose(pos, quat, _p);
}
/** What the ride does to a body at s (the same on every screen): she's thrown out in a bend, off the bench over a hill, down
 *  into it at the bottom, forward in the brakes, and everybody rattles. → moves pos + quat (about the hips), S.turn (−1..1). */
const _o = new THREE.Vector3(), _ql = new THREE.Quaternion(), _e2 = new THREE.Euler();
function sway(s, i, pos, quat) {
    const T = track(), n = Math.floor(s / T.ds), a = Math.max(0, n - 7), b = Math.min(T.N - 1, n + 7), A = T.F[a], B = T.F[b], l = Math.max(T.ds, (b - a) * T.ds), v = T.V[Math.min(T.N - 1, n)], k = v * v / l / 9.8;
    let d = Math.atan2(B[0], B[2]) - Math.atan2(A[0], A[2]); d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
    const side = K.clamp(d * k, -1, 1), up = K.clamp((B[1] - A[1]) * k, -1.2, 1.2), stop = K.clamp((T.V[a] * T.V[a] - T.V[b] * T.V[b]) / (2 * l) / 9.8 + (B[1] + A[1]) / 2 * -1, 0, 0.6), r = v / 16;
    S.turn = side;
    _o.set(0, 0.5 + Math.max(0, -up) * 0.055 + Math.sin(s * 4.3 + i) * 0.007 * r, 0).applyQuaternion(quat); pos.add(_o);          // the hips…
    quat.multiply(_ql.setFromEuler(_e2.set(up * 0.11 + stop * 0.35 + Math.sin(s * 2.3 + i) * 0.014 * r, side * 0.12, side * 0.2 + Math.sin(s * 3.1 + i * 2) * 0.016 * r)));
    pos.sub(_o.set(0, 0.5, 0).applyQuaternion(quat));          // …and the feet from there
}
const _sq = new THREE.Quaternion(), _sp = new THREE.Vector3(), _seat = { x: 0, y: 0, z: 0, h: 0, q: _sq, abs: true };
function friendSeat(id) {
    if (!S.group) return null;
    const k = id >> 3; trainAt(k, K.now("coaster"), _t); const s = sAt(_t.t); seatWorld(s, id & 7, _sp, _sq); if (!_t.in) sway(s, id & 7, _sp, _sq);
    _seat.x = _sp.x; _seat.y = _sp.y; _seat.z = _sp.z; _e.setFromQuaternion(_sq, "YXZ"); _seat.h = _e.y;
    return _seat;
}

// ── build / update ──
export function* build(group) {
    // (the track at the height of her chest, either side of the station: she walked through the rails, and the train through her)
    if (solids.length === 14) { const T = track(), n = Math.round(1.6 / T.ds); for (let i = 0; i < T.N; i += n) { const p = T.P[i]; if (p[1] < 2.1 && Math.abs(p[0]) > 13) solids.push([p[0], p[2], 1.1, "wall"]); } }
    S.group = group; group.updateMatrixWorld(true);
    for (const m of yield* structure()) group.add(m);
    yield; yield* station(group); yield; trains(group); yield;
    const T = track(), B = [];
    for (let i = 0; i < T.N; i += 5) { const p = T.P[i], r = T.R[i], q = i % 2 ? 0.95 : -0.95; if (p[1] > 2.2) B.push([p[0] + r[0] * q, p[1] + r[1] * q - 0.1, p[2] + r[2] * q]); }
    for (let i = 0; i <= 26; i++) { B.push([-6.8 + i * 13.6 / 26, 9.66, 15.45], [-6.8 + i * 13.6 / 26, 6.14, 15.45]); } for (let i = 0; i <= 28; i++) B.push([-14 + i, 4.66, 16.7]);
    S.bulbs = K.bulbs(B, 0.13, "krechtzer_bulbs"); group.add(S.bulbs);
    const u1 = K.seats(4000, 16, id => { const s = friendSeat(id); if (s) s.cheer = false; return s; }), u2 = K.seats(4068, 16, id => { const s = friendSeat(id); if (s) s.cheer = true; return s; });
    S.unseat = () => { u1(); u2(); };
    K.clock("coaster", T.period / RIDE.trains, () => !!S.ride, group, 75);
    yield; people(group); yield;
    for (const [id, em, lb, ac] of [["hands", "🙌", "HANDS UP", "interact"], ["scream", "📣", "SCREAM", "honk"], ["view", "🎥", "VIEW", "camera"]]) K.touchButton(id, em, lb, ac, id === "view" ? ["coaster", "wheel", "boarding", "works"] : ["coaster", "works"]);
    K.touchButton("print", "🖼️", "PRINT IT", "interact", "photo");
    K.touchButton("away", "✕", "STEP AWAY", "back", ["wait", "boarding", "photo", "photo2", "skee", "rings", "fink"]);
}
function people(group) {
    const put = (id, d, x, y, z, ry) => { const p = spawnPerson(d.key, { colors: d.colors, scale: d.key === "npcKid" ? 0.78 : 1 }); p.obj.position.set(x, y, z); p.obj.rotation.y = ry; p.obj.name = "cp_" + id; group.add(p.obj); S.people[id] = p; p.home = { x, y, z, ry }; return p; };
    put("izzy", C.operator, BOOTH.x - 0.9, 0.9, 14.9, 0);
    C.riders.forEach((r, i) => put("rider" + i, r, 10.2 + i * 1.3, 0, 19.8, -Math.PI / 2 + i * 0.3));
    // Mr. Blatt never puts the paper down
    const k = new Kit(); k.box(0.62, 0.42, 0.02, "#F5F5F0", 0, 1.12, 0.42, { rx: -0.25 }); k.box(0.56, 0.06, 0.022, "#333333", 0, 1.26, 0.385, { rx: -0.25 }); for (let i = 0; i < 4; i++) k.box(0.24, 0.03, 0.022, "#9E9E9E", i & 1 ? 0.15 : -0.15, 1.15 - (i >> 1) * 0.08, 0.41 + (i >> 1) * 0.02, { rx: -0.25 });
    S.people.rider0.obj.add(k.build("paper"));
}
export function update(dt, t, kit) {
    if (!S.group) return;
    const now = K.now("coaster"), mine = S.ride, far = !mine && kit && kit.dist > (K.lowTier() ? 40 : 75); let live = 0;          // (from far off: no riders, no bulbs by day)
    const thin = !mine && !!kit && kit.dist > (K.lowTier() ? 9 : 14);          // (from the boardwalk the small braces + every second tie aren't missed)
    if (far !== S.far || thin !== S.thin) { S.far = far; S.thin = thin; for (const m of S.planks) m.userData.far(thin); }
    for (let k = 0; k < RIDE.trains; k++) {
        trainAt(k, now, _t);
        const s = sAt(_t.t), up = _t.in > RIDE.bars ? 1 : 0; S.barK[k] += (up - S.barK[k]) * Math.min(1, dt * 5);
        for (let c = 0; c < CARS; c++) {
            carMatrix(s, c, _m2);
            for (const T of S.trains) if (T.front === (c === 0)) T.m.setMatrixAt(T.front ? k : k * (CARS - 1) + c - 1, _m2);
            _m.makeRotationX(-1.5 * S.barK[k]).setPosition(0, 0.86, -0.22); _m.premultiply(_m2); S.bars.setMatrixAt(k * CARS + c, _m);
            for (let q = 0; q < 2; q++) {
                const i = c * 2 + q, id = k * 8 + i, h = ((_t.trip * 2654435761 + i * 40503) >>> 0) % 100;
                if (K.taken(4000 + id)) S.had[id] = _t.trip;
                const gone = h > 58 || S.had[id] === _t.trip || (mine && mine.train === k && (mine.seat === i || (mine.party && (i === mine.r0 || i === mine.r1)) || (i >> 1) === (mine.seat >> 1)));
                if (!gone && !far) { S.extras.setMatrixAt(live, _m.makeTranslation(seatX(i), 0.1, -0.42).premultiply(_m2)); S.extras.setColorAt(live++, S.shirts[id % 6]); }
            }
        }
        if (mine && mine.train === k) mine.s = s;
    }
    for (const T of S.trains) T.m.instanceMatrix.needsUpdate = true;
    S.bars.instanceMatrix.needsUpdate = S.extras.instanceMatrix.needsUpdate = S.extras.instanceColor.needsUpdate = true; S.extras.count = live;
    if (S.snap) { const R = S.snap; S.snap = null; photo(R); }          // (the train + everybody in it are where they are this frame)
    const nt = K.isNight(); S.bulbs.visible = nt || !far; S.bulbs.userData.tick(t, nt); S.sign.material.emissiveIntensity = nt ? 0.75 : 0.12; S.board.material.emissiveIntensity = nt ? 0.5 : 0.25;
    const P = S.people; if (!mine && !K.crowd(kit, Object.values(P))) return;
    const her = ctx.foot && ctx.foot.pos;
    if (P.izzy) { if (her) { _p.set(her.x, 0, her.z); S.group.worldToLocal(_p); if (Math.hypot(_p.x - BOOTH.x, _p.z - BOOTH.z) < 9 && P.izzy.lookAt) P.izzy.lookAt(_p.x, _p.z, 0.4); } P.izzy.update(dt, { talk: !!(ctx.dialogOpen && S.talking), wave: !!(mine && mine.waveT > 0) }); }
    if (!(mine && mine.party)) for (const i of [0, 1]) if (P["rider" + i]) P["rider" + i].update(dt, {});
}

// ── the ride ──
const hello = () => pick(L.izzyHello);
export async function talk() {
    if (S.talking || S.ride) return;
    S.talking = true;
    try {
        for (; ;) {
            const c = await choose(C.operator.name, hello(), [`Front seat · ${C.cost} coins`, `Back seat · ${C.cost} coins`, `The calm way · ${C.cost} coins`, "Who built this thing?", "Not now"], { emoji: "🎢", person: S.people.izzy });
            if (c === 3) { for (const l of L.izzyHistory) if (await dlgSay(C.operator.name, l, { person: S.people.izzy }) === -1) return; continue; }
            if (c < 0 || c > 2) return;
            if (!K.pay(C.cost)) { await dlgSay(C.operator.name, pick(L.izzyBroke), { person: S.people.izzy }); return; }
            if (ctx.pickup) ctx.pickup.paid("krechtzer", C.cost, { what: "your ride", from: C.operator.name, secs: 75 }); S.calm = c === 2; ride(c === 1 ? 6 : 0);
            return;
        }
    } finally { S.talking = false; }
}
/** She has paid: up the steps, wait for the train, sit, go. want = the seat she asked for (its row first, then any). */
export function ride(want = 0) {
    const F = ctx.foot.debug && ctx.foot.debug.F, me = ctx.foot.person;
    if (!me || !S.group) return false;
    const R = S.ride = { phase: "walk", t: 0, train: -1, seat: -1, want, s: 0, view: save3d.settings.cpView | 0, hands: 0, yaw: 0, pitch: 0, said: {}, waveT: 0, handsT: 0, r0: C.riders[0].seat, r1: C.riders[1].seat, party: false, from: me.obj.position.clone(), shake: 0, fov: 60, home: F.pos.clone(), camT: 0 };
    const ok = ctx.foot.script({
        noPickups: true,
        update: (dt, P) => step(R, dt, P || {}, me, F),
        camera: dt => camera(R, dt, me),
        abort: () => finish(R, me, F, true),
    });
    if (!ok) { S.ride = null; return false; }
    me.idleOn = false;            // (no nodding off in her seat)
    K.busy("wait"); K.how({ touch: "Tap ✕ to change your mind", pad: "{back} change your mind", keys: "Backspace: change your mind" });
    return true;
}
const local = (x, y, z, out) => out.set(x, y, z).applyMatrix4(S.group.matrixWorld);
const yawOf = () => { _e.setFromRotationMatrix(S.group.matrixWorld, "YXZ"); return _e.y; };
function walkTo(me, x, y, z, dt, speed = 2.6) {
    local(x, y, z, _p); const o = me.obj.position, dx = _p.x - o.x, dz = _p.z - o.z, d = Math.hypot(dx, dz), k = Math.min(1, speed * dt / Math.max(0.001, d));
    o.x += dx * k; o.z += dz * k; o.y += (_p.y - o.y) * Math.min(1, dt * 8);
    if (d > 0.08) me.face(_p.x, _p.z, dt, 10);
    me.update(dt, { walk: d > 0.08 ? speed : 0 });
    return d < 0.1;
}
const seatOrder = want => (want >= 4 ? [6, 7, 4, 5, 2, 3, 0, 1] : [0, 1, 2, 3, 4, 5, 6, 7]);
/** Mr. Blatt + Zissy take two seats nobody has. */
function regulars(R) { const rs = [2, 3, 4, 5].filter(q => q !== R.seat && seatFree(R.train, q)); R.r0 = rs[0]; R.r1 = rs[1]; R.party = !!(S.people.rider0 && S.people.rider1 && rs.length > 1); }
function seatFree(k, i) { return !K.taken(4000 + k * 8 + i); }
function step(R, dt, P, me, F) {
    R.t += dt; if (R.waveT > 0) R.waveT -= dt;
    const now = K.now("coaster"), T = track(), say = (who, txt) => K.say(who === "Lulu" ? me.obj : S.people[who === C.riders[0].name ? "rider0" : "rider1"] && S.people[who === C.riders[0].name ? "rider0" : "rider1"].obj, txt, 2.8);
    if (P.camera) { R.view = (R.view + 1) % 3; save3d.settings.cpView = R.view; R.snap = true; K.tone(660, 0.05, "square", 0.04); }
    if (R.phase === "walk") {
        const a = R.leg || 0;
        if (a === 0) { if (walkTo(me, GATE.x, 0, GATE.z, dt)) R.leg = 1; }
        else if (walkTo(me, GATE.x, 0.9, 14.6, dt, 2)) { R.phase = "wait"; R.t = 0; }
    } else if (R.phase === "wait") {
        me.obj.rotation.y += Math.atan2(Math.sin(yawOf() + Math.PI - me.obj.rotation.y), Math.cos(yawOf() + Math.PI - me.obj.rotation.y)) * Math.min(1, dt * 5);
        me.update(dt, {}); K.roof(true);                                       // (the station's roof: no rain in the picture till the train pulls out)
        if (P.back && R.t > 0.4) { finish(R, me, F); return false; }              // (she changed her mind: down the steps again)
        for (let k = 0; k < RIDE.trains; k++) {
            trainAt(k, now, _t);
            if (_t.in > RIDE.bars + 2.2 && _t.in < RIDE.dwell - 1.2) {
                const i = seatOrder(R.want).find(q => seatFree(k, q));
                if (i == null) continue;
                R.train = k; R.seat = i; R.trip = _t.trip; R.phase = "sit"; R.t = 0; me.obj.getWorldPosition(R.from); R.fq = me.obj.quaternion.clone();
                regulars(R);
                ctx.foot.pose(11, { prop: 4000 + k * 8 + i });
                K.busy("boarding");
                break;
            }
        }
        if (R.phase === "wait" && R.t > 1.2 && !R.said.wait) { R.said.wait = true; K.say(S.people.izzy && S.people.izzy.obj, pick(L.izzyWait)); }
        if (R.phase === "wait" && R.t > 1 && !R.hurried) {                          // (alone, the next train isn't kept from her)
            let w = 99; for (let k = 0; k < RIDE.trains; k++) { trainAt(k, now, _t); if (!_t.in) w = Math.min(w, T.time - _t.t); else if (_t.in <= RIDE.bars + 2.2) w = Math.min(w, 99); }
            if (w < 99 && w > T.time - T.tBrake + 1 && w < 30) { R.hurried = K.hurry("coaster", w - (T.time - T.tBrake + 1)); } else R.hurried = w < 99;
        }
    } else {
        trainAt(R.train, now, _t);
        const riding = _t.in <= 0 && _t.trip === R.trip, rt = _t.t;
        R.rt = riding ? rt : 0; K.roof(!riding);
        if (P.back && !riding && _t.in > RIDE.bars && !R.out) { finish(R, me, F); return false; }          // (till the bar comes down she can still get up)
        if (_t.in <= RIDE.bars && K.HER.at === "boarding") K.busy("coaster");
        if (riding) R.out = true;
        if ((R.out && !riding) || Math.abs(_t.trip - R.trip) > 3) { R.phase = "off"; finish(R, me, F); emit("coneypark:ride", { id: "krechtzer" }); return false; }
        const s = sAt(_t.t); R.s = s; seatWorld(s, R.seat, _sp, _sq);
        // she steps across and down into her seat, then she and the train are one
        const k = K.ease(R.t / 0.9);
        if (k < 1) { me.obj.position.lerpVectors(R.from, _sp, k); me.obj.position.y += Math.sin(k * Math.PI) * 0.35; me.obj.quaternion.slerpQuaternions(R.fq, _sq, k); }
        else { me.obj.position.copy(_sp); me.obj.quaternion.copy(_sq); if (riding) sway(s, R.seat, me.obj.position, me.obj.quaternion); if (R.phase === "sit") { R.phase = "ride"; me.obj.rotation.order = "XYZ"; } }
        if (!riding && !R.hurried2 && k >= 1 && _t.in > RIDE.bars + 2.5) { R.hurried2 = true; K.hurry("coaster", _t.in - RIDE.bars - 2.5); }
        if (_t.in > 0 && _t.in < RIDE.bars && !R.said.bar) { R.said.bar = true; K.tone(300, 0.08, "square", 0.08); K.noise(0.12, 0.14, 1600); rumble(0.4, 0.3, 90); K.say(S.people.izzy && S.people.izzy.obj, pick(L.izzyBar)); }
        const hold = riding && (input.interactHeld || input.handbrake || input.jumpHeld);
        R.hands += ((hold ? 1 : 0) - R.hands) * Math.min(1, dt * 9); if (hold) { R.handsT += dt; if (rt > T.tDrop && rt < T.tLow + 1) R.brave = true; }
        const up = R.hands > 0.4; if (up !== R.up || R.moved) { R.up = up; R.moved = false; ctx.foot.pose(11, { prop: (up ? 4068 : 4000) + R.train * 8 + R.seat }); }
        // two people in one seat (they sat down in the same second): one of them moves over
        if (!riding && k >= 1 && K.taken(4000 + R.train * 8 + R.seat)) { if (K.yields(K.sitter(4000 + R.train * 8 + R.seat))) { const i = seatOrder(R.want).find(q => seatFree(R.train, q)); if (i != null) { R.seat = i; R.phase = "sit"; R.t = 0; R.moved = true; R.from.copy(me.obj.position); R.fq = me.obj.quaternion.clone(); regulars(R); } } }
        me.update(dt, { sit: k > 0.5, cheer: up }); if (riding && me.bones && me.bones.Head) { R.head = (R.head || 0) + (S.turn * 0.55 - (R.head || 0)) * Math.min(1, dt * 5); me.bones.Head.rotateY(R.head); }          // (she looks where it goes)
        if (R.screamT > 0) R.screamT -= dt;
        if (P.honk && riding && !(R.screamT > 0.3)) scream(R, me, pick(L.scream));
        // the two regulars, a row away
        for (const i of [0, 1]) { const p = S.people["rider" + i], q = i ? R.r1 : R.r0; if (!p || !R.party) continue; if (K.taken(4000 + R.train * 8 + q)) { const f = [2, 3, 4, 5].find(j => j !== R.seat && j !== R.r0 && j !== R.r1 && seatFree(R.train, j)); if (f != null) { if (i) R.r1 = f; else R.r0 = f; } p.obj.visible = false; continue; } p.obj.visible = true; carMatrix(s, q >> 1, _m2); _m2.multiply(_m.makeTranslation(seatX(q), SEAT_Y + (i ? 0.26 : 0), -0.42)); _m2.decompose(p.obj.position, p.obj.quaternion, _p); if (riding) sway(s, q, p.obj.position, p.obj.quaternion); if (i) p.obj.scale.setScalar(0.78); p.update(dt, { sit: true, cheer: i === 1 && rt > T.tTop - 1 && rt < T.tBrake }); }
        if (riding) moments(R, rt, dt, me, say, T);
        if (R.t > 0.8) K.how(!riding && _t.in > RIDE.bars ? { touch: "Tap ✕ to change your mind", pad: "{back} change your mind", keys: "Backspace: change your mind" } : !riding ? { touch: "Drag to look around", pad: "Right stick: look around", keys: "Mouse: look around · C: another view" } : rt < T.tTop - 8 ? { touch: "Hold HANDS UP · tap SCREAM · tap VIEW", pad: "Hold {interact} hands up · {honk} scream · {camera} view", keys: "Hold Space: hands up · H: scream · C: view" } : R.howOff || "");
    }
    F.pos.set(R.home.x, 0, R.home.z);
    return true;
}
function scream(R, me, txt) { R.screamT = 0.8; K.say(me.obj, txt, 1.3); const f = 620 + Math.random() * 120; K.tone(f, 0.7, "sawtooth", 0.05, f * 1.5); K.tone(f * 1.5, 0.7, "triangle", 0.05, f * 1.9); }
const once = (R, id, on, fn) => { if (on && !R.said[id]) { R.said[id] = true; fn(); } };
function moments(R, rt, dt, me, say, T) {
    const v = T.V[Math.min(T.N - 1, Math.floor(R.s / T.ds))], lift = rt > T.tLift && rt < T.tTop, wild = rt > T.tDrop - 1.2 && rt < T.tBrake;
    // the clicking climb: one tooth of the chain every 40 cm, a groan now and then
    if (lift && R.s > S.clickAt + 0.42 || R.s < S.clickAt - 5) { S.clickAt = R.s; if (lift) { K.tone(170 + (R.s % 3) * 14, 0.035, "square", 0.05); K.noise(0.03, 0.07, 2400); rumble(0.12, 0.25, 30); } }
    if (ctx.time > S.creakAt) { S.creakAt = ctx.time + 1.1 + Math.random() * 2.2; const f = 95 + Math.random() * 60; K.tone(f * 1.5, 0.5, "sawtooth", 0.022, f); }
    K.rush(rt > T.tTop && rt < T.time - 3 ? K.clamp((v - 3) / 11, 0, 1) : 0, 300 + v * 55);
    R.shake = S.calm || K.calm() ? 0 : wild ? K.clamp(v / 16, 0, 1) : lift ? 0.12 : 0.05;
    if (wild && (R.rumT = (R.rumT || 0) - dt) <= 0) { R.rumT = 0.16; rumble(0.15 + 0.5 * v / 16, 0.3 + 0.4 * v / 16, 170); }
    once(R, "l1", rt > T.tLift + 3, () => say(...pickFrom(R, L.lift))); once(R, "l2", rt > T.tLift + 9.5, () => say(...pickFrom(R, L.lift))); once(R, "l3", rt > T.tLift + 16, () => say(...pickFrom(R, L.lift)));
    once(R, "top", rt > T.tTop - 1, () => say(...pickFrom(R, L.top)));
    once(R, "drop", rt > T.tDrop - 0.1, () => scream(R, me, pick(L.drop)));
    once(R, "photo", rt > T.tDrop + 0.55, () => { S.snap = R; });
    once(R, "hops", rt > T.tLow + 5.5, () => say(...pickFrom(R, L.hops)));
    once(R, "brk", rt > T.tBrake + 0.3, () => { K.noise(0.7, 0.16, 2600); rumble(0.7, 0.4, 350); say(...pickFrom(R, L.brakes)); });
}
/** A line of someone who's really aboard, not the last one heard. */
function pickFrom(R, list) { const l = list.filter(x => x !== S.lastLine && (x[0] === "Lulu" || R.party)); return S.lastLine = pick(l.length ? l : list); }

// ── the picture at the drop: one extra render, straight into the board's own texture (nothing read back) ──
const _cc = new THREE.Color();
const CAM = new THREE.PerspectiveCamera(36, 2.2 / 1.4, 0.1, 3000);
// (that moment is over: a picture that went with the graphics can't be taken again. The board shows none, and nobody pays for an empty one)
whenBack(() => { if (!S.shot) return; if (S.print) { S.print.removeFromParent(); S.print.geometry.dispose(); S.print.material.dispose(); S.print = null; } S.shot.dispose(); S.shot = S.photo = null; });
function photo(R) {
    K.tone(2400, 0.05, "square", 0.05); K.noise(0.05, 0.12, 5000);
    if (!S.shot) { S.shot = new THREE.WebGLRenderTarget(440, 280, { samples: 0 }); S.shot.texture.colorSpace = THREE.LinearSRGBColorSpace; }
    seatWorld(R.s, R.seat, _sp, _sq); const f = _p.set(0, 0, 1).applyQuaternion(_sq); const x = _x.set(1, 0, 0).applyQuaternion(_sq), u = _y.set(0, 1, 0).applyQuaternion(_sq);
    const front = R.seat < 2; CAM.fov = front ? 36 : 56; CAM.updateProjectionMatrix();          // (a row back, the seat in front is in the way: closer, wider)
    CAM.position.copy(_sp).addScaledVector(f, front ? 3.1 : 1.75).addScaledVector(u, 1.75).addScaledVector(x, seatX(R.seat) > 0 ? -0.5 : 0.5); CAM.up.copy(u); CAM.lookAt(_look.copy(_sp).addScaledVector(u, 1.0).addScaledVector(x, -seatX(R.seat) * 0.6)); CAM.updateMatrixWorld();
    // the flash: the sky's own light turned up (and white) for this one picture — no lamp added, nothing recompiled
    const lamps = [], fl = K.isNight() ? 3.1 : 2.6; ctx.scene.traverse(o => { if (o.isHemisphereLight || o.isAmbientLight) lamps.push([o, o.intensity, o.color.getHex(), o.groundColor ? o.groundColor.getHex() : 0]); });
    for (const [o] of lamps) { o.intensity = fl / lamps.length; o.color.set("#FFFFFF"); if (o.groundColor) o.groundColor.set("#C9C2D8"); }
    const r = ctx.renderer, old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, a0 = r.getClearAlpha(); r.getClearColor(_cc);
    r.info.render.frame++;          // (three uploads instances once a "frame": this picture is one of its own)
    try { r.setClearColor(K.isNight() ? "#1B2250" : "#8CC4F0", 1); r.shadowMap.autoUpdate = false; r.setRenderTarget(S.shot); (ctx.rawRender || r.render.bind(r))(ctx.scene, CAM); } catch (e) { console.error("[coneypark] photo", e); } finally { r.setRenderTarget(old); r.setClearColor(_cc, a0); r.shadowMap.autoUpdate = auto; for (const [o, i, c, gr] of lamps) { o.intensity = i; o.color.setHex(c); if (o.groundColor) o.groundColor.setHex(gr); } }
    S.photo = { hands: R.hands > 0.4, at: ctx.time };
    if (S.board && !S.print) { S.print = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.28), new THREE.MeshBasicMaterial({ map: S.shot.texture })); S.print.position.copy(S.board.position); S.print.position.z += 0.012; S.print.material.color.setScalar(1.3); S.group.add(S.print); }
}
function finish(R, me, F, cut = false) { K.roof(false);
    if (R.done) return; R.done = true; me.idleOn = true; if (ctx.pickup) ctx.pickup.done("krechtzer");
    K.rushOff(); ctx.foot.pose(0); K.busy(""); S.ride = null; me.obj.rotation.order = "XYZ";
    local(R.out ? OUTG.x : GATE.x, 0, OUTG.z + 1.2, _p); const y = yawOf();
    me.obj.quaternion.identity(); me.obj.rotation.set(0, y, 0);
    if (!cut) { me.obj.position.set(_p.x, 0, _p.z); F.pos.set(_p.x, 0, _p.z); if (F.h != null) F.h = y; if (ctx.cam.free) ctx.cam.free.reset(R.out ? y - 2.5 : y + Math.PI); ctx.cam.snap(); } else me.obj.position.y = 0;
    for (const i of [0, 1]) { const p = S.people["rider" + i]; if (p) { p.obj.visible = true; p.obj.quaternion.identity(); p.obj.position.set(p.home.x, p.home.y, p.home.z); p.obj.rotation.set(0, p.home.ry, 0); p.obj.scale.setScalar(i ? 0.78 : 1); } }
    if (R.out) { S.rides = (S.rides || 0) + 1; K.say(S.people.izzy && S.people.izzy.obj, pick(L.izzyBack), 3); if (S.onRide) S.onRide(R); }
}
export const onRide = fn => { S.onRide = fn; };

// ── the cameras: her own eyes · a camera on the nose looking back at her · the outside (the best spot for each stretch) ──
const SPOTS = [      // [from second-mark, x, y, z] in the ride's frame (picked by the clock: each one looks at the train)
    ["start", 16, 2.6, 21], ["far", 47, 5, 12], ["lift", 24, 11, -25], ["mid", -4, 21, -28], ["high", -46, 25, 14], ["drop", -24, 3.4, 23], ["turn", 44, 9, 10], ["back", 4, 8.5, -20], ["low", -44, 7, 14], ["end", -16, 3.6, 22],
];
function camera(R, dt, me) {
    const cam = ctx.camera, tall = cam.aspect < 1, T = track();
    if (R.phase === "walk" || R.phase === "wait") { local(GATE.x + 5.5, 3.6, 21.5, _pos); local(GATE.x - 1.5, 1.6, 12.6, _look); ctx.cam.cinematic(_pos, _look, dt, 2.5, tall ? 66 : 50); return true; }
    const calm = S.calm || K.calm(), rt = R.rt || 0;
    R.yaw = K.clamp(R.yaw + (input.lookDX || 0) - (input.lookX || 0) * dt * 2.2, -2.2, 2.2); R.pitch = K.clamp(R.pitch + (input.lookDY || 0) - (input.lookY || 0) * dt * 1.6, -0.9, 0.9);
    if (!input.lookDrag && Math.abs(input.lookX || 0) + Math.abs(input.lookY || 0) < 0.1) { R.yaw *= 1 - Math.min(1, dt * 0.9); R.pitch *= 1 - Math.min(1, dt * 0.9); }
    const v = T.V[Math.min(T.N - 1, Math.floor(R.s / T.ds))];
    let fov = tall ? 78 : 64;
    if (R.view === 2) {
        const m = rt <= 0 ? 0 : rt < T.tLift - 6 ? 0 : rt < T.tLift + 1 ? 1 : rt < T.tLift + 10 ? 2 : rt < T.tTop - 3 ? 3 : rt < T.tDrop + 0.2 ? 4 : rt < T.tLow + 2 ? 5 : rt < T.tLow + 5 ? 6 : rt < T.tLow + 12 ? 7 : rt < T.tBrake - 1 ? 8 : 9, sp = SPOTS[m];
        local(sp[1], sp[2], sp[3], _pos); _look.copy(me.obj.position); _look.y += 0.8;
        if (R.spot !== m || R.snap) { R.spot = m; R.look = (R.look || new THREE.Vector3()).copy(_look); }
        R.look.lerp(_look, Math.min(1, dt * 7));
        cam.up.set(0, 1, 0); cam.position.copy(_pos); cam.lookAt(R.look); const d = _pos.distanceTo(_look); fov = K.clamp(2 * Math.atan((tall ? 9.5 : 6.2) / d) * 57.3, 16, 70);
    } else {
        // _sp / _sq: her seat (step() left them there this frame)
        const f = _z.set(0, 0, 1).applyQuaternion(_sq), u = _up.set(0, 1, 0).applyQuaternion(_sq), x = _x.set(1, 0, 0).applyQuaternion(_sq);
        if (R.view === 1) { _pos.copy(_sp).addScaledVector(f, 2.0).addScaledVector(u, 1.62).addScaledVector(x, seatX(R.seat) > 0 ? -0.75 : 0.75); _look.copy(_sp).addScaledVector(u, 1.02).addScaledVector(f, -0.6); fov = tall ? 74 : 56; }
        else {
            _pos.copy(_sp).addScaledVector(u, 1.5).addScaledVector(f, 0.3).addScaledVector(x, -seatX(R.seat) * 0.6);
            placeAt(R.s + (1.5 - (R.seat >> 1)) * RIDE.gap + (calm ? 13 : 8.5), _Q); local(_Q.p[0], _Q.p[1] + 1.35, _Q.p[2], _look);
            // (where the rail goes, softened by where she's facing; the player's own look on top)
            _y.copy(_look).sub(_pos).normalize().lerp(f, calm ? 0.2 : 0.4).normalize();
            _q2.setFromAxisAngle(calm ? _look.set(0, 1, 0) : u, R.yaw); _y.applyQuaternion(_q2); _y.addScaledVector(u, -R.pitch).normalize(); _look.copy(_pos).addScaledVector(_y, 10);
        }
        if (calm) cam.up.set(0, 1, 0); else cam.up.copy(u).lerp(_y.set(0, 1, 0), 0.25).normalize();
        if (R.shake > 0) { const a = ctx.time * 31, k = R.shake * 0.028; _pos.x += Math.sin(a) * k * 0.6; _pos.y += Math.sin(a * 1.37 + 1) * k; }
        // calm: the lens follows the seat but its aim is eased (no jerks); else it's bolted on
        if (!R.aim || R.snap) R.aim = _look.clone().sub(_pos); else R.aim.lerp(_look.sub(_pos), Math.min(1, dt * (calm ? 4.5 : 16)));
        cam.position.copy(_pos); cam.lookAt(_look.copy(_pos).add(R.aim));
        if (!calm) fov += K.clamp((v - 7) * 0.9, 0, 9);
    }
    if (R.snap) cam.fov = fov;
    R.snap = false;
    cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
    ctx.cam.snap();
    return true;
}

/** Her picture on the board, up close. */
export function lookPhoto() {
    const me = ctx.foot.person, F = ctx.foot.debug.F; if (!me) return;
    let t = 0, got = false; const buy = !!S.photo && canPrint();
    const ok = ctx.foot.script({
        update(dt, P) { t += dt; if (!walkTo(me, BOARD.x - 1.9, 0, BOARD.z + 1.9, dt)) { /* a step aside */ } else me.face(_p.copy(S.board.position).applyMatrix4(S.group.matrixWorld).x, _p.z, dt, 6); F.pos.set(me.obj.position.x, 0, me.obj.position.z); if (buy && S.shot && !got && t > 0.8 && (P.interact || P.confirm)) {
            if (K.coins() < C.photo) { K.say(me.obj, pick(L.printBroke)); return true; }
            got = makePrint(S.shot) && K.pay(C.photo); if (got) { K.noise(0.18, 0.1, 3200); K.sfxWin(false); K.say(me.obj, pick(L.printGot), 3); K.busy("photo2"); K.how({ touch: "Tap ✕ to step away", pad: "{back} step away", keys: "Backspace: step away" }); }
            return true;
        }
        if (t > 0.5 && (P.back || ((!buy || got) && (P.interact || P.confirm)) || Math.hypot(input.moveX, input.moveY) > 0.5)) { K.busy(""); K.say(me.obj, S.photo ? S.photo.hands ? pick(["Look at my hands! So brave!", "That's going on the fridge."]) : pick(["Is that my face? That's my FACE?", "I look like I saw the bill."]) : "Somebody has to be first."); return false; } return true; },
        camera(dt) { const tall = ctx.camera.aspect < 1; local(BOARD.x - (tall ? 0 : 0.35), 2.2, BOARD.z + (tall ? 7.6 : 4.0), _pos); local(BOARD.x - (tall ? 0 : 0.35), 2.12 + (tall ? 0 : 0.12), BOARD.z + 0.9, _look); ctx.cam.cinematic(_pos, _look, dt, 4, 50); return true; },
        abort() { K.busy(""); },
    });
    if (ok) { K.busy(buy ? "photo" : "photo2"); K.how(buy ? { touch: `PRINT IT · ${C.photo} coins, for your wall`, pad: `{interact} a print for your wall · ${C.photo} coins · {back} step away`, keys: `E: a print for your wall · ${C.photo} coins · Backspace: step away` } : { touch: "Tap ✕ to step away", pad: "{back} step away", keys: "Backspace: step away" }); }
}
/** Colliders (the deck's front, the booth, the board): [x, z, r]. */
export const solids = [...Array(14)].map((_, i) => [-13 + i * 2, 13.6, 1.5]);
export const actions = [
    { id: "krechtzer", x: GATE.x + 1.6, z: 19.4, r: 3.4, short: "RIDE", label: () => `RIDE ${C.name} · ${C.cost} coins`, act: talk },
    { id: "krechtzerPhoto", x: BOARD.x, z: BOARD.z + 2.2, r: 1.9, short: "LOOK", label: () => (S.photo ? "LOOK AT YOUR PHOTO" : "LOOK AT THE BOARD"), act: lookPhoto },
];
export function dispose() {
    if (S.ride && ctx.foot && ctx.foot.person) finish(S.ride, ctx.foot.person, ctx.foot.debug.F, true);
    if (S.unseat) S.unseat();
    if (S.shot) S.shot.dispose();
    Object.assign(S, { group: null, planks: null, far: null, thin: null, trains: null, bars: null, extras: null, people: {}, photo: null, print: null, shot: null, board: null, bulbs: null, unseat: null });
}
export const debug = { S, track, GATE };
