// features/deadsea/physics.js — 🌊 what the water does with her (ci/il-sea). PURE: no THREE, no ctx (test deadsearules).
// A body on its back in water that will not take it: a loose spring lays her down (she bobs), a second one rolls her back onto
// her back (one push rocks her nearly over, two in time go round), her hands paddle, everything keeps gliding.
import { FLOAT as K } from "./data.js";
export const TAU = Math.PI * 2;
export const wrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
/** x, z, h (where her toes point), tilt (0 upright … lie), y (bob), roll. */
export const make = (x, z, h) => ({ x, z, vx: 0, vz: 0, h, vh: 0, tilt: 0, vt: 0, y: 0, vy: 0, roll: 0, vr: 0, stand: 0, tries: 0, tryT: 0, calm: 0, wet: 0, t: 0, side: 1 });
/** How deep it is `past` metres out from the shore. */
export const depthAt = past => Math.max(0, Math.min(1.7, past * K.slope));
/** One frame. I = { ax, az (−1 … 1, the way the stick pushes her, world), fast, stand (pressed), roll (pressed: −1 / 1) }, cur = the current's m/s along x.
 *  → what happened: { stand, plop, rolled, close, wet } */
export function step(B, dt, I = {}, cur = 0) {
    const ev = {}; dt = Math.min(dt, 0.05); B.t += dt;
    I.ax = I.ax || 0; I.az = I.az || 0; const mag = Math.min(1, Math.hypot(I.ax, I.az)), up = B.stand > 0;
    if (mag > 0.08 && !up) {
        const a = (I.fast ? K.fast : K.paddle) * mag, w = Math.atan2(I.ax, I.az), d = wrap(w - B.h);
        B.vx += I.ax * a * dt; B.vz += I.az * a * dt;
        B.vh += Math.max(-1, Math.min(1, d)) * K.turn * mag * dt * 1.6;
        // (a hard push to the side rolls her a little that way: she isn't a boat)
        B.vr += -Math.sin(d) * mag * (I.fast ? 2.1 : 0.9) * dt;
        B.calm = 0;
    } else B.calm += dt;
    const dr = Math.exp(-K.drag * dt); B.vx = (B.vx - cur) * dr + cur; B.vz *= dr; B.vh *= Math.exp(-K.turnDrag * dt);
    B.x += B.vx * dt; B.z += B.vz * dt; B.h = wrap(B.h + B.vh * dt);
    // standing up: she gets there, for a moment
    if ((B.tryT -= dt) < 0) B.tries = 0;
    if (I.stand && !up && B.tilt > 0.6) { B.stand = K.stand; B.tries++; B.tryT = K.calm; B.calm = 0; ev.stand = B.tries; }
    if (B.stand > 0) { B.stand -= dt; if (B.stand <= 0) { ev.plop = B.tries; B.vt += 4.4; B.vy -= 1.5; B.vr += B.side * (B.tries >= K.tries ? 6.6 : 1.7); B.side = -B.side; } }
    const want = B.stand > 0 ? 0.16 + 0.14 * Math.sin(B.t * 19) : K.lie;
    B.vt += ((want - B.tilt) * (B.stand > 0 ? 60 : K.tiltK) - B.vt * (B.stand > 0 ? 9 : K.tiltD)) * dt; B.tilt = Math.max(-0.3, Math.min(1.75, B.tilt + B.vt * dt));
    const yw = B.stand > 0 ? 0.13 : 0.02 * Math.sin(B.t * 1.4) + 0.012 * Math.sin(B.t * 2.3);
    B.vy += ((yw - B.y) * 26 - B.vy * 2.2) * dt; B.y += B.vy * dt;
    if (I.roll && !up) { B.vr += I.roll * K.kick; B.calm = 0; ev.kick = true; }
    const was = Math.abs(B.roll);
    B.vr += -K.rollK * Math.sin(B.roll) * dt - B.vr * K.rollD * dt; B.roll += B.vr * dt;
    if (Math.abs(B.roll) > Math.PI) { B.roll = wrap(B.roll); ev.rolled = true; }
    const now = Math.abs(B.roll);
    if (now > K.wet) { if (!B.wet) ev.wet = true; B.wet = 1; } else if (B.wet && now < 1.2) B.wet = 0;
    if (!B.wet && was > now && now > 1.45 && !B.near) { B.near = 1; ev.close = true; } else if (now < 0.5) B.near = 0;
    return ev;
}
/** Two floaters touch: both glide off and turn. → how hard */
export function bump(A, B, r) {
    const dx = A.x - B.x, dz = A.z - B.z, d = Math.hypot(dx, dz); if (d > r || d < 1e-4) return 0;
    const nx = dx / d, nz = dz / d, v = (A.vx - B.vx) * nx + (A.vz - B.vz) * nz, p = r - d;
    A.x += nx * p * 0.6; A.z += nz * p * 0.6; B.x -= nx * p * 0.4; B.z -= nz * p * 0.4;
    if (v >= 0) return 0;
    A.vx -= nx * v * 0.95; A.vz -= nz * v * 0.95; B.vx += nx * v * 0.8; B.vz += nz * v * 0.8;
    A.vh += (nx * Math.cos(A.h) - nz * Math.sin(A.h)) * v * 1.8; B.vh -= (nx * Math.cos(B.h) - nz * Math.sin(B.h)) * v * 2.4; A.vr += v * 0.8 * A.side; B.vr -= v * 0.7;
    return -v;
}
