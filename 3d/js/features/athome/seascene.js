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
import { layout62, SHOTS62, shots62 } from "./searoom.js";
import "./turnlines.js";
import { sea, OFF, STOPS } from "./sea.js";
import { seaFolk, bigWheel } from "./seafolk.js";
import { ears62, COMES, STANDS } from "./seaears.js";
import { cupRing } from "./cupring.js";
import { phone63 } from "./bowphone.js";
import { brassBell } from "./brassbell.js";
import { BELL } from "./bowears.js";
import { PLACES, LENS as LENS63 } from "./bow.js";
import { AFTER } from "./answers.js";
import { crowd } from "./bowroom.js";
import { hangs } from "./hairspoon.js";
import * as talk from "../fivemin/talk.js";
const ease = k => (k = cl(k), k * k * (3 - 2 * k));
export const need = () => Promise.all([needFullroom(), readyOutside()]);
export const open = async (o = {}) => { await need(); return new Sea(o); };
/** the three moves: which way (x to the right, y down on the screen) · how far a finger goes for it, in the picture's shorter side · how long nobody does anything before it begins by itself, seconds · how long it takes then */
export const MOVES = { pull: { way: [-1, 0], far: 0.42, waits: 6, secs: 1.25 }, leaf: { way: [0, -1], far: 0.36, waits: 5, secs: 0.75 }, sea: { way: [1, 0], far: 0.62, waits: 3.5, secs: 3.2 } };
export const LENS62 = { table: { up: [-0.98, 2.02, 2.05, -1.06, 1.02, -0.20, 60], wide: [-0.62, 1.50, 1.75, -0.78, 0.90, 0.10, 56] }, ...SHOTS62 };
/** how fast its edge may go up the avenue at most, meters a second (it doesn't hurry, whatever a finger does) · how long after the cloth · the wheel: how long till it stands, how long it's looked at before she does it by herself */
/** the new end of the wood, beyond the beach: where her cup stands (in the left half's meters) */
const CUP = [-1.36, 0.34];
export const PACE62 = { edge: 5.4, late: 0.5, wheel: STANDS, bites: 4.5 };
void LENS63;
export class Sea extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows, wide = isWide(); this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] };
        const u = this.u = fullroom({ wide, apart: true, shades: true }); layout62(u); hangs(u.who.lulu.p, x => s.own(x)); this.SH = shots62(u); s.add(u.obj); u.lights(s); u.dummies(false); const B = this.B = bigBoard({ wide, low, light: true }); B.flag(PLAN.RIBBON.x[0] + 0.02, true); u.board.add(B.obj); const V = this.V = windowView({ wide, low, places: PLACES[wide ? "wide" : "up"] }); V.shopStands(1, AFTER); V.hour(17.2); V.update(0.05); u.view.add(V.obj); u.obj.updateMatrixWorld(true); this.T = tableLeaf(u, B, { cut: "x", w: LEAF }); this.Be = leafBeach(this.T, { low }); this.W = sea(V, { low }); this.F_ = seaFolk(V, this.W, { low, bench: PLACES[wide ? "wide" : "up"].bench[0] }); this.R = bigWheel(V, { low }); this.Ph = phone63(u); this.Bb = brassBell(u); this.Cu = cupRing(this.T.half, CUP); this.E = ears62(); this.was_ = []; this.edge = OFF; this.come = 0; this.Ph.at = "away";
        const h = this.hand_ = new Hand({ size: 1.02, sleeve: 1.3, thin: 0.8 }); h.grip = { g: 0.5, ix: 0.4, th: 0.5 }; s.add(h.g); this.at = new V3(-1.2, TOP + 0.1, 0.9); this.SHOTS = { ...LENS62, ...this.SH }; this.use(s, null); this.k = { pull: 0, leaf: 0, sea: 0 }; this.v = { pull: 0, leaf: 0, sea: 0 }; this.move = "pull"; this.own = false; this.goal = 0; this.hold = false; this.rests = 0; this.beat = "pull"; u.scene("table62"); u.update(1 / 30); this.cut("table"); this.finger(); this.spot = () => this.place(this.move, _b);
    }
    /** where the hand has something to do */
    place(m, v) { const T = this.T; if (m === "pull") return T.end(v); if (m === "leaf") { T.at(cl(this.k.leaf), v); v.z += T.L - 0.10; for (let i = 0; i < 30 && (v.z > 1.30 || this.px(v)[1] > innerHeight - 70); i++) v.z -= 0.04; return v; } return this.Be.finger(v); }
    /** the finger goes along; the table's heavy, the leaf slides, the cloth bunches up */
    drags(d) { const m = this.move, M = MOVES[m]; if (!m || this.own) return; this.rests = 0; this.goal = cl((this.goal || 0) + d / M.far); }
    does() { if (this.asks) { this.asks.hit = true; return; } if (this.move && !this.own) { this.own = true; this.rests = 0; } }
    finger() {
        const el = document.getElementById("scene"); let id = null, x = 0, y = 0; const down = e => { if (id != null || this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; if (hammering(true)) return; if (e.target !== el) return void this.does(); id = e.pointerId; x = this.x0 = e.clientX; y = this.y0 = e.clientY; this.hold = true; this.far = 0; }, move = e => { if (id !== e.pointerId || !this.move) return; const w = MOVES[this.move].way, d = ((e.clientX - x) * w[0] + (e.clientY - y) * w[1]) / Math.min(innerWidth, innerHeight); x = e.clientX; y = e.clientY; this.far += Math.abs(d); this.drags(d); }, up = e => { if (id !== e.pointerId) return; id = null; this.hold = false; if (this.far < 0.03) this.does(); }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    next(m) { this.move = m; this.goal = 0; this.own = false; this.rests = 0; this.beat = m || this.beat; }
    every(dt, use) {
        const T = this.T, m = this.move, x = input.moveX || 0, y = input.moveY || 0; this.rests += dt; if (use && this.asks) this.asks.hit = true; if (m) {
            const M = MOVES[m], push = x * M.way[0] - y * -M.way[1] * -1; if (use && !hammering()) this.does(); const along = x * M.way[0] + y * M.way[1]; void push; if (along > 0.4) { this.rests = 0; this.goal = cl(this.goal + along * dt / M.secs); } if (this.rests > M.waits && !this.hold) this.own = true;
            if (this.own) this.goal = cl(this.goal + dt / M.secs); else if (m !== "sea" && this.goal > 0.55 && !this.hold) this.goal = cl(this.goal + dt / M.secs);
            const k0 = this.k[m], heavy = { pull: 7, leaf: 16, sea: 9 }[m]; this.k[m] += (this.goal - k0) * tau(dt, heavy); if (this.goal >= 1 && this.k[m] > 0.985) this.k[m] = 1; const v = (this.k[m] - k0) / dt; this.v[m] = v;
            if (m === "pull") { if (this.k.pull > 0.12 && !this.creaks) { this.creaks = true; this.E.pulls(); } T.open(this.k.pull); if (this.k.pull >= 1) { this.happens("open"); this.next(null); this.go(async () => { await this.wait(0.35); T.lies(0); this.comes = 0; await this.when(() => (this.comes = cl(this.comes + this.dt_ / 0.45)) >= 1); this.next("leaf"); }); } }
            if (m === "leaf") { T.lies(this.k.leaf); if (this.k.leaf >= 1) { T.shuts(1); this.happens("clack"); this.next(null); this.go(() => this.calls()); } }
            if (m === "sea") { this.Be.push(this.k.sea); this.Be.bunch += (cl(v * 2.2 + (this.hold ? 0.35 : 0)) * (this.k.sea > 0.01 ? 1 : 0) - this.Be.bunch) * tau(dt, 8); if (this.k.sea >= 1) { this.happens("sea"); this.next(null); this.go(() => this.after()); } }
        } else this.Be.bunch += (0.12 - this.Be.bunch) * tau(dt, 3);
        if (this.beat === "crowd") { const n = Math.floor(this.t * 5.5); if (n !== this.chew) { this.chew = n; this.u.who.lulu.p.feel(n % 2 ? { press: 0.9, smirk: 0.8, smile: 0.4, glad: 0.4, browL: 0.8, browR: 0.6 } : { oo: 0.55, press: 0.3, smile: 0.3, glad: 0.4, browL: 0.8, browR: 0.6 }); } } this.dt_ = dt; if (this.comes != null) T.leaf.position.z = 1.15 + 0.7 * (1 - ease(this.comes)) - (this.move === "leaf" || this.k.leaf ? 1.15 * this.k.leaf : 0); this.hop = (this.hop ?? 9) + dt; this.B.obj.position.y = this.hop < 0.24 ? 0.003 * Math.sin(this.hop / 0.24 * Math.PI) : 0;
        this.B.update(dt); T.update(); this.Be.update(dt); this.outside(dt); this.u.update(dt); this.Ph.update(dt); this.Bb.update(dt); this.E.tick(dt); if (this.jolt > 0.01) { this.jolt *= Math.exp(-dt * 7); this.shake = 0.004 * this.jolt; } this.spot = this.move && !this.own && !this.hold && (!this.goal || this.rests > 0.9) ? () => this.place(this.move, _b) : null; this.poses(dt);
    }
    /** THE SAME NUMBER, half a second later, and no faster than it likes to go: the edge on the avenue */
    outside(dt) {
        this.was_.push([this.t, this.k.sea]); while (this.was_.length > 2 && this.was_[1][0] <= this.t - PACE62.late) this.was_.shift(); const k = this.was_[0][0] <= this.t - PACE62.late ? this.was_[0][1] : 0, to = lerp(OFF, STOPS, ease(k)); if (k > 0.004) { if (!this.heard) { this.heard = true; this.E.comes(); } const d = to - this.edge, v = Math.min(PACE62.edge, Math.max(0.15, d * 1.5)); this.edge = Math.min(to, this.edge + v * dt); this.W.to(this.edge); this.V.dry = this.edge; } if (this.edge > STOPS - 1.2 && !this.lapped) { this.lapped = true; this.E.laps(true); }
        this.come = Math.max(this.come, cl((this.edge + 4) / (STOPS + 3))); this.F_.comes(this.come); this.W.beach(this.come > 0 ? lerp(9, 3.1, ease(this.come)) : null); this.V.update(dt); this.W.update(dt); this.F_.update(dt); this.R.update(dt);
    }
    shows(n) { this.u.scene(n); this.u.says(null); this.u.view.visible = n !== "crowd62" && n !== "peg62"; }
    /** a lens in the window's own meters */
    sees(name, eye, to, fov) { const o = this.V.obj; o.updateWorldMatrix(true, false); const a = o.localToWorld(new V3(...eye)), b = o.localToWorld(new V3(...to)), P = [...a.toArray(), ...b.toArray(), fov]; this.SHOTS[name] = { up: P, wide: P }; return name; }
    /** "Call first, love." And Connie has the receiver in her hand already */
    async calls() {
        await this.wait(0.55); this.beat = "call"; this.shows("peg62"); this.cut("peg"); await this.wait(0.35); this.u.says("peg"); await this.say("callfirst"); this.u.says(null); await this.wait(0.25); this.Ph.at = "connie"; this.shows("phone62"); this.u.says("connie"); this.cut("phone"); await this.wait(0.3); await this.say("comingup"); this.u.says(null); await this.wait(0.2); this.Ph.at = "away"; this.shows("table62"); this.cut("table"); this.next("sea");
    }
    /** WHAT COMES AFTER, by itself, but for the bite: that one's hers */
    async after() {
        const W = isWide(), F = this.F_, R = this.R, over = (s, f) => { const t0 = this.t; return this.when(() => { const k = cl((this.t - t0) / s); f(k); return k >= 1; }); }, v = new V3();
        this.beat = "comes"; await this.wait(0.35); this.shows("sea62"); this.cut(this.sees("avenue", W ? [0.15, 1.70, 0.55] : [0.05, 1.78, 0.50], W ? [-0.15, -1.30, -4.6] : [-0.35, -1.55, -4.6], W ? 50 : 62), 1.0); await this.when(() => this.edge > STOPS - 0.4 && this.come >= 1, 12); await this.wait(0.8);
        // the ones on the towels, and he in his door
        this.beat = "folk"; F.at("asks", v); this.cut(this.sees("asks", [v.x + 0.35, v.y + 0.55, v.z + (W ? 2.3 : 2.6)], [v.x + (W ? 0.30 : 0.04), v.y + (W ? -0.02 : -0.06), v.z], W ? 34 : 44)); await this.wait(0.45); F.asks(1); await this.say("isthisthebeach"); F.asks(0); await this.wait(0.3);
        F.at("baker", v); this.cut(this.sees("baker", [v.x + 0.1, v.y + 1.15, v.z + 3.4], [v.x + (W ? 0.45 : 0.18), v.y - (W ? 0.34 : 0.42), v.z], W ? 40 : 52)); await this.wait(0.35); F.baker("says"); await this.say("nowetfeet"); F.baker("stand"); await this.wait(0.35);
        // the wheel: up the middle of the road, slower and slower
        this.beat = "wheel"; this.shows("table62"); this.cut("win"); this.E.wheel(); await over(PACE62.wheel, k => { const s = Math.max(0, (k - 0.74) / 0.26); R.rolls(1 - (1 - Math.min(1, k / 0.80)) ** 2.4 + (s ? 0.006 * Math.sin(s * 12) * (1 - s) : 0)); R.leans(ease((k - 0.55) / 0.45)); }); await this.wait(0.2);
        // they look in; he's got an ear of corn. And she leans out
        this.beat = "corn"; R.at("faces", v); const face = v.clone(); this.cut(this.sees("two", [face.x + 0.03, face.y - 0.01, face.z + (W ? 1.50 : 1.75)], [face.x, face.y - (W ? 0.04 : 0.10), face.z], W ? 40 : 46), 0.9); await over(0.8, k => R.holds(k)); await this.hand(() => this.V.obj.localToWorld(R.at("corn", _h)), PACE62.bites); this.beat = "bite";
        R.at("corn", v); this.cut(this.sees("near", [v.x + 0.04, v.y + 0.17, v.z + 0.40], [v.x, v.y - 0.02, v.z], W ? 38 : 46), 0.42); await this.wait(0.42); R.bitten(true); this.E.bite(); rumble(0.5, 0.3, 60); this.jolt = 0.5; await this.wait(0.12); this.cut("two", 0.55); await over(0.45, k => R.look(k)); await this.wait(0.75);
        this.beat = "crowd"; this.shows("crowd62"); crowd(this.u, "awed"); this.cut("crowd"); await this.wait(2.2); void over(2.6, k => { R.leans(1 - ease(k * 2)); R.rolls(1 + 1.25 * ease(k) * k); });
        // the cup, to have her hands free; and when it's gone again, there's a ring, with a gap in it
        this.beat = "cup"; this.shows("table62"); { const c = this.B.obj.localToWorld(v.set(CUP[0] - this.T.w, 0.03, CUP[1])), P = W ? [c.x + 0.14, c.y + 0.27, c.z + 0.40, c.x + 0.10, c.y - 0.005, c.z - 0.03, 40] : [c.x + 0.10, c.y + 0.32, c.z + 0.42, c.x + 0.012, c.y - 0.01, c.z - 0.03, 44]; this.SHOTS.cup = { up: P, wide: P }; } this.cut("cup"); const C = this.Cu; await over(0.45, k => C.stands(ease(k))); this.E.cup(); C.ring(1); await this.wait(0.75); await over(0.6, k => C.stands(1 - ease(k))); this.E.cup(true); C.cup.visible = false; await this.wait(0.9);
        this.beat = "bell"; { const a = this.Bb.at, P = W ? [a[0] - 0.55, 1.62, a[2] + 2.9, a[0] - 0.08, a[1] - 0.62, a[2], 40] : [a[0] - 0.25, 1.80, a[2] + 2.9, a[0] - 0.12, a[1] - 0.98, a[2], 56]; this.SHOTS.door = { up: P, wide: P }; } this.cut("door"); await this.wait(0.45); this.E.bell(); await this.wait(BELL.before); this.Bb.ring(); await this.wait(1.35); this.shows("peg62"); this.cut("peg"); this.u.says("peg"); await this.say("thatllbe"); this.u.says("lulu"); await this.say("oneminute6"); this.u.says(null); await this.wait(0.5); this.beat = "end"; this.done = true; if (this.o.end) this.o.end();
    }
    happens(n) { this.said.push(n); if (n === "open") { this.jolt = 1; rumble(0.6, 0.5, 120); } if (n === "clack") { this.hop = 0; this.jolt = 0.7; rumble(0.8, 0.7, 60); this.E.clack(); } }
    poses(dt) {
        const m = this.move || "none", on = m !== "none", g = this.hand_.grip, W = isWide(); if (on) { this.place(m, _c); if (m === "sea") _c.y += 0.012; if (m === "leaf") _c.y += 0.02; } else _c.copy(this.at).setY(TOP + 0.14); this.at.lerp(_c, tau(dt, this.hold || this.own ? 24 : 7)); const grip = m === "pull" ? [0.62, 0.5, 0.6] : m === "leaf" ? [0.12, 0.10, 0.2] : [0.55, 0.05, 0.7]; ["g", "ix", "th"].forEach((q, i) => { g[q] = lerp(g[q], grip[i], tau(dt, 10)); });
        const f = m === "sea" ? _d.set(0.55, -0.42, -0.60) : m === "leaf" ? _d.set(-0.10, -0.35, -0.92) : _d.set(-0.45, -0.55, -0.70); f.normalize(); const palm = _e.set(m === "sea" ? 0.35 : -0.20, -0.85, m === "leaf" ? -0.40 : 0.30); palm.addScaledVector(f, -palm.dot(f)).normalize(); this.hand_.put(this.at, f, palm, _f.set(m === "sea" ? -0.35 : 0.30, 0.24, 0.88).normalize(), _g.set(0.25, W ? -0.1 : 0.25, 0.92).normalize(), dt); this.hand_.g.visible = this.shot === "table";
    }
    away() { this.unhand(); this.E.stop(); this.Cu.dispose(); this.Bb.dispose(); this.Ph.dispose(); this.R.dispose(); this.F_.dispose(); this.W.dispose(); this.Be.dispose(); this.T.dispose(); this.hand_.free(); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
const [_b, _c, _d, _e, _f, _g, _h] = Array.from({ length: 7 }, () => new V3());
Sea.prototype.px = Indoors.prototype.px; Sea.prototype.ray = Indoors.prototype.ray;
