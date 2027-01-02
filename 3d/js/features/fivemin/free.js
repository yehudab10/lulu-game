// features/fivemin/free.js — WHATEVER HOLDS HER, THE CAR NEVER STANDS THERE FOR GOOD. One place for every drive of the story (stage.js calls it last, after the scene has had its hands on the wheel), and one clock that nobody else sets back: only metres of road do.
//     somebody across the way   the car drives by itself and gets nowhere: a little back, or a little forward, with the wheel over, and again. Her own gas against something: her brake backs her out of it
//     off the street, and nobody's foot on anything: it backs out along the way it came (after FREE.lost seconds of getting nowhere; as soon as it stands where the scene says so: ctl.lost)
//     FREE.sec seconds of that  it's let go: whoever stands around there goes, and behind a soft cut the car is on its lane again, looking the right way, rolling; for a moment the scene drives (lap.js), then it's hers again. The next time near there: farther on
// What counts: her foot on the gas · the scene at the wheel · a hand that has led nowhere for so long that it counts as none. What doesn't: a picture of the story's (no pedals), a foot on the brake that stops the car (until lap.js lets go of it), nobody there at all (every scene has its own patience for that).
// (There were four of these, each with a clock of its own: bank.js backed up for 1.3 s every 0.7 s, which set back the three seconds after which the car in the way would have gone, and with somebody behind her she backed against him for good.)
import { ctx } from "../../core/ctx.js";
import { PL, LANE, wx, wz, wH, toLocal, streetCoords, streetPoint } from "../town/plan.js";
import { SHOULDER } from "../../world.js";
import { thumbs } from "./thumbs.js";
import { given, rest } from "./lap.js";
import { lastWay } from "./homeward.js";
import { Rail, carOn } from "./drrail.js";
/** step: so far is somewhere else (m) · sec: so long it may stand although it should go, held: the same where the scene itself stops it in front of something (a bus that moves after eleven seconds) · wide, long: back and forth in front of the same thing counts, too: no farther than that in so long (m, s) · rocks: so long against something before it tries the other way, back: for so long (s; homeward.js is quicker on its own lines, and goes round), lets: then it waits for whoever it ran into, he drives on: nobody's car breaks down in this story (s) · push: so long her own gas leads nowhere until the brake backs her out, out: for so long (s) · round: whoever is that near goes (m)
 *  again: within so many seconds and metres it's the same trouble, on: and then so much farther (m) · roll: how fast it goes on (m/s), lends: so long the scene drives (s) · lost: so long at the wheel off the street, until it backs out, crumb, most: every so many metres of the way there are written down, and so many of them, jump: farther off its line than that, and somebody has put it there, v: as fast as that (m/s) · lawn: driven about beyond the kerb for so long, straight on or back and forth (s) · taps: whoever only taps the gas is on it for so long (s) */
export const FREE = { step: 3, sec: 8, held: 14, wide: 14, long: 24, rocks: 2.6, back: 1.4, lets: 1.6, push: 1, out: 3, round: 10, again: 60, near: 45, on: 14, roll: 4.5, lends: 1.6, lost: 3, crumb: 1, most: 40, jump: 14, v: 3.2, lawn: 12, taps: 1.5 };
const N = { x: 1e9, z: 0, t: 0, wx: 1e9, wz: 0, wt: 0, v: 0, r: 0, rock: 0, lets: 0, way: -1, side: 1, push: 0, out: 0, gas: 0, n: 0, at: null, way_: [], out_: null, lawn: 0 }, LOG = [], B = document.body.classList;
/** Every time it had to: { beat, x, z, t, n } */
export const log = LOG, clock = N;
/** The story has the car: a picture, or a stop of its own. (Between the rows her own brake looks just like such a stop. Where her gas got through a moment ago and led nowhere, it's hers, and backs her out) */
const theirs = (ctl, o, own) => o.hold || !thumbs.pedals || B.contains("sm-film") || ctl.hold && ctl.brake >= 1 && !ctl.throttle && !ctl.steer && !(N.out > 0 && own.brake > 0.05 && !(own.throttle > 0.05));
/** ctl: what the scene has made of it · own: her pedals, as they are · o: { hold: the story holds the car, wait: somebody is about to say that she can drive, beat, night: the dark highway (by day the sand beside it has a way back of its own, bank.js), road: () => a place on a road without streets: { x, z, h } (i: the how manieth try) } */
export function tick(ctl, dt, own, o) {
    const c = ctx.car; if (ctx.five && !ctx.five.freed) ctx.five.freed = () => LOG; if (ctx.paused) return; if (!(Math.hypot(c.pos.x - N.x, c.pos.z - N.z) < FREE.step)) { N.x = c.pos.x; N.z = c.pos.z; N.t = 0; } if (!(Math.hypot(c.pos.x - N.wx, c.pos.z - N.wz) < FREE.wide)) { N.wx = c.pos.x; N.wz = c.pos.z; N.wt = 0; }
    if (N.beat !== o.beat) { N.beat = o.beat; N.out_ = null; N.way_.length = N.lawn = 0; }
    if (theirs(ctl, o, own)) { N.r = N.rock = N.push = N.out = 0; N.out_ = null; return; }
    crumbs(o); if (backs(ctl, dt, own)) return;
    const off = N.way_.length > 0 && N.way_[N.way_.length - 1].on < 1 && onStreet(here()) < 0, gas = own.throttle > 0.05; if (off && own.brake > 0.05 && !gas && ctl.brake > 0.05) ctl.hold = false;      // (beyond the kerb her brake always backs up)
    const hands = gas || own.brake > 0.05 || Math.abs(own.steer) > 0.1, v = c.speed, goes = ctl.throttle > 0.05 ? 1 : ctl.brake > 0.2 && !ctl.hold ? -1 : 0;
    if (!off && !(o.night && Math.abs(c.d) > SHOULDER)) N.lawn = 0; else if (goes && !(gas && Math.abs(own.steer) > 0.1)) N.lawn += dt;
    N.gas = gas ? FREE.taps : N.gas - dt; if (N.gas > 0 || goes || ctl.yields || ctl.lost || given() && !ctl.hold && !o.wait) { if (gas && Math.abs(own.steer) > 0.1 && v > 2) N.wt = 0; /* (round and round, because she likes it) */ else N.wt += dt; if ((N.t += dt) > (ctl.hold && !ctl.throttle ? FREE.held : FREE.sec) || N.wt > FREE.long || N.lawn > FREE.lawn) return free(o); }
    // her own hands, and the car stands against something: some scenes only ever let the brake stop it
    if (hands) { N.r = N.rock = 0; N.push = gas && goes > 0 && v < 0.5 ? N.push + dt : gas ? 0 : N.push; if (N.push > FREE.push) { N.push = 0; N.out = FREE.out; } if (N.out > 0) { N.out -= dt; if (own.brake > 0.05 && !gas && ctl.brake > 0.05) ctl.hold = false; } return; } N.push = 0;
    // nobody's: the other way for a little, the wheel over, now to this side and now to that
    if (N.rock > 0) { N.rock -= dt; if (N.rock < N.lets) return void Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); Object.assign(ctl, N.way < 0 ? { throttle: 0, brake: 0.7 } : { throttle: 0.45, brake: 0 }, { steer: N.side, hold: false, handbrake: false, fine: false, analog: true, boost: false, pull: 0 }); return; }
    N.r = goes && v < 0.5 ? N.r + dt : 0; if (N.r > FREE.rocks) { N.r = 0; N.lets = drivesOn() ? FREE.lets : 0; N.rock = FREE.back + N.lets; N.way = -goes; N.side = Math.abs(ctl.steer) > 0.15 ? -Math.sign(ctl.steer) * goes : -N.side; }
}
/** Where the car is, and where its nose points, in the town's metres. */
function here() { const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, {}), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}); p.fx = n.x - p.x; p.fz = n.z - p.z; return p; }
/** 1: on a street, between its kerbs, and her nose along it · -1: beyond every kerb, or on the grass in a boulevard (its side roads are streets) · 0: something in between */
function onStreet(p) { const q = {}; let off = -1; for (const s of PL.STREETS) { streetCoords(s, p.x, p.z, q); const d = Math.abs(q.d); const side = s.boulevard && d > s.svcIn && d < s.svcOut; if (q.along < s.a0 || q.along > s.a1 || d > s.curb && !side) continue; off = 0; if ((side || d < s.curb - 1.6) && Math.abs(p.fx * s.ux + p.fz * s.uz) > 0.93) return 1; } return off; }
/** Every metre of the way is written down, as far back as the last time she was on a street; what she backs up is crossed out again. */
function crumbs(o) {
    const C = N.way_; if (o.road) { C.length = 0; return; } const c = ctx.car, l = C[C.length - 1], far = l ? Math.hypot(c.pos.x - l.wx, c.pos.z - l.wz) : 1e9; if (N.out_ || far < FREE.crumb) return; if (far > 12) C.length = 0;
    if (l && c.vF < 0 && C.length > 1) return void C.pop(); const p = here(); C.push({ x: p.x, z: p.z, fx: p.fx, fz: p.fz, wx: c.pos.x, wz: c.pos.z, on: onStreet(p) }); if (C.length > FREE.most) C.shift();
}
/** In a yard, a lot, on the sidewalk, and it's the scene's to drive: out the way she came, backwards, till she stands in the street as she did. Her own gas or brake, and it's hers. True: the hands for this frame are set. */
function backs(ctl, dt, own) {
    const c = ctx.car, C = N.way_, hers = !given() && (own.throttle > 0.05 || own.brake > 0.05); if (hers) { N.out_ = null; return false; } const last = C[C.length - 1];
    if (!N.out_) {
        if (!last || last.on >= 0 && !ctl.lost || last.on > 0 || !(ctl.lost && c.speed < 0.5 || ctl.throttle > 0.05 && (N.t > FREE.lost || N.lawn > FREE.lost))) return false; let i = C.length - 1; while (i >= 0 && C[i].on < 1) i--; if (i < 0) return false; const p = toLocal(c.pos.x, c.pos.z, {}), W = C.slice(Math.max(0, i - 2)).filter(q => Math.hypot(q.x - p.x, q.z - p.z) > FREE.crumb); if (W.length < 2) return false;
        const rail = new Rail([...W.map(q => [q.x, q.z]), [p.x, p.z]], Math.atan2(W[0].fx, W[0].fz), Math.atan2(last.fx, last.fz)); N.out_ = { rail, s: rail.len, v: 0, wait: 0 };
    }
    const q = N.out_, at = q.rail.at(q.s, {}); if (Math.hypot(wx(at.x, at.z) - c.pos.x, wz(at.x, at.z) - c.pos.z) > FREE.jump) { N.out_ = null; C.length = 0; return false; }      // (she's been put somewhere else)
    // (somebody drives by behind her: he goes first. Somebody who stands there and isn't in her way is waiting for her. If one is, and stays, the clock goes on)
    const fx = Math.sin(c.h), fz = Math.cos(c.h); for (const k of ctx.traffic ? ctx.traffic.cars : []) { const x = k.x - c.pos.x, z = k.z - c.pos.z, f = x * fx + z * fz; if (f < -1 && f > -8 && Math.abs(x * fz - z * fx) < 2.6 && (k.speed > 1 || f > -5)) { q.v = 0; q.wait += dt; if (q.wait > FREE.lost) { N.out_ = null; C.length = 0; return false; } Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); return true; } }
    q.v = Math.min(FREE.v, q.v + dt * 2.4, 0.5 + q.s); q.s = carOn(q.rail, q.s, -q.v, ctl, dt); ctl.hold = false; if (q.s < 0.1) { N.out_ = null; C.length = 0; c.vx = c.vz = 0; } return true;
}
/** Whoever it ran into isn't a wreck. True if there's somebody. */
function drivesOn() { const c = ctx.car; let any = false; for (const o of ctx.traffic ? ctx.traffic.cars : []) if (o.hit && Math.hypot(o.x - c.pos.x, o.z - c.pos.z) < 8) { o.hit = false; o.speed = o.spinV = 0; any = true; } return any; }
const clear = p => !ctx.unstuck || !ctx.unstuck.normal(p.x, p.z, "car");
/** The lane of the street she's in, so many metres on, the way her nose points. */
function street(m) {
    const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, {}), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}), fx = n.x - p.x, fz = n.z - p.z; let st = null, best = 1e9; const q = {};
    for (const s of PL.STREETS) { streetCoords(s, p.x, p.z, q); const off = Math.max(0, s.a0 - q.along, q.along - s.a1) + Math.abs(q.d) + Math.abs(fx * s.uz - fz * s.ux) * 9; if (off < best) { best = off; st = s; } }
    if (!st) return null; const dir = fx * st.ux + fz * st.uz < 0 ? -1 : 1, at = streetCoords(st, p.x, p.z, {}).along + dir * m; if (at < st.a0 + 3 || at > st.a1 - 3) return null;
    const e = streetPoint(st, at, 0, {}), x = e.x - st.uz * dir * LANE, z = e.z + st.ux * dir * LANE; return { x: wx(x, z), z: wz(x, z), h: wH(Math.atan2(st.ux * dir, st.uz * dir)) };
}
/** Where it goes on: along the way the scene has for her, else along the road without streets, else along the street, else the nearest lane there is. Never where it stood (walls all round leave a gap in the middle). */
export function places(o, n) {
    const c = ctx.car, more = (n - 1) * FREE.on, W = lastWay(), P = [], rail = (R, s) => { const q = R.at(s, {}); P.push({ x: wx(q.x, q.z), z: wz(q.x, q.z), h: wH(q.h) }); };
    if (o.road) for (let i = 0; i < 12; i++) P.push(o.road(5 + i * 4 + more)); else if (W) { const R = W.line.rail; for (let s = W.s + 4 + more; s < Math.min(W.line.end - 2, W.s + 60 + more); s += 3) rail(R, s); for (let s = W.s; s > Math.max(0, W.s - 24); s -= 4) rail(R, s); }
    if (!o.road) for (let m = 8 + more; m < 60 + more; m += 4) P.push(street(m)); if (!o.road) for (let m = -8; m > -40; m -= 4) P.push(street(m)); return P.filter(p => p && Math.hypot(p.x - c.pos.x, p.z - c.pos.z) > FREE.step * 1.5);
}
function place(o, n) {
    const Q = places(o, n); return Q.find(clear) || ctx.unstuck && ctx.unstuck.spot("car") || Q[0] || null;
}
function free(o) {
    const c = ctx.car, T = ctx.traffic, p0 = { x: c.pos.x, z: c.pos.z }, same = N.at && ctx.time - N.at.t < FREE.again && Math.hypot(p0.x - N.at.x, p0.z - N.at.z) < FREE.near + N.n * FREE.on; N.n = same ? N.n + 1 : 1; N.at = { ...p0, t: ctx.time }; N.t = N.wt = N.r = N.rock = N.push = N.out = 0; N.out_ = null; N.way_.length = N.lawn = 0;
    // (first whoever stands around her, or the place beside him wouldn't be free)
    const goes = q => { for (const k of T ? [...T.cars] : []) if (Math.hypot(k.x - q.x, k.z - q.z) < FREE.round && (k.hit || k.speed < 2 || q !== p0)) T.remove(k); };
    const go = () => { goes(p0); const to = place(o, N.n); LOG.push({ beat: o.beat, x: p0.x, z: p0.z, t: ctx.time, n: N.n, to: to && [to.x, to.z] }); if (!to) return; goes(to); c.place(to.x, to.z, to.h); c.vx = Math.sin(to.h) * FREE.roll; c.vz = Math.cos(to.h) * FREE.roll; c.vF = FREE.roll; c.pitch = c.roll = 0; if (c.syncObject) c.syncObject(); if (ctx.cam) ctx.cam.snap(); N.x = N.wx = c.pos.x; N.z = N.wz = c.pos.z; rest(FREE.lends); };
    if (ctx.dissolve) ctx.dissolve(go); else go();
}
