// features/athome/carspotrules.js — SIX THIRTY-EIGHT, as numbers (season 2, chapter 4: 4.2; carspot.js draws it): one free spot at a curb, Lulu is the car that's in it, and three want in. No picture in here: the test plays it by itself, a thousand times.
// Meters of the spot: z along the curb (the way the traffic goes), x out into the street, 0 / 0 = its middle. h: 0 looks along +z, more turns to the street. Nobody is touched by a car, ever: each stops a hand's width off.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** half: from the middle to the bumper on either side · room: how far she gets · v, back: forward, backward (m/s) · turn: how far round, how fast · arms: from her middle to her hand · body: how thick she is · off: how much air a car leaves · honk: this long until the next · dares: so long at it until a car that creeps gives up, creep: how fast it does (of its way, a second) */
export const HER = { half: 4.4, room: 3.35, v: 2.7, back: 2.1, quick: 7, turn: 1.45, turns: 6, arms: 0.80, body: 0.24, off: 0.30, honk: 0.9, dares: 0.22, creep: 0.09 };
/** hx, hz: half as wide, half as long · from, stands: where it drives up from, where it stands before it tries · way: into the spot, [x, z, h] · secs: how long it takes for that (the second time it's quicker) · holds: stopped before that, it gives up; farther in it creeps on, and she has to give way, unless she drives at it herself · till: how far in it gets when nobody's there (then Platz is) · back: it drives in backwards */
export const CARS = {
    van: { hx: 0.95, hz: 2.3, from: [3.1, -30, 0], stands: [3.1, 6.9, 0], way: [[3.1, 6.9, 0], [2.75, 5.3, 0.34], [1.75, 3.5, 0.62], [0.75, 2.2, 0.48], [0.1, 1.5, 0]], secs: 2.5, holds: 0.40, till: 0.62, platz: [-0.2, -0.9, 0.35], back: true },
    taxi: { hx: 0.92, hz: 2.2, from: [3.1, -34, 0], stands: [3.0, -6.6, 0], way: [[3.0, -6.6, 0], [2.75, -4.9, -0.34], [1.8, -3.2, -0.60], [0.8, -2.0, -0.42], [0.1, -1.3, 0]], secs: 2.1, holds: 0.40, till: 0.62, platz: [-0.2, 1.2, 2.8], back: false },
    tiny: { hx: 0.62, hz: 1.2, from: [3.4, -30, 0], stands: [3.5, -0.9, 0], way: [[3.5, -0.9, 0], [3.3, 0.5, -0.75], [2.5, 1.5, -1.3], [1.4, 1.68, -1.5], [0.15, 1.68, -1.55]], secs: 1.8, holds: 0.80, till: 0.86, platz: [-0.75, 1.68, 1.57], back: false, side: true },
};
export const ORDER = ["van", "taxi", "tiny"], TIMES = { drives: 2.3, looks: 0.55, stopped: 1.25, out: 1.0, leaves: 2.2, gap: 0.35, startled: 0.55 };
/** Somewhere along a way, 0 … 1 */
export function along(way, k) { const n = way.length - 1, q = cl(k) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, P = j => way[cl(j, 0, n)], [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; return [0, 1, 2].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f * f * f)); }
/** How much air there is between a car [x, z, h] and somebody { x, z, h, arms } (her arms go out to the sides) */
export function air(C, p, w) { let best = 1e9; const s = Math.sin(p[2]), c = Math.cos(p[2]); for (let i = -4; i <= 4; i++) { const a = i / 4 * w.arms, dx = w.x + Math.cos(w.h) * a - p[0], dz = w.z - Math.sin(w.h) * a - p[1], u = Math.abs(dx * c - dz * s) - C.hx, v = Math.abs(dx * s + dz * c) - C.hz; best = Math.min(best, Math.hypot(Math.max(0, u), Math.max(0, v)) + Math.min(0, Math.max(u, v))); } return best - HER.body; }
export class Spot {
    constructor({ order = ORDER } = {}) { this.order = order; this.her = { x: 0, z: 0, h: 0, v: 0, arms: HER.arms }; this.platz = null; this.i = -1; this.car = null; this.t = 0; this.wait = 0; this.honked = 9; this.over = false; this.log = []; this.stops = { her: 0, platz: 0, honk: 0 }; }
    /** ✋ She gives one back. Whoever's just trying it has had enough */
    honk() { if (this.honked < HER.honk) return false; this.honked = 0; const c = this.car; if (c && /looks|tries|stopped/.test(c.is)) { this.stops.honk++; this.log.push(c.who + ":honk"); c.last = true; this.goes(c, "startled"); } return true; }
    goes(c, is) { c.is = is; c.t = 0; c.k0 = c.k; }
    /** I: { y: 1 forward … -1 back, x: 1 round to the street … -1 the other way } */
    step(dt, I = {}) {
        const w = this.her, y = cl(I.y || 0, -1, 1), x = cl(I.x || 0, -1, 1); this.t += dt; this.honked += dt; w.v += ((y > 0 ? HER.v : HER.back) * y - w.v) * tau(dt, HER.quick); w.h += (x * HER.turn - w.h) * tau(dt, HER.turns); const z0 = w.z; w.z = cl(w.z + w.v * dt, -HER.room, HER.room); if (w.z === z0 || Math.abs(w.z) >= HER.room) w.v = 0; this.I = { x, y };
        const c = this.car; if (!c) { if (this.over) return; if ((this.wait -= dt) > 0) return; if (++this.i >= this.order.length) { this.over = true; return; } const who = this.order[this.i], C = CARS[who]; this.car = { who, C, is: "drives", t: 0, k: 0, k0: 0, n: 0, p: C.from.slice(), dip: 0, last: false }; this.platz = null; return; }
        c.t += dt; const C = c.C, T = TIMES; const f = this["is_" + c.is]; f.call(this, c, C, T, dt);
        // (a car that stands is a car that stands: she can't walk through it)
        if (this.car && /tries|stopped/.test(c.is)) for (let n = 0; n < 12 && air(C, c.p, w) < (c.creeps ? HER.off - 0.05 : 0.08); n++) { const s = Math.sign(w.z - c.p[1]) || 1; w.z = cl(w.z + s * 0.05, -HER.room, HER.room); if (s * w.v < 0) w.v = 0; if (n > 6) w.h *= 0.7; }
    }
    is_drives(c, C, T) { const k = cl(c.t / T.drives), e = 1 - (1 - k) * (1 - k); c.p = [0, 1, 2].map(m => lerp(C.from[m], C.stands[m], e)); if (k >= 1) this.goes(c, "looks"); }
    is_looks(c, C, T) { if (c.t > T.looks) { c.n++; this.goes(c, "tries"); } }
    is_tries(c, C, T, dt) {
        const w = this.her, close = air(C, c.p, w) < HER.off + 0.05, far = c.k >= C.holds, to = Math.sign(c.p[1] - w.z) || 1, at = C.side ? Math.abs(w.h) > 0.7 : this.I.y * to > 0.4; c.creeps = close && far && !this.platz; c.dared = c.creeps && at ? (c.dared || 0) + dt : 0; const k = Math.min(C.till, c.creeps ? c.k + HER.creep * dt : c.k + dt / (C.secs * (c.n > 1 ? 0.75 : 1)) * (0.35 + 0.65 * cl(c.t / 0.5))), p = along(C.way, k); let who = c.creeps ? (c.dared > HER.dares ? "her" : null) : air(C, p, w) < HER.off && k < C.holds ? "her" : null;
        if (!who && k > (c.creeps ? C.till - 0.10 : C.holds) && !this.platz) this.platz = { x: C.platz[0], z: C.platz[1], h: C.platz[2], arms: 0.2, t: 0 };          /* (nobody there: then she is. She's an excellent car) */ if (!who && k >= C.till) who = "platz"; if (!who) { c.k = k; c.p = p; return; }
        this.stops[who]++; this.log.push(c.who + ":" + who + "@" + k.toFixed(2)); c.by = who; this.goes(c, "stopped");
    }
    is_stopped(c, C, T) { if (c.t < T.stopped) return; if (c.n >= 2) c.last = true; this.goes(c, "out"); }
    is_startled(c, C, T) { if (c.t > T.startled) this.goes(c, "out"); }
    is_out(c, C, T) { c.k = c.k0 * (1 - ease(c.t / T.out)); c.p = along(C.way, c.k); if (c.t < T.out) return; if (this.platz && !c.last) this.platz = null; this.goes(c, c.last ? "leaves" : "looks"); }
    is_leaves(c, C, T) { const e = c.t * c.t * 4.2, S = C.stands; c.p = [S[0], S[1] + e, 0]; if (e > 6) this.platz = null; if (c.t > T.leaves) { this.car = null; this.wait = T.gap; } }
}
