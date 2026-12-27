// features/space/moon/shared-kneidel.js: 🛸 somebody else's Kneidel, as one shape: the same lines three times over (site/rocket.js › capsuleGeo's belly, lid, windows and door; far-ship.js' legs and ladder), with as many corners as the distance asks for.
//   lean   the lightest phones, all of them        light   everybody else's, all of them (one draw)        near   the one she stands beside: round, rivets, gold rims, a door with a frame, rungs, its owner's paint and the thing on its nose
// lean and light have a second look at their corners (marks): hull, lid, belt and nose take each ship's own colors in the shader (shared-ships.js). Feet at y = 0, the ladder toward +z.
import * as THREE from "three";
import { Parts } from "../site/parts.js";
import { CAPSULE } from "../site/rocket.js";
import { PAINT, SHIP } from "../data.js";
import { HIGH, RUNGS, fewer } from "./far-ship.js";

const R = SHIP.capsuleR, TAU = Math.PI * 2, H = CAPSULE.hatch, STEEL = "#B9C1C6", BRASS = "#D9A441", BURNT = "#6E4A35", PANE = "#3A6076";
/** Most triangles of the near one: [itself (it stays under it by its own making: `fewer` would take the rungs first), the thing on its nose] */
export const NEAR_TRIS = { medium: [2380, 240], high: [4000, 700] };
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), at = y => Math.sqrt(R * R - y * y);
/** A place on its round side: angle a, height y, so far out, facing outward */
const on = (a, y, out) => new THREE.Matrix4().makeRotationY(a).multiply(T(0, y, at(y))).multiply(new THREE.Matrix4().makeRotationX(-Math.asin(y / R))).multiply(T(0, 0, out));
/** The door's outline: an oblong with round corners (rocket.js › egg), laid on the ball `out` metres over the hull */
const egg = (w, h, a) => { const n = 3.2, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), 1 / n); return [c * w / 2 * q, s * h / 2 * q]; };
const lay = (x, y, out) => { const Y = y + H.y, z = Math.sqrt(R * R - x * x - Y * Y), k = (R + out) / R; return [x * k, Y * k, z * k]; };
/** Filled: n corners; rings > 0: a cushion with a middle, else a fan from its first corner (n − 2 triangles) */
function panel(w, h, out, n, rings = 0) {
    const p = [], ix = [], turn = n === 8 ? TAU / 16 : 0; if (!rings) { for (let i = 0; i < n; i++) p.push(...lay(...egg(w, h, i / n * TAU + turn), out)); for (let i = 1; i < n - 1; i++) ix.push(0, i, i + 1); }
    else { p.push(...lay(0, 0, out)); for (let j = 1; j <= rings; j++) for (let i = 0; i < n; i++) { const [x, y] = egg(w, h, i / n * TAU); p.push(...lay(x * j / rings, y * j / rings, j === rings ? out * 0.45 : out)); } for (let i = 0; i < n; i++) ix.push(0, 1 + i, 1 + (i + 1) % n); for (let j = 1; j < rings; j++) for (let i = 0; i < n; i++) { const a = 1 + (j - 1) * n + i, b = 1 + (j - 1) * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const rim = (w, h, r, n, m) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n }, (_, i) => new THREE.Vector3(...lay(...egg(w, h, i / n * TAU), 0.03))), true), n, r, m, true);
/** Flat, with n corners and n − 2 triangles */
function flat(r, n) { const p = [], ix = [], N = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push(Math.cos(a) * r, Math.sin(a) * r, 0); N.push(0, 0, 1); if (i > 1) ix.push(0, i - 1, i); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(ix); return g; }
/** One corner off the company's colors: which corners are whose. mark 1 hull, 2 lid and door, 3 belt, 4 nose */
const MARK = { cream: "#F6EEDB", tomato: "#D8432D", teal: "#2F8F8A", nose: "#F2B93A" }, MARKS = Object.values(MARK).map(h => new THREE.Color(h).toArray());
const whole = fn => { const q = Parts.q; Parts.q = 1; try { return fn(); } finally { Parts.q = q; } }, stand = B => { for (const g of B.l) g.translate(0, HIGH, 0).rotateY(-Math.PI / 2); return B; };
const leg = i => { const a = (i + 0.5) / 4 * TAU, s = Math.sin(a), c = Math.cos(a); return (r, y) => [s * r, y, c * r]; };

/** Flat in the middle of that face of an n-sided hull that is at angle a, height y (LOW's few faces: on the ball itself it would stand in the air beside the hull's corner) → out → matrix */
function facet(ys, rs, n, a, y) {
    const i = Math.max(0, ys.findIndex(q => q > y) - 1), y0 = ys[i], y1 = ys[i + 1], r0 = rs(y0), r1 = rs(y1), w = TAU / n, mid = (Math.floor(a / w) + 0.5) * w, l = Math.hypot(y1 - y0, r1 - r0), N = new THREE.Vector3(Math.sin(mid) * (y1 - y0) / l, (r0 - r1) / l, Math.cos(mid) * (y1 - y0) / l), r = (r0 + (r1 - r0) * (y - y0) / (y1 - y0)) * Math.cos(w / 2);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), N), p = new THREE.Vector3(Math.sin(mid) * r, y, Math.cos(mid) * r); return out => new THREE.Matrix4().compose(p.clone().addScaledVector(N, out), q, new THREE.Vector3(1, 1, 1));
}
/** All the others on the ring. lean: for the lightest phones. → a geometry with aMk */
export function plainShip(lean) {
    return whole(() => {
        const B = new Parts(), P = MARK, n = lean ? 8 : 12, ys = lean ? [-3.8, -3.4, -2.55, -1.5, 0.3, 2.05, 3.36, 4.1] : [-3.8, -3.4, -2.6, -1.5, -0.2, 1.05, 2.05, 2.9, 3.36], rs = y => (y < -3.6 ? 1.3 : y < -3 ? 2.95 : y > 4 ? 0.3 : at(y)), hue = y => (y < -3 ? STEEL : y < -2.6 && lean ? BURNT : y < -1.7 ? P.teal : y < 2 ? P.cream : P.tomato);
        B.round(ys.map(y => [y, rs(y)]), n, (i, j, y) => (i === 1 ? BURNT : hue(y)), { gloss: 0.7 }); if (!lean) B.round([[3.3, 0.6], [4.05, 0.34]], 6, BRASS, { gloss: 0.6 }); B.add(new THREE.OctahedronGeometry(0.72), P.nose, { y: 4.62, gloss: 0.9 }); B.round([[-4.5, 1.02], [-3.7, 0.5]], lean ? 5 : 8, "#6B5A54");
        for (let i = 0; i < 4; i++) { const L = leg(i), q = L(4.9, -4.86); B.beam(L(2.35, -2.35), L(4.85, -4.82), 0.36, PAINT.cream, { round: lean ? 3 : 5, gloss: 0.7 }); B.add(new THREE.ConeGeometry(0.80, 0.22, lean ? 5 : 7, 1, true), PAINT.tomato, { x: q[0], y: q[1], z: q[2] }); }
        for (const w of [CAPSULE.windows[0], CAPSULE.windows[2]]) { const k = lean ? 6 : 10, f = lean ? facet(ys, rs, n, w.a, w.y) : out => on(w.a, w.y, out); B.add(flat(w.r + 0.17, k), PAINT.mustard, { m: f(0.02), gloss: 0.8 }); B.add(flat(w.r - 0.02, k), PANE, { m: f(0.05), gloss: 1, glow: 0.5 }); }
        // the door: its frame, itself with round corners, its little window
        B.add(panel(H.w + 0.44, H.h + 0.44, 0.05, 8), PAINT.mustard, { ry: H.a, gloss: 0.8 }); B.add(panel(H.w + 0.06, H.h + 0.06, 0.09, 8), P.tomato, { ry: H.a, gloss: 0.7 }); B.add(flat(0.30, lean ? 4 : 6), PANE, { m: on(H.a, H.y + 0.42, 0.13), gloss: 1, glow: 0.5 });
        const [x0, y0] = RUNGS.top, [x1, y1] = RUNGS.foot; for (const s of [-1, 1]) B.beam([x0, y0 + 0.12, s * 0.27], [x1, y1, s * 0.27], lean ? 0.11 : 0.09, PAINT.mustard, { round: 3 }); if (!lean) for (let i = 0; i < 5; i++) { const u = (i + 0.4) / 5, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; B.flat3([[x, y - 0.045, 0.27], [x, y - 0.045, -0.27], [x, y + 0.045, -0.27], [x, y + 0.045, 0.27]], PAINT.cream); }
        const g = stand(B).build(), c = g.attributes.color, m = new Float32Array(c.count); for (let i = 0; i < c.count; i++) { const k = MARKS.findIndex(q => Math.abs(q[0] - c.getX(i)) + Math.abs(q[1] - c.getY(i)) + Math.abs(q[2] - c.getZ(i)) < 1e-5); m[i] = k + 1; } g.setAttribute("aMk", new THREE.BufferAttribute(m, 1)); return g;
    });
}

/** The one beside her. look = site/livery.js › look: { paint, top } (nothing: the company's). A piece a step → a geometry */
export function* nearShip(tier, look = {}) {
    const hi = tier === "high", B = new Parts(), P = Object.assign({}, PAINT, look.paint || {}), n = hi ? 32 : 24, [most, mostNose] = NEAR_TRIS[tier] || NEAR_TRIS.medium;
    const ball = (a, b, k) => Array.from({ length: k + 1 }, (_, i) => { const y = a + (b - a) * i / k; return [y, at(y)]; });
    whole(() => { B.round([[-3.82, 1.4], [-3.74, 2.75], [-3.3, 2.98], [-2.6, 2.5]], n, i => (i === 2 ? BURNT : STEEL), { gloss: 0.35 }); B.round([[-2.72, at(2.72)], ...(hi ? [[-2.2, at(2.2)]] : []), [-1.72, at(1.72)], [-1.4, at(1.4)], ...ball(-0.7, 2.05, hi ? 4 : 3)], n, (i, j, y) => (y < -1.72 ? P.teal : y < -1.4 ? P.mustard : P.cream), { gloss: 0.85 });
        B.round(ball(2.05, 3.36, hi ? 3 : 2), n, P.tomato, { gloss: 0.9 }); B.add(new THREE.TorusGeometry(at(2.05) + 0.03, 0.13, hi ? 5 : 4, n), P.mustard, { y: 2.05, rx: Math.PI / 2 }); B.round([[3.3, 0.62], [3.78, 0.36], [4.0, 0.34]], hi ? 12 : 8, BRASS); B.add(new THREE.SphereGeometry(0.66, hi ? 14 : 10, hi ? 9 : 6), P.mustard, { y: 4.62, gloss: 0.95 }); B.round([[-4.50, 1.02], [-4.42, 1.04], [-3.70, 0.52]], hi ? 14 : 10, (i, j, y) => (y < -4.3 ? BRASS : "#6B5A54"), { gloss: 0.6 }); }); yield;
    whole(() => { for (const w of CAPSULE.windows) { const big = w.r > 0.5, s = big ? (hi ? 20 : 16) : hi ? 10 : 8, back = -w.r * w.r / (2 * R); B.add(new THREE.TorusGeometry(w.r, w.r * 0.15 + 0.04, big || hi ? 4 : 3, s), P.mustard, { m: on(w.a, w.y, back + 0.03), gloss: 0.9 }); B.add(new THREE.CircleGeometry(w.r, s), PANE, { m: on(w.a, w.y, 0.05), gloss: 1, glow: 0.6 }); if (big && hi) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; B.add(new THREE.OctahedronGeometry(0.065), BRASS, { m: on(w.a, w.y, back + 0.15 * w.r + 0.06).multiply(T(Math.cos(a) * w.r * 1.02, Math.sin(a) * w.r * 1.02, 0)) }); } }
        if (hi) for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * TAU, r = at(1.56) + 0.02; B.add(new THREE.TetrahedronGeometry(0.075), BRASS, { x: Math.sin(a) * r, y: -1.56, z: Math.cos(a) * r }); } }); yield;
    // the door: a round bead for a frame, the door in it like a cushion, its porthole, its handle; two rails to hold on to, the doormat, the ladder
    whole(() => { B.add(rim(H.w + 0.2, H.h + 0.2, 0.14, hi ? 24 : 18, hi ? 5 : 4), P.mustard, { ry: H.a, gloss: 0.9 }); B.add(panel(H.w + 0.04, H.h + 0.04, 0.13, hi ? 24 : 18, 2), P.tomato, { ry: H.a, gloss: 0.85 }); B.add(new THREE.TorusGeometry(0.27, 0.07, 3, hi ? 14 : 10), P.mustard, { m: on(H.a, H.y + 0.42, 0.15), gloss: 0.9 }); B.add(new THREE.CircleGeometry(0.26, hi ? 14 : 10), PANE, { m: on(H.a, H.y + 0.42, 0.17), gloss: 1, glow: 0.7 }); B.add(new THREE.BoxGeometry(0.40, 0.07, 0.07), STEEL, { m: on(H.a, H.y - 0.32, 0.20), gloss: 0.9 });
        for (const s of [-1, 1]) { const q = y => { const z = s * (H.w / 2 + 0.42); return [Math.sqrt(R * R - y * y - z * z) + 0.16, y, z]; }; B.beam(q(H.y - 0.62), q(H.y + 0.62), 0.08, P.mustard, { round: 4, gloss: 0.8 }); } B.slab(3.50, -1.79, 0, 0.56, 0.05, 0.86, PAINT.tomato);
        const [x0, y0] = RUNGS.top, [x1, y1] = RUNGS.foot; for (const s of [-1, 1]) B.beam([x0, y0 + 0.12, s * 0.27], [x1, y1, s * 0.27], 0.07, P.mustard, { round: hi ? 5 : 4, gloss: 0.7 }); for (let i = 0; i < RUNGS.n; i++) { const u = (i + 0.35) / RUNGS.n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; B.beam([x, y, -0.27], [x, y, 0.27], 0.06, i % 2 ? PAINT.cream : PAINT.tomato, { round: hi ? 4 : 3 }); } }); yield;
    const f = [0, -2.52, 2.55], k = u => [0, f[1] * u, f[2] * u], r = hi ? 7 : 6, m4 = new THREE.Matrix4(); for (let i = 0; i < 4; i++) whole(() => { const l = B.l.length; B.beam(k(0), k(0.62), 0.42, PAINT.cream, { round: r, gloss: 0.7 }); B.beam(k(0.5), k(0.97), 0.27, STEEL, { round: r, gloss: 0.9 }); B.beam(k(0.42), k(0.60), 0.52, PAINT.teal, { round: r, gloss: 0.8 }); for (const s of [-1, 1]) B.beam([s * 0.95, 0.10, -0.25], [s * 0.10, f[1] * 0.55, f[2] * 0.55], 0.13, PAINT.mustard, { round: 4 });
        B.round(hi ? [[-0.13, 0.44], [-0.11, 0.70], [0.02, 0.80], [0.05, 0.76], [-0.02, 0.62], [0.16, 0.13]] : [[-0.13, 0.5], [0.02, 0.80], [0.03, 0.66], [0.16, 0.13]], hi ? 12 : 10, j => (hi ? (j < 3 ? PAINT.tomato : j < 4 ? PAINT.mustard : PAINT.cream) : [PAINT.tomato, PAINT.mustard, PAINT.cream][j]), { m: T(0, f[1], f[2]), gloss: 0.8 }); m4.makeRotationY((i + 0.5) / 4 * TAU).multiply(T(0, -2.35, 2.35)); for (let j = l; j < B.l.length; j++) B.l[j].applyMatrix4(m4); }); yield;
    // what its owner put on its nose: without its smallest pieces, if it is too fine
    const own = new Parts(); if (look.top) whole(() => { try { look.top(own); } catch (e) { own.l.length = 0; } }); const g = fewer(yield* stand(B).slices(), most); if (!own.l.length) return g; const q = fewer(yield* stand(own).slices(), mostNose); return whole(() => { const A = new THREE.BufferGeometry(), n0 = g.attributes.position.count; for (const a of ["position", "normal", "color", "aFx"]) { const x = g.attributes[a], y = q.attributes[a], z = new Float32Array(x.array.length + y.array.length); z.set(x.array); z.set(y.array, x.array.length); A.setAttribute(a, new THREE.BufferAttribute(z, x.itemSize)); } const I = new Uint32Array(g.index.count + q.index.count); I.set(g.index.array); for (let i = 0; i < q.index.count; i++) I[g.index.count + i] = n0 + q.index.array[i]; A.setIndex(new THREE.BufferAttribute(I, 1)); A.computeBoundingSphere(); g.dispose(); q.dispose(); return A; });
}
/** Where that gem stands (it is stretched from here up) */
export const GEM_Y = HIGH + 3.95;
/** The thing on the nose from further off: one eight-sided gem, stretched and colored. [color, width, height, depth] by its id */
export const GEM = { "": [PAINT.mustard, 1, 1, 1], kugel: ["#C98A3E", 1.8, 1.35, 1.8], teapot: [PAINT.teal, 1.75, 1.5, 1.75], rooster: ["#D8432E", 1.1, 2.3, 0.5], bow: ["#E0527E", 2.1, 1.4, 0.7] };
