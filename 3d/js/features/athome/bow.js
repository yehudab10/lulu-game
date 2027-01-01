// features/athome/bow.js — 6.3 THE BOW (chapter 6, docs/next/home/yourturn.md). storymode.html?storymode=1&athome=bow · &quick=1: it's off the table already.
// She ties it (ribbon.js, ribbonlook.js); half a second later it stands in the window (bigbow.js), people come out on both its sides (bowfolk.js), and behind her they roar (bowroom.js, bowears.js).
// THE HANDS   finger: take the ribbon wherever, it comes; an end over, the middle down, and pull (ribbon.js: any order) · stick: left, right (the ends), down (the middle), and again a side (pull) · the button: whatever comes next · nothing at all: Lulu does it, in eight seconds or so.
// A tap on a bow that's tied: it comes undone and lies there as before (only here on the trial page).
import { AFTER as FAR_ } from "./answers.js";
import { sea, STOPS } from "./sea.js";
import { LAMPS64, POSTS } from "./hillroom.js";
import { beachStays } from "./leafbeach.js";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { hammering } from "../fivemin/lap.js";
import { needFullroom, fullroom, TOP } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { windowView, readyOutside } from "./answers.js";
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
import { layout63, crowd, shots63 } from "./bowroom.js";
import { brassBell } from "./brassbell.js";
import { phone63, peg63 } from "./bowphone.js";
import { ears63, BELL } from "./bowears.js";
import { hangs } from "./hairspoon.js";
import { tone, noise } from "./sound.js";
import * as talk from "../fivemin/talk.js";
export const need = () => Promise.all([needFullroom(), readyOutside()]);
export const open = async (o = {}) => { await need(); return new Bow(o); };
/** where the lens is while she ties (on one line with the bow on the table and the middle of the window) · win: it's tight, and she's drawn toward the window · the third one, talk, is made when it's needed: as near as it takes to see who's standing which way up */
export const LENS = { tie: { up: [0.14, 1.90, 2.12, -0.105, 1.16, -0.06, 60], wide: [0.10, 1.31, 1.45, 0.01, 0.93, 0.58, 58] }, win: { up: [-0.16, 1.80, 0.98, -0.47, 1.60, -2.75, 53], wide: [0.34, 1.48, 1.42, 0.02, 1.56, -2.75, 43] } };
/** where the bus stop stands and where Bubbe's bench is, in the street's meters: the stop at the left edge, whole; the bench under the right loop */
export const PLACES = { up: { stop: [-2.55, -8.0], bench: [1.55, -14.6] }, wide: { stop: [-3.3, -6.8], bench: [2.3, -14.6] } };
/** THE SECONDS, from the jerk on: she's drawn to the window, slowly · nearer, to the people · "Good evening!" · a breath between the two · how long both only water · her snort, and how long till all twenty are at it · how long one sees their faces · back to the window: how long till the bow hears it, too, and till the bell · till it has run out · how long till the first ones are out of the door */
export const AFTER = { near: 1.6, talk: 4.0, breath: 0.3, water: 1.0, roar: 0.65, faces: 0.95, sways: 0.2, bell: 0.6, out: 1.4, gone: 0.4 };
const ARROWS = [[-1, 0, "left"], [1, 0, "right"], [0, -1, "up"], [0, 1, "down"]];
/** (the spoon in her hair wobbles about this) */ const _z = new V3(0.25, 0, 1).normalize();
export class Bow extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.said_ = []; this.far = 0; this.jolt = 0; this.builds(isWide()); this.T = new Tie({ on: (n, a) => this.happens(n, a) }); this.K = ribbonLook({ low }); this.K.obj.position.y = 0.012; this.u.board.add(this.K.obj); this.W = bigBow(this.V, { wide: isWide(), low }); this.Y = bowFolk(this.W, { low }); this.hop = 9; this.E = ears63(); this.D = { roar: 0, hers: 0 }; if (o.quick) { this.T.off(); this.T.u = 1; for (let i = 0; i < 60; i++) { this.T.idle = 0; this.T.update(1 / 30); } }
        const h = this.hand_ = new Hand({ size: 1.02, sleeve: 1.3, thin: 0.8 }); h.grip = { g: 0.34, ix: 0.40, th: 0.62 }; s.add(h.g); this.at = new V3(0.62, TOP + 0.16, 1.32); this.SHOTS = { ...LENS, ...shots63(this.u, this.Pg.at) }; this.use(s, null); this.cut("tie"); this.finger(); this.spot = () => this.next(); this.step_ = 0; if (o.quick) this.Ph.at = "away"; else this.go(() => this.calls());
    }
    builds(wide) {
        this.u = fullroom({ wide, apart: true, shades: true }); layout63(this.u); this.room.add(this.u.obj); this.u.lights(this.room); this.u.dummies(false); this.B = bigBoard({ wide, low: this.low, light: true, loose: true, lamps: LAMPS64 }); this.B.flag(PLAN.RIBBON.x[0] + 0.02, true); this.V = windowView({ wide, low: this.low, loose: true, places: PLACES[wide ? "wide" : "up"], lamps: POSTS }); this.V.shopStands(1, FAR_); this.V.dry = STOPS; this.V.hour(17.5); this.V.update(0.05); this.u.board.add(this.B.obj); this.Lf = beachStays(this.u, this.B, { low: this.low }); this.u.view.add(this.V.obj); this.S_ = sea(this.V, { low: this.low, front: STOPS }); this.spoon = hangs(this.u.who.lulu.p, x => this.room.own(x)); this.spoon0 = this.spoon.quaternion.clone(); this.Ph = phone63(this.u); this.Pg = peg63(this.u, this.B); this.Bb = brassBell(this.u); this.shows("tie63"); this.u.update(1 / 30);          // (5.9 left the bus stop somewhere on its track; the bow needs the middle)
    }
    // ── what one hears and feels
    happens(n, a) {
        this.said_.push(n); const heavy = (f, v = 0.2) => { tone(f, 0.16, "sine", v, f * 0.55); noise(0.05, v, 700); };
        if (n === "off") { noise(0.10, 0.18, 1800); rumble(0.3, 0.2, 60); } if (n === "pop") { tone(300 + a * 42, 0.05, "sine", 0.09, 520 + a * 42); noise(0.012, 0.10, 2600); rumble(0.12, 0.08, 14); } if (n === "take") { noise(0.03, 0.07, 1500); tone(430, 0.05, "sine", 0.04, 520); } if (n === "cross") { noise(0.09, 0.14, 1100); tone(392, 0.12, "triangle", 0.09, 440); rumble(0.25, 0.15, 40); this.jolt = 0.4; }
        if (n === "loop") { noise(0.12, 0.12, 900); tone(440, 0.09, "triangle", 0.08, 587); tone(587, 0.14, "triangle", 0.09, 784, 0.09); rumble(0.25, 0.2, 60); this.jolt = 0.4; } if (n === "taut") { tone(150 + 60 * a, 0.45, "triangle", 0.10, 140 + 60 * a); this.T.trembles(1); } if (n === "tight") { noise(0.10 + 0.10 * (1 - a), 0.24, 2400 - 900 * a); tone(260, 0.12, "sawtooth", 0.03, 700 + 500 * a); heavy(120 + 60 * a, 0.24); tone(784, 0.5, "triangle", 0.05, 0, 0.12); tone(1175, 0.6, "triangle", 0.04, 0, 0.20); rumble(0.7, 0.6, 120); this.jolt = 1; this.hop = 0; this.since = 0; this.go(() => this.after()); }
    }
    /** who's in the room, in this picture, and what of the street one sees in it */
    shows(n) { const u = this.u; u.scene(n); u.says(null); u.view.visible = n !== "laugh63"; if (n === "call63") u.gaze(null, 0); else if (n !== "tie63") u.gaze(n === "leave63" ? new V3(u.L.win, 1.2, 0.6) : new V3(u.L.win, 1.4, -5), 0); else u.gaze(new V3(0, TOP, 0.5), 0); }
    /** Connie has the receiver, and Lulu takes it from her: she's quicker. Then the telephone's at her ear, and we're looking through her eyes */
    async calls() {
        const D = this.u.call63, over = (s, f) => { const t0 = this.t; return this.when(() => { const k = cl((this.t - t0) / s); f(k); return k >= 1; }); }; this.calling = true; this.shows("call63"); this.cut("call"); await this.wait(0.5); await this.hand(() => _h.copy(D.at || this.Ph.G.Receiver.position), 2.6); await over(0.30, k => { D.takes = k; }); this.E.takes(); this.u.who.connie.p.feel({ wide: 0.7, open: 0.3, browL: 0.9, browR: 0.9 }); void over(0.50, k => { D.has = k; }).then(() => { this.Ph.at = "lulu"; return over(0.45, k => { D.clamps = k; }); }); await this.wait(0.35); await this.say("yourstreet"); await this.wait(0.15); if (this.gone) return; this.Ph.at = "away"; this.shows("tie63"); this.cut("tie"); this.calling = false;
    }
    /** where one sees both who are talking, one above the other, as large as it goes: with her head out of the window, nearly */
    near() { const Y = this.Y, a = Y.at(0, new V3()), b = Y.at(2, new V3()), W = isWide(), m = a.clone().add(b).multiplyScalar(0.5), eye = new V3(m.x - 0.30, 2.02, -0.60); m.y += W ? 0.122 : 0.10; const d = eye.distanceTo(m), high = Math.abs(a.y - b.y) + (W ? 0.88 : 1.30), fov = 2 * Math.atan(high / 2 / d) * 180 / Math.PI; const o = this.V.obj; o.updateWorldMatrix(true, false); o.localToWorld(eye); o.localToWorld(m); return [...eye.toArray(), ...m.toArray(), fov]; }
    /** WHAT COMES AFTER: it goes by itself; whoever taps changes nothing. A new bow (this.run) ends the old one's evening */
    async after() {
        const run = this.run = (this.run || 0) + 1, on = () => this.run === run && !this.gone, T0 = this.t, till = s => this.when(() => !on() || this.t - T0 >= s); this.done = false; this.beat = "silence"; talk.hush(); this.W.yields(true); this.Y.play(0).eyes(0); this.E.tied(); this.u.gaze(new V3(this.u.L.win, 1.5, -5), 0.5); crowd(this.u, "awed"); this.cut("win", 2.0); void till(0.5).then(() => { if (on()) { tone(74, 0.7, "sine", 0.22, 40); noise(0.3, 0.07, 260); this.W.sheds(16); } });
        await till(AFTER.near); if (!on()) return; { const P = this.near(); this.SHOTS.talk = { up: P, wide: P }; } this.cut("talk", 2.2); await till(AFTER.talk - 0.6); if (!on()) return; this.Y.eyes(1); await till(AFTER.talk); if (!on()) return; this.beat = "talk";
        this.Y.says(0); await this.say("goodevening6"); this.Y.says(-1); if (!on()) return; await this.wait(AFTER.breath); if (!on()) return; this.Y.says(2); await this.say("youare6"); this.Y.says(-1); if (!on()) return; this.beat = "water"; await this.wait(AFTER.water); if (!on()) return;
        // she laughs so hard that she has to hold on to the table; and in the middle of it all twenty, at once
        const D = this.D; this.beat = "laugh"; this.W.yields(false); this.shows("laugh63"); crowd(this.u, "held"); this.cut("laugh"); this.u.call63.clamps = 1; this.Ph.at = "lulu"; void this.wait(0.42).then(() => { if (on()) { this.Ph.falls(); this.E.drops(); } }); this.E.snort(); D.hers = 1; await this.wait(AFTER.roar); if (!on()) return; this.beat = "roar"; crowd(this.u, "roar"); D.roar = 1; this.E.roars(); this.hop = 0; this.jolt = 0.6; await this.wait(AFTER.faces); if (!on()) return;
        // the window has heard them. And in the middle of it the bell; nobody turns round for it. What she's tied trembles, and half a second later the big one
        this.shows("bell63"); this.Ph.at = "dangles"; crowd(this.u, "roar"); this.cut("bell"); await this.wait(AFTER.sways); if (!on()) return; this.W.sways(1).sheds(20); await this.wait(AFTER.bell); if (!on()) return; this.beat = "bell"; this.E.bell(); await this.wait(BELL.before); if (!on()) return; this.Bb.ring(); this.T.trembles(1); void this.wait(0.55).then(() => { if (on()) this.T.trembles(0.8); }); void this.wait(1.1).then(() => { D.roar = 0; }); await this.wait(AFTER.out); if (!on()) return;
        // the first ones go: the peg with the scarf goes home, too
        this.beat = "peg"; this.shows("peg63"); this.cut("peg"); { const t0 = this.t; await this.when(() => { if (!on()) return true; const k = cl((this.t - t0 - 0.15) / 1.15); this.Pg.takes(k); return k >= 0.86; }); } if (!on()) return;
        this.beat = "leave"; this.shows("leave63"); crowd(this.u, "content"); this.cut("leave"); this.E.plate(); await this.wait(0.45); if (!on()) return; this.u.says("mother"); const said = this.say("enoughforme"); await this.wait(1.3); /* ("Good night, everybody!" she says over her shoulder, on her way) */ if (!on()) return; { const [a, b] = this.u.L.leave63.out, way = [a, [b[0] - 0.05, -3.30], [b[0] - 0.95, -3.35]], gone = true; /* (down the hall, one after another) */ this.u.goes("mother", way, { v: 1.1, gone }).goes("tree1", way, { v: 1.1, wait: 0.7, gone }).goes("tree2", way, { v: 1.1, wait: 1.3, gone }); } await said; if (!on()) return; this.E.nights(); this.u.says(["tree1", "tree2"]); await this.when(() => !this.u.who.tree2.obj.visible, 6); await this.wait(AFTER.gone); if (!on()) return; this.u.says(null); this.beat = "end"; this.done = !this.o.end; if (this.o.end) this.o.end();
    }
    // ── a finger
    on_(x, y) { const R = this.ray(x, y), t = (TOP + 0.05 - R.origin.y) / R.direction.y; return t > 0 && t < 9 ? [R.origin.x + R.direction.x * t, R.origin.z + R.direction.z * t] : [R.origin.x + R.direction.x * 9, R.origin.z - 4]; }
    /** how far the ribbon is from there, in pixels */
    miss(x, y) { let d = 1e9; for (const f of this.K.F) { const q = this.px(this.K.obj.localToWorld(_a.copy(f.p))); d = Math.min(d, Math.hypot(q[0] - x, q[1] - y)); } return d; }
    finger() {
        const el = document.getElementById("scene"); let id = null; const down = e => { if (id != null || this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; this.idle = 0; if (this.calling) { if (this.asks) this.asks.hit = true; return; } if (hammering(true)) return; if (this.T.tied) { if (this.done) this.again = true; return; } if (this.miss(e.clientX, e.clientY) > 96) return void this.T.flick("press"); id = e.pointerId; this.x = e.clientX; this.y = e.clientY; { const o = this.K.obj, a = this.px(o.localToWorld(_a.set(-0.3, 0, 0.8))), b = this.px(o.localToWorld(_a.set(0.3, 0, 0.8))); this.T.pace = 455 / (Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.6 * 390 / Math.min(innerWidth, innerHeight)); } if (!this.T.grab(...this.on_(e.clientX, e.clientY))) id = null; }, move = e => { if (id !== e.pointerId) return; this.idle = 0; this.T.drag(...this.on_(e.clientX, e.clientY)); const d = Math.hypot(e.clientX - this.x, e.clientY - this.y); this.x = e.clientX; this.y = e.clientY; if ((this.far += d) > 34) { this.far = 0; noise(0.03, Math.min(0.09, 0.02 + d * 0.003), 1000 + Math.random() * 700); } }, up = e => { if (id !== e.pointerId) return; id = null; this.T.drop(); }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    /** the place the next step begins at: an end, the middle, an ear */
    node() { const T = this.T; return T.U < 1 ? HALF_N : T.C < 1 ? N - 1 : T.M < 1 ? HALF_N : T.tied ? -1 : HALF_N + 13; }
    next() { const i = this.node(); return this.K.obj.localToWorld(_b.copy(this.K.F[Math.max(0, i)].p)); }
    every(dt, use) {
        if (this.calling) { this.T.idle = 0; if (use && this.asks) this.asks.hit = true; } const T = this.T, x = this.calling ? 0 : input.moveX || 0, y = input.moveY || 0, l = Math.hypot(x, y); if (l < 0.25) this.rest = true; else if (l > 0.55 && this.rest) { this.rest = false; if (!T.tied) T.flick(ARROWS.reduce((a, b) => (b[0] * x + b[1] * y > a[0] * x + a[1] * y ? b : a))[2]); } if (use && !this.calling && !hammering()) { if (T.tied) this.again = !!this.done; else T.flick("press"); } if (T.tied) this.since += dt;
        if (this.again) { this.again = false; Object.assign(T, { C: 0, M: 0, T: 0, tied: false, taut: false, pulled: 0, tries: 0, idle: 0, crooked: 0 }); this.run = (this.run || 0) + 1; this.done = false; this.beat = ""; this.Y.play(-1).says(-1); talk.hush(); this.Ph.at = "away"; this.Pg.back(); this.W.yields(false); this.E.hush(); this.D.roar = this.D.hers = 0; this.shows("tie63"); this.cut("tie"); noise(0.25, 0.12, 900); tone(520, 0.2, "triangle", 0.06, 300); }
        // (nobody's touched it for a while: the end one could take lifts a little, as if there were a draft)
        if (!T.hold && !T.tied && T.idle > 1.4) { const k = Math.sin((T.idle - 1.4) * 7) * Math.min(1, T.idle - 1.4), i = this.node(); for (let j = -6; j <= 6; j++) { const p = T.P[i + j]; if (p) p.vy += k * 0.9 * dt * 12 * (1 - Math.abs(j) / 7) * 0.12; } }
        T.update(dt); this.K.update(T.P, dt, T.c * T.m, T.t, T.strain, T.hold && T.hold.i > HALF_N ? 1 : -1); this.W.sees(T.P, this.K, T.c * T.m, T.t);
        // (it's tight: everything on the table hops once, and what's stretched creaks before it gives way)
        this.hop += dt; this.B.obj.position.y = this.K.obj.position.y = this.hop < 0.24 ? 0.003 * Math.sin(this.hop / 0.24 * Math.PI) : 0; if (T.strain > 0.25 && T.hold) { this.creak = (this.creak || 0) - dt; if (this.creak <= 0) { this.creak = 0.11 - 0.05 * T.strain; tone(120 + 170 * T.strain, 0.05, "sawtooth", 0.05 + 0.11 * T.strain, 135 + 190 * T.strain); rumble(0.1 + 0.25 * T.strain, 0.1, 30); } } this.B.update(dt); this.Lf.update(dt); this.V.update(dt); this.S_.update(dt); this.W.update(dt); this.Y.update(dt); if (T.tied && this.since > 0.6 && (this.tick_ = (this.tick_ || 0) - dt) <= 0) { this.tick_ = 0.335; this.tock = !this.tock; noise(0.008, 0.05, this.tock ? 3400 : 2700); }          /* (a turn signal, far away) */ if (this.V.looksUp) this.V.looksUp(cl(this.W.F[HALF_N].p.y / 1.2));          /* (Bubbe on her bench) */ { const D = this.D, w = this.u.who.lulu; D.now = lerp(D.now || 0, D.roar, tau(dt, D.roar ? 22 : 1.1)); D.my = lerp(D.my || 0, D.hers, tau(dt, 9)); this.u.merry = D.now; this.u.hers = D.my; if (w.obj.visible) this.spoon.quaternion.setFromAxisAngle(_z, 0.30 * D.my * Math.sin(this.t * 17) * Math.abs(Math.sin(this.t * 2.3))).multiply(this.spoon0); } this.E.tick(dt); this.u.update(dt); this.Ph.update(dt); this.Bb.update(dt); if (this.jolt > 0.01) { this.jolt *= Math.exp(-dt * 7); this.shake = 0.004 * this.jolt; } this.spot = this.calling || T.hold || T.own || T.tied || (this.held = this.held || T.hold) && T.idle < 0.9 ? null : () => this.next(); this.poses(dt);
    }
    /** her hand: where the ribbon's being held, by whomever; otherwise it waits at the edge of the table */
    poses(dt) {
        const T = this.T, i = T.hold ? T.hold.i : T.own ? (T.C >= 1 && T.vc > 0.2 ? N - 1 : T.M >= 1 && T.vm > 0.2 ? HALF_N : HALF_N + 13) : -1, on = i >= 0; this.hand_.g.visible = this.shot === "tie"; if (on) this.K.obj.localToWorld(_c.set(T.P[i].x, T.P[i].y + 0.012, T.P[i].z)); else _c.set(isWide() ? 0.60 : 0.42, TOP + 0.10, 1.24); this.at.lerp(_c, tau(dt, on ? 30 : 5)); const g = this.hand_.grip, w = on ? 1 : 0; g.g = lerp(g.g, 0.30 + 0.12 * w, tau(dt, 12)); g.ix = lerp(g.ix, 0.20 + 0.32 * w, tau(dt, 12)); g.th = lerp(g.th, 0.40 + 0.36 * w, tau(dt, 12));
        const W = isWide(), k = cl((this.at.x + 0.45) / 0.9), f = (W ? _d.set(-0.52, -0.55, -0.62 - 0.1 * k) : _d.set(-0.62, -0.52, -0.50 - 0.15 * k)).normalize(), palm = _e.set(-0.35, -0.80, 0.30); palm.addScaledVector(f, -palm.dot(f)).normalize(); this.hand_.put(this.at, f, palm, (W ? _f.set(0.42 - 0.2 * k, 0.05, 0.90) : _f.set(0.55, 0.22, 0.75)).normalize(), (W ? _g.set(0.30, -0.25, 0.92) : _g.set(0.45, 0.20, 0.85)).normalize(), dt);          // (low over the table, sideways in from the lower edge: her sleeve mustn't lie across what she's making)
    }
    away() { this.unhand(); this.E.stop(); this.Ph.dispose(); this.Pg.dispose(); this.Bb.dispose(); this.hand_.free(); this.W.dispose(); this.K.dispose(); this.S_.dispose(); this.Lf.dispose(); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
const [_a, _b, _c, _d, _e, _f, _g, _h] = Array.from({ length: 8 }, () => new V3());
Bow.prototype.px = Indoors.prototype.px; Bow.prototype.ray = Indoors.prototype.ray;
