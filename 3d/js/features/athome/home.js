// features/athome/home.js — LULU BETWEEN HER OWN THINGS (living.js), wherever they've been put and whichever way they're turned: she walks round them, tries each in its own way, rides along on what she sits on,
// and gets out of the way of what comes at her.
import * as THREE from "three";
import { Living, USE } from "./living.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), PI = Math.PI;
Object.assign(USE, {
    couch: { at: [0, 0.06], sit: true, secs: [6, 9], lie: true }, spin: { at: [0.42, 0.02], sit: true, secs: [7, 9] }, tub: { low: -0.045, at: [-0.16, -0.01], sit: true, legs: true, secs: [6, 9], face: PI / 2, side: 1 }, boat: { at: [-0.34, 0], sit: true, legs: true, secs: [7, 10], face: PI / 2, side: 1 }, bed: { at: [0, 0], sit: true, legs: true, bed: true, secs: [5, 8] },
    pop: { at: [0.46, 0.52], back: true, act: "reach", secs: [3.5, 5] }, fish: { at: [0.62, 0.50], back: true, secs: [4.5, 6.5], mood: "doubt", low: 0.95 }, clock: { at: [0, 0.95], back: true, look: true, secs: [3, 4.5], mood: "doubt" }, disco: { at: [0, 0.6], pose: "dance", mood: "laugh", secs: [4, 6] }, boxes: { at: [0, 0.62], back: true, act: "reach", secs: [2, 3] },
    ground: { at: [0, 0], sit: true, legs: true, secs: [6, 9] },          // (the floor itself: settle.js › night_)
});
/** On her back, her head on the arm of it: along the thing (z of hers = up). */
const BASIS = side => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V(0, 0, side), new V(side, 0, 0), new V(0, 1, 0)));
const OUT = { fL: [0.070, 0.41, 0.650, 0.1, 0.75], fR: [-0.070, 0.42, 0.630, -0.1, 0.75] };
const POSES = {
    // both hands against something at the height of her chest, and her weight behind it
    shove: { turn: [0.30, 0, 0], spine: [0.10, 0, 0], chest: [0.06, 0, 0], neck: [-0.12, 0, 0], head: [-0.22, 0, 0], L: { h: [0.13, 1.10, 0.44], e: [1, -0.6, -0.4], f: [0, 0.9, 0.35], p: [0, -0.3, 1], g: 0.1 }, R: { h: [-0.13, 1.10, 0.44], e: [-1, -0.6, -0.4], f: [0, 0.9, 0.35], p: [0, -0.3, 1], g: 0.1 } },
    // sitting with her legs straight out before her, on something soft (in the tub, the boat, a bed)
    legs: { sit: true, ...OUT }, laughLegs: { of: "laughSit", ...OUT },
    // the pot in her lap, the ladle: down into it, up to her mouth
    soup: { sit: true, spine: [0.06, 0, 0], chest: [0.08, 0, 0], head: [0.04, 0, 0], L: { h: [0.13, 0.70, 0.26], e: [1, -0.3, -0.6], f: [-0.7, 0, 0.7], p: [-0.6, 0.3, -0.4], g: 0.5 }, R: { h: [-0.12, 0.90, 0.28], e: [-1, -0.2, -0.3], f: [0.55, 0.1, 0.8], p: [0.3, -0.9, 0], g: 0.85, th: 0.7 }, live(S, t) { const c = (t % 4.2) / 4.2, k = c < 0.35 ? 0 : c < 0.55 ? (c - 0.35) / 0.2 : c < 0.72 ? 1 : c < 0.9 ? 1 - (c - 0.72) / 0.18 : 0, e = k * k * (3 - 2 * k); S.R.h[0] -= 0.05 * e; S.R.h[1] += 0.18 * e + (k ? 0 : 0.018 * Math.sin(t * 5)); S.R.h[2] += -0.03 * e + (k ? 0 : 0.02 * Math.cos(t * 5)); S.head[0] += 0.10 * (1 - e) - 0.04 * e; } },
};
export class Home extends Living {
    constructor(o) { super(o); this.mood = "smile"; this.floor = o.floor; this.twist = 0; this.jump = 0; this.tried = new Set(); const D = this.L.def, act = this.L.act.bind(this.L); for (const k in POSES) D.poses[k] = POSES[k].sit || POSES[k].of ? { ...D.poses[POSES[k].of || "sit"], ...POSES[k] } : POSES[k]; D.poses.soupLegs = { ...D.poses.soup, ...OUT }; if (!D.acts.laughLegs) D.acts = { ...D.acts, laughLegs: { ...D.acts.laughSit, pose: "laughLegs" } }; this.L.act = (n, s) => act(this.legs && n === "laugh" ? "laughLegs" : n, s); }
    /** in it, on it, with her legs out before her */
    get legs() { return !!(this.U && this.U.legs && this.phase === "use" && this.on_ && this.sat > 0.45 && !this.lying); }
    /** where on a thing she sits, along it */
    deep(T, U) { return U.bed ? (this.other ? T.box.max.z - 0.50 : T.box.min.z + 0.50) : U.at[1]; }
    /** Which way she'd look on it: 1 at the lens, 0 past it, -1 away. In a bed, the tub, the boat, on the beanbag one can sit either way round (other), and a chair turns: there one always sees her face */
    static looks(T) { const U = USE[T.kind], a = Math.cos(T.ry + ((U && U.face) || 0)); return T.kind === "spin" ? 1 : Home.either(T) ? Math.max(0.3, Math.abs(a)) : a; }
    static either(T) { const U = USE[T.kind]; return !!(U && U.legs) || T.id === "bean"; }
    // ── getting there ──
    go(x, z, then) {
        const b = this.bounds, skip = then && then.T && then.T.body; x = clamp(x, b.x0, b.x1); z = clamp(z, b.z0, b.z1); const way = this.floor.path(this.p.x, this.p.z, x, z, null) || this.floor.path(this.p.x, this.p.z, x, z, skip); this.path = way || [[x, z]]; if (then && then.T && way) { const e = way[way.length - 1]; if (Math.hypot(e[0] - x, e[1] - z) < 0.02 && way.length > 1) { const q = way[way.length - 2]; if (Math.hypot(q[0] - x, q[1] - z) < 0.35) way.pop(); } }
        if (this.U && this.U.pose && this.phase === "use") this.L.pose("stand", 0.3); if (this.lying) this.up(); this.then = then; this.phase = "walk"; if (this.sat > 0) this.leaving = true; this.L.look(null);
    }
    try(T) {
        const U = USE[T.kind]; if (!U) return; this.u_ = this.where(T); const a = T.ry, c = Math.cos(a), s = Math.sin(a), w = (u, v) => [T.p.x + u * c + v * s, T.p.z - u * s + v * c], b = T.box, z0 = b.max.z + 0.26, B = this.bounds, [dx0, dz] = U.at || [0, 0.6], dx = dx0 + this.u_; if (T.wall) { const f = 0.85, x = T.p.x + Math.sin(a) * f, z = T.p.z + Math.cos(a) * f; return this.go(x, z, { T, U }); }
        const near = !U.sit && dx ? [w(dx, z0), w(-dx, z0), w(0, z0)] : U.bed ? [w(b.max.x + 0.28, -0.2), w(b.min.x - 0.28, -0.2), w(dx, z0)] : U.sit || U.back ? [w(dx, z0), w(b.max.x + 0.28, 0), w(b.min.x - 0.28, 0), w(dx, b.min.z - 0.28)] : [w(dx, dz)]; const q = near.find(([x, z]) => x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1 && !this.full(x, z, T)) || near[0]; this.go(q[0], q[1], { T, U });
    }
    /** A couch as long as a car: of its three cushions the one that's nearest to the middle of the picture. */
    where(T) { const w = T.box.max.x; if (T.kind !== "couch" || w < 1.3) return 0; return clamp(Math.round((this.still.x - T.p.x) * Math.cos(T.ry) / 0.9), -1, 1) * 0.9; }
    full(x, z, T) { return this.floor.list.some(b => b !== T.body && Math.abs((x - b.x) * b.c - (z - b.z) * b.s) < b.hx + 0.15 && Math.abs((x - b.x) * b.s + (z - b.z) * b.c) < b.hz + 0.15); }
    choose() { if (this.next && this.next.gone) this.next = null; return super.choose(); }
    /** The picture has gone somewhere else: she comes along, quickly, to a free spot in it (half: how wide it is there, about) */
    comes(x, half = 0.55, near = true) { const B = this.bounds, s = Math.sign(this.p.x - x) || 1; let b = null, d = 1e9; for (const u of [s, 0, -s]) for (const z of [0.9, 0.4, -0.3, -1.0, 1.4]) { const X = clamp(x + u * half, B.x0, B.x1); if (z > B.z1 || this.full(X, z, {})) continue; const e = Math.hypot(X - this.p.x, z - this.p.z); if (e < d) { d = e; b = [X, z]; } } if (!b) return false; this.next = null; this.go(b[0], b[1], { U: USE.spot, near }); this.quick = 1.7; return true; }
    // ── sitting, lying, turning with it ──
    get chair() { const T = this.on_; return T && T.kind === "spin" && T.piece ? (this.seat_ || 0) : -1; }
    arrive() { const w = this.then; super.arrive(); const T = this.on_; this.lying = false; if (!T) return; this.other = Home.either(T) && Math.cos(T.ry + (this.U.face || 0)) < -0.1; if (T.kind === "spin") { this.seat_ = Math.random() < 0.5 ? 0 : 1; } if (!this.tried.has(T.id)) { this.tried.add(T.id); if (this.U.sit) this.t += 2.5; } if (this.U.lie && T.box.max.x - T.box.min.x > 2.6 && Math.random() < 0.7) this.lying = true; if (T.kind === "bed" && Math.abs(Math.sin(T.ry)) > 0.6 && Math.random() < 0.6) this.lying = true; void w; }
    place(T, U) { const i = this.chair, dx = i < 0 ? (this.other ? -U.at[0] : U.at[0]) + (this.u_ || 0) : i ? 0.42 : -0.42, a = T.ry, k = this.sat, dz = this.deep(T, U), x = T.p.x + dx * Math.cos(a) + dz * Math.sin(a), z = T.p.z - dx * Math.sin(a) + dz * Math.cos(a), f = k >= 1 ? 1 : 1 - (1 - k) ** 2; this.p.x += (x - this.p.x) * f; this.p.z += (z - this.p.z) * f; }
    turn(h, dt, r = 7) { const T = this.on_, U = this.U; if (this.phase === "use" && U && U.sit && T) { const i = this.chair; if (i >= 0) { const c = T.piece.chairs[i]; if (this.sat >= 1) { this.h = T.ry + c.x; return; } h = T.ry + c.x; } else h = T.ry + (U.face || 0) + (this.other ? PI : 0); } else if (this.phase === "use" && T && T.wall) h = T.ry + PI; super.turn(h, dt, r); }
    seat() { const T = this.on_, U = this.U; if (!(this.sat > 0) || !U || !U.sit) return 0; const i = this.chair, y = T ? (T.piece && T.piece.seat) || (T.kind === "ground" ? 0.07 : T.kind === "bed" ? T.id === "bed" && !T.opt ? 0.22 : 0.5 : T.id === "bean" ? 0.34 : 0.46) : 0.44; return (y - 0.44 + (i >= 0 ? T.piece.chairs[i].up.x : 0) - (U.side ? U.low ?? 0.02 : 0)) * this.sat + (T ? T.y : 0); }
    off() { const T = this.on_; if (!T || !this.leaving) return; const q = this.path[0]; if (q) { const d = Math.hypot(q[0] - T.p.x, q[1] - T.p.z) || 1, r = Math.min(d, Math.max(T.box.max.z, T.box.max.x * (T.kind === "couch" ? 0 : 1)) + 0.25); const a = T.ry, front = [T.p.x + Math.sin(a) * (T.box.max.z + 0.24), T.p.z + Math.cos(a) * (T.box.max.z + 0.24)], B = this.bounds, ok = front[0] > B.x0 && front[0] < B.x1 && front[1] > B.z0 && front[1] < B.z1 && !this.full(front[0], front[1], T); const sd = this.U && this.U.bed ? [1, -1].map(s => [T.p.x + s * (T.box.max.x + 0.26) * Math.cos(a), T.p.z - s * (T.box.max.x + 0.26) * Math.sin(a)]).sort((p, r) => Math.hypot(p[0] - q[0], p[1] - q[1]) - Math.hypot(r[0] - q[0], r[1] - q[1])).find(p => p[0] > B.x0 && p[0] < B.x1 && p[1] > B.z0 && p[1] < B.z1 && !this.full(p[0], p[1], T)) : null; [this.p.x, this.p.z] = sd || ok ? sd || front : [T.p.x + (q[0] - T.p.x) / d * r, T.p.z + (q[1] - T.p.z) / d * r]; } this.leaving = false; this.on_ = null; this.sat = 0; }
    up() { this.lying = false; this.L.pose("stand", 0.3); }
    done() { if (this.lying) this.up(); super.done(); }
    /** Something comes at her: she's out of its way, one hop to the side; and if there's a wall behind her, she's on top of it. → true: she has just jumped */
    dodge(b) {
        if (this.sat > 0 || this.fly || this.shoving) return false; const dx = this.p.x - b.x, dz = this.p.z - b.z, u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c, r = 0.24, ox = b.hx + r - Math.abs(u), oz = b.hz + r - Math.abs(v); if (ox <= 0 || oz <= 0) return false;
        const B = this.bounds, ways = [[Math.sign(u) * (b.hx + r + 0.02), v, ox], [u, Math.sign(v) * (b.hz + r + 0.02), oz], [-Math.sign(u) * (b.hx + r + 0.02), v, 2 * b.hx - ox], [u, -Math.sign(v) * (b.hz + r + 0.02), 2 * b.hz - oz]].map(([p, q, d]) => ({ x: b.x + p * b.c + q * b.s, z: b.z - p * b.s + q * b.c, d })).filter(q => q.x > B.x0 - 0.05 && q.x < B.x1 + 0.05 && q.z > B.z0 - 0.05 && q.z < B.z1 + 0.05 && !this.full(q.x, q.z, { body: b })).sort((p, q) => p.d - q.d); const w = ways[0]; if (!w) return false;
        const far = w.d > 0.12, moved = Math.hypot(w.x - this.p.x, w.z - this.p.z); if (far) this.slip = { x: this.p.x - w.x, z: this.p.z - w.z }; this.p.x = w.x; this.p.z = w.z; if (this.jump <= 0 && moved > 0.01) { this.jump = 0.34; this.L.act("gasp"); if (this.phase !== "use" || !(this.on_ && this.on_.wall)) { if (this.U && this.U.pose) this.L.pose("stand", 0.2); this.on_ = null; this.phase = "idle"; this.wait = 1.1; this.path = []; } return true; } return false;
    }
    update(dt) {
        const L = this.L, T0 = this.on_; if (this.shoving) return this.shoved(dt); super.update(dt); const T = this.on_;
        if (this.jump > 0) { this.jump -= dt; const k = clamp(1 - this.jump / 0.34); L.obj.position.y += Math.sin(k * PI) * 0.16; } if (this.slip) { const k = Math.exp(-dt * 14); this.slip.x *= k; this.slip.z *= k; L.obj.position.x += this.slip.x; L.obj.position.z += this.slip.z; if (Math.hypot(this.slip.x, this.slip.z) < 0.01) this.slip = null; }
        if (this.legs && !L.act_ && L.cur.name === "sit") L.pose("legs", 0.4);
        // (lying: her own middle over the middle of it, her head to one side)
        const lie = this.lying && this.phase === "use" && this.sat >= 1 && T; if (lie) { this.flat_ = true; if (!L.act_ && L.cur.name !== "sleep") L.pose("sleep", 0.35); const bed = T.kind === "bed", side = 1, y = ((T.piece && T.piece.seat) || 0.46) + 0.09 + T.y, q = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), T.ry + (bed ? PI / 2 : 0)), o = new V(bed ? -0.80 : -side * 0.62, y, 0.05).applyQuaternion(q); L.obj.position.set(T.p.x + o.x, this.y0 + o.y, T.p.z + o.z); L.obj.quaternion.copy(q.multiply(BASIS(side))); this.keep = true; } else if (this.flat_) { this.flat_ = false; L.pose("stand", 0.3); }
        void T0;
    }
    /** Nobody else does anything: she pushes something about herself. o: { T, dx, dz, secs, take(), end() } */
    shove(o) { this.shoving = Object.assign({ t: 0, on: false }, o); this.phase = "walk"; this.path = []; this.on_ = null; this.sat = 0; const T = o.T, b = T.body, d = Math.abs(o.dx * b.c - o.dz * b.s) * b.hx + Math.abs(o.dx * b.s + o.dz * b.c) * b.hz + 0.36; o = this.shoving; o.d = d; this.path = this.floor.path(this.p.x, this.p.z, b.x - o.dx * d, b.z - o.dz * d) || []; return !!this.path.length || this.quit(); }
    quit() { const o = this.shoving; this.shoving = null; this.phase = "idle"; this.wait = 0.8; if (o) { this.L.pose("stand", 0.3); if (o.on && o.end) o.end(); } return false; }
    shoved(dt) {
        const o = this.shoving, b = o.T.body, L = this.L, m = { walk: 0, mood: "want" }; o.t += dt; if (o.t > 9) return void this.quit(); if (!o.on) { const q = this.path[0]; if (q) { const dx = q[0] - this.p.x, dz = q[1] - this.p.z, d = Math.hypot(dx, dz); if (d < 0.08) this.path.shift(); else { super.turn(Math.atan2(dx, dz), dt, 9); const s = Math.min(d, 1.35 * dt); this.p.x += dx / d * s; this.p.z += dz / d * s; m.walk = 1.3; } } else { o.on = true; o.t = 0; L.pose("shove", 0.3); o.take(); } }
        else { super.turn(Math.atan2(o.dx, o.dz), dt, 12); const x = b.x - o.dx * o.d, z = b.z - o.dz * o.d, v = Math.hypot(x - this.p.x, z - this.p.z) / Math.max(dt, 1e-3), B = this.bounds; this.p.x = clamp(x, B.x0, B.x1); this.p.z = clamp(z, B.z0, B.z1); m.walk = Math.min(1.2, v); if (o.t > o.secs) return void this.quit(); }
        L.obj.position.y = this.y0; L.obj.rotation.set(0, this.h, 0, "YXZ"); if (this.me) { this.me.p.set(this.p.x, 0, this.p.z); this.me.to.copy(this.me.p); } L.update(dt, m);
    }
}
