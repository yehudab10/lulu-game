// features/artblock — the motion (professional clips, CC0) (3d/assets/artblock/moves.bin: 3d/blender/artblock/moves.py) on any body: each clip is
// 24 WORLD rotations a frame + the hips' path; the joints are put together here (FK), so a child and a bubbe use the same clips.
//   M = parseMoves(buffer) · B = makeBuild(M, {…proportions}) · P = new Pose(M) · P.play(name, fade) · P.walk(name, metres) · P.step(dt) · P.solve(B)
// Feet don't slide: a walk isn't played by the clock but by the GROUND — reach(B, clip) tables how far the planted foot has gone back
// at every moment of the cycle, and P.walk(metres) finds the moment where that equals the way she's really gone.
export const NB = 24, HIDE = new Set(["fall", "getUp"]);
const I = {};
export function parseMoves(buf) {
    const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), d = new Int16Array(buf.slice(4 + n)); let at = 0; const clips = {};
    for (const c of h.clips) { clips[c.n] = { name: c.n, frames: c.f, dur: c.s, loop: !!c.l, d, at }; at += c.f * 100; }
    h.bones.forEach((b, i) => (I[b] = i));
    return { clips, parent: h.parent, joints: h.joints, parts: h.parts, I };
}
/** One body's proportions: bones' lengths × `k` by group, thickness × `fat`, the head × `head`. */
export function makeBuild(M, { leg = 1, arm = 1, spine = 1, head = 1, fat = 1, hand = 1, wide = 1, lean = 0 } = {}) {
    const n = M.joints.length, off = new Float32Array(n * 3), sc = new Float32Array(n * 3), J = M.joints; const names = Object.keys(I);
    for (let b = 0; b < n; b++) {
        const p = M.parent[b], nm = names[b]; const g = /thigh|calf|foot|toe/.test(nm) ? leg : /arm|fore|hand|fing/.test(nm) ? arm : spine;
        for (let k = 0; k < 3; k++) off[b * 3 + k] = p < 0 ? 0 : (J[b][k] - J[p][k]) * (nm.startsWith("thigh") ? (k === 0 ? wide * spine : spine) : nm.startsWith("arm") || nm.startsWith("clav") ? (k === 0 ? wide * spine : spine) : g);
        // scale across (fat) and along (the bone's own length): legs / arms / spine run mostly along y in the bind
        const f = nm === "head" ? [head, head, head] : /hand|fing/.test(nm) ? [hand, hand, hand] : /foot|toe/.test(nm) ? [fat * leg ** 0.4, leg ** 0.5, leg ** 0.5] : /thigh|calf/.test(nm) ? [fat, leg, fat] : /arm|fore/.test(nm) ? [(fat + arm) / 2, arm, fat] : nm === "neck" ? [fat, spine, fat] : [fat * wide, spine, fat];
        sc.set(f, b * 3);
    }
    const hip = J[I.thighL][1] * 1, foot = 0.082 * leg ** 0.5, legL = (J[I.thighL][1] - J[I.footL][1]) * leg + foot + (J[I.pelvis][1] - J[I.thighL][1]) * spine;
    return { off, sc, hipY: legL, legK: ((J[I.thighL][1] - J[I.footL][1]) * leg) / (J[I.thighL][1] - J[I.footL][1]), lean, sole: foot, reach: new Map(), hip };
}
const _q = new Float32Array(NB * 4), _p = new Float32Array(3);
/** clip at t seconds → rotations (added into Q with weight w) + the hips. */
function sample(c, t, w, Q, P, first) {
    const n = c.frames, f = c.loop ? ((t / c.dur) % 1 + 1) % 1 * n : Math.min(n - 1, Math.max(0, t / c.dur * (n - 1))), i = Math.min(n - 1, Math.floor(f)), j = c.loop ? (i + 1) % n : Math.min(n - 1, i + 1), u = f - i, a = c.at + i * 100, b = c.at + j * 100, d = c.d;
    const wa = w * (1 - u), wb = w * u; for (let k = 0; k < 3; k++) P[k] += (d[a + k] * wa + d[b + k] * wb) / 8192;
    for (let q = 0; q < NB; q++) {
        const o = 4 + q * 4, x = d[a + o], y = d[a + o + 1], z = d[a + o + 2], s = d[a + o + 3]; let sg = d[b + o] * x + d[b + o + 1] * y + d[b + o + 2] * z + d[b + o + 3] * s < 0 ? -1 : 1; const e = q * 4;
        const rx = x * wa + d[b + o] * sg * wb, ry = y * wa + d[b + o + 1] * sg * wb, rz = z * wa + d[b + o + 2] * sg * wb, rw = s * wa + d[b + o + 3] * sg * wb;
        const g = first || Q[e] * rx + Q[e + 1] * ry + Q[e + 2] * rz + Q[e + 3] * rw >= 0 ? 1 : -1; Q[e] += g * rx; Q[e + 1] += g * ry; Q[e + 2] += g * rz; Q[e + 3] += g * rw;
    }
}
function norm(Q) { for (let e = 0; e < NB * 4; e += 4) { const l = 1 / (Math.hypot(Q[e], Q[e + 1], Q[e + 2], Q[e + 3]) || 1); Q[e] *= l; Q[e + 1] *= l; Q[e + 2] *= l; Q[e + 3] *= l; } }
function rot(Q, e, x, y, z, o, k) { const a = Q[e], b = Q[e + 1], c = Q[e + 2], w = Q[e + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[k] = x + w * tx + b * tz - c * ty; o[k + 1] = y + w * ty + c * tx - a * tz; o[k + 2] = z + w * tz + a * ty - b * tx; }
/** premultiply bone b by the turn (x, y, z, w) */
function turn(Q, b, x, y, z, w) { const e = b * 4, a = Q[e], c = Q[e + 1], d = Q[e + 2], s = Q[e + 3]; Q[e] = w * a + x * s + y * d - z * c; Q[e + 1] = w * c - x * d + y * s + z * a; Q[e + 2] = w * d + x * c - y * a + z * s; Q[e + 3] = w * s - x * a - y * c - z * d; }
const _t = new Float32Array(3);
function fk(M, B, Q, J, hx, hy, hz) { for (let b = 0; b < NB; b++) { const p = M.parent[b], o = b * 3; if (p < 0) { J[o] = hx; J[o + 1] = hy; J[o + 2] = hz; } else { rot(Q, p * 4, B.off[o], B.off[o + 1], B.off[o + 2], _t, 0); J[o] = J[p * 3] + _t[0]; J[o + 1] = J[p * 3 + 1] + _t[1]; J[o + 2] = J[p * 3 + 2] + _t[2]; } } }
/** The lowest point of the two shoes (heel, ball, tip) → its height; out: each foot's [height of the ball, its z]. */
const HEEL = [0, -0.082, -0.066], BALL = [0, -0.022, 0.0], TIP = [0, -0.020, 0.07], _s = new Float32Array(3), _f = [0, 0, 0, 0];
function soles(B, Q, J) {
    let low = 9; const k = B.sole / 0.082;
    for (let s = 0; s < 2; s++) {
        const f = s ? I.footR : I.footL, t = s ? I.toeR : I.toeL; rot(Q, f * 4, HEEL[0], HEEL[1] * k, HEEL[2] * k, _s, 0); const h = J[f * 3 + 1] + _s[1]; rot(Q, t * 4, BALL[0], BALL[1] * k, BALL[2], _s, 0); const b = J[t * 3 + 1] + _s[1]; rot(Q, t * 4, 0, TIP[1] * k, TIP[2] * k, _s, 0); const p = J[t * 3 + 1] + _s[1];
        const m = Math.min(h, b, p); if (m < low) low = m; _f[s * 2] = m; _f[s * 2 + 1] = h < b ? J[f * 3 + 2] : J[t * 3 + 2];
    }
    return low;
}
/** How far the ground has gone back under the planted foot by each moment of a walk (65 stops over one cycle, metres). */
export function reach(M, B, name) {
    let r = B.reach.get(name); if (r) return r;
    const c = M.clips[name], N = 128, z = [], h = [], J = new Float32Array(NB * 3), Q = _q;
    for (let i = 0; i <= N; i++) { Q.fill(0); _p.fill(0); sample(c, c.dur * i / N, 1, Q, _p, true); norm(Q); fk(M, B, Q, J, _p[0] * B.legK, B.hipY + _p[1] * B.legK, _p[2] * B.legK); soles(B, Q, J); z.push([_f[1], _f[3]]); h.push([_f[0], _f[2]]); }
    const D = new Float32Array(N + 1); let last = 0.004;
    for (let i = 0; i < N; i++) {
        // the weight is on the lower foot; while both are down, on both
        const a = (h[i][0] + h[i + 1][0]) / 2, b = (h[i][1] + h[i + 1][1]) / 2, w = Math.min(1, Math.max(0, (b - a) / 0.03 + 0.5)), v = w * (z[i][0] - z[i + 1][0]) + (1 - w) * (z[i][1] - z[i + 1][1]);
        last = v > 0.0015 ? v : last * 0.5 + 0.0008; D[i + 1] = D[i] + Math.max(v, 0.0008, last * 0);
    }
    r = { D, len: D[N], N }; B.reach.set(name, r); return r;
}
const slerpW = x => x * x * (3 - 2 * x);

export class Pose {
    constructor(M) { this.M = M; this.on = []; this.Q = new Float32Array(NB * 4); this.J = new Float32Array(NB * 3); this.top = null; this.look = 0; this.lookY = 0; this.lookT = 0; this.lookTY = 0; this.hands = null; this.angles = null; this.time = 0; this.laugh = 0; this.ground = 1; this.way = 0; }
    /** Ease into a clip (fade s). A loop carries on; a one-shot ends on its last frame (then: `done`). */
    play(name, fade = 0.25, { rate = 1, at = 0, done = null } = {}) {
        const c = this.M.clips[name]; if (!c) return this; const cur = this.on[this.on.length - 1];
        if (cur && cur.c === c && (c.loop || cur.t < c.dur * 0.98)) { cur.rate = rate; return this; }
        this.on.push({ c, t: at, w: this.on.length ? 0 : 1, fade: Math.max(0.01, fade), rate, done, walk: /^(walk|jog)/.test(name) }); if (this.on.length > 4) this.on.shift(); return this;
    }
    get clip() { const c = this.on[this.on.length - 1]; return c ? c.c.name : ""; }
    /** The arms + chest play another clip over the legs' (null = let go). */
    over(name, fade = 0.3) { const c = name && this.M.clips[name]; if (c) { if (!this.top || this.top.c !== c) this.top = { c, t: 0, w: this.top ? this.top.w * 0.5 : 0, to: 1, fade }; else this.top.to = 1; } else if (this.top) { this.top.to = 0; this.top.fade = fade; } }
    /** move: metres she really went this frame (a walk's clock). */
    step(dt, B, move = 0) {
        this.time += dt; this.way += move; const L = this.on;
        for (let i = 0; i < L.length; i++) {
            const a = L[i]; if (i === L.length - 1) a.w = Math.min(1, a.w + dt / a.fade);
            if (a.walk) { const r = reach(this.M, B, a.c.name); a.s = (((a.s == null ? a.t / a.c.dur * r.len : a.s) + move) % r.len + r.len) % r.len; let lo = 0, hi = r.N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.D[m] <= a.s) lo = m; else hi = m; } a.t = (lo + (a.s - r.D[lo]) / Math.max(1e-6, r.D[hi] - r.D[lo])) / r.N * a.c.dur; }
            else { a.t += dt * a.rate; if (!a.c.loop && a.t >= a.c.dur) { a.t = a.c.dur; if (a.done) { const f = a.done; a.done = null; f(this); } } }
        }
        if (L.length > 1 && L[L.length - 1].w >= 1) L.splice(0, L.length - 1);
        const T = this.top; if (T) { T.t += dt; T.w += Math.max(-dt / T.fade, Math.min(dt / T.fade, T.to - T.w)); if (T.w <= 0 && T.to === 0) this.top = null; else if (!T.c.loop && T.t > T.c.dur - 0.3) T.to = 0; }
        const k = 1 - Math.exp(-dt * 6); this.look += (this.lookT - this.look) * k; this.lookY += (this.lookTY - this.lookY) * k;
    }
    /** The turns are already in Q (lulu.js): put the joints together from the hips, the lower sole at height `ground`. */
    place(B, x, y, z, ground = 0) { fk(this.M, B, this.Q, this.J, x, y, z); const d = soles(B, this.Q, this.J) - ground; for (let b = 0; b < NB; b++) this.J[b * 3 + 1] -= d; return this; }
    /** → this.Q (turns) + this.J (joints) in the person's own frame. */
    solve(B) {
        const Q = this.Q, M = this.M, L = this.on; Q.fill(0); _p.fill(0); let left = 1, g = 0;
        for (let i = L.length - 1; i >= 0; i--) { const a = L[i], w = i === 0 ? left : slerpW(a.w) * left; if (w <= 0.001) continue; sample(a.c, a.t, w, Q, _p, i === L.length - 1); left -= w; if (!HIDE.has(a.c.name)) g += w; }
        norm(Q);
        if (this.top) {
            _q.fill(0); const h = _s; sample(this.top.c, this.top.t, 1, _q, h, true); norm(_q); const w = slerpW(Math.min(1, this.top.w));
            // the overlay rides on this body's own hips: over = hips · hips(clip)⁻¹ · bone(clip)
            const c = I.spine2 * 4; const ax = Q[c], ay = Q[c + 1], az = Q[c + 2], aw = Q[c + 3], bx = -_q[c], by = -_q[c + 1], bz = -_q[c + 2], bw = _q[c + 3], rx = aw * bx + ax * bw + ay * bz - az * by, ry = aw * by - ax * bz + ay * bw + az * bx, rz = aw * bz + ax * by - ay * bx + az * bw, rw = aw * bw - ax * bx - ay * by - az * bz;
            for (let b = I.chest; b < I.thighL; b++) { turn(_q, b, rx, ry, rz, rw); const e = b * 4, s = Q[e] * _q[e] + Q[e + 1] * _q[e + 1] + Q[e + 2] * _q[e + 2] + Q[e + 3] * _q[e + 3] < 0 ? -w : w; for (let k = 0; k < 4; k++) Q[e + k] = Q[e + k] * (1 - w) + _q[e + k] * s; }
            norm(Q);
        }
        if (B.lean) { const a = Math.sin(B.lean / 2), w = Math.cos(B.lean / 2); for (let b = I.spine1; b < I.thighL; b++) if (b !== I.head) turn(Q, b, a, 0, 0, w); }
        if (this.laugh > 0.01) { const a = this.laugh * (0.10 * Math.sin(this.time * 17) - 0.10), s = Math.sin(a / 2), w = Math.cos(a / 2); for (let b = I.spine2; b < I.thighL; b++) turn(Q, b, s, 0, 0, w); }
        const ly = this.look, lx = this.lookY; if (Math.abs(ly) > 0.01 || Math.abs(lx) > 0.01) { for (const [b, k] of [[I.chest, 0.12], [I.neck, 0.35], [I.head, 0.75]]) turn(Q, b, 0, Math.sin(ly * k / 2), 0, Math.cos(ly * k / 2)); turn(Q, I.head, Math.sin(lx * 0.4) * Math.cos(ly), 0, -Math.sin(lx * 0.4) * Math.sin(ly), Math.cos(lx * 0.4)); }
        const A = this.angles; if (A && A.w > 0) limbs(Q, A);
        fk(M, B, Q, this.J, _p[0] * B.legK, B.hipY + _p[1] * B.legK, _p[2] * B.legK);
        if (g > 0.01) { const low = soles(B, Q, this.J) * g; for (let b = 0; b < NB; b++) this.J[b * 3 + 1] -= low; }
        if (this.hands) { for (const s of ["L", "R"]) if (this.hands[s]) armTo(M, B, Q, this.J, s, this.hands[s], this.hands.w == null ? 1 : this.hands.w); }
        return this;
    }
}
/** The town's own way to pose somebody (homes/crowd.js: straight limbs hung from shoulder + hip, turned forward (x) and out (z), a bend at elbow + knee), laid over the clip with weight w - features/ruckus sends its tumbles so. */
const HANG = 38 * Math.PI / 180, _lq = new Float32Array(4);
function lay(Q, b, x, z, w) { const cx = Math.cos(x / 2), sx = Math.sin(x / 2), cz = Math.cos(z / 2), sz = Math.sin(z / 2), e = b * 4; _lq[0] = sx * cz; _lq[1] = -sx * sz; _lq[2] = cx * sz; _lq[3] = cx * cz; const g = Q[e] * _lq[0] + Q[e + 1] * _lq[1] + Q[e + 2] * _lq[2] + Q[e + 3] * _lq[3] < 0 ? -w : w; let l = 0; for (let k = 0; k < 4; k++) { Q[e + k] = Q[e + k] * (1 - w) + _lq[k] * g; l += Q[e + k] ** 2; } l = 1 / (Math.sqrt(l) || 1); for (let k = 0; k < 4; k++) Q[e + k] *= l; }
function limbs(Q, A) {
    const w = Math.min(1, A.w), arms = A.legs === false; for (let b = arms ? I.spine1 : 0; b <= I.head; b++)          // (legs: false = the arms and the bend of the back alone, over a clip's legs)
        lay(Q, b, b >= I.spine1 && b !== I.head ? A.lean || 0 : 0, 0, w);
    for (const [s, sg] of [["L", 1], ["R", -1]]) { const a = A["arm" + s] || 0, z = (A["arm" + s + "z"] || 0) - sg * HANG, el = a - (A["elbow" + s] != null ? A["elbow" + s] : A.elbow || 0), g = A["leg" + s] || 0, k = g + (A["knee" + s] != null ? A["knee" + s] : A.knee || 0); lay(Q, I["clav" + s], A.lean || 0, 0, w); lay(Q, I["arm" + s], a, z, w); for (const n of ["fore", "hand", "fing"]) lay(Q, I[n + s], el, z, w); if (arms) continue; lay(Q, I["thigh" + s], g, 0, w); for (const n of ["calf", "foot", "toe"]) lay(Q, I[n + s], k, 0, w); }
}
const _a = new Float32Array(3), _b = new Float32Array(3);
/** Two-bone reach: the hand to a point (the person's frame), the elbow down and out. */
function armTo(M, B, Q, J, s, T, w) {
    const A = I["arm" + s], F = I["fore" + s], H = I["hand" + s], sx = J[A * 3], sy = J[A * 3 + 1], sz = J[A * 3 + 2], len = b => Math.hypot(B.off[b * 3], B.off[b * 3 + 1], B.off[b * 3 + 2]), l1 = len(F), l2 = len(H);
    let dx = T[0] - sx, dy = T[1] - sy, dz = T[2] - sz, d = Math.hypot(dx, dy, dz); const D = Math.min(l1 + l2 - 0.004, d); dx /= d; dy /= d; dz /= d;
    const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)); let px = s === "L" ? 0.35 : -0.35, py = -1, pz = -0.25; const k = px * dx + py * dy + pz * dz; px -= k * dx; py -= k * dy; pz -= k * dz; const pl = Math.hypot(px, py, pz) || 1;
    const ex = dx * x + px / pl * y, ey = dy * x + py / pl * y, ez = dz * x + pz / pl * y; aim(B, Q, A, F, ex, ey, ez, w); aim(B, Q, F, H, dx * D - ex, dy * D - ey, dz * D - ez, w);
    fkFrom(M, B, Q, J, F); fkFrom(M, B, Q, J, H); for (let k2 = 0; k2 < 4; k2++) { Q[H * 4 + k2] = Q[F * 4 + k2]; } fkFrom(M, B, Q, J, I["fing" + s]);
}
function fkFrom(M, B, Q, J, b) { const p = M.parent[b], o = b * 3; rot(Q, p * 4, B.off[o], B.off[o + 1], B.off[o + 2], _t, 0); for (let k = 0; k < 3; k++) J[o + k] = J[p * 3 + k] + _t[k]; }
function aim(B, Q, b, child, x, y, z, w) {
    rot(Q, b * 4, B.off[child * 3], B.off[child * 3 + 1], B.off[child * 3 + 2], _a, 0); const la = Math.hypot(..._a), lb = Math.hypot(x, y, z) || 1; let ax = _a[0] / la, ay = _a[1] / la, az = _a[2] / la; x /= lb; y /= lb; z /= lb;
    let cx = ay * z - az * y, cy = az * x - ax * z, cz = ax * y - ay * x, cw = 1 + ax * x + ay * y + az * z; cw = cw / Math.max(w, 0.001); const l = Math.hypot(cx, cy, cz, cw) || 1; turn(Q, b, cx / l, cy / l, cz / l, cw / l);
}
