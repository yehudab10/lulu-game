// features/fivemin/guests.js — THE EIGHT WHO COME TO EAT (season 2, chapter 2), what they sit on and what they sit at. Only bodies and things: who belongs beside whom, what's said and when is somebody else's. Not used by the game yet.
//   await needGuests();  const g = guest("zaidy")  → { name, p (the Folk), obj (p.obj), does(what, secs), side, chair, update(dt) }          names: GUESTS
//   chair(i) → an Object3D that looks along +z, its foot at 0; .userData.seat: how high it is. No two alike (CHAIRS, nine of them)
//   g.sits(chairObject)     on it, wherever it stands and however it's turned (feet that don't reach the floor hang)
//   table() → { obj, top (its height), long, plates, glasses, lay(places), shake(k, t) }: two folding tables pushed together, laid for nine
//   seats(wide) → nine places { x, z, ry } round it: the table lies across the picture when that lies down, and goes into it when it stands. The ninth is Lulu's
// WHAT THEY DO (g.does): see ACTS
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as PP from "./people.js";
import { readyMarisol, marisol } from "./marisol.js";
import { ownChair, trumpet } from "./homethings.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k, sin = Math.sin;
export const GUESTS = ["bubbe", "zaidy", "adler", "six", "marisol", "robe", "kaminer", "ima"];
export const needGuests = () => Promise.all([PP.ready("bubbe", "zaidy", "adler", "six", "bathrobe", "kaminer", "ima", "homeThings"), readyMarisol()]);
export const TOP = 0.745, ACTS = ["sit", "away", "toward", "eat", "tell", "roar"];

// ───────────── how each of them is at a table ─────────────
// lean: how far forward · back: how far they throw themselves back when they laugh · loud: how big · hand: where the one that isn't busy is · beat: how fast they laugh
const HOW = {
    bubbe: { lean: 0.10, back: 0.10, loud: 1.0, hand: "chest", beat: 9.5 }, zaidy: { lean: 0.16, back: 0.02, loud: 0.45, hand: "knee", beat: 6.0 }, adler: { lean: 0.06, back: 0.16, loud: 0.95, hand: "table", beat: 11 }, six: { lean: 0.10, back: 0.20, loud: 0.9, hand: "belly", beat: 7.5 },
    marisol: { lean: 0.08, back: 0.12, loud: 0.7, hand: "table", beat: 8.5 }, robe: { lean: 0.05, back: 0.05, loud: 0.5, hand: "knee", beat: 7.0 }, kaminer: { lean: 0.10, back: 0.0, loud: 0.12, hand: "belly", beat: 6.5 }, ima: { lean: 0.09, back: 0.09, loud: 0.85, hand: "chest", beat: 9.0 },
};
const MOOD = {
    bubbe: ["warm", { laugh: 1, squint: 0.55, blink: 0.2, browL: 0.5, browR: 0.5 }], zaidy: ["kind", { laugh: 0.55, smile: 0.5, squint: 0.7, sad: 0.35, browL: 0.4, browR: 0.4 }], adler: ["pleased", { laugh: 0.95, squint: 0.35, browL: 0.8, browR: 0.8 }], six: ["friendly", { laugh: 0.85, sad: 0.7, squint: 0.6, browL: 0.4, browR: 0.4 }],
    marisol: ["calm", { laugh: 0.7, smile: 0.5, squint: 0.4, browL: 0.4, browR: 0.25 }], robe: ["eats", { smile: 0.8, laugh: 0.35, wide: 0.15, browL: 0.8, browR: 0.6 }], kaminer: ["flat", { smirk: 0.7, press: 0.5, squint: 0.3, browL: 0.5, browR: 0.2 }], ima: ["warm", { laugh: 1, squint: 0.5, blink: 0.25, browL: 0.55, browR: 0.55 }],
};
/** the poses at a table for one body, on a seat of any height: p.high (g.sits sets it) */
function atTable(name, p) {
    const A = p.at0, H = HOW[name], hip = A.hips.y, th = p.len.th, sh = p.len.sh, foot = A.footL.y, arm = A.armL, w = arm.x, six = p.def.poses.sit && p.def.poses.sit.leg, mine = p.def.poses.chair && p.def.poses.chair.has, more = { ...(six ? { leg: six } : {}), ...(mine ? { has: mine } : {}) };
    // hips on the seat, knees over its edge, feet on the floor if they reach it
    const down = (S, p) => { const y = p.high + 0.098, d = y - hip, k = Math.min(sh, y - 0.02 - foot), out = Math.sqrt(Math.max(0, sh * sh - k * k)), up = Math.max(0, y - 0.02 - foot - sh); S.hips[1] += d; for (const [f, g] of [["fL", 1], ["fR", -1]]) S[f] = [g * Math.max(0.062, A.footL.x * 1.02), up, th * 0.94 + out * 0.75 - 0.03 * (g < 0) - A.footL.z, g * 0.16, up > 0 ? 0.25 : 0]; return d; };
    const T = TOP, ax = Math.min(w + 0.05, 0.20), base = { sit: true, hips: [0, 0, 0], spine: [H.lean * 0.6, 0, 0], chest: [H.lean, 0, 0], neck: [0.02, 0, 0], head: [-0.09, 0, 0], fL: [0.08, 0, 0.3, 0.16, 0], fR: [-0.08, 0, 0.3, -0.16, 0], ...more };
    // (hands: on the table's edge · on her chest · on his belly · on a knee, under the table)
    const EDGE = g => ({ h: [g * ax, T + 0.030, 0.300], e: [g, -0.35, -0.5], f: [-0.45 * g, -0.06, 0.90], p: [0, -1, -0.05], g: 0.22, th: 0.2 }), at = (kind, g, d) => ({
        table: EDGE(g), knee: { h: [g * 0.10, p.high + 0.225, 0.20], e: [g, 0.1, -0.6], f: [-0.25 * g, -0.25, 0.9], p: [0, -1, -0.2], g: 0.25 },
        chest: { h: [g * 0.055, arm.y + d - 0.075, 0.185], e: [g, -0.8, -0.1], f: [-0.80 * g, 0.55, 0.05], p: [-0.1 * g, 0, -1], g: 0.12, th: 0.1 }, belly: { h: [g * 0.075, p.high + 0.36, 0.235], e: [g, -0.3, -0.4], f: [-0.85 * g, -0.10, 0.15], p: [0, 0.05, -1], g: 0.15 },
    }[kind]), fork = (S, t, g, d) => { const q = (t % 4.6) / 4.6, k = q < 0.16 ? ease(q / 0.16) : q < 0.24 ? 1 : 1 - ease((q - 0.24) / 0.14), y0 = T + 0.085, y1 = A.head.y + d + 0.055, s = g > 0 ? "L" : "R"; S[s] = { h: [g * lerp(0.115, 0.075, k), lerp(y0, y1, k), lerp(0.330, 0.255, k)], e: [g, -0.6, -0.3], f: [-0.66 * g, lerp(-0.30, 0.36, k), 0.62], p: [-0.55 * g, lerp(-0.75, -0.35, k), -0.45], g: 0.72, ix: 0.48, th: 0.72 }; S.head[0] += 0.05; };
    // side: +1 the one she likes is at her left, -1 at her right
    const P = {
        sit: { ...base, live(S, t, p) { down(S, p); S.L = EDGE(1); S.R = EDGE(-1); } },
        // turned away: a shoulder, folded arms, her eyes somewhere else
        away: { ...base, live(S, t, p) { const d = down(S, p), s = p.side || 1, y = arm.y + d - 0.155; S.spine[0] = 0.02; S.chest[0] = 0.01; S.chest[1] = -0.16 * s; S.head[1] = -0.26 * s; S.head[0] = -0.11; S.L = { h: [-0.055, y + 0.012, 0.232], e: [1, -0.7, 0], f: [-0.96, 0.10, 0.05], p: [0, 0, -1], g: 0.25 }; S.R = { h: [0.050, y - 0.030, 0.205], e: [-1, -0.7, 0], f: [0.96, 0.05, 0.02], p: [0, 0, -1], g: 0.25 }; } },
        // turned to somebody, an elbow on the table
        toward: { ...base, live(S, t, p) { const d = down(S, p), s = p.side || 1; S.chest[1] = 0.17 * s; S.chest[2] = -0.05 * s; S.head[1] = 0.20 * s; S.head[2] = -0.07 * s; const n = s > 0 ? "L" : "R", f = s > 0 ? "R" : "L"; S[n] = at(H.hand, s, d); S[f] = EDGE(-s); S[f].h[0] += 0.05 * s; S[f].h[2] += 0.03; } },
        eat: { ...base, live(S, t, p) { const d = down(S, p); S.L = EDGE(1); fork(S, t, -1, d); } },
        // the story needs both hands (or one, whoever is quiet)
        tell: { ...base, live(S, t, p) { const d = down(S, p), s = p.side || 1, L = H.loud, a = sin(t * 2.6), y = Math.max(T + 0.13, arm.y + d - 0.10); S.chest[1] = 0.12 * s + 0.05 * a; S.head[1] = 0.14 * s; for (const [k, g] of [["L", 1], ["R", -1]]) S[k] = L < 0.4 && g < 0 ? EDGE(g) : { h: [g * (0.17 + 0.09 * L * (0.5 + 0.5 * a)), y + 0.05 * L * sin(t * 3.4 + g), 0.285], e: [g, -0.9, -0.3], f: [-0.15 * g, 0.62, 0.70], p: [-0.75 * g, 0.55, 0.15], g: 0.10, th: 0.15 }; } },
        // the whole table laughs, each of them in their own way
        roar: { ...base, live(S, t, p) { const d = down(S, p), L = H.loud, b = Math.abs(sin(t * H.beat * 0.5)), sway = sin(t * 1.3 + H.beat); S.spine[0] = H.lean * 0.4 - H.back * 0.9; S.chest[0] = H.lean * 0.5 - H.back * 0.9 + 0.05 * L * b; S.head[0] = -0.10 - 0.24 * L + 0.06 * b * L; S.chest[2] = 0.07 * L * sway; S.head[2] = 0.06 * sway; S.hips[1] += 0.010 * L * b;
            S.L = at(H.hand, 1, d); S.R = L > 0.8 ? { h: [-0.17, T + 0.032 + 0.055 * Math.max(0, sin(t * 7)) ** 2, 0.330], e: [-1, -0.1, -0.5], f: [0.30, 0, 0.95], p: [0, -1, 0], g: 0.05, th: 0.2 } : at(L < 0.2 ? "belly" : "table", -1, d); for (const k of ["L", "R"]) S[k].h[1] += 0.008 * L * b; } },
    };
    return Object.fromEntries(Object.entries(P).map(([k, v]) => ["g_" + k, v]));
}
const AWAY = { bubbe: { press: 0.6, heavy: 0.3, browL: 0.5, browR: 0.5, head: [-0.05, 0, 0] }, six: "thinks", ima: "worried" };
/** name: one of GUESTS. (robe: the man in the bathrobe, trumpet and all) */
export function guest(name) {
    const p = name === "marisol" ? marisol().guest() : name === "robe" ? PP.bathrobe() : PP[name](); if (name === "robe") { p.soaked(false); p.takes(trumpet(), 0); } if (name === "marisol") p.has(0); if (name === "bubbe") p.wear({ coat: false }); Object.assign(p.def.poses, atTable(name, p)); p.high = 0.46; p.side = 1; const [calm, roar] = MOOD[name];
    const G = { name, p, obj: p.obj, chair: null, get side() { return p.side; }, set side(s) { p.side = s; },
        sits(c) { G.chair = c; p.high = c.userData.seat; c.updateWorldMatrix(true, false); const q = new V(0, 0, c.userData.at || 0); c.localToWorld(q); if (p.obj.parent) p.obj.parent.worldToLocal(q); p.obj.position.copy(q).setY(0); p.obj.rotation.y = c.rotation.y; return G; },
        does(what, secs = 0.45) { G.now = what; p.pose("g_" + what, secs); p.feel(what === "roar" ? roar : what === "away" ? AWAY[name] || calm : calm); return G; },
        update(dt) { p.update(dt, { sit: true, talk: G.now === "tell" }); return G; } };
    return G.does("sit", 0);
}

// ───────────── what they sit on ─────────────
const C_ = new THREE.Color(); let MAT = null; const mat = () => MAT || (MAT = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), { name: "GuestThings" }));
class Bag {
    constructor() { this.l = []; }
    add(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { g.applyMatrix4(new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V(1, 1, 1))); const n = g.attributes.position.count, a = new Float32Array(n * 3); C_.set(col); for (let i = 0; i < n; i++) a.set([C_.r, C_.g, C_.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); this.l.push(g.index ? g.toNonIndexed() : g); return this; }
    box(w, h, d, c, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz); }
    cyl(a, b, h, c, x, y, z, rx, ry, rz, n = 10) { return this.add(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z, rx, ry, rz); }
    /** a stick from a to b */
    rod(a, b, r, c, n = 6) { const A = new V(...a), B = new V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize())); return this.add(g, c, ...A.add(B).multiplyScalar(0.5).toArray()); }
    ball(rx, ry, rz, c, x, y, z, n = 10) { return this.add(new THREE.SphereGeometry(1, n, Math.ceil(n * 0.7)).scale(rx, ry, rz), c, x, y, z); }
    done(name) { const g = mergeGeometries(this.l, false); this.l.forEach(q => q.dispose()); const m = new THREE.Mesh(g, mat()); m.name = name; m.castShadow = m.receiveShadow = true; return m; }
}
const four = (b, w, d, h, r, c, lean = 0.03) => { for (const x of [-1, 1]) for (const z of [-1, 1]) b.rod([x * w, h, z * d], [x * (w + lean), 0, z * (d + lean)], r, c); return b; };
/** nine chairs: [name, how high its seat is, what it's made of] */
export const CHAIRS = [
    ["Kitchen", 0.46, b => { four(b, 0.18, 0.17, 0.44, 0.017, "#8a5a36").box(0.42, 0.035, 0.40, "#9c6840", 0, 0.443, 0); for (const x of [-1, 1]) b.rod([x * 0.18, 0.44, -0.18], [x * 0.19, 0.94, -0.25], 0.017, "#8a5a36"); for (const y of [0.62, 0.76, 0.90]) b.box(0.36, 0.055, 0.018, "#9c6840", 0, y, -0.205 - (y - 0.44) * 0.13, -0.14); }],
    ["Folding", 0.45, b => { for (const x of [-1, 1]) b.rod([x * 0.20, 0.0, 0.20], [x * 0.20, 0.88, -0.24], 0.012, "#8b9299").rod([x * 0.185, 0.0, -0.22], [x * 0.185, 0.44, 0.17], 0.012, "#8b9299"); b.box(0.39, 0.022, 0.38, "#5e7f8f", 0, 0.44, 0).box(0.40, 0.17, 0.016, "#5e7f8f", 0, 0.79, -0.21, -0.45); }],
    ["Bar", 0.56, b => { four(b, 0.11, 0.11, 0.53, 0.015, "#c9a227", 0.07); b.cyl(0.185, 0.185, 0.055, "#b23b3b", 0, 0.535, 0, 0, 0, 0, 20).cyl(0.19, 0.19, 0.016, "#c9a227", 0, 0.508, 0, 0, 0, 0, 20); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.rod([Math.cos(a) * 0.155, 0.20, sin(a) * 0.155], [Math.cos(a + Math.PI / 2) * 0.155, 0.20, sin(a + Math.PI / 2) * 0.155], 0.009, "#c9a227"); } }],
    ["Office", 0.48, b => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; b.rod([0, 0.10, 0], [Math.cos(a) * 0.25, 0.055, sin(a) * 0.25], 0.017, "#3a3d42").ball(0.026, 0.026, 0.026, "#2a2c30", Math.cos(a) * 0.25, 0.028, sin(a) * 0.25, 6); } b.rod([0, 0.08, 0], [0, 0.42, 0], 0.024, "#6a6e74").ball(0.24, 0.05, 0.23, "#6b7a4a", 0, 0.44, 0, 14).rod([0, 0.42, -0.14], [0, 0.78, -0.27], 0.016, "#3a3d42").ball(0.20, 0.15, 0.045, "#6b7a4a", 0, 0.82, -0.25, 14); }],
    ["Beach", 0.36, b => { for (const x of [-1, 1]) b.rod([x * 0.27, 0.0, 0.24], [x * 0.27, 0.78, -0.33], 0.013, "#e8e4da").rod([x * 0.27, 0.0, -0.28], [x * 0.27, 0.54, 0.24], 0.013, "#e8e4da").box(0.045, 0.022, 0.46, "#c98a4b", x * 0.27, 0.55, 0.02); for (let i = 0; i < 6; i++) b.box(0.52, 0.010, 0.062, i % 2 ? "#e2803a" : "#f0b84a", 0, 0.345 - i * 0.004, 0.19 - i * 0.072); for (let i = 0; i < 6; i++) b.box(0.52, 0.066, 0.010, i % 2 ? "#e2803a" : "#f0b84a", 0, 0.40 + i * 0.066, -0.205 - i * 0.024, -0.35); }],
    ["Piano", 0.51, b => { four(b, 0.20, 0.13, 0.42, 0.022, "#33241d", 0.01).box(0.50, 0.06, 0.34, "#3b2a22", 0, 0.43, 0).ball(0.25, 0.045, 0.17, "#7b3550", 0, 0.468, 0, 14); }],
    ["Crate", 0.44, b => { for (const y of [0.03, 0.17, 0.31]) for (const s of [-1, 1]) b.box(0.36, 0.055, 0.018, "#2f6ea5", 0, y + 0.03, s * 0.17).box(0.018, 0.055, 0.36, "#2f6ea5", s * 0.17, y + 0.03, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(0.035, 0.36, 0.035, "#2a6394", x * 0.165, 0.18, z * 0.165); b.box(0.35, 0.02, 0.35, "#2a6394", 0, 0.36, 0).ball(0.20, 0.050, 0.20, "#d98aa0", 0, 0.40, 0, 14); }],
    ["Own", 0.465, null],
    ["Garden", 0.45, b => { four(b, 0.17, 0.17, 0.43, 0.016, "#4f8f6a", 0.05).cyl(0.23, 0.22, 0.022, "#5da37b", 0, 0.437, 0, 0, 0, 0, 20); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.30; b.rod([sin(a) * 0.21, 0.44, -Math.cos(a) * 0.21], [sin(a) * 0.23, 0.84 - 0.10 * Math.abs(i - 3) / 3, -Math.cos(a) * 0.27], 0.009, "#5da37b", 5); if (i) { const c = (i - 4) * 0.30; b.rod([sin(c) * 0.23, 0.84 - 0.10 * Math.abs(i - 4) / 3, -Math.cos(c) * 0.27], [sin(a) * 0.23, 0.84 - 0.10 * Math.abs(i - 3) / 3, -Math.cos(a) * 0.27], 0.013, "#4f8f6a", 5); } } }],
];
export function chair(i) { const [name, h, f] = CHAIRS[i]; let m; if (f) { const b = new Bag(); f(b); m = b.done("Chair_" + name); } else m = ownChair(); m.userData.seat = h; m.userData.at = 0; return m; }

// ───────────── what they sit at ─────────────
const cloth = (a, b, n) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = a; x.fillRect(0, 0, 64, 64); if (b) { x.globalAlpha = 0.55; x.fillStyle = b; x.fillRect(0, 0, 32, 64); x.fillRect(0, 0, 64, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, n); t.anisotropy = 4; return t; };
/** a cloth over a table: flat, and hanging down all round in soft folds */
function drape(w, d, top, fall, M, seed) {
    const per = 2 * (w + d), rows = 4, n = 80, pos = [], uv = [], ix = [], ring = u => { let s = u * per; if (s < w) return [s - w / 2, d / 2, 0, 1]; s -= w; if (s < d) return [w / 2, d / 2 - s, 1, 0]; s -= d; if (s < w) return [w / 2 - s, -d / 2, 0, -1]; s -= w; return [-w / 2, s - d / 2, -1, 0]; };
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const u = (i % n) / n, [x, z, a, b] = ring(u), k = j / rows, f = k * (0.012 + 0.014 * sin(u * per * 21 + seed) + 0.008 * sin(u * per * 9 + seed * 2)), y = top - fall * k * (1 + 0.05 * sin(u * per * 7 + seed)); pos.push(x + a * f, y, z + b * f); uv.push(x + a * k * fall, z + b * k * fall); if (j < rows && i < n) { const q = j * (n + 1) + i; ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } }
    const o = pos.length / 3; for (const [x, z] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { pos.push(x * w / 2, top, z * d / 2); uv.push(x * w / 2, z * d / 2); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, M); m.castShadow = m.receiveShadow = true; return m;
}
export const LONG = 2.44, WIDE = 0.76;
export function table() {
    const obj = new THREE.Group(), own = []; obj.name = "GuestTable"; const M = [["#5f86a8", "#f3ead8", 8], ["#d9a13c", null, 1]].map(([a, b, n]) => { const t = cloth(a, b, n), m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide }); own.push(t, m); return m; });
    // (two tables: one is a finger lower than the other, and nobody minds)
    const a = drape(LONG / 2 + 0.02, WIDE, TOP, 0.20, M[0], 1), c = drape(LONG / 2 + 0.02, WIDE + 0.03, TOP - 0.010, 0.17, M[1], 4); a.position.x = -LONG / 4; c.position.x = LONG / 4; obj.add(a, c);
    const legs = new Bag(); for (const s of [-1, 1]) for (const x of [0.10, LONG / 2 - 0.10]) for (const z of [-1, 1]) legs.rod([s * x, TOP - 0.03, z * 0.31], [s * x, 0, z * 0.33], 0.014, "#8b9299"); obj.add(legs.done("Legs"));
    // what's on it: a bowl from Bubbe, bread, a salad, pickles, a pot
    const b = new Bag(), T = TOP; const lathe = (r, c, x, z, y = T) => b.add(new THREE.LatheGeometry(r.map(q => new THREE.Vector2(...q)), 18), c, x, y, z);
    lathe([[0.001, 0.004], [0.075, 0.004], [0.115, 0.045], [0.145, 0.095], [0.138, 0.095], [0.10, 0.050], [0.001, 0.045]], "#4a83b8", -0.62, 0); for (let i = 0; i < 9; i++) b.ball(0.034, 0.032, 0.034, ["#e8c06a", "#ddb158"][i % 2], -0.62 + 0.075 * Math.cos(i * 0.785) * (i < 8), T + 0.085 + (i === 8) * 0.035, 0.075 * sin(i * 0.785) * (i < 8), 7);
    b.box(0.34, 0.018, 0.17, "#8a5a36", -0.16, T + 0.009, 0.02, 0, 0.12).ball(0.145, 0.060, 0.070, "#b9702f", -0.16, T + 0.070, 0.02, 12); for (let i = 0; i < 4; i++) b.ball(0.034, 0.018, 0.066, "#cf8a43", -0.25 + i * 0.062, T + 0.112, 0.02, 7);
    lathe([[0.001, 0.0], [0.10, 0.0], [0.13, 0.010], [0.135, 0.15], [0.128, 0.15], [0.12, 0.02], [0.001, 0.014]], "#a9b0b8", 0.30, -0.02); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.030 * Math.sqrt(i); b.ball(0.026, 0.022, 0.026, i % 3 ? "#fff3cf" : "#ffe39a", 0.30 + r * Math.cos(a), T + 0.160 + 0.012 * (i % 3) - r * 0.12, -0.02 + r * sin(a), 5); } for (const s of [-1, 1]) b.box(0.05, 0.016, 0.03, "#2b2c31", 0.30 + s * 0.155, T + 0.125, -0.02);
    lathe([[0.001, 0.004], [0.07, 0.004], [0.12, 0.06], [0.113, 0.06], [0.06, 0.016], [0.001, 0.014]], "#efe6d2", 0.74, 0.03); for (let i = 0; i < 11; i++) b.ball(0.036, 0.020, 0.028, ["#6fae4c", "#8cc25e", "#d9503f"][i % 3], 0.74 + 0.060 * Math.cos(i * 2.4), T + 0.062 + 0.012 * (i % 3), 0.03 + 0.060 * sin(i * 2.4), 6); b.cyl(0.036, 0.036, 0.11, "#7fa15a", 0.98, T + 0.055, -0.10, 0, 0, 0, 12).cyl(0.038, 0.038, 0.014, "#d9b23c", 0.98, T + 0.117, -0.10, 0, 0, 0, 12); obj.add(b.done("Food"));
    // nine plates, nine glasses
    const pg = new THREE.LatheGeometry([[0.001, 0.004], [0.070, 0.004], [0.108, 0.016], [0.110, 0.019], [0.070, 0.010], [0.001, 0.009]].map(q => new THREE.Vector2(...q)), 20), pm = new THREE.MeshStandardMaterial({ color: "#f7f3ea", roughness: 0.35, side: THREE.DoubleSide }), gg = new THREE.CylinderGeometry(0.032, 0.026, 0.105, 12, 1, true), gm = new THREE.MeshStandardMaterial({ color: "#e7a94e", roughness: 0.12, transparent: true, opacity: 0.55, side: THREE.DoubleSide }); own.push(pm, gm);
    const plates = new THREE.InstancedMesh(pg, pm, 9), glasses = new THREE.InstancedMesh(gg, gm, 9); plates.castShadow = plates.receiveShadow = true; plates.frustumCulled = glasses.frustumCulled = false; obj.add(plates, glasses); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new V(1, 1, 1), at = [];
    const O = { obj, top: TOP, long: LONG, plates, glasses, at,
        /** where the nine places are, in the table's own metres: [x, z, which way the one who sits there looks (radians)] */
        lay(l) { at.length = 0; for (const [x, z, a] of l) at.push([x, z, a]); at.forEach(([x, z], i) => plates.setMatrixAt(i, m.makeTranslation(x, TOP, z))); plates.instanceMatrix.needsUpdate = true; return O.shake(0); },
        /** the trucks are coming: 0 … 1 */
        shake(k, t = 0) { at.forEach(([x, z, a], i) => { const c = Math.cos(a), s = sin(a), w = k * 0.05 * sin(t * 61 + i * 2.1); glasses.setMatrixAt(i, m.compose(new V(x + 0.125 * c + 0.075 * s + k * 0.002 * sin(t * 53 + i), TOP + 0.053 + k * 0.003 * Math.abs(sin(t * 47 + i * 1.7)), z - 0.125 * s + 0.075 * c), q.setFromEuler(e.set(w, 0, k * 0.05 * sin(t * 57 + i))), one)); }); glasses.instanceMatrix.needsUpdate = true; return O; },
        dispose() { obj.traverse(o => { if (o.geometry) o.geometry.dispose(); }); own.forEach(o => o.dispose()); } };
    return O;
}
/** Nine places. wide: the table lies across the picture, five behind it, one at each end, two in front of the gaps. Upright it goes into the picture, four and four, all turned a little our way, and the ninth at its far end, looking at us. { x, z, ry } in the table's own metres; the ninth is Lulu's */
export function seats(wide) {
    const S = WIDE / 2 + 0.27, L = LONG / 2; if (!wide) { const x = [-0.90, -0.28, 0.35, 0.98], a = [0.58, 0.52, 0.48, 0.50]; return [...x.map((q, i) => ({ x: q, z: S, ry: Math.PI - a[i] })), ...x.map((q, i) => ({ x: q, z: -S, ry: a[i] })), { x: -L - 0.27, z: 0, ry: Math.PI / 2 }]; }
    return [...[-1.12, -0.56, 0, 0.56, 1.12].map(q => ({ x: q, z: -S, ry: 0 })), { x: -L - 0.29, z: 0, ry: Math.PI / 2 }, { x: L + 0.29, z: 0, ry: -Math.PI / 2 }, { x: 0.60, z: S + 0.04, ry: Math.PI + 0.10 }, { x: -0.60, z: S + 0.04, ry: Math.PI - 0.10 }];
}
