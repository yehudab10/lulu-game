// features/athome/push.js — A FLOOR ONE PUSHES THINGS ACROSS. Every thing is a box with a weight, seen from above; a finger has hold of one point of it, on something like a rubber band, and is only so
// strong: so a couch waits a moment before it gives, comes after the finger instead of sticking to it, turns when it's pulled at one end, slides on a little when it's let go, and stops at a wall.
//     const F = new Floor({ walls: [{ x0, x1, z0, z1, k }], gaps: [{ x, z0, z1 }], zones: [{ x0, x1, z0, z1, k }], on: { give(b), hit({ b, o, v, x, z, wall }) } });
//     const b = F.add({ id, x, z, ry, hx, hz, m, mu });      ry in radians, as three.js turns it        F.take(b, x, z)   F.pull(x, z)   F.let()        F.step(dt)        F.path(ax, az, bx, bz, skip)
// No three.js, no picture, no sound in here.
const G = 9.8, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** hz: how quickly a thing of weight 1 comes after the finger · strong: how many times what holds it on the floor a finger can pull · top: how fast it can get · bounce · grip: how things rub on each other · stick: how much harder it is to start than to keep going */
export const PUSH = { hz: 3.6, damp: 0.95, strong: 3.4, bounce: 0.16, grip: 0.18, stick: 2.1, top: 4.4, tries: 10, step: 1 / 120, square: 9 };
export class Floor {
    constructor({ walls = [], gaps = [], zones = [], on = {} }) {
        Object.assign(this, { gaps, zones, on }); this.list = []; this.time = 0; this.held = null; this.rest = 0; this.met = new Map();
        this.walls = walls.map(w => { const b = { wall: true, k: w.k, tin: w.tin, x: (w.x0 + w.x1) / 2, z: (w.z0 + w.z1) / 2, a: 0, hx: (w.x1 - w.x0) / 2, hz: (w.z1 - w.z0) / 2, im: 0, ii: 0, vx: 0, vz: 0, w: 0 }; return this.shape(b); });
    }
    add(o) { const m = o.m || 1, b = Object.assign({ vx: 0, vz: 0, w: 0, mu: 0.4, px: 0, pz: 0 }, o, { m, a: o.ry || 0, im: 1 / m, awake: false, moved: false }); b.ii = 1 / (m * (b.hx * b.hx + b.hz * b.hz) / 3); this.shape(b); this.list.push(b); return b; }
    remove(b) { if (this.held && this.held.b === b) this.held = null; this.list = this.list.filter(q => q !== b); }
    put(b, x, z, a = b.a) { b.x = x; b.z = z; b.a = a; b.vx = b.vz = b.w = 0; return this.shape(b); }
    /** corners, its two directions, how far it reaches */
    shape(b) { const c = b.c = Math.cos(b.a), s = b.s = Math.sin(b.a), P = b.P || (b.P = [[0, 0], [0, 0], [0, 0], [0, 0]]), X = b.hx, Z = b.hz; b.r = Math.hypot(X, Z); for (let i = 0; i < 4; i++) { const u = i === 1 || i === 2 ? -X : X, v = i > 1 ? -Z : Z; P[i][0] = b.x + u * c + v * s; P[i][1] = b.z - u * s + v * c; } return b; }
    at(b, u, v) { return [b.x + u * b.c + v * b.s, b.z - u * b.s + v * b.c]; }

    // ── the finger ──
    take(b, x, z) { const dx = x - b.x, dz = z - b.z; this.held = { b, u: clamp(dx * b.c - dz * b.s, -b.hx, b.hx), v: clamp(dx * b.s + dz * b.c, -b.hz, b.hz), x, z, ix: 0, iz: 0, free: false, far: 0, via: null }; b.awake = true; return b; }
    pull(x, z) { const h = this.held; if (!h) return; h.x = x; h.z = z; }
    let() { const h = this.held; this.held = null; if (h) { h.b.left = 0; h.b.awake = true; } return h && h.b; }
    /** Where it's going: straight to the finger; or, if the finger's in the next room, through the doorway, lengthwise. */
    aim(h) {
        const b = h.b, g = this.gaps.filter(q => (b.x - q.x) * (h.x - q.x) < 0).sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x))[0]; const near = this.gaps.find(q => Math.abs(b.x - q.x) < Math.max(b.hx, b.hz) * 0.9 + 0.06);
        const D = g || (h.via && near) || null; h.via = D; if (!D) return null; const long = b.hx >= b.hz ? b.hx : b.hz, mid = (D.z0 + D.z1) / 2, dir = Math.sign(h.x - b.x) || 1, want = b.hx >= b.hz ? Math.round(b.a / Math.PI) * Math.PI : Math.round(b.a / Math.PI - 0.5) * Math.PI + Math.PI / 2, off = Math.abs(wrap(want - b.a)), in_ = Math.abs(b.x - D.x) < long + 0.1;
        // (first beside the doorway, turned the right way, then through)
        const lined = Math.abs(b.z - mid) < 0.10 + Math.max(0, (D.z1 - D.z0) / 2 - Math.min(b.hx, b.hz)) * 0.8 && off < 0.16; return { x: in_ && lined || lined ? h.x : D.x - Math.sign(D.x - b.x || dir) * (long + 0.22), z: mid, a: want, free: lined };
    }
    step(dt) { this.time += Math.min(dt, 0.1); const s = PUSH.step; while (this.time >= s) { this.time -= s; this.sub(s); } }
    sub(h) {
        const H = this.held, L = this.list; this.t = (this.t || 0) + h; let soft = null;
        if (H) {
            const b = H.b; b.awake = true; const via = this.aim(H); let tx = H.x, tz = H.z, u = H.u, v = H.v; if (via) { tx = via.x; tz = via.z; u = v = 0; b.w += wrap(via.a - b.a) * 60 * h; b.w *= Math.exp(-9 * h); }
            const [gx, gz] = this.at(b, u, v), f = PUSH.hz / Math.pow(b.m, 0.28), om = 2 * Math.PI * f, k = b.m * om * om, d = 2 * b.m * PUSH.damp * om, gam = 1 / (h * (d + h * k)), beta = h * k * gam, rx = gx - b.x, rz = gz - b.z, far = Math.hypot(tx - gx, tz - gz);
            const kxx = b.im + b.ii * rz * rz + gam, kxz = -b.ii * rx * rz, kzz = b.im + b.ii * rx * rx + gam, det = kxx * kzz - kxz * kxz; soft = { b, rx, rz, gam, ex: (gx - tx) * beta / h, ez: (gz - tz) * beta / h, ka: kzz / det, kb: -kxz / det, kc: kxx / det, max: PUSH.strong * b.mu * b.m * G * h * (1 + clamp(far - 0.5, 0, 2) * 0.5), ix: 0, iz: 0 }; H.far = far;
        }
        // (awake: whatever moves, and whatever a moving thing touches)
        const A = L.filter(b => b.awake), C = []; for (const b of A) { for (const w of this.walls) this.touch(b, w, C); for (const o of L) if (o !== b && !(o.awake && L.indexOf(o) < L.indexOf(b))) this.touch(b, o, C); }
        for (const b of L) { b.fx = b.fz = b.fw = 0; const v = Math.hypot(b.vx, b.vz); b.still = v < 0.03 && Math.abs(b.w) < 0.05; const m = b.mu * b.m * G * h * (b.still ? PUSH.stick : 1); b.fm = b.awake ? m : m; b.fr = m * (b.hx + b.hz) * 0.42; }
        for (let n = 0; n < PUSH.tries; n++) {
            if (soft) { const b = soft.b, cx = b.vx + b.w * soft.rz + soft.ex + soft.gam * soft.ix, cz = b.vz - b.w * soft.rx + soft.ez + soft.gam * soft.iz; let jx = -(soft.ka * cx + soft.kb * cz), jz = -(soft.kb * cx + soft.kc * cz); const ox = soft.ix, oz = soft.iz; soft.ix += jx; soft.iz += jz; const l = Math.hypot(soft.ix, soft.iz); if (l > soft.max) { soft.ix *= soft.max / l; soft.iz *= soft.max / l; } jx = soft.ix - ox; jz = soft.iz - oz; b.vx += jx * b.im; b.vz += jz * b.im; b.w += b.ii * (soft.rz * jx - soft.rx * jz); }
            for (const b of A) { const jx = -b.vx * b.m, jz = -b.vz * b.m, ox = b.fx, oz = b.fz; b.fx += jx; b.fz += jz; const l = Math.hypot(b.fx, b.fz); if (l > b.fm) { b.fx *= b.fm / l; b.fz *= b.fm / l; } b.vx += (b.fx - ox) * b.im; b.vz += (b.fz - oz) * b.im; const jw = -b.w / b.ii, ow = b.fw; b.fw = clamp(b.fw + jw, -b.fr, b.fr); b.w += (b.fw - ow) * b.ii; }
            for (const c of C) this.solve(c);
        }
        if (soft && H) { const b = H.b, was = H.free; if (!was && Math.hypot(b.vx, b.vz) + Math.abs(b.w) * 0.4 > 0.12) { H.free = true; if (this.on.give && this.t - (H.gave || -9) > 0.6) this.on.give(b); H.gave = this.t; } else if (was && b.still && H.far < 0.03) H.free = false; }
        // (nothing can stay in a doorway or right behind the front door: there it slides on by itself)
        for (const b of L) if (b.awake && !(H && H.b === b)) { b.left = (b.left || 0) + h; if (b.left < 4) this.out(b, h); }
        for (const b of A) { const v = Math.hypot(b.vx, b.vz), top = PUSH.top / Math.pow(b.m, 0.42); if (v > top) { b.vx *= top / v; b.vz *= top / v; } b.w = clamp(b.w, -5, 5); b.x += b.vx * h; b.z += b.vz * h; b.a += b.w * h; }
        for (const c of C) { const im = c.a.im + c.b.im; if (!im) continue; for (const p of c.p) { const k = clamp(p.d - 0.002, 0, 0.05) * 0.22 / c.p.length / im; c.a.x -= c.nx * k * c.a.im; c.a.z -= c.nz * k * c.a.im; c.b.x += c.nx * k * c.b.im; c.b.z += c.nz * k * c.b.im; const [ax, az] = [p.x - c.a.x, p.z - c.a.z], t = k * 0.8; c.a.a -= c.a.ii * (az * c.nx - ax * c.nz) * t; if (c.b.ii) { const bx = p.x - c.b.x, bz = p.z - c.b.z; c.b.a += c.b.ii * (bz * c.nx - bx * c.nz) * t; } } }
        for (const b of A) {
            // (nearly square to the room, nearly at rest: it lies down square)
            const q = Math.round(b.a / (Math.PI / 2)) * Math.PI / 2 - b.a, slow = Math.hypot(b.vx, b.vz) < 0.5; if (slow && Math.abs(q) < PUSH.square * Math.PI / 180 && !(H && H.b === b && H.far > 0.25)) b.a += q * (1 - Math.exp(-h * 5)); this.shape(b); b.moved = true;
            const on = H && H.b === b, v = Math.hypot(b.vx, b.vz); if (!on && v < 0.012 && Math.abs(b.w) < 0.02 && !(Math.abs(q) > 1e-3 && Math.abs(q) < PUSH.square * Math.PI / 180) && !(b.left < 4 && b.zone)) { b.calm = (b.calm || 0) + h; if (b.calm > 0.12) { b.awake = false; b.vx = b.vz = b.w = 0; b.calm = 0; if (this.on.rest) this.on.rest(b); } } else b.calm = 0;
        }
        for (const [k, t] of this.met) if (this.t - t > 0.12) this.met.delete(k);
    }
    out(b, h) {
        b.zone = false; for (const q of this.gaps) { let lo = 1e9, hi = -1e9, a = 1e9, c = -1e9; for (const p of b.P) { lo = Math.min(lo, p[0]); hi = Math.max(hi, p[0]); a = Math.min(a, p[1]); c = Math.max(c, p[1]); } if (lo > q.x + 0.42 || hi < q.x - 0.42 || a > q.z1 || c < q.z0) continue; if (lo > q.x + 0.06 && Math.min(c, q.z1) - Math.max(a, q.z0) < 0.6 || hi < q.x - 0.06 && Math.min(c, q.z1) - Math.max(a, q.z0) < 0.6) continue; b.zone = true; const d = b.dir || (b.dir = Math.sign((lo + hi) / 2 - q.x) || 1); if (b.vx * d < 1.1) b.vx += d * (b.mu * G + 5) * h; b.w *= 0.96; return; }
        for (const q of this.zones) { const over = this.deep(b, q); if (over < 0.04) continue; b.zone = true; const [ux, uz] = b.exit || (b.exit = this.exit(b, q)); if (!b.told) { b.told = true; if (this.on.no) this.on.no(b, q); } if (b.vx * ux + b.vz * uz < 1.0) { b.vx += ux * (b.mu * G + 4) * h; b.vz += uz * (b.mu * G + 4) * h; } return; } b.dir = 0; b.told = false; b.exit = null; const q = this.seen && this.seen(b); if (q) { b.zone = true; if (b.vx * q[0] + b.vz * q[1] < 0.9) { b.vx += q[0] * (b.mu * G + 4) * h; b.vz += q[1] * (b.mu * G + 4) * h; } b.w *= 0.97; }
    }
    /** The shortest way out of there that isn't through a wall: along it, rather than back into the room. */
    exit(b, q) { let lo = 1e9, hi = -1e9, a = 1e9, c = -1e9; for (const p of b.P) { lo = Math.min(lo, p[0]); hi = Math.max(hi, p[0]); a = Math.min(a, p[1]); c = Math.max(c, p[1]); } const to = q.to || [0, -1], L = [[1, 0, q.x1 - lo], [-1, 0, hi - q.x0], [...to, (to[0] ? (to[0] > 0 ? q.x1 - lo : hi - q.x0) : to[1] > 0 ? q.z1 - a : c - q.z0) * 1.15]].sort((p, r) => p[2] - r[2]), w = L.find(([x, z, d]) => { const n = this.shape({ x: b.x + x * d, z: b.z + z * d, a: b.a, hx: b.hx - 0.03, hz: b.hz - 0.03 }); return !this.walls.some(k => { const t = this.sat(n, k); return t && t.d > 0.04; }); }) || L[0]; return [w[0], w[1]]; }
    deep(b, q) { const Q = q.q || (q.q = this.shape({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2, a: 0, hx: (q.x1 - q.x0) / 2, hz: (q.z1 - q.z0) / 2 })), s = this.sat(b, Q); return s ? s.d : 0; }

    // ── two boxes ──
    sat(a, b) { let d = 1e9, nx = 0, nz = 0; for (const [ux, uz] of [[a.c, -a.s], [a.s, a.c], [b.c, -b.s], [b.s, b.c]]) { const ra = a.hx * Math.abs(ux * a.c - uz * a.s) + a.hz * Math.abs(ux * a.s + uz * a.c), rb = b.hx * Math.abs(ux * b.c - uz * b.s) + b.hz * Math.abs(ux * b.s + uz * b.c), t = (b.x - a.x) * ux + (b.z - a.z) * uz, o = ra + rb - Math.abs(t); if (o <= 0) return null; if (o < d - 1e-4) { d = o; const s = t < 0 ? -1 : 1; nx = ux * s; nz = uz * s; } } return { d, nx, nz }; }
    touch(a, b, C) {
        const R = a.r + b.r; if (!b.wall && Math.hypot(a.x - b.x, a.z - b.z) > R) return; if (b.wall && (Math.abs(a.x - b.x) > a.r + b.hx || Math.abs(a.z - b.z) > a.r + b.hz)) return; const s = this.sat(a, b); if (!s) return; const { nx, nz, d } = s, p = [], fa = this.face(a, nx, nz), fb = this.face(b, -nx, -nz), tx = -nz, tz = nx;
        // (where they lie on each other: the piece both faces have in common, along the line between them)
        const T = q => q[0] * tx + q[1] * tz, N = q => q[0] * nx + q[1] * nz, a0 = Math.min(T(fa[0]), T(fa[1])), a1 = Math.max(T(fa[0]), T(fa[1])), b0 = Math.min(T(fb[0]), T(fb[1])), b1 = Math.max(T(fb[0]), T(fb[1])), lo = Math.max(a0, b0), hi = Math.min(a1, b1), on = (f, t) => { const u = T(f[0]), v = T(f[1]), k = Math.abs(v - u) < 1e-6 ? 0.5 : clamp((t - u) / (v - u), 0, 1); return N(f[0]) + (N(f[1]) - N(f[0])) * k; };
        for (const t of hi - lo < 0.01 ? [(lo + hi) / 2] : [lo, hi]) { const na = on(fa, t), nb = on(fb, t), dd = na - nb; if (dd < -0.004) continue; const m = (na + nb) / 2; p.push({ x: tx * t + nx * m, z: tz * t + nz * m, d: Math.min(dd, d + 0.02), i: 0, j: 0 }); } if (!p.length) return;
        const key = a.id + ">" + (b.wall ? this.walls.indexOf(b) : b.id), had = this.met.has(key); this.met.set(key, this.t); let top = 0; for (const q of p) { const v = this.speed(a, b, q, nx, nz); top = Math.max(top, -v); q.b = -v > 0.5 ? PUSH.bounce * -v : 0; } if (!b.wall && !b.awake && top > 0.02) { b.awake = true; b.left = 0; } C.push({ a, b, nx, nz, p, fr: PUSH.grip });
        if (!had && top > 0.16 && this.on.hit) this.on.hit({ b: a, o: b, v: top, x: p[0].x, z: p[0].z, nx, nz, wall: !!b.wall });
    }
    face(b, nx, nz) { const u = nx * b.c - nz * b.s, v = nx * b.s + nz * b.c; return Math.abs(u) > Math.abs(v) ? (u > 0 ? [b.P[0], b.P[3]] : [b.P[1], b.P[2]]) : v > 0 ? [b.P[0], b.P[1]] : [b.P[2], b.P[3]]; }
    speed(a, b, q, nx, nz) { const ax = q.x - a.x, az = q.z - a.z, bx = q.x - b.x, bz = q.z - b.z; return (b.vx + b.w * bz - a.vx - a.w * az) * nx + (b.vz - b.w * bx - a.vz + a.w * ax) * nz; }
    solve(c) {
        const { a, b, nx, nz } = c; const ib = b.wall || !b.awake && !b.wall ? (b.wall ? 0 : b.im) : b.im, iib = b.wall ? 0 : b.ii; for (const q of c.p) for (const n of [0, 1]) {
            const ux = n ? -nz : nx, uz = n ? nx : nz, ax = q.x - a.x, az = q.z - a.z, bx = q.x - b.x, bz = q.z - b.z, ca = az * ux - ax * uz, cb = bz * ux - bx * uz, K = a.im + ib + a.ii * ca * ca + iib * cb * cb, v = this.speed(a, b, q, ux, uz); let j; if (!n) { j = (q.b - v) / K; const o = q.i; q.i = Math.max(0, q.i + j); j = q.i - o; } else { j = -v / K; const o = q.j, m = c.fr * q.i; q.j = clamp(q.j + j, -m, m); j = q.j - o; }
            a.vx -= ux * j * a.im; a.vz -= uz * j * a.im; a.w -= a.ii * ca * j; if (!b.wall) { b.vx += ux * j * b.im; b.vz += uz * j * b.im; b.w += b.ii * cb * j; }
        }
    }

    // ── somebody walking about between the things ──
    /** From a to b round whatever stands there, in steps of 0.2 → [[x, z] …], or straight if there's no way at all. skip: what they're going to */
    path(ax, az, bx, bz, skip = null, r = 0.20) {
        const B = this.box(), S = 0.2, nx = Math.ceil((B.x1 - B.x0) / S), nz = Math.ceil((B.z1 - B.z0) / S), id = (i, j) => j * nx + i, cell = (x, z) => [clamp(Math.floor((x - B.x0) / S), 0, nx - 1), clamp(Math.floor((z - B.z0) / S), 0, nz - 1)], at = (i, j) => [B.x0 + (i + 0.5) * S, B.z0 + (j + 0.5) * S], full = new Uint8Array(nx * nz), all = [...this.walls, ...this.list.filter(b => b !== skip)];
        for (const b of all) { const R = b.r + r, i0 = cell(b.x - (b.wall ? b.hx + r : R), b.z - (b.wall ? b.hz + r : R)), i1 = cell(b.x + (b.wall ? b.hx + r : R), b.z + (b.wall ? b.hz + r : R)); for (let i = i0[0]; i <= i1[0]; i++) for (let j = i0[1]; j <= i1[1]; j++) { const [x, z] = at(i, j), dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hx + r && Math.abs(dx * b.s + dz * b.c) < b.hz + r) full[id(i, j)] = 1; } }
        const near = (i, j) => { if (!full[id(i, j)]) return [i, j]; for (let q = 1; q < 14; q++) for (let a = -q; a <= q; a++) for (let c = -q; c <= q; c++) if (Math.max(Math.abs(a), Math.abs(c)) === q && i + a >= 0 && i + a < nx && j + c >= 0 && j + c < nz && !full[id(i + a, j + c)]) return [i + a, j + c]; return null; };
        const s = near(...cell(ax, az)), e = near(...cell(bx, bz)); if (!s || !e) return [[bx, bz]]; const from = new Int32Array(nx * nz).fill(-1), q = [id(...e)]; from[q[0]] = q[0]; const goal = id(...s); for (let n = 0; n < q.length && from[goal] < 0; n++) { const c = q[n], i = c % nx, j = (c / nx) | 0; for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const I = i + a, J = j + d; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const k = id(I, J); if (full[k] || from[k] >= 0 || a && d && (full[id(I, j)] || full[id(i, J)])) continue; from[k] = c; q.push(k); } }
        if (from[goal] < 0) return null; const l = []; for (let c = goal, n = 0; n < 4000; n++) { l.push(at(c % nx, (c / nx) | 0)); if (from[c] === c) break; c = from[c]; }
        // (corners only)
        const clear = (p, w) => { const n = Math.ceil(Math.hypot(w[0] - p[0], w[1] - p[1]) / 0.1); for (let k = 0; k <= n; k++) { const [i, j] = cell(p[0] + (w[0] - p[0]) * k / Math.max(1, n), p[1] + (w[1] - p[1]) * k / Math.max(1, n)); if (full[id(i, j)]) return false; } return true; }, out = []; let i = 0; while (i < l.length - 1) { let j = l.length - 1; while (j > i + 1 && !clear(l[i], l[j])) j--; out.push(l[j]); i = j; } if (clear(l[l.length - 1], [bx, bz]) || !out.length) out.push([bx, bz]); return out;
    }
    box() { if (this.B) return this.B; const w = this.walls.filter(q => q.k === "wall"), in_ = w.filter(q => q.hx * 2 > 0.9 || q.hz * 2 > 0.9); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of in_) { x0 = Math.min(x0, q.x - q.hx); x1 = Math.max(x1, q.x + q.hx); z0 = Math.min(z0, q.z - q.hz); z1 = Math.max(z1, q.z + q.hz); } return (this.B = { x0: x0 + 1, x1: x1 - 1, z0: z0 + 1, z1: z1 - 1 }); }
}
