// features/works/ride.js — a ride from six numbers { move, theme, size, speed, safety, seed }: its name, its clock (load → go →
// maybe stuck → out) and its picture. No game state: the contact sheet and the tests build it alone.
import * as THREE from "three";
import { Bag, TAU, rng, h01, words, board } from "./parts.js";
import { THEMES, THEME_IDS } from "./themes.js";
import { MOVES, MOVE_IDS } from "./moves.js";

export { THEMES, THEME_IDS, MOVES, MOVE_IDS };
const ID3 = v => Math.max(0, Math.min(2, v | 0));
/** Whatever comes in (a save, a friend's note, an idea) → a ride that can be built. */
export function clean(r) { r = r || {}; return { move: MOVE_IDS.includes(r.move) ? r.move : MOVE_IDS[0], theme: THEME_IDS.includes(r.theme) ? r.theme : THEME_IDS[0], size: ID3(r.size), speed: ID3(r.speed), safety: ID3(r.safety), seed: ((r.seed | 0) >>> 0) % 65536 }; }
const TAIL = ["3000", "OF DOOM", "DELUXE", "THE SECOND", "PLUS TAX", "WITH A VIEW", "ON WHEELS", "(IMPROVED)", "THE MUSICAL", "TO NOWHERE"];
/** THE KUGEL KATAPULT 3000. */
export function nameOf(r) {
    const g = rng(r.seed * 7 + 3), p = a => a[Math.floor(g() * a.length)], T = THEMES[r.theme], M = MOVES[r.move], w = p(T.noun), m = p(M.noun), x = g();
    return x < 0.3 ? `THE ${w} ${m}` : x < 0.75 ? `${w} ${m} ${p(TAIL)}` : x < 0.88 ? `THE GREAT ${w} ${m}` : `${m} OF THE ${w}`;
}
/** Colour schemes: the theme's own, or one of these with the theme's accent. */
const PALS = [["#D63A34", "#FFF3DC", "#1E88A8"], ["#1E8E86", "#FFF3DC", "#F2A33A"], ["#7E3F98", "#FFE9C9", "#F2C230"], ["#2F6DB5", "#FFF6E0", "#E9573F"], ["#E86A92", "#FFF3F0", "#3FA796"], ["#F2A33A", "#FFF8E7", "#6A4C93"], ["#3E8E41", "#FFF6DC", "#D9483B"]];
export function palette(r) { const own = THEMES[r.theme].pal, i = Math.floor(h01(r.seed, 41) * (PALS.length + 3)); return i >= PALS.length ? own : PALS[i]; }

const CACHE = new Map();
/** The motion of a ride (kept: the bumpers are played through once). */
export function motion(r) {
    const k = [r.move, r.theme, r.size, r.speed, r.seed].join(); let m = CACHE.get(k);
    if (!m) { if (CACHE.size > 6) CACHE.delete(CACHE.keys().next().value); CACHE.set(k, m = MOVES[r.move].make({ size: r.size, speed: r.speed, seed: r.seed, pal: palette(r), th: THEMES[r.theme] })); }
    return m;
}

// ── the clock ──
export const LOAD = 12, HOLD = 17, STUCK = [0.3, 0.07, 0.012];
/** Seconds after which it starts over. A trip that gets stuck uses the time the others stand about loading. */
export const period = r => LOAD + motion(r).dur + HOLD;
/** Does trip n get stuck? (By the ride's own numbers: the same on every screen.) */
export const jams = (r, n) => h01(r.seed * 31 + 7, n) < STUCK[r.safety];
/** The ride at `now` seconds → out { n (trip), load (seconds till it leaves, 0 = going), u (seconds into the ride), stuck (0–1 of the
 *  wait, −1 = not stuck), riding }. */
export function at(r, now, out = {}) {
    const M = motion(r), P = period(r), n = Math.floor(now / P), t = now - n * P, D = M.dur, j = jams(r, n), f = M.stuck * D, x = t - LOAD;
    out.n = n; out.jam = j; out.stuck = -1; out.load = 0; out.riding = true;
    if (x <= 0) { out.u = 0; out.load = -x; out.riding = false; return out; }
    if (!j) out.u = x; else if (x < f) out.u = x; else if (x < f + HOLD) { out.u = f; out.stuck = (x - f) / HOLD; } else out.u = x - HOLD;
    if (out.u >= D) { out.u = D; out.riding = false; out.load = P - t + LOAD; }
    return out;
}

// ── the picture ──
export const SEATS = [0.34, -0.34], SEAT = { y: 0.2, z: -0.34 };          // (a person's feet in the car: the bench is at 0.62)
const LOT = { hw: 14.6, zf: 12.6, zb: -15.6 };          // the fence, in the ride's plot frame
const FAR = { fixed: 0.55, part: 0.7, front: 1.3, car: 0.45 };          // metres across: smaller parts aren't drawn from far off (plot.js › way)
const CZ = -2.2;          // the ride's middle
const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _c = new THREE.Color();
const SHIRTS = ["#80CBC4", "#FFF59D", "#D1C4E9", "#C8E6C9", "#F8BBD0", "#B3E5FC", "#EF6C75"];

function inst(bag, n, name, group, shade = true) { const out = []; for (const c of [...bag.build(name).children]) { const m = new THREE.InstancedMesh(c.geometry, c.material, n); m.name = name; m.userData.ownGeometry = true; m.frustumCulled = false; m.castShadow = shade && c.material.name === "DecorSolid"; m.renderOrder = c.renderOrder; group.add(m); out.push(m); } return out; }

/** The front of the lot: fence, gate with the name over it (to one side: the ride is seen past it), the ticket booth, the queue,
 *  flags all round — and what the safety money bought. */
export const GX = -7.4, BX = -1.0;
function front(k, r, pal) {
    const { hw, zf, zb } = LOT, post = pal[1], L = GX - 2.2, Rr = GX + 2.2, dark = "#6B5A4A";
    // the ground: pavers in two tones, a path from the gate to the ride, a kerb of the ride's colour
    k.box(hw * 2, 0.05, zf - zb, "#C9BBA3", 0, 0.025, (zf + zb) / 2); for (let i = 0; i < 6; i++) k.box(1.2, 0.012, zf - zb, "#BFB095", -hw + 2.4 + i * 4.86, 0.052, (zf + zb) / 2);
    k.box(3.2, 0.02, 6.5, pal[2], GX, 0.06, zf - 3.2); k.box(2.8, 0.025, 6.5, "#F1E4C8", GX, 0.062, zf - 3.2); for (const s of [-1, 1]) k.box(0.3, 0.14, zf - zb, pal[0], s * hw, 0.07, (zf + zb) / 2); k.box(hw * 2, 0.14, 0.3, pal[0], 0, 0.07, zf);
    const F = (a, b, c, d, st) => { k.fence(a, b, c, d, pal[0], post, 1.05, st); }; F(-hw, zf, L, zf, 0.7); F(Rr, zf, hw, zf, 0.7); F(-hw, zf, -hw, zb, 1.8); F(hw, zf, hw, zb, 1.8); F(-hw, zb, hw, zb, 1.8);
    // flags: tall poles at the corners and along the sides, a line of pennants between them
    const poles = [[-hw, zb], [0, zb], [hw, zb], [hw, -1], [hw, zf], [Rr + 2.2, zf], null, [L - 2.2, zf], [-hw, zf], [-hw, -1], [-hw, zb]], c3 = [pal[0], "#FFFFFF", pal[2], "#FFD54F"]; let pn = 0;
    poles.forEach((p, i) => { if (!p) return; if (i < 10 && i !== 5 && i !== 7) { k.cyl(0.07, 0.1, 5.2, post, p[0], 2.6, p[1], {}, 7); k.ball(0.17, "#FFD54F", p[0], 5.3, p[1], { m: "glow" }, 7); } const q = poles[i + 1]; if (!q) return; const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(2, Math.round(l / 1.1)), sag = u => 5.05 - Math.sin(u * Math.PI) * Math.min(0.9, l * 0.07), P = u => [p[0] + (q[0] - p[0]) * u, sag(u), p[1] + (q[1] - p[1]) * u], ry = -Math.atan2(q[1] - p[1], q[0] - p[0]); for (let j = 0; j < n; j++) { k.beam(P(j / n), P((j + 1) / n), 0.035, dark); const m = P((j + 0.5) / n); k.cone(0.27, 0.5, c3[pn++ % 4], m[0], m[1] - 0.24, m[2], { rx: Math.PI, ry, sz: 0.12 }, 4); } });
    // the arch: two striped posts with a ball, a board between (the name is painted on it by build)
    const style = (h01(r.seed, 5) * 3) | 0; for (const s of [-1, 1]) { const x = GX + s * 4.1;
        if (style === 0) { k.box(0.5, 5.1, 0.5, pal[0], x, 2.55, zf); for (let i = 0; i < 5; i++) k.box(0.54, 0.46, 0.54, pal[1], x, 0.55 + i * 0.98, zf); k.ball(0.38, "#FFD54F", x, 5.38, zf, { m: "glow" }, 10); }
        else if (style === 1) { for (let i = 0; i < 10; i++) k.cyl(0.34, 0.34, 0.53, i % 2 ? pal[1] : pal[0], x, 0.27 + i * 0.53, zf, {}, 14); k.cone(0.62, 1.1, pal[2], x, 5.85, zf, {}, 14); k.ball(0.16, "#FFD54F", x, 6.45, zf, { m: "glow" }, 8); }
        else { k.box(0.9, 0.6, 0.9, pal[2], x, 0.3, zf); k.cyl(0.26, 0.34, 4.6, pal[0], x, 2.9, zf, {}, 12); for (const y of [1.6, 2.6]) k.torus(0.33, 0.07, "#FFD54F", x, y, zf, { rx: Math.PI / 2 }, TAU, 12); k.ball(0.42, pal[1], x, 5.4, zf, {}, 12); k.torus(0.45, 0.06, "#FFD54F", x, 5.4, zf, { rx: Math.PI / 2 }, TAU, 14); } }
    if (style) k.sub(b => THEMES[r.theme].prop(b), GX, 5.05, zf, { s: 0.62 });
    k.box(8.2, 1.9, 0.2, pal[2], GX, 4.05, zf); for (const y of [5.0, 3.1]) k.box(8.4, 0.14, 0.3, "#FFD54F", GX, y, zf); for (let i = 0; i < 19; i++) for (const y of [5.02, 3.08]) k.ball(0.09, "#FFE9A8", GX - 4.0 + i * 0.444, y, zf + 0.18, { m: "glow" }, 5);
    // the booth, with somebody's window
    const bx = BX, bz = zf + 1.0; k.box(1.9, 1.15, 1.5, pal[0], bx, 0.58, bz); k.box(1.5, 0.7, 0.04, post, bx, 0.6, bz + 0.76); k.box(2.0, 0.1, 1.7, "#FFF8E1", bx, 1.2, bz + 0.04); for (const a of [-0.88, 0.88]) for (const b of [-0.66, 0.66]) k.box(0.12, 1.5, 0.12, pal[1], bx + a, 1.95, bz + b); for (let i = 0; i < 7; i++) k.box(0.33, 0.1, 2.1, i % 2 ? "#FFF8E1" : pal[2], bx - 0.99 + i * 0.33, 2.78, bz + 0.15, { rx: 0.16 }); k.cone(0.25, 0.4, "#FFD54F", bx, 3.05, bz, {}, 8);
    for (const x of [L - 0.6, Rr + 0.6]) k.fence(x, zf + 0.6, x, zf + 3.8, pal[0], post, 0.95, 1.05);
    for (const x of [3.4, 8.2, 13]) { k.cyl(0.5, 0.4, 0.55, "#8D5A33", x, 0.28, zf + 0.75, {}, 12); k.ball(0.42, "#66BB6A", x, 0.6, zf + 0.75, { sy: 0.7 }, 8); for (let i = 0; i < 9; i++) k.ball(0.14, ["#F06292", "#FFD54F", "#FFFFFF"][i % 3], x + Math.cos(i * 2.4) * 0.32, 0.74 + (i % 3) * 0.1, zf + 0.75 + Math.sin(i * 2.4) * 0.32, {}, 6); }
    if (r.safety === 0) {      // Fink's cousin did it
        k.box(1.5, 0.22, 0.06, "#C9A27A", GX - 3.9, 1.7, zf + 0.29, { rz: 0.5 }); k.box(1.4, 0.22, 0.06, "#B98B58", GX + 4.0, 2.6, zf + 0.29, { rz: -0.45 }); for (const s of [-1, 1]) k.box(1.5, 0.16, 0.04, "#B0BEC5", 5.6, 0.6, zf + 0.07, { rz: s * 0.6 }); const lx = hw - 1.4, lz = zf - 1.5; for (const d of [0, 0.5]) k.beam([lx + d, 0, lz], [lx + 0.9 + d, 3.2, lz + 0.8], 0.09, "#C9A27A"); for (let i = 1; i < 8; i++) k.beam([lx + 0.112 * i, i * 0.4, lz + 0.1 * i], [lx + 0.5 + 0.112 * i, i * 0.4, lz + 0.1 * i], 0.06, "#C9A27A"); k.cyl(0.35, 0.35, 0.5, "#90A4AE", 9, 0.25, zf - 1.2, {}, 10); k.box(0.5, 0.1, 0.3, "#E53935", 9.8, 0.1, zf - 1.1, { ry: 0.4 });
    } else for (let i = 0; i < (r.safety === 2 ? 7 : 3); i++) { const x = r.safety === 2 ? -3.6 + i * 2.8 : 1 + i * 5; k.cone(0.2, 0.55, "#FF7043", x, 0.34, zf - 0.8, {}, 10); k.box(0.46, 0.06, 0.46, "#FF7043", x, 0.08, zf - 0.8); k.cyl(0.115, 0.145, 0.12, "#FFFFFF", x, 0.38, zf - 0.8, {}, 10); }
    if (r.safety === 2) { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(0.66, 0.24, 0.66, i % 2 ? "#263238" : "#FDD835", GX + s * 4.1, 0.14 + i * 0.24, zf); k.cyl(0.32, 0.32, 0.14, "#E53935", bx + 1.5, 1.4, bz + 0.4, { rx: Math.PI / 2 }, 14); k.box(0.12, 1.3, 0.12, "#37474F", bx + 1.5, 0.65, bz + 0.4); }
}
/** What hangs on the gate: the name over what the ride's about. */
function drawName(g, w, h, r, pal) {
    g.fillStyle = pal[2]; g.fillRect(0, 0, w, h); const n = 22; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.05)"; g.beginPath(); g.moveTo(w / 2, h * 1.4); g.arc(w / 2, h * 1.4, w, Math.PI + i * Math.PI / n, Math.PI + (i + 1) * Math.PI / n); g.fill(); }
    words(g, nameOf(r), w / 2, h * 0.4, h * 0.5, "#FFFDF2", w * 0.93, "#2B1B2E", h * 0.09); words(g, ["MOSTLY SAFE", "INSPECTED (HE WAVED)", "SO SAFE IT'S INSURED TWICE"][r.safety] + "  ·  " + THEMES[r.theme].tag, w / 2, h * 0.8, h * 0.17, "#FFE9A8", w * 0.92);
}

/** Build it into `group` (the plot's frame: +z out of the front; the fence stands at z 12.6, the queue in front of it).
 *  → { group, M, r, pal, update(now, night, { far, taken(seat) }), seat(i, now, m), gate, out, dispose() } */
export function buildRide(r, { matte = x => x, dye = x => x, low = false, site = false } = {}) {
    r = clean(r); const M = motion(r), pal = palette(r), T = THEMES[r.theme], group = new THREE.Group(); group.name = "works_ride";
    const inner = new THREE.Group(); inner.position.z = CZ; group.add(inner);
    const F = new Bag(); M.fixed(F); if (M.prop.at === "fixed") { if (M.prop.ped) { F.cyl(1.7 * M.prop.s, 1.9 * M.prop.s, M.prop.ped, pal[2], M.prop.x, M.prop.ped / 2, M.prop.z, {}, 20); } F.sub(b => T.prop(b), M.prop.x, M.prop.y + (M.prop.ped || 0), M.prop.z, { s: M.prop.s, ry: M.prop.ry || 0 }); }
    // (far off only the parts you could make out are drawn: big ones first in every mesh, and a shorter draw range. Not while it goes up: that's from the ground)
    const big = [], sizes = (b, min) => (site ? {} : b.bigFirst(min)), mark = (ms, at) => { for (const m of ms) { const n = at[{ DecorSolid: "solid", DecorShiny: "shiny", DecorGlow: "glow", DecorGlass: "glass" }[m.material.name]]; if (n != null) big.push([m, n]); } };
    const fz = site ? (F.rising(), {}) : sizes(F, FAR.fixed), fixed = matte(F.build("works_fixed", { shadow: true })); inner.add(fixed); mark(fixed.children, fz);
    const G = new Bag(); front(G, r, pal); const gz = sizes(G, FAR.front), frontG = matte(G.build("works_front", { shadow: !low })); group.add(frontG); mark(frontG.children, gz);
    const nm = board(7.9, 1.62, 1024, (g, w, h) => drawName(g, w, h, r, pal)); nm.position.set(GX, 4.05, LOT.zf + 0.12); group.add(nm);
    const parts = M.parts.map((p, i) => { const b = new Bag(); p.build(b); if (M.prop.at === i) b.sub(q => T.prop(q), M.prop.x, M.prop.y, M.prop.z, { s: M.prop.s }); const z = sizes(b, FAR.part), m = inst(b, p.n, "works_part", inner, !low || p.n === 1); mark(m, z); return { p, m }; });
    const cb = new Bag(); T.car(cb); const cz = sizes(cb, FAR.car), cars = inst(cb, M.n, "works_car", inner, !low); mark(cars, cz);
    const rb = new Bag(); rb.cyl(0.17, 0.22, 0.55, "#FFFFFF", 0, 0.92, 0, {}, 8); rb.ball(0.15, "#F0C49C", 0, 1.34, 0.02, {}, 9); rb.ball(0.165, "#4E342E", 0, 1.39, -0.03, { sy: 0.8 }, 8); rb.box(0.38, 0.16, 0.5, "#37474F", 0, 0.72, 0.2); for (const x of [-0.055, 0.055]) rb.ball(0.024, "#2B1B2E", x, 1.36, 0.155, {}, 5); rb.box(0.08, 0.035, 0.03, "#8E2B2B", 0, 1.275, 0.155); for (const s of [-1, 1]) rb.beam([s * 0.2, 1.08, 0], [s * 0.26, 1.42, 0.2], 0.08, "#F0C49C");
    const riders = inst(rb, M.n * 2, "works_riders", inner, false)[0]; for (let i = 0; i < M.n * 2; i++) riders.setColorAt(i, _c.set(SHIRTS[(i * 5 + r.seed) % SHIRTS.length]));
    matte(inner); dye(riders);
    const B = { group, M, r, pal, state: {}, gate: { x: GX, z: LOT.zf }, booth: { x: BX, z: LOT.zf + 1 }, sign: nm, cz: CZ };
    B.car = (i, u, m) => M.car(i, u, m);
    /** Seat s (0 …): car s >> 1, side s & 1 → the matrix of a person's feet in the PLOT'S frame. */
    B.seat = (s, u, m) => { M.car(s >> 1, u, m); m.multiply(_w.makeTranslation(SEATS[s & 1], SEAT.y, SEAT.z)); return m.premultiply(_w.makeTranslation(0, 0, CZ)); };
    /** While it's being built: k 0–1 = how much of it stands (from the ground up); the cars, the turning parts and the gate come last. */
    B.rise = k => { for (const m of fixed.children) { const n = m.geometry.index.count; m.geometry.setDrawRange(0, k >= 1 ? Infinity : Math.floor(n * k / 3) * 3); } const on = k >= 1; for (const q of parts) for (const m of q.m) m.visible = k > 0.8; for (const m of cars) m.visible = k > 0.9; riders.visible = on; frontG.visible = nm.visible = on; };
    /** From far off: no riders, and by day no bulbs. */
    const glows = []; group.traverse(o => { if (o.material && o.material.name === "DecorGlow") glows.push(o); }); B.thin = (far, night) => { riders.visible = !far; for (const o of glows) o.layers.mask = far && !night ? 0 : 1; };
    /** From the other end of the beach: only what's big enough to see. */
    B.way = on => { for (const [m, n] of big) m.geometry.setDrawRange(0, on ? n : Infinity); }; B.big = big;
    let last = -1, lastK = "";
    B.update = (now, { night = false, taken = null, few = 0.62, empty = false, still = false } = {}) => {
        const A = at(r, now, B.state); nm.userData.lit(night ? 0.75 : 0.15);
        const key = A.n + (taken ? taken.key || "" : ""); if (A.u === last && key === lastK && !still) return A; last = A.u; lastK = key;
        const sh = A.stuck >= 0 ? Math.sin(now * 7) * 0.004 : 0;
        for (const q of parts) { for (let j = 0; j < q.p.n; j++) { q.p.at(j, A.u, _m); for (const m of q.m) m.setMatrixAt(j, _m); } for (const m of q.m) m.instanceMatrix.needsUpdate = true; }
        let n = 0; for (let i = 0; i < M.n; i++) { M.car(i, A.u, _m); if (sh) _m.elements[13] += sh; for (const m of cars) m.setMatrixAt(i, _m); if (!empty) for (const s of [0, 1]) { const id = i * 2 + s; if (h01(r.seed + A.n * 13, id) > few || (taken && taken(id))) continue; riders.setMatrixAt(n++, _w.makeTranslation(SEATS[s], 0.08, SEAT.z).premultiply(_m)); } }
        for (const m of cars) m.instanceMatrix.needsUpdate = true; riders.count = n; riders.instanceMatrix.needsUpdate = true; return A;
    };
    return B;
}
