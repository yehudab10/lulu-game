// features/town — THE PARKED CAR, built in code (ci/worldlook2, 2026-12-05). Four body shapes — a long sedan (the
// car-service Town Car), a minivan, an SUV and a boxy old station wagon — from ONE parametric recipe whose topology
// never changes with the numbers: every shape has the same vertices in the same order, only where they sit differs.
// So the near build is ONE geometry with the other three shapes as per-vertex offsets (a morph), and one instanced
// draw shows a street of mixed shapes (nearcars.js; an instance's `ishape` picks its shape).
//   • NEAR (≈ 650 triangles): a lofted body with smooth normals and hard creases only where a real car has them (the
//     belt, the end faces, the window frames), wheel arches cut into the sides with dark liners, round tyres with
//     dished alloy hubs, one glass (dark tint + a soft sky gradient, nearcars.js' shader), head / tail lamps, a grille,
//     bumpers, plates, mirrors and its own soft shade on the ground.
//   • FAR (≈ 110 triangles): the same recipe sampled coarsely, baked into the kerb's merged clusters (build.js). Its
//     roof / hood / trunk faces are their own material (PaintTop: the paint lifted toward the sky) so a black car keeps
//     its form at a distance too.
// Units: metres; x = right, y = up, z = forward (the front is +z), the ground at y = 0.
import * as THREE from "three";
import { seeThrough } from "../../core/seethrough.js";
import { FAC } from "./facade.js";

// The numbers of each shape. L / W: half length / width; R, TW: tyre radius / width; track: a wheel's centre x;
// FZ / RZ: front / rear axle z; sill: the body's bottom; noseY / tailY: the top of the front / rear end face; belt: the
// side windows' base (= the hood's top at the windscreen); roof; zA → zD: the greenhouse along z (windscreen base,
// windscreen top, B pillar front, B pillar back, roof end, rear window base); tumble: how far the side glass leans in.
export const SHAPES = {
    sedan: { L: 2.36, W: 0.90, R: 0.335, TW: 0.22, track: 0.77, FZ: 1.46, RZ: -1.44, sill: 0.30, noseY: 0.80, tailY: 0.90, belt: 0.96, roof: 1.45,
        zA: 0.82, zB: 0.10, zP1: -0.42, zP2: -0.53, zC: -0.98, zD: -1.50, tumble: 0.15, crown: 0.035, head: [0.34, 0.10], tail: [0.36, 0.13], tailHi: 0 },
    minivan: { L: 2.50, W: 0.97, R: 0.35, TW: 0.24, track: 0.83, FZ: 1.58, RZ: -1.52, sill: 0.33, noseY: 0.94, tailY: 1.10, belt: 1.12, roof: 1.80,
        zA: 1.30, zB: 0.52, zP1: -0.02, zP2: -0.14, zC: -2.28, zD: -2.44, tumble: 0.11, crown: 0.03, head: [0.36, 0.13], tail: [0.17, 0.36], tailHi: 1 },
    suv: { L: 2.40, W: 0.96, R: 0.385, TW: 0.26, track: 0.81, FZ: 1.48, RZ: -1.42, sill: 0.42, noseY: 1.02, tailY: 1.14, belt: 1.18, roof: 1.78,
        zA: 1.08, zB: 0.46, zP1: -0.14, zP2: -0.27, zC: -2.18, zD: -2.34, tumble: 0.09, crown: 0.02, head: [0.38, 0.12], tail: [0.18, 0.32], tailHi: 1 },
    wagon: { L: 2.44, W: 0.92, R: 0.33, TW: 0.22, track: 0.79, FZ: 1.50, RZ: -1.42, sill: 0.30, noseY: 0.82, tailY: 0.94, belt: 0.96, roof: 1.43,
        zA: 0.88, zB: 0.22, zP1: -0.36, zP2: -0.46, zC: -2.28, zD: -2.40, tumble: 0.12, crown: 0.02, head: [0.40, 0.11], tail: [0.30, 0.14], tailHi: 0 },
};
export const SHAPE_IDS = ["sedan", "minivan", "suv", "wagon"];      // (index 0 is the base geometry; 1–3 the offsets)
// …and a BOX TRUCK (ci/worldlook3: LOW's highway trucks — lowfleet.js): the same recipe, its own geometry + material
// variant (no morph). Its greenhouse runs the whole length as the box; the shader paints everything behind the cab
// (`uBox.y`) the box's white with ribs, and the cab's glass above `uBox.z` the cab's paint (an over-cab panel).
export const TRUCK = { L: 3.7, W: 1.15, R: 0.5, TW: 0.32, track: 0.98, FZ: 2.5, RZ: -2.35, sill: 0.62, noseY: 1.42, tailY: 1.6, belt: 1.6, roof: 3.15,
    zA: 2.3, zB: 1.85, zP1: 1.3, zP2: 1.18, zC: -3.62, zD: -3.68, tumble: 0.02, crown: 0.02, head: [0.32, 0.16], tail: [0.16, 0.3], tailHi: 1 };

// A kerb car's shape, by its far key (the town data's kinds stay exactly as they were — a car's shape is a hash of where
// it stands, never a draw from the town's seeded stream, so nothing else on a street moves).
const FAMILY = {
    town_minivan_lod: [["minivan", 0.58], ["suv", 0.24], ["wagon", 0.18]],
    town_mw_sedan_lod: [["sedan", 0.78], ["wagon", 0.22]],
};
export function shapeFor(key, x, z) {
    const fam = FAMILY[key];
    if (!fam) return null;
    let h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
    h -= Math.floor(h);
    for (const [id, w] of fam) { h -= w; if (h <= 0) return id; }
    return fam[fam.length - 1][0];
}
/** The model she drives off in after a hotwire (features/foot's shells). */
export const shellOf = shape => shape === "sedan" ? "sedan" : "town_minivan";
export const farKey = shape => "town_pk_" + shape;

// kinds (the near shader's 4th colour channel): 0 matte, 1 paint, 2 glass, 3 lamp, 4 metal
const K = { MATTE: 0, PAINT: 1, GLASS: 2, LAMP: 3, METAL: 4 };
const COL = {
    paint: [1, 1, 1], trim: [0.075, 0.08, 0.09], tyre: [0.055, 0.057, 0.06], hub: [0.64, 0.66, 0.69], liner: [0.03, 0.03, 0.035],
    glass: [0.045, 0.06, 0.075], head: [0.92, 0.94, 0.95], tail: [0.62, 0.05, 0.06], plate: [0.85, 0.84, 0.78], grille: [0.04, 0.045, 0.05],
    shade: [0.07, 0.072, 0.078], bumper: [0.10, 0.105, 0.115],
};

// ── the recipe ───────────────────────────────────────────────────────────
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = t => Math.max(0, Math.min(1, t));
/** Half width of the body at z (rounded off toward both ends, plan view). */
function halfW(s, z) {
    const u = Math.abs(z) / s.L, c = 0.78;
    if (u <= c) return s.W;
    const k = (u - c) / (1 - c);
    return s.W * Math.sqrt(Math.max(0, 1 - k * k * 0.42));
}
/** The top of the lower body at z: the hood rising to the belt, the belt along the cabin, the deck down to the tail. */
function topY(s, z) {
    if (z >= s.zA) { const t = clamp01((z - s.zA) / (s.L - s.zA)); return lerp(s.belt, s.noseY, Math.pow(t, 1.5)); }
    if (z <= s.zD) { const t = clamp01((s.zD - z) / (s.L + s.zD)); return lerp(s.belt, s.tailY, Math.pow(t, 1.3)); }
    return s.belt;
}
/** The body's bottom at z: the sill, rounded up a little at the ends. */
function sillY(s, z) {
    const u = Math.abs(z) / s.L;
    return s.sill + (u > 0.9 ? (u - 0.9) * 0.9 : 0);
}
const ARCH = [Math.PI, Math.PI * 5 / 6, Math.PI * 2 / 3, Math.PI / 2, Math.PI / 3, Math.PI / 6, 0];      // (7 stations over each wheel)
const ARCH_UP = ARCH.slice().reverse();          // (the same stations rear → front: z grows)
const archA = s => s.R + 0.065;
/** The lower body's stations along z (rear → front) with each one's bottom: 3 at the tail, 7 over each wheel, 2 between, 3 at the nose. */
function stations(s) {
    const A = archA(s), out = [];
    const push = (z, yb) => out.push({ z, yb });
    push(-s.L, sillY(s, -s.L)); push(-s.L + 0.07, sillY(s, -s.L + 0.07)); push(-s.L + 0.25, sillY(s, -s.L + 0.25));
    for (const th of ARCH_UP) { const z = s.RZ - Math.cos(th) * A; push(z, Math.max(sillY(s, z), s.R + Math.sin(th) * A)); }
    const m0 = s.RZ + A, m1 = s.FZ - A;
    push(lerp(m0, m1, 1 / 3), s.sill); push(lerp(m0, m1, 2 / 3), s.sill);
    for (const th of ARCH_UP) { const z = s.FZ - Math.cos(th) * A; push(z, Math.max(sillY(s, z), s.R + Math.sin(th) * A)); }
    push(s.L - 0.25, sillY(s, s.L - 0.25)); push(s.L - 0.07, sillY(s, s.L - 0.07)); push(s.L, sillY(s, s.L));
    return out;
}
/** One lower-body ring (right half, bottom → top centre): 5 points — or 8 for the HERO build (`fine`: a side that
 *  bulges a little, a rounded shoulder in two steps, a crowned hood / deck — each step under the crease angle, so the
 *  light rolls over it instead of breaking into flat facets). */
function bodyRing(s, z, yb, k = 1, fine = false) {
    const w = halfW(s, z) * k, yt = topY(s, z);
    const ys = yt - Math.min(0.11, 0.35 * (yt - s.sill));
    const b = Math.min(yb, ys - 0.04);
    if (fine) {
        const cr = s.crown * 1.6;
        return [[w * 0.955, b], [w * 0.99, lerp(b, ys, 0.36)], [w, lerp(b, ys, 0.72)], [w * 0.985, ys], [w * 0.958, lerp(ys, yt, 0.62)],
            [w * 0.88, yt], [w * 0.5, yt + cr * 0.78], [0, yt + cr]];
    }
    return [[w * 0.955, b], [w, lerp(b, ys, 0.5)], [w * 0.985, ys], [w * 0.88, yt], [0, yt + s.crown]];
}
/** One greenhouse ring at z (right half: window base, glass top, roof edge, roof centre); `flat` folds it down onto the belt. */
function cabRing(s, z, flat, k = 1) {
    const wb = halfW(s, z) * 0.88 * k, wr = wb - s.tumble, ye = s.roof - 0.075;
    if (flat) return [[wb, s.belt], [wr, s.belt + 0.004], [wr - 0.13, s.belt + 0.008], [0, s.belt + 0.012]];
    return [[wb, s.belt], [wr, ye], [wr - 0.13, s.roof], [0, s.roof + s.crown]];
}

/** A triangle soup: positions, a colour + kind per triangle, a smoothing group per triangle. */
class Soup {
    constructor() { this.p = []; this.c = []; this.k = []; this.g = []; }
    tri(a, b, c, col, kind, group) { this.p.push(a, b, c); this.c.push(col); this.k.push(kind); this.g.push(group); }
    quad(a, b, c, d, col, kind, group) { this.tri(a, b, c, col, kind, group); this.tri(a, c, d, col, kind, group); }
}
const mirrorX = p => [-p[0], p[1], p[2]];

/** The near build of shape s as a triangle soup (the SAME triangles in the same order for every shape). `hero`: the
 *  build for the few cars right beside the camera (nearcars.js) — 16-sided wheels with a rounded tyre shoulder, the
 *  8-point body ring; the same recipe, so the same shapes. */
export function nearSoup(s, hero = false) {
    const S = new Soup(), P = COL.paint;
    // ── the lower body: rings across the stations, both halves (outward faces) ──
    const st = stations(s), rings = st.map(o => bodyRing(s, o.z, o.yb, 1, hero).map(([x, y]) => [x, y, o.z]));
    const RN = rings[0].length;              // (points per ring: 5, or 8 in the hero build)
    for (let i = 0; i < rings.length - 1; i++) {
        const A = rings[i], B = rings[i + 1];
        for (let j = 0; j < RN - 1; j++) {
            // (right: A[j] → A[j+1] climbs; facing +x / up — wound so the outside is front-facing)
            S.quad(A[j], A[j + 1], B[j + 1], B[j], P, K.PAINT, 1);
            S.quad(mirrorX(A[j]), mirrorX(B[j]), mirrorX(B[j + 1]), mirrorX(A[j + 1]), P, K.PAINT, 1);
        }
    }
    // ── the end faces (a fan from the middle), the bumpers, lamps, grille, plates ──
    for (const front of [true, false]) {
        const R = rings[front ? rings.length - 1 : 0], z = R[0][2];
        const full = R.slice().concat(R.slice(0, RN - 1).reverse().map(mirrorX));     // right bottom → top → left bottom
        const yb = R[0][1], yt = R[RN - 1][1];
        const c = [0, (yb + yt) / 2, z + (front ? 0.012 : -0.012)];
        for (let j = 0; j < full.length - 1; j++) front ? S.tri(c, full[j], full[j + 1], P, K.PAINT, 2) : S.tri(c, full[j + 1], full[j], P, K.PAINT, 2);
        const bl = full[full.length - 1], br = full[0];
        front ? S.tri(c, bl, br, P, K.PAINT, 2) : S.tri(c, br, bl, P, K.PAINT, 2);
        // bumper: a band across the face + a return down each side
        const sg = front ? 1 : -1, w = R[0][0] / 0.955 * 0.99, bz = z + sg * 0.035, b0 = yb - 0.03, b1 = yb + 0.2;
        const zr = z - sg * 0.3, wr = halfW(s, zr) + 0.012;
        const q = (a, b, cc, d) => front ? S.quad(a, b, cc, d, COL.bumper, K.MATTE, 3) : S.quad(a, d, cc, b, COL.bumper, K.MATTE, 3);
        q([-w, b0, bz], [w, b0, bz], [w, b1, bz], [-w, b1, bz]);
        q([w, b0, bz], [wr, b0, zr], [wr, b1, zr], [w, b1, bz]);
        q([-wr, b0, zr], [-w, b0, bz], [-w, b1, bz], [-wr, b1, zr]);
        const rect = (x0, x1, y0, y1, zz, col, kind) => front ? S.quad([x0, y0, zz], [x1, y0, zz], [x1, y1, zz], [x0, y1, zz], col, kind, 4)
            : S.quad([x0, y0, zz], [x0, y1, zz], [x1, y1, zz], [x1, y0, zz], col, kind, 4);
        const fz = z + sg * 0.006, wf = R[0][0];
        // plate (on the bumper)
        rect(-0.24, 0.24, yb + 0.03, yb + 0.16, bz + sg * 0.004, COL.plate, K.MATTE);
        if (front) {
            const [hw, hh] = s.head, hx = wf * 0.66, hy = yt - 0.06 - hh / 2;
            rect(hx - hw / 2, hx + hw / 2, hy - hh / 2, hy + hh / 2, fz, COL.head, K.LAMP);
            rect(-hx - hw / 2, -hx + hw / 2, hy - hh / 2, hy + hh / 2, fz, COL.head, K.LAMP);
            const gw = Math.max(0.2, hx - hw / 2 - 0.05), gy0 = Math.max(b1 + 0.02, hy - hh / 2 - 0.06), gy1 = hy + hh / 2 - 0.01;
            rect(-gw, gw, gy0, gy1, fz, COL.grille, K.MATTE);
        } else {
            const [tw, th] = s.tail, tx = wf * 0.86 - tw / 2, ty = yt - 0.05 - th / 2;
            rect(tx - tw / 2, tx + tw / 2, ty - th / 2, ty + th / 2, fz, COL.tail, K.LAMP);
            rect(-tx - tw / 2, -tx + tw / 2, ty - th / 2, ty + th / 2, fz, COL.tail, K.LAMP);
        }
    }
    // ── the greenhouse: 6 rings, 5 bands; glass / pillars / roof by band + segment ──
    const cz = [s.zA, s.zB, s.zP1, s.zP2, s.zC, s.zD];
    const cr = cz.map((z, i) => cabRing(s, z, i === 0 || i === 5).map(([x, y]) => [x, y, z]));
    // segment j of band b: 0 = side (base → glass top), 1 = roof edge, 2 = roof middle
    const GL = { 0: [0, 1, 1], 1: [1, 0, 0], 2: [2, 0, 0], 3: [1, 0, 0], 4: [0, 1, 1] };       // 1 glass, 2 dark pillar, 0 paint
    for (let b = 0; b < 5; b++) {
        const A = cr[b + 1], B = cr[b];             // (A in front of B? zA > zB: the rings run front → back)
        for (let j = 0; j < 3; j++) {
            const kind = GL[b][j], col = kind === 1 ? COL.glass : kind === 2 ? COL.trim : P, kk = kind === 1 ? K.GLASS : kind === 2 ? K.MATTE : K.PAINT;
            const grp = kind === 1 ? 10 : kind === 2 ? 11 : 12;
            S.quad(A[j], A[j + 1], B[j + 1], B[j], col, kk, grp);
            S.quad(mirrorX(A[j]), mirrorX(B[j]), mirrorX(B[j + 1]), mirrorX(A[j + 1]), col, kk, grp);
        }
    }
    // ── mirrors: a small wedge by each A pillar ──
    {
        const z0 = s.zA - 0.14, z1 = z0 - 0.09, wb = halfW(s, z0) * 0.88, y0 = s.belt + 0.05, y1 = y0 + 0.12;
        for (const sg of [1, -1]) {
            const X = x => sg * x, a = [X(wb), y0, z0], b = [X(wb + 0.17), y0, z0 - 0.02], c = [X(wb + 0.17), y1, z0 - 0.02], d = [X(wb), y1, z0];
            const a2 = [X(wb), y0, z1], b2 = [X(wb + 0.17), y0, z1 + 0.02], c2 = [X(wb + 0.17), y1, z1 + 0.02], d2 = [X(wb), y1, z1];
            const q = (p0, p1, p2, p3, col, kind) => sg > 0 ? S.quad(p0, p1, p2, p3, col, kind, 5) : S.quad(p0, p3, p2, p1, col, kind, 5);
            q(a, b, c, d, P, K.PAINT);                 // front (paint)
            q(b2, a2, d2, c2, COL.trim, K.MATTE);      // back (the glass)
            q(b, b2, c2, c, P, K.PAINT);               // outer end
            q(d, c, c2, d2, P, K.PAINT);               // top
            q(a2, b2, b, a, P, K.PAINT);               // bottom
            q(d2, d, a, a2, P, K.PAINT);               // inner (against the door)
        }
    }
    // ── wheels: tread + a rounded sidewall + a dished hub; arch liners ──
    // (the hub face is METAL: the shader draws the wheel on it — a dark tyre band, a bright rim lip, spokes, a cap —
    //  from the distance to the axle, so even the 8-sided build's hub reads round)
    const N8 = hero ? 16 : 8, A = archA(s);
    for (const az of [s.FZ, s.RZ]) for (const sg of [1, -1]) {
        const xo = s.track + s.TW / 2, xi = s.track - s.TW / 2, X = x => sg * x;
        const ring = (r, x) => { const o = []; for (let i = 0; i < N8; i++) { const a = (i + 0.5) / N8 * Math.PI * 2; o.push([X(x), s.R + Math.sin(a) * r, az + Math.cos(a) * r]); } return o; };
        const T0 = ring(s.R, xi), T1 = ring(s.R, xo - (hero ? 0.06 : 0.035)), H0 = ring(s.R * (hero ? 0.66 : 0.63), xo), hub = [X(xo - 0.03), s.R, az];
        const SH = hero ? ring(s.R * 0.94, xo - 0.014) : null;        // (the hero tyre's rounded shoulder)
        for (let i = 0; i < N8; i++) {
            const n = (i + 1) % N8;
            const q = (a, b, c, d, col, kind, g) => sg < 0 ? S.quad(a, b, c, d, col, kind, g) : S.quad(a, d, c, b, col, kind, g);
            q(T0[i], T0[n], T1[n], T1[i], COL.tyre, K.MATTE, 6);
            if (SH) { q(T1[i], T1[n], SH[n], SH[i], COL.tyre, K.MATTE, 6); q(SH[i], SH[n], H0[n], H0[i], COL.tyre, K.MATTE, 7); }
            else q(T1[i], T1[n], H0[n], H0[i], COL.tyre, K.MATTE, 7);
            sg < 0 ? S.tri(H0[i], H0[n], hub, COL.hub, K.METAL, 8) : S.tri(H0[i], hub, H0[n], COL.hub, K.METAL, 8);
        }
        // the liner: a dark half tube just inside the arch's edge
        const zs = ARCH.map(th => az - Math.cos(th) * A), x1 = halfW(s, az) * 0.955 - 0.004, x0 = x1 - 0.32;
        for (let i = 0; i < ARCH.length - 1; i++) {
            const y0 = s.R + Math.sin(ARCH[i]) * (A - 0.005), y1 = s.R + Math.sin(ARCH[i + 1]) * (A - 0.005);
            const a = [X(x1), y0, zs[i]], b = [X(x1), y1, zs[i + 1]], c = [X(x0), y1, zs[i + 1]], d = [X(x0), y0, zs[i]];
            sg > 0 ? S.quad(a, d, c, b, COL.liner, K.MATTE, 9) : S.quad(a, b, c, d, COL.liner, K.MATTE, 9);
        }
        // …and its inner wall (no looking through the arch into the empty body)
        const wc = [X(x0), s.R, az], wp = ARCH.map((th, i) => [X(x0), s.R + Math.sin(th) * A, zs[i]]);
        for (let i = 0; i < ARCH.length - 1; i++) sg > 0 ? S.tri(wc, wp[i + 1], wp[i], COL.liner, K.MATTE, 9) : S.tri(wc, wp[i], wp[i + 1], COL.liner, K.MATTE, 9);
    }
    // ── its own soft shade on the ground (the far build's patch is hidden with it) ──
    {
        const w = s.W * 0.96, l = s.L * 0.97, y = 0.052;
        S.quad([-w, y, l], [w, y, l], [w, y, -l], [-w, y, -l], COL.shade, K.MATTE, 13);
    }
    return S;
}

/** Normals by auto-smooth: a corner takes the mean of its group's faces round that point within CREASE of its own. */
const CREASE = Math.cos(THREE.MathUtils.degToRad(38));
function normalsOf(S) {
    const n = S.c.length, F = new Float32Array(n * 3), out = new Float32Array(n * 9), map = new Map();
    const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    for (let t = 0; t < n; t++) {
        for (let k = 0; k < 3; k++) v[k].fromArray(S.p[t * 3 + k]);
        e1.subVectors(v[1], v[0]); e2.subVectors(v[2], v[0]); e1.cross(e2);
        const len = e1.length();
        if (len > 1e-9) e1.multiplyScalar(1 / len); else e1.set(0, 0, 0);
        F[t * 3] = e1.x; F[t * 3 + 1] = e1.y; F[t * 3 + 2] = e1.z;
        for (let k = 0; k < 3; k++) {
            const p = S.p[t * 3 + k], key = S.g[t] + ":" + Math.round(p[0] * 2000) + "," + Math.round(p[1] * 2000) + "," + Math.round(p[2] * 2000);
            let l = map.get(key); if (!l) map.set(key, l = []);
            l.push(t);
        }
    }
    for (let t = 0; t < n; t++) {
        const fx = F[t * 3], fy = F[t * 3 + 1], fz = F[t * 3 + 2];
        for (let k = 0; k < 3; k++) {
            const p = S.p[t * 3 + k], key = S.g[t] + ":" + Math.round(p[0] * 2000) + "," + Math.round(p[1] * 2000) + "," + Math.round(p[2] * 2000);
            let x = 0, y = 0, z = 0;
            for (const u of map.get(key)) {
                const ux = F[u * 3], uy = F[u * 3 + 1], uz = F[u * 3 + 2];
                if (ux * fx + uy * fy + uz * fz >= CREASE) { x += ux; y += uy; z += uz; }
            }
            const l = Math.hypot(x, y, z) || 1;
            if (!(Math.hypot(fx, fy, fz) > 0)) { x = 0; y = 1; z = 0; }
            out[(t * 3 + k) * 3] = x / l; out[(t * 3 + k) * 3 + 1] = y / l; out[(t * 3 + k) * 3 + 2] = z / l;
        }
    }
    return out;
}
const posOf = S => { const a = new Float32Array(S.p.length * 3); S.p.forEach((p, i) => { a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; }); return a; };

const NEAR_GEO = {};
/** The near geometry: shape 0 (sedan) in position / normal, minivan / SUV / wagon as offsets d1–d3 / n1–n3, and
 *  `cpk` = colour + kind. (Non-indexed: every corner its own vertex.) `hero`: the finer build (nearSoup). `truck`: the
 *  box truck alone (its offsets all zero). */
export function nearGeometry(hero = false, truck = false) {
    const gk = truck ? "t" : +hero;
    if (NEAR_GEO[gk]) return NEAR_GEO[gk];
    const soups = truck ? [0, 1, 2, 3].map(() => nearSoup(TRUCK, false)) : SHAPE_IDS.map(id => nearSoup(SHAPES[id], hero));
    const n = soups[0].c.length;
    for (const s of soups) if (s.c.length !== n) throw new Error("carshape: the shapes' topologies differ");
    const P = soups.map(posOf), N = soups.map(normalsOf);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(P[0], 3));
    g.setAttribute("normal", new THREE.BufferAttribute(N[0], 3));
    for (let k = 1; k < 4; k++) {
        const d = new Float32Array(P[0].length), dn = new Float32Array(P[0].length);
        for (let i = 0; i < d.length; i++) { d[i] = P[k][i] - P[0][i]; dn[i] = N[k][i] - N[0][i]; }
        g.setAttribute("d" + k, new THREE.BufferAttribute(d, 3));
        g.setAttribute("n" + k, new THREE.BufferAttribute(dn, 3));
    }
    const S = soups[0], cpk = new Float32Array(n * 12);
    for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const o = (t * 3 + k) * 4, c = S.c[t]; cpk[o] = c[0]; cpk[o + 1] = c[1]; cpk[o + 2] = c[2]; cpk[o + 3] = S.k[t]; }
    g.setAttribute("cpk", new THREE.BufferAttribute(cpk, 4));
    // (bounds that hold every shape: the instanced mesh is never culled, the lifted one is)
    g.boundingBox = truck ? new THREE.Box3(new THREE.Vector3(-1.4, 0, -3.8), new THREE.Vector3(1.4, 3.3, 3.8)) : new THREE.Box3(new THREE.Vector3(-1.1, 0, -2.6), new THREE.Vector3(1.1, 1.9, 2.6));
    g.boundingSphere = truck ? new THREE.Sphere(new THREE.Vector3(0, 1.5, 0), 4.2) : new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.9);
    g.userData.tris = n;
    NEAR_GEO[gk] = g;
    return g;
}

// ── the FAR build (merged clusters) ─────────────────────────────────────
const FAR_MATS = {};
const farMat = (name, hex) => FAR_MATS[name] || (FAR_MATS[name] = Object.assign(new THREE.MeshStandardMaterial({ color: hex }), { name }));
/** The paint's lifted top (the far build's roof / hood / trunk): the colour toward a pale sky grey. */
const _t = new THREE.Color(), SKYTOP = new THREE.Color("#b9c6d3");
export function paintTop(hex) { _t.set(hex); const l = _t.r + _t.g + _t.b; return "#" + _t.lerp(SKYTOP, l < 0.4 ? 0.32 : 0.16).getHexString(); }

/** Shape s's far build as a template (meshes named by material: Paint, PaintTop, CarGlass, CarDark, CarHead, CarTail). */
function farTemplate(s) {
    const parts = { Paint: [], PaintTop: [], CarGlass: [], CarDark: [], CarHead: [], CarTail: [] };
    const tri = (m, a, b, c) => parts[m].push(a, b, c);
    const quad = (m, a, b, c, d) => { tri(m, a, b, c); tri(m, a, c, d); };
    const k = 0.985;
    // body: 5 stations × a 7-point ring (bottom, shoulder, top edge, centre)
    const zs = [-s.L, s.RZ, (s.RZ + s.FZ) / 2, s.FZ, s.L];
    const ring = z => { const r = bodyRing(s, z, sillY(s, z), k); return [r[0], r[2], r[3], r[4]].map(([x, y]) => [x, y, z]); };
    const R = zs.map(ring);
    for (let i = 0; i < R.length - 1; i++) {
        const A = R[i], B = R[i + 1];
        for (let j = 0; j < 3; j++) {
            const m = j === 2 ? "PaintTop" : "Paint";
            quad(m, A[j], A[j + 1], B[j + 1], B[j]);
            quad(m, mirrorX(A[j]), mirrorX(B[j]), mirrorX(B[j + 1]), mirrorX(A[j + 1]));
        }
    }
    for (const front of [true, false]) {
        const E = R[front ? R.length - 1 : 0], full = E.concat(E.slice(0, 3).reverse().map(mirrorX)), c = [0, (E[0][1] + E[3][1]) / 2, E[0][2]];
        for (let j = 0; j < full.length - 1; j++) front ? tri("Paint", c, full[j], full[j + 1]) : tri("Paint", c, full[j + 1], full[j]);
        front ? tri("Paint", c, full[full.length - 1], full[0]) : tri("Paint", c, full[0], full[full.length - 1]);
        // lamps: a quad each side on the end face
        const z = E[0][2] + (front ? 0.01 : -0.01), w = E[0][0] * 0.66, yt = E[3][1], [lw, lh] = front ? s.head : s.tail, y = yt - 0.06 - lh / 2;
        for (const sg of [1, -1]) {
            const x0 = sg * w - lw / 2, x1 = sg * w + lw / 2, a = [x0, y - lh / 2, z], b = [x1, y - lh / 2, z], cc = [x1, y + lh / 2, z], d = [x0, y + lh / 2, z];
            front ? quad("CarHead", a, b, cc, d) : quad("CarTail", a, d, cc, b);
        }
    }
    // greenhouse: 4 rings (windscreen base, top, roof end, rear base) × (base, glass top, centre)
    const cz = [s.zA, s.zB, s.zC, s.zD], C = cz.map((z, i) => { const r = cabRing(s, z, i === 0 || i === 3, k); return [r[0], r[1], r[3]].map(([x, y]) => [x, y - 0.01, z]); });
    for (let b = 0; b < 3; b++) {
        const A = C[b + 1], B = C[b];
        for (let j = 0; j < 2; j++) {
            const m = (b === 1 ? j === 0 : j === 1) ? "CarGlass" : b === 1 ? "PaintTop" : "Paint";
            quad(m, A[j], A[j + 1], B[j + 1], B[j]);
            quad(m, mirrorX(A[j]), mirrorX(B[j]), mirrorX(B[j + 1]), mirrorX(A[j + 1]));
        }
    }
    // wheels: a hexagon each, just outside the side
    for (const az of [s.FZ, s.RZ]) for (const sg of [1, -1]) {
        const x = sg * (halfW(s, az) * k + 0.006), pts = [];
        for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI * 2; pts.push([x, s.R + Math.sin(a) * s.R * 0.97, az + Math.cos(a) * s.R * 0.97]); }
        const c = [x, s.R, az];
        for (let i = 0; i < 6; i++) sg > 0 ? tri("CarDark", c, pts[(i + 1) % 6], pts[i]) : tri("CarDark", c, pts[i], pts[(i + 1) % 6]);
    }
    const root = new THREE.Group();
    const HEX = { Paint: "#c3c8ce", PaintTop: "#d0d6dc", CarGlass: "#34404b", CarDark: "#141517", CarHead: "#dfe5ea", CarTail: "#a3242a" };
    for (const [name, pts] of Object.entries(parts)) {
        if (!pts.length) continue;
        const g = new THREE.BufferGeometry(), a = new Float32Array(pts.length * 3);
        pts.forEach((p, i) => { a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; });
        g.setAttribute("position", new THREE.BufferAttribute(a, 3));
        g.computeVertexNormals();
        const m = new THREE.Mesh(g, farMat(name, HEX[name]));
        m.name = "pk_" + name;
        root.add(m);
    }
    root.userData.tris = Object.values(parts).reduce((n, p) => n + p.length / 3, 0);
    return root;
}
/** Make (once) the far templates as models["town_pk_<shape>"] so the town's merge can place them like any model. */
export function ensureFarModels(models) {
    for (const id of SHAPE_IDS) { const k = farKey(id); if (!models[k]) models[k] = farTemplate(SHAPES[id]); }
}

// ── the NEAR material: one MeshStandardMaterial, its shader taught the morph, the paint, the glass and the lamps ──
// uniforms (nearcars.js sets them every frame from the hemisphere light + the fog): the sky over / at the horizon / the
// ground as seen in a reflection, and how bright a lamp glows.
export const CAR_U = {
    uSnow: FAC.snow,
    uSkyHi: { value: new THREE.Color("#9fc3e6") }, uSkyLo: { value: new THREE.Color("#dfe9f0") },
    uGround: { value: new THREE.Color("#3b3d38") }, uLamp: { value: 0.25 },
};
// per shape (the order of SHAPE_IDS): the door seams along z (front door's front edge, the B pillar, the rear door's rear
// edge) + the belt; the sill + the wood panel's ends (the station wagon's) — the shader draws the seams, the handles, the wood
const SEAM = SHAPE_IDS.map(id => { const s = SHAPES[id], A = s.R + 0.065; return new THREE.Vector4(s.FZ - A - 0.05, (s.zP1 + s.zP2) / 2, s.RZ + A + 0.06, s.belt); });
const SILL = SHAPE_IDS.map(id => { const s = SHAPES[id]; return new THREE.Vector4(s.sill, id === "wagon" ? 1 : 0, -s.L + 0.16, s.L - 0.42); });
// …and the wheels: the axle height (= the tyre radius), the front / rear axle z — the hubcap is drawn round them
const WHEEL = SHAPE_IDS.map(id => { const s = SHAPES[id]; return new THREE.Vector4(s.R, s.FZ, s.RZ, 0); });
// (the truck's: every slot its own numbers, its box from the cab's back pillar, the over-cab panel from 2.45 m up)
const T_SEAM = Array(4).fill(new THREE.Vector4(TRUCK.FZ - TRUCK.R - 0.115, TRUCK.zP2 + 0.2, TRUCK.zP2 + 0.2, TRUCK.belt));
const T_SILL = Array(4).fill(new THREE.Vector4(TRUCK.sill, 0, 0, 0)), T_WHEEL = Array(4).fill(new THREE.Vector4(TRUCK.R, TRUCK.FZ, TRUCK.RZ, 0));
const NEAR_MAT = {};
export const CAR_TUBE = [2.2, 0.75];      // (the see-through tube's radius for kerb cars: at the lens, by her)
// (solid: the same look WITHOUT the see-through cut — for MOVING cars drawn in this build: LOW's town minivans
//  (town/cars.js › townLowCars) and LOW's highway fleet (lowfleet.js). A kerb car standing between the lens and her may
//  thin out; a car DRIVING through that line is the one thing she has to see — cut away, it was an invisible van crossing
//  between the camera and her on the sidewalk, or tailgating her car — ci/fixes6, the owner: "some driving npc cars can
//  be invisible … mainly in the city")
export function nearMaterial(truck = false, solid = false) {
    const key = (+truck) + (solid ? 2 : 0);
    if (NEAR_MAT[key]) return NEAR_MAT[key];
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0 });
    m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, CAR_U, truck ? { uSeam: { value: T_SEAM }, uSill: { value: T_SILL }, uWheel: { value: T_WHEEL }, uBox: { value: new THREE.Vector4(1, TRUCK.zP2 - 0.02, 2.45, 0) } }
            : { uSeam: { value: SEAM }, uSill: { value: SILL }, uWheel: { value: WHEEL }, uBox: { value: new THREE.Vector4(0, 0, 0, 0) } });
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nattribute vec4 cpk;\nattribute vec3 d1, d2, d3, n1, n2, n3;\nattribute vec3 ishape;\nvarying vec3 vCar, vLoc, vON;\nvarying vec4 vSeam, vSill, vWheel;\nvarying vec3 vPaint;\nvarying float vKind;\nuniform vec4 uSeam[4], uSill[4], uWheel[4];")
            .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize( normal + ishape.x * n1 + ishape.y * n2 + ishape.z * n3 );\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3( tangent.xyz );\n#endif")
            .replace("#include <begin_vertex>", "vec3 transformed = position + ishape.x * d1 + ishape.y * d2 + ishape.z * d3;\nvLoc = transformed;\nvON = objectNormal;")
            .replace("#include <color_vertex>", "#include <color_vertex>\nvKind = cpk.w;\nvCar = cpk.rgb;\nvSeam = uSeam[0] + ishape.x * ( uSeam[1] - uSeam[0] ) + ishape.y * ( uSeam[2] - uSeam[0] ) + ishape.z * ( uSeam[3] - uSeam[0] );\nvSill = uSill[0] + ishape.x * ( uSill[1] - uSill[0] ) + ishape.y * ( uSill[2] - uSill[0] ) + ishape.z * ( uSill[3] - uSill[0] );\nvWheel = uWheel[0] + ishape.x * ( uWheel[1] - uWheel[0] ) + ishape.y * ( uWheel[2] - uWheel[0] ) + ishape.z * ( uWheel[3] - uWheel[0] );\nvPaint = vec3( 1.0 );\n#ifdef USE_INSTANCING_COLOR\nvPaint = instanceColor.rgb;\nif ( abs( cpk.w - 1.0 ) < 0.5 ) vCar *= instanceColor.rgb;\n#endif");
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vCar, vLoc, vON;\nvarying vec4 vSeam, vSill, vWheel;\nvarying vec3 vPaint;\nvarying float vKind;\nuniform vec4 uBox;\nuniform vec3 uSkyHi, uSkyLo, uGround;\nuniform float uLamp, uSnow;")
            .replace("#include <color_fragment>", `diffuseColor.rgb = vCar;
bool kPaint = abs( vKind - 1.0 ) < 0.5, kGlass = abs( vKind - 2.0 ) < 0.5, kLamp = abs( vKind - 3.0 ) < 0.5, kMetal = abs( vKind - 4.0 ) < 0.5;
if ( uBox.x > 0.5 && ( kPaint || kGlass ) ) {
    // the box truck: the box behind the cab (white, ribbed, a dark seam at the cab), the over-cab panel in the cab's paint
    if ( vLoc.z < uBox.y && vLoc.y > vSill.x + 0.1 ) {
        float rib = 1.0 - smoothstep( 0.015, 0.03, abs( fract( vLoc.z / 0.62 ) - 0.5 ) * 0.62 );
        diffuseColor.rgb = vec3( 0.88, 0.88, 0.86 ) * ( 1.0 - 0.1 * rib * step( 0.5, abs( vON.x ) ) ) * ( uBox.y - vLoc.z < 0.05 ? 0.25 : 1.0 );
        kPaint = true; kGlass = false;
    } else if ( kGlass && vLoc.y > uBox.z ) { diffuseColor.rgb = vPaint; kPaint = true; kGlass = false; }
}
if ( kPaint && abs( vON.x ) > 0.55 && vLoc.y > vSill.x + 0.05 && vLoc.y < vSeam.w - 0.03 ) {
    // the side of a door: the wagon's wood panel, the seams, the handles (they fade out when they'd be under a pixel)
    float fw = max( fwidth( vLoc.z ), 1e-4 ), vis = clamp( 0.018 / fw, 0.0, 1.0 );
    if ( vSill.y > 0.5 && vLoc.z > vSill.z && vLoc.z < vSill.w && vLoc.y > vSill.x + 0.12 && vLoc.y < vSeam.w - 0.1 ) {
        float grain = 0.5 + 0.5 * sin( vLoc.y * 140.0 + sin( vLoc.z * 3.1 ) * 2.0 );
        vec3 wood = mix( vec3( 0.30, 0.16, 0.07 ), vec3( 0.42, 0.24, 0.11 ), grain * 0.6 );
        float edge = min( min( vLoc.z - vSill.z, vSill.w - vLoc.z ), min( vLoc.y - vSill.x - 0.12, vSeam.w - 0.1 - vLoc.y ) );
        diffuseColor.rgb = edge < 0.025 ? vec3( 0.8, 0.78, 0.72 ) : wood;
    }
    float d = min( min( abs( vLoc.z - vSeam.x ), abs( vLoc.z - vSeam.y ) ), abs( vLoc.z - vSeam.z ) );
    float line = ( 1.0 - smoothstep( 0.006, 0.006 + fw * 1.5, d ) ) * vis;
    float hy = vSeam.w - 0.12;
    float hz = min( abs( vLoc.z - ( vSeam.y - 0.17 ) ), abs( vLoc.z - ( vSeam.z - 0.17 ) ) );
    float handle = ( 1.0 - smoothstep( 0.07, 0.07 + fw, hz ) ) * ( 1.0 - smoothstep( 0.022, 0.022 + fw, abs( vLoc.y - hy ) ) ) * vis;
    diffuseColor.rgb *= 1.0 - 0.55 * max( line, handle );
}
float hubMetal = 1.0;
if ( kMetal ) {
    // the wheel's face, drawn round the axle: (outside in) the tyre's sidewall, a bright rim lip, a dark groove, five
    // spokes over the dark behind them, a ring, the centre cap — so a hub reads round even on the 8-sided build
    float az = vLoc.z > 0.0 ? vWheel.y : vWheel.z;
    vec2 dv = vec2( vLoc.z - az, vLoc.y - vWheel.x );
    float r = length( dv ) / ( vWheel.x * 0.66 ), aa = max( fwidth( r ) * 1.2, 0.012 );
    #define HUB_IN( a, b ) ( smoothstep( a - aa, a, r ) * ( 1.0 - smoothstep( b, b + aa, r ) ) )
    vec3 c = vCar;
    float sp = smoothstep( 0.15, 0.55, cos( atan( dv.y, dv.x ) * 5.0 ) );
    c = mix( c, c * 0.13, HUB_IN( 0.31, 0.73 ) * ( 1.0 - sp ) );
    c = mix( c, c * 0.32, HUB_IN( 0.73, 0.78 ) );
    c = mix( c, min( c * 1.28, vec3( 1.0 ) ), HUB_IN( 0.78, 0.855 ) );
    c *= 1.0 - 0.22 * ( 1.0 - smoothstep( 0.2, 0.2 + aa, r ) );
    float ty = smoothstep( 0.855, 0.855 + aa, r );
    diffuseColor.rgb = mix( c, vec3( 0.055, 0.057, 0.06 ), ty );
    hubMetal = ( 1.0 - ty ) * ( 1.0 - 0.8 * HUB_IN( 0.31, 0.73 ) * ( 1.0 - sp ) );
    #undef HUB_IN
}
if ( uSnow > 0.01 && vLoc.y > vWheel.x ) diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.86, 0.90, 0.97 ), smoothstep( 0.35, 0.72, vON.y ) * uSnow * 0.94 );`)
            .replace("#include <roughnessmap_fragment>", "float roughnessFactor = kPaint ? 0.34 : kGlass ? 0.1 : kMetal ? mix( 0.86, 0.28, hubMetal ) : kLamp ? 0.3 : 0.86;")
            .replace("#include <opaque_fragment>", `{
    vec3 Vv = normalize( vViewPosition );
    vec3 Rw = inverseTransformDirection( reflect( -Vv, normal ), viewMatrix );
    float fr = pow( 1.0 - saturate( dot( normal, Vv ) ), 4.0 );
    vec3 sky = Rw.y > 0.0 ? mix( uSkyLo, uSkyHi, smoothstep( 0.0, 0.75, Rw.y ) ) : mix( uSkyLo, uGround, smoothstep( 0.0, 0.3, -Rw.y ) );
    if ( kPaint ) {
        outgoingLight += sky * ( 0.035 + 0.42 * fr ) * ( 0.55 + 0.45 * max( Rw.y, 0.0 ) );
        // (ci/glowup5: black, navy, wine red have next to no colour for the noon sun to shape — a flat cut-out. What shapes a dark
        //  car is what it mirrors: more sky on it, and a soft line of light along its shoulder. By the sky's own light: nothing at night)
        float dark = 1.0 - smoothstep( 0.03, 0.2, dot( vCar, vec3( 0.3, 0.6, 0.1 ) ) ), sh = ( vLoc.y - vSeam.w + 0.09 ) / 0.075;
        if ( dark > 0.0 ) outgoingLight += sky * dark * ( 0.05 * smoothstep( -0.25, 0.6, Rw.y ) + 0.13 * exp( -sh * sh ) * step( 0.55, abs( vON.x ) ) );
    }
    else if ( kGlass ) {
        // (the sky in the glass, a little stronger toward the top of each window — the roof line lit, the belt dark)
        float gy = smoothstep( vSeam.w + 0.04, vSeam.w + 0.5, vLoc.y );
        outgoingLight = outgoingLight * 0.45 + sky * ( 0.09 + 0.62 * fr ) * ( Rw.y > 0.0 ? 0.6 + 0.7 * smoothstep( 0.0, 0.5, Rw.y ) : 0.35 ) * ( 0.62 + 0.62 * gy );
        outgoingLight += uSkyLo * ( 0.03 + 0.11 * gy * gy );        // (the pale sky line along each window's top: glass reads as glass even on a black car)
    }
    else if ( kMetal ) outgoingLight += sky * ( 0.16 + 0.2 * fr ) * hubMetal;
    else if ( kLamp ) outgoingLight += vCar * uLamp;
}
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => truck ? "town-pkcar-truck" : "town-pkcar";
    // (a kerb car between the lens and her thins out along the line of sight like a tree's leaves — core/seethrough.js:
    //  on foot at the kerb the camera behind her used to have half the screen one car's flank)
    // ci/worldlook2 step 3: a kerb car's tube is WIDER at the lens (2.2 m, narrowing to 0.75 m by her) — walking the
    // sidewalk, a kerb car beside the camera filled a corner of the screen without being on the line itself
    if (solid) { m.userData.movingCars = true; return (NEAR_MAT[key] = m); }
    NEAR_MAT[key] = seeThrough(m, { all: true });
    const see = m.onBeforeCompile, seeKey = m.customProgramCacheKey;
    if (typeof location !== "undefined" && new URLSearchParams(location.search).get("cartube") === "0") return m;     // (the plain tube: before / after pictures)
    m.onBeforeCompile = function (sh, r) {
        see.call(this, sh, r);
        sh.fragmentShader = sh.fragmentShader.replace("float r = mix(uSeeR.x, uSeeR.y, h);", "float r = mix(" + CAR_TUBE[0].toFixed(2) + ", " + CAR_TUBE[1].toFixed(2) + ", h);");
    };
    m.customProgramCacheKey = function () { return seeKey.call(this) + "|cartube"; };
    return m;
}
/** One car of the near build as an object (a lifted kerb car: bumped, or by her on foot): an InstancedMesh of 1. */
export function nearCarObject(shape, paint, hero = false) {
    const g = nearGeometry(hero), mesh = new THREE.InstancedMesh(g, nearMaterial(), 1);
    const si = SHAPE_IDS.indexOf(shape);
    const sh = new Float32Array(3); if (si > 0) sh[si - 1] = 1;
    mesh.geometry = g;
    mesh.setMatrixAt(0, new THREE.Matrix4());
    mesh.setColorAt(0, new THREE.Color(paint || "#C3C8CE"));
    // (its own ishape: the shared geometry's instanced attribute belongs to the street's mesh — so a lifted car carries
    //  a geometry of its own that shares every vertex buffer)
    const own = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) own.setAttribute(k, a);
    own.setAttribute("ishape", new THREE.InstancedBufferAttribute(sh, 3));
    own.boundingBox = g.boundingBox; own.boundingSphere = g.boundingSphere;
    mesh.geometry = own;
    mesh.castShadow = false; mesh.receiveShadow = true;
    mesh.name = "town:pkcar:" + shape;
    const root = new THREE.Group();
    root.add(mesh);
    root.userData.pkShape = shape;
    return root;
}
/** A lifted car that's gone for good: its own bit of geometry goes, the vertex buffers it shares with every other near car stay. */
export function dropCarObject(root) {
    root.removeFromParent();
    root.traverse(o => {
        if (!o.isInstancedMesh || !/^town:pkcar:/.test(o.name)) return;
        const own = o.geometry;
        for (const k of Object.keys(own.attributes)) if (k !== "ishape") own.deleteAttribute(k);      // (dispose() would free every buffer it lists)
        own.dispose(); o.dispose();
    });
}
/** A street's near mesh: cap instances, each with its paint + shape (the geometry wrapper shares the vertex buffers). */
export function nearCarsMesh(cap, hero = false, { solid = false } = {}) {
    const g = nearGeometry(hero), own = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) own.setAttribute(k, a);
    const sh = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    sh.setUsage(THREE.DynamicDrawUsage);
    own.setAttribute("ishape", sh);
    own.boundingBox = g.boundingBox; own.boundingSphere = g.boundingSphere;
    const mesh = new THREE.InstancedMesh(own, nearMaterial(false, solid), cap);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.setColorAt(0, new THREE.Color(1, 1, 1));
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.count = 0;
    return mesh;
}
/** LOW's highway box trucks (lowfleet.js): cap instances of the truck build, each with its paint (the cab). */
export function truckMesh(cap) {
    const g = nearGeometry(false, true), own = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) own.setAttribute(k, a);
    own.setAttribute("ishape", new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3));
    own.boundingBox = g.boundingBox; own.boundingSphere = g.boundingSphere;
    const mesh = new THREE.InstancedMesh(own, nearMaterial(true, true), cap);      // (moving trucks: never cut — nearMaterial)
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.setColorAt(0, new THREE.Color(1, 1, 1));
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.count = 0;
    return mesh;
}
/** Set instance i's shape (one-hot over the three offsets). */
export function setShapeAt(mesh, i, shape) {
    const a = mesh.geometry.attributes.ishape, si = SHAPE_IDS.indexOf(shape);
    a.array[i * 3] = si === 1 ? 1 : 0; a.array[i * 3 + 1] = si === 2 ? 1 : 0; a.array[i * 3 + 2] = si === 3 ? 1 : 0;
}

// ── the near build as a plain template (a rest area's lot: merged with the lot like any model — features/exits) ──
// One mesh per colour (named Paint for the paint, so a placement's tint repaints it); the glass a little lighter than
// the instanced shader's (no sky gradient in a merged matte look).
const TPL = {};
export function nearTemplate(shape) {
    if (TPL[shape]) return TPL[shape];
    const S = nearSoup(SHAPES[shape]), N = normalsOf(S), groups = new Map();
    for (let t = 0; t < S.c.length; t++) {
        if (S.g[t] === 13) continue;                           // (no shade patch: the lot has its own ground)
        const kind = S.k[t], c = S.c[t];
        const key = kind === K.PAINT ? "Paint" : kind === K.GLASS ? "CarGlass" : "C" + c.join(",");
        let gr = groups.get(key);
        if (!gr) groups.set(key, gr = { p: [], n: [], c: kind === K.GLASS ? [0.11, 0.14, 0.17] : kind === K.LAMP ? c.map(v => Math.min(1, v * 1.1)) : c });
        for (let k = 0; k < 3; k++) { gr.p.push(...S.p[t * 3 + k]); const o = (t * 3 + k) * 3; gr.n.push(N[o], N[o + 1], N[o + 2]); }
    }
    const root = new THREE.Group();
    for (const [name, gr] of groups) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(gr.p, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(gr.n, 3));
        const col = new THREE.Color().setRGB(gr.c[0], gr.c[1], gr.c[2]);
        const m = new THREE.Mesh(g, Object.assign(new THREE.MeshStandardMaterial({ color: col }), { name: name === "Paint" ? "Paint" : name === "CarGlass" ? "CarGlass" : "CarPart" }));
        root.add(m);
    }
    return (TPL[shape] = root);
}
