// features/fivemin/minivan.js — 5.6 INSIDE HIS CAR (chapter 5, docs/next/five/trail.md), state "smRide". From above (above.js) one sees where he drives; here one sees him.
//   need() · ride({ wrote, own, crossed, quit }) → a promise of { u }: how far he is. It begins and ends in black. quit(): somebody left the story in the middle of it.
// Nobody says anything. He drives over what lies there, and it rings: the road, the coins and the light are 5.5's (sheet.js, shore.js), his way is everybody's (line.js).
// The car: x to his left, y up, z ahead, the middle of the car on 0. He sits in it as he is, half a metre off the ground.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as P from "./props.js";
import * as X from "./sound.js";
import * as FOLK from "./people.js";
import { models } from "../../models.js";
import { Guest } from "./wedding.js";
import { fade } from "./stage.js";
import * as THUMBS from "./thumbs.js";
import { waits } from "./waits.js";
import { Gold, makeSheet } from "./sheet.js";
import { makeShore } from "./shore.js";
import { lines } from "./holdset.js";
import { road } from "./line.js";
import { note, read } from "./wrote.js";
import { HIGH, LOW, ringing } from "./coinnotes.js";
const V3 = THREE.Vector3, PI = Math.PI, sin = Math.sin, cos = Math.cos, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** lane: where he drives while he isn't looking (where something is written: over the first of it; he's dozing) · doze, slow: how fast, asleep and staring (m/s) · fast: no faster than that along the line · wide: so far to the side a coin still rings (m) · beat: never two of them nearer than that (s) */
export const RIDE = { lane: -3.5, doze: 3.4, slow: 0.7, least: 2.6, fast: 8.5, wide: 2.4, beat: 0.084 };
if (!X.NEEDS.minivan.includes("coin")) X.NEEDS.minivan.push("coin");
let N = null; export const now = () => N;
export const need = () => { X.load("minivan"); return FOLK.ready("gent"); };

// ───────────── HIM ─────────────
// No name. A white shirt since this morning, his sleeves up, his tie over his shoulder.
const WHEEL = { y: 0.775, z: 0.385, r: 0.172, tip: 0.46 }, SEAT = { x: 0.38, y: 0.26, z: 0 };
/** A place on the rim: a = how far round from the top (rad; plus: to his right) */
const rim = (a, out = 0) => { const r = WHEEL.r + out; return [-sin(a) * r, WHEEL.y + cos(a) * r * cos(WHEEL.tip), WHEEL.z + cos(a) * r * sin(WHEEL.tip)]; };
const held = (g, a) => { const [x, y, z] = rim(a, 0.012); return { h: [x, y - 0.022, z - 0.034], e: [g, -0.9, -0.3], f: [-0.40 * g, 0.62, 0.68], p: [-0.30 * g, -0.55, 0.78], g: 0.80, th: 0.6 }; };
const SIT = { sit: true, hips: [0, -0.270, -0.020], spine: [-0.03, 0, 0], chest: [0.05, 0, 0], neck: [0.03, 0, 0], head: [-0.07, 0, 0], fL: [0.090, 0.05, 0.470, 0.10, -0.15], fR: [-0.075, 0.05, 0.500, -0.06, -0.20] };
const TWO = { ...SIT, L: held(1, -1.25), R: held(-1, 1.25), live(S, t, p) { steer(S, p); } };
/** both hands go round with the wheel, and he leans into it a little */
const steer = (S, p, left = 1, right = 1) => { const a = p.steer || 0; if (left) S.L = held(1, -1.25 - a); if (right) S.R = held(-1, 1.25 - a); S.chest[2] -= 0.05 * a; S.spine[2] -= 0.04 * a; S.head[2] += 0.07 * a; S.head[1] += 0.10 * a; };
const shake = (S, t, k) => { const q = Math.max(0, sin(t * 17)) * (0.55 + 0.45 * sin(t * 2.3)); S.chest[0] += 0.035 * k * q; S.spine[0] += 0.018 * k * q; S.head[0] -= 0.040 * k * q; S.hips[1] += 0.004 * k * q; };
const HIM = {
    name: "His", still: "doze", seat: "doze", mood: "gone", eager: 1.1, step: { stride: 0.7, lift: 0.04, bob: 0, sway: 0, roll: 0 }, style: { d: "#2c3347", hair: "#4a2f1e", skin: "#fdeadd" },
    moods: {
        gone: { heavy: 0.92, sad: 0.35, frown: 0.18, head: [0.04, 0, 0] }, start: { wide: 0.9, browL: 0.8, browR: 0.8, open: 0.18, head: [-0.03, 0, 0] }, asks: { wide: 0.45, browL: 0.95, browR: 0.30, sad: 0.25, open: 0.12, head: [0.02, 0, 0.04] }, sees: { wide: 0.65, browL: 0.7, browR: 0.7, sad: 0.35, open: 0.30, smile: 0.15 },
        smile: { smile: 0.80, browL: 0.6, browR: 0.6, squint: 0.15, sad: 0.2 }, laugh: { laugh: 0.85, browL: 0.7, browR: 0.7, squint: 0.35 }, loud: { laugh: 1, browL: 0.8, browR: 0.8, squint: 0.55, blink: 0.25, head: [-0.10, 0, 0.03] },
    },
    poses: {
        // his cheek in his hand, the elbow on the door
        doze: { ...SIT, hips: [0.030, -0.285, 0.020], turn: [0, 0.05, -0.05], spine: [0.10, 0, -0.08], chest: [0.14, 0.04, -0.07], neck: [0.06, 0, -0.08], head: [0.02, -0.20, -0.16], L: { in: "head", h: [0.176, 1.432, 0.066], e: [0.75, -1, 0.15], f: [-0.14, 0.96, 0.05], p: [-0.94, -0.10, 0.22], g: 0.42, th: 0.2 }, R: held(-1, 1.9), live(S, t) { const q = 0.5 + 0.5 * sin(t * 0.9); S.head[0] += 0.045 * q; S.chest[0] += 0.015 * q; } },
        // both hands, bolt upright
        up: { ...TWO, spine: [0.02, 0, 0], chest: [0.02, 0, 0], neck: [0.05, 0, 0], head: [-0.06, 0, 0] },
        peer: { ...TWO, hips: [0, -0.268, 0.030], spine: [0.10, 0, 0], chest: [0.08, 0, 0], neck: [0.08, 0, 0], head: [-0.16, 0, 0] },
        // who was that? One arm over the other seat
        back: { ...SIT, turn: [0, -0.16, 0], spine: [-0.02, -0.34, 0.03], chest: [-0.02, -0.44, 0.04], neck: [0, -0.24, 0], head: [0.04, -0.12, 0.04], L: held(1, -0.9), R: { h: [-0.470, 1.010, -0.130], e: [-1, -0.7, 0.4], f: [-0.55, -0.10, -0.80], p: [-0.10, -0.98, 0.05], g: 0.25 }, live(S, t, p) { S.L = held(1, -0.9 - (p.steer || 0)); } },
        drive: TWO,
        laugh: { ...TWO, spine: [-0.02, 0, 0], chest: [0.02, 0, 0], head: [-0.07, 0, 0.03], live(S, t, p) { steer(S, p); shake(S, t, 1); } },
        loud: { ...TWO, spine: [-0.06, 0, 0], chest: [-0.05, 0, 0], neck: [-0.05, 0, 0], head: [-0.16, 0, 0.05], live(S, t, p) { steer(S, p); shake(S, t, 1.9); S.head[2] += 0.05 * sin(t * 2.1); } },
    },
};
const NOT = ["rolled", "vest", "jacket", "bowtie", "tie", "apron", "accordion", "fedora", "long", "shirt"];
/** a band along points of the world, w wide, a little thick: [[x, y, z, width], …]; side: which way its width goes at each */
function band(L, side, thick = 0.006) {
    const p = [], ix = [], n = L.length, a = new V3(), s = new V3(), q = new V3(), o = new V3(); for (let i = 0; i < n; i++) { const [x, y, z, w] = L[i], A_ = L[Math.max(0, i - 1)], B = L[Math.min(n - 1, i + 1)]; a.set(B[0] - A_[0], B[1] - A_[1], B[2] - A_[2]).normalize(); s.set(...side[i]).addScaledVector(a, -s.dot(a)).normalize(); q.crossVectors(s, a).multiplyScalar(thick / 2); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { o.set(x, y, z).addScaledVector(s, u * w / 2).addScaledVector(q, v); p.push(o.x, o.y, o.z); } }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) { const m = i * 4 + k, r = i * 4 + (k + 1) % 4; ix.push(m, r, m + 4, r, r + 4, m + 4); } ix.push(0, 2, 1, 0, 3, 2); const e = (n - 1) * 4; ix.push(e, e + 1, e + 2, e, e + 2, e + 3); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
}
function him(S) {
    const p = new Guest(models.fiveMen, HIM); p.wear({ ...Object.fromEntries(NOT.map(k => [k, false])), rolled: true, collar: true, trousers: true, laced: true, short: true, kippah: true, beard: true }); p.obj.scale.set(0.97, 1, 0.97); p.obj.position.set(SEAT.x, SEAT.y, SEAT.z); p.still_ = true;
    // the tie: down his front a hand's breadth, and then up over his right shoulder
    const c = p.at0.chest, L = [[-0.004, 1.292, 0.136, 0.022], [-0.010, 1.262, 0.152, 0.030], [-0.034, 1.258, 0.152, 0.040], [-0.072, 1.292, 0.128, 0.050], [-0.106, 1.334, 0.080, 0.058], [-0.128, 1.352, 0.020, 0.064], [-0.140, 1.342, -0.044, 0.070], [-0.146, 1.298, -0.100, 0.076], [-0.146, 1.225, -0.140, 0.080], [-0.142, 1.150, -0.160, 0.078], [-0.140, 1.112, -0.166, 0.010]].map(([x, y, z, w]) => [x - c.x, y - c.y, z - c.z, w]), side = [[1, 0, 0], [1, -0.2, 0], [0.5, 1, 0], [0.8, 0.8, 0.3], [1, 0.4, 0.3], [1, 0.2, 0], [1, 0.2, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0]];
    const tie = P.fuse([[band(L, side), "#a83246"], [new THREE.SphereGeometry(0.019, 8, 6).scale(1, 1.15, 0.75).translate(-0.002 - c.x, 1.302 - c.y, 0.134 - c.z), "#97293c"]], { roughness: 0.55, side: THREE.DoubleSide }); S.set.own(tie.geometry, tie.material); p.socket("chest").add(tie); return p;
}

// ───────────── HIS CAR ─────────────
const rod = (a, b, w, d, seg = 1) => { const A_ = new V3(...a), B = new V3(...b), g = new THREE.BoxGeometry(w, A_.distanceTo(B), d, 1, seg, 1), m = new THREE.Matrix4().lookAt(A_, B, new V3(1, 0, 0.001)); g.rotateX(PI / 2); g.applyMatrix4(m); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g; };
/** a box with soft edges: what's upholstered */
const soft = (w, h, d, r = 0.05, n = 3) => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, PI * 1.5); s.absarc(x, -y, r, PI * 1.5, PI * 2); const b = Math.min(r * 0.8, d * 0.45), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.7, bevelOffset: -b * 0.7, bevelSegments: n, curveSegments: 5 }); g.translate(0, 0, -d / 2 + b); return g; };
/** a profile [[z, y], …] along the whole width of the car */
const across = (L, w, r = 0.02) => { const s = new THREE.Shape(L.map(([z, y]) => new THREE.Vector2(-z, y))), g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 2 }); g.translate(0, 0, -(w - 2 * r) / 2); g.rotateY(PI / 2); return g; };
const mv = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
function car(S) {
    const g = new THREE.Group(), own = m => { m.traverse(o => { if (o.isMesh) { S.set.own(o.geometry, o.material); o.frustumCulled = false; } }); return m; }, add = (m, to = g) => { to.add(own(m)); return m; }; g.name = "smVan"; S.set.scene.add(g);
    const DASH = "#2b2f38", TRIM = "#3a3f4a", CLOTH = "#4b5160", LIGHT = "#6b6a6c", BODY = "#3f6f9a", hard = [], cloth = [], H = (q, c) => hard.push([q, c]), C = (q, c) => cloth.push([q, c]);
    // the dashboard, the hood before it, the floor
    H(across([[0.66, 0.78], [0.62, 0.98], [0.70, 1.075], [1.02, 1.105], [1.24, 1.06], [1.26, 0.60], [0.86, 0.60]], 1.60), DASH); H(mv(across([[0.585, 1.06], [0.60, 1.135], [0.68, 1.175], [0.86, 1.135], [0.92, 1.08], [0.70, 1.05]], 0.44), SEAT.x, 0, 0), "#23262e"); H(mv(new THREE.BoxGeometry(1.7, 0.10, 4.2), 0, 0.33, -0.9), "#23252b"); H(mv(new THREE.BoxGeometry(0.26, 0.10, 0.10), 0, 0.985, 0.635, -0.2), "#15171c"); H(mv(soft(1.66, 0.10, 0.95, 0.04), 0, 1.02, 1.72, 0.10), BODY);
    // the console between the seats, a holder with room for two
    H(mv(soft(0.23, 0.24, 0.62, 0.04), 0, 0.66, 0.28), TRIM); H(mv(new THREE.TorusGeometry(0.045, 0.008, 6, 18), 0.035, 0.785, 0.40, PI / 2), "#14161a"); H(mv(new THREE.TorusGeometry(0.045, 0.008, 6, 18), -0.045, 0.785, 0.24, PI / 2), "#14161a");
    // the doors up to the glass, the posts, the roof
    for (const s of [1, -1]) { H(mv(soft(0.09, 0.62, 3.2, 0.03), s * 0.83, 0.80, -0.75), TRIM); H(mv(soft(0.15, 0.05, 1.25, 0.02), s * 0.80, 1.085, 0.05), "#2a2d35"); H(mv(soft(0.14, 0.06, 0.50, 0.02), s * 0.75, 0.93, 0.10), "#2a2d35"); for (const [a, b, w, d] of [[[0.80, 1.08, 1.02], [0.66, 1.79, 0.36], 0.07, 0.10], [[0.83, 1.08, -0.62], [0.68, 1.81, -0.58], 0.05, 0.12], [[0.83, 1.08, -1.62], [0.68, 1.80, -1.58], 0.05, 0.13], [[0.83, 1.05, -2.42], [0.66, 1.78, -2.22], 0.07, 0.16], [[0.665, 1.80, 0.36], [0.665, 1.80, -2.25], 0.07, 0.07]]) H(rod([a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], w, d), LIGHT); }
    // (and a window in the roof: the stars come along)
    for (const [w, d, x, z] of [[1.38, 0.34, 0, 0.21], [1.38, 0.34, 0, -2.12], [1.38, 0.07, 0, -0.92], [0.20, 2.0, 0.59, -0.95], [0.20, 2.0, -0.59, -0.95]]) H(mv(new THREE.BoxGeometry(w, 0.04, d), x, 1.845, z), "#8b8a8c"); H(rod([0.66, 1.80, 0.37], [-0.66, 1.80, 0.37], 0.10, 0.06), LIGHT); H(rod([0.66, 1.78, -2.24], [-0.66, 1.78, -2.24], 0.10, 0.08), LIGHT); H(mv(soft(1.62, 0.42, 0.10, 0.04), 0, 0.88, -2.42), TRIM); for (const x of [0.38, -0.38]) H(mv(soft(0.44, 0.17, 0.02, 0.03), x, 1.790, 0.24, 1.42), "#97948f"); H(mv(new THREE.CylinderGeometry(0.010, 0.010, 0.10, 6), 0, 1.755, 0.42), "#23262e"); H(mv(soft(0.25, 0.075, 0.03, 0.03), 0, 1.695, 0.41, 0.12, 0.18), "#23262e");
    // two seats in front, the bench behind them
    for (const x of [SEAT.x, -SEAT.x]) { C(mv(soft(0.50, 0.16, 0.54, 0.06), x, 0.56, 0.06, -0.10), CLOTH); C(mv(soft(0.48, 0.64, 0.15, 0.07), x, 0.95, -0.295, -0.16), CLOTH); C(mv(soft(0.27, 0.17, 0.10, 0.05), x, 1.365, -0.375, -0.10), CLOTH); for (const s of [0.06, -0.06]) H(mv(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 6), x + s, 1.265, -0.365), "#9aa0a8"); }
    C(mv(soft(1.50, 0.18, 0.52, 0.07), 0, 0.60, -1.28), "#434957"); C(mv(soft(1.50, 0.62, 0.15, 0.07), 0, 0.96, -1.62, -0.18), "#434957");
    // and on it the two that are always in it: a red one and a blue one, with belts; a duck stayed behind, and half a cracker
    [[0.40, "#b8433c", "#e9dcc4"], [-0.40, "#3f78a8", "#ead9b8"]].forEach(([x, c, inn], i) => {
        C(mv(soft(0.44, 0.20, 0.42, 0.07), x, 0.76, -1.24, -0.08), c); C(mv(soft(0.42, 0.62, 0.12, 0.09), x, 1.08, -1.46, -0.20), c); C(mv(soft(0.29, 0.50, 0.05, 0.08), x, 1.06, -1.385, -0.20), inn); C(mv(soft(0.30, 0.05, 0.30, 0.06), x, 0.862, -1.20, -0.06), inn);
        for (const s of [1, -1]) { C(mv(soft(0.075, 0.25, 0.24, 0.03), x + s * 0.205, 1.275, -1.40, -0.16, s * -0.10), c); C(mv(soft(0.06, 0.14, 0.36, 0.025), x + s * 0.215, 0.90, -1.24), c); H(rod([x + s * 0.060, 1.23, -1.385], [x + s * 0.030, 0.93, -1.245], 0.030, 0.008), "#1d1f25"); } H(mv(soft(0.055, 0.045, 0.02, 0.01), x, 0.925, -1.235), "#d5342c"); void i;
    });
    const duck = [[mv(new THREE.SphereGeometry(0.060, 12, 9).scale(1, 0.85, 1.2), 0, 0, 0), "#f2c12e"], [mv(new THREE.SphereGeometry(0.043, 12, 9), 0, 0.066, 0.036), "#f2c12e"], [mv(new THREE.ConeGeometry(0.018, 0.036, 8).scale(1.3, 1, 0.7), 0, 0.060, 0.086, PI / 2), "#ea7a22"], [mv(new THREE.SphereGeometry(0.0065, 6, 5), 0.021, 0.080, 0.070), "#141414"], [mv(new THREE.SphereGeometry(0.0065, 6, 5), -0.021, 0.080, 0.070), "#141414"]]; for (const [q, c] of duck) H(mv(q, -0.40, 0.935, -1.20, 0, 0.45, 0.12), c);
    add(P.fuse(hard, { roughness: 0.62 })); add(P.fuse(cloth, { roughness: 0.95 }));
    // the wheel
    const wheel = new THREE.Group(); wheel.position.set(SEAT.x, SEAT.y + WHEEL.y, SEAT.z + WHEEL.z); wheel.rotation.x = WHEEL.tip; g.add(wheel); const turn = new THREE.Group(); wheel.add(turn); add(P.fuse([[new THREE.TorusGeometry(WHEEL.r, 0.0155, 9, 36), "#1b1d22"], [mv(soft(0.13, 0.10, 0.05, 0.03), 0, -0.006, 0.030), "#2a2d35"], [mv(soft(0.36, 0.028, 0.018, 0.012), 0, 0.004, 0.022), "#2a2d35"], [mv(soft(0.030, 0.17, 0.018, 0.012), 0, -0.095, 0.022), "#2a2d35"]], { roughness: 0.55 }), turn);
    // coffee since this afternoon
    const cup = new THREE.Group(); cup.position.set(0.035, 0.745, 0.40); g.add(cup); add(P.fuse([[mv(new THREE.CylinderGeometry(0.041, 0.030, 0.120, 18), 0, 0.060), "#e9e3d6"], [mv(new THREE.CylinderGeometry(0.0425, 0.036, 0.050, 18), 0, 0.066), "#9a6b43"], [mv(new THREE.CylinderGeometry(0.041, 0.044, 0.012, 18), 0, 0.126), "#2b2b2f"], [mv(new THREE.CylinderGeometry(0.036, 0.038, 0.008, 18), 0, 0.134), "#2b2b2f"]], { roughness: 0.7 }), cup);
    // the instruments: two small dials and a clock, they light his shirt from below
    const lit = (w, h, c, k, x, y, z, rx) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }))); m.position.set(x, y, z); m.rotation.set(rx, PI, 0); return m; }; lit(0.30, 0.055, "#7fd3e8", 0.55, SEAT.x, 1.098, 0.602, -0.25); lit(0.07, 0.020, "#ffb14a", 0.9, 0, 0.990, 0.578, -0.2);
    const dial = new THREE.PointLight("#8fd4ee", 0.10, 1.6, 2); dial.position.set(SEAT.x, 1.10, 0.50); const gold = new THREE.PointLight("#ffb04a", 0, 5, 1.6); gold.position.set(0.15, 1.18, 1.25); const road = new THREE.PointLight("#a9b9e6", 0.80, 4, 1.4); road.position.set(-0.10, 1.35, 1.10); g.add(dial, gold, road);
    const back = new THREE.Object3D(); back.position.set(-0.45, 1.30, -4); g.add(back); return { g, turn, cup, gold, back };
}

// ───────────── THE LENS ─────────────
// [from, to, fov] in the car's own metres; t: the phone upright, w: sideways; on: so much it also looks where the gold goes on (0 … 1)
const SHOTS = {
    doze: { t: [[-0.22, 1.37, 1.04], [0.55, 1.24, 0], 62], w: [[-0.40, 1.38, 1.00], [0.36, 1.33, 0], 44] },
    behind: { t: [[-0.02, 1.62, -2.34], [0.08, 1.14, 1.20], 56], w: [[-0.02, 1.64, -1.98], [0.02, 1.16, 1.2], 44], on: 0.45 },
    face: { t: [[0.10, 1.40, 1.06], [0.37, 1.34, 0], 54], w: [[0.04, 1.42, 1.10], [0.28, 1.39, 0], 43] },
    road: { t: [[-0.16, 1.54, -1.14], [0.26, 1.14, 1.2], 62], w: [[-0.14, 1.56, -1.06], [0.14, 1.20, 1.2], 50], on: 0.7 },
    close: { t: [[0.60, 1.31, 1.02], [0.38, 1.36, 0], 52], w: [[0.64, 1.33, 1.06], [0.26, 1.41, 0], 44] },
};
const UP = new V3(0, 1, 0), _p = new V3(), _l = new V3(), _u = new V3();
function lens(dt) {
    const n = N, c = n.S.set.camera, [a, b, f] = SHOTS[n.shot][c.aspect < 1 ? "t" : "w"], t = n.t, k = n.v / RIDE.fast; n.in += dt; const push = Math.min(1, n.in / 6) * 0.05;
    _p.set(a[0] + sin(t * 0.7) * 0.006, a[1] + sin(t * 7.3) * 0.0018 * k + sin(t * 1.1) * 0.004, a[2]); _l.set(b[0], b[1], b[2]); _p.lerp(_l, push); n.car.g.localToWorld(_p); n.car.g.localToWorld(_l); if (SHOTS[n.shot].on) { const w = n.way ? vWay(n.u + 14) : 0, q = Math.atan2(w - n.at[1], 14) - Math.atan2(cos(n.yaw), sin(n.yaw)) * -1; n.look = dt && n.in > dt * 1.5 ? n.look + (cl(q, -0.5, 0.5) - n.look) * tau(dt, 2.2) : cl(q, -0.5, 0.5); _l.sub(_p).applyAxisAngle(UP, n.look * SHOTS[n.shot].on * (c.aspect < 1 ? 0.25 : 1)).add(_p); } _u.set(0, 1, 0).transformDirection(n.car.g.matrixWorld); c.up.copy(_u); c.position.copy(_p); c.lookAt(_l); if (c.fov !== f) c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld();
}
const cut = s => { N.shot = s; N.in = 0; N.log.push(s); };

// ───────────── THE STATE ─────────────
function close(quit) { const n = N; if (!n) return; N = null; n.W.stop(0.4); n.gold.dispose && n.gold.dispose(); n.S.set.dispose(); ctx.view = null; if (quit && n.o.quit) n.o.quit(); }
registerState("smRide", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.born = false; document.body.classList.add("lulu-interior"); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; document.body.classList.remove("lulu-interior"); if (!N.born) close(!N.over); },
    update(dt) { if (N) tick(dt); },
});
export function ride(o = {}) {
    if (N) close(!N.over); HUD.prompt(""); const S = makeSheet(), L = lines(o.wrote, o.own).filter(c => c.stroke !== -1).sort((a, b) => a.u - b.u), any = read(o.wrote || "").length > 0, his = any ? L : L.filter(c => c.stroke === -2), W = X.mouth(), cam = S.set.camera; cam.near = 0.05; S.U.uNear.value = 1; S.set.hemi.intensity = 0.85; S.set.sun.intensity = 0.35;
    const shore = makeShore(S), gold = new Gold(L.length + 8); for (const c of L) c.i = gold.add(c.u, c.v, true); S.set.scene.add(gold.obj); S.set.own(...gold.obj.children.flatMap(m => [m.geometry, m.material]));
    const mine = L.filter(c => c.stroke === -2), end = L.filter(c => c.stroke !== -2 && (any || c.u < 20)).at(-1), first = L[0].u;
    N = { S, L, o, any, W, shore, gold, mine, first, end: end ? end.u : first, way: his.length ? road(his) : null, car: car(S), him: him(S), Z: waits(), t: 0, from: any ? cl(L[0].v, -5, 5) : RIDE.lane, u: first - 1.5 - RIDE.doze * 2.6, v: RIDE.doze, want: RIDE.doze, on: null, next: 0, dings: 0, ding: 9, flash: 0, steer: 0, yaw: PI / 2, shot: "doze", in: 0, log: ["doze"], over: false, born: true };
    N.car.g.add(N.him.obj); const n = N; place(0); n.him.update(0, { sit: true }); lens(0); void fade(1, 0); setState("smRide"); return new Promise(res => { n.res = res; void play(n); });
}

// ───────────── HE DRIVES ─────────────
const vWay = u => { const W = N.way, i = cl(u / 2, 0, W.length - 1.001), k = i | 0; return lerp(W[k][1], W[k + 1][1], i - k); };
const vAt = u => { const n = N; return n.on == null || !n.way ? n.from : lerp(n.from, vWay(u), ease((u - n.on) / n.soon)); };
function place(dt) { const n = N, g = n.car.g, v = vAt(n.u), m = (vAt(n.u + 1.6) - vAt(n.u - 0.4)) / 2, yaw = Math.atan2(1, -m), d = dt > 0 ? (yaw - n.yaw) / dt : 0; n.at = [n.u, v]; n.yaw = yaw; n.steer += (cl(d * 2.2 / Math.max(2, n.v) * 3.4, -1.1, 1.1) - n.steer) * (dt ? tau(dt, 7) : 1); n.lean = lerp(n.lean || 0, cl(d * n.v * 0.010, -0.05, 0.05), dt ? tau(dt, 4) : 1); g.position.set(n.u, sin(n.t * 9.1) * 0.0015 * n.v / 4, -v); g.rotation.set(0, yaw, 0, "YXZ"); g.rotation.z = -n.lean; g.updateMatrixWorld(true); n.car.turn.rotation.z = -n.steer * 1.0; n.him.steer = n.steer; }
/** The coins under his wheels: each one leaps, and says the note it was laid with. */
function rings(dt) {
    const n = N; n.ding += dt; n.flash *= Math.exp(-dt * 4.2); const f = n.u + 1.5; while (n.next < n.L.length && n.L[n.next].u <= f) {
        const c = n.L[n.next++]; if (Math.abs(c.v - vAt(c.u)) > RIDE.wide) continue; n.gold.ring(c.i); n.dings++; n.flash = Math.min(1.25, n.flash + 0.55); if (n.ding < RIDE.beat) continue; n.ding = 0; n.rang = (n.rang || 0) + 1; const pan = cl((n.at[1] - c.v) * 0.25, -0.5, 0.5); n.W.play("coin", { ...ringing(HIGH(note(c.v))), vol: 0.5, hz: 5200, pan }); if (n.rang % 8 === 1 && n.on != null) n.W.play("coin", { ...ringing(LOW[(n.rang >> 3) % LOW.length] + 12), vol: 0.26, hz: 1800 }); rumble(0.03, 0.10, 14);
    }
}
function tick(dt) {
    THUMBS.stick("off"); const n = N, k = n.v / RIDE.fast; n.t += dt; n.v += cl(n.want - n.v, -3.2 * dt, 3.4 * dt); n.u += n.v * dt; place(dt); rings(dt); n.car.cup.rotation.z = sin(n.t * 11) * 0.012 * k + n.flash * 0.02 * sin(n.t * 40); n.car.gold.intensity = 0.22 + 1.5 * n.flash;
    n.him.update(dt, { sit: true }); lens(dt); const cam = n.S.set.camera; n.S.tick(dt); n.S.U.uA.value = 0; n.gold.beam(0, 0.85); n.gold.tick(dt); n.shore.tick(dt, 0, cam, 0, n.at); n.W.tick(); n.W.to("car-inside", 0.34 + 0.36 * k, { rate: 0.88 + 0.22 * k, tc: 0.3 }); n.Z.tick(dt);
}

// ───────────── WHAT HAPPENS ─────────────
async function play(n) {
    const gone = () => N !== n, { Z, him: H } = n, { wait, when } = Z, laugh = (take, vol) => n.W.play("his-laugh", { take, vol });
    await 0; if (gone()) return; void fade(0, 0.7); await when(() => n.dings > 0, 5); if (gone()) return;
    // ding
    n.want = RIDE.slow; await wait(0.12); if (gone()) return; H.feel("start"); H.pose("up", 0.28); n.log.push("up"); await wait(1.05); if (gone()) return;
    // in front of him, in the light, somebody has written all over the road
    cut("behind"); H.pose("peer", 0.5); await wait(1.5); if (gone()) return; H.feel("asks"); H.pose("back", 0.55); H.look(n.car.back); n.log.push("back"); await wait(1.45); if (gone()) return; H.look(null); H.pose("up", 0.45); H.feel("sees"); await wait(0.45); if (gone()) return;
    if (!n.way) { n.want = 3; await when(() => n.dings > 5, 3); if (gone()) return; cut("face"); H.pose("up", 0.4); await when(() => n.dings > 7, 3); if (gone()) return; await wait(0.7); if (gone()) return; H.feel("smile"); laugh(1, 0.35); await wait(1.7); if (gone()) return; return over(n); }
    // and he follows it
    n.on = n.u; H.pose("drive", 0.5); n.log.push("follows"); const own0 = n.mine.length ? n.mine[0].u : 1e9, to = n.mine.length ? own0 - 3 : n.end; n.soon = cl((to - n.u) * 0.6, 6, 13); n.want = cl((to - n.u) / 8.5, RIDE.least, RIDE.fast); await wait(1.0); if (gone()) return; await when(() => n.u > to, 1.4); if (gone()) return;
    cut("face"); H.pose("up", 0.7); await wait(0.5); if (gone()) return; H.feel("smile"); laugh(1, 0.4); await wait(0.8); if (gone()) return; await when(() => n.u > to, 0.4); if (gone()) return; H.feel("laugh"); H.pose("laugh", 0.5); laugh(2, 0.7); n.log.push("laughs"); await when(() => n.u > to + 2, 2.4); if (gone()) return;
    if (n.u < to - 4) { cut("road"); await when(() => n.u > to, 3.6); if (gone()) return; }
    // the last ones aren't from a cart: they're Lulu's (however much lies before them: with the cut he's there)
    if (n.mine.length) { if (n.u < own0 - 5) jump(own0 - 5); n.want = 4; cut("close"); await when(() => n.next < n.L.length ? n.L[n.next].u > own0 + 1 : true, 3); if (gone()) return; H.feel("loud"); H.pose("loud", 0.35); laugh(3, 1.2); n.log.push("loud"); await when(() => n.next >= n.L.length, 4); if (gone()) return; await wait(1.5); if (gone()) return; }
    else { cut("close"); await wait(2.2); if (gone()) return; }
    return over(n);
}
/** further on, between two pictures */
function jump(u) { const n = N; n.u = u; n.on = Math.min(n.on, u - 14); while (n.next < n.L.length && n.L[n.next].u <= u + 1.5) n.next++; n.yaw = Math.atan2(1, -(vAt(u + 1.6) - vAt(u - 0.4)) / 2); n.steer = 0; place(0); n.log.push("jump"); }
async function over(n) { await fade(1, 0.45); if (N !== n) return; n.over = true; n.log.push("over"); n.res({ u: n.u }); }
