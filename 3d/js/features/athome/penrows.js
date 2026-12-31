// features/athome/penrows.js — WHERE THE PEN GOES, THEY GO (season 2, chapter 4: 4.5), the numbers of it, no three.js. One law: the pen leads one pair of cars; every other pair drives exactly the same path, a moment later the farther away it is. So a stroke is a ripple, a ring is forty cars driving a ring, and nothing has to be recognized for it.
//   x: across the avenue (left is minus) · z: along it, toward the lens is plus · h: where the nose points, 0 = toward the lens
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = k => k * k * (3 - 2 * k), near = (a, b, k) => a + (b - a) * k;
/** pitch: from one pair to the next · side: how far from the middle a pair stands at its curb · row: half of what's between the two cars of a pair · late: from one pair to the next, seconds · v: calmly, and at most · quick: from here on they jostle · tow: from the back axle to where they're led
 *  fwd: how much they roll forward on the way across · halt: how long everybody stands when the pen goes up · idle: nobody draws for so long: she moves the elbow (at the very beginning, later) · out: nobody draws and everybody's across: the lights go out · back: behind the lens one is at the end of the avenue again · turn: how long a pair by itself takes to the other side, and how far forward it swings · room: so much farther apart when they hurry · hurry: taps closer together than that only ever send somebody over, never back: whoever hammers gets a ripple in the rhythm of the hammering */
export const PEN = { pairs: 20, pitch: 8.4, side: 4.0, row: 1.25, late: 0.16, v: [8.5, 12], quick: 8.7, tow: 2.7, mid: 1.9, fwd: 0.85, halt: 1.7, idle: [6, 4.5], out: 3.6, back: 13, elbow: 2.8, her: [1.6, 14], room: 0.12, turn: 2.5, arc: 2.2, hurry: 0.75 }; const DT = 1 / 60, LONG = 900;
/** The one that is led: a point that goes along what's drawn, and a car behind it that follows as cars do */
export class Lead {
    constructor(x) { this.x = x; this.z = 0; this.h = 0; this.ax = x; this.az = -PEN.tow; this.Q = []; this.px = x; this.v = 0; this.lat = 1; this.sx = 0; this.sz = 0; }
    get left() { let s = 0, x = this.px, z = 0; for (const q of this.Q) { s += Math.hypot(q[0] - x, q[1]); x = q[0]; z = 0; } void z; return s; }
    go(x, dz) { this.Q.push([x, dz]); }
    pull(dx, dz) { this.x = cl(this.x + dx, -PEN.side, PEN.side); this.z += dz; const a = this.x - this.ax, b = this.z - this.az, d = Math.hypot(a, b) || 1; this.h = Math.atan2(a, b); this.ax = this.x - a / d * PEN.tow; this.az = this.z - b / d * PEN.tow; }
    step(dt, cap = 0) {
        if (this.Q.length && this.left < 1e-3) { this.px = this.Q[this.Q.length - 1][0]; this.Q = []; } const rem = this.left, top = cap || near(PEN.v[0], PEN.v[1], cl((rem - 5) / 9)), want = Math.min(top, rem * 5 + 0.4); this.v += cl(want - this.v, -40 * dt, 30 * dt); let go = Math.min(this.v * dt, rem), mx = 0, mz = 0;
        while (go > 1e-6 && this.Q.length) { const q = this.Q[0], dx = q[0] - this.px, d = Math.hypot(dx, q[1]); if (d <= go) { mx += dx; mz += q[1]; this.px = q[0]; go -= d; this.Q.shift(); } else { const k = go / d; mx += dx * k; mz += q[1] * k; this.px += dx * k; q[1] -= q[1] * k; go = 0; } }
        const k = Math.exp(-dt / 0.5); this.sx = this.sx * k + Math.abs(mx); this.sz = this.sz * k + Math.abs(mz); this.lat = 1 - cl(this.sz / (this.sx + 0.25) * 2.4 - 0.5);
        // (straight across they roll forward a little, as one does; what's really drawn is driven as it's drawn)
        this.pull(mx, mz + PEN.fwd * Math.abs(mx) * this.lat);
        if (this.Q.length === 0 || this.v < 0.4) { const s = Math.sin(this.h), d = Math.cos(this.h) >= 0 ? 1 : -1; if (Math.abs(s) > 0.012) this.pull(0, d * Math.min(1, Math.abs(s) * 2.6 + 0.12) * 5.5 * dt); }          /* (and at the end they straighten out, rolling) */
    }
}
export class Rows {
    constructor(n = PEN.pairs, { on = () => {}, side = -1 } = {}) {
        this.on = on; this.n = n; this.t = 0; this.C = 0; this.rate = 1; this.L = new Lead(side * PEN.side); this.H = { x: new Float32Array(LONG), z: new Float32Array(LONG), h: new Float32Array(LONG), q: new Float32Array(LONG), m: new Float32Array(LONG) }; this.head = 0; this.acc = 0; this.k0 = 2; this.k1 = 2; this.m = 0; this.braid = false; this.idle = 0; this.since = 0; this.halted = 0; this.line = 0; this.played = false; this.led = false; this.dark = -1; this.turned = 0; this.loops = 0; this.dir = null;
        this.P = Array.from({ length: n }, (_, j) => ({ i: j, j, x: side * PEN.side, z: -j * PEN.pitch, h: 0, q: 0, e: 0, to: 0, go: 0, hb: 0, s: 1, lit: 1, nod: 0, nv: 0, vx: 0 })); for (let i = 0; i < LONG; i++) this.write(i); this.look();
    }
    write(i) { const L = this.L, H = this.H; H.x[i] = L.x - Math.sin(L.h) * PEN.mid; H.z[i] = L.z - (Math.cos(L.h) - 1) * PEN.mid; const p = H.h[(i + LONG - 1) % LONG]; H.h[i] = i || this.head ? p + wrap(L.h - p) : L.h; H.q[i] = this.quick || 0; H.m[i] = this.m; }
    /** how it was, so many seconds ago */
    then(s, o) { const f = cl((s + this.acc) / DT, 0, LONG - 3), a = Math.floor(f), k = f - a, i = (this.head + LONG - a) % LONG, j = (i + LONG - 1) % LONG, H = this.H; for (const c of ["x", "z", "h", "q", "m"]) o[c] = near(H[c][i], H[c][j], k); o.dm = (H.m[i] - H.m[j]) / DT; return o; }
    // ── what a hand does. x: where on the avenue, dz: how far along it, k: which pair is the first ──
    woken() { this.idle = 0; this.played = true; this.led = false; if (this.dark >= 0) { this.dark = -1; this.on("awake"); } }
    first(k) { this.k1 = Math.max(k, Math.min(...this.P.map(p => p.j))); }
    /** the pen goes on, to x, and dz along the avenue */
    draw(x, dz, dt = 1 / 60) {
        if (this.led) this.L.Q = []; this.woken(); if (this.halted > 0) { this.halted = 0; this.on("on"); } x = cl(x, -PEN.side, PEN.side); const L = this.L, a = L.Q.length ? L.Q[L.Q.length - 1][0] : L.px, dx = x - a, d = Math.hypot(dx, dz); if (d < 1e-4) return; if (L.left > 26) L.Q.splice(0, L.Q.length - 1); const n = Math.ceil(d / 0.6); for (let i = 1; i <= n; i++) L.go(a + dx * i / n, dz / n); void dt;
        // (round? the pen has turned all the way about, always to the same side)
        this.ux = (this.ux || 0) + dx; this.uz = (this.uz || 0) + dz; if (Math.hypot(this.ux, this.uz) > 0.7) { const b = Math.atan2(this.ux, this.uz); if (this.dir !== null) { const t = wrap(b - this.dir); if (Math.abs(t) > 2.2 || t * this.turned < -0.5) this.turned = 0; else this.turned += t; } this.dir = b; this.ux = this.uz = 0; if (Math.abs(this.turned) > 5.6) { this.turned -= Math.sign(this.turned) * 6.283; this.loops++; this.round = 2.4; this.on("ring", this.loops); } }
        // (to and fro, to and fro: every second pair goes the other way round)
        if (Math.abs(dx) > Math.abs(dz) * 1.6) { const s = Math.sign(dx); if (s === this.way) this.run = (this.run || 0) + Math.abs(dx); else { if (this.run > 1.6 && this.run < 9.5) (this.turns || (this.turns = [])).push(this.t); this.way = s; this.run = Math.abs(dx); } const T = (this.turns || []).filter(q => this.t - q < 1.9); this.turns = T; if (T.length >= 3 && !this.braid) { this.braid = true; this.on("braid"); } }
    }
    /** the pen goes up, quickly: everybody stands, in the same moment, noses straight */
    halt() { this.woken(); if (this.halted > 0) return; this.halted = PEN.halt; this.L.Q = []; for (const p of this.P) p.nv += 2.6; this.on("halt"); }
    /** once, there: the two nearest go across; on the empty side: the two nearest come */
    tap(x, z) { const S = p => (this.L.px > 0 ? 1 : -1) * (p.to ? -1 : 1), fast = this.t - (this.tapped ?? -9) < PEN.hurry; this.tapped = this.t; if (fast && this.P.every(p => S(p) > 0)) { this.on("nod"); return null; } this.woken(); if (this.halted > 0) { this.halted = 0; this.on("on"); } const s = x < 0 ? -1 : 1, far = p => Math.abs(p.z - z) + (p.z > 3 ? 200 : 0), L = this.P.filter(p => !this.busy(p)).sort((a, b) => far(a) - far(b)), p = fast ? L.find(p => S(p) < 0) : L.find(p => S(p) === s) || L[0]; if (!p) return null; if (!p.to) p.s = this.L.px > 0 ? -1 : 1; p.to = p.to ? 0 : 1; p.go = p.to ? 1 : -1; p.nv += 1.2; this.on("two", p); return p; }
    busy(p) { return p.e !== p.to || Math.abs(this.L.x - this.H.x[(this.head + LONG - 30) % LONG]) > 0.4; }
    /** Platz, one finger, at the elbow: slowly there and slowly back, and then over for good. It's beautiful all the same */
    elbow() { this.led = true; this.idle = 0; this.halted = 0; this.braid = false; this.L.Q = []; let a = this.L.px; for (const b of a > PEN.side - 0.5 ? [-PEN.side, PEN.side] : [PEN.side, -PEN.side, PEN.side]) { for (let i = 1; i <= 30; i++) this.L.go(a + (b - a) * i / 30, 0); a = b; } this.k1 = Math.min(...this.P.filter(p => p.z < 0).map(p => p.j)); this.on("elbow"); }
    get across() { return this.P.every(p => p.x > PEN.side - 1.3); } get calm() { return !this.L.Q.length && this.P.every(p => Math.abs(p.vx) < 0.15); }
    update(dt, held = false) {
        this.t += dt; if (this.halted > 0) { this.halted -= dt; if (this.halted <= 0) this.on("on"); } this.rate += cl((this.halted > 0 ? 0 : 1) - this.rate, -dt / 0.09, dt / 0.45); this.line += cl((this.halted > 0 ? 1 : 0) - this.line, -dt / 0.5, dt / 0.16); this.round = Math.max(0, (this.round || 0) - dt); if (this.braid && !(this.turns || []).some(q => this.t - q < 2.2)) { this.braid = false; }
        this.k0 += cl(this.k1 - this.k0, -3 * dt, 3 * dt); this.acc += dt * this.rate; while (this.acc >= DT) { this.acc -= DT; const cap = this.led ? PEN.elbow : this.round > 0 ? 7.5 : 0; this.L.step(DT, cap); const q = cl((this.L.v - PEN.quick) / 2.5); this.quick = near(this.quick || 0, q, q > (this.quick || 0) ? 0.2 : 0.02); this.m += cl((this.braid ? 1 : 0) - this.m, -0.015, 0.015); this.C += DT; this.head = (this.head + 1) % LONG; this.write(this.head); }
        this.look(dt); this.idle = held && !this.led && this.L.Q.length ? 0 : this.idle + dt;
        // (everybody's over there and nobody draws any more: it gets dark, from here to the end. Whoever draws again wakes them)
        if (this.dark < 0) { const all = this.across; if (all && this.calm && this.idle > (this.led ? 0.9 : PEN.out)) { this.dark = 0; this.on("dark"); } else if (!this.led && !all && this.idle > PEN.idle[this.played ? 1 : 0] && (this.calm || held)) this.elbow(); else if (this.led && !all && this.calm && this.idle > 1.2) for (const p of this.P) if (p.to) { p.to = 0; p.go = -1; } } else { const d = this.dark; this.dark += dt; for (const p of this.P) { const at = 0.4 + Math.max(0, -p.z) / PEN.pitch * 0.17; if (d < at && this.dark >= at) { p.bye = 0.42; if (p.z < 4) this.on("off", p); } } if (d < 5 && this.dark >= 5) this.on("over"); }
        for (const p of this.P) { const at = 0.4 + Math.max(0, -p.z) / PEN.pitch * 0.17; p.bye = this.dark < 0 ? 0 : Math.max(0, (p.bye || 0) - dt); p.lit += ((this.dark >= at && !p.bye ? 0 : 1) - p.lit) * (1 - Math.exp(-dt * 7)); }          /* (bye: once more, all of them amber, whichever way they point; then it's dark) */
    }
    look(dt = 0) {
        const o = this.o || (this.o = {}), n = this.n; for (const p of this.P) {
            this.then(Math.abs(p.j - this.k0) * PEN.late, o); let z = -p.j * PEN.pitch + o.z; if (z > PEN.back || z < PEN.back - n * PEN.pitch) { p.j += z > PEN.back ? n : -n; this.then(Math.abs(p.j - this.k0) * PEN.late, o); z = -p.j * PEN.pitch + o.z; p.new = true; } let x = o.x, h = o.h;
            if (o.m > 0.001 && (p.j & 1)) { const m = o.m * o.m * (3 - 2 * o.m); x *= 1 - 2 * m; h = h * (1 - 2 * m) + cl(-2 * o.dm * o.x * 0.22, -0.8, 0.8); }          /* (every second pair: the pen in a mirror) */
            /* (by itself: round to the other side in one turn, as one does. One lets the neighbors go first) */
            if (p.e !== p.to && (p.e % 1 || !this.P.some(q => q !== p && Math.abs(q.j - p.j) < 2 && q.e % 1 && (q.go !== p.go || q.e * q.go + (q.go < 0 ? 1 : 0) < 0.45)))) p.e = cl(p.e + Math.sign(p.to - p.e) * dt * this.rate / PEN.turn);
            h += p.hb; if (p.e > 0) { const th = Math.PI * (p.e < 1 ? near(p.e, ease(p.e), 0.6) : 1), dx = PEN.side * (1 - Math.cos(th)), x1 = cl(x + p.s * dx, -PEN.side, PEN.side), u = dx > 0.05 ? Math.abs(x1 - x) / dx : 1; x = x1; z += Math.sin(th) * PEN.arc * u * (p.go || 1); const g = Math.atan2(Math.sin(th) * PEN.side, Math.cos(th) * PEN.arc); h += p.s * (p.go < 0 ? 2 * Math.PI - g : g); if (u < 0.02 && p.e === 1) { p.e = p.to = 0; p.hb += Math.PI; } }
            const was = p.x, h0 = p.h; p.x = x; p.z = z; p.q = o.q; p.h = near(h, Math.round(h / Math.PI) * Math.PI, ease(this.line)); if (dt) { p.vx = (x - was) / dt; p.dh = near(p.dh || 0, wrap(p.h - h0) / dt, 0.2); if (p.new) { p.new = false; p.vx = 0; } else if (was * x < 0 && Math.abs(was - x) < 3) this.on("cross", p); p.nv -= (300 * p.nod + 14 * p.nv) * dt; p.nod += p.nv * dt; }
        }
    }
    /** the two cars of a pair, side by side whichever way they point; and round her, never over her. → [x, z, h, hop, lean, how far their light on the road swings]. Whoever hurries hops and sways, the two of them farther apart */
    car(p, s, o) { const q = p.q, W = this.t * 19 + p.i * 2.1 + s, w = PEN.row + q * PEN.room, H = p.h + q * 0.12 * Math.sin(W * 0.9), c = Math.cos(p.h), n = Math.sin(p.h); let x = p.x + c * w * s, z = p.z - n * w * s; const r = Math.hypot(x, z), b = PEN.her[1], a = PEN.her[0] * cl((PEN.side + 0.2 - Math.abs(p.x)) / 1.2); if (r < b) { const q = a + r * (1 - a / b), k = r > 0.05 ? q / r : 1; x = r > 0.05 ? x * k : s * q; z *= k; } o[0] = x + q * 0.06 * Math.sin(W * 0.7); o[1] = z; o[2] = H; o[3] = q * 0.40 * Math.abs(Math.sin(W * 0.8)); o[4] = cl((p.dh || 0) * 0.05, -0.16, 0.16) * (0.3 + q) + q * 0.07 * Math.sin(W * 0.8); o[5] = q * 0.55 * Math.sin(W * 1.7) + (p.vx || 0) * 0.02; return o; }
}
