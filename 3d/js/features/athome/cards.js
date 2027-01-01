// features/athome/cards.js — 3.3 THE CARD ROOM (season 2, chapter 3, docs/next/home/up.md), in gray: storymode.html?storymode=1&athome=cards · &from=peg | table
// A Tuesday, a warm loud room, a dozen people with plates. On the table a corner of a street, wood and ribbon and buttons (littlestreet.js). She makes herself a peg (two dots), and then it's her turn: THREE SMALL PIECES SLIDE.
// THE HANDS   point at something: Lulu's hand is there, and it comes along: the bus stop, a tick at every notch · the clock shop's awning, down, and it snaps shut · the eight buttons, pushed from one end, click click click. What isn't meant to be moved comes up a hand's breadth, wobbles, and goes back:
//             the same move as at the big table in chapter 5 (board.md). Finger, or stick and one button. Nothing's held down, nothing's wrong, nothing's far enough from anything to count as winning.
//             The hand's sign is on what comes next, at once: a tap on it (or the button) takes hold, then a finger anywhere (or the stick) moves it, another tap leaves it there. Nobody does anything: after four seconds, and again and again, that piece gives a little hop.
// WHAT STAYS  this.facts: herpeg, busat, shopat, rowat (o.know(name, value) is told each as soon as it's settled). Whoever does nothing: Connie takes Lulu's hand and pushes with it.
// The room and everybody in it: cardroom.js. She has never been told that any of this means anything, and neither has anybody else.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { needCardroom, cardroom, TOP, TAB } from "./cardroom.js";
import * as talk from "../fivemin/talk.js";
import { Bag } from "../fivemin/guests.js";
import { Scene, V3, PI, cl, lerp, soft, tau, ONE } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Corner, Peg, HEAD, NOTCH, ROW, BTN, Z } from "./littlestreet.js";
import { Hand } from "./hand.js";
import { tone, noise } from "./sound.js";
export const need = () => needCardroom();
export const open = async (o = {}) => { await need(); return new Cards(o); };
/** Seconds nobody touches anything: a dot falls off the brush by itself · Connie takes her hand (the first time; after that) */
export const T = { dot: 8, helps: 20, again: 9, most: 40, nudge: 4 };
/** Where the corner stands on the table, in the room (the room turns with nobody) */
const O = [0, 0.150], H0 = TOP + 0.004, PLATE = [0, H0, 0.405];
const forks = n => { for (let i = 0; i < n; i++) { const w = Math.random() * 1.1; noise(0.02, 0.05 + Math.random() * 0.04, 3600 + Math.random() * 1800, w); tone(2300 + Math.random() * 1400, 0.05, "sine", 0.018, 0, w); } }, tick = () => { noise(0.012, 0.16, 2900); tone(1250, 0.025, "square", 0.022, 900); }, click = n => { noise(0.014, 0.22, 2300); tone(620 + n * 46, 0.05, "square", 0.045, 520 + n * 46); }, clocks = big => { for (let i = 0; i < (big ? 26 : 12); i++) { const f = [523, 659, 784, 988, 1175, 1319][i % 6] * (1 + (i % 5) * 0.011); tone(f, 0.5, "triangle", 0.035, 0, Math.random() * 1.2); } };

export class Cards extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }); this.own = x => { s.own(x); return x; }; s.keyLevel = 0.6; this.facts = {}; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.step_ = ""; this.quiet = 0; this.helped = 0; this.spin = 0; this.hx = null; this.hk = 0;
        this.builds(isWide()); this.hand_ = new Hand({ size: 0.46, sleeve: 0.9, thin: 0.66 }); this.hand_.grip = { g: 0.22, ix: 0.10, th: 0.5 }; this.hand_.g.visible = false; s.add(this.hand_.g); this.shots(); this.use(s, null); this.finger(); this.go(() => this.plays(o.from || ""));
    }
    /** the room as it's needed for this format. (Turning the phone in the middle: the room stays the one it began with, only the lens moves) */
    builds(wide) {
        const own = this.own, u = this.u = cardroom({ wide, low: !gfx.T.shadows }); this.room.add(u.obj); u.lights(this.room); u.update(1 / 30); const C = this.C = new Corner(own); C.g.position.set(O[0], H0, O[1]); this.room.add(C.g); this.O = O;
        // cups that stand in front, a crumb plate, the jar of paint; and the saucer with her peg on it
        { const b = new Bag(); for (const [a, c, col] of [[-0.43, 0.42, "#e8a0a0"], [0.43, 0.43, "#8cc0b0"]]) b.cyl(0.036, 0.030, 0.062, col, a, H0 + 0.031, c, 0, 0, 0, 18).cyl(0.031, 0.031, 0.002, "#5A3420", a, H0 + 0.0615, c, 0, 0, 0, 16).cyl(0.058, 0.044, 0.008, "#f0e6d0", a, H0 + 0.004, c, 0, 0, 0, 20); const m = b.done("Cups"); own(m.geometry); this.room.add(m); }
        { const b = new Bag(); b.cyl(0.062, 0.044, 0.008, "#f0e6d0", 0, 0.004, 0, 0, 0, 0, 22); const wedge = (h, col, y, r) => b.add(new THREE.CylinderGeometry(r, r, h, 8, 1, false, -0.42, 0.84), col, 0, y, -0.050); wedge(0.040, "#A8653A", 0.030, 0.092); wedge(0.010, "#E9518D", 0.055, 0.094); b.ball(0.009, 0.009, 0.009, "#C93A3A", 0, 0.065, 0.022, 8); const m = this.cake = b.done("Slice"); own(m.geometry); m.visible = false; this.room.add(m); }
        const P = this.pegs = new THREE.Group(); { const b = new Bag(); b.cyl(0.074, 0.052, 0.010, "#f0e6d0", 0, 0.005, 0, 0, 0, 0, 28).cyl(0.052, 0.052, 0.001, "#d9caa8", 0, 0.0105, 0, 0, 0, 0, 24); const m = b.done("Saucer"); own(m.geometry); P.add(m); this.peg = new Peg(own); this.peg.g.position.set(0, 0.012, 0); P.add(this.peg.g); } P.position.set(...PLATE); P.visible = false; this.room.add(P);
        { const b = new Bag(); b.rod([0, 0, 0], [0.05, 0.10, 0.05], 0.0032, "#B5483C", 8).ball(0.0024, 0.0052, 0.0024, "#1E1713", 0, -0.002, 0, 8).cyl(0.0036, 0.0036, 0.014, "#C9CED2", 0.0045, 0.009, 0.0045, 0.42, 0, -0.42, 10); const m = this.brush = b.done("Brush"); own(m.geometry); m.visible = false; this.room.add(m); } this.bu = 0; this.bv = 0.1;
    }
    // ── the pictures ──
    shots() {
        const u = this.u, one = c => [...c.at, ...c.to, c.fov], both = n => { const q = () => one(u.cams[n]); return { up: q, wide: q }; }, asp = () => innerWidth / innerHeight, fit = (w, d) => 2 * Math.atan(w / 2 / d / asp()) * 180 / PI;
        this.lower = { table: [2.3, 0] };          // (the faces behind the little street, on a small phone: talk.js, lower)
        this.SHOTS = { room: both("room"), gus: both("gus"), pegs: both("peg"), winston: both("winston"), her: both("her"), steps: both("steps"), sill: both("sill") };
        // the peg: as big as a person. (Its head is where one points)
        { const z = PLATE[2]; this.SHOTS.dots = { up: [0, TOP + 0.150, z + 0.43, 0, TOP + 0.088, z, 22], wide: [0, TOP + 0.150, z + 0.43, 0, TOP + 0.092, z, 17] }; }
        // the table: low, over the cups, a little above her own eyes
        const board = () => { const [x, z] = this.O, w = isWide(), h = this.C.half * 2 + (w ? 0.30 : 0.015), e = w ? [x, TOP + 0.44, z + 0.70] : [x, TOP + 0.56, z + 0.98], t = [x, TOP + (w ? 0.080 : 0.260), z], d = Math.hypot(e[1] - TOP, e[2] - Z.near); return [...e, ...t, Math.min(66, fit(h, d))]; }; this.SHOTS.table = { up: board, wide: board };
    }
    // ── a finger ──
    finger() {
        const el = document.getElementById("scene"); let id = null; const down = e => { if (id != null || this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; id = e.pointerId; this.idle = 0; this.down_(e.clientX, e.clientY, e.target !== el); }, move = e => { if (id !== e.pointerId) return; this.idle = 0; this.move_(e.clientX, e.clientY); }, up = e => { if (id !== e.pointerId) return; id = null; this.up_(); }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    /** a point of the screen → of the corner's own plane, a little over the street */
    on_(x, y, h = 0.012) { const R = this.ray(x, y), t = (H0 + h - R.origin.y) / R.direction.y; return [R.origin.x + R.direction.x * t - this.O[0], R.origin.z + R.direction.z * t - this.O[1]]; }
    down_(x, y, sign = false) {
        if (this.step_ === "dots") { if (sign) this.dabs(...this.next_()); else this.paints(x, y); return; } if (!this.plays_ || this.helping) return; const [a] = this.on_(x, y), C = this.C, s = this.step_, far = (u, h, v) => { const q = this.px(C.g.localToWorld(new V3(u, h, v))); return Math.hypot(q[0] - x, q[1] - y); };          // (everything's measured on the screen: a thumb is as wide as a house here)
        const may = { flag: s === "flag" || this.facts.busat != null, awn: s === "awn" || this.facts.shopat != null, row: s === "row" || this.facts.rowat != null }, F = this.P = { x, y, x0: x, y0: y, a, moved: 0 }, L = []; for (const T of C.things) { const k = T.id === "flag" ? "flag" : T === C.shop ? "awn" : T.id.startsWith("button") ? "row" : "", i = k === "row" ? +T.id[6] : 0; let d = k === "flag" ? Math.min(far(C.flag, 0.03, Z.far), far(C.flag + 0.02, 0.085, Z.far)) : k === "row" ? far(C.row[i], 0.01, Z.near - 0.018) : k === "awn" ? Math.min(far(T.x, 0.055, T.z + 0.05), far(T.x, 0.03, T.z + 0.05)) : far(T.x, T.r > 0.04 ? 0.06 : 0.02, T.z); if (k === s) d -= 14; L.push([d, k, T, i]); }
        if (sign || this.held_) L.push([-99, s, null, 0]); /* (on the sign, or she's got hold of it already: wherever the finger is, it's this piece) */ else if (y >= innerHeight * ONE.low) L.push([43, s, null, 0]); /* (on none of them: then it means the one whose turn it is, walkin.js) */ L.sort((p, q) => p[0] - q[0]); let [d, k, K, i] = L[0]; if (d < 44 && !(k && may[k])) { if (K === this.toy_) { [k, i] = [s, 0]; K = null; } this.toy_ = K; } else this.toy_ = null; /* (one of the other things: up it goes. The same one again: then she means the one whose turn it is) */ if (d < 44) { if (k && may[k]) { F.on = k; F.i = i; F.off = k === "row" ? C.row[i] - a : C.flag - a; } else F.thing = K; }
        if (F.on) { this.touches(F.on, F.i); } else if (F.thing) { C.lift(K, 1); F.up = K; this.touches("thing", 0, K); tone(420, 0.06, "sine", 0.05, 520); }
    }
    move_(x, y) {
        const F = this.P; if (this.step_ === "dots") { this.aims(x, y); return; } if (!F || !this.plays_) return; const [a] = this.on_(x, y); F.moved = Math.max(F.moved, Math.hypot(x - F.x0, y - F.y0)); F.x = x; F.y = y; if (F.on === "flag") this.slides(a + F.off); else if (F.on === "row") this.pushes(F.i, a + F.off); else if (F.on === "awn" && F.moved > 5) { const k = cl((y - F.y0) / 62); if (this.C.awn < 1) { this.C.shut(Math.max(this.C.awn, k)); if (k > 0.72) this.snaps(); } }
    }
    /** What's known already and lies differently now: written down again, the moment she lets go (the page may be closed any time) */
    again_() { const C = this.C, F = this.facts; for (const [k, v] of [["busat", +C.flag.toFixed(3)], ["shopat", +C.awn.toFixed(2)], ["rowat", C.row.map(q => +q.toFixed(3))]]) if (F[k] != null && JSON.stringify(F[k]) !== JSON.stringify(v)) this.fact(k, v); }
    up_() { const F = this.P; this.P = null; if (!F) return; if (F.on === "flag" && this.step_ === "flag" && F.moved <= 8) this.takes(); if (F.up) this.C.lift(F.up, 0); if (F.on === "awn" && F.moved <= 8) this.snaps(); if (F.on === "row" && F.moved <= 8) this.nudges(F.i); this.again_(); this.still_ = 0; }
    // ── what the pieces do, whoever's hand it is ──
    /** hold of the bus stop, or, a second time, it's fine where it is. Only tapped, and never moved: then the second one slides it along by itself */
    takes() {
        if (this.itself) return; if (this.held_ && !this.slid) { const a = this.C.flag; this.itself = true; void this.Z.over(1.0, k => { if (!this.P && !this.helping) this.slides(lerp(a, this.C.green, soft(k))); }).then(() => { this.itself = this.held_ = false; if (this.step_ === "flag") this.agree = true; }); return; }
        if (this.held_ || this.slid) { this.held_ = false; this.agree = true; return; } this.held_ = true; this.touches("flag"); tone(420, 0.06, "sine", 0.05, 520); rumble(0.15, 0.1, 20); }
    /** what comes next, and where its sign is: null while she's moving it, or when it's as it should be */
    offer() {
        const s = this.step_, C = this.C, at = (x, y, z) => C.g.localToWorld(new V3(x, y, z)); if (this.helping || this.itself || this.agree || this.P && (this.P.moved > 8 || this.P.thing)) return null;
        if (s === "dots") return this.brush.visible && this.peg.dots.length < 2 ? this.brush.position.clone().add(new V3(0.018, 0.036, 0.018)) : null; if (!this.plays_ || this.shot !== "table") return null;
        const m = 25 / (this.pxm || 500); /* (over the flag, under the awning: one has to see what it's about) */
        return s === "flag" ? (this.slid && !this.held_ ? null : at(C.shown + 0.02, 0.10 + m, Z.far)) : s === "awn" ? (C.awn < 1 ? at(C.shop.x, 0.045 - m, C.shop.z + 0.06) : null) : s === "row" && C.closed() < ROW - 1 ? at(C.row[0], 0.02, Z.near) : null;
    }
    /** where the next dot goes by itself: left, then right */
    next_() { return this.peg.dots.length ? [0.34, 0.12] : [-0.34, 0.08]; }
    /** nobody's touching it: a little hop */
    hops() { const s = this.step_, C = this.C; if (s === "dots") { this.dips = 0.5; return; } C.stirs(s === "flag" ? C.stop : s === "awn" ? C.shop : C.btn[0]); noise(0.03, 0.07, 1500); noise(0.02, 0.05, 1700, 0.22); }
    slides(x) { const n = this.C.slide(x); if (n) { tick(); rumble(0.15, 0.1, 20); this.slid = true; } this.touches("flag"); }
    snaps() { const C = this.C; if (C.awn >= 1) { C.awn = 0.0; tone(500, 0.05, "sine", 0.05, 700); this.still_ = 0; return; } C.shut(1); noise(0.05, 0.34, 1500); tone(260, 0.09, "square", 0.08, 120); rumble(0.5, 0.4, 70); this.touches("awn"); this.jolt = 1; }
    pushes(i, x) { const R = this.C.row, d = cl(x - R[i], -0.045, 0.045), n = this.C.push(i, R[i] + d); if (n) { this.clicked = (this.clicked || 0) + n; for (let k = 0; k < n; k++) setTimeout(() => { if (!this.gone) click(this.C.closed()); }, k * 40); rumble(0.3, 0.25, 30); } this.pushed = true; this.touches("row", i); }
    /** one tap on a button, or one press: it runs up to its neighbour, on the side where there are more of them */
    nudges(i = 0) { const R = this.C.row, r = i < ROW / 2; let j = i; if (r) { while (j < ROW - 1 && R[j + 1] - R[j] < BTN + 0.0006) j++; if (j < ROW - 1) this.run = { i, x: R[i] + R[j + 1] - R[j] - BTN + 0.0004 }; } else { while (j > 0 && R[j] - R[j - 1] < BTN + 0.0006) j--; if (j > 0) this.run = { i, x: R[i] - (R[j] - R[j - 1] - BTN) - 0.0004 }; } }
    /** her hand goes there */
    touches(what, i = 0, T = null) { this.on__ = [what, i, T]; this.hold_ = 0.9; }

    // ── two dots ──
    aims(x, y) { const [u, v] = this.face(x, y); this.bu = u; this.bv = v; }
    /** a point of the screen → on her peg's head, -1 … 1. (A finger beside it still means it) */
    face(x, y) { const c = new V3(0, 0.098, 0), g = this.peg.g.localToWorld(c), p = this.px(g), e = this.px(g.clone().add(new V3(HEAD, 0, 0))), r = Math.abs(e[0] - p[0]); return [cl((x - p[0]) / r, -1, 1), cl((p[1] - y) / r, -1, 1)]; }
    paints(x, y) { this.aims(x, y); this.dabs(this.bu, this.bv); }
    dabs(u, v) { if (this.peg.dots.length > 1 || this.dabbing > 0) return; this.dabbing = 0.35; this.bu = u; this.bv = v; this.peg.dot(u, v); this.quiet = 0; tone(300, 0.07, "sine", 0.10, 190); noise(0.03, 0.05, 700); }

    // ── what happens ──
    fact(k, v) { this.facts[k] = v; if (this.o.know) this.o.know(k, v); }
    async plays(from) {
        const u = this.u, w = u.who; if (from !== "table") {
            if (from !== "peg") { this.cut("room"); await this.wait(1.0); w.lulu.look = "peg"; u.eyes(w.lulu); await this.say("gusislosing"); this.cut("gus"); await this.say("gusearly"); this.cut("her"); w.lulu.look = null; u.eyes(w.lulu); await this.say("whatdoido"); this.cut("room"); await this.say("movesomething"); }
            // a peg, a brush, a jar of paint: everybody makes their own
            this.pegs.visible = true; w.lulu.obj.visible = false; this.cut("dots"); await this.wait(0.5); this.step_ = "dots"; this.dotting = 0; this.brush.visible = true; this.quiet = 0; await this.when(() => this.peg.dots.length > 1, 1e6); this.step_ = ""; this.fact("herpeg", this.peg.dots.map(d => [...d])); await this.wait(0.9); this.brush.visible = false; tone(660, 0.1, "sine", 0.05, 880); await this.wait(0.7); w.peg.takes(true); this.leaves_ = 0.001; this.cut("sill"); await this.wait(2.2); this.leaves_ = 0; w.peg.takes(false); this.pegs.position.copy(u.sill);
            // Winston gives her his chair, and waits till she's sitting
            this.cut("winston"); w.winston.look = "lulu"; w.winston.up(); w.lulu.obj.position.set(-0.10, 0, 1.15); u.eyes(w.winston); await this.wait(0.5); noise(0.5, 0.10, 420); await this.Z.over(0.8, k => u.chair(soft(k))); await this.wait(0.3); await this.say("yourturn3");
        } else { w.winston.up(); for (const d of (this.o.knows && this.o.knows("herpeg")) || []) this.peg.dot(...d); this.pegs.visible = true; this.pegs.position.copy(u.sill); } u.chair(1); if (this.o.at) this.o.at("table");
        w.lulu.obj.visible = false; this.cut("table"); await this.wait(0.4); await this.say("ifthebus");
        // the bus stop
        await this.turn("flag", () => this.slid); this.fact("busat", +this.C.flag.toFixed(3)); forks(22); w.connie.at("chord"); this.wait(1.7).then(() => { if (!this.gone) w.connie.at(); }); for (const f of [262, 330, 392, 523]) tone(f, 0.9, "triangle", 0.09, 0, 0.6); this.cheer(0.9); if (isWide()) { await this.wait(0.35); this.shows_(true); await this.wait(1.6); this.shows_(false); } else await this.wait(1.7); await this.quarter();
        // the clock shop
        await this.turn("awn", () => this.C.awn >= 1, 0.7); this.fact("shopat", +this.C.awn.toFixed(2)); this.cheer(0.5); await this.serves(); await this.wait(0.7);
        // the buttons
        await this.turn("row", () => this.C.closed() >= ROW - 1, 0.9); this.fact("rowat", this.C.row.map(v => +v.toFixed(3))); this.cheer(1); await this.wait(1.0); /* (however she has left all three of them, in the end) */ this.again_(); this.plays_ = false; this.step_ = "";
        await this.say("didiwin"); await this.say("onlytuesday"); w.lulu.obj.visible = true; this.hand_.g.visible = false; this.cut("gus"); w.gus.writes(true); await this.say("justthecorner"); await this.wait(0.5); this.cut("room"); await this.wait(1.6); this.end();
    }
    /** one piece: till it's where the player leaves it, and nobody touches it for a moment. Nobody comes: Connie takes her hand */
    async turn(what, ok, calm = 1.0) {
        this.step_ = what; this.plays_ = true; this.quiet = 0; this.still_ = 0; this.helped = 0; this.tried = 0; this.held_ = false; this.hopped = 0; this.touches(what, 0); this.hold_ = 0.6;
        for (;;) { await this.when(() => (ok() && !this.P && !this.run && this.still_ > calm) || this.agree || this.quiet > (this.helped ? T.again : T.helps) || (this.tried > T.most && (!this.P || this.tried > T.most + 15)), 1e6); if (this.agree) { this.agree = false; break; } if (ok() && (this.tried > T.most || this.still_ > calm && !this.P)) break; /* (whoever never lets go: her hand is taken off) */ if (this.P) { if (this.P.up) this.C.lift(this.P.up, 0); this.P = null; } await this.helps(what); this.helped++; this.quiet = 0; this.tried = T.most - 8; if (ok()) break; } this.step_ = "";
    }
    /** Connie's hand on hers. */
    async helps(what) {
        this.helping = true; this.held_ = false; this.u.who.connie.at(isWide() ? "nears" : "leans"); await this.wait(0.45); const C = this.C; if (what === "flag") { const a = C.flag; await this.Z.over(1.5, k => this.slides(lerp(a, C.green, soft(k)))); } else if (what === "awn") { this.touches("awn"); await this.wait(0.5); await this.Z.over(0.35, k => C.shut(k * 0.7)); this.snaps(); } else { const a = C.row[0], b = C.S - BTN / 2 - (ROW - 1) * BTN; await this.Z.over(1.7, k => { this.touches("row", 0); this.pushes(0, lerp(a, Math.min(b, a + 0.30), soft(k))); }); } this.helping = false; this.u.who.connie.at(); await this.wait(0.4);
    }
    /** a quarter past. They're used to it */
    async quarter() { const L = isWide(); if (L) this.shows_(true); this.u.ears(true); await this.wait(0.55); clocks(false); this.jolt = 0.7; await this.wait(1.35); this.u.ears(false); await this.wait(0.5); if (L) this.shows_(false); }
    /** a piece of cake, from the right: Peg's been past */
    async serves() { const c = this.cake; c.visible = true; noise(0.12, 0.05, 900); await this.Z.over(0.7, k => { const s = soft(k); c.position.set(lerp(0.75, 0.27, s), H0 + 0.05 * (1 - s), lerp(0.50, 0.425, s)); }); tone(900, 0.05, "sine", 0.05, 700); }
    /** lying down one only sees hands and bowls behind the table: so once the whole room */
    shows_(on) { this.u.who.lulu.obj.visible = on; this.cut(on ? "room" : "table"); }
    cheer(k) { this.jolt = Math.max(this.jolt || 0, k * 0.5); for (const n of ["tree1", "tree2", "winston", "gus", "curls", "mother"]) { const w = this.u.who[n]; if (w) { const l = w.look; w.look = new V3(this.O[0], TOP + 0.03, this.O[1]); this.u.eyes(w); this.Z.wait(2.8).then(() => { if (!this.gone) { w.look = l; this.u.eyes(w); } }); w.p.feel(n === "winston" ? "amused" : { smile: 1, glad: 0.7, open: 0.25, browL: 0.7, browR: 0.7 }); this.Z.wait(2.4).then(() => { if (!this.gone) w.p.feel(n === "gus" ? "content" : { smile: 0.5, squint: 0.1, browL: 0.4, browR: 0.4 }); }); } } }
    end() { this.done = true; if (this.o.then) this.o.then(this); }

    // ── stick and one button ──
    steers(dt) {
        const x = input.moveX || 0, y = -(input.moveY || 0), l = Math.hypot(x, y), N = this.nav || (this.nav = { t: 0, on: false }); if (this.step_ === "dots") { if (l > 0.2) { this.quiet = 0; this.aimed = true; this.bu = cl(this.bu + x * dt * 1.5, -0.86, 0.86); this.bv = cl(this.bv + y * dt * 1.5, -0.86, 0.86); } return; } if (!this.plays_ || this.helping) return; if (l < 0.35) { N.on = false; return; } this.quiet = 0; this.still_ = 0; const s = this.step_;
        if (s === "awn") { if (y < -0.5 && this.C.awn < 1 && !N.on) this.snaps(); N.on = true; return; } if (Math.abs(x) < 0.35) return; if (s === "flag") { if (!N.on || (N.t -= dt) <= 0) { N.t = N.on ? 0.075 : 0.28; this.slides(this.C.flag + Math.sign(x) * NOTCH); } N.on = true; } else if (s === "row") { N.on = true; const i = x > 0 ? 0 : ROW - 1; this.pushes(i, this.C.row[i] + x * dt * 0.34); }
    }
    presses() { if (this.step_ === "dots") return this.dabs(...(this.aimed ? [this.bu, this.bv] : this.next_())); if (!this.plays_ || this.helping) return; this.quiet = 0; if (this.step_ === "flag") this.takes(); else if (this.step_ === "awn") { if (this.C.awn < 1) this.snaps(); } else if (this.step_ === "row") this.nudges(0); this.still_ = 0; }

    every(dt, use) {
        this.quiet += dt; if (this.plays_ && !this.helping) this.tried = (this.tried || 0) + dt; if (this.idle === 0) this.quiet = 0; this.still_ = (this.P ? 0 : (this.still_ || 0) + dt); if (use) this.presses(); this.steers(dt); this.dabbing = Math.max(0, (this.dabbing || 0) - dt);
        if (this.step_ === "dots" && (this.quiet > T.dot || (this.dotting += dt) > T.dot * 2.5)) /* (a finger that never comes up paints one dot: the second is hers) */ this.dabs(...this.next_());
        { const w = this.offer(), n = w ? Math.floor(this.quiet / T.nudge) : 0; if (n > (this.hopped || 0)) this.hops(); this.hopped = n; this.spot = w; this.dips = Math.max(0, (this.dips || 0) - dt); }
        if (this.run) { const R = this.run, x = this.C.row[R.i], d = R.x - x; this.pushes(R.i, x + Math.sign(d) * Math.min(Math.abs(d), dt * 0.42)); this.still_ = 0; if (Math.abs(R.x - this.C.row[R.i]) < 1e-4 || Math.abs(d) < 1e-4) { this.run = null; this.again_(); } }
        this.C.update(dt); this.u.update(dt); this.jolt = Math.max(0, (this.jolt || 0) - dt * 2); this.C.g.position.y = H0 + 0.0022 * this.jolt * Math.abs(Math.sin(this.t * 38)); if (this.leaves_) { this.leaves_ += dt; const k = soft(cl((this.leaves_ - 0.45) / 0.8)), q = this.pegs.position.copy(this.u.sill), g = this.u.who.peg; q.x -= 0.16 * (1 - k); q.y += 0.15 * (1 - k); if (this.leaves_ > 1.25 && !this.clinks) { this.clinks = true; tone(1900, 0.06, "sine", 0.05, 1500); } g.p.hand = { x: q.x - 0.04, y: q.y - 0.004 + 0.03 * k, z: q.z + 0.070, w: 1 - soft(cl((this.leaves_ - 1.5) / 0.5)), g: 0.5 }; }
        { const c = this.u.who.connie, k = this.ck = lerp(this.ck || 0, this.helping && this.hx ? 1 : 0, tau(dt, 7)); c.p.hand = k > 0.02 && this.hx ? { x: this.hx.x + 0.02, y: this.hx.y + 0.055, z: this.hx.z + 0.02, w: k, g: 0.3 } : null; }
        const S = this.SHOTS.table; if (this.shot === "table") { const q = S.up(), f = Math.tan(q[6] * PI / 360), d = Math.hypot(q[1] - q[4], q[2] - q[5]); this.pxm = innerHeight / 2 / f / d; }
        if (this.brush.visible) { const g = this.peg.g.localToWorld(new V3(this.bu * HEAD, 0.098 + this.bv * HEAD, Math.sqrt(Math.max(0.05, 1 - this.bu ** 2 - this.bv ** 2)) * HEAD)); this.brush.position.lerp(g.add(new V3(0, 0.004, this.dabbing > 0.2 ? 0.001 : 0.012 - 0.008 * Math.sin((this.dips || 0) * 4 * PI) ** 2)), this.bset ? tau(dt, 22) : 1); this.bset = true; }
    }
    /** Lulu's hand: in from below, its fingers on whatever she's moving. When she isn't, it lies back at the edge of the table */
    late(dt) {
        const on = this.shot === "table" && this.plays_; this.hold_ = (this.P || this.run || this.helping ? 0.9 : (this.hold_ || 0) - dt); this.hk += ((on ? 1 : 0) - this.hk) * tau(dt, 7); this.hand_.g.visible = this.hk > 0.03 && this.shot === "table"; if (!this.hand_.g.visible) return; const C = this.C, [x, z] = this.O, [w, i, T] = this.on__ || ["flag", 0, null], r = this.hold_ > 0; let p;
        // (she holds a piece from beside, never from in front: her arm comes straight up from the edge of the table, so that it hides the least)
        const left = w === "row" ? i < ROW / 2 : false, s = left ? -1 : 1; if (w === "flag") p = new V3(C.shown + 0.026, 0.030, Z.far + 0.014); else if (w === "awn") p = new V3(C.shop.x + 0.066, 0.060 - 0.024 * C.awn, C.shop.z + 0.062); else if (w === "row") p = new V3(C.row[i] + s * (BTN / 2 + 0.007), 0.018, Z.near - 0.010); else p = new V3(T.x + T.r * 0.75, T.m.position.y + 0.02, T.z + 0.02);
        if (this.held_) this.hold_ = 0.9; if (!r) p.set(cl(p.x, -0.2, 0.2) + 0.04, 0.030, 0.215); C.holds(this.helping || this.held_ || this.P || this.run || this.pushing_ > 0 ? (w === "flag" ? C.stop : w === "awn" ? (C.awn < 1 ? C.shop : null) : w === "row" ? C.btn[i] : null) : null); this.pushing_ = Math.max(0, (this.pushing_ || 0) - dt); p.x += x; p.y += H0; p.z += z + (1 - soft(this.hk)) * 0.4;
        const k = this.hs = lerp(this.hs == null ? s : this.hs, s, tau(dt, 9)); if (!this.hx) this.hx = p.clone(); this.hx.lerp(p, tau(dt, r ? 26 : 5)); const f = new V3(-0.42 * k, -0.30, -0.86).normalize(), palm = new V3(-0.45 * k, -0.86, 0.24); palm.addScaledVector(f, -palm.dot(f)).normalize(); this.hand_.put(this.hx, f, palm, new V3(0.10 * k, 0.10, 0.99).normalize(), new V3(0.08 * k, 0.08, 0.99).normalize(), dt);
    }
    away() { this.unhand(); this.hand_.free(); this.u.dispose(); this.room.dispose(); }
}
for (const k of ["px", "ray"]) Cards.prototype[k] = Indoors.prototype[k];
