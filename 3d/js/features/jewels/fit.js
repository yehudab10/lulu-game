// features/jewels/fit.js — WHERE A PIECE LIES ON HER. Nothing here knows any outfit: the clothes, the collar, the coat, the hair and the hand she has right now are
// MEASURED (rays against their own triangles, at the level she's drawn in), so a necklace lies on a turtleneck, over a bow or on a camel lapel without anybody
// placing it, and never goes through. Each spot comes with the bones of the very triangle it lies on: it moves exactly as the cloth under it does.
//   new Body(tris) — tris: { neck, wristL, wristR, handL, handR, head } = Bucket each
//   → frames { o: [x, y, z], x: along, y: up, z: outward, J: 4 bones, W: 4 weights (0…1) } (metres, her rest pose)
const HC = [0, 1.594, 0.0066];                                    // (the middle of her head: 3d/blender/lulu/pieces.py › HC)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const V3 = { sub, add, dot, cross, norm };

/** Triangles of one part of her: corners (9 numbers a triangle) and, a corner, its normal and bones. */
export class Bucket {
    constructor() { this.P = []; this.N = []; this.J = []; this.W = []; this.n = 0; }
    /** p, n: 3 × [x, y, z] · j, w: 3 × 4 */
    add(p, n, j, w) { for (let k = 0; k < 3; k++) { this.P.push(p[k][0], p[k][1], p[k][2]); this.N.push(n[k][0], n[k][1], n[k][2]); for (let e = 0; e < 4; e++) { this.J.push(j[k][e]); this.W.push(w[k][e]); } } this.n++; }
    /** The farthest (or nearest) thing a ray from o along d (unit) meets, both sides of a triangle count → { r, n, J, W } or null */
    cast(o, d, near = false, max = 9) {
        const P = this.P; let best = near ? Infinity : -1, bt = -1, bu = 0, bv = 0;
        for (let t = 0, i = 0; t < this.n; t++, i += 9) {
            const e1x = P[i + 3] - P[i], e1y = P[i + 4] - P[i + 1], e1z = P[i + 5] - P[i + 2], e2x = P[i + 6] - P[i], e2y = P[i + 7] - P[i + 1], e2z = P[i + 8] - P[i + 2];
            const hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x, a = e1x * hx + e1y * hy + e1z * hz; if (a > -1e-12 && a < 1e-12) continue;
            const f = 1 / a, sx = o[0] - P[i], sy = o[1] - P[i + 1], sz = o[2] - P[i + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < -1e-4 || u > 1.0001) continue;
            const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (v < -1e-4 || u + v > 1.0001) continue;
            const r = f * (e2x * qx + e2y * qy + e2z * qz); if (r < 1e-4 || r > max || (near ? r >= best : r <= best)) continue; best = r; bt = t; bu = u; bv = v;
        }
        if (bt < 0) return null; const k = [1 - bu - bv, bu, bv], n = [0, 0, 0], m = new Map();
        for (let c = 0; c < 3; c++) { const a = (bt * 3 + c); for (let e = 0; e < 3; e++) n[e] += this.N[a * 3 + e] * k[c]; for (let e = 0; e < 4; e++) { const w = this.W[a * 4 + e] * k[c]; if (w > 1e-4) m.set(this.J[a * 4 + e], (m.get(this.J[a * 4 + e]) || 0) + w); } }
        const l = [...m].sort((x, y) => y[1] - x[1]).slice(0, 4), s = l.reduce((x, y) => x + y[1], 0) || 1; while (l.length < 4) l.push([0, 0]);
        return { r: best, n: norm(n), J: l.map(x => x[0]), W: l.map(x => x[1] / s) };
    }
}

export class Body {
    /** b: the buckets; bones: { head, foreL, foreR, chest } = their numbers in this model's skeleton; hair: which hairdo */
    constructor(b, bones, hair = "sheitel") { this.b = b; this.bones = bones; this.hair = hair; this.ropes = new Map(); }
    only(bone) { return { J: [bone, 0, 0, 0], W: [1, 0, 0, 0] }; }

    /** A string round her neck: `side` = how high it lies at the sides, `drop` = how far it hangs in front, `v` = round (2.5) … pointed (7), `up` = how far off the cloth its middle runs → { at(s): the frame s metres along it from
     *  the front (+ = her left), half: metres to the back, path } */
    rope({ side = 1.360, drop = 0.095, v = 5, up = 0.004 } = {}) {
        const key = [side, drop, v, up].join(), had = this.ropes.get(key); if (had) return had; const N = 72, R = new Float32Array(N), H = [], y = [], ax = -0.002;
        for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 - Math.PI, d = [Math.sin(a), 0, Math.cos(a)]; y[i] = side - drop * Math.max(0, Math.cos(a / 2)) ** v; const h = this.b.neck.cast([0, y[i], ax], d, false, 0.26); H[i] = h; R[i] = h ? h.r : 0; }
        const all = [...R].filter(r => r > 0).sort((p, q) => p - q), mid = all.length ? all[all.length >> 1] : 0.11; for (let i = 0; i < N; i++) if (!R[i]) R[i] = mid;
        // (a string is tight: it goes straight over a hollow, never down into it)
        for (let k = 0; k < 6; k++) for (let i = 0; i < N; i++) R[i] = Math.max(R[i], (R[(i + 1) % N] + R[(i + N - 1) % N]) / 2 - 0.0002);
        const F = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 - Math.PI, out = [Math.sin(a), 0, Math.cos(a)]; let n = H[i] ? H[i].n : out; if (dot(n, out) < 0.2) n = norm(add(n, out, 0.9)); n = norm(add(out, n, 1.1)); F.push({ p: add([Math.sin(a) * R[i], y[i], ax + Math.cos(a) * R[i]], n, up), n, J: H[i] ? H[i].J : [this.bones.chest, 0, 0, 0], W: H[i] ? H[i].W : [1, 0, 0, 0] }); }
        for (let k = 0; k < 2; k++) { const S = F.map((f, i) => norm(add(add(f.n, F[(i + 1) % N].n, 0.5), F[(i + N - 1) % N].n, 0.5))); F.forEach((f, i) => { f.n = S[i]; }); }
        const c = N / 2, len = []; let s = 0; len[c] = 0; for (let i = 1; i <= N / 2; i++) { const a = F[(c + i) % N].p, b = F[(c + i - 1) % N].p; s += Math.hypot(...sub(a, b)); len[c + i] = s; } s = 0; for (let i = 1; i <= N / 2; i++) { const a = F[(c - i + N) % N].p, b = F[c - i + 1].p; s -= Math.hypot(...sub(a, b)); len[c - i] = s; }
        const lo = 0, hi = N, half = Math.min(len[hi], -len[lo]);
        const at = d => { d = Math.max(len[lo] + 1e-5, Math.min(len[hi] - 1e-5, d)); let i = lo; while (i < hi - 1 && len[i + 1] < d) i++; const k = (d - len[i]) / (len[i + 1] - len[i] || 1), A = F[i % N], B = F[(i + 1) % N], p = add(A.p, sub(B.p, A.p), k), z = norm(add(A.n, sub(B.n, A.n), k)); let x = norm(sub(B.p, A.p)); x = norm(add(x, z, -dot(x, z))); const q = k < 0.5 ? A : B; return { o: p, x, y: cross(z, x), z, J: q.J, W: q.W }; };
        const out = { at, half }; this.ropes.set(key, out); return out;
    }
    /** What hangs from the front of a string: a frame at its lowest point, leaning as the cloth under the whole of it does (`h` metres long, `w` wide, `d` = how far its back stays off) */
    pendant(rope, h, w = 0.02, d = 0.003, s = 0) {
        const T = rope.at(s), a0 = Math.atan2(T.o[0], T.o[2]); let slope = 0, base = -1; const r0 = Math.hypot(T.o[0], T.o[2]), cast = (a, y) => { const q = this.b.neck.cast([0, y, -0.002], [Math.sin(a), 0, Math.cos(a)], false, 0.3); return q ? q.r : 0; };
        const wa = w / 2 / Math.max(0.08, r0), P = []; for (const y of [0, 0.35, 0.7, 1]) for (const a of [-wa, 0, wa]) { const r = cast(a0 + a, T.o[1] - h * y); if (r) P.push([h * y, r]); }
        // (the line from its top that clears every one of them)
        base = r0; for (const [y, r] of P) if (y > 0.002) slope = Math.max(slope, (r + d - base) / y); if (slope < 0.05) { const l = P.filter(p => p[0] > h * 0.6).map(p => (p[1] + d - base) / p[0]); if (l.length) slope = Math.max(-0.35, ...l); } slope = Math.min(1.1, slope);
        const out = [Math.sin(a0), 0, Math.cos(a0)], y = norm([-out[0] * slope, 1, -out[2] * slope]), x = norm(cross(y, out)), z = cross(x, y), low = this.b.neck.cast([0, T.o[1] - h * 0.5, -0.002], out, false, 0.3);
        return { o: T.o, x, y, z, J: low ? low.J : T.J, W: low ? low.W : T.W };
    }
    /** A spot on her chest: a = how far round from the front (+ = her left), y = how high; flat on what's there over `w` × `h` */
    chest(a, y, w = 0.04, h = 0.04, up = 0.002) {
        const c = (b, q) => { const r = this.b.neck.cast([0, q, -0.002], [Math.sin(b), 0, Math.cos(b)], false, 0.3); return r && { ...r, p: [Math.sin(b) * r.r, q, -0.002 + Math.cos(b) * r.r] }; }, m = c(a, y), da = w / 2 / (m ? m.r : 0.14), P = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]].map(([i, j]) => c(a + i * da, y + j * h / 2)).filter(Boolean);
        if (!m || P.length < 5) { const o = [Math.sin(a) * 0.15, y, Math.cos(a) * 0.13], z = norm([o[0], 0.05, o[2]]), x = norm(cross([0, 1, 0], z)); return { o, x, y: cross(z, x), z, ...this.only(this.bones.chest) }; }
        let z = [0, 0, 0]; for (const p of P) z = add(z, p.n); const out = [Math.sin(a), 0, Math.cos(a)]; z = norm(add(norm(z), out, 0.4)); const x = norm(cross([0, 1, 0], z)); let k = 0; for (const p of P) k = Math.max(k, dot(sub(p.p, m.p), z));
        return { o: add(m.p, z, k + up), x, y: cross(z, x), z, J: m.J, W: m.W };
    }
    /** Round her wrist (left: true / false): where a band may lie — over a slim cuff, else below a wide one → { at(a): a = round it, 0 = the outside of her arm, + = toward the front; r, y } */
    wrist(left, up = 0.003, h = 0.012) {
        const sg = left ? 1 : -1, b = this.b[left ? "wristL" : "wristR"], N = 28, bone = left ? this.bones.foreL : this.bones.foreR, c = [sg * 0.221, 0, 0.004]; let R = null, Y = 0;
        for (const y of [0.879, 0.872, 0.862, 0.853]) {
            const q = new Float32Array(N); let bad = 0, max = 0; for (const dy of [-h / 2, 0, h / 2]) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, t = b.cast([c[0], y + dy, c[2]], [sg * Math.cos(a), 0, Math.sin(a)], false, 0.13); if (!t) { bad++; continue; } q[i] = Math.max(q[i], t.r); } for (const r of q) max = Math.max(max, r);
            R = q; Y = y; if (max < 0.0605 && bad < N) break;
        }
        for (let i = 0; i < N; i++) if (!R[i]) R[i] = 0.036; for (let k = 0; k < 6; k++) for (let i = 0; i < N; i++) R[i] = Math.max(R[i], (R[(i + 1) % N] + R[(i + N - 1) % N]) / 2 - 0.0003);
        const w = this.only(bone), rad = a => { const f = ((a / (Math.PI * 2)) % 1 + 1) % 1 * N, i = Math.floor(f), k = f - i; return R[i % N] * (1 - k) + R[(i + 1) % N] * k + up; };
        return { y: Y, r: rad(0), len: (() => { let s = 0; for (let i = 0; i < N; i++) s += rad(i / N * Math.PI * 2) * Math.PI * 2 / N; return s; })(), at: (a, dy = 0, off = 0) => { const r = rad(a) + off, z = [sg * Math.cos(a), 0, Math.sin(a)], x = [-sg * Math.sin(a) * sg, 0, Math.cos(a) * sg]; return { o: [c[0] + z[0] * r, Y + dy, c[2] + z[2] * r], x: norm(cross([0, 1, 0], z)), y: [0, 1, 0], z, ...w, t: x }; } };
    }
    /** On a finger: the back of it, facing away from her palm. `k` = which (0 pointing … 3 little), `d` = how far down it (0…1) */
    finger(left, k = 2, d = 0.16) {
        const sg = left ? 1 : -1, z = 0.004 + 0.0315 - 0.0205 * k; let y = 0.8645 - 0.084 - [0.058, 0.066, 0.062, 0.048][k] * d; const b = this.b[left ? "handL" : "handR"], w = this.only(left ? this.bones.foreL : this.bones.foreR), c = [sg * 0.2185, 0, z], go = () => b.cast([sg * 0.205, y, z], [sg, 0, 0], false, 0.09); let t = go(); while (!t && y < 0.85) { y += 0.008; t = go(); }          /* (a hand without fingers ends sooner) */
        const x = t ? sg * 0.205 + sg * t.r : c[0] + sg * 0.0125, o = [x, y, z], out = [sg, 0, 0]; return { o, x: norm(cross([0, 1, 0], out)), y: [0, 1, 0], z: out, ...w, axis: [x - sg * 0.0122, y, z], sg, fine: !!t && Math.abs(x) < 0.2365 };
    }
    /** Where an earring hangs from: on her face's edge, before the hair that covers her ears; clear of it over its whole length `h` (and half its width `w`) */
    ear(left, h = 0.03, w = 0.01, up = 0.002) {
        const sg = left ? 1 : -1, [a, y, turn] = { sheitel: [0.99, 1.512, 0.45], bouncy: [0.98, 1.500, 0.45], avigail: [1.30, 1.522, 0.85] }[this.hair] || [0.9, 1.51, 0.45], dir = [sg * Math.sin(a), 0, Math.cos(a)], face = [sg * Math.sin(turn), 0, Math.cos(turn)], w1 = this.only(this.bones.head); let r = 0;
        for (const q of [0, 0.25, 0.5, 0.75, 1]) for (const da of [-w / 0.2, 0, w / 0.2]) { const d = [sg * Math.sin(a + da), 0, Math.cos(a + da)], t = this.b.head.cast([HC[0], y - h * q, HC[2]], d, false, 0.4); if (t) r = Math.max(r, t.r * (1 - Math.abs(da) * 0.0)); }
        if (!r) r = 0.2; r += up; const x = norm(cross([0, 1, 0], face)); return { o: [HC[0] + dir[0] * r, y, HC[2] + dir[2] * r], x, y: [0, 1, 0], z: face, ...w1, out: dir };
    }
    /** A band over her hair: tilt = how far forward it sits (0 = over the crown, 1.2 = on the forehead), a = −span…span from ear to ear → frames: x along it, z off the hair, y up its front */
    band(tilt = 0.72, span = 1.25, up = 0.003, n = 25, half = 0.006) {
        const R = [], D = [], fwd = norm([0, -Math.sin(tilt), Math.cos(tilt)]); for (let i = 0; i < n; i++) { const a = -span + 2 * span * i / (n - 1), d = norm([Math.sin(a), Math.cos(a) * Math.cos(tilt), Math.cos(a) * Math.sin(tilt)]); let r = 0; for (const e of [-1, 0, 1]) { const o = add(HC, fwd, e * half), t = this.b.head.cast(o, d, false, 0.6); if (t && t.r < 0.36) r = Math.max(r, t.r); } D.push(d); R.push(r || 0.24); }
        for (let k = 0; k < 8; k++) for (let i = 1; i < n - 1; i++) R[i] = Math.max(R[i], (R[i - 1] + R[i + 1]) / 2 - 0.0003); const P = D.map((d, i) => add(HC, d, R[i] + up)), w = this.only(this.bones.head);
        return P.map((o, i) => { const x = norm(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])), z = norm(add(D[i], x, -dot(D[i], x))); return { o, x, y: cross(z, x), z, ...w, a: -span + 2 * span * i / (n - 1) }; });
    }
    /** One spot on her hair: a = round (0 front, + her left), e = how high (rad), flat over `w` */
    hairSpot(a, e, w = 0.04, up = 0.003) {
        const d = (p, q) => norm([Math.sin(p) * Math.cos(q), Math.sin(q), Math.cos(p) * Math.cos(q)]), c = (p, q) => { const t = this.b.head.cast(HC, d(p, q), false, 0.6); return t && { ...t, p: add(HC, d(p, q), t.r) }; }, m = c(a, e), k = w / 2 / 0.24, w1 = this.only(this.bones.head), P = [[-k, 0], [k, 0], [0, k], [0, -k]].map(([i, j]) => c(a + i / Math.cos(e), e + j)).filter(Boolean), z0 = d(a, e);
        if (!m || P.length < 4) { const x = norm(cross([0, 1, 0], z0)); return { o: add(HC, z0, 0.25), x, y: cross(z0, x), z: z0, ...w1 }; }
        let z = norm(cross(sub(P[1].p, P[0].p), sub(P[2].p, P[3].p))); if (dot(z, z0) < 0) z = z.map(q => -q); if (dot(z, z0) < 0.5) z = norm(add(z, z0, 1)); let o = 0; for (const p of P) o = Math.max(o, dot(sub(p.p, m.p), z)); const x = norm(cross([0, 1, 0], z)); return { o: add(m.p, z, o + up), x, y: cross(z, x), z, ...w1 };
    }
}
