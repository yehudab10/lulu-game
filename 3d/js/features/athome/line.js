// features/athome/line.js — 6.5 "MISS, THERE'S A LINE.", UPSTAIRS (chapter 6, docs/next/home/yourturn.md): the hydrant, the strip, and what's knocking. storymode.html?storymode=1&athome=line · &toy=1: only the two things on the table, and one can play with them forever · &from=strip: the car's there at once · &from=knock | hers | leave: from there on.
// THE HANDS   a finger on the red bead: it's flicked (sideways: that way) · a finger on the strip: it turns over · in the window it's the same: whoever taps the hydrant out there flicks it, anywhere else turns the strip · stick: over to the one or the other, and the button · nothing at all: Lulu does it herself
// Every press does something, always, and never the same thing twice running (linesim.js › ORDER); there's nothing that's right: so lap.js › hammering isn't asked here. Whoever plays is through sooner than whoever does nothing.
// THE ORDER    first the hydrant (25 s at the most), then the strip (22 or so, with its end; when he gets out of his car for the first time, the lens goes over there), and in the middle of the fun: knock, knock, knock.
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import * as THREE from "three";
import { needEmpty, needFullroom, fullroom, TOP, SILL, BACK, WIN, TOPS } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { windowView, AFTER } from "./answers.js";
import { Scene, V3, cl, lerp, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { unseen } from "./unseen.js";
import { Indoors } from "./indoors.js";
import { Hand } from "./hand.js";
import { needUpstairs } from "../fivemin/upstairs.js";
import { Corner } from "./linesim.js";
import { corner } from "./linecorner.js";
import { lineBoard, NEXT, BIG } from "./lineboard.js";
import { tone, noise } from "./sound.js";
import { lineears, KNOCK } from "./lineears.js";
import { layout65, SHOTS65, LOOKS, SIX, apron, found, pile } from "./lineroom.js";
import { crowd } from "./bowroom.js";
import { broomhouse, windows } from "./broomhouse.js";
import { brassBell } from "./brassbell.js";
import { HOUSE } from "./boardplan.js";
import "./turnlines.js";
import { hangs } from "./hairspoon.js";
import { sixStays } from "./sixstays.js";
import { STANDS } from "./bigbow.js";
import { LAMPS64, POSTS } from "./hillroom.js";
export const need = (o = {}) => (o.toy ? Promise.all([needEmpty(), needUpstairs("lulu")]) : needFullroom());
export const open = async (o = {}) => { await need(o); return new Line(o); };
/** the lens goes in close: the corner by the bakery on the table, and over it the same corner in the window */
export const LENS = { line: { up: [0.51, 1.80, 1.80, 0.04, 0.78, -1.85, 41], wide: [0.80, 1.50, 1.40, 0.22, 0.545, -1.85, 32.5] } };
/** (it's knocking: the lens goes over to where it's coming from, and nearer) */
LENS.knocks = { up: [0.12, 1.46, 1.10, -0.13, 0.87, -0.20, 40], wide: [0.40, 1.36, 1.16, -0.02, 0.86, -0.30, 32] };
/** (he's in, at last: nearer to the window, and a bit to the left, so that the post isn't in front of what stops beside him) */
LENS.joke = { up: [0.02, 1.56, 0.85, -0.10, 0.90, -1.85, 41], wide: [0.22, 1.46, 0.95, 0.06, 0.80, -1.85, 32] };
/** THE SECONDS. hydrant: so long at the most until the strip's turn (knows: and whoever's flicked it three times herself needn't wait longer than that) · of the strip, as long as it's being played with: Connie · the man in the apron · turns: then he gets his place at last (enough: she's played with it, with her own hand, and has let go of it), again: at least so long she's back at it in between · last: so long that takes at the most, and then it knocks · quiet: from the moment the broom's gone to the first word */
/** (he gets out of his car: over to him, close. The house and the strip aren't in the picture then, and a finger anywhere turns the strip) */
LENS.near = { up: [0.10, 1.34, -0.35, -0.20, 0.94, -2.75, 33], wide: [0.16, 1.26, -0.20, -0.10, 0.92, -2.75, 26] };
/** where the hydrant stands while the man in the apron looks at it (and how much further on is the one it belongs to) */
const LOOKED = { up: [-2.6, -4.4], wide: [-2.0, -5.0] };
export const T65 = { come: 1.1, hydrant: 22, knows: 12, near: 9, laugh: 3.4, apron: 7, turns: 14, enough: 9, lets: 2.5, again: 1.5, last: 29, bends: 4.5, takes: 4, quiet: 1.6 };
/** the lamps of 6.4, except the ones that would stand in front of the bakery */ const LIGHTS = POSTS.filter(x => Math.abs(x) > 3);
/** the bow, over the bakery and not in front of it, as it was down in the street a moment ago: where its crossing is, and how large it still is from here */
const HANGS = { up: [0.15, 1.95], wide: [0.15, 1.80], s: 0.7 }, BOW = w => { const S = STANDS[w ? "wide" : "up"], [x, y] = HANGS[w ? "wide" : "up"], k = HANGS.s; return { at: [x - S.at[0] * k, y - S.at[1] * k, S.at[2] * (1 - k)], s: k }; };
/** the boxes the lens never leaves as long as it's in the room: at her pocket, with Lulu beside the table, and otherwise */
export const EYES = { room: [[-0.95, 1.0, -0.75], [1.95, 2.4, 3.3]], hers: [[0.2, 1.36, 3.64], [0.72, 1.62, 4.04]], pocket: [[-0.05, 1.1, 3.1], [0.42, 1.23, 3.3]] };
export class Line extends Scene {
    constructor(o) {
        super(o); const wide = isWide(), s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.said_ = []; this.jolt = 0; this.touch = 0; this.on_ = "bead";
        this.u = fullroom({ wide, people: !o.toy, apart: true, shades: true }); s.add(this.u.obj); if (!o.toy) { layout65(this.u); hangs(this.u.who.lulu.p, x => (s.own(x), x)); } this.u.lights(s); this.u.scene("empty"); this.u.dummies(false); this.B = bigBoard({ wide, low, light: true, loose: true, clear: [0.02, 0.57, 0.14, 0.26], lamps: LAMPS64.filter(q => q[0] < 0.02) }); this.B.row(1); this.B.shop({ x: -0.62, y: 0, z: 0.90 }); this.B.flag(-0.5, true); this.u.board.add(this.B.obj); this.V = windowView({ wide, low, loose: true, places: { stop: [-8.6, -15.0], bench: [8.4, -15.0] }, lamps: LIGHTS }); this.V.hour(17.2); this.V.shopStands(1, AFTER); this.u.view.add(this.V.obj); this.u.update(1 / 30);
        this.C = new Corner((n, x) => this.happens(n, x)); this.O = corner(this.V, { low }); this.T = lineBoard({ wide }); this.B.obj.add(this.T.obj); if (!o.bare) { this.Six = sixStays({ u: this.u, B: this.B, V: this.V, wide, low, sea: this.O.water, bow: BOW(wide), posts: LIGHTS, h: 0.55, plain: low /* (so far away nobody sees who's at the wheel) */ }); this.O.ground = this.Six.O; } if (low) this.lessens();  const h = this.hand_ = new Hand({ size: 1.02, sleeve: 1.3, thin: 0.8 }); h.grip = { g: 0.55, ix: 0.10, th: 0.60 }; s.add(h.g); this.at = new V3(0.60, TOP + 0.16, 0.95); this.SHOTS = { ...LENS, ...SHOTS65 }; this.E = lineears(); this.beat = "play"; this.part = "hydrant"; this.fun = 0; this.S_ = 0; this.D = { roar: 0, hers: 0 }; this.use(s, null); this.cut("line"); this.finger(); this.spot = () => this.sign(); if (o.from === "strip") { this.part = "strip"; this.on_ = "strip"; this.C.comes(); }
        if (!o.toy) { this.A = apron(this.u); this.F_ = found(this.u); this.P_ = pile(this.u); this.Q = brassBell(this.u, { over: "door" }); this.H_ = broomhouse(); this.X_ = windows(); this.go(() => this.story()); }
    }
    /** on a weak phone: what the lens can't ever see in here isn't drawn. In the window that's all of the street beyond its edges and every back; on the table the undersides (EYES: it never leaves these boxes, homeline2.js) */
    lessens() {
        const { V, B, u } = this, by = (o, l) => l.map(n => o.getObjectByName(n)).filter(Boolean), x = this.u.L.win; u.obj.updateMatrixWorld(true); this.less = [unseen(by(V.obj, ["Street", "Shine", "Bubbe", "ClockShop", "Corner", "BowShadow"]), { views: EYES, hole: [x - WIN / 2, x + WIN / 2, SILL, TOPS, BACK], lift: 1.6 }), unseen(by(u.obj, ["Glued", "Green", "Glow", "Coney", "GluedHalf", "RoomGray", "TableGray"]), { views: EYES, lift: 0.12 })];
    }
    cut(name, over) { super.cut(name, over); const at = this.from = { hers: "hers", looks: "hers", pocket: "pocket" }[name] || "room"; if (this.less) this.less.forEach(l => l.sees(at)); }
    place(id) { return this.B.obj.localToWorld(this.Six ? this.Six.on(this.T.at(id, _a)) : this.T.at(id, _a)); }
    /** (the ✋ stands over it, not on it) */ sign() { const v = this.place(this.on_); v.y += 0.045; return v; }
    happens(n, x) {
        this.said_.push([+this.C.t.toFixed(2), n]); const O = this.O, C = this.C, E = this.E, far = x => 1 - 0.5 * cl(Math.abs(x) / 9), here = this.shot === "line"; if (n === "tk") { E.tk(C.flicks); if (here) rumble(0.25, 0.1, 18); } if (n === "card") { E.card(); rumble(0.25, 0.15, 30); }
        if (n === "hop") { tone(210, 0.12, "sine", 0.07, 420); this.big = true; } if (n === "thump") { const v = this.big ? 0.20 : 0.07; tone(120, 0.14, "sine", v, 62); noise(0.05, v * 0.8, 500); O.splash(C.hyd.x, C.hyd.z, 7); if (this.big && here) { this.jolt = 0.35; rumble(0.4, 0.3, 50); } this.big = false; } if (n === "spurt") { O.splash(C.hyd.x, C.hyd.z, 12, 1.5); noise(0.28, here ? 0.09 : 0.05, 3200); } if (n === "out" && !this.seen_ && this.shot === "line" && this.beat === "play" && !this.closing && !this.o.toy && !C.had) { this.seen_ = true; this.part = "strip"; this.cut("near", 0.8); } if (n === "patter") { tone(560, 0.02, "square", 0.014, 480); noise(0.015, 0.03, 2400); } if (n === "steps") noise(0.03, 0.022 * far(C.man.x), 900); if (n === "door") { tone(180, 0.06, "triangle", 0.06, 120); noise(0.06, 0.06, 500); }
        if (n === "land") { E.bump(x); if (here) { this.jolt = Math.max(this.jolt, 0.25); rumble(0.3, 0.25, 30); } } if (n === "honk") { if (x) E.horn(1, 0.6); else E.beep(); } if (n === "sigh") E.horn(0); if (n === "brake") tone(1300, 0.10, "triangle", 0.03, 1700); if (n === "tick") tone(980, 0.02, "square", 0.012); if (n === "park") tone(140, 0.08, "square", 0.04, 90); if (n === "out" || n === "in") { noise(0.05, 0.12, 380); tone(110, 0.07, "sine", 0.10, 70); } if (n === "bowl") tone(1240, 0.25, "sine", 0.05, 1200);
        // (what they laugh at, behind her: how funny it is, each time a little more; it dies down by itself)
        const L = { row: 0.34, thump: this.said_.length < 9 ? 0.35 : 0.08, honk: 0.22, sigh: 0.6, bowl: 0.5 }[n]; if (L && this.beat === "play") this.fun = Math.min(1, this.fun + L);
    }
    // ── what one does with them
    /** (herself: nobody's doing anything, and Lulu does it) */
    flicks(dir = 0, herself = false) { if (!herself && this.part === "hydrant") this.own = (this.own || 0) + 1; this.T.flips(dir); this.C.flick(dir); this.did = true; this.on_ = "bead"; this.touch = 0.45; this.often = (this.often || 0) + 1; }
    turns(herself = false) { const H = this.C.him; if (this.closing || !herself && (this.shot === "apron" || !this.o.toy && this.part === "strip" && !this.hung && this.S_ > 3 && (H.inside && this.C.car.st !== "back" || H.st === "left") && !(this.shot === "laugh" && this.once))) return void this.flicks(); if (this.shot === "laugh") this.once = false; /* (while the man in the apron's looking he parks, and nobody takes the gap away from him; and whoever keeps on turning it while he's still driving doesn't send him round and round: then it's the hydrant that hops. While they laugh: once) */ /* (while the hydrant's still at it: once, and the sign goes back to it; the second time it's the strip's turn) */ if (this.part === "hydrant" && !this.o.toy) { this.tried = (this.tried || 0) + 1; if (this.tried > 1) this.part = "strip"; else this.again = true; } this.last = this.t; this.often = 0; this.C.turn(); this.did = true; this.on_ = "strip"; this.touch = 0.45; this.C.comes(); }
    /** what's meant by a finger there: on the table whatever's nearer; in the window the hydrant, if it's near it, and otherwise the row */
    meant(x, y) { const d = v => { const q = this.px(v); return Math.hypot(q[0] - x, q[1] - y); }, sill = this.px(_b.set(0, SILL, BACK))[1], view = id => this.V.obj.localToWorld(this.O.at(id, _b)); if (y < sill) return d(view("hydrant")) < 46 || !this.C.man.inside && d(view("man")) < 34 ? "bead" : "strip"; const b = d(this.place("bead")); let s = 1e9; for (const u of [-2, -1, 0, 1, 2]) { this.place("strip"); _a.x += u * NEXT * BIG; s = Math.min(s, d(_a)); } return b < s + 6 ? "bead" : "strip"; }
    finger() {
        const el = document.getElementById("scene"); let id = null, x0 = 0; const down = e => { if (id != null || this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; this.idle = 0; if (this.asks) { this.asks.hit = true; return; } if (this.beat !== "play") return; this.mine = (this.mine || 0) + 1; if (this.shot !== "line") return void this.turns(); /* (a finger on the sign means what the sign stands over, not what's nearest to the finger) */ if (e.target !== el ? this.on_ === "strip" : this.meant(e.clientX, e.clientY) === "strip") return void this.turns(); id = e.pointerId; x0 = e.clientX; this.on_ = "bead"; this.T.hit(); this.touch = 0.45; }, off = d => { id = null; this.flicks(Math.abs(d) > 12 ? cl(d / 60, -1, 1) : 0); }, move = e => { if (id === e.pointerId && Math.abs(e.clientX - x0) > 22) off(e.clientX - x0); }, up = e => { if (id === e.pointerId) off(e.clientX - x0); }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    // ── WHAT HAPPENS, from her chair on
    /** who's in the room, in this picture */
    shows(n, mood = "") { const u = this.u; u.scene(n); u.says(null); if (mood) crowd(u, mood); return u; }
    async story() {
        const busy = () => ["keeps", "left", "looks"].includes(this.C.him.st), o = this.o, C = this.C, D = this.D, u = this.u, W = isWide(), from = { knock: 1, hers: 2, leave: 3 }[o.from] || 0; if (o.know) o.know("followed", true); if (!from) {
            // the bakery on the table, right where she's just been: she finds it at once
            this.shows("play65"); this.cut("come"); await this.wait(0.35); if (this.shot === "come") this.cut("line", T65.come);
            // the hydrant, until they're friends · and the strip, which has no end
            { const t0 = this.t; await this.when(() => this.part === "strip" || C.friends || this.mine >= 3 && this.t - t0 > T65.knows || this.t - t0 > T65.hydrant - 3 * Math.min(3, this.own || 0), T65.hydrant); /* (each one of her own is three seconds less) */ } if (this.part !== "strip") { await this.wait(C.friends ? 1.6 : 0); this.part = "strip"; } C.comes(); if (this.on_ === "bead") this.on_ = "strip"; this.S_ = 0; const most = this.t + 55;
            // (he's stood in the gap, and in the road when it was gone: that's what Connie's crying about)
            await this.when(() => C.had, 30); await this.wait(0.25); await this.laughs(); const s0 = Math.max(T65.apron, this.S_ + T65.again);
            await this.when(() => this.S_ >= s0 && this.t - (this.last || 0) > 0.9 && !busy() || this.S_ >= s0 + 4 && !busy() || this.S_ >= s0 + 7, 30); await this.hangs(); const s1 = Math.max(T65.turns, this.S_ + 1);      /* (the last turn, right after it, is hers as well) */
            // (whoever keeps on turning it over goes on doing so; whoever has stopped doesn't have to wait for the others)
            await this.when(() => this.S_ >= s1 || C.had && this.mine && this.S_ >= T65.enough && this.t - (this.last || 0) > T65.lets || this.t > most, 80); await this.when(() => C.had, 12);
            // THE LAST TURN comes to its end, and at last he gets his place. (Whoever taps now flicks the hydrant: something always happens.) And then somebody comes along for a walk
            this.closing = true; await this.when(() => !C.row.go && !C.line.length && C.him.st !== "left", 6); if (C.row.side > 0) C.turn(); C.hurries(); const n = C.jokes || 0; void this.when(() => C.car.st === "parked" || C.car.st === "out", T65.last).then(() => { if (this.closing && this.shot === "line") this.cut("joke", 2.2); }); const ok = await this.when(() => (C.jokes || 0) > n, T65.last) || C.him.st === "looks" && await this.when(() => (C.jokes || 0) > n, 4); this.why = ok ? "" : [C.car.st, C.him.st, C.man.st, C.friends, C.row.side, C.car.x.toFixed(1), C.man.x.toFixed(1), C.hyd.x.toFixed(1)].join(" "); await this.wait(0.8); this.closing = false;
        }
        if (from < 2) await this.knocking(); if (from < 3) await this.hers(); await this.leaves(); this.done = true; if (o.know) o.know("broom", true); if (o.end) o.end();
    }
    /** she's in tears; most of them are */
    async laughs() { const D = this.D; this.shows("laugh65", "roar"); this.u.who.connie.p.feel(LOOKS.crying); this.cut("laugh"); this.E.laughs(1); this.E.snort(); D.hers = 1; D.roar = 1; this.once = true; this.u.merry = D.now = 1; await this.wait(T65.laugh); D.hers = D.roar = 0; this.fun = 0.5; this.back(); }
    /** the man in the apron, for the first time today: what's so funny? */
    async hangs() {
        const u = this.shows("apron65"), w = u.L.apron65.way; this.fun = 0.25; this.C.stands(...LOOKED[isWide() ? "wide" : "up"]); this.alone = true; u.gaze(new V3(u.L.win, 0.9, -7), 0); u.goes("stoveman", w.to, { v: 1.25, from: w.from }); this.cut("apron"); await this.wait(4.4); this.alone = false; u.who.stoveman.p.feel({ smile: 0.45, squint: 0.1, browL: 0.35, browR: 0.35 }); await this.wait(0.7); this.A.does(1); await this.wait(0.75); this.A.does(2); noise(0.10, 0.07, 1300); await this.wait(0.45); u.gaze(new V3(this.A.at, 1.6, BACK), 0); u.who.stoveman.ry0 = Math.PI; u.goes("stoveman", [w.hook], { v: 0.95 }); await this.wait(0.8); this.A.does(3); await this.wait(0.45); noise(0.05, 0.06, 900); this.A.does(4); this.C.notyet = true; this.C.hurries(); /* (the two who come along for a walk set off now: nobody waits for them afterwards. He only looks once one sees it) */ await this.wait(0.35); u.goes("stoveman", [w.off], { v: 0.8 }); await this.wait(1.5); this.C.notyet = false; this.hung = true; this.back();
    }
    back() { if (this.gone || this.beat !== "play") return; this.shows("play65"); this.cut("line"); }
    /** very small, from the building; the board doesn't know yet where it's coming from, and the fun goes on. And she bends down */
    async knocking() {
        if (this.shot !== "line" && this.shot !== "joke") { this.shows("play65"); this.cut("line"); } this.beat = "knock"; this.knock = 0; this.E.knocks(1); this.fun = Math.max(this.fun, 0.7); await this.wait(0.95); this.spot = null; this.cut("knocks", 1.3); await this.wait(0.8); await this.hand(() => this.B.obj.localToWorld(_h.set(HOUSE[isWide() ? "wide" : "up"][0], HOUSE.h * 0.62, HOUSE[isWide() ? "wide" : "up"][1] + HOUSE.d / 2)), T65.bends);
        // down there: it goes on knocking till two fingers come
        const B = this.H_; this.beat = "broom"; this.hand_.g.visible = false; Object.assign(this.SHOTS, B.SHOTS); this.use(B.set, null); B.set.camera.near = 0.008; this.cut("broom"); await this.wait(0.9); await this.hand(() => B.hold(_h), T65.takes); B.take(() => { this.E.quiet(); this.beat = "quiet"; this.t0 = this.t; this.fun = 0; rumble(0.3, 0.2, 25); }); await this.when(() => B.gone, 3); await this.wait(0.15);
    }
    /** nobody laughs, nobody knocks. She looks at it */
    async hers() {
        const u = this.u, W = isWide(), F = this.F_; if (this.beat !== "quiet") { this.E.quiet(); this.beat = "quiet"; this.t0 = this.t; } this.use(this.room, null); this.shows("hers65", "content"); for (const n in u.who) if (n !== "lulu" && u.who[n].obj.visible) u.who[n].p.feel(LOOKS.quiet); u.gaze(u.who.lulu.obj.position.clone().setY(1.2), 0, { hers: false }); F.shows("holds"); this.cut("looks"); await this.wait(0.9);
        // her pocket, from near: there's a pen in it already
        { const q = F.at(new V3()), e = [q.x - 0.42, q.y + 0.34, q.z + 1.20]; this.SHOTS.pocket = { up: [...e, q.x + 0.02, q.y + 0.07, q.z, 21], wide: [...e, q.x + 0.02, q.y + 0.05, q.z, 16] }; } void this.every_(0.62, k => F.puts(k)); this.cut("pocket"); await this.wait(0.62); F.shows("pocket"); noise(0.05, 0.05, 1500); void this.every_(0.5, k => F.outs(k)); await this.wait(0.85);
        u.who.lulu.p.look(new V3(0.7, 1.3, 4)); this.cut("hers"); await this.when(() => this.t - this.t0 >= T65.quiet + 1.6, 4); u.who.winston.p.feel(LOOKS.kind); u.says("winston"); u.who.lulu.p.look(u.who.winston.p.B.head.getWorldPosition(new V3())); await this.say("thatishers"); u.says(null); await this.wait(0.35); u.who.lulu.p.look(new V3(0.6, 1.0, 3.4)); u.says("lulu"); await this.say("giveitback"); u.says(null); await this.wait(0.55);
        // the bell; nobody turns round for it
        this.Q.ring(); this.E.bell(); await this.wait(1.4);
    }
    /** plates are put on plates. Six of them are at the coats at once */
    async leaves() {
        const u = this.u; this.beat = "leave"; for (let i = 0; i < 3; i++) { this.E.plate(i); if (i === 1) u.who.lulu.p.look(new V3(2.4, 1.0, 0.6)); await this.wait(0.42 + 0.08 * i); } this.F_.shows(""); this.P_.m.visible = true; this.shows("leave65"); for (const n of SIX) u.who[n].p.feel({ smile: 0.2, browL: 0.3, browR: 0.3, press: 0.2 }); u.gaze(new V3((u.L.door[0] + u.L.door[1]) / 2, 1.2, -4), 0); this.cut("leave"); this.E.plate(3); await this.wait(0.45); this.E.plate(4); this.E.nights();
        const out = u.L.leave65.out; ["stoveman", "win1", "robe", "curls", "arm", "win2"].forEach((n, i) => { const w = u.who[n]; u.goes(n, [out[0], out[1]], { v: 1.0 + 0.05 * (i % 3), wait: 0.2 + i * 0.50 }); void this.when(() => w.z < BACK - 0.95, 12).then(() => { w.obj.visible = false; }); }); u.says(["robe", "win1"]); await this.wait(2.2); u.says(null); await this.when(() => SIX.every(n => !u.who[n].obj.visible), 8); await this.wait(0.4);
        // and in the house on the table: somebody stood there
        const X = this.X_; Object.assign(this.SHOTS, X.SHOTS); this.use(X.set, null); this.cut("windows"); await this.wait(2.8);
    }
    /** k runs from 0 to 1 in s seconds */ async every_(s, f) { const t0 = this.t; this.run_ = { t0, s, f }; await this.wait(s); f(1); this.run_ = null; }
    every(dt, use) {
        // (somebody who only holds a stick hasn't done anything here)
        if (use) this.hand0 = this.t; const idle = this.t - Math.max(this.hand0 || 0, this.last || 0);
        const C = this.C, x = input.moveX || 0, l = Math.hypot(x, input.moveY || 0), play = this.beat === "play", line = this.shot === "line"; if (l < 0.25) this.rest = true; else if (l > 0.55 && this.rest) { this.rest = false; if (Math.abs(x) > 0.4) { this.on_ = this.on_ === "bead" ? "strip" : "bead"; this.often = 0; } } if (use && play) { this.mine = (this.mine || 0) + 1; if (this.on_ === "bead" && line) { this.T.hit(); this.flicks(); } else this.turns(); }
        if (this.beat === "play" || this.beat === "knock") {
            // (nobody does anything: she flicks it herself; and later the one that honked comes by himself, and just as he's nearly in, the first time, her elbow turns the strip if nobody else does; that's how one learns that it turns)
            const near = this.shot === "near"; if (near && (this.beat !== "play" || this.st > T65.near)) this.back(); if (play && (line || near)) { if (this.part === "strip") this.S_ += dt; if (!this.o.toy) { if (this.part === "hydrant" && !C.flicks && (idle > 4.5 || this.t > 8)) { this.T.hit(); this.flicks(0, true); } } else if (C.friends || idle > 5) C.comes(); { const H = C.him; if (!C.had && C.car.st === "back" && (idle > 2.5 && C.car.u > 0.55 || C.car.u > 0.85)) this.turns(true); if (!C.had && idle > 2.2 && !H.inside && H.st === "keeps" && H.got && H.s > 2.0) { this.turns(true); } } /* (three times the one thing: the sign goes over to the other. It never takes the hydrant away from a finger that likes it) */ if (this.often >= 3 && this.touch <= 0) { this.often = 0; this.on_ = "strip"; } if (this.again && this.touch <= 0) { this.again = false; if (this.part === "hydrant") this.on_ = "bead"; } if (C.friends && this.on_ === "bead" && !this.led) { this.led = true; this.on_ = "strip"; } }
            if (this.alone) C.calm = true; if (this.shot !== "laugh") C.update(dt); this.T.see(C, dt); this.O.see(C, dt); this.B.update(dt); this.V.update(dt); if (this.Six) this.Six.update(dt); this.spot = play && line && !(this.touch > 0 || idle < 3 && this.did) ? () => this.sign() : null;
        }
        // the knocks come again and again, a little louder each time, till they're answered
        if ((this.beat === "knock" || this.beat === "broom") && !this.H_.taken) { this.knock += dt; if (this.knock > KNOCK.again * this.kn_()) { this.knock = 0; this.k_ = Math.min(4, (this.k_ || 1) + 1); this.E.knocks(this.k_); if (this.beat === "broom") this.H_.knocks(); } } if (this.set === this.H_?.set) this.H_.update(dt);
        this.fun *= Math.exp(-dt * (this.beat === "quiet" ? 40 : 0.16)); if (this.beat !== "quiet" && this.beat !== "leave" && !this.o.toy) this.E.laughs(this.D.roar ? 1 : this.fun); this.E.tick(dt);
        if (this.set === this.room) { const D = this.D, u = this.u; D.now = lerp(D.now || 0, D.roar, tau(dt, D.roar ? 22 : 1.6)); D.my = lerp(D.my || 0, D.hers, tau(dt, 9)); u.merry = D.now; u.hers = D.my; if (this.run_) this.run_.f(cl((this.t - this.run_.t0) / this.run_.s)); u.update(dt); if (this.A) { this.A.update(dt); this.F_.update(); this.Q.update(dt); } } if (this.jolt > 0.01) { this.jolt *= Math.exp(-dt * 8); this.shake = 0.003 * this.jolt; } this.hand_.g.visible = line; if (line) this.poses(dt);
    }
    /** what's outside is only drawn while one can look out, and the bow only while one sees it */
    lens(dt) { super.lens(dt); if (this.set !== this.room || !this.Six) return; const X = this.u.L.win; this.glass = this.glass || new THREE.Box3(new V3(X - WIN / 2, SILL, BACK - 0.1), new V3(X + WIN / 2, TOPS, BACK)); const c = this.room.camera; this.u.view.visible = _fr.setFromProjectionMatrix(_pm.multiplyMatrices(c.projectionMatrix, _iv.copy(c.matrixWorld).invert())).intersectsBox(this.glass); this.Six.W.obj.visible = ["come", "line", "near", "joke", "knocks"].includes(this.shot); const far = this.Six.W.obj.visible || this.shot === "apron"; this.O.far(far); this.gran = this.gran || this.V.obj.getObjectByName("Bubbe"); this.shade = this.shade || this.V.obj.getObjectByName("BowShadow"); if (this.gran && !far) this.gran.visible = false; if (this.shade) this.shade.visible = this.Six.W.obj.visible; }
    kn_() { return this.beat === "broom" ? 0.80 : 1; }
    poses(dt) {
        const W = isWide(), on = (this.touch -= dt) > 0; if (on) { this.place(this.on_); _c.copy(_a); _c.y += 0.012 + 0.05 * cl(1 - this.touch / 0.45) ** 0.5; _c.z += 0.012; _c.x += 0.006; } else _c.set(W ? 0.62 : 0.50, TOP + 0.10, W ? 0.74 : 0.62); this.at.lerp(_c, tau(dt, on ? 34 : 6)); const g = this.hand_.grip; g.ix = lerp(g.ix, on && this.touch > 0.25 ? 0.05 : 0.30, tau(dt, 20)); const f = _d.set(-0.42, -0.62, -0.66).normalize(), palm = _e.set(-0.35, -0.80, 0.30); palm.addScaledVector(f, -palm.dot(f)).normalize(); this.hand_.put(this.at, f, palm, _f.set(0.42, 0.16, 0.89).normalize(), _g.set(0.40, 0.10, 0.91).normalize(), dt);
    }
    away() { this.unhand(); this.E.stop(); if (this.A) { this.A.dispose(); this.F_.dispose(); this.P_.dispose(); this.Q.dispose(); this.H_.dispose(); this.X_.dispose(); } this.hand_.free(); if (this.Six) this.Six.dispose(); this.O.dispose(); this.T.dispose(); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _iv = new THREE.Matrix4();
const [_a, _b, _c, _d, _e, _f, _g, _h] = Array.from({ length: 8 }, () => new V3());
Line.prototype.px = Indoors.prototype.px; Line.prototype.ray = Indoors.prototype.ray;
