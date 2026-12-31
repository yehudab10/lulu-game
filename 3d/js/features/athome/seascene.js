// features/athome/seascene.js — 6.2, THE SEA (chapter 6; docs/next/home/yourturn.md): she pulls, and the table opens; she pushes the leaf in, clack; and then she pushes the blue edge, and it comes up Ocean Parkway. GRAY so far.
//     open({ quick }) → the scene. storymode.html?athome=sea
// THREE MOVES, three directions, each as long as a thumb is: to the left (the table), up (the leaf), to the right (the sea). A finger, the stick, or the button; and whoever does nothing sees it happen: the leaf's heavy and slides, and the oilcloth has been wanting to for years.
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
import { tableLeaf } from "./leaf.js";
import { leafBeach, LEAF } from "./leafbeach.js";
import { layout62 } from "./searoom.js";
import "./turnlines.js";
import { tone, noise } from "./sound.js";
import * as talk from "../fivemin/talk.js";
const ease = k => (k = cl(k), k * k * (3 - 2 * k));
export const need = () => Promise.all([needFullroom(), readyOutside()]);
export const open = async (o = {}) => { await need(); return new Sea(o); };
/** the three moves: which way (x to the right, y down on the screen) · how far a finger goes for it, in the picture's shorter side · how long nobody does anything before it begins by itself, seconds · how long it takes then */
export const MOVES = { pull: { way: [-1, 0], far: 0.42, waits: 6, secs: 1.25 }, leaf: { way: [0, -1], far: 0.36, waits: 5, secs: 0.75 }, sea: { way: [1, 0], far: 0.62, waits: 3.5, secs: 3.2 } };
export const LENS62 = { table: { up: [-0.98, 2.02, 2.05, -1.06, 1.02, -0.20, 60], wide: [-0.62, 1.50, 1.75, -0.78, 0.90, 0.10, 56] } };
export class Sea extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows, wide = isWide(); this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] };
        const u = this.u = fullroom({ wide, apart: true }); layout62(u); s.add(u.obj); u.lights(s); u.dummies(false); const B = this.B = bigBoard({ wide, low, light: true }); B.flag(PLAN.RIBBON.x[0] + 0.02, true); u.board.add(B.obj); const V = this.V = windowView({ wide, low }); V.hour(17); V.update(0.05); u.view.add(V.obj); u.obj.updateMatrixWorld(true); this.T = tableLeaf(u, B, { cut: "x", w: LEAF }); this.Be = leafBeach(this.T, { low });
        const h = this.hand_ = new Hand({ size: 1.02, sleeve: 1.3, thin: 0.8 }); h.grip = { g: 0.5, ix: 0.4, th: 0.5 }; s.add(h.g); this.at = new V3(-1.2, TOP + 0.1, 0.9); this.SHOTS = { ...LENS62 }; this.use(s, null); this.k = { pull: 0, leaf: 0, sea: 0 }; this.v = { pull: 0, leaf: 0, sea: 0 }; this.move = "pull"; this.own = false; this.goal = 0; this.hold = false; this.rests = 0; this.beat = "pull"; u.scene("table62"); u.update(1 / 30); this.cut("table"); this.finger(); this.spot = () => this.place(this.move, _b);
    }
    /** where the hand has something to do */
    place(m, v) { const T = this.T; if (m === "pull") return T.end(v); if (m === "leaf") { T.at(cl(this.k.leaf), v); v.z += T.L - 0.10; if (v.z > 1.30) v.z = 1.30; return v; } return this.Be.finger(v); }
    /** the finger goes along; the table's heavy, the leaf slides, the cloth bunches up */
    drags(d) { const m = this.move, M = MOVES[m]; if (!m || this.own) return; this.rests = 0; this.goal = cl((this.goal || 0) + d / M.far); }
    does() { if (this.move && !this.own) { this.own = true; this.rests = 0; } }
    finger() {
        const el = document.getElementById("scene"); let id = null, x = 0, y = 0; const down = e => { if (id != null || this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; if (hammering(true)) return; if (e.target !== el) return void this.does(); id = e.pointerId; x = this.x0 = e.clientX; y = this.y0 = e.clientY; this.hold = true; this.far = 0; }, move = e => { if (id !== e.pointerId || !this.move) return; const w = MOVES[this.move].way, d = ((e.clientX - x) * w[0] + (e.clientY - y) * w[1]) / Math.min(innerWidth, innerHeight); x = e.clientX; y = e.clientY; this.far += Math.abs(d); this.drags(d); }, up = e => { if (id !== e.pointerId) return; id = null; this.hold = false; if (this.far < 0.03) this.does(); }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    next(m) { this.move = m; this.goal = 0; this.own = false; this.rests = 0; this.beat = m || this.beat; }
    every(dt, use) {
        const T = this.T, m = this.move, x = input.moveX || 0, y = input.moveY || 0; this.rests += dt; if (m) {
            const M = MOVES[m], push = x * M.way[0] - y * -M.way[1] * -1; if (use && !hammering()) this.does(); const along = x * M.way[0] + y * M.way[1]; void push; if (along > 0.4) { this.rests = 0; this.goal = cl(this.goal + along * dt / M.secs); } if (this.rests > M.waits && !this.hold) this.own = true;
            if (this.own) this.goal = cl(this.goal + dt / M.secs); else if (m !== "sea" && this.goal > 0.55 && !this.hold) this.goal = cl(this.goal + dt / M.secs);
            const k0 = this.k[m], heavy = { pull: 7, leaf: 16, sea: 9 }[m]; this.k[m] += (this.goal - k0) * tau(dt, heavy); if (this.goal >= 1 && this.k[m] > 0.985) this.k[m] = 1; const v = (this.k[m] - k0) / dt; this.v[m] = v;
            if (m === "pull") { T.open(this.k.pull); if (this.k.pull >= 1) { this.happens("open"); this.next(null); this.go(async () => { await this.wait(0.35); T.lies(0); this.comes = 0; await this.when(() => (this.comes = cl(this.comes + this.dt_ / 0.45)) >= 1); this.next("leaf"); }); } }
            if (m === "leaf") { T.lies(this.k.leaf); if (this.k.leaf >= 1) { T.shuts(1); this.happens("clack"); this.next(null); this.go(async () => { await this.wait(0.6); this.next("sea"); }); } }
            if (m === "sea") { this.Be.push(this.k.sea); this.Be.bunch += (cl(v * 2.2 + (this.hold ? 0.35 : 0)) * (this.k.sea > 0.01 ? 1 : 0) - this.Be.bunch) * tau(dt, 8); if (this.k.sea >= 1) { this.happens("sea"); this.next(null); } }
        } else this.Be.bunch += (0.12 - this.Be.bunch) * tau(dt, 3);
        this.dt_ = dt; if (this.comes != null) T.leaf.position.z = 1.15 + 0.7 * (1 - ease(this.comes)) - (this.move === "leaf" || this.k.leaf ? 1.15 * this.k.leaf : 0); this.hop = (this.hop ?? 9) + dt; this.B.obj.position.y = this.hop < 0.24 ? 0.003 * Math.sin(this.hop / 0.24 * Math.PI) : 0;
        this.B.update(dt); T.update(); this.Be.update(dt); this.V.update(dt); this.u.update(dt); if (this.jolt > 0.01) { this.jolt *= Math.exp(-dt * 7); this.shake = 0.004 * this.jolt; } this.spot = this.move && !this.own && !this.hold && this.rests > 0.9 ? () => this.place(this.move, _b) : null; this.poses(dt);
    }
    happens(n) { this.said.push(n); if (n === "open") { this.jolt = 1; rumble(0.6, 0.5, 120); tone(90, 0.2, "sine", 0.25, 50); noise(0.1, 0.2, 500); } if (n === "clack") { this.hop = 0; this.jolt = 0.7; rumble(0.8, 0.7, 60); tone(1200, 0.03, "square", 0.05); noise(0.03, 0.3, 2600); } }
    poses(dt) {
        const m = this.move || "none", on = m !== "none", g = this.hand_.grip, W = isWide(); if (on) { this.place(m, _c); if (m === "sea") _c.y += 0.012; if (m === "leaf") _c.y += 0.02; } else _c.copy(this.at).setY(TOP + 0.14); this.at.lerp(_c, tau(dt, this.hold || this.own ? 24 : 7)); const grip = m === "pull" ? [0.62, 0.5, 0.6] : m === "leaf" ? [0.12, 0.10, 0.2] : [0.55, 0.05, 0.7]; ["g", "ix", "th"].forEach((q, i) => { g[q] = lerp(g[q], grip[i], tau(dt, 10)); });
        const f = m === "sea" ? _d.set(0.55, -0.42, -0.60) : m === "leaf" ? _d.set(-0.10, -0.35, -0.92) : _d.set(-0.45, -0.55, -0.70); f.normalize(); const palm = _e.set(m === "sea" ? 0.35 : -0.20, -0.85, m === "leaf" ? -0.40 : 0.30); palm.addScaledVector(f, -palm.dot(f)).normalize(); this.hand_.put(this.at, f, palm, _f.set(m === "sea" ? -0.35 : 0.30, 0.24, 0.88).normalize(), _g.set(0.25, W ? -0.1 : 0.25, 0.92).normalize(), dt); this.hand_.g.visible = this.shot === "table";
    }
    away() { this.unhand(); this.Be.dispose(); this.T.dispose(); this.hand_.free(); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
const [_b, _c, _d, _e, _f, _g] = Array.from({ length: 6 }, () => new V3());
Sea.prototype.px = Indoors.prototype.px; Sea.prototype.ray = Indoors.prototype.ray;
