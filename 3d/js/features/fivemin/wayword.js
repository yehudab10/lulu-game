// features/fivemin/wayword.js — WHICH WAY, SAID BY WHOEVER IS IN THE CAR. One word before a corner, in time, and only what's true: it's reckoned every frame from where the car really stands, which way it looks and what the way from there is (homeward.js).
// The rule (every drive of the story): whoever steers finds the way BY STEERING. Doing nothing is the last net and never the quickest way.
//   const W = new Wayword({ home, who, first, stop, quiet })      in the scene, once
//     home   a Homeward, or () => one (a scene may change where it goes)          who    "mirel" | "lulu" (alone: she says it to herself); or () => one
//     first  seconds until the car goes by itself for somebody who has never touched the wheel here (as it always was in that scene)
//     stop   true: she's told where to stop, too                                  quiet  () => true: not now
//     before so many metres sooner than where the wheel would turn (a wide road, a scene that stops the car before it)
//     firstly { left: id }: the first time that's to be said, in a line of the scene's own
//   in controls(ctl, dt):   if (W.tick(ctl, dt)) return home.drive(ctl, dt);      true: nobody's hands on it any more, it goes by itself
//                           W.assist(ctl, dt);                                    the gas is hers, the wheel at rest. Never steered: it keeps to the whole way, corners and all. Has steered: it keeps her lane, and the corners are hers
//   W.point  { right, x, z } | null: where a hand may show it (world metres)      W.touched   W.log   W.say(kind): one word by hand ("left", "right", "straight", "missed", "wrong", "round", "stop")
// Not a nag: silence while it goes well, one "straight" a street, nothing over somebody else's line, never the same words twice running.
import { ctx } from "../../core/ctx.js";
import * as talk from "./talk.js";
import { PL, LANE, streetCoords, toLocal, wx, wz } from "../town/plan.js";
import { given } from "./lap.js";
import { Headway } from "./headway.js";
import { HW } from "./homeward.js";
import { SAYS } from "./waylines.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), { sqrt, abs, sin, cos, hypot } = Math;
/** lead: so many seconds before the wheel turns it's said, least: later than that is too late (s) · near, most: but between so many metres · gap: the same corner again (s), soon: another word after one (s), again: the same words again (s) · stale: a word that hasn't begun by then isn't said (s)
 *  hints: so long nobody's hand on anything, net: and then the car goes by itself (s; for whoever has steered in this scene) · lost: so long no nearer than ever: from then on the resting wheel takes the corners again (s) · away: so long going the wrong way (s) · stands: so long at a standstill with a hand on something (s) · corner: how fast a corner she's been told about may come (m/s) */
export const WW = { lead: 3.7, least: 0.9, near: 15, most: 46, gap: 8, soon: 1.6, again: 34, stale: 1.3, hints: [6, 13], net: 20, lost: 45, away: 2.4, stands: 2.5, corner: 5.8, slow: 2.4, end: 7.5, back: 3.5 };
const key = n => `${Math.round(n.x)}:${Math.round(n.z)}:${n.right}`;
const NEED = /^(left|right|tol|tor|round)$/, kindOr = { go: "straight", tol: "left", tor: "right" };
const _c = {}, _q = {};
/** The street she's in and how it lies ahead of her: { st, along, d: to the right of its middle as she looks, dir, left: metres to its end } or null (on somebody's lawn) */
export function under(p, turned = 0.6) {
    let best = null, bs = 15; for (const st of PL.STREETS) { streetCoords(st, p.x, p.z, _c); const f = p.fx * st.ux + p.fz * st.uz, dir = f < 0 ? -1 : 1, d = _c.d * dir; if (abs(f) < turned || _c.along < st.a0 - 6 || _c.along > st.a1 + 6) continue; const w = abs(_c.d) / (st.boulevard ? 2.6 : 1) + (1 - abs(f)) * 12; if (w < bs) { bs = w; best = { st, along: _c.along, d, dir, f: abs(f), left: dir > 0 ? st.a1 - _c.along : _c.along - st.a0 }; } }
    return best;
}
export class Wayword {
    constructor({ home, who = "mirel", first = 24, stop = false, quiet = null, firstly = {}, before = 0 }) {
        this.firstly = { ...firstly }; this.before = before;
        this.home_ = typeof home === "function" ? home : () => home; this.who_ = typeof who === "function" ? who : () => who; this.first = first; this.stop = stop; this.quiet = quiet || (() => false);
        this.t = 0; this.idle = 0; this.touched = false; this.net = false; this.log = []; this.used = {}; this.last = -99; this.lastId = ""; this.turned = false; this.turns = 0; this.at = null; this.point = null; this.cur = null; this.rest = this.k = 0; this.awayT = 0; this.hinted = 0; this.leg = 0; this.head = new Headway(); this.led = false; this.force = 0; this.rounds = 0; this.toldAt = {};
    }
    /** The way as it lies ahead: where she is, the crossings with what she does there, how far it still is. */
    see(dt) {
        const h = this.home_(), p = h.find(dt, !this.net); if (!p) return null; const L = h.line, W = h.way; if (L !== this.line_) { this.line_ = L; const at = v => L.rail.near(v.x, v.z).s; this.nodes = []; for (let i = 1; i < W.length - 1; i++) { const a = W[i - 1], v = W[i], b = W[i + 1], la = hypot(v.x - a.x, v.z - a.z), lb = hypot(b.x - v.x, b.z - v.z); if (la < 0.6 || lb < 0.6) continue; const t = L.turns.find(q => q[2] === v); this.nodes.push({ x: v.x, z: v.z, a: [(v.x - a.x) / la, (v.z - a.z) / la], b: [(b.x - v.x) / lb, (b.z - v.z) / lb], turn: !!t, right: t ? t[3] : null, s: t ? t[0] : at(v), out: t ? t[1] : at(v) }); } }
        const s = h.s, ahead = this.nodes.filter(n => s < n.out - 0.5), first = W[1] && { x: W[1].x - W[0].x, z: W[1].z - W[0].z }, l = first ? hypot(first.x, first.z) : 0; this.turns = ahead.filter(n => n.turn).length;
        return { p, s, ahead, left: L.end - s, away: ctx.car.vF < -0.5 ? Math.cos(L.rail.at(s, _q).h - p.h) > 0.3 : l > 6 && s < l && (first.x * p.fx + first.z * p.fz) / l < -0.3 };          // (backing up, she goes the other way than she looks)
    }
    /** One word. → was it said? */
    say(kind, o = {}) {
        const who = this.who_(), all = SAYS[who] || SAYS.lulu, list = all[kind] || all[kindOr[kind]]; if (!list || talk.speaking() || this.cur || this.quiet()) return false;
        const all_ = list.map(q => (Array.isArray(q) ? q : [q, null])).filter(([id, ok]) => id !== this.lastId && (!ok || ok(this))), fresh = all_.filter(([id]) => !(this.t - this.used[id] < WW.again)), may = fresh.length || !NEED.test(kind) ? fresh : all_; if (!may.length) return false;          // (what she needs to know is said again rather than not at all, only never twice running)
        const own = this.firstly[kind], id = own || may.reduce((a, b) => ((this.used[b[0]] ?? -1) < (this.used[a[0]] ?? -1) ? b : a))[0]; delete this.firstly[kind]; this.cur = { id, kind, t: 0, o, n: talk.log.length }; void talk.aside(id); return true;
    }
    /** What she's been told begins, or it's too late for it. */
    spoken(dt, v) {
        const c = this.cur; if (!c) return; c.t += dt; if (talk.log.length < c.n) c.n = 0;
        if (talk.log.indexOf(c.id, c.n) >= 0) { this.cur = null; this.used[c.id] = this.t; this.lastId = c.id; this.last = this.t; const n = c.o.node; this.log.push({ id: c.id, kind: c.kind, t: this.t, right: n && n.turn ? n.right : null, far: n ? n.s - this.s : null, v, x: this.p.x, z: this.p.z, fx: this.p.fx, fz: this.p.fz, node: n ? [n.x, n.z] : null, a: n && n.a, b: n && n.b, touched: this.touched }); if (n) { this.toldAt[key(n)] = this.t; if (n.turn) this.point = { right: n.right, x: wx(n.x + n.b[0] * 9, n.z + n.b[1] * 9), z: wz(n.x + n.b[0] * 9, n.z + n.b[1] * 9), t: this.t }; } if (c.kind === "straight") this.leg = 1; }
        else if (c.t > WW.stale || c.o.node && c.o.node.s - this.s < (this.stands > 0 ? -15 : 0.5)) { talk.drop(c.id); this.cur = null; }
    }
    /** Mirel beside her points, as long as it counts: only from where she sits with nothing else to do. */
    shows(m) { if (!m || !m.cur) return; const to = this.point ? (this.point.right ? "wayR" : "wayL") : ""; if (to) { if (m.cur.name === "sit") { m.pose(to, 0.28); this.arm = to; } } else if (this.arm) { if (m.cur.name === this.arm) m.pose("sit", 0.4); this.arm = ""; } }
    /** Every frame, before anything else has its hands on the wheel. → true: nobody's hands on it for so long that it goes by itself. */
    tick(ctl, dt) {
        const c = ctx.car, v = c.speed, wheel = abs(ctl.steer) > 0.1, hands = wheel || ctl.throttle > 0.05 || ctl.brake > 0.05; this.t += dt; if (this.point && this.t - this.point.t > 3.6) this.point = null;
        if (hands) { this.idle = 0; this.hinted = 0; if (this.net) { this.net = false; this.home_().off(); } } else this.idle += dt; if (wheel) { this.touched = true; this.force += dt * abs(ctl.steer); if (this.led && this.force > 0.5) { this.led = false; this.head.clear(); } } else this.force = 0;
        const g = this.see(dt); if (!g) return this.net; const { p, ahead } = g; this.p = p; this.s = g.s; this.spoken(dt, v);
        if (given() || this.idle > (this.touched ? Math.max(WW.net, this.first) : this.first)) this.net = true;
        if (this.head.tick(dt, g.left) > WW.lost && !this.led) this.led = true;
        const next = ahead[0], far = next ? next.s - g.s : 1e9, lead = cl(v * WW.lead, WW.near, WW.most), since = this.t - this.last, turn = () => !!next && next.turn && c.vF > -0.5 && (this.stands > WW.stands ? far < 30 && (far > -3 || far > -14 && p.fx * next.b[0] + p.fz * next.b[1] < 0.7) && !(this.t - this.toldAt[key(next)] < WW.gap) : v > 1.2 && far - this.before < lead && far - this.before > Math.max(2.5, v * WW.least) && !(this.t - this.toldAt[key(next)] < WW.gap * 3)) && since > WW.soon && this.say(next.right ? "right" : "left", { node: next });
        if (this.net) { this.at = this.owes = null; this.awayT = 0; if (!this.cur && !talk.speaking()) turn(); return true; }          // (she says it to a car that knows, too: so one sees that her word and the road are the same)
        this.stands = v < 0.8 && hands ? (this.stands || 0) + dt : 0; this.crossing(p, next, v);          // (she stands there with her foot on the gas: which way, once more)
        if (this.cur || talk.speaking()) return false;
        // going the other way: no crossing helps before she has turned round
        this.awayT = g.away && (v > 1.5 || this.stands > 0) ? this.awayT + dt : 0;          // (also where the street ends, and she stands there with her foot on the gas)
        if (this.awayT > WW.away && since > WW.gap * (1 + Math.min(3, this.rounds))) { if (this.say("round")) { this.rounds++; this.leg = 0; } return false; } if (g.away) return false; if (v > 1.5) this.rounds = 0;          // (whoever goes on with it is told less and less often)
        if (this.owes) { const w = this.owes; if (this.t - w.t > 5) this.owes = null; else if (since > WW.soon && this.say(w.kind)) { this.owes = null; return false; } }
        if (turn()) return false; if (next && !next.turn && v > 1.2 && c.vF > 0 && !this.leg && far < lead + 6 && far > 4 && since > WW.gap && g.left > 45) { this.say("straight", { node: next }); return false; }
        if (this.stop && !next && v > 1 && !this.stopped && g.left < Math.max(12, v * WW.lead) && g.left > 3 && since > WW.soon && this.say("stop")) this.stopped = true;
        // nobody does anything: a word, and another one
        if (this.hinted < WW.hints.length && this.idle > WW.hints[this.hinted] && (this.touched || this.idle < this.first - 3) && since > WW.gap) { if (this.say(next && next.turn && far < 90 ? (next.right ? "tor" : "tol") : "go", { node: next || null })) this.hinted++; }
        return false;
    }
    /** What she did at the crossing: the way on, or something else. */
    crossing(p, next, v) {
        const near = n => hypot(p.x - n.x, p.z - n.z); if (!this.at) { if (next && near(next) < 21) this.at = { n: next, min: 99 }; return; }
        const { n } = this.at, d = near(n), dx = p.x - n.x, dz = p.z - n.z; this.at.min = Math.min(this.at.min, d); if (d < 14 || d < this.at.min + 5) return;
        const way = [[n.b, "ok"], [n.a, n.turn ? "missed" : "ok"], [[-n.b[0], -n.b[1]], n.turn ? "missed" : "back"], [[-n.a[0], -n.a[1]], "back"], ...(n.turn ? [] : [[[-n.a[1], n.a[0]], "wrong"], [[n.a[1], -n.a[0]], "wrong"]])]; let best = -1, what = "";
        for (const [q, w] of way) { const f = q[0] * p.fx + q[1] * p.fz, o = (q[0] * dx + q[1] * dz) / d; if (f > 0.72 && o > 0.45 && f + o > best) { best = f + o; what = w; } } if (!what) { if (d > 40) this.at = null; return; }
        this.at = null; this.log.push({ kind: "at", what, t: this.t, node: [n.x, n.z], right: n.right, told: this.t - this.toldAt[key(n)] < 30 }); if (what === "ok") { if (n.turn) { this.turned = true; this.leg = 0; } return; } this.turned = false; if (what === "back") return; this.leg = 0;
        if (what === "wrong" || this.t - this.toldAt[key(n)] < 30) this.owes = { kind: what, t: this.t };          // (she was never told: then it's nobody's fault, and the next word is the next corner)
    }
    /** The gas is hers and nobody holds the wheel. */
    assist(ctl, dt) {
        if (ctx.car.vF < -WW.back) ctl.brake = 0;          // (nobody backs down a dark street as fast as that; and it's less far to come back)
        const h = this.home_(); if (!this.touched || this.led) { h.steer(ctl, dt); return; }
        const c = ctx.car, p = this.p; if (!p) return; if (abs(ctl.steer) > 0.1) { this.rest = this.k = 0; this.lane = null; return; } this.rest += dt; if (this.rest < HW.rest || ctl.hold || c.vF < -0.3 || c.speed < 0.3 && ctl.throttle < 0.05) { this.k = 0; return; } const r = under(p); if (!r) { this.k = 0; h.steer(ctl, dt); this.slower(ctl, 6); return; }          // (off every street: back to one)
        if (!this.lane || this.lane.st !== r.st || this.lane.dir !== r.dir) { const two = r.st.lanes > 1, b = !!r.st.boulevard; this.lane = { st: r.st, dir: r.dir, want: b && abs(r.d) > 11 ? 16.5 * Math.sign(r.d) : two && r.d > 3.6 ? 5.2 : LANE }; }
        this.k = Math.min(1, this.k + dt / HW.soft); const { st, dir } = r, a = Math.asin(cl(-st.uz * dir * p.fx + st.ux * dir * p.fz, -1, 1)); const off = this.lane.want - r.d, most = cl(0.5 + (abs(off) - 3) * 0.12, 0.5, 0.9); ctl.steer = cl((cl(off * 0.16, -most, most) - a) * 2.4, -1, 1) * this.k;          // (far off the lane, on somebody's lawn: back to it by the shortest way)
        ctl.fine = false; ctl.analog = true; ctl.pull = 0; ctl.boost = false; if (abs(off) > 3.2 || abs(a) > 0.7) this.slower(ctl, WW.corner);
        // (a corner she's been told about comes no faster than it can be taken; and where the street ends the car stops, not in somebody's garden)
        const n = this.nodes.find(q => q.turn && this.s < q.out), far = n && this.t - this.toldAt[key(n)] < 30 ? n.s - this.s : -1; if (far > 0 && far < 50) this.slower(ctl, sqrt(WW.corner ** 2 + 2 * WW.slow * Math.max(0, far - 3))); if (r.left < 60) { const v = sqrt(2 * WW.slow * Math.max(0, r.left - WW.end)); this.slower(ctl, v); if (v < 0.6 && c.speed < 0.8) { ctl.throttle = 0; ctl.brake = 1; ctl.hold = true; } }
    }
    slower(ctl, v) { const k = ctx.car.vF - v; if (k > -0.4) ctl.throttle *= cl((0.4 - k) / 0.8); if (k > 0.4) ctl.brake = Math.max(ctl.brake, cl(k * 0.25, 0, 0.6)); }
}
