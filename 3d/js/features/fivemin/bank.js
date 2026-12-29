// features/fivemin/bank.js — WHERE THE ROAD ENDS. The sea can't be driven on (1.1 and 1.5: edge()); and in 1.1 the sand between the road and the water is a moment, never a dead end: it holds the car
// the nearer she comes to the water, lets go as soon as she turns back, and a car that stands there finds its own way. On the road a wheel nobody touches follows the bend (lane()).
import { ctx } from "../../core/ctx.js";
import { autoDrive } from "../../core/driving.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), _a = {}, _b = {};
export const ROAD = 7.9, LAND = -34;      // (metres from the middle: the asphalt with its shoulder; as far as the dunes let her)
/** Where the car is, across the road: d of its middle, `out` = how far its body reaches beyond that, n = the way to the sea. */
export function across() { const c = ctx.car, hw = ctx.world.highway; hw.point(c.s, 0, _a); hw.point(c.s, 1, _b); const nx = _b.x - _a.x, nz = _b.z - _a.z, face = Math.sin(c.h) * nx + Math.cos(c.h) * nz; return { d: (c.pos.x - _a.x) * nx + (c.pos.z - _a.z) * nz, nx, nz, face, out: Math.abs(face) * 2.1 + Math.sqrt(Math.max(0, 1 - face * face)) * 0.9, vn: c.vx * nx + c.vz * nz }; }
/** No part of the car gets past lo … hi. Whatever way it came (the nose, the tail, sideways), it only loses the speed that goes outward. → how hard it touched, m/s */
export function edge(lo, hi) {
    const c = ctx.car, q = across(), over = q.d + q.out > hi ? q.d + q.out - hi : q.d - q.out < lo ? q.d - q.out - lo : 0; if (!over) return 0;
    c.pos.x -= q.nx * over; c.pos.z -= q.nz * over; c.d = q.d - over; if (q.vn * over <= 0) return 0; c.vx -= q.nx * q.vn; c.vz -= q.nz * q.vn; return Math.abs(q.vn);
}
export class Bank {
    /** shore(s): metres from the middle of the road to the water */
    constructor(shore) { Object.assign(this, { shore, rest: 0, k: 0, on: false, t: 0, still: 0, home: null, d: 1.75, sea: false }); }
    q() { return across(); }
    /** After the car has moved. → "in" the moment she's properly on the sand (once each time) */
    tick(dt) {
        const c = ctx.car, q = across(), by = this.shore(c.s), off = Math.abs(q.d) > ROAD; let ev = null;
        if (off && q.vn * q.d > 0) { const wet = q.d > 0 ? cl((q.d + q.out - by + 5) / 5) : cl((-q.d - 14) / 16), k = Math.exp(-dt * (0.5 + 5 * wet)); c.vx *= k; c.vz *= k; }
        const hit = edge(LAND, by - 0.6); if (hit > 3 && c.jolt) c.jolt(-q.nx * Math.min(6, hit * 0.4), -q.nz * Math.min(6, hit * 0.4));
        if (off) { this.t += dt; if (!this.on && this.t > 0.5) { this.on = true; this.sea = q.d > 0; ev = "in"; } } else if (Math.abs(q.d) < ROAD - 1.2) { this.on = false; this.t = 0; }
        this.still = off && c.speed < 1.2 && !this.home ? this.still + dt : 0; return ev;
    }
    /** Before the car moves. True while it finds its own way back. */
    controls(ctl, dt) {
        const c = ctx.car, q = across(), up = Math.cos(c.h - ctx.world.highway.at(c.s, _a).h);
        if (!this.home && this.still > 2.6) { this.home = { t: 0, st: ctl.steer, th: ctl.throttle, br: ctl.brake }; this.still = 0; }
        if (this.home) {
            const h = this.home; h.t += dt; const mine = (now, then) => Math.abs(now) > 0.3 && Math.abs(now - then) > 0.3;
            // (hers again as soon as she does something new; what she was already holding down when the car got stuck doesn't count)
            if (h.t > 0.4 && (mine(ctl.steer, h.st) || mine(ctl.throttle, h.th) || mine(ctl.brake, h.br)) || Math.abs(q.d - 1.75) < 1.1 && up > 0.93 || h.t > 25) { this.home = null; this.rest = 1; this.k = 1; this.d = 1.75; }
            else {
                if (ctl.steer === 0) h.st = 0; if (ctl.throttle < 0.05) h.th = 0; if (ctl.brake < 0.05) h.br = 0;
                const a = autoDrive(dt, 1.75, 11), away = q.face * Math.sign(q.d); if (h.back == null) h.back = away > 0.25; if (!h.back && h.t > 1 && c.speed < 0.6) { if ((h.stuck = (h.stuck || 0) + dt) > 0.7) { h.stuck = 0; h.free = 1.3; } } else h.stuck = 0; h.free = Math.max(0, (h.free || 0) - dt);      // (a palm in the way: a little back, and round it)
                if (h.back && (away < -0.05 || Math.abs(q.d) < 3)) h.back = false;      // (nose to the water: back first, turning, then off she goes)
                Object.assign(ctl, { steer: h.back || h.free ? -Math.sign(a.steer || 1) : a.steer, throttle: h.back || h.free ? 0 : Math.max(0.35, a.throttle), brake: h.back || h.free ? (c.vF > -3.4 ? 0.8 : 0) : a.brake, handbrake: false, boost: false, fine: false, analog: true, pull: 0 }); return true;
            }
        }
        // the wheel at rest: it follows the bend, in the lane she left it in, and is gone the moment she steers
        if (Math.abs(ctl.steer) > 0.08) { this.rest = this.k = 0; return false; }
        this.rest += dt; if (Math.abs(q.d) > ROAD + 1 || Math.abs(up) < 0.6 || this.rest < 0.2) { this.k = 0; return false; }
        if (!this.k) this.d = Math.sign(q.d || 1) * (Math.abs(q.d) > 3.5 ? 5.25 : 1.75); this.k = Math.min(1, this.k + dt * 1.6); const near = q.d + cl(this.d - q.d, -0.8, 0.8);
        ctl.steer = autoDrive(dt, near, 0, Math.sign(up)).steer * this.k; ctl.fine = false; return false;
    }
}
