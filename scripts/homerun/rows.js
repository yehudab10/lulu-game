// scripts/homerun/rows.js — CARS AS ONE, the numbers of it (no three.js).
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => 1 - (1 - k) ** 3;
/** THE CURB. n cars at a curb, a little air between them. Point at a place: they cough, and close up from both ends toward it, click, click, click, and there's a spot, exactly as long as hers.
 *  From then on the spot is a bead on a wire: point somewhere else, or draw a finger along the doors, and every car it passes snaps over to the other side.
 *  spot: how long the gap is · shut: bumper to bumper · go: how long one car takes · wave: from one to the next · cough: how long they think about it */
export const CU = { spot: 5.6, shut: 0.14, go: 0.13, wave: 0.045, cough: 0.20 };
export class Curb {
    constructor(lens, { seed = 3, on = () => {} } = {}) {
        this.on = on; this.t = 0; this.gap = -1; let w = 0; this.cars = lens.map((l, i) => { const c = { i, l, w: w + l, w0: 0, w1: 0, t: 9, nod: 0, nv: 0 }; c.w0 = c.w1 = c.w; w += 2 * l; return c; });
        // (the air between them is together exactly as much as the spot needs: so every one of them has to move)
        const air = lens.map((_, i) => 0.4 + ((i * seed * 7) % 5) * 0.3), sum = air.reduce((a, b) => a + b, 0), all = CU.spot + CU.shut * (lens.length - 1); let at = 0; this.cars.forEach((c, i) => { at += air[i] / sum * all; c.w = c.w0 = c.w1 = c.w + at; }); this.len = w + all; this.q = [];
    }
    /** where each stands when the spot is in front of car g (g cars before it) */
    place(g) { let w = 0; return this.cars.map((c, i) => { if (i === g) w += CU.spot - CU.shut; w += c.l; const p = w; w += c.l + CU.shut; return p; }); }
    /** the spot nearest to this place along the curb */
    near(w) { let b = 0, d = 1e9, x = 0; for (let g = 0; g <= this.cars.length; g++) { const m = x + CU.spot / 2 - (g ? 0 : 0); if (Math.abs(m - w) < d) { d = Math.abs(m - w); b = g; } if (g < this.cars.length) x += this.cars[g].l * 2 + CU.shut; } return b; }
    get spot() { if (this.gap < 0) return null; let x = 0; for (let i = 0; i < this.gap; i++) x += this.cars[i].l * 2 + CU.shut; return x + CU.spot / 2; }
    point(w) {
        const g = this.near(w); if (g === this.gap) return false; const P = this.place(g), first = this.gap < 0, n = this.cars.length, a = this.gap; this.gap = g; this.since = 0;
        this.cars.forEach((c, i) => { if (Math.abs(P[i] - c.w1) < 1e-4) return; let k; if (first) k = CU.cough + (i < g ? i : n - 1 - i) * CU.wave + (i < g ? 0 : CU.wave / 2); else k = Math.abs(i - (a <= i ? a : a - 1)) * CU.wave * 0.8; c.next = { w: P[i], at: this.t + k }; });
        if (first) { this.on("cough", g); for (const c of this.cars) c.nv += 0.5 * Math.exp(-Math.abs(c.i - g) * 0.25); } return true;
    }
    update(dt) {
        this.t += dt; this.since = (this.since || 0) + dt; for (const c of this.cars) {
            if (c.next && this.t >= c.next.at) { c.w0 = c.w; c.w1 = c.next.w; c.t = 0; c.next = null; c.run = Math.sign(c.w1 - c.w0); } if (c.t < CU.go) { c.t += dt; c.w = c.w0 + (c.w1 - c.w0) * ease(cl(c.t / CU.go)); if (c.t >= CU.go) { c.w = c.w1; c.nv += c.run * 1.6; this.on("click", c); } }
            c.nv -= (420 * c.nod + 15 * c.nv) * dt; c.nod += c.nv * dt;
        } this.still = this.cars.every(c => !c.next && c.t >= CU.go);
    }
}
/** THE PEN. Three hundred cars on the left of an avenue, nose to nose toward us, lights on. A stroke takes the row nearest to where it begins: the first pulls out after the pen, and the next, and the next. Lift it: they drive on to the other side, and park, and their lights go out.
 *  Draw a ring, and they go round. When everybody's across, the others are the ones who want to.
 *  gap: from one middle to the next · fast: at most, m/s · late: how far behind the pen before they hurry · many: how many come along on one stroke · ring: so close to where it began it's a ring, and how long they stay on it */
export const PE = { gap: 5.3, fast: 14, hurry: 25, late: 14, pull: 3.2, many: 26, ring: [9, 26, 9], lanes: [[-10.6, -8.1], [10.6, 8.1]], drive: [-5.0, 5.0], side: 3.4 };
export class Flock {
    constructor(n = 300, { on = () => {} } = {}) {
        this.on = on; this.t = 0; this.lines = []; this.cars = []; this.pen = null; this.id = 0; this.free = [[], []]; const L = PE.lanes[0]; for (let i = 0; i < n; i++) { const l = i % 2, k = Math.floor(i / 2); this.cars.push({ i, side: 0, lane: l, x: L[l], w: 2 + k * PE.gap + l * 1.7, a: Math.PI, v: 0, lit: 1, wake: 9, st: "park" }); }
        // where one can park over there, the nearest first
        for (let i = 0; i < n + 40; i++) { const l = i % 2, k = Math.floor(i / 2); this.free[1].push({ x: PE.lanes[1][l], w: 4 + k * PE.gap + l * 1.7, lane: l, side: 1 }); }
    }
    down(x, w) {
        const has = (s, l, k) => this.cars.filter(c => c.st === "park" && c.side === s && c.lane === l && (c.w - w) * (s ? 1 : -1) < k).sort((a, b) => (b.w - a.w) * (s ? 1 : -1)), near = s => this.cars.some(c => c.st === "park" && c.side === s && Math.abs(c.w - w) < 60); let side = x < 0 ? 0 : 1; if (!near(side)) side = near(1 - side) ? 1 - side : -1; if (side < 0) { this.pen = null; return false; }
        const d = side ? 1 : -1, L = [3, 40].map(k => [0, 1].map(l => ({ l, q: has(side, l, k) }))).find(o => o[0].q.length || o[1].q.length)?.filter(o => o.q.length).sort((a, b) => Math.abs(PE.lanes[side][a.l] - x) - Math.abs(PE.lanes[side][b.l] - x))[0]; if (!L) return false;
        const lead = L.q[0], X = PE.lanes[side][L.l], W = side ? Math.max(lead.w, w - 4) : Math.min(lead.w, w + 4), line = { id: ++this.id, side, d, x0: X, w0: W, p: [[X, W], [X + (x - X) * 0.12, W + d * 2.2]], s: [0, 0], open: true, cars: [], t: 0, ring: false }; line.s[1] = Math.hypot(line.p[1][0] - X, 2.2); this.lines.push(line); this.pen = line; this.want = [x, w]; this.join(line, L.q.slice(0, PE.many)); this.move(x, w); this.on("down", line); return true;
    }
    join(line, q) { q.forEach((c, k) => { c.st = "line"; c.line = line; c.s = (c.w - line.w0) * line.d; c.k = line.cars.length; line.cars.push(c); if (c.slot) { this.free[c.side].push(c.slot); this.free[c.side].sort((a, b) => a.w - b.w); c.slot = null; } void k; }); }
    move(x, w) { const L = this.pen; if (!L) return; x = cl(x, -11.5, 11.5); this.want = [x, w]; for (let i = 0; i < 60; i++) { const [a, b] = L.p[L.p.length - 1], d = Math.hypot(x - a, w - b); if (d < 1) break; this.add(L, a + (x - a) / d, b + (w - b) / d); } }
    add(L, x, w) { L.p.push([x, w]); const n = L.p.length; L.s.push(L.s[n - 2] + Math.hypot(x - L.p[n - 2][0], w - L.p[n - 2][1])); if (n > 6 && !L.soft_) for (let i = n - 5; i < n - 1; i++) { const p = L.p; if (i > 1) { p[i] = [(p[i - 1][0] + 2 * p[i][0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * p[i][1] + p[i + 1][1]) / 4]; } } }
    len(L) { return L.s[L.s.length - 1]; }
    up() {
        const L = this.pen; if (!L) return; this.pen = null; for (let i = 1; i < L.p.length; i++) L.s[i] = L.s[i - 1] + Math.hypot(L.p[i][0] - L.p[i - 1][0], L.p[i][1] - L.p[i - 1][1]); L.open = false; const n = L.p.length, [x, w] = L.p[n - 1], len = this.len(L); let from = -1; if (len > PE.ring[1]) for (let i = 0; i < n * 0.6; i++) if (Math.hypot(L.p[i][0] - x, L.p[i][1] - w) < PE.ring[0] && len - L.s[i] > PE.ring[1]) { from = i; break; }
        if (from >= 0) { L.ring = true; L.r0 = L.s[from]; const [a, b] = L.p[from], d = Math.hypot(a - x, b - w), m = Math.max(1, Math.round(d)); for (let i = 1; i <= m; i++) this.add(L, x + (a - x) * i / m, w + (b - w) * i / m); L.r1 = this.len(L); L.until = this.t + PE.ring[2]; this.on("ring", L); } else this.out(L); this.on("up", L);
    }
    /** from where the pen stopped, over to the other side, and along it */
    out(L) { const to = 1 - L.side, X = PE.drive[to], d = to ? 1 : -1, n = L.p.length; let [x, w] = L.p[n - 1]; const [a, b] = L.p[Math.max(0, n - 4)]; let h = Math.atan2(x - a, w - b); L.soft_ = true; for (let i = 0; i < 260; i++) { const off = X - x, want = Math.atan2(cl(off * 0.28, -1.2, 1.2), d * 0.8); let q = want - h; q = Math.atan2(Math.sin(q), Math.cos(q)); h += cl(q, -0.19, 0.19); x += Math.sin(h); w += Math.cos(h); this.add(L, x, w); } L.outAt = L.s[n - 1]; L.done = true; }
    at(L, s) { if (L.ring && s > L.r1) s = L.r0 + (s - L.r0) % (L.r1 - L.r0); if (s <= 0) return [L.x0, L.w0 + L.d * s]; const S = L.s; let a = 0, b = S.length - 1; if (s >= S[b]) { const [x, w] = L.p[b], [u, v] = L.p[Math.max(0, b - 2)], d = Math.hypot(x - u, w - v) || 1, k = s - S[b]; return [x + (x - u) / d * k, w + (w - v) / d * k]; } while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } const k = (s - S[a]) / Math.max(1e-6, S[b] - S[a]), p = L.p[a], q = L.p[b]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }
    update(dt) {
        this.t += dt; const M = this.moving = this.cars.filter(c => c.st !== "park"); for (const L of this.lines) {
            L.t += dt; if (L.ring && this.t > L.until) { const r = L.r1 - L.r0; for (const c of L.cars) if (c.s > L.r1) c.s = L.r0 + (c.s - L.r0) % r; L.ring = false; L.cars.sort((a, b) => b.s - a.s); this.out(L); }
            let front = null; const end = L.ring ? 1e9 : this.len(L); for (const c of L.cars) {
                if (c.st !== "line") continue; const room = front ? front.s - c.s - PE.gap : end - c.s; let v = cl((front ? front.v * 0.97 : 0) + room * PE.pull, 0, !front && L.open && room > PE.late ? PE.hurry : front ? PE.fast * 1.9 : PE.fast); if (front && room > PE.late) v = PE.hurry; if (L.ring && !front) { const last = L.cars[L.cars.length - 1]; if (c.s - last.s > L.r1 - L.r0 - PE.gap * 1.3) v = Math.min(v, last.v * 0.96); }
                // (somebody from another row right in front: one lets the other in)
                let wait = false; for (const o of M) { if (o.line === L || o.st === "slot") continue; const dx = o.x - c.x, dw = o.w - c.w; if (Math.abs(dx) > 5.2 || Math.abs(dw) > 5.2) continue; const d = Math.hypot(dx, dw), ah = (dx * Math.sin(c.a) + dw * Math.cos(c.a)) / (d || 1); if (d < 5.4 && ah > 0.45 && (o.line ? o.line.id < L.id || d < 4.6 && ah > 0.75 : true)) { wait = o.line && o.line.id > L.id ? 0.8 : 2.6; break; } } c.hold = wait ? (c.hold || 0) + dt : Math.max(0, (c.hold || 0) - dt * 2); if (wait && c.hold < wait) v *= 0.05;
                c.v += (v - c.v) * (1 - Math.exp(-dt * (v > c.v ? 6 : 12))); const s0 = c.s; c.s = Math.min(c.s + c.v * dt, front ? front.s - PE.gap * 0.9 : 1e9); if (c.s < s0) c.s = s0; const [x, w] = this.at(L, c.s), f = this.at(L, c.s + 1.4), b = this.at(L, c.s - 1.4); if ((c.x < 0) !== (x < 0) && c.s > 0) this.on("cross", c, L); c.x = x; c.w = w; c.a = Math.atan2(f[0] - b[0], f[1] - b[1]); const st = c.v > 0.5; if (c.was && !st) this.on("stop", c, L); if (!c.was && st) this.on("start", c, L); c.was = st;
                if (L.done && c.s > L.outAt && Math.abs(c.x - PE.drive[1 - L.side]) < 0.9) { const to = 1 - L.side, d = to ? 1 : -1, F = this.free[to], i = F.findIndex(q => (q.w - c.w) * d > 5 && (q.w - c.w) * d < 1e3); if (i >= 0) { c.slot = F.splice(i, 1)[0]; c.st = "slot"; c.line = null; } } else front = c; if (c.st === "slot") { /* gone from the line */ } else front = c;
            } L.cars = L.cars.filter(c => c.st === "line"); }
        this.lines = this.lines.filter(L => L.cars.length); this.roll(dt);
        for (const c of M) if (c.st === "slot") { const q = c.slot, d = q.side ? 1 : -1, left = (q.w - c.w) * d, X = left < 9 ? q.x : PE.drive[q.side], v = cl(left * 2.4, 0.4, PE.fast * 1.8); c.v += (v - c.v) * (1 - Math.exp(-dt * 6)); const x0 = c.x; c.x += (X - c.x) * (1 - Math.exp(-dt * (left < 9 ? 3.4 + (9 - left) * 0.7 : 3))); c.w += d * Math.min(c.v * dt, Math.max(0, left)); const h = Math.atan2((c.x - x0) / Math.max(dt, 1e-3), d * Math.max(2.5, c.v)); c.a += Math.atan2(Math.sin(h - c.a), Math.cos(h - c.a)) * (1 - Math.exp(-dt * 10)); if (left < 0.05 && Math.abs(c.x - q.x) < 0.06) { c.x = q.x; c.w = q.w; c.a = d > 0 ? 0 : Math.PI; c.v = 0; c.st = "park"; c.side = q.side; c.lane = q.lane; c.was = false; c.wake = 0; this.on("parked", c); } }
        for (const c of this.cars) { c.wake += dt; const on = c.st !== "park" || c.wake < 1.0 || c.side === 0 && !c.slot; c.lit += ((on ? 1 : 0.0) - c.lit) * (1 - Math.exp(-dt * 6)); }
    }
    /** the row that's left closes up from the distance, bumper to bumper (cars as one), until they have all been across once */
    roll(dt) {
        if (this.once) return; let n = 0; for (const l of [0, 1]) { const q = this.cars.filter(c => c.side === 0 && c.lane === l && !c.slot && (c.st === "park" || c.st === "line" && c.s < 0)).sort((a, b) => a.w - b.w); let at = 2 + l * 1.7 - PE.gap; for (const c of q) { n++; if (c.st === "park") { const room = c.w - at - PE.gap, go = room > (c.rolls ? 0.02 : 1.2); if (go) { c.rolls = true; const v = cl(room * 2.6, 0.5, 24); c.v += (v - c.v) * (1 - Math.exp(-dt * 5)); c.w = Math.max(at + PE.gap, c.w - c.v * dt); } else if (c.rolls) { c.rolls = false; c.v = 0; c.w = at + PE.gap; this.on("shut", c); } } at = c.w; } }
        if (!n && !this.cars.some(c => c.st !== "park")) { this.once = true; const L = PE.lanes[0]; for (let i = 0; i < this.cars.length + 40; i++) { const l = i % 2, k = Math.floor(i / 2); this.free[0].push({ x: L[l], w: 4 + k * PE.gap + l * 1.7, lane: l, side: 0 }); } this.on("all"); }
    }
    count(side) { return this.cars.reduce((n, c) => n + (c.st === "park" && c.side === side ? 1 : 0), 0); }
}
