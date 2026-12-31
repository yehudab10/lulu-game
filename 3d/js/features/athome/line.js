// features/athome/line.js — 6.5 "MISS, THERE'S A LINE.", UPSTAIRS (chapter 6, docs/next/home/yourturn.md): THE HYDRANT AND THE STRIP ALONE, GRAY. storymode.html?storymode=1&athome=line · &from=strip: the car's there at once. Nobody in the room yet, no bow, no broom.
// THE HANDS   a finger on the red bead: it's flicked (sideways: that way) · a finger on the strip: it turns over · in the window it's the same: whoever taps the hydrant out there flicks it, anywhere else turns the strip · stick: over to the one or the other, and the button · nothing at all: after a while she turns the strip with her elbow
// Every press does something, always, and there's nothing that's right: so lap.js › hammering isn't asked here.
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { needEmpty, fullroom, TOP, SILL, BACK } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { windowView, AFTER } from "./answers.js";
import { Scene, V3, cl, lerp, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Hand } from "./hand.js";
import { needUpstairs } from "../fivemin/upstairs.js";
import { Corner } from "./linesim.js";
import { corner } from "./linecorner.js";
import { lineBoard, NEXT, BIG } from "./lineboard.js";
import { tone, noise } from "./sound.js";
export const need = () => Promise.all([needEmpty(), needUpstairs("lulu")]);
export const open = async (o = {}) => { await need(); return new Line(o); };
/** the lens goes in close: the corner by the bakery on the table, and over it the same corner in the window */
export const LENS = { line: { up: [0.51, 1.70, 1.80, 0.04, 0.72, -1.85, 41], wide: [0.62, 1.60, 1.95, 0.26, 0.66, -1.85, 31] } };
export class Line extends Scene {
    constructor(o) {
        super(o); const wide = isWide(), s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.said_ = []; this.jolt = 0; this.touch = 0; this.on_ = "bead";
        this.u = fullroom({ wide, people: false }); s.add(this.u.obj); this.u.lights(s); this.u.scene("empty"); this.u.dummies(false); this.B = bigBoard({ wide, low, light: true, loose: true, clear: [0.02, 0.57, 0.20, 0.26] }); this.B.row(1); this.B.shop({ x: -0.62, y: 0, z: 0.90 }); this.B.flag(-0.5, true); this.u.board.add(this.B.obj); this.V = windowView({ wide, low, loose: true, places: { stop: [-8.6, -15.0], bench: [8.4, -15.0] } }); this.V.hour(17.2); this.V.shopStands(1, AFTER); this.u.view.add(this.V.obj); this.u.update(1 / 30);
        this.C = new Corner((n, x) => this.happens(n, x)); this.O = corner(this.V, { low }); this.T = lineBoard({ wide }); this.B.obj.add(this.T.obj); const h = this.hand_ = new Hand({ size: 1.02, sleeve: 1.3, thin: 0.8 }); h.grip = { g: 0.55, ix: 0.10, th: 0.60 }; s.add(h.g); this.at = new V3(0.60, TOP + 0.16, 0.95); this.SHOTS = LENS; this.use(s, null); this.cut("line"); this.finger(); this.spot = () => this.sign(); if (o.from === "strip") { this.on_ = "strip"; this.C.comes(); }
    }
    place(id) { return this.B.obj.localToWorld(this.T.at(id, _a)); }
    /** (the ✋ stands over it, not on it) */ sign() { const v = this.place(this.on_); v.y += 0.045; return v; }
    happens(n, x) {
        this.said_.push([+this.C.t.toFixed(2), n]); const O = this.O, C = this.C, far = x => 1 - 0.5 * cl(Math.abs(x) / 9); if (n === "tk") { noise(0.012, 0.26, 3600); tone(1900 + 160 * (C.flicks % 3), 0.03, "triangle", 0.10, 1300); rumble(0.25, 0.1, 18); } if (n === "card") { noise(0.03, 0.16, 1500); noise(0.02, 0.22, 700, 0.09); tone(x > 0 ? 330 : 294, 0.05, "triangle", 0.07, 0, 0.09); rumble(0.25, 0.15, 30); }
        if (n === "hop") { tone(210, 0.12, "sine", 0.07, 420); this.big = true; } if (n === "thump") { const v = this.big ? 0.20 : 0.07; tone(120, 0.14, "sine", v, 62); noise(0.05, v * 0.8, 500); O.splash(C.hyd.x, C.hyd.z, 7); if (this.big) { this.jolt = 0.35; rumble(0.4, 0.3, 50); } this.big = false; } if (n === "patter") { tone(560, 0.02, "square", 0.014, 480); noise(0.015, 0.03, 2400); } if (n === "steps") noise(0.03, 0.022 * far(C.man.x), 900); if (n === "door") { tone(180, 0.06, "triangle", 0.06, 120); noise(0.06, 0.06, 500); }
        if (n === "land") { tone(150 + 22 * x, 0.12, "sine", 0.15, 70 + 9 * x); noise(0.05, 0.10, 420 + 60 * x); this.jolt = Math.max(this.jolt, 0.25); rumble(0.3, 0.25, 30); } if (n === "honk") for (const f of [392, 494]) tone(f, x ? 0.30 : 0.16, "sawtooth", 0.045, f * 0.98); if (n === "sigh") for (const f of [392, 494]) tone(f, 0.75, "sawtooth", 0.035, f * 0.80); if (n === "brake") tone(1300, 0.10, "triangle", 0.03, 1700); if (n === "tick") tone(980, 0.02, "square", 0.012); if (n === "park") tone(140, 0.08, "square", 0.04, 90); if (n === "out" || n === "in") { noise(0.05, 0.12, 380); tone(110, 0.07, "sine", 0.10, 70); } if (n === "bowl") tone(1240, 0.25, "sine", 0.05, 1200);
    }
    // ── what one does with them
    flicks(dir = 0) { this.T.flips(dir); this.C.flick(dir); this.did = true; this.on_ = "bead"; this.touch = 0.45; }
    turns() { this.C.turn(); this.did = true; this.on_ = "strip"; this.touch = 0.45; this.C.comes(); }
    /** what's meant by a finger there: on the table whatever's nearer; in the window the hydrant, if it's near it, and otherwise the row */
    meant(x, y) { const d = v => { const q = this.px(v); return Math.hypot(q[0] - x, q[1] - y); }, sill = this.px(_b.set(0, SILL, BACK))[1], view = id => this.V.obj.localToWorld(this.O.at(id, _b)); if (y < sill) return d(view("hydrant")) < 46 || !this.C.man.inside && d(view("man")) < 34 ? "bead" : "strip"; const b = d(this.place("bead")); let s = 1e9; for (const u of [-2, -1, 0, 1, 2]) { this.place("strip"); _a.x += u * NEXT * BIG; s = Math.min(s, d(_a)); } return b < s + 6 ? "bead" : "strip"; }
    finger() {
        const el = document.getElementById("scene"); let id = null, x0 = 0; const down = e => { if (id != null || this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; this.idle = 0; if (this.meant(e.clientX, e.clientY) === "strip") return void this.turns(); id = e.pointerId; x0 = e.clientX; this.on_ = "bead"; this.T.hit(); this.touch = 0.45; }, off = d => { id = null; this.flicks(Math.abs(d) > 12 ? cl(d / 60, -1, 1) : 0); }, move = e => { if (id === e.pointerId && Math.abs(e.clientX - x0) > 22) off(e.clientX - x0); }, up = e => { if (id === e.pointerId) off(e.clientX - x0); }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    every(dt, use) {
        const C = this.C, x = input.moveX || 0, l = Math.hypot(x, input.moveY || 0); if (l < 0.25) this.rest = true; else if (l > 0.55 && this.rest) { this.rest = false; if (Math.abs(x) > 0.4) this.on_ = this.on_ === "bead" ? "strip" : "bead"; } if (use) { if (this.on_ === "bead") { this.T.hit(); this.flicks(); } else this.turns(); }
        // (nobody does anything: the one that honked comes by himself, and just as he's nearly in, her elbow turns the strip; that's how one learns that it turns)
        if (C.friends || this.idle > 5) C.comes(); if (this.idle > 9 && C.car.st === "back" && C.car.u > 0.55 && !this.elbow) { this.elbow = true; this.turns(); } if (C.friends && this.on_ === "bead" && !this.led) { this.led = true; this.on_ = "strip"; }
        C.update(dt); this.T.see(C, dt); this.O.see(C, dt); this.B.update(dt); this.V.update(dt); this.u.update(dt); if (this.jolt > 0.01) { this.jolt *= Math.exp(-dt * 8); this.shake = 0.003 * this.jolt; } this.spot = this.touch > 0 || this.idle < 1.4 && this.did ? null : () => this.sign(); this.poses(dt);
    }
    poses(dt) {
        const W = isWide(), on = (this.touch -= dt) > 0; if (on) { this.place(this.on_); _c.copy(_a); _c.y += 0.012 + 0.05 * cl(1 - this.touch / 0.45) ** 0.5; _c.z += 0.012; _c.x += 0.006; } else _c.set(W ? 0.62 : 0.50, TOP + 0.10, W ? 0.74 : 0.62); this.at.lerp(_c, tau(dt, on ? 34 : 6)); const g = this.hand_.grip; g.ix = lerp(g.ix, on && this.touch > 0.25 ? 0.05 : 0.30, tau(dt, 20)); const f = _d.set(-0.42, -0.62, -0.66).normalize(), palm = _e.set(-0.35, -0.80, 0.30); palm.addScaledVector(f, -palm.dot(f)).normalize(); this.hand_.put(this.at, f, palm, _f.set(0.42, 0.16, 0.89).normalize(), _g.set(0.40, 0.10, 0.91).normalize(), dt);
    }
    away() { this.unhand(); this.hand_.free(); this.O.dispose(); this.T.dispose(); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
const [_a, _b, _c, _d, _e, _f, _g] = Array.from({ length: 7 }, () => new V3());
Line.prototype.px = Indoors.prototype.px; Line.prototype.ray = Indoors.prototype.ray;
