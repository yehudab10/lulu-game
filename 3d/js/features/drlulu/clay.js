// features/drlulu/clay.js — 🫳 A FACE IS CLAY, PURE (Node imports it: scripts/tests3d/drlulurules.js). A face = ten places a hand can take hold of, two numbers each,
// −1…1 (0 = the way she / he walked in with), kept as twenty letters. bend() is the one place that says what a number does to a head: the chair, the street and the
// picture the customer brought all call it. The middle of a face has no handle and no words: nobody here touches it.
// Units: a head is a ball of radius 1 round (0, 0, 0), looking down +z, y up; x < 0 is the left of the picture.
export const ZONES = ["chin", "earL", "earR", "browL", "browR", "top", "cheekL", "cheekR", "hair", "smile"];
export const N = ZONES.length * 2;
export const zi = z => ZONES.indexOf(z) * 2;
const cl = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));
const A = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const blank = () => new Array(N).fill(0);
export const pack = f => Array.from({ length: N }, (_, i) => A[Math.round((cl(+f[i] || 0) + 1) * 30)]).join("");
export const unpack = s => { const t = String(s || ""); return Array.from({ length: N }, (_, i) => { const k = A.indexOf(t[i]); return k < 0 || k > 60 ? 0 : k / 30 - 1; }); };
/** { chin: [a, b], ears: [a, b] (both), … } → the twenty numbers. */
export function make(o = {}, base = null) {
    const f = base ? base.slice() : blank();
    for (const k in o) for (const z of ZONES.includes(k) ? [k] : [k.replace(/s$/, "") + "L", k.replace(/s$/, "") + "R"]) { const i = zi(z); if (i < 0) continue; f[i] = cl(f[i] + o[k][0]); f[i + 1] = cl(f[i + 1] + o[k][1]); }
    return f;
}

// ── what the numbers do ──
const sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** The tags a vertex can have (face.js finds them on the model): what it is made of. */
export const TAG = { skin: 0, hair: 1, ear: 2, mouth: 3, cheek: 4, eye: 5, hat: 6, neck: 7, brow: 8, hers: 9, wig: 10, shades: 11 };          // (hers: Lulu's own head, her eyes and mouth painted into it; wig: her hair, already off her forehead)
const front = (x, y) => 0.95 * Math.sqrt(Math.max(0.02, 1 - x * x - y * y / 1.04));      // (the head's front at x, y)
/** Lulu's own head: everything goes by where it is and nothing else (her eyes and mouth are let into it: a seam would open), and the middle of it stays where it was, to the hair. */
function bendHers(x, y, z, f, out) {
    bend(TAG.skin, x, y, z, f, out); const s = x < 0 ? -1 : 1, i = s < 0 ? 6 : 8, t = cl((s * x - 0.4) / 0.215), wb = sm(0.3, 0.5, y) * (1 - sm(0.68, 0.95, y)) * sm(0.02, 0.2, s * x) * sm(-0.1, 0.4, z); let dx = out[0] - x, dy = out[1] - y, dz = out[2] - z;
    dy += wb * ((f[i] * (1 - t) + f[i + 1] * (1 + t)) / 2) * 0.17; const wm = Math.exp(-(x * x / 0.16 + (y + 0.47) * (y + 0.47) / 0.045)) * sm(0.2, 0.6, z), a = f[18], b = f[19]; dx += x * (a > 0 ? a * 0.75 : a * 0.45) * wm; dy += b * 0.2 * (Math.min(1.5, x * x / 0.06) - 0.3) * wm;
    const k = 1 - (1 - sm(0.17, 0.32, Math.abs(x))) * sm(-0.36, -0.25, y) * (1 - sm(0.17, 0.3, y)) * sm(0.3, 0.6, z); out[0] = x + dx * k; out[1] = y + dy * k; out[2] = z + dz * k; return out;
}
/** (x, y, z) of a vertex with this tag, on the face f → out[0..2]. */
export function bend(tag, x, y, z, f, out) {
    if (tag === TAG.eye) { const s = x < 0 ? -1 : 1, w = Math.max(0, f[11]) * 0.06, i = s < 0 ? 12 : 14; out[0] = x + s * Math.max(0, f[i]) * 0.02; out[1] = y + w; out[2] = z; return out; }      // (eyes are never clay: they only ride along)
    if (tag === TAG.hers) return bendHers(x, y, z, f, out);
    const X = x, Y = y, Z = z;
    if (tag === TAG.neck) { out[0] = x; out[1] = y; out[2] = z; return out; }
    if (tag === TAG.mouth) {      // a smile: wider, and its corners up (or down), lying on the face as it goes
        const a = f[18], b = f[19], off = z - front(x, y), k = a > 0 ? 1 + a * 1.7 : 1 + a * 0.5, u = x / 0.184;
        x *= k; y = -0.447 + (y + 0.447) * (1 + 0.35 * Math.max(0, b) + 0.2 * Math.max(0, a)) + b * 0.2 * (u * u - 0.25) * (0.75 + 0.35 * Math.max(0, a)); z = front(x, y) + off;
    }
    if (tag === TAG.ear) {        // out and bigger; up into points, or down like a hound's
        const s = x < 0 ? -1 : 1, i = s < 0 ? 2 : 4, a = f[i], b = f[i + 1], k = a > 0 ? 1 + a * 2.3 : 1 + a * 0.55, t = cl((s * x - 0.84) / 0.3, 0, 1);
        const up = b > 0 ? sm(0, 0.24, y) : sm(0, -0.24, y);
        y = y * (1 + Math.max(-0.45, a * 1.5)) + b * (0.5 * up + 0.16 * t); x = s * (0.9 + (s * x - 0.9) * k); z = z * (1 + Math.max(0, a) * 0.5) - Math.max(0, a) * 0.12 * t;
    }
    const hair = tag === TAG.hair || tag === TAG.wig;
    if (hair) {       // up like a cake, or flat; out at the sides
        // (whoever sits down here has the hair pinned back off the forehead: that is where the eyebrows live)
        const pin = tag === TAG.wig ? 0 : sm(0.1, 0.45, Z) * sm(1.0, 0.72, Math.abs(X)); if (pin > 0 && Y < 0.7 && Y > -0.4) y += pin * (0.7 - y) * 0.86; if (pin > 0) z -= pin * 0.68 * Math.max(0, z - 0.95 * Math.sqrt(Math.max(0.3, 1.16 - X * X - Math.min(y, 0.85) ** 2 / 1.04)));
        const a = f[16], b = f[17]; const h = sm(-0.1, 1.15, y);
        y += b > 0 ? b * (tag === TAG.wig ? 0.6 : 0.95) * h * h : b * 0.045 * h; // (wide hair is a lot of hair: the sides and the back stand out in curls, what lies over the forehead stays there)
        const out_ = a > 0 ? a * sm(0.3, 0.95, Math.hypot(X, Z * 0.8)) * (1 - 0.85 * sm(0.1, 0.55, Z) * (1 - sm(0.75, 1.1, Math.abs(X)))) : 0, own = tag === TAG.wig ? 0.55 : 1, an = Math.atan2(X, -Z), curl = 1 + 0.34 * Math.sin(an * 7 + Y * 2.5) * Math.sin(Y * 8 + an * 2);
        x *= a > 0 ? 1 + 0.42 * own * out_ * curl : 1 + a * 0.09 * sm(0.35, 0.95, Math.abs(X)); if (a > 0 && Z < 0.2) z *= 1 + 0.35 * own * out_ * curl; z *= 1 + Math.max(0, b) * 0.1 * h;
    }
    if (tag === TAG.hat) y += Math.max(0, f[17]) * 0.95 * 0.98 + Math.min(0, f[17]) * 0.045;
    if (tag === TAG.shades) y += Math.max(0, f[17]) * 0.6 * sm(-0.1, 1.15, y) ** 2;
    // the forehead: everything over the eyes, and whatever lies on it
    { const a = f[10], b = f[11], w = sm(0.22, 1.0, Y); if (w > 0 && tag !== TAG.ear) { y += w * (b > 0 ? b * 0.62 : b * 0.22); x *= 1 + w * (a > 0 ? a * 0.34 : a * 0.24); z *= 1 + w * a * 0.12 * (Z > 0 ? 1 : 0.4); } }
    if (!hair || Y > -0.3) {
        // the chin: longer or shorter, wider or a point
        if (tag !== TAG.ear && tag !== TAG.hat && tag !== TAG.shades) { const a = f[0], b = f[1], w = sm(-0.36, -1.0, Y) * sm(-0.75, 0.15, Z); if (w > 0) { y += w * (b < 0 ? b * 0.75 : b * 0.3); x *= 1 + w * (a > 0 ? a * 0.75 : a * 0.62); z += w * (Math.max(0, -b) * 0.5 + Math.max(0, a) * 0.05); } }
        // the cheeks: a puff outward, and where it sits
        if (tag !== TAG.hat && tag !== TAG.shades && !hair && Z > -0.35) for (let s = -1; s < 2; s += 2) {
            const i = s < 0 ? 12 : 14, a = f[i], b = f[i + 1], c = tag === TAG.cheek, dx = c ? -0.08 : X - s * 0.76, dy = c ? -0.03 : Y + 0.28, dz = c ? 0.22 : Z - 0.52, d = dx * dx + dy * dy + dz * dz * 0.5; if (c && s * X < 0 || d > 1.1 || (!a && !b)) continue;
            const g = Math.exp(-d / 0.24) * sm(-0.35, 0.3, Z) * (c ? 1 : sm(0.17, 0.62, s * X)), p = a > 0 ? a * 0.42 : a * 0.15; x += s * g * p; z += g * p * 0.1; y += g * b * 0.3;      // (to the side, never forward: nothing in the middle of a face moves)
        }
    }
    out[0] = x; out[1] = y; out[2] = z; return out;
}
/** A point on an eyebrow: s = −1 | 1, t = −1 (toward the middle) … 1 (outside), row = 0 the real one, 1… the ones that were sold with it. → out (its middle line) */
export function brow(s, t, row, f, out) {
    const i = s < 0 ? 6 : 8, h = (f[i] * (1 - t) + f[i + 1] * (1 + t)) / 2, x = s * (0.4 + t * 0.215), y = 0.375 + (1 - t * t) * 0.05 + h * 0.17 * (h > 0 ? 1 : 0.55) + row * 0.15;
    bend(TAG.skin, x, Math.min(y, 0.9), front(x, Math.min(y, 0.9)), f, out); out[2] += 0.035 + (row ? 0.1 + row * 0.03 : 0); return out;      // (the ones nobody asked for go on over the hair)
}
/** Where a hand takes hold of each place (the finger goes to the nearest one). */
const AT = { chin: [0, -0.97, 0.35, 0], earL: [-1.05, 0, 0, 2], earR: [1.05, 0, 0, 2], top: [0, 0.6, 0.75, 0], cheekL: [-0.72, -0.28, 0.6, 0], cheekR: [0.72, -0.28, 0.6, 0], hair: [0, 1.12, 0.2, 1], smile: [0, -0.447, 0.95, 3] };
export function holdAt(z, f, out) {
    if (z === "browL" || z === "browR") return brow(z === "browL" ? -1 : 1, 0, 0, f, out);
    const [x, y, d, tag] = AT[z]; return bend(tag, x, y, d, f, out);
}

// ── a pull ──
/** What clay does: the places next door come along a little: [zone, how much of a, how much of b]. */
const NEXT = { chin: [["cheekL", 0, 0.2], ["cheekR", 0, 0.2], ["smile", 0, 0.14]], earL: [["cheekL", 0.2, 0.08]], earR: [["cheekR", 0.2, 0.08]], browL: [["top", 0, 0.1]], browR: [["top", 0, 0.1]],
    top: [["browL", 0.16, 0.16], ["browR", 0.16, 0.16]], cheekL: [["smile", 0.12, 0], ["chin", 0.1, 0]], cheekR: [["smile", 0.12, 0], ["chin", 0.1, 0]], hair: [["top", 0.06, 0.12]], smile: [["cheekL", 0.12, 0.06], ["cheekR", 0.12, 0.06]] };
/** Pull place z by (dx, dy) in head units. side: −1…1, which end of an eyebrow was taken (inner … outer). Changes f. → how far it went */
export function pull(f, z, dx, dy, side = 0, gain = 1) {
    const i = zi(z), s = /L$/.test(z) ? -1 : 1; let a = 0, b = 0;
    if (z === "browL" || z === "browR") { const o = (side + 1) / 2; a = dy / 0.22 * (1.35 - o * 1.1); b = dy / 0.22 * (0.25 + o * 1.1); }
    else if (z === "earL" || z === "earR") { a = s * dx / 0.36; b = dy / 0.55; }
    else if (z === "cheekL" || z === "cheekR") { a = s * dx / 0.34; b = dy / 0.3; }
    else if (z === "chin") { a = Math.abs(dx) < 1e-9 ? 0 : dx * (side < 0 ? -1 : 1) / 0.42; b = dy / 0.62; }
    else if (z === "smile") { a = dx * (side < 0 ? -1 : 1) / 0.3; b = dy / 0.26; }
    else { a = dx * (side < 0 ? -1 : 1) / 0.4; b = dy / 0.7; }      // (top, hair: away from the middle is wider, whichever side she took)
    a *= gain; b *= gain; const a0 = f[i], b0 = f[i + 1]; f[i] = cl(a0 + a); f[i + 1] = cl(b0 + b);
    const da = f[i] - a0, db = f[i + 1] - b0; for (const [n, ka, kb] of NEXT[z] || []) { const j = zi(n), same = /[LR]$/.test(z) ? (da + db) / 2 : 0; f[j] = cl(f[j] + (da + same * 0) * ka); f[j + 1] = cl(f[j + 1] + db * kb); }
    return Math.hypot(da, db);
}
/** Warm clay goes down by itself: chin, cheeks, ears, hair. k = how much. */
export function sag(f, k) { for (const [z, w] of [["chin", 1], ["cheekL", 0.8], ["cheekR", 0.8], ["earL", 0.7], ["earR", 0.7], ["hair", 0.6], ["browL", 0.3], ["browR", 0.3]]) { const i = zi(z); f[i + 1] = cl(f[i + 1] - k * w); if (/brow/.test(z)) f[i] = cl(f[i] - k * w * 0.6); } return f; }

// ── how good it is ──
/** 0…1: how much of the way from the face she got to the face in the picture she went. A miss of `slack` is no miss. */
export const SLACK = 0.09;
const miss = (f, want, w) => { let e = 0; for (let i = 0; i < N; i++) e += w[i] * Math.min(0.9, Math.max(0, Math.abs(f[i] - want[i]) - SLACK)); return e; };
export function close(f, from, want) { const w = want.map((v, i) => (Math.abs(v - from[i]) > 0.15 ? 1 : 0.6)), all = miss(from, want, w); return all <= 0 ? 1 : cl(1 - miss(f, want, w) / all, 0, 1); }
/** How far a face is from another, 0…: two people nobody would mix up are ≥ 0.3 apart. */
export const apart = (a, b) => { let e = 0; for (let i = 0; i < N; i++) e += Math.abs(a[i] - b[i]); return e / N * 2; };
/** The same face in a mirror. */
export const mirror = f => { const g = f.slice(); for (const [l, r] of [["earL", "earR"], ["browL", "browR"], ["cheekL", "cheekR"]]) for (let k = 0; k < 2; k++) { g[zi(l) + k] = f[zi(r) + k]; g[zi(r) + k] = f[zi(l) + k]; } return g; };
