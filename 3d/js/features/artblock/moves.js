// features/artblock — the motion (professional clips, CC0) (3d/assets/artblock/moves.bin: 3d/blender/artblock/moves.py) on any body: each clip is
// 24 WORLD rotations a frame + the hips' path; the joints are put together here (FK), so a child and a bubbe use the same clips.
//   M = parseMoves(buffer) · B = makeBuild(M, {…proportions}) · P = new Pose(M) · P.play(name, fade) · P.walk(name, metres) · P.step(dt) · P.solve(B)
// Feet don't slide: a walk isn't played by the clock but by the GROUND — reach(B, clip) tables how far the planted foot has gone back
// at every moment of the cycle, and P.walk(metres) finds the moment where that equals the way she's really gone.
export const NB = 24, NX = 30, HIDE = new Set(["fall", "getUp"]);
const I = {};
export function parseMoves(buf) {
    const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), d = new Int16Array(buf.slice(4 + n)); let at = 0; const clips = {};
    for (const c of h.clips) { clips[c.n] = { name: c.n, frames: c.f, dur: c.s, loop: !!c.l, d, at }; at += c.f * 100; }
    if (clips.fall) { const c = clips.fall, n = Math.min(c.frames, 14); c.dur *= (n - 1) / (c.frames - 1); c.frames = n; }          // (it goes on into a jump up again: ours ends flat on the back, where getUp starts)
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
/** THE CLOTH: six bones no clip knows (24 – 29: a skirt's or a coat's front, above and below the knee · its back, the same · what hangs from the left hand · from the right).
 *  The front goes where the FOREMOST leg pushes it, the back where the rearmost does, both as wide as the knees are; below the knee it hangs straight down unless a shin is in the way.
 *  So no knee ever comes through, a stride opens the skirt like a bell, and somebody who sits has it over her knees and down. X: 6 × a 3 × 4 matrix (the bind → the person's own frame). */
export const BONE_NAMES = ["pelvis", "spine1", "spine2", "chest", "neck", "head", "clavL", "armL", "foreL", "handL", "fingL", "clavR", "armR", "foreR", "handR", "fingR", "thighL", "calfL", "footL", "toeL", "thighR", "calfR", "footR", "toeR"];
const RAD = 0.19, HEMR = 0.222, _kv = new Float32Array(3), _k = new Float32Array(12), _aq = new Float32Array(4), _cq = new Float32Array(4);
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), st = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** Also for Lulu's own skeleton (features/lulu/cloth.js): hip, knee, hem = how high the cloth was drawn; no P.M = no bags. */
export function cloth(B, P, dt, HIPY = 0.84, KNEEY = 0.45, HEMY = 0.275) {
    if (I.pelvis === undefined) BONE_NAMES.forEach((n, i) => (I[n] = i)); const UPL = HIPY - KNEEY, LOL = KNEEY - HEMY;
    const { Q, J, X } = P, hx = (J[I.thighL * 3] + J[I.thighR * 3]) / 2, hy = (J[I.thighL * 3 + 1] + J[I.thighR * 3 + 1]) / 2, hz = (J[I.thighL * 3 + 2] + J[I.thighR * 3 + 2]) / 2, e = I.pelvis * 4; _aq[0] = -Q[e]; _aq[1] = -Q[e + 1]; _aq[2] = -Q[e + 2]; _aq[3] = Q[e + 3];
    const fw = B.sc[I.pelvis * 3], fz = B.sc[I.pelvis * 3 + 2], lg = B.legK, U = UPL * lg, D = LOL * lg; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    // which way is forward for the cloth: the way the legs go, not the hips' own swivel (a walk swings them 15° to and fro, and the skirt would go sideways)
    { const a = I.thighL * 3, b = I.thighR * 3, c = I.calfL * 3, d = I.calfR * 3; rot(_aq, 0, J[c] - J[a] - J[d] + J[b], J[c + 1] - J[a + 1] - J[d + 1] + J[b + 1], J[c + 2] - J[a + 2] - J[d + 2] + J[b + 2], _kv, 0); const q = _kv[2] < 0 ? -1 : 1, w = Math.max(st(0.02, 0.22 * lg, Math.abs(_kv[2]) - 0.5 * Math.abs(_kv[0])), st(0.30 * lg, 0.48 * lg, Math.abs(_kv[0]))), y = cl(Math.atan2(_kv[0] * q, _kv[2] * q), -1.4, 1.4) * w / 2, sy = Math.sin(y), cy = Math.cos(y); _cq[0] = Q[e] * cy - Q[e + 2] * sy; _cq[1] = Q[e + 3] * sy + Q[e + 1] * cy; _cq[2] = Q[e + 2] * cy + Q[e] * sy; _cq[3] = Q[e + 3] * cy - Q[e + 1] * sy; _aq[0] = -_cq[0]; _aq[1] = -_cq[1]; _aq[2] = -_cq[2]; _aq[3] = _cq[3]; }
    for (let s = 0; s < 2; s++) {          // the legs, seen from the hips: _k = [the knee, the shin's point at the hem's height] × 2
        const C = (s ? I.calfR : I.calfL) * 3, F = (s ? I.footR : I.footL) * 3, o = s * 6; rot(_aq, 0, J[C] - hx, J[C + 1] - hy, J[C + 2] - hz, _k, o); rot(_aq, 0, J[F] - J[C], J[F + 1] - J[C + 1], J[F + 2] - J[C + 2], _k, o + 3);
        const L = Math.hypot(_k[o + 3], _k[o + 4], _k[o + 5]) || 1, l = cl((_k[o + 1] + U + D) / Math.max(0.02, -_k[o + 4]), D / L, Math.min(0.9, 1.4 * D / L)); for (let k = 0; k < 3; k++) _k[o + 3 + k] = _k[o + k] + _k[o + 3 + k] * l; x0 = Math.min(x0, _k[o]); x1 = Math.max(x1, _k[o]); y0 = Math.min(y0, _k[o + 3]); y1 = Math.max(y1, _k[o + 3]);
    }
    rot(_aq, 0, 0, -1, 0, _kv, 0); const g = cl(Math.atan2(_kv[2], -_kv[1]), -0.6, 0.6), up = st(0.25, 0.85, -_kv[1]);          // up: 1 standing or sitting .. 0 lying down (then the cloth lies on the legs, at once)
    const C = P.C || (P.C = new Float32Array(8)), ease = P.C0 ? 1 - Math.exp(-dt * (8 + 30 * (1 - up))) : 1, w1 = Math.max(fw, ((x1 - x0) / 2 + 0.105 * fz) / 0.212), w2 = Math.max(fw + (w1 - fw) * 0.6, ((y1 - y0) / 2 + 0.085 * fz) / 0.232), m1 = (x0 + x1) / 2, m2 = (y0 + y1) / 2;
    C[4] = w1 > C[4] ? w1 : C[4] + (w1 - C[4]) * ease; C[5] = w2 > C[5] ? w2 : C[5] + (w2 - C[5]) * ease; C[6] += (m1 - C[6]) * (P.C0 ? 0.5 : 1); C[7] += (m2 - C[7]) * (P.C0 ? 0.5 : 1); P.C0 = true;          // (a leg pushes at once; let go, the cloth falls back)
    // each leg asks for the turn that keeps it behind the cloth; the skirt is a tube: the farther out to the side, the less room in front and behind
    const room = (x, m, w, r, t) => r * fz * Math.sqrt(Math.max(0.02, 1 - Math.min(1, (Math.abs(x - m) + 0.022 * fz) / w) ** 2)) - t * fz; let tF = -9, tB = 9, any = 9;
    for (const o of [0, 6]) { const a = Math.atan2(_k[o + 2], -_k[o + 1]), q = room(_k[o], C[6], C[4] * 0.212, RAD, 0.10), lift = 1 - 0.66 * st(0.5, 1.2, a); any = Math.min(any, a); tF = Math.max(tF, a - Math.atan(q * lift * (0.35 + 0.65 * up) / U)); tB = Math.min(tB, a + Math.atan(q * (0.35 + 0.65 * up) / U)); }
    tF = tF > 0 ? tF : Math.min(0, any + 0.12); if (tB > 0) tB = any > 0 ? any * (0.55 + 0.51 * st(0.5, 1.2, any)) : 0;
    const sitF = (1 - 0.30 * st(0.4, 1.3, tF)) * (0.62 + 0.38 * up), sitB = (1 - 0.46 * st(0.5, 1.3, tB)) * (0.62 + 0.38 * up);
    C[0] = tF > C[0] ? tF : C[0] + (tF - C[0]) * ease; C[1] = tB < C[1] ? tB : C[1] + (tB - C[1]) * ease;
    let pF = g, pB = g; if (up < 1) for (const o of [0, 6]) { const a = Math.atan2(_k[o + 5] - _k[o + 2], _k[o + 1] - _k[o + 4]); pF = o ? Math.max(pF, g * up + a * (1 - up)) : g * up + a * (1 - up); pB = o ? Math.min(pB, g * up + a * (1 - up)) : pF; }
    for (const o of [3, 9]) { const q = room(_k[o], C[7], C[5] * 0.232, HEMR * sitF, 0.088 + (P.pad || 0)), qb = room(_k[o], C[7], C[5] * 0.232, HEMR * sitB, 0.088 + (P.pad || 0)); pF = Math.max(pF, Math.asin(cl((_k[o + 2] - q - U * Math.sin(C[0])) / D, -1, 1))); pB = Math.min(pB, Math.asin(cl((_k[o + 2] + qb - U * Math.sin(C[1])) / D, -1, 1))); }
    pF = Math.min(pF, 1.1); pB = Math.max(pB, -1.15); C[2] = pF > C[2] ? pF : C[2] + (pF - C[2]) * ease; C[3] = pB < C[3] ? pB : C[3] + (pB - C[3]) * ease;
    const put = (n, th, sx, sy, sz, by, ox, oy, oz, lean) => {          // person's frame = hips + pelvis turn · (o + turn(th) · scale · (v − (0, by, 0)))
        const c = Math.cos(th), s = Math.sin(th), o = n * 12, col = (x, y, z, k) => { rot(_cq, 0, x, y, z, _kv, 0); X[o + k] = _kv[0]; X[o + 4 + k] = _kv[1]; X[o + 8 + k] = _kv[2]; };
        col(sx, 0, 0, 0); col(-lean, c * sy, -s * sy, 1); col(0, s * sz, c * sz, 2); col(ox + lean * by, oy - c * sy * by, oz + s * sy * by, 3); X[o + 3] += hx; X[o + 7] += hy; X[o + 11] += hz;
    };
    const l1 = C[6] / UPL, l2 = (C[7] - C[6]) / LOL; put(0, C[0], C[4], lg, fz * sitF, HIPY, 0, 0, 0, l1); put(2, C[1], C[4], lg, fz * sitB, HIPY, 0, 0, 0, l1);
    put(1, C[2], C[5], lg, fz * sitF, KNEEY, C[6], -Math.cos(C[0]) * U, Math.sin(C[0]) * U, l2); put(3, C[3], C[5], lg, fz * sitB, KNEEY, C[6], -Math.cos(C[1]) * U, Math.sin(C[1]) * U, l2);
    // a bag: straight down from the hand whatever the arm does, swinging a little with it
    if (P.M) for (let s = 0; s < 2; s++) {
        const h = s ? I.handR : I.handL, f = s ? I.foreR : I.foreL, o = (4 + s) * 12, k = B.sc[h * 3], sg = s ? -1 : 1; rot(Q, h * 4, GRIP[0] * sg * k, GRIP[1] * k, GRIP[2] * k, _kv, 0); const gx = J[h * 3] + _kv[0], gy = J[h * 3 + 1] + _kv[1], gz = J[h * 3 + 2] + _kv[2];
        const a = cl((J[h * 3 + 2] - J[f * 3 + 2]) * 0.5, -0.16, 0.16), c = Math.cos(a), n = Math.sin(a), bx = (P.M.joints[h][0] + GRIP[0] * sg), by = P.M.joints[h][1] + GRIP[1], bz = P.M.joints[h][2] + GRIP[2];
        X[o] = k; X[o + 1] = X[o + 2] = X[o + 4] = X[o + 8] = 0; X[o + 5] = c * k; X[o + 6] = n * k; X[o + 9] = -n * k; X[o + 10] = c * k; X[o + 3] = gx - k * bx; X[o + 7] = gy - (c * by + n * bz) * k; X[o + 11] = gz - (-n * by + c * bz) * k;
    }
}
/** where a handle sits in the left hand, from the wrist (people.py › GRIP) */ const GRIP = [0.0523, -0.067, 0];
/** bone b's turn → (x, y, z, w) by k */
function mix(Q, b, x, y, z, w, k) { const e = b * 4, s = Q[e] * x + Q[e + 1] * y + Q[e + 2] * z + Q[e + 3] * w < 0 ? -k : k, a = 1 - k; const p = Q[e] * a + x * s, q = Q[e + 1] * a + y * s, r = Q[e + 2] * a + z * s, t = Q[e + 3] * a + w * s, l = 1 / (Math.hypot(p, q, r, t) || 1); Q[e] = p * l; Q[e + 1] = q * l; Q[e + 2] = r * l; Q[e + 3] = t * l; }
/** Somebody in a skirt. down (0..1: a fall, getting up): knees together, both legs the same way, and lying they go out along the body, not up. Always: a heel isn't thrown higher behind her than the cloth can go. */
function modest(Q, down) {
    if (down > 0.01) {
        const p = I.pelvis * 4, up = 1 - 2 * (Q[p] ** 2 + Q[p + 2] ** 2), lie = 1 - Math.max(0, Math.min(1, (up - 0.2) / 0.6));
        for (const n of ["thigh", "calf", "foot", "toe"]) { const a = I[n + "L"], b = I[n + "R"], e = a * 4, f = b * 4, s = Q[e] * Q[f] + Q[e + 1] * Q[f + 1] + Q[e + 2] * Q[f + 2] + Q[e + 3] * Q[f + 3] < 0 ? -1 : 1, m = [0, 1, 2, 3].map(k => Q[e + k] + s * Q[f + k]), l = 1 / (Math.hypot(...m) || 1); for (const q of [a, b]) mix(Q, q, m[0] * l, m[1] * l, m[2] * l, m[3] * l, down); }
        for (const s of ["L", "R"]) { mix(Q, I["thigh" + s], Q[p], Q[p + 1], Q[p + 2], Q[p + 3], 0.72 * lie * down); const t = I["thigh" + s] * 4; for (const n of ["calf", "foot", "toe"]) mix(Q, I[n + s], Q[t], Q[t + 1], Q[t + 2], Q[t + 3], (n === "calf" ? 0.75 : 0.5) * lie * down); }
    }
    for (const s of ["L", "R"]) { const c = I["calf" + s], e = c * 4, dy = -(1 - 2 * (Q[e] ** 2 + Q[e + 2] ** 2)), dz = -2 * (Q[e + 1] * Q[e + 2] + Q[e] * Q[e + 3]), a = Math.atan2(dz, -dy); if (a < -0.62) { const t = (a + 0.62) * 0.66, h = Math.sin(t / 2), w = Math.cos(t / 2); for (const n of ["calf", "foot", "toe"]) turn(Q, I[n + s], h, 0, 0, w); } }
}
const slerpW = x => x * x * (3 - 2 * x);

export class Pose {
    constructor(M) { this.M = M; this.on = []; this.Q = new Float32Array(NB * 4); this.J = new Float32Array(NB * 3); this.X = new Float32Array((NX - NB) * 12); this.dt = 0; this.top = null; this.look = 0; this.lookY = 0; this.lookT = 0; this.lookTY = 0; this.hands = null; this.angles = null; this.time = 0; this.laugh = 0; this.ground = 1; this.way = 0; }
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
        this.time += dt; this.dt += dt; this.way += move; const L = this.on;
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
    place(B, x, y, z, ground = 0) { fk(this.M, B, this.Q, this.J, x, y, z); const d = soles(B, this.Q, this.J) - ground; for (let b = 0; b < NB; b++) this.J[b * 3 + 1] -= d; this.hang(B); return this; }
    /** The cloth and the bags, once the joints stand. */
    hang(B) { cloth(B, this, Math.min(0.1, this.dt)); this.dt = 0; }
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
        if (this.skirt) modest(Q, 1 - Math.min(1, g)); const lv = L[L.length - 1]; if (lv && lv.c.name === "walkPush") for (const [b, k] of [[I.neck, 0.6], [I.head, 1]]) mix(Q, b, 0.09, 0, 0, 0.996, k * slerpW(lv.w));          // (the clip leans back from a heavy thing and looks at the sky: eyes on who's in the stroller)
        fk(M, B, Q, this.J, _p[0] * B.legK, B.hipY + _p[1] * B.legK, _p[2] * B.legK);
        if (g > 0.01) { const low = soles(B, Q, this.J) * g; for (let b = 0; b < NB; b++) this.J[b * 3 + 1] -= low; }
        else if (this.skirt) { const low = soles(B, Q, this.J); if (low < 0) for (let b = 0; b < NB; b++) this.J[b * 3 + 1] -= low; }
        if (this.hands) { for (const s of ["L", "R"]) if (this.hands[s]) armTo(M, B, Q, this.J, s, this.hands[s], this.hands.w == null ? 1 : this.hands.w); }
        this.hang(B); return this;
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
