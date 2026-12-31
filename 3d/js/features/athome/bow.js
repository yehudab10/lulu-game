// features/athome/bow.js — 6.3 THE BOW (chapter 6, docs/next/home/yourturn.md): THE HAND ALONE, GRAY. storymode.html?storymode=1&athome=bow · &quick=1: it's off the table already. No window that answers yet, nobody in the room.
// THE HANDS   finger: take the ribbon wherever, it comes; an end over, the middle down, and pull (ribbon.js: any order) · stick: left, right (the ends), down (the middle), and again a side (pull) · the button: whatever comes next · nothing at all: Lulu does it, in eight seconds or so.
// A tap on a bow that's tied: it comes undone and lies there as before (only here on the trial page).
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { hammering } from "../fivemin/lap.js";
import { needEmpty, fullroom, TOP } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { windowView } from "./answers.js";
import * as PLAN from "./boardplan.js";
import { Scene, V3, cl, lerp, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Hand } from "./hand.js";
import { Tie, N, HALF_N } from "./ribbon.js";
import { ribbonLook } from "./ribbonlook.js";
import { bigBow } from "./bigbow.js";
import { bowFolk } from "./bowfolk.js";
import "./turnlines.js";
import { needUpstairs } from "../fivemin/upstairs.js";
import { tone, noise } from "./sound.js";
import * as talk from "../fivemin/talk.js";
export const need = () => Promise.all([needEmpty(), needUpstairs("lulu")]);
export const open = async (o = {}) => { await need(); return new Bow(o); };
/** where the lens is while she ties (on one line with the bow on the table and the middle of the window) · win: it's tight, and she's drawn toward the window · the third one, talk, is made when it's needed: as near as it takes to see who's standing which way up */
export const LENS = { tie: { up: [0.14, 1.90, 2.12, -0.105, 1.16, -0.06, 60], wide: [0.10, 1.31, 1.45, 0.01, 0.93, 0.58, 58] }, win: { up: [-0.12, 1.80, 0.92, -0.42, 1.60, -2.75, 50], wide: [0.34, 1.48, 1.42, 0.02, 1.56, -2.75, 43] } };
/** where the bus stop stands and where Bubbe's bench is, in the street's meters: the stop at the left edge, whole; the bench under the right loop */
export const PLACES = { up: { stop: [-1.9, -6.6], bench: [1.75, -14.6] }, wide: { stop: [-3.4, -8.0], bench: [2.3, -14.6] } };
/** THE SECONDS, from the jerk on: she's drawn to the window, slowly · nearer, to the people · "Good evening!" · a breath between the two · how long both only water */
export const AFTER = { near: 2.2, talk: 5.2, breath: 0.5, water: 1.0 };
const ARROWS = [[-1, 0, "left"], [1, 0, "right"], [0, -1, "up"], [0, 1, "down"]];
export class Bow extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.said_ = []; this.far = 0; this.jolt = 0; this.builds(isWide()); this.T = new Tie({ on: (n, a) => this.happens(n, a) }); this.K = ribbonLook({ low }); this.K.obj.position.y = 0.012; this.u.board.add(this.K.obj); this.W = bigBow(this.V, { wide: isWide(), low }); this.Y = bowFolk(this.W, { low }); this.hop = 9; if (o.quick) { this.T.off(); this.T.u = 1; for (let i = 0; i < 60; i++) { this.T.idle = 0; this.T.update(1 / 30); } }
        const h = this.hand_ = new Hand({ size: 1.02, sleeve: 1.3, thin: 0.8 }); h.grip = { g: 0.34, ix: 0.40, th: 0.62 }; s.add(h.g); this.at = new V3(0.62, TOP + 0.16, 1.32); this.SHOTS = { ...LENS }; this.use(s, null); this.cut("tie"); this.finger(); this.spot = () => this.next(); this.step_ = 0;
    }
    builds(wide) {
        this.u = fullroom({ wide, people: false }); this.room.add(this.u.obj); this.u.lights(this.room); this.u.scene("empty"); this.u.dummies(false); this.B = bigBoard({ wide, low: this.low, light: true, loose: true }); this.B.flag(PLAN.RIBBON.x[0] + 0.02, true); this.V = windowView({ wide, low: this.low, loose: true, places: PLACES[wide ? "wide" : "up"] }); this.V.hour(17.5); this.V.update(0.05); this.u.board.add(this.B.obj); this.u.view.add(this.V.obj); this.u.update(1 / 30);          // (5.9 left the bus stop somewhere on its track; the bow needs the middle)
    }
    // ── what one hears and feels
    happens(n, a) {
        this.said_.push(n); const heavy = (f, v = 0.2) => { tone(f, 0.16, "sine", v, f * 0.55); noise(0.05, v, 700); };
        if (n === "off") { noise(0.10, 0.18, 1800); rumble(0.3, 0.2, 60); } if (n === "pop") { tone(300 + a * 42, 0.05, "sine", 0.09, 520 + a * 42); noise(0.012, 0.10, 2600); rumble(0.12, 0.08, 14); } if (n === "take") { noise(0.03, 0.07, 1500); tone(430, 0.05, "sine", 0.04, 520); } if (n === "cross") { noise(0.09, 0.14, 1100); tone(392, 0.12, "triangle", 0.09, 440); rumble(0.25, 0.15, 40); this.jolt = 0.4; }
        if (n === "loop") { noise(0.12, 0.12, 900); tone(440, 0.09, "triangle", 0.08, 587); tone(587, 0.14, "triangle", 0.09, 784, 0.09); rumble(0.25, 0.2, 60); this.jolt = 0.4; } if (n === "taut") { tone(150 + 60 * a, 0.45, "triangle", 0.10, 140 + 60 * a); this.T.trembles(1); } if (n === "tight") { noise(0.10 + 0.10 * (1 - a), 0.24, 2400 - 900 * a); tone(260, 0.12, "sawtooth", 0.03, 700 + 500 * a); heavy(120 + 60 * a, 0.24); tone(784, 0.5, "triangle", 0.05, 0, 0.12); tone(1175, 0.6, "triangle", 0.04, 0, 0.20); rumble(0.7, 0.6, 120); this.jolt = 1; this.hop = 0; this.since = 0; this.go(() => this.after()); }
    }
    /** where one sees both who are talking, one above the other, as large as it goes: with her head out of the window, nearly */
    near() { const Y = this.Y, a = Y.at(0, new V3()), b = Y.at(2, new V3()), W = isWide(), m = a.clone().add(b).multiplyScalar(0.5), eye = new V3(m.x - 0.30, 1.72, -0.30), d = eye.distanceTo(m), high = Math.abs(a.y - b.y) + (W ? 0.62 : 1.25), fov = 2 * Math.atan(high / 2 / d) * 180 / Math.PI; m.y += W ? -0.02 : 0.02; const o = this.V.obj; o.updateWorldMatrix(true, false); o.localToWorld(eye); o.localToWorld(m); return [...eye.toArray(), ...m.toArray(), fov]; }
    /** WHAT COMES AFTER: it goes by itself; whoever taps changes nothing. A new bow (this.run) ends the old one's evening */
    async after() {
        const run = this.run = (this.run || 0) + 1, on = () => this.run === run && !this.gone, T0 = this.t, till = s => this.when(() => !on() || this.t - T0 >= s); this.done = false; this.beat = "silence"; this.Y.play(0).eyes(0); this.cut("win", 2.0); void till(0.5).then(() => { if (on()) { tone(74, 0.7, "sine", 0.22, 40); noise(0.3, 0.07, 260); this.W.sheds(16); } });
        await till(AFTER.near); if (!on()) return; { const P = this.near(); this.SHOTS.talk = { up: P, wide: P }; } this.cut("talk", 2.2); await till(AFTER.talk - 0.6); if (!on()) return; this.Y.eyes(1); await till(AFTER.talk); if (!on()) return; this.beat = "talk";
        this.Y.says(0); await this.say("goodevening6"); this.Y.says(-1); if (!on()) return; await this.wait(AFTER.breath); if (!on()) return; this.Y.says(2); await this.say("youare6"); this.Y.says(-1); if (!on()) return; this.beat = "water"; await this.wait(AFTER.water); if (!on()) return; this.beat = "end"; this.done = true;
    }
    // ── a finger
    on_(x, y) { const R = this.ray(x, y), t = (TOP + 0.05 - R.origin.y) / R.direction.y; return t > 0 && t < 9 ? [R.origin.x + R.direction.x * t, R.origin.z + R.direction.z * t] : [R.origin.x + R.direction.x * 9, R.origin.z - 4]; }
    /** how far the ribbon is from there, in pixels */
    miss(x, y) { let d = 1e9; for (const f of this.K.F) { const q = this.px(this.K.obj.localToWorld(_a.copy(f.p))); d = Math.min(d, Math.hypot(q[0] - x, q[1] - y)); } return d; }
    finger() {
        const el = document.getElementById("scene"); let id = null; const down = e => { if (id != null || this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; this.idle = 0; if (hammering(true)) return; if (this.T.tied) { if (this.done) this.again = true; return; } if (this.miss(e.clientX, e.clientY) > 96) return void this.T.flick("press"); id = e.pointerId; this.x = e.clientX; this.y = e.clientY; { const o = this.K.obj, a = this.px(o.localToWorld(_a.set(-0.3, 0, 0.8))), b = this.px(o.localToWorld(_a.set(0.3, 0, 0.8))); this.T.pace = 455 / (Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.6 * 390 / Math.min(innerWidth, innerHeight)); } if (!this.T.grab(...this.on_(e.clientX, e.clientY))) id = null; }, move = e => { if (id !== e.pointerId) return; this.idle = 0; this.T.drag(...this.on_(e.clientX, e.clientY)); const d = Math.hypot(e.clientX - this.x, e.clientY - this.y); this.x = e.clientX; this.y = e.clientY; if ((this.far += d) > 34) { this.far = 0; noise(0.03, Math.min(0.09, 0.02 + d * 0.003), 1000 + Math.random() * 700); } }, up = e => { if (id !== e.pointerId) return; id = null; this.T.drop(); }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    /** the place the next step begins at: an end, the middle, an ear */
    node() { const T = this.T; return T.U < 1 ? HALF_N : T.C < 1 ? N - 1 : T.M < 1 ? HALF_N : T.tied ? -1 : HALF_N + 13; }
    next() { const i = this.node(); return this.K.obj.localToWorld(_b.copy(this.K.F[Math.max(0, i)].p)); }
    every(dt, use) {
        const T = this.T, x = input.moveX || 0, y = input.moveY || 0, l = Math.hypot(x, y); if (l < 0.25) this.rest = true; else if (l > 0.55 && this.rest) { this.rest = false; if (!T.tied) T.flick(ARROWS.reduce((a, b) => (b[0] * x + b[1] * y > a[0] * x + a[1] * y ? b : a))[2]); } if (use && !hammering()) { if (T.tied) this.again = !!this.done; else T.flick("press"); } if (T.tied) this.since += dt;
        if (this.again) { this.again = false; Object.assign(T, { C: 0, M: 0, T: 0, tied: false, taut: false, pulled: 0, tries: 0, idle: 0, crooked: 0 }); this.run = (this.run || 0) + 1; this.done = false; this.beat = ""; this.Y.play(-1).says(-1); talk.hush(); this.cut("tie", 0.6); noise(0.25, 0.12, 900); tone(520, 0.2, "triangle", 0.06, 300); }
        // (nobody's touched it for a while: the end one could take lifts a little, as if there were a draft)
        if (!T.hold && !T.tied && T.idle > 1.4) { const k = Math.sin((T.idle - 1.4) * 7) * Math.min(1, T.idle - 1.4), i = this.node(); for (let j = -6; j <= 6; j++) { const p = T.P[i + j]; if (p) p.vy += k * 0.9 * dt * 12 * (1 - Math.abs(j) / 7) * 0.12; } }
        T.update(dt); this.K.update(T.P, dt, T.c * T.m, T.t, T.strain, T.hold && T.hold.i > HALF_N ? 1 : -1); this.W.sees(T.P, this.K, T.c * T.m, T.t);
        // (it's tight: everything on the table hops once, and what's stretched creaks before it gives way)
        this.hop += dt; this.B.obj.position.y = this.K.obj.position.y = this.hop < 0.24 ? 0.003 * Math.sin(this.hop / 0.24 * Math.PI) : 0; if (T.strain > 0.25 && T.hold) { this.creak = (this.creak || 0) - dt; if (this.creak <= 0) { this.creak = 0.11 - 0.05 * T.strain; tone(120 + 170 * T.strain, 0.05, "sawtooth", 0.05 + 0.11 * T.strain, 135 + 190 * T.strain); rumble(0.1 + 0.25 * T.strain, 0.1, 30); } } this.B.update(dt); this.V.update(dt); this.W.update(dt); this.Y.update(dt); if (T.tied && this.since > 0.6 && (this.tick_ = (this.tick_ || 0) - dt) <= 0) { this.tick_ = 0.335; this.tock = !this.tock; noise(0.008, 0.05, this.tock ? 3400 : 2700); }          /* (a turn signal, far away) */ if (this.V.looksUp) this.V.looksUp(cl(this.W.F[HALF_N].p.y / 1.2));          /* (Bubbe on her bench) */ this.u.update(dt); if (this.jolt > 0.01) { this.jolt *= Math.exp(-dt * 7); this.shake = 0.004 * this.jolt; } this.spot = T.hold || T.own || T.tied || T.idle < 0.9 ? null : () => this.next(); this.poses(dt);
    }
    /** her hand: where the ribbon's being held, by whomever; otherwise it waits at the edge of the table */
    poses(dt) {
        const T = this.T, i = T.hold ? T.hold.i : T.own ? (T.C >= 1 && T.vc > 0.2 ? N - 1 : T.M >= 1 && T.vm > 0.2 ? HALF_N : HALF_N + 13) : -1, on = i >= 0; this.hand_.g.visible = this.shot === "tie"; if (on) this.K.obj.localToWorld(_c.set(T.P[i].x, T.P[i].y + 0.012, T.P[i].z)); else _c.set(isWide() ? 0.60 : 0.42, TOP + 0.10, 1.24); this.at.lerp(_c, tau(dt, on ? 30 : 5)); const g = this.hand_.grip, w = on ? 1 : 0; g.g = lerp(g.g, 0.30 + 0.12 * w, tau(dt, 12)); g.ix = lerp(g.ix, 0.20 + 0.32 * w, tau(dt, 12)); g.th = lerp(g.th, 0.40 + 0.36 * w, tau(dt, 12));
        const W = isWide(), k = cl((this.at.x + 0.45) / 0.9), f = (W ? _d.set(-0.52, -0.55, -0.62 - 0.1 * k) : _d.set(-0.62, -0.52, -0.50 - 0.15 * k)).normalize(), palm = _e.set(-0.35, -0.80, 0.30); palm.addScaledVector(f, -palm.dot(f)).normalize(); this.hand_.put(this.at, f, palm, (W ? _f.set(0.42 - 0.2 * k, 0.05, 0.90) : _f.set(0.55, 0.22, 0.75)).normalize(), (W ? _g.set(0.30, -0.25, 0.92) : _g.set(0.45, 0.20, 0.85)).normalize(), dt);          // (low over the table, sideways in from the lower edge: her sleeve mustn't lie across what she's making)
    }
    away() { this.unhand(); this.hand_.free(); this.W.dispose(); this.K.dispose(); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
const [_a, _b, _c, _d, _e, _f, _g] = Array.from({ length: 7 }, () => new V3());
Bow.prototype.px = Indoors.prototype.px; Bow.prototype.ray = Indoors.prototype.ray;
