// features/foot — the cop on foot is a person too: he runs round a house, not through it.
//
//   • he sees her straight ahead → he runs straight at her
//   • something's in the way (a house, a parked car, a fence) → he follows the way SHE went: her own footsteps are kept as a
//     trail (a spot every 0.6 m), and he makes for the furthest one he can reach in a straight line
//   • her footsteps are round the corner from him → round the block, by its nearest corner
//   • whatever he touches pushes him out (jump.js collideAll, the same as hers)
//   • called off, he turns round and walks back the way he came (he used to walk at her and blink out)
import { ctx, addActor } from "../../core/ctx.js";
import { collideAll, carBox, carDims } from "./jump.js";

const STEP = 0.6, KEEP = 160, R = 0.32;
const _body = { pos: { x: 0, z: 0 }, y: 0, s: 0, parked: [] };

/** A car standing in the road (her own, the one she got out of, too): he goes round it like anybody. */
const stands = c => (c.hit ? Math.hypot(c.vx, c.vz) : c.speed) < 0.6;
const keyOf = (F, c) => (c.data && c.data.footStub ? (F.car ? F.car.key : "lulu") : c.kind);
/** Is the way from (ax, az) to (bx, bz) clear for somebody walking? Houses, a town's blocks, parked cars, anything solid. */
export function wayClear(F, ax, az, bx, bz) {
    const T = ctx.town;
    if (T && T.active && T.blocksSight(ax, az, bx, bz)) return false;
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
    if (l2 < 0.01) return true;
    const hits = (x, z, r) => {
        let t = ((x - ax) * dx + (z - az) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = ax + dx * t - x, oz = az + dz * t - z, rr = r + R * 0.7;
        return ox * ox + oz * oz < rr * rr;
    };
    const mx = (ax + bx) / 2, mz = (az + bz) / 2, reach = Math.sqrt(l2) / 2 + 4;
    for (const ch of ctx.world.activeChunks()) {
        if (Math.abs(ch.s0 + 100 - F.s) > 260) continue;
        for (const c of ch.colliders) if (!c.off && Math.abs(c.x - mx) < reach + c.r && Math.abs(c.z - mz) < reach + c.r && hits(c.x, c.z, c.r)) return false;
    }
    for (const p of F.parked) if (Math.abs(p.x - mx) < reach && Math.abs(p.z - mz) < reach) for (const k of [-1.4, 0, 1.4]) if (hits(p.x + Math.sin(p.h) * k, p.z + Math.cos(p.h) * k, 0.9)) return false;
    for (const c of ctx.traffic.cars) if (stands(c) && Math.abs(c.x - mx) < reach && Math.abs(c.z - mz) < reach) for (const k of [-1.4, 0, 1.4]) if (hits(c.x + Math.sin(c.h) * k, c.z + Math.cos(c.h) * k, 0.9)) return false;
    return true;
}
/** Out of whatever he's in (her own push-out, for his body). */
export function pushClear(F, o) {
    const b = _body;
    b.pos.x = o.position.x; b.pos.z = o.position.z; b.y = 0; b.s = F.s; b.parked = F.parked;
    collideAll(b, (p, reach) => {
        for (const c of ctx.traffic.cars) {
            if (!stands(c) || Math.abs(c.x - p.x) > 5 || Math.abs(c.z - p.z) > 5) continue;
            const D = carDims(keyOf(F, c));
            if (D) carBox(p, c.x, c.z, c.h, D, reach);
        }
    });
    const dx = b.pos.x - o.position.x, dz = b.pos.z - o.position.z, d = Math.hypot(dx, dz);
    if (!(d > 0)) return;
    const k = Math.min(1, 0.24 / d);            // (deep in something after a squeeze: he comes out of it over a few frames, not in a jump)
    o.position.x += dx * k; o.position.z += dz * k;
}
/** Every frame of a chase: remember where she's been. */
export function dropCrumb(F, ch) {
    const T = ch.trail || (ch.trail = [{ x: F.pos.x, z: F.pos.z }]), l = T[T.length - 1];
    if (Math.hypot(l.x - F.pos.x, l.z - F.pos.z) < STEP) return;
    T.push({ x: F.pos.x, z: F.pos.z });
    if (T.length > KEEP) T.shift();
}
/** The town's block of houses between him and `to`: the corner of it to run round (its sidewalk), or null. */
const _m = {}, _n = {}, PAD = 3.4;
function roundBlock(o, to) {
    const T = ctx.town, P = T && T.active && T.plan;
    if (!P || !P.OCCLUDERS) return null;
    P.local(o.x, o.z, _m); P.local(to.x, to.z, _n);
    let best = null, bd = 1e9;
    for (const r of P.OCCLUDERS) {
        if (!crosses(_m, _n, r)) continue;
        for (const x of [r.x0 - PAD, r.x1 + PAD]) for (const z of [r.z0 - PAD, r.z1 + PAD]) {
            const a = Math.hypot(x - _m.x, z - _m.z);
            if (a < 0.8 || crosses(_m, { x, z }, r)) continue;            // (there already / that one's behind the houses too)
            const d = a + Math.hypot(x - _n.x, z - _n.z) + (crosses({ x, z }, _n, r) ? 40 : 0);
            if (d < bd) { bd = d; best = P.world(x, z, {}); }
        }
    }
    return best;
}
function crosses(a, b, r) {
    let t0 = 0, t1 = 1;
    for (const [p, d, lo, hi] of [[a.x, b.x - a.x, r.x0, r.x1], [a.z, b.z - a.z, r.z0, r.z1]]) {
        if (Math.abs(d) < 1e-6) { if (p <= lo || p >= hi) return false; continue; }
        const u = (lo - p) / d, v = (hi - p) / d;
        t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    }
    return t0 < t1;
}
/** Where he should run to now: her, or the furthest of her footsteps he can get to. → { x, z }. (Asked anew 6 × a second.) */
export function target(F, ch, dt) {
    const o = ch.p.obj.position, T = ch.trail || [];
    ch.lookT = (ch.lookT || 0) - dt;
    if (ch.lookT <= 0 || (ch.goal && ch.goal !== F.pos && Math.hypot(ch.goal.x - o.x, ch.goal.z - o.z) < 0.5)) {
        ch.lookT = 0.16;
        ch.goal = null;
        if (wayClear(F, o.x, o.z, F.pos.x, F.pos.z)) ch.goal = F.pos;
        else {
            // (from her end back; every third footstep is plenty, then the near ones)
            for (let i = T.length - 1; i >= 0 && !ch.goal; i -= 3) if (wayClear(F, o.x, o.z, T[i].x, T[i].z)) { ch.goal = T[i]; T.splice(0, Math.max(0, i - 2)); }
        }
        if (!ch.goal) {         // (nothing in plain reach: a tight squeeze between two hedges — in her footsteps, one after the other)
            let at = -1, bd = 9;
            for (let i = 0; i < T.length; i++) { const d = Math.hypot(T[i].x - o.x, T[i].z - o.z); if (d < bd) { bd = d; at = i; } }
            ch.goal = at >= 0 && at + 2 < T.length ? T[at + 2] : roundBlock(o, T[0] || F.pos) || F.pos;
        }
    }
    return ch.goal;
}
/** One stride toward (x, z) at `v` m/s, round what's solid. Stuck fast for a while (a hedge corner), he squeezes through. */
export function stride(F, ch, x, z, v, dt) {
    const o = ch.p.obj, dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz);
    if (d < 0.01) return;
    const px = o.position.x, pz = o.position.z, step = Math.min(d, v * dt);
    let ux = dx / d, uz = dz / d;
    // (something right in front of him: along it, to one side — the other side if that got him nowhere)
    if (ch.dodge > 0) { ch.dodge -= dt; const q = ch.side || (ch.side = 1), a = ux + uz * 1.8 * q, b = uz - ux * 1.8 * q, l = Math.hypot(a, b); ux = a / l; uz = b / l; }
    o.position.x += ux * step; o.position.z += uz * step;
    if (!(ch.squeeze > 0)) pushClear(F, o); else ch.squeeze -= dt;
    if (d > 1.2 && !(ch.dodge > 0) && Math.hypot(o.position.x - px, o.position.z - pz) < step * 0.5) ch.dodge = 0.35;
    // (nowhere in a whole second — jittering in a corner counts too: the other side; nowhere again: he squeezes through)
    ch.markT = (ch.markT || 0) + dt;
    if (!ch.mark) ch.mark = { x: px, z: pz, n: 0 };
    if (ch.markT > 1) {
        const M = ch.mark;
        if (Math.hypot(o.position.x - M.x, o.position.z - M.z) < v * 0.2 && d > 1.2) { ch.side = -(ch.side || 1); if (++M.n > 1) { ch.squeeze = 0.7; M.n = 0; } } else M.n = 0;
        ch.markT = 0; M.x = o.position.x; M.z = o.position.z;
    }
}
/** He's done with her: round he turns, and off the way he came, till she can't see him go. */
export function walkOff(F, ch) {
    const p = ch.p, o = p.obj, from = ch.from || { x: o.position.x - Math.sin(o.rotation.y) * 20, z: o.position.z - Math.cos(o.rotation.y) * 20 };
    const w = { p, squeeze: 0 };
    let t = 0;
    const far = { x: from.x, z: from.z };
    // (a start he's already standing on: just away from her)
    if (Math.hypot(far.x - o.position.x, far.z - o.position.z) < 6) { const dx = o.position.x - F.pos.x, dz = o.position.z - F.pos.z, d = Math.hypot(dx, dz) || 1; far.x = o.position.x + dx / d * 30; far.z = o.position.z + dz / d * 30; }
    o.rotation.x = 0;
    addActor({
        foot: true,
        update(dt) {
            t += dt;
            if (!F.pos || !ctx.foot || !ctx.foot.active) return false;
            p.face(far.x, far.z, dt, 5);
            stride(F, w, far.x, far.z, 1.9, dt);
            p.update(dt, { walk: 1.9 });
            const d = Math.hypot(o.position.x - F.pos.x, o.position.z - F.pos.z), left = Math.hypot(o.position.x - far.x, o.position.z - far.z) < 1;
            return !(d > 45 || (t > 7 && (d > 26 || !wayClear(F, o.position.x, o.position.z, F.pos.x, F.pos.z))) || (left && t > 4 && d > 14) || t > 25);
        },
        dispose() { ctx.scene.remove(o); },
    });
}
