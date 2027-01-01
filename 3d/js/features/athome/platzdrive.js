// features/athome/platzdrive.js — THE GRAY CAR (season 2, chapter 4: 4.2; docs/next/home/platz.md), place "platzdrive": the town's own Midwood in the afternoon, Lulu at the wheel, Platz beside her with a notebook. By itself: storymode.html?storymode=1&try=platz
// She doesn't say how she likes it. What's right is platzjudge.js; here is the street that goes into it, and Platz, who comes out. Gas, brake and wheel are the player's; whoever steers a little toward a corner early has the blinker on, and one hears it: the car stays in its lane and goes round there.
// Nobody at the wheel: the car does it the way she likes it, all by itself. Whoever stands there with no reason, or drives round in circles: Platz has one finger on the wheel until the thumbs let go.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import * as HUD from "../../hud.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import * as FOLK from "../fivemin/people.js";
import { lulu } from "../fivemin/neighbors.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { platzDoes } from "../fivemin/platzacts.js";
import { readyCar } from "../fivemin/platzcar.js";
import { Homeward } from "../fivemin/homeward.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import { PL, LANE, STOP, streetCoords, nodeAhead, nodeAlong, cutAt, stopsAt, otherAt, blocked, toLocal } from "../town/plan.js";
import { OnWheels } from "./graywheel.js";
import { Judge } from "./platzjudge.js";
import { WS } from "../life/wind.js";
import { know } from "../fivemin/know.js";
import { leaves } from "./platzlines.js";
NEEDS.platzdrive = ["light-clunk", "engine-idle", "sleeve", "paper-on"];
/** from: [street, along, across, speed, direction] · time: a quarter past four · loop: round these blocks, as long as she has no other idea · nose: from the car's middle to its bumper · nice, slow: the car by itself: m/s, m/s² · wait: a real stop · idle: thumbs off for so long, and it drives itself · cut: a look at her through the windshield: s, and only with so much straight street ahead · patient: how long such a look waits for its street · tick: the blinker, s · glass: that look: from over the hood and down, or one sees neither pen nor notebook: [at, to, how wide], in the car's own meters, upright and lying down · first: before they drive, both of them and the kettle */
export const PD = { clock: [4, 9], from: ["Avenue K", 20, 1.75, 0, 1], time: 0.30, loop: [["E 34th St", 96], ["Avenue L", 45], ["E 15th St", 96], ["Avenue K", 45]], nose: 1.7, nice: 10.5, slow: 2.1, wait: 1.35, idle: 3.2, cut: 1.35, room: 30, patient: 14, tick: 0.36, near: 0.27, glass: [[[-0.20, 1.60, 1.30], [-0.31, 1.00, 0.05], 47], [[-0.10, 1.58, 1.32], [-0.18, 1.00, 0.05], 37]], first: [[[0, 1.56, 1.42], [0.02, 0.92, -0.15], 58], [[0, 1.50, 1.45], [0.02, 0.98, -0.10], 40]] };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), V3 = THREE.Vector3;
/** Nobody at the wheel: then there's longer between two steps, and in the middle of it one looks in once, and she looks round: after this one over to Lulu, after that one out at the street going by (the car's own meters). after: so long after the step, room: with so much straight street ahead, or while they stand at a stop sign, secs: how long one looks in, off: so long of it she looks there */
const ROUND = { after: 3.8, room: 16, secs: 2.1, off: 1.5, 2: null, 4: [-2.6, 1.15, 1.9] };
let N = null; export const now = () => N;
export const need = () => Promise.all([ctx.town.load("midwood"), FOLK.ready("lulu"), readyPlatz("all"), readyCar(), void load("platzdrive")]);
/** What each step looks like: act: Platz does it · pose, feel: how she is from then on */
const SHOWS = [{ pose: "carwrite", feel: "write" }, { pose: "carthink", feel: "level", film: true }, { act: "shuts", pose: "carbook", feel: "level" }, { act: "cap", pose: "carbook", feel: "content", film: true }, { act: "rests", o: { eyes: false }, pose: "back", feel: "content" }, { pose: "back", feel: "shut", film: true }];
class Drive {
    constructor(W, o) {
        this.o = o; const a = ctx.atmos.debug; a.time(PD.time); a.weather("clear", 1); a.settle(); W.night = false; const D = ctx.town.debug, home = ctx.town.home, pl = ctx.town.placement("midwood", home.exitS); ctx.town.warp({ town: "midwood", exitS: home.exitS, at: { x: pl.x, z: pl.z, h: 0 }, speed: 0, quiet: true });
        const T = this.town = D.S.T; D.place(...PD.from); if (ctx.cam) ctx.cam.snap(); T.coinMesh.visible = false; for (const c of T.coins) c.taken = true; if (ctx.foot) ctx.foot.stay = true; ctx.atmos.headlights(0);
        this.L = lulu(); this.p = platz(); this.D = platzDoes(this.p); this.G = new OnWheels(this.L, this.p); this.M = mouth(); this.J = new Judge(); this.t = 0; this.film = 0; this.at = 0; this.busy = 0; this.i = 0; this.home = new Homeward(...PD.loop[0]); this.off = 9; this.steers = 0; this.want = null; this.blink = 0; this.beat = 0; this.stood = 0; this.passed = null; this.yaw = 0; this.bump = false; this.ev = [];
        const s = this.p.def.poses.carthink; this.p.def.poses.onefinger = { ...s, L: { ...s.L, h: [0.330, 0.640, 0.400], e: [0.8, -0.8, -0.2], f: [0.55, 0.25, 0.8], p: [-0.2, -1, 0.2], g: 0.86, ix: 0.02, th: 0.55 } }; this.p.holds({ book: "open", pen: "open" }); this.is(0, 0); this.v = new V3(); this.q = new V3(); this.hn = ctx.car.h; this.begins(); this.G.car.clock(...PD.clock);
        const D_ = this.D; D_.on = w => { if (w === "cap") know("capped", true); if (w === "cap") this.M.play("light-clunk", { vol: 0.34, rate: 2.3 }); if (w === "book") this.M.play("paper-on", { vol: 0.2, rate: 0.8 }); };
    }
    /** Lulu gets comfortable: an arm on the kettle. And the kettle stands three centimeters further over */
    begins() {
        const L = this.L, d = L.def.poses.platzdrive, D = this.D, at = (sec, fn) => this.first.push([sec, fn]); this.first = []; if (this.o.from === "road") { this.on = true; this.G.things.book.visible = false; return; } this.on = false; L.def.poses.onkettle = { ...d, live: null, chest: [0.02, -0.48, -0.06], head: [-0.06, 0.40, 0.04], R: { h: [-0.285, 0.500, -0.430], e: [-0.6, 0.5, -0.4], f: [-0.1, -0.35, -0.9], p: [0, -1, 0.2], g: 0.25 }, L: { h: [0.10, 0.455, 0.290], e: [1, -0.2, -0.6], f: [-0.5, 0, 0.8], p: [-0.1, -1, 0], g: 0.25 } };
        L.pose("onkettle", 0); L.feel("smile"); this.p.pose("carbook", 0); at(1.0, () => { this.p.holds({ book: 0, pen: 0 }); void D.does("kettle", { kettle: this.G.things.kettle }); }); at(1.8, () => L.look(this.p.B.head)); at(2.35, () => { L.pose("platzdrive", 0.45); L.feel("doubt"); }); at(4.0, () => { L.look(null); L.feel("calm"); D.free(); this.p.holds({ book: "open", pen: "open" }); this.G.things.book.visible = false; this.is(0, 0); }); at(4.05, () => { this.on = true; });
    }
    is(k, secs = 0.4) { const s = SHOWS[k]; this.p.pose(s.pose, secs); this.p.feel(s.feel); }
    /** the street she's in, the crossing ahead, whoever's in front */
    sees(dt) {
        const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, {}), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}), fx = n.x - p.x, fz = n.z - p.z, k = {}; let st = null, best = 1e9; for (const s of PL.STREETS) { streetCoords(s, p.x, p.z, k); const off = Math.max(0, s.a0 - k.along, k.along - s.a1) + Math.abs(k.d) + Math.abs(fx * s.uz - fz * s.ux) * 7; if (off < best) { best = off; st = s; } }
        const S = this.S = this.S || {}; streetCoords(st, p.x, p.z, k); const dir = fx * st.ux + fz * st.uz < 0 ? -1 : 1, node = nodeAhead(st, k.along + dir * 2, dir); Object.assign(S, { st, dir, node, along: k.along, d: k.d, fx, fz, square: Math.abs(fx * st.uz - fz * st.ux), far: node ? (cutAt(st, node, dir, dir * LANE, STOP) - k.along) * dir - PD.nose : 1e9, stops: !!node && stopsAt(st, node) });
        let gap = null; for (const o of ctx.traffic.cars) { const q = o.obj && o.obj.position; if (!q) continue; const dx = q.x - c.pos.x, dz = q.z - c.pos.z, f = dx * Math.sin(c.h) + dz * Math.cos(c.h), r = Math.abs(dx * Math.cos(c.h) - dz * Math.sin(c.h)); if (f > 0 && f < 45 && r < 1.3 + f * 0.02) { const g = f - PD.nose - ((o.spec && o.spec.len) || 4.8) / 2; if (gap === null || g < gap) gap = Math.max(0, g); } } S.gap = gap;
        const yaw = Math.atan2(Math.sin(c.h - this.hn), Math.cos(c.h - this.hn)); this.hn = c.h; S.rate = dt > 0 ? yaw / dt : 0; S.side = Math.abs(S.rate * c.vF); this.yaw = S.square < 0.12 ? 0 : this.yaw + yaw; S.in = S.square > 0.17 && c.speed > 1; return S;
    }
    /** to a side, at the next crossing: -1 right, 1 left. Is there a street, and may one? */
    way(S, side) { const n = S.node; if (!n) return null; const cs = otherAt(n, S.st.id), rx = -S.fz, rz = S.fx, d = (cs.ux * rx + cs.uz * rz) * -side > 0 ? 1 : -1; if (blocked(cs.id, d, n)) return null; const a = nodeAlong(cs, n) + d * 48; return a > cs.a0 + 4 && a < cs.a1 - 4 ? { cs, along: a, n } : null; }
    next() { const S = this.S; let i = this.i; if (S) { const k = PD.loop.findIndex(([n]) => n === S.st.name); i = k < 0 ? 0 : (k + 1) % PD.loop.length; } this.i = i; this.home = new Homeward(...PD.loop[i]); }
    /** the way she likes it */
    nice(ctl, dt) {
        const S = this.S, c = ctx.car; let v = PD.nice; if (S.stops && S.node !== this.passed && S.far < 60) { const l = S.far - 0.6; v = Math.min(v, l > 0 ? Math.sqrt(2 * PD.slow * l) : 0); if (S.far < 2.2 && c.speed < 0.4 || S.far < 0.5) { this.stood += dt; v = 0; if (this.stood > PD.wait) { this.stood = 0; this.passed = S.node; } } } if (S.gap !== null) v = Math.min(v, Math.max(0, (S.gap - 4) * 0.55));
        this.home.drive(ctl, dt, Math.max(v, 0.01)); if (v < 0.35) Object.assign(ctl, { throttle: 0, brake: 1, hold: true }); else if (c.speed > v + 0.3) { ctl.throttle = 0; ctl.brake = Math.max(ctl.brake, cl((c.speed - v) * 0.35, 0.12, 0.7)); } const n = this.home.next(); this.auto = n && n.far < 30 ? (n.right ? -1 : 1) : 0;
    }
    controls(ctl, dt) {
        const c = ctx.car, S = this.sees(dt); if (!this.on) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); return; } const s = ctl.steer || 0, a = Math.abs(s), hands = a > 0.1 || ctl.throttle > 0.05 || ctl.brake > 0.05; ctl.boost = false; if (ctl.brake > 0.05 && c.vF < 0.4 && !(ctl.throttle > 0.05) && !(S.gap !== null && S.gap < 2.5) && !(this.t - (this.hurt ?? -9) < 4)) Object.assign(ctl, { throttle: 0, hold: true }); this.thumb = { steer: s, gas: ctl.throttle, brake: ctl.brake }; this.off = hands ? 0 : this.off + dt; if (this.passed && S.node !== this.passed) this.passed = null; const L = this.home.line; if (L && L.end - this.home.s < 12 || this.home.there) this.next();
        if (this.J.held > 0) { this.same = this.same && hands; this.nice(ctl, dt); this.want = null; } else if (this.off > PD.idle || this.over) { this.nice(ctl, dt); this.want = null; }
        else {
            // early and gently toward a corner: the blinker, and the car keeps its lane until it's there
            this.auto = 0; const early = S.node && S.far > 3 && S.far < 34 && !S.in && c.vF > 0.5, was = this.want; this.steers = a > 0.1 ? this.steers + dt : 0; if (early && a > 0.1 && (a < 0.62 || this.steers < 0.3)) { const side = s > 0 ? -1 : 1; if (!was || was.side !== side) { const w = this.way(S, side); if (w) { this.want = { ...w, side }; this.home = new Homeward(w.cs.name, w.along); this.beat = 0; } } if (this.want && this.want.side === side) { ctl.steer = 0; } }
            const w = this.want; if (w && !S.in && (S.node !== w.n && Math.abs(this.yaw) < 0.1 || a > 0.75 && this.steers > 0.45 && Math.sign(s) === w.side)) this.want = null; if (this.home.steer(ctl, dt) && !this.want) { const n = this.home.next(); this.soon = n; }
        }
        this.blink = this.want ? this.want.side : this.auto || 0; this.brakes = ctl.brake > 0.1 && c.vF > 0.3;
    }
    /** what the one beside her makes of it */
    judges(dt) {
        const S = this.S, c = ctx.car, J = this.J, t = this.thumb || { steer: 0, gas: 0, brake: 0 }; if (!S || !this.on) return; const n = this.want ? { id: this.want.n.id, far: S.far, right: this.want.side < 0 } : this.home.line ? this.home.next() : null; const E = J.step(dt, { v: c.vF, side: S.side, stop: S.stops ? { id: S.node.id, far: S.far } : null, corner: n ? { id: n.id || 0, far: n.far, right: n.right } : null, in: S.in, blink: this.blink, gap: S.gap, hit: this.bump, steer: t.steer, gas: t.gas, brake: t.brake, same: this.same, self: this.off > PD.idle }); this.bump = false;
        for (const e of E) { this.ev.push([+J.t.toFixed(1), e, J.at]);  if (e === "write") this.writes(); if (e === "hold") { this.held = true; void this.D.does("grips"); } if (e === "let") { this.held = false; this.D.free(); this.is(this.at); } if (e === "finger") { this.same = true; this.finger = true; this.took = this.t; if (!this.held) this.p.pose("onefinger", 0.5); } if (e === "yours") { this.finger = false; if (!this.held) this.is(this.at); } if (e === "done") this.over = this.t; }
        const clear = S.far > PD.room && S.square < 0.06 && Math.abs(S.side) < 0.8 && !this.want && (S.gap === null || S.gap > 14); if (this.at < J.at && !this.held && (!this.finger || this.t - this.took > 2.5) && this.busy <= 0) { const k = this.at + 1; this.wait = (this.wait || 0) + dt; if (!SHOWS[k].film || clear || this.wait > PD.patient || J.at > k + 1 && this.wait > 7) { this.wait = 0; this.at = k; this.shows(k, SHOWS[k].film && clear); } }          // (one after the other; what's shown through the windshield waits for a straight piece of street)
        if (this.at !== this.rounds_) { this.rounds_ = this.at; this.since = 0; } else this.since += dt; if (ROUND[this.at] !== undefined && this.since > ROUND.after && this.off > PD.idle && !this.over && !this.held && !this.finger && this.busy <= 0 && this.film <= 0 && this.at === J.at && (S.far > ROUND.room && S.square < 0.1 && !S.in || this.stood > 0.1) && !(this.round_ || (this.round_ = [])).includes(this.at)) { this.round_.push(this.at); const q = ROUND[this.at]; this.film = ROUND.secs; this.turns = 0.35; this.turns_ = q; }
        if (this.turns > 0 && (this.turns -= dt) <= 0) { const q = this.turns_; this.p.look(q ? this.G.car.obj.localToWorld(new V3(...q)) : this.L.B.head); this.looks = ROUND.off; }          // (first one sees her as she is, then she looks)
        if (this.over && !this.ended && (this.at >= J.at && this.busy <= 0 && this.film <= 0 || this.t - this.over > 14)) this.ends();          // (the last look at her first)
        if (this.busy > 0 && (this.busy -= dt) <= 0 && !this.held) this.is(this.at);
    }
    shows(k, film) { const s = SHOWS[k]; this.shown = this.shown || []; this.shown.push([k, film]); if (film) this.film = PD.cut + (s.act ? 0.75 : k === 5 ? 1.0 : 0)          /* (her eyes shut: longest) */; if (s.act) { this.busy = s.act === "cap" ? 1.75 : 1.5; void this.D.does(s.act, s.o || {}); } else { this.is(k, 0.5); this.busy = 1; } }
    /** she writes it down. When the notebook's shut already, she only looks over */
    writes() { if (this.held || this.finger || this.busy > 0) return; if (this.at <= 1) { this.p.pose("carwrite", 0.25); this.p.feel("write"); this.busy = 1.9; } else { this.p.look(this.L.B.head); this.p.feel("level"); this.busy = 1.5; this.looks = 1.5; } }
    ends() { this.ended = true; leaves(this.o); }
    tick(dt) {
        this.t += dt; if (!this.on || this.ended) { thumbs.pedals(false); thumbs.stick("off"); } while (this.first.length && this.first[0][0] <= this.t) this.first.shift()[1](); WS.gustT = Math.max(WS.gustT, 20); const c = ctx.car, s = talk.speaking(); this.judges(dt); if (this.film > 0) this.film -= dt; if (this.looks > 0 && (this.looks -= dt) <= 0) this.p.look(null); if (this.blink) { this.beat -= dt; if (this.beat <= 0) { this.beat = PD.tick; this.tock = !this.tock; this.M.play("light-clunk", { vol: 0.30, rate: this.tock ? 2.0 : 1.65, take: 1 }); } }
        this.G.brakes = this.brakes; this.G.blink = this.blink; this.G.tick(dt); this.L.steer = -(c.steerVal || 0); this.L.update(dt, { sit: true, talk: s === "lulu" }); this.D.update(dt, { sit: true, talk: s === "platz" });
    }
    /** a small car: the lens is nearer and lower than behind her own. And three times it's in front of the windshield, for a second */
    look(cam) {
        const c = ctx.car, v = this.v; if (this.film > 0 || !this.on) { const o = this.G.car.obj, [a, b, f] = (this.on ? PD.glass : PD.first)[cam.aspect < 0.8 ? 0 : 1]; v.set(...a); o.localToWorld(v); const q = this.q.set(...b); o.localToWorld(q); cam.position.copy(v); cam.up.set(0, 1, 0); cam.lookAt(q); if (!this.fov) this.fov = cam.fov; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); return; }
        if (this.fov) { cam.fov = this.fov; this.fov = 0; cam.updateProjectionMatrix(); } if (ctx.cam.name === "Lulu's eyes") return;          /* (in the car already: graywheel.js › EYES) */ v.set(c.pos.x, c.pos.y + 0.9, c.pos.z); cam.position.lerp(v, PD.near); cam.updateMatrixWorld();
    }
    dispose() { this.G.free(); this.M.stop(); free("platzdrive"); for (const f of [this.L, this.p]) { f.obj.removeFromParent(); if (f.own) f.own.dispose(); } if (this.fov) { ctx.camera.fov = this.fov; ctx.camera.updateProjectionMatrix(); } if (ctx.foot) ctx.foot.stay = false; this.town.coinMesh.visible = true; ctx.car.showDriver(true); HUD.prompt(""); }
}
on("crash", () => { if (N) { N.bump = true; N.hurt = N.t; } });
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(cam || ctx.camera); }, 50);
export const PLACES = { platzdrive: { need, make(W) { N = new Drive(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls: (ctl, dt) => N && N.controls(ctl, dt || 1 / 60), dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
export const opens = (o = {}) => { make.o = { ...o, from: o.from || new URLSearchParams(location.search).get("from") }; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "platzdrive", mirel: "none" }); ctx.platzdrive = { get now() { return N; } }; }
