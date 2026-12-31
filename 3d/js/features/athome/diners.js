// features/athome/diners.js — THE TWO HUNDRED (3.6; dinner.js): people at round tables, one instanced figure for each way of being dressed, bent in the shader. The processor says only where their hands and heads are, forty numbers for each; elbows, hips and knees come by themselves.
//     const D = new Diners({ seats, low, own }) → D.group      seats: [{ x, z, y, ry, d, … }] (dinnerset.js › seats)
//     every picture: D.set(i, P) for everybody, then D.done()          P = pose(does, t, ph, o): below; Lulu takes hers from the same function (dinner.js), so whoever changes a gesture changes it for all of them
// ═══ THE RULE (binding, scripts/tests3d/homedinner.js checks it) ═══  Two hundred people who each stretch ONE arm up or forward look like a salute at a rally, whatever they've got in their hands. That's never to be seen here, not for a second.
//     1. Nobody's elbow is ever straight: no hand farther from its shoulder than BENT (the shader doesn't let it either).   2. One hand by itself is never higher than the chin, except at the head (an ear, the nose, the hair), and never above the head.   3. Both up, elbows bent: that's all right.   4. A napkin is pink, always, whatever shines on it: the gleam leaves everything on a head alone (vColor, below). A white one with a point on it, two hundred times, is never to be seen here, not for a frame.
//     bent(P) → "" or what's wrong with it. A new gesture goes into GESTURES, and then it's checked.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = cl(k), k * k * (3 - 2 * k)), bump = (t, a, b) => (t > a && t < b ? sin((t - a) / (b - a) * PI) : 0);
/** Their measures: the middle of the head, half as wide as the head, the top of the table */
export const HEAD = [0, 1.30, 0.01], HR = 0.165, TOP = 0.745;

/** seconds: so long he writes on his cuff, and then the pen goes away and one can read it */
export const WROTE = 1.15;
export const BENT = 0.47, GESTURES = ["", "comb", "baton", "phone", "toss", "listens", "hat", "dance", "violin", "egg", "calls", "cobbler", "noseR", "noseL", "sneeze", "yawn", "stare", "dessert", "still", "lift", "chats", "seeks", "waits", "moved", "cuff", "rope", "please"];
export const bent = ({ R, L }) => { for (const [a, b, sd, n] of [[R, L, -1, "right"], [L, R, 1, "left"]]) { const l = Math.hypot(a[0] - sd * 0.165, a[1] - 1.01, a[2]), head = Math.hypot(a[0], a[1] - HEAD[1], a[2] - HEAD[2]); if (l > BENT + 1e-4) return `${n} arm ${l.toFixed(3)} long`; if (a[1] > 1.16 && b[1] <= 1.01 && head > 0.36) return `${n} hand alone in the air`; if (a[1] > 1.44 && b[1] < 1.30) return `${n} hand alone above the head`; } return ""; };
// ───────────── what they do ─────────────
/** What's in a hand */
export const IN = { fork: 1, roll: 2, spoon: 3, shoe: 4, both: 5, egg: 6, air: 7, sweet: 8 };
const { fork, roll, spoon, shoe, both, egg, air, sweet } = IN;
/** (from the far wall one sees neither a fork nor a hand: what one sees is a body that leans, hops, throws its head back. Every gesture needs one of these, and a big one, or the wave gets lost on its way; how far she does it herself: HERS.
 *  homedinner.js measures it: how much of the picture changes from "eating" to this.)
 *  where somebody's hands and head are. does: calls it by the name dinnercopy.js gives it · t: seconds since it began · ph: their own 0 … 1 · o: { beat: [seconds, number], up: they stand, talks: 0 | 1, odd: 0 | 1, wear: "mask" (they sit up and look left and right) }
 *  → { R, L: [x, y, z, what's in it, [up, round]: where that points], h: [nod, turn, tilt], g: mouth 0 … 1, s: [forward, tilt, turn], e: eyes shut 0 … 1, a: a roll in the air, hat: the shoe on their head, j: how far up they hop } in their own meters, she looks along +z, her right is −x */
export function pose(does, t, ph, o = {}) {
    const P = { hat: false, R: [-0.20, 0.80, 0.36, 0, [0.2, 0.3]], L: [0.20, 0.80, 0.34, 0, [0.2, -0.3]], h: [0.02, 0, 0], g: 0, s: [0.04, 0, 0], e: 0, a: null, j: 0 }, R = P.R, L = P.L; if (o.up) { R[0] = -0.33; R[1] = 0.80; R[2] = 0.10; L[0] = 0.33; L[1] = 0.80; L[2] = 0.10; }
    const to = (H, x, y, z, it = 0, up = 0, round = 0) => { H[0] = x; H[1] = y; H[2] = z; H[3] = it; H[4] = [up, round]; };
    switch (does) {
        case "": if (!o.up) { const w = 2.7 + 1.3 * ph, q = (t + ph * 9) % w / w, k = soft(bump(q, 0.15, 0.80) * 1.6); to(R, lerp(-0.10, -0.03, k), lerp(0.82, 1.215, k), lerp(0.40, 0.215, k), spoon, lerp(-0.2, 0.15, k), lerp(0.4, 1.5, k)); P.h[0] = lerp(0.20, 0.10, k); P.s[0] = 0.10; if (o.wear === "mask") { const u = sin(t * 1.5); P.s = [-0.12, 0, 0.45 * cl(u * 3, -1, 1)]; P.h[1] = 0.55 * cl(u * 3, -1, 1); P.h[0] = -0.05; P.j = 0.17; } P.g = 0.5 * bump(q, 0.38, 0.52); } break;
        case "comb": { const k = t % 0.95 / 0.95, d = soft(cl(k * 1.5)); to(R, -0.215, 1.42 - 0.16 * d, 0.03, fork, 0.75, 1.5); P.h = [0.05, 0, -0.62]; P.s = [0, 0.50 - 0.12 * d, 0]; P.e = 0.6; P.j = 0.08; break; }          // all of them tipped to one side, so the hair hangs down
        case "baton": { const [b, n] = o.beat || [9, 0], q = Math.exp(-b * 6), sd = n % 2 ? 1 : -1; to(R, -0.30 + sd * 0.05 * (1 - q), 1.25 - 0.35 * q, 0.22, fork, 1.1 - 1.1 * q, 0.2); to(L, 0.30 + sd * 0.05 * (1 - q), 1.25 - 0.35 * q, 0.22); P.h[0] = 0.45 * q - 0.25; P.s = [-0.12 + 0.34 * q, -sd * 0.34 * cl(b * 6), 0]; P.j = 0.24 * (1 - q); P.e = 0.35; break; }
        case "phone": { const a = sin(t * 1.1 + ph * 6) > -0.2; to(L, 0.175, 1.235, 0.045, roll, 1.25, 0.2); to(R, -0.33, 0.96 + (a ? 0.11 * sin(t * 5 + ph * 5) : -0.08), 0.22); P.s = [-0.16, -0.12, -0.75]; P.h = [0.03 + 0.05 * sin(t * 2.3 + ph * 7), -0.35, 0.45]; P.g = a ? 0.55 * abs(sin(t * 7.5 + ph * 4)) : 0; break; }          // turned away from the table: one doesn't want to be overheard
        case "toss": { const q = t / 0.72, n = Math.floor(q), k = q - n, a = n % 2 ? 1 : -1, y = 1.02 + 1.35 * 4 * k * (1 - k), up = 4 * k * (1 - k); to(R, -0.19, 0.98 - (a < 0 ? 0.08 * bump(k, 0, 0.25) : 0.06 * bump(k, 0.8, 1)), 0.33, air); to(L, 0.19, 0.98, 0.33); P.a = [lerp(a, -a, k) * 0.19, y + 0.02, 0.34]; P.j = 0.20 * (1 - up); P.h[0] = -0.62 * soft(up); P.s[0] = -0.24 * soft(up); P.g = 0.25; break; }
        // the shoe is a telephone: at the ear, and she nods, she nods, she nods
        case "listens": { const n = abs(sin(t * 4.4)); to(R, -0.205, 1.305, 0.03, shoe, -0.45, 0.75); P.h = [0.02 + 0.50 * n, 0.10, -0.25]; P.s = [-0.10 + 0.45 * n, 0.12, 0]; P.j = 0.14 * (1 - n); P.e = 0.3 * n; break; }
        // and it's a hat: with both hands, and then very straight, so it stays there
        case "hat": { const k = soft(cl(t / 0.45)), d = soft(cl((t - 1.5) / 0.5)), w = sin(t * 2.6); P.hat = t > 0.38; const x = lerp(0.12, 0.19, k), y = lerp(0.90, 1.43, k), z = lerp(0.33, 0.05, k); to(R, lerp(-x, -0.30, d), lerp(y, 0.88 + 0.03 * w, d), lerp(z, 0.16, d), P.hat ? 0 : shoe, 0.2, 1.2); to(L, lerp(x, 0.30, d), lerp(y, 0.88 - 0.03 * w, d), lerp(z, 0.16, d)); P.h = [-0.03, 0.12 * w * d, 0.10 * w * d]; P.s = [-0.10, 0.24 * w * d, 0]; P.j = 0.10 * bump(t, 0.25, 0.75) + 0.16 * k; P.g = 0.2 * (1 - d); break; }
        // under the cloth: what's there? And down with it again
        case "lift": { const k = soft(bump(t, 0.05, 1.45) * 1.4); to(R, -0.17, lerp(0.74, 0.92, k), 0.31); to(L, 0.17, lerp(0.74, 0.92, k), 0.31); P.h = [0.15 + 0.35 * k, 0, 0.20 * k]; P.s = [0.10 + 0.80 * k, 0.12 * k, 0]; P.g = 0.25 * k; break; }
        // the end: two of them talk to each other · one looks for his shoe
        case "chats": { const a = o.talks, w = sin(t * 5.3 + ph * 9); to(R, -0.17 - (a ? 0.07 * w : 0), a ? 0.93 + 0.06 * w : 0.80, a ? 0.27 : 0.21); to(L, 0.17 + (a ? 0.05 * w : 0), a ? 0.90 - 0.05 * w : 0.80, a ? 0.25 : 0.21); P.h = [a ? 0.03 + 0.05 * w : 0.05 + 0.12 * Math.max(0, sin(t * 3.1 + ph * 7)), 0, 0.10 * sin(t * 0.8 + ph * 6)]; P.g = a ? 0.6 * abs(sin(t * 7.9 + ph * 5)) : 0; P.s = [0.03, 0.05 * sin(t * 0.7 + ph * 8), 0]; break; }
        case "seeks": { const w = sin(t * 1.7); to(R, -0.20 + 0.06 * w, 0.88, 0.36); to(L, 0.20 + 0.06 * w, 0.92, 0.30); P.h = [0.10, 0.55 * w, 0]; P.s = [1.05, 0.10 * w, 0.30 * w]; break; }
        // the way in (dinnerway.js): hands folded · deeply moved · he writes it on his cuff · a rope in his left hand · and this way, please
        case "waits": to(R, -0.05, 0.80, 0.24); to(L, 0.05, 0.80, 0.25); P.h = [0.02 + 0.02 * sin(t * 1.3 + ph * 9), 0, 0.05 * sin(t * 0.6 + ph * 6)]; P.s = [0.02, 0.03 * sin(t * 0.8 + ph * 8), 0]; break;
        case "moved": { const k = soft(cl(t / 0.6)); to(R, lerp(-0.30, -0.035, k), lerp(0.80, 1.00, k), 0.21); to(L, lerp(0.30, 0.045, k), lerp(0.80, 0.96, k), 0.20); P.h = [-0.16 * k, 0, 0.20 * k + 0.03 * sin(t * 1.6)]; P.s = [-0.06 * k, 0.04 * sin(t * 1.6), 0]; P.e = 0.85 * k; P.g = o.talks ? 0.55 * abs(sin(t * 6.5)) : 0; break; }
        case "cuff": { const w = sin(t * 9); to(L, 0.02, 0.98, 0.33); const k = soft(cl((t - WROTE) / 0.35)); to(R, lerp(-0.09 + 0.022 * w, -0.27, k), lerp(1.05 + 0.010 * sin(t * 17), 0.97, k), lerp(0.34, 0.25, k)); P.h = [0.34 - 0.10 * k, -0.05, 0.10 + 0.10 * k]; P.s = [0.06, 0, 0]; break; }
        case "rope": to(L, 0.30, 0.90, 0.30); to(R, -0.24, 0.86, 0.12); P.h = [-0.06, 0, 0]; P.s = [-0.03, 0, 0]; break;
        case "please": { const k = soft(cl(t / 0.5)); to(L, 0.30, 0.90, 0.30); to(R, lerp(-0.24, -0.40, k), lerp(0.86, 0.94, k), lerp(0.12, 0.30, k)); P.h = [0.12 * k, 0, 0.06 * k]; P.s = [0.30 * k, 0, 0]; P.g = o.talks ? 0.55 * abs(sin(t * 7.3)) : 0; break; }
        case "dance": { const w = t * 5.2, a = Math.max(0, sin(w)), b = Math.max(0, -sin(w)), g = 0.05 * sin(w * 0.25); to(R, -0.085 + g, 0.88 + 0.10 * a, 0.36, both, -1.2 + 0.7 * a, -0.4); to(L, 0.085 + g, 0.88 + 0.10 * b, 0.36, both, -1.2 + 0.7 * b, 0.4); P.h = [0.20, 0, 0.35 * sin(w * 0.5)]; P.s = [0.20, 0.52 * sin(w * 0.5), 0]; P.j = 0.14 * abs(cos(w * 0.5)); break; }
        case "violin": { const w = sin(t * 3.1); to(L, 0.225, 1.125, 0.26, shoe, 0.12, 1.0); to(R, -0.04 - 0.11 * w, 1.13 + 0.05 * w, 0.30, fork, 0.25, 1.35); P.h = [0.10, 0.18, 0.50]; P.s = [-0.05, -0.32 - 0.24 * w, 0.20 * w]; P.j = 0.12; P.e = 0.85; break; }
        case "egg": { const w = sin(t * 2.2); to(R, -0.06 + 0.02 * w, 0.98 + 0.015 * sin(t * 3.7), 0.33, egg, 0.05, 0.1); to(L, 0.38, 0.92 + 0.05 * w, 0.05); P.h = [0.16, 0.08, 0.10 * w]; P.g = 0.25; P.s = [-0.12, 0.30 * w, 0]; P.j = 0.38; break; }          // half up from the chair, on tiptoe: it mustn't fall
        case "calls": { const k = soft(cl(sin(t * 1.9) * 2 + 0.5)); to(L, 0.175, 1.235, 0.045, roll, 1.25, 0.2); to(R, -0.205, 1.305, 0.03, shoe, -0.45, 0.75); P.h = [0.03, lerp(0.42, -0.42, k), lerp(0.20, -0.20, k)]; P.s = [-0.08, lerp(-0.22, 0.22, k), lerp(0.70, -0.70, k)]; P.j = 0.08; P.g = 0.6 * abs(sin(t * 8)); break; }
        case "cobbler": { const k = t % 0.42 / 0.42, h = abs(cos(k * PI)); to(L, 0.07, 0.94, 0.38, shoe, -0.1, -0.9); to(R, -0.05, 0.93 + 0.16 * h, 0.34, spoon, 0.1 + 0.7 * h, 0.8); P.h = [0.42 - 0.22 * h, 0, 0]; P.s[0] = 0.62 - 0.30 * h; P.j = 0.05 * h; break; }
        case "noseR": to(R, -0.015 + 0.010 * sin(t * 24), 1.262, 0.215, 0, 1.2, 0.5); P.h = [-0.10, 0, -0.45]; P.s = [-0.22, 0.46 + 0.05 * sin(t * 12), 0]; P.j = 0.10; break;
        case "noseL": to(L, 0.015 + 0.010 * sin(t * 24), 1.262, 0.215, 0, 1.2, -0.5); P.h = [-0.10, 0, 0.45]; P.s = [-0.22, -0.46 + 0.05 * sin(t * 12), 0]; P.j = 0.10; break;
        case "sneeze": { const a = cl(t / 0.65), up = t < 0.72 ? 1 : 0, b = up ? 0 : Math.exp(-Math.max(0, t - 1.05) * 3) * cl((t - 0.72) * 14); P.h[0] = -0.62 * soft(a) * up + 0.50 * b; P.s[0] = -0.42 * soft(a) * up + 0.92 * b; P.j = 0.22 * soft(a) * up; P.g = up ? 0.7 * a : 0.6 * b; P.e = a; to(L, 0.09, lerp(0.95, 1.16, a), 0.27); break; }          // back, back, back … and all their heads go down at once
        case "yawn": { const k = soft(bump(t, 0.1, 2.7) * 1.5); to(R, lerp(-0.22, -0.30, k), lerp(0.85, 1.32, k), lerp(0.34, 0.02, k)); to(L, lerp(0.22, 0.28, k), lerp(0.85, 1.30, k), lerp(0.34, 0.02, k)); P.g = k; P.e = k; P.h[0] = -0.62 * k; P.s[0] = -0.46 * k; P.j = 0.10 * k; break; }
        case "stare": to(R, -0.07, 1.06, 0.30, spoon, 0.35, 1.2);          /* (the spoon stops on its way to the mouth) */ P.g = 0.12; P.h[0] = -0.05; P.s = [-0.16, 0, 0]; P.j = 0.30; break;
        case "dessert": { const k = soft(bump(t, 0.2, 1.7) * 1.5), m = t > 1.2 ? cl((t - 1.2) * 3) : 0; to(R, lerp(-0.10, -0.03, k), lerp(0.84, 1.215, k), lerp(0.40, 0.215, k), spoon, lerp(-0.2, 0.15, k), lerp(0.4, 1.5, k)); P.e = m * 0.9; P.h = [0.10 - 0.65 * m, 0, 0.12 * m * sin(t * 2.4)]; P.s = [0.10 - 0.48 * m, 0.24 * m * sin(t * 2.4), 0]; P.j = 0.05 * m; P.g = 0.5 * bump(t, 0.7, 1.2); break; }
        case "still": P.h = [-0.70, 0, 0.10 * sin(t * 1.7 + ph)]; P.s = [-0.42, 0.10 * sin(t * 1.7 + ph), 0]; to(R, -0.30, 0.86, 0.30); to(L, 0.30, 0.86, 0.30); break;          // (a spoon on one's nose: right back, and don't move)
    }
    return P;
}

/** She sits right before the lens: of what their bodies do she does this much */
export const HERS = { s: 0.42, h: 0.55, j: 0.45 };
/** Whoever bends far forward still has his hands on the table, not in it. H: a hand · a: how far he's bent · up: how far he's off the chair → changes H */
export const onTable = (H, a, up) => { if (H[1] > 1.0 && a < 0.3) return H; const c = cos(a), n = sin(a), y = H[1] - 0.52, z = H[2], Y = 0.52 + up + y * c - z * n, Z = y * n + z * c; if (Y > 0.81 || Z < 0.2) return H; const y2 = 0.29 - up; H[1] = 0.52 + y2 * c + Z * n; H[2] = Z * c - y2 * n; const x = H[0] - Math.sign(H[0] || 1) * 0.165, q = H[1] - 1.01, l = Math.hypot(x, q, H[2]); if (l > BENT) { const k = BENT / l; H[0] = Math.sign(H[0] || 1) * 0.165 + x * k; H[1] = 1.01 + q * k; H[2] *= k; } return H; };
// ───────────── what they're made of ─────────────
const C_ = new THREE.Color();
/** kind: 0 its own color · 1 their clothes · 2 their hair · 3 their skin · 4 what goes with it. joint: 0 body · 1 head · 2 3 4 right arm, forearm, hand · 5 6 7 left · 8 legs · 9 mouth · 10 eyes */
const part = (g, joint, kind = 0, col = "#ffffff") => { const n = g.attributes.position.count, s = new Float32Array(n * 2), c = new Float32Array(n * 3); C_.set(col); for (let i = 0; i < n; i++) { s[i * 2] = joint; s[i * 2 + 1] = kind; c.set([C_.r, C_.g, C_.b], i * 3); } g.setAttribute("stuff", new THREE.BufferAttribute(s, 2)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.deleteAttribute("uv"); return g.index ? g.toNonIndexed() : g; };
const cyl = (a, b, h, n, y = 0, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open).translate(0, y, 0), ball = (r, n, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, n, m).scale(sx, sy, sz).translate(x, y, z), cap = (r, n, m, th, x, y, z, tilt = 0) => new THREE.SphereGeometry(r, n, m, 0, 2 * PI, 0, th).rotateX(tilt).translate(x, y, z);
/** a limb: along y from 0 to 1 (the shader puts it between two points) */
const limb = (a, b, n) => new THREE.CylinderGeometry(b, a, 1, n, 1, true).translate(0, 0.5, 0);
/** look: 0 a man, hair cut short · 1 a man without much of it · 2 a lady, her hair up · 3 a lady, her hair down */
function figure(look, fine) {
    const L = [], n = fine ? 12 : 6, lady = look > 1, [hx, hy, hz] = HEAD, a = (...q) => L.push(part(...q));
    // body
    a(new THREE.CylinderGeometry(lady ? 0.135 : 0.165, lady ? 0.130 : 0.150, 0.30, n, 1, true).scale(1, 1, 0.68).translate(0, 0.90, 0), 0, 1); a(cyl(lady ? 0.130 : 0.150, 0.175, 0.28, n, 0.62, true).scale(1, 1, 0.80), 0, 1); a(cyl(0.05, lady ? 0.135 : 0.165, 0.07, n, 1.08, true).scale(1, 1, 0.70), 0, lady ? 3 : 1); if (fine) a(cyl(0.048, 0.052, 0.10, 8, 1.13, true), 0, 3);
    if (!lady) { const s = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([-0.062, 1.085, 0.075, 0, 0.80, 0.122, 0.062, 1.085, 0.075, -0.062, 1.085, 0.075, 0, 0.80, 0.122, 0.062, 1.085, 0.075], 3)); s.computeVertexNormals(); L.push(part(s, 0, 0, "#f4efe4")); a(new THREE.ConeGeometry(0.026, 0.05, 4).rotateZ(PI / 2).translate(-0.026, 1.085, 0.092), 0, 4); a(new THREE.ConeGeometry(0.026, 0.05, 4).rotateZ(-PI / 2).translate(0.026, 1.085, 0.092), 0, 4); }
    else if (fine) a(new THREE.TorusGeometry(0.062, 0.011, 5, 14).rotateX(PI / 2 - 0.25).translate(0, 1.105, 0.006), 0, 4);
    // head
    a(ball(HR, fine ? 16 : 8, fine ? 11 : 6, hx, hy, hz, 1, 1.02, 0.95), 1, 3); const H = fine ? [16, 6] : [8, 3];
    if (look === 0) a(cap(HR * 1.07, ...H, 1.75, hx, hy + 0.010, hz - 0.018, -0.55), 1, 2); else if (look === 1) { a(new THREE.TorusGeometry(HR * 0.93, 0.040, 4, fine ? 12 : 7, PI * 1.15).rotateX(PI / 2).rotateY(PI * 1.075).translate(hx, hy + 0.005, hz - 0.012), 1, 2); if (fine) a(ball(0.030, 8, 5, 0, hy - 0.045, hz + 0.150, 2.1, 0.62, 0.7), 1, 2); }
    else if (look === 2) { a(cap(HR * 1.08, ...H, 1.72, hx, hy + 0.012, hz - 0.020, -0.60), 1, 2); a(ball(0.082, fine ? 9 : 6, fine ? 7 : 4, 0, hy + 0.175, hz - 0.070), 1, 2); } else { a(cap(HR * 1.09, ...H, 1.72, hx, hy + 0.012, hz - 0.020, -0.60), 1, 2); a(cyl(HR * 1.05, HR * 1.16, 0.20, fine ? 12 : 7, hy - 0.10, true).scale(1, 1, 0.72).translate(0, 0, -0.055), 1, 2); }
    for (const s of [-1, 1]) { a(ball(fine ? 0.029 : 0.033, fine ? 9 : 4, fine ? 7 : 3, s * 0.062, hy + 0.008, hz + 0.137, 0.85, 1.20, 0.5), 10, 0, "#2a1c18"); if (fine) { a(ball(0.0095, 5, 4, s * 0.062 + 0.008, hy + 0.022, hz + 0.150), 10, 0, "#ffffff"); a(ball(0.022, 6, 4, s * 0.105, hy - 0.040, hz + 0.112, 1, 0.7, 0.5), 1, 0, "#e59a86"); } }
    if (fine) a(ball(0.020, 7, 5, 0, hy - 0.022, hz + 0.158), 1, 3); a(ball(0.026, fine ? 9 : 5, fine ? 6 : 3, 0, hy - 0.072, hz + 0.132, 1.35, 1, 0.5), 9, 0, "#7a2a2c");
    // arms, hands
    for (const j of [2, 5]) { a(limb(0.050, 0.042, fine ? 7 : 4), j, 1); a(limb(0.042, 0.034, fine ? 7 : 4), j + 1, lady ? 3 : 1); a(ball(0.045, fine ? 8 : 5, fine ? 6 : 3), j + 2, 3); }
    // legs: y 0 the floor … 0.5 the hips
    if (lady) a(cyl(0.170, 0.235, 0.46, n, 0.27, true), 8, 1); else for (const s of [-1, 1]) a(cyl(0.080, 0.060, 0.48, fine ? 7 : 4, 0.26, true).translate(s * 0.085, 0, 0), 8, 1); for (const s of [-1, 1]) a(ball(0.055, fine ? 7 : 4, fine ? 4 : 3, s * 0.085, 0.03, 0.05, 0.85, 0.6, 1.6), 8, 0, "#241a1e");
    return mergeGeometries(L, false);
}
/** the things. Here `kind` is what has to be in that hand (or on that head) for it to be there at all */
const inHand = (g, codes, col, f = g) => codes.flatMap(([j, c]) => [part(f.clone(), j, c, col)]);
export const forkShape = () => mergeGeometries([new THREE.BoxGeometry(0.016, 0.15, 0.010).translate(0, 0.02, 0), new THREE.BoxGeometry(0.056, 0.022, 0.010).translate(0, 0.103, 0), ...[-0.022, 0, 0.022].map(x => new THREE.BoxGeometry(0.011, 0.062, 0.010).translate(x, 0.142, 0))]), spoonShape = () => mergeGeometries([new THREE.BoxGeometry(0.015, 0.15, 0.010).translate(0, 0.02, 0), new THREE.SphereGeometry(0.038, 8, 5).scale(0.85, 1.2, 0.35).translate(0, 0.128, 0)].map(g => g.index ? g.toNonIndexed() : g)), rollShape = () => new THREE.SphereGeometry(0.066, 8, 6).scale(0.85, 1.35, 0.8), shoeShape = (k = 1) => { /* seen from the side: a pump, its toe up, its heel out to the side (−z), as thick as a foot */ const P = [[-0.030, -0.060], [0.052, -0.060], [0.050, 0.000], [0.026, 0.050], [0.022, 0.115], [0.044, 0.205], [0.036, 0.236], [0.004, 0.238], [-0.026, 0.190], [-0.052, 0.090], [-0.044, 0.010], [-0.110, -0.036], [-0.112, -0.058]], S = new THREE.Shape(P.map(([z, y]) => new THREE.Vector2(z * k, y * k))), g = new THREE.ExtrudeGeometry(S, { depth: 0.062 * k, bevelEnabled: false }); g.translate(0, 0, -0.031 * k).rotateY(-PI / 2); return g; };
/** the same shoe on a head: its sole down, its toe forward and a little to the side */
export const hatShape = k => shoeShape(k).rotateX(-PI / 2).translate(0, 0, 0.10 * k).rotateY(PI - 0.75);
export const napkinShape = () => { const p = [], T = [0, 0.125, 0], q = []; for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 4, c = i % 2 === 0; q.push([cos(a) * (c ? 0.225 : 0.165), c ? -0.055 : 0.015, sin(a) * (c ? 0.225 : 0.165)]); } for (let i = 0; i < 8; i++) { const a = q[i], b = q[(i + 1) % 8], m = v => [v[0] * 0.55, 0.095 + v[1] * 0.2, v[2] * 0.55]; p.push(...T, ...m(b), ...m(a), ...m(a), ...m(b), ...b, ...m(a), ...b, ...a); } const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
export const maskShape = () => { const p = [], n = 6, top = [], low = []; for (let i = 0; i <= n; i++) { const a = -1.35 + 2.7 * i / n; top.push([sin(a) * 0.180, 0.012, cos(a) * 0.182]); low.push([sin(a) * 0.150, -0.075 - 0.095 * cos(a), cos(a) * 0.175 + 0.012]); } for (let i = 0; i < n; i++) p.push(...top[i], ...low[i], ...low[i + 1], ...top[i], ...low[i + 1], ...top[i + 1]); const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
export const PINK = "#e5667f", SILVER = "#eef3f5", CRUST = "#d8954a", RED = "#c8303f";

const GL = `
uniform float neck;attribute vec2 stuff;attribute vec4 iM,iA,iB,iC,iD,iE,iF,iP;
vec3 dCol(float c){vec3 v=vec3(floor(c/65536.),mod(floor(c/256.),256.),mod(c,256.))/255.;return v*v*(v*.3+.7);}
vec3 dDir(vec2 a){return vec3(cos(a.x)*sin(a.y),sin(a.x),cos(a.x)*cos(a.y));}
mat3 dFr(vec3 y){vec3 x=normalize(cross(y,abs(y.z)>.92?vec3(0.,1.,0.):vec3(0.,0.,1.)));return mat3(x,y,cross(x,y));}
void dR(inout vec2 p,float a){float c=cos(a),s=sin(a);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void dHead(inout vec3 p,inout vec3 n){vec3 o=vec3(0.,1.12,0.);p-=o;dR(p.xy,iC.z);dR(n.xy,iC.z);vec2 q=p.yz,m=n.yz;dR(q,iC.x);dR(m,iC.x);p.yz=q;n.yz=m;q=p.zx;m=n.zx;dR(q,iC.y);dR(m,iC.y);p.zx=q;n.zx=m;p+=o;p.y+=neck;}
void dArm(float sd,vec3 H,out vec3 S,out vec3 E,out vec3 W){S=vec3(sd*.165,1.01,0.);vec3 d=H-S;float l=clamp(length(d),.06,.47);d=normalize(d);W=S+d*l;vec3 o=normalize(vec3(sd*.9,-1.,-.45));o=normalize(o-d*dot(o,d));E=S+d*l*.5+o*sqrt(max(0.,.0845-l*l*.25));}
void dSeg(inout vec3 p,inout vec3 n,vec3 a,vec3 b){mat3 m=dFr(normalize(b-a));p=mix(a,b,p.y)+m*vec3(p.x,0.,p.z);n=m*n;}
void dMove(inout vec3 p,inout vec3 n){
int j=int(stuff.x+.5);bool gone=iD.w<-.82;
#ifdef THING
float c=stuff.y,far=1.+.55*smoothstep(1.4,5.,length(iM.xy));if(j==12){float f=floor(iF.z*.5)/8.;if(f<.06||fract(sin(dot(floor(iM.xy*4.+.5),vec2(12.99,78.23)))*43758.55)>.17){p=vec3(0.,-50.,0.);return;}p=p*f*(.14+.24*far)+vec3(iM.x+.12*cos(iM.z),0.,iM.y);p.y+=iP.w+iM.w*(1.56+max(0.,iD.w));return;}if(j!=1)p*=far;else if(c>2.5){vec3 o=c<5.5?vec3(0.,1.30,.19):vec3(0.,1.47,0.);p=o+(p-o)*far;}else if(c>1.5){p.y*=1.35;}
if(j==1){if(c<2.5){float k=iF.w;k=c<1.5?(k<=1.?k:max(0.,1.-(k-1.)*3.)):max(0.,k-1.);if(k<.02)gone=true;vec3 o=vec3(0.,1.30,.01);p*=k;p=o+(c<1.5?vec3(0.,.120-.10*(1.-k),-.01):vec3(0.,-.03,0.))+p;}
 else{float f=c<5.5?step(1.5,mod(iF.y,4.)):step(3.5,iF.y);if(f<.5)gone=true;}dHead(p,n);}
else if(j==11){if(abs(iA.w-7.)>.4)gone=true;p+=iE.xyz;}
else{float w=j==4?iA.w:iB.w;if(abs(w-c)>.4)gone=true;vec3 S,E,W;dArm(j==4?-1.:1.,j==4?iA.xyz:iB.xyz,S,E,W);mat3 m=dFr(dDir(j==4?iE.xy:iE.zw));p=W+m*p;n=m*n;}
#else
if(j==1&&stuff.y>1.5&&stuff.y<2.5){float k=iF.w<=1.?iF.w:max(0.,1.-(iF.w-1.)*3.);vec3 c=vec3(0.,1.30,0.),d=p-c;float l=length(d);if(d.y>-.02)p=c+d*mix(1.,min(1.,.156/l),k);}/* (under a napkin no hair sticks up) */
if(j==1||j==9||j==10){vec3 o=vec3(0.,1.228,.14);if(j==9){p-=o;p.y*=.30+2.2*iC.w;p.x*=1.-.25*iC.w;p.y-=.012*iC.w;p+=o;}if(j==10)p.y=1.308+(p.y-1.308)*(1.-.9*mod(iF.z,2.));dHead(p,n);}
else if(j>=2&&j<=7){vec3 S,E,W;bool r=j<5;dArm(r?-1.:1.,r?iA.xyz:iB.xyz,S,E,W);int k=r?j:j-3;if(k==2)dSeg(p,n,S,E);else if(k==3)dSeg(p,n,E,W);else p+=W;}
#endif
if(j==8){float v=p.y/.5,s=smoothstep(.12,.42,iD.w),fy=smoothstep(.50,.75,iD.w)*.46;vec3 a=vec3(p.x,v>.5?.46+(p.z*.55):v*.92,v>.5?(1.-v)*.76+.0:.38+p.z*.55),b=vec3(p.x,mix(fy,.52+iD.w,v),p.z);a.y-=min(0.,iD.w)*-1.;p=mix(a,b,s);p.z+=iF.x;}
else{if(j==0&&p.y>1.15)p.y+=neck;float a=iD.z;vec2 q=p.zx,m=n.zx;dR(q,a);dR(m,a);p.zx=q;n.zx=m;vec3 o=vec3(0.,.52,0.);p-=o;q=p.yz;m=n.yz;dR(q,iD.x);dR(m,iD.x);p.yz=q;n.yz=m;dR(p.xy,iD.y);dR(n.xy,iD.y);p+=o;p.y+=iD.w;p.z+=iF.x;}
p*=iM.w;vec2 q=p.zx,m=n.zx;dR(q,iM.z);dR(m,iM.z);p.zx=q;n.zx=m;p.xz+=iM.xy;p.y+=iP.w;if(gone)p=vec3(0.,-50.,0.);}
`;
function material(thing, neck) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: thing ? THREE.DoubleSide : THREE.FrontSide }); m.name = thing ? "DinnerThings" : "Diners"; if (thing) m.defines = { THING: 1 };
    m.onBeforeCompile = s => { s.uniforms.neck = neck; s.vertexShader = GL + s.vertexShader.replace("#include <color_vertex>", thing ? "vColor=color;if(stuff.x>3.5?abs(stuff.y-4.)<.1&&stuff.x<7.5:stuff.y>5.5){float h=fract(iP.x*.00137+iP.y*.0021+iP.z*.0033);vColor=.10+.62*pow(.5+.5*cos(6.2832*(h+vec3(0.,.33,.67))),vec3(1.4));}{float f=floor(iF.z*.5)/8.;vColor=mix(vColor,vec3(1.9),stuff.x>11.5?1.:stuff.x>.5&&stuff.x<1.5&&(stuff.y<4.5||stuff.y>5.5)?0.:f*.85);}/* (everybody has taken off a shoe of their own) */" : "{float k=stuff.y;vColor=k<.5?color:k<1.5?dCol(iP.x):k<2.5?dCol(iP.y):k<3.5?dCol(iP.z):vec3(.85,.62,.22);}").replace("#include <beginnormal_vertex>", "vec3 objectNormal=normal;vec3 dP=position;dMove(dP,objectNormal);").replace("#include <begin_vertex>", "vec3 transformed=dP;"); };
    m.customProgramCacheKey = () => "diners" + !!thing; return m;
}
const HAIR = ["#2a1c18", "#4a3022", "#7a4a26", "#b07a3c", "#8f8a86", "#d8d3ca", "#1d1718", "#93401f"], SKIN = ["#f6d0ae", "#eebf96", "#dba67c", "#c18a60", "#96603f", "#f3c7a2"], GOWN = ["#2e7f8f", "#8d2f57", "#e0a23a", "#4b7a4e", "#c4512f", "#6a4f9c", "#33579b", "#d77f8e", "#f0d9b0"], SUIT = ["#262a3a", "#2f2530", "#3a2f2a", "#24333a", "#4a2a34"];
const hash = (i, k = 0) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, num = c => new THREE.Color(c).getHex(), KEYS = ["iM", "iA", "iB", "iC", "iD", "iE", "iF", "iP"];

/** how the i-th is dressed: figure() */
export const dressed = i => Math.floor(hash(i, 3) * 4);
export class Diners {
    constructor({ seats, low = false, own = x => x }) {
        this.seats = seats; const n = this.n = seats.length, g = this.group = new THREE.Group(), neck = this.neck = { value: 0 }, mat = own(material(false, neck)), things = own(material(true, neck)); /* (neck: how much longer, in meters. The doorman) */ g.name = "Diners";
        // everybody belongs to one of eight lists: how they're dressed, and whether they sit close by
        const lists = Array.from({ length: 8 }, () => []); seats.forEach((s, i) => { s.look = s.look ?? dressed(i); lists[s.look + (s.near && !low || s.near === 2 ? 0 : 4)].push(i); }); this.at = new Array(n); this.parts = [];
        const mesh = (geo, m, L, src) => { const G = own(new THREE.InstancedBufferGeometry()); for (const k in geo.attributes) G.setAttribute(k, geo.attributes[k]); G.instanceCount = L; const A = src || Object.fromEntries(KEYS.map(k => [k, new THREE.InstancedBufferAttribute(new Float32Array(L * 4), 4).setUsage(k === "iM" || k === "iP" ? THREE.StaticDrawUsage : THREE.DynamicDrawUsage)])); for (const k of KEYS) G.setAttribute(k, A[k]); const M = new THREE.Mesh(G, m); M.frustumCulled = false; g.add(M); return { A, M }; };
        lists.forEach((L, k) => { if (!L.length) return; const p = mesh(own(figure(k % 4, k < 4)), mat, L.length); p.M.name = "Diners" + k; p.n = L.length; this.parts.push(p); L.forEach((i, q) => { this.at[i] = [p, q]; this.fixed(i); }); });
        // what they've got in their hands: one list of all of them, the same numbers once more
        const T = this.T = {}, ng = q => (q.index ? q.toNonIndexed() : q), J = c => [[4, c], [7, c]], lay = (name, l) => { const p = mesh(own(mergeGeometries(l, false)), things, n, this.all); if (!this.all) this.all = p.A; p.M.name = "Dinner_" + name; T[name] = p.M; };
        // (flat ones, seen from both sides: two hundred of them. What isn't in anybody's hand isn't drawn at all: done(used))
        const quad = (w, y0, y1, x = 0) => new THREE.PlaneGeometry(w, y1 - y0).translate(x, (y0 + y1) / 2, 0).toNonIndexed(), F = mergeGeometries([quad(0.022, -0.055, 0.095), quad(0.066, 0.090, 0.118), quad(0.016, 0.115, 0.180, -0.025), quad(0.016, 0.115, 0.180), quad(0.016, 0.115, 0.180, 0.025)]), S = mergeGeometries([quad(0.020, -0.055, 0.095), new THREE.CircleGeometry(0.040, 6).scale(1, 1.25, 1).translate(0, 0.132, 0).toNonIndexed()]), B = ng(new THREE.SphereGeometry(0.070, 6, 4).scale(0.85, 1.35, 0.8)), H = ng(shoeShape(1.05).rotateY(PI / 2));
        for (const q of [F, S, B]) q.scale(1.45, 1.35, 1.45); H.scale(1.2, 1.2, 1.2); /* (and as much as half as large again the farther away: dMove) */ lay("napkin", [part(napkinShape().scale(1.12, 1.1, 1.12), 1, 1, PINK), part(maskShape(), 1, 2, PINK)]); lay("silver", [...inHand(F, [...J(fork), ...J(both)], SILVER), ...inHand(S, [...J(spoon), [4, egg]], SILVER), part(S.clone().rotateZ(PI).translate(0, 1.375, 0.200), 1, 5, SILVER)]);
        { const g = new THREE.BufferGeometry(), p = [], e = 0.045; for (const [w, h] of [[0.30, e], [e, 0.40]]) for (const q of [[[-w, 0], [0, -h], [w, 0]], [[-w, 0], [w, 0], [0, h]]]) for (const [x, y] of q) p.push(x, y * 0.86, -y * 0.5); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); lay("gleam", [part(g, 12, 0, "#ffffff")]); }          // a star of four points over whoever it has just got to
        lay("phones", inHand(B, J(roll), CRUST)); lay("dance", [4, 7].map(j => part(B.clone().translate(0, 0.17, 0), j, both, CRUST))); lay("egg", [part(B.clone().rotateX(PI / 2).translate(0, 0.128, -0.055), 4, egg, CRUST)]); lay("air", [part(B.clone(), 11, air, CRUST)]); lay("hat", [part(hatShape(1.26).translate(0, 1.545, 0.0), 1, 6, RED)]); lay("shoeR", inHand(H, [[4, shoe]], RED)); lay("shoeL", inHand(H, [[7, shoe]], RED)); for (const q of [F, S, B, H]) q.dispose(); seats.forEach((s, i) => this.copies(i, true));
    }
    fixed(i) { const s = this.seats[i], [p, q] = this.at[i], c = s.wears || {}, k = 0.95 + 0.10 * hash(i, 9); s.k = s.k || k; p.A.iM.setXYZW(q, s.x, s.z, s.ry, s.k); p.A.iP.setXYZW(q, num(c.a ? c.a : s.look > 1 ? GOWN[Math.floor(hash(i, 5) * GOWN.length)] : SUIT[Math.floor(hash(i, 5) * SUIT.length)]), num(c.hair ? c.hair : HAIR[Math.floor(hash(i, 6) * HAIR.length)]), num(c.skin ? c.skin : SKIN[Math.floor(hash(i, 7) * SKIN.length)]), s.y || 0); }
    /** somebody stands somewhere else now (done() takes it along) */
    place(i, x, z, ry) { const s = this.seats[i], [p, q] = this.at[i]; p.A.iM.setXYZW(q, x, z, ry, s.k); this.all.iM.setXYZW(i, x, z, ry, s.k); this.went = true; }
    /** P: what pose() gives, and { raise, fwd, nap: 0 … 1 on the head … 2 before the face, nose } */
    set(i, P) {
        const [{ A }, q] = this.at[i], R = P.R, L = P.L; A.iA.setXYZW(q, R[0], R[1], R[2], R[3]); A.iB.setXYZW(q, L[0], L[1], L[2], L[3]); A.iC.setXYZW(q, P.h[0], P.h[1], P.h[2], P.g); A.iD.setXYZW(q, P.s[0], P.s[1], P.s[2], P.raise); if (P.a) A.iE.setXYZW(q, P.a[0], P.a[1], P.a[2], 0); else A.iE.setXYZW(q, R[4][0], R[4][1], L[4][0], L[4][1]); A.iF.setXYZW(q, P.fwd, (P.nose ? 2 : 0) + (P.hat ? 4 : 0), P.e * 0.99 + 2 * Math.round(8 * (P.flash || 0)), P.nap); this.copies(i);
    }
    copies(i, fixed) { const [{ A }, q] = this.at[i]; for (const k of KEYS) if (fixed || k !== "iM" && k !== "iP") { const a = A[k].array, b = this.all[k].array; for (let j = 0; j < 4; j++) b[i * 4 + j] = a[q * 4 + j]; } if (fixed) this.all.iM.needsUpdate = this.all.iP.needsUpdate = true; }
    done(used = {}) { if (this.went) { this.went = false; for (const p of this.parts) p.A.iM.needsUpdate = true; this.all.iM.needsUpdate = true; } for (const k of KEYS) { if (k === "iM" || k === "iP") continue; for (const p of this.parts) p.A[k].needsUpdate = true; this.all[k].needsUpdate = true; } for (const k in this.T) this.T[k].visible = !!used[k]; }
}
