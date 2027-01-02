// features/fivemin/nightdrive.js — WHAT THE CAR DOES BY ITSELF ON THE NIGHT ROAD (1.5). Gas, brake and wheel are always hers; where she leaves one of them alone, the car knows what to do with it:
//   the wheel untouched      it stays in its lane, round the bends too (a gust still moves it)
//   somebody at the roadside  nobody on the gas: it rolls out beside her. On the gas: Lulu goes past slowly, as one does. Whoever keeps the gas down has driven past
//   nobody at all, for half a minute  it goes on, slowly, as it does by day
//   the light                nobody on the gas: it follows the white line in, off the road, and stops at the tower. On the gas: past it slowly, in her lane. Past it, hands off: it stops, and backs up. Past it and on and on: it turns round, and goes back there
import { ctx } from "../../core/ctx.js";
import { autoDrive } from "../../core/driving.js";
import { across } from "./bank.js";
import { given } from "./lap.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _a = {}, _p = {};
/** her: from how far the car begins to roll out, where it stops (before her), how slowly one goes past (m/s; with the gas down from gas on, so gently: off, m/s²: long enough to see that it's somebody), how close to the line it stops. light: the same for the tower; over: from how far behind it one has driven past; on: so much farther with the foot on the gas, and the car turns round by itself (wheel: with a hand on the wheel, she may be at it herself), home: how fast it goes back there. */
export const NEAR = { her: { from: 150, gas: 215, off: 1.7, stop: 5, by: 9, d: -5.3 }, light: { from: 130, stop: 27, d: 14, turn: 96, by: 11, over: 52, back: 320, on: 200, wheel: 420, home: 24 }, creep: 5, ease: 2.3, rest: 0.25, alone: 26, after: 4, slow: 14, turns: 3 };
/** The white line on the sea's side: along the road, and at the light it swings out round a piece of asphalt in front of the tower (nightroad.js draws it, its posts stand along it). */
export const lineAt = (s, light) => 6.95 + 17 * Math.exp(-(((s - light - 22) / 25) ** 2));
const N = { rest: 0, k: 0, d: -1.9, idle: 0, back: false, leg: 0, legT: 0, side: 0, met: false, stands: 0, turn: false, held: 0, rolls: 0, home: 0, hside: 1, hheld: 0 };
export const reset = () => Object.assign(N, { rest: 0, k: 0, d: -1.9, idle: 0, back: false, leg: 0, legT: 0, side: 0, met: false, stands: 0, turn: false, held: 0, rolls: 0, home: 0, hside: 1, hheld: 0 });
export const now = N;
/** Across the road, its nose at the sea, and nobody's hands on anything: forward and back until it stands along it again, the way they were going. */
function round(ctl, dt, c, h) {
    const da = wrap(h + Math.PI - c.h), side = N.side || Math.sign(da) || 1; if (!N.leg) { N.leg = 1; N.legT = 0; } N.legT += dt; if (N.legT > 1.1 && (c.speed < 0.5 || N.legT > 2.6)) { N.leg = -N.leg; N.legT = 0; } N.idle = Math.max(N.idle, NEAR.alone);
    Object.assign(ctl, N.leg > 0 ? { throttle: c.vF < 4 ? 0.45 : 0, brake: 0, steer: -side } : { throttle: 0, brake: c.vF > -3 ? 0.7 : 0, steer: side }, { hold: false, fine: false, analog: true, pull: 0 });
}
/** The tree across the road (the wrong way): from how far the car begins to slow down for it, how hard, where it comes to stand, no farther than that; from here on it's about the tree, and away from it again; how long it stands there before it turns round: her foot on the gas, and nobody's on anything · tap: a shorter brake than that doesn't end the turn, rolls: so long it goes on by itself afterwards (m, m/s², s) */
export const TREE = { from: 150, ease: 6, stop: 11, wall: 6.5, here: 22, gone: 60, gas: 0.7, alone: 5, tap: 0.5, rolls: 2.5 };
/** It was the brake, whatever she pressed, and she stood there for good. Now: her brake backs up, as anywhere. Her gas, or nobody's hand on anything: it backs up, turns round, and goes on the right way. at: where the tree lies · says: it turns round now. True while the car does it. */
export function tree(ctl, dt, at, says) {
    const c = ctx.car, hw = ctx.world.highway, far = at - c.s; if (far > TREE.from || N.met && far > TREE.gone) { N.met = N.turn = false; N.stands = N.side = 0; if (far > TREE.from) return false; }
    const h = hw.at(c.s, _a).h, up = Math.cos(c.h - h); if (up < -0.45) { if (N.turn) N.rolls = TREE.rolls; N.met = N.turn = false; N.stands = N.side = 0; if (N.rolls > 0) { N.rolls -= dt; if (ctl.brake > 0.05) N.held += dt; else N.held = 0; if (N.held > TREE.tap) N.rolls = 0; else Object.assign(ctl, { throttle: Math.max(ctl.throttle, 0.45), brake: 0, steer: 0, hold: false }); } return false; } N.rolls = 0;
    if (far < TREE.wall) { const fx = Math.sin(h), fz = Math.cos(h), v = c.vx * fx + c.vz * fz, over = Math.min(TREE.wall - far, 3); c.pos.x -= fx * over; c.pos.z -= fz * over; if (v > 0) { c.vx -= fx * v; c.vz -= fz * v; } }
    const gas = ctl.throttle > 0.05, brake = ctl.brake > 0.05, most = Math.sqrt(2 * TREE.ease * Math.max(0, far - TREE.stop)); if (up > 0.2 && c.vF > 0.5 && c.vF > most - 1 && !N.turn) { ctl.throttle = 0; if (c.vF > most || far < TREE.here) ctl.brake = Math.max(ctl.brake, cl(0.5 + (c.vF - most) * 0.25)); }
    if (far < TREE.here) N.met = true; if (!N.met) return false;
    N.held = brake ? N.held + dt : 0; if (brake && (!N.turn || N.held > TREE.tap)) { N.turn = false; return false; }
    if (!N.turn) { if (c.speed > 1 || gas && far > TREE.here) return false; N.stands += dt; if (N.stands < (gas ? TREE.gas : TREE.alone)) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true }); return true; } N.turn = true; N.leg = -1; N.legT = 0; N.side = up > 0.9 ? (across().d < 0 ? -1 : 1) : 0; says(); }
    round(ctl, dt, c, h); return true;
}
/** Past the light (said once: it's back there), and the foot stays on the gas. N.home: 1 it brakes, 2 it turns, 3 it drives back there and stops, as it does for whoever leaves the gas alone. Her brake (longer than a tap) ends it. from: where she had driven past it (s; 0: she hasn't) · says: it turns round now. True while the car does it all. */
export function home(ctl, dt, light, from, says) {
    const c = ctx.car, h = ctx.world.highway.at(c.s, _a).h, up = Math.cos(c.h - h), gas = ctl.throttle > 0.05;
    if (!N.home) { const on = from ? from - c.s : 0; if (up > -0.45 || !gas || on < (N.rest > 1 ? NEAR.light.on : NEAR.light.wheel)) return false; N.home = 1; N.hheld = 0; N.hside = across().d < 0 ? 1 : -1; says(); }
    N.hheld = ctl.brake > 0.05 ? N.hheld + dt : 0; if (N.hheld > TREE.tap || c.s > light + 20) { N.home = 0; return false; }
    if (N.home === 1) { if (c.speed > 1) { Object.assign(ctl, { throttle: 0, brake: 0.9, hold: false }); return false; } N.home = 2; N.leg = -1; N.legT = 0; }
    if (N.home === 2) { if (up < 0.8) { N.side = N.hside; round(ctl, dt, c, h + Math.PI); return true; } N.home = 3; N.side = N.leg = N.k = 0; }
    ctl.brake = 0; ctl.throttle = light - c.s - NEAR.light.stop > NEAR.light.from && c.vF < NEAR.light.home ? 0.7 : 0; return false;
}
/** o: { her: s of somebody walking there (or null), light: s of the tower (or null), wait: somebody is about to say that she can drive now: not before it's said, and then soon } */
export function controls(ctl, dt, o) {
    const c = ctx.car, h = ctx.world.highway.at(c.s, _a).h, up = Math.cos(c.h - h), dir = up < 0 ? -1 : 1, gas = ctl.throttle > 0.06, brake = ctl.brake > 0.06, wheel = Math.abs(ctl.steer) > 0.08;
    N.idle = gas || brake || wheel ? 0 : o.wait ? Math.min(N.idle + dt, NEAR.alone - NEAR.after) : (given() ? Math.max(N.idle, NEAR.alone) : N.idle) + dt; if (N.idle > NEAR.alone && !N.back && c.vF < NEAR.slow) ctl.throttle = 0.4; N.rest = wheel ? 0 : N.rest + dt; if (ctl.hold || Math.abs(up) < 0.45) { N.k = 0; N.back = false; if (!ctl.hold && !o.wait && N.idle > NEAR.turns) round(ctl, dt, c, h); return; } N.leg = 0;
    const her = o.her != null && dir < 0 ? c.s - o.her - NEAR.her.stop : null, lit = o.light != null ? (c.s - o.light) * -dir - NEAR.light.stop : null, q = across();
    // which of the two it's about, how far still, and where across the road
    let gap = null, d = null, w = null; if (her != null && her > -75 && her < (gas ? NEAR.her.gas : NEAR.her.from)) { w = NEAR.her; gap = her; d = gap < 24 ? w.d : null; } else if (lit != null && lit > -NEAR.light.back && lit < NEAR.light.from) { w = NEAR.light; gap = lit; const p = cl((w.turn - Math.abs(gap - 14)) / (w.turn - 12)); d = dir * 1.9 + (w.d - dir * 1.9) * p * p * (3 - 2 * p); }
    // past it, and nobody's hands on anything: back
    if (N.back) { if (N.idle < 0.05 || gap == null || gap > -3) { N.back = false; } } else if (gap != null && gap < -14 && N.idle > 1.1 && c.speed < 1.2) N.back = true;
    if (N.back) { const t = ctx.world.highway.point(c.s - dir * 10, d == null ? q.d : d, _p), diff = wrap(Math.atan2(c.pos.x - t.x, c.pos.z - t.z) - c.h), v = Math.min(8, Math.sqrt(2 * 1.6 * Math.max(0, -gap - 3)) + 1); return void Object.assign(ctl, { throttle: 0, brake: -c.vF < v ? 0.7 : 0, hold: false, steer: cl(diff * 3, -1, 1), fine: false, analog: true, pull: 0 }); }
    if (gap != null && !brake) {
        if (!gas) { ctl.throttle = 0; const v = gap > 0 ? Math.max(Math.min(NEAR.creep, gap * 0.9), Math.sqrt(2 * NEAR.ease * gap)) : 0; if (gap < 0.6) { ctl.brake = 0.8; ctl.hold = true; } else if (c.vF > v) ctl.brake = cl((c.vF - v) * 0.16, 0, 0.55); else if (c.vF < Math.min(v, 12) - 0.6) ctl.throttle = 0.35; }
        else if (w.by && gap > -12) { const v = w.by + Math.sqrt(2 * (w.off || NEAR.ease) * Math.max(0, gap - 8)); if (c.vF > v - 0.5) { ctl.throttle *= cl((v + 0.5 - c.vF)); if (c.vF > v + 0.5) ctl.brake = cl((c.vF - v) * 0.1, 0, 0.4); } }
    }
    // the wheel
    if (N.rest < NEAR.rest) { N.k = 0; return; } if (!N.k) N.d = dir * (q.d * dir > 3.5 ? 5.25 : 1.9); N.k = Math.min(1, N.k + dt * 1.7);
    const to = d != null && (!gas || w === NEAR.her) ? d : N.d, near = q.d + cl(to - q.d, -2.2, 2.2); ctl.steer = autoDrive(dt, near, 0, dir).steer * N.k; ctl.fine = false; ctl.analog = true;
}
