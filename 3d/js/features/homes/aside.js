// features/homes — 👀 THE PEOPLE RIGHT NEXT TO HER (ci/polish-home, 2026-12-23): they walked through her as if she were air, and nobody
// ever turned a head.
//   stepAside   somebody walking her way goes round her, somebody standing takes a step back; she is never blocked or held up by a crowd.
//   glance      a head turns to her as she comes by (longer when she runs, or the town has something to say about her), to whoever is
//               being talked to, and otherwise looks about a little.
// Her own screen only, like the scatter (golden rule 11 a): the walk itself goes on by the clock, this is an offset that comes and goes.
import { ctx } from "../../core/ctx.js";
import { toLocal, segmentBlocked } from "../town/plan.js";
import { sayPick, sayAt, C } from "./crowd.js";

export const ASIDE = {
    walk: 0.85, stand: 0.62,      // m between her and somebody walking · standing
    see: 2.4, ahead: 0.4,         // they start going round this far off, plus this many seconds of her own speed
    out: 2.4, back: 0.8, max: 1.5, // m/s to the side · back to their way · never further than this
    look: 5.2, turn: 1.15,        // m: a head turns to her from here · rad, the furthest a head turns
};
const SHOVED = ["Excuse ME!", "Whoa! Where's the fire?", "Walk, don't run, mamaleh!", "My foot! I need that foot!", "Oy! The bakery isn't going anywhere!", "Slow down, you'll plotz!"];
const SHOVED_KID = ["Whoa! Do it again!", "You're FAST!", "Race you!", "My mother says NO running!"];
const _a = {}, _b = {}, mod = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

/** Free pavement at (x, z)? */
function room(p, x, z) {
    toLocal(x, z, _b);
    if (p.av && p.blk) { const r = p.blk, n = (_b.x - r.x) * r.nx + (_b.z - r.z) * r.nz; if (n < r.glass + 0.45 || n > r.pave + 0.25) return false; }
    toLocal(p.x, p.z, _a);
    return !segmentBlocked(_a.x, _a.z, _b.x, _b.z);
}
/** After p's own step (p.x / p.z = where her way has her): → p moved to the side by p.sdx, p.sdz. */
export function stepAside(p, dt, lp, foot) {
    let tx = 0, tz = 0, run = 0;
    const rx = lp.x - p.x, rz = lp.z - p.z, d2 = rx * rx + rz * rz, v = foot && ctx.foot.vel, still = p.kind === "walker" ? p.chatT > 0 || p.speed < 0.1 : true;
    p.sgo = 0;
    if (v && !p.flee && d2 < 49 && !p.sit && !p.quiet && p.kind !== "bike" && (p.kind === "walker" || p.stand) && !(lp.y > p.y + 1.6)) {
        run = Math.hypot(v.x, v.z);
        const big = p.type === "stroller" || p.type === "dog" || p.buddy ? 0.25 : 0;
        if (still) {
            // (where she'll be in a moment: a step back in time, not a slide after the fact)
            const ex = rx + v.x * 0.16, ez = rz + v.z * 0.16, d = Math.hypot(ex, ez), R = ASIDE.stand + big;
            if (d < R) {
                const l = Math.max(0.05, d), ux = d < 0.05 ? Math.cos(p.h) : -ex / l, uz = d < 0.05 ? -Math.sin(p.h) : -ez / l, k = R - d;
                tx = ux * k; tz = uz * k;
                if (!room(p, p.x + tx, p.z + tz)) { const s = room(p, p.x + uz * R, p.z - ux * R) ? 1 : -1; tx = uz * R * s; tz = -ux * R * s; }      // (a wall behind: along it)
            }
        } else {
            const fx = Math.sin(p.h), fz = Math.cos(p.h), al = rx * fx + rz * fz, la = rx * fz - rz * fx, R = ASIDE.walk + big, see = ASIDE.see + run * ASIDE.ahead;
            if (al > -0.9 && al < see && Math.abs(la) < R) {
                if (!p.sside) {
                    p.sside = Math.abs(la) < 0.08 ? (p.id % 2 ? 1 : -1) : -Math.sign(la);
                    const at = s => la + s * R;
                    if (!room(p, p.x + fz * at(p.sside), p.z - fx * at(p.sside)) && room(p, p.x + fz * at(-p.sside), p.z - fx * at(-p.sside))) p.sside = -p.sside;
                }
                const s = (la + p.sside * R) * (al > 0 ? ease((see - al) / Math.max(0.6, see - 0.9)) : ease((al + 0.9) / 0.7));
                if (s * p.sside > 0) { tx = fz * s; tz = -fx * s; }
            }
        }
        const l = Math.hypot(tx, tz); if (l > ASIDE.max) { tx *= ASIDE.max / l; tz *= ASIDE.max / l; }
        // she came through at a run: they say so
        if (run > 4.2 && d2 < 0.95 && l > 0.1 && !(ctx.time - (p.shoveAt || -99) < 25) && C.said <= 0) {
            p.shoveAt = ctx.time; C.said = 3; p.jumpT = 0.3; p.lookAt = { x: lp.x, z: lp.z }; p.lookAtT = 2;
            sayAt(p, sayPick(p, "shoved", p.look === "kid" ? SHOVED_KID : SHOVED), 1.8, p.look === "kid" ? "nice" : "angry");
        }
    }
    const ox = p.sdx || 0, oz = p.sdz || 0; if (!ox && !oz && !tx && !tz) { p.sside = 0; return; }
    const dx = tx - ox, dz = tz - oz, l = Math.hypot(dx, dz), out = tx * tx + tz * tz > ox * ox + oz * oz, m = (out ? ASIDE.out + run * 0.45 : ASIDE.back) * dt;
    const k = l > m ? m / l : 1;
    p.sdx = ox + dx * k; p.sdz = oz + dz * k;
    // (whatever her way does — it turns, she changes lanes, she is on her way back to it — never through Lulu: round her, at arm's length)
    if (v && !p.flee && !p.sit) {
        const ax = p.sdx - rx, az = p.sdz - rz, d = Math.hypot(ax, az);
        if (d < ASIDE.stand && d > 0.01) { const q = Math.min(ASIDE.stand - d, (3.2 + run) * dt) / d; p.sdx += ax * q; p.sdz += az * q; }
    }
    if (Math.abs(p.sdx) + Math.abs(p.sdz) < 0.004) { p.sdx = p.sdz = 0; if (!tx && !tz) p.sside = 0; }
    if (still && l > 0.02) p.sgo = Math.min(1.6, k * l / Math.max(0.001, dt));      // (standing people take real steps)
    p.x += p.sdx; p.z += p.sdz;
}
/** Which way her head is turned (p.hy, rad from the way she faces). */
export function glance(p, dt, lp, foot) {
    let want = 0; const T = ctx.time;
    const to = (x, z) => mod(Math.atan2(x - p.x, z - p.z) - p.h);
    if (p.lookAtT > 0 && p.lookAt) want = to(p.lookAt.x, p.lookAt.z);
    else if (!p.flee) {
        const known = C.known || 0, d = foot ? Math.hypot(p.x - lp.x, p.z - lp.z) : 99;
        if (d < ASIDE.look + known) {
            const a = to(lp.x, lp.z);
            if (!(p.glT > 0) && T > (p.glNext || 0) && Math.abs(a) < 1.75) {
                const v = ctx.foot.vel, fast = v && v.x * v.x + v.z * v.z > 16, r = ((p.id * 7919 + (T | 0)) % 100) / 100;
                p.glT = (p.phone ? 0.7 : 1.1) + r * 1.3 + (fast ? 0.8 : 0) + known * 0.5; p.glNext = T + p.glT + 5 + r * 9;
            }
            if (p.glT > 0) want = Math.abs(a) < 2 ? a : 0;
        }
        if (p.glT > 0) p.glT -= dt;
        // nothing to look at: about her a little, more when she only stands there
        else { const s = (p.id % 97) * 0.7, k = p.kind === "walker" && p.speed > 0.1 ? 0.14 : 0.34; want = (Math.sin(T * 0.43 + s) + Math.sin(T * 0.27 + s * 2.3)) * 0.5 * k * (p.chat ? 0.6 : 1); }
    }
    want = Math.max(-ASIDE.turn, Math.min(ASIDE.turn, want));
    p.hy = (p.hy || 0) + (want - (p.hy || 0)) * Math.min(1, dt * 6);
}
