// features/athome/edge.js — 7.3, THE EDGE (season 2, chapter 7; docs/next/home/cold.md): the sea goes home, the bow lies down, and behind them there's the edge of a table; and all of Midwood slides toward it, at a walking pace. A finger in front of a small stoop, and in the window a house stands still. And then: take your hands off. GRAY.
//     open(o) → the scene. storymode.html?storymode=1&athome=edge       o.from: "push" | "finger" | "mine" | "off" | "runs": it begins there (a trial)
// FOR THE HANDS, three things, and none of them has to be found: a tap (the button) pushes the house up that's sliding past · a tap puts her finger in front of one · and then nothing: four seconds without touching anything. Every touch stops one, and behind it they bump. After twenty seconds in all she does it by herself.
// ONE ROW OF NUMBERS (edgerow.js) for the small houses and the large ones, the window half a second later. Anybody's finger does it; nobody says so, nobody works it out. In the window there's only a house that stands still. The lamp that somebody's finger held in 5.10 leans here, too, and nobody's finger is there.
import { hangs } from "./hairspoon.js";
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { CAST_, TOP } from "../fivemin/upstairs.js";
import * as PP from "../fivemin/people.js";
import { needFullroom, fullroom } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { coldtable, LAST } from "./coldtable.js";
import { Scene, V3, PI, cl, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Hand } from "./hand.js";
import { Row, Late } from "./edgerow.js";
import { NIGHT, nightly, needNight } from "./nightclothes.js";
import { edgeView } from "./edgeview.js";
import { layout73, smallRow, smallAt, SMALL, SHOTS73, rise } from "./edgeroom.js";
import { ears73 } from "./edgeears.js";
import { Ride } from "./ride.js";
import { Hill } from "./hill.js";
import { calmly, warm, shape } from "./slideshape.js";
import { HILL7 } from "./downhill.js";
import "./coldlines.js";
const ease = k => (k = cl(k), k * k * (3 - 2 * k)), HALF = 0.5, PARTS = ["push", "finger", "mine", "off", "runs"];
export const need = () => Promise.all([needFullroom(), needNight()]);
export const open = async (o = {}) => { await need(); return warm(new Edge(o)); };
export const make = o => new Edge(o);
/** Seconds. turn: they all turn round · sea, bow: how long it takes, falls: the bow begins while the sea's still going · edge: before anything slides · waits: nobody does anything, and she does · mine: how long her finger stays at most · free: so long without a touch; all: after so long in any case · times: so often she can't help it; glance: when one sees who that was, and until when */
export const T73 = { turn: 1.0, sea: 4.2, falls: 2.4, bow: 2.6, edge: 2.2, waits: 5, mine: 6.5, free: 4, all: 12, times: 3, glance: [0.7, 1.9] };
/** which numbers of the row have somebody in their kitchen; who's pushed back up first */
const LADY = 1, FIRST = 0, HIS = 4;
/** the painted evening behind the elevator's doors */
const DUSK7 = { size: [56, 28], at: [0, 3.2, -22] };
export class Edge extends Scene {
    constructor(o) {
        super(o); this.made(this.makes());
    }
    *makes() {
        const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows, wide = isWide(), own = x => { s.own(x); return x; }; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.calm = !!calmly(); s.scene.fog = new THREE.Fog(HILL7.haze, 14, 118); s.camera.far = Math.max(s.camera.far, 400); s.camera.updateProjectionMatrix(); yield "hard";
        const D = this.D = { tips: {}, reach: {}, want: {} }, u = this.u = fullroom({ wide, apart: true, shades: true, cast: NIGHT }); yield "hard"; /* (as they all were a second ago, 7.2: dressed for the night, Connie in curlers; Winston's hat is hanging on the lamp; her glasses and the spoon are on her head) */ nightly(u.who, own); if (u.who.winston) u.who.winston.p.wear({ hat: false }); hangs(u.who.lulu.p, own); layout73(u, D); s.add(u.obj); u.lights(s); u.dummies(false); yield "hard"; const B = this.B = bigBoard({ wide, low, light: true }); u.board.add(B.obj); yield "hard"; const C = this.C = coldtable(u, B, { low, sea: 0 }).tip(1); if (B.parts.cars) B.parts.cars.visible = false; yield "hard"; const O = this.O = edgeView({ low, own }); O.calm = this.calm; O.k = 0; O.sea(0).bow(0); u.view.add(O.g); yield "hard"; const S = this.S_ = smallRow({ own }); C.on.add(S.g); this.R = new Row({ first: this.o.from ? -1.2 : -0.35 }) /* (so the lady's kitchen comes by when the edge has been seen, not seven seconds later) */; this.W = new Late(this.R, HALF); this.R.k = 0; this.lamp = 0; this.lamps = []; u.obj.updateMatrixWorld(true); yield "hard";
        const hand = who => { const h = new Hand({ who, size: 0.92, sleeve: 1.3, thin: 0.8 }); h.grip = { g: 0.86, ix: 0.04, th: 0.7 }; s.add(h.g); h.g.visible = false; return { h, at: new V3(0.9, TOP + 0.4, 1.5 + LAST), to: null, k: 0 }; }; this.mine = hand(undefined); this.hers = hand(() => { const p = CAST_.mother(); p.free ||= () => p.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); return p; });
        this.E = ears73(); this.SHOTS = { ...SHOTS73 }; this.beat = "turn"; this.touches = 0; this.log = []; this.use(s, null); u.scene("turn73"); u.update(1 / 30); this.cut("turn"); this.taps(); this.go(() => this.plays()); if (this.o.held) { yield "hard"; this.cabs(); }
    }
    /** a finger on the picture: whichever small house is nearest to it */
    taps() {
        const el = document.getElementById("scene"), v = new V3(), down = e => { if (this.gone || ctx.paused || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; let i = null; if (e.target === el && this.shot === "both") { let d = 90; for (let q = 0; q < this.R.n; q++) { smallAt(this.R.at[q], v).y += 0.05; const [x, y] = this.px(v), k = Math.hypot(x - e.clientX, y - e.clientY); if (k < d) { d = k; i = q; } } } this.touch(i); };
        window.addEventListener("pointerdown", down); this.unhand = () => window.removeEventListener("pointerdown", down);
    }
    touch(i = null) { if (this.beat === "off") { this.touched = i ?? this.R.near(0); return; } if (this.asks) { this.pick = i; this.asks.hit = true; } }
    shows(n) { this.u.scene(n); this.u.says(null); }
    /** Letting go. Whoever can't puts her finger in front of another house: it stops, and one sees who that was this time. Then it goes on; and after the third one she has understood */
    lets(dt, hit) {
        const R = this.R, O = this.O, G = this.glance, used = this.used || (this.used = new Set([this.man])); this.off += dt; if (hit) this.touched ??= -1;
        if (G) {
            this.touched = null; G.t += dt; if (!G.cut && G.t > T73.glance[0]) { G.cut = true; if (G.n === 1) this.cut(this.sees("lady")); else { this.shows(G.n === 2 ? "fingers73" : "peg73"); this.cut(G.n === 2 ? "six" : "peg"); } }
            if (G.t > T73.glance[1]) { this.glance = null; this.shows("both73"); this.cut("both"); this.still = 0; if (this.mineOn != null) R.holds(this.mineOn, false); this.lifts(this.mine); this.mineOn = null; } return;
        }
        this.still += dt; if (this.touched != null && this.touches < T73.times) {
            let i = this.touched; if (i < 0 || used.has(i)) i = R.order.filter(q => !used.has(q)).reduce((b, q) => (Math.abs(R.at[q]) < Math.abs(R.at[b]) ? q : b)); used.add(i); this.touches++; this.still = 0; if (this.mineOn != null && this.mineOn !== i) R.holds(this.mineOn, false); this.mineOn = i; this.puts(this.mine, i); this.holds(i); rumble(0.2, 0.1, 50);
            if (this.touches === 1) { this.ladyAt = i; O.lady.does("holds"); O.lady.look = this.set.camera.position; } this.glance = { t: 0, n: this.touches };
        } else if (this.mineOn != null && this.still > 0.9) { R.holds(this.mineOn, false); this.lifts(this.mine); this.mineOn = null; } this.touched = null;
    }
    holds(i, on = true) { this.R.holds(i, on); if (on) this.E.stops(); }
    over_(s, f) { const t0 = this.t; return this.when(() => { const k = cl((this.t - t0) / s); f(k); return k >= 1; }); }
    spotAt(i) { return () => { const v = smallAt(this.R.at[i], _a).clone(); v.y += 0.06; return v; }; }
    /** somebody's finger comes to number i and stands in front of it, on the side it's sliding to · and goes away again */
    puts(H, i) { H.to = { i }; if (H.k <= 0.01) H.at.set(SMALL.x + (H === this.mine ? 0.35 : 0.75), TOP + 0.44, 1.40 + LAST); } lifts(H) { H.to = null; }
    async plays() {
        const R = this.R, O = this.O, E = this.E, D = this.D, from = this.o.from || "", does = n => !from || PARTS.indexOf(from) <= PARTS.indexOf(n);
        if (!from) {
            E.rumble(); await this.wait(T73.turn);
            // the sea goes home; the bow leans, comes undone, and lies down; and behind them there it stands
            this.beat = "sea"; this.shows("win73"); this.cut("win"); E.sea(); await this.wait(0.2); { const t0 = this.t, whole = T73.falls + T73.bow; await this.when(() => { const q = this.t - t0; O.sea(q / T73.sea); if (q >= T73.falls) { if (this.beat === "sea") { this.beat = "bow"; E.bow(); } O.bow((q - T73.falls) / T73.bow); } return q >= whole; }, whole + 5); } /* (the bow comes undone while the sea is still on its way: the two belong together, and it's ten seconds sooner that she may do something) */ this.beat = "edge"; this.cut("dot"); await this.wait(T73.edge);
            // and all of it begins to slide. A lady at her kitchen window goes by, and gives her a look
            this.beat = "slides"; await this.over_(1.2, k => { O.k = R.k = ease(k); E.slides(ease(k)); }); if (this.W.at[LADY] < -1.35) await this.when(() => this.W.at[LADY] > -1.35, 14); this.cut("win"); await this.when(() => this.W.at[LADY] > -1.05, 14); O.lady.look = this.set.camera.position; await this.wait(1.2);
        } else { O.sea(1).bow(1); O.k = R.k = 1; E.slides(1); for (let i = 0; i < 270; i++) { R.step(1 / 30); this.W.step(1 / 30); } }
        if (does("push")) {
            // ✋ whoever pushes one back up now: it comes back, and three others with it, faster
            this.beat = "push"; this.shows("both73"); this.cut("both"); await this.wait(0.3); this.pick = null; const by = await this.hand(this.spotAt(FIRST), T73.waits), i = this.pick ?? FIRST; this.log.push(["push", by, i]); this.puts(this.mine, i); await this.wait(0.35); R.pushes(i); rumble(0.3, 0.2, 90); await this.wait(0.55); this.lifts(this.mine); await this.wait(1.5);
        }
        if (does("finger")) {
            // the young woman has only one hand free
            this.beat = "finger"; if (this.shot !== "both") { this.shows("both73"); this.cut("both"); } await this.when(() => R.at[LADY] > -0.16, 9); this.puts(this.hers, LADY); await this.when(() => R.at[LADY] > -0.02, 3); this.holds(LADY); await this.wait(HALF + 0.9);
            this.beat = "lady"; O.lady.look = null; this.cut(this.sees("lady")); await this.wait(0.4); O.lady.does("down"); await this.wait(2.2);
            this.beat = "icing"; this.shows("mother73"); this.cut("mother"); await this.wait(0.9); this.u.says("lulu"); { const line = this.say("foryoutoo"); await this.wait(2.2); this.u.says(null); void line; } { const f = this.u.who.mother.p; f.feel({ wide: 0.75, ache: 0.55, browL: 1, browR: 0.6, press: 0.35 }); f.look(new V3(0.27, 1.42, 1.9 + LAST)); } await this.over_(0.45, k => { D.wonders = k; }); await this.wait(0.8); D.wonders = 0; O.lady.does("holds"); this.shows("both73"); this.cut("both"); await this.wait(0.4); this.lifts(this.hers); this.holds(LADY, false); await this.wait(0.9);
            // and then there are fingers everywhere, one here, one there
            this.beat = "fingers"; this.shows("fingers73"); const six = R.near(3.55); this.track = { six }; this.cut("six"); await this.wait(0.35); D.want.six = 1; await this.when(() => R.at[six] > 3.70, 0.9); this.holds(six); await this.wait(1.1); this.holds(six, false); D.want.six = 0; await this.wait(0.3);
            D.tips.tree1 = new V3(0.032, TOP + 0.075 + rise(0.03), 1.055 + LAST); D.tips.tree2 = new V3(0.100, TOP + 0.080 + rise(0.1), 1.055 + LAST); D.want.tree1 = D.want.tree2 = 1; this.cut("trees"); await this.wait(1.6); D.want.tree1 = D.want.tree2 = 0;
            const q = R.near(-3.2); this.track = { robe: q }; this.cut("robe"); D.want.robe = 1; await this.wait(0.5); R.pushes(q); await this.wait(1.4); D.want.robe = 0; await this.wait(0.5); this.track = null; this.shows("pocket73"); this.cut("robe"); await this.wait(0.9);
        }
        if (does("mine")) {
            // ✋ Lulu does it, too. It holds; and she leaves it there
            this.beat = "mine"; this.shows("both73"); this.cut("both"); let i = this.man = R.at[HIS] > 0.2 || R.at[HIS] < -3 ? R.near(-0.6) : HIS; await this.when(() => R.at[i] > -0.55, 14); this.pick = null; const by = await this.hand(this.spotAt(i), T73.waits); this.log.push(["mine", by, i]); i = this.man = this.pick ?? i; this.puts(this.mine, i); await this.wait(0.3); this.holds(i); rumble(0.25, 0.1, 50); await this.wait(HALF + 0.5);
            this.beat = "man"; this.cut(this.sees("man")); await this.wait(0.3); O.man.does("down"); await this.wait(1.6); this.beat = "leaves"; this.cut("both"); const t0 = this.t; this.lampAt = this.t + 1.6; await this.when(() => R.stuck >= 3 && this.t - t0 > 2.5, T73.mine); await this.wait(0.4);
            this.beat = "peg"; this.shows("peg73"); this.cut("peg"); await this.wait(0.3); this.u.says("peg"); await this.say("takehandsoff"); this.u.says(null); await this.wait(0.25);
        } else { this.man = R.near(0); this.puts(this.mine, this.man); this.R.holds(this.man); }
        // ✋ LET GO. Nothing else: not touching anything
        if (does("off")) { this.beat = "off"; this.shows("both73"); this.cut("both"); this.still = this.off = 0; this.mineOn = this.man; await this.when(() => !this.glance && (this.still >= (this.touches >= T73.times ? 1 : T73.free) || this.off >= T73.all)); this.log.push(["off", +this.off.toFixed(1), this.touches]); }
        for (const i of [...R.held]) R.holds(i, false); this.lifts(this.mine); this.beat = "empty"; this.shows("empty73"); this.cut("empty"); E.slides(0.45); await this.wait(2.0);
        // it's quieter. It doesn't stop. And down there there's somebody who isn't sliding
        this.beat = "dot"; this.shows("win73"); O.dot(1); this.cut("win"); await this.wait(0.4); this.cut("dot", 1.9); await this.wait(2.6); await this.runs();
    }
    /** a kitchen out there, from the window (in the room's meters) */
    sees(n) { const v = this.O.g.localToWorld(this.O.at(n, new V3())), P = isWide() ? [v.x + 0.10, v.y + 0.10, v.z + 1.75, v.x + 0.06, v.y - 0.02, v.z, 34] : [v.x + 0.06, v.y + 0.12, v.z + 1.75, v.x, v.y - 0.04, v.z, 42]; this.SHOTS[n] = { up: P, wide: P }; return n; }
    /** the elevator. Behind its doors: the evening over the roofs, which is where 7.4 begins */
    cabs() {
        const s = this.cab_ = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#1c1512" }), own = x => { s.own(x); return x; }; s.keyLevel = 0; const f = this.her_ = PP.lulu({}); f.wear({ bag: false }); s.add(f.obj); hangs(f); const M = this.M; this.M = { play() { }, to() { } }; this.ride_ = new Ride(this, own, { small: 1 }); this.M = M; s.add(this.ride_.obj);
        const H = new Hill(own), sky = this.dusk = new THREE.Mesh(own(new THREE.PlaneGeometry(...DUSK7.size)), H.mat); sky.position.set(...DUSK7.at); sky.frustumCulled = false; s.add(sky); const roof = this.roof = new THREE.Mesh(own(shape([[0, -0.32, -4.4, 9, 0.3, 14.6, "#7D625F"], [0, -0.02, -11.66, 9, 0.02, 0.10, "#A9C6F2", 2.2], ...[-0.9, -3.2, -5.6, -8.2].map(z => [0, -0.02, z, 9, 0.004, 0.06, "#5C4450"]), [-2.6, -0.02, -7.5, 1.1, 1.3, 1.0, "#5C4450"], [2.9, -0.02, -10, 0.8, 1.0, 0.8, "#5C4450"]])), own(new THREE.MeshBasicMaterial({ vertexColors: true }))); roof.frustumCulled = false; s.add(roof); sky.visible = roof.visible = false;
    }
    /** SHE RUNS. The elevator: L, and before the doors have shut it has arrived somewhere, tips, and opens: they're on the street already. And with that everything one hears is over */
    async runs() {
        this.beat = "runs"; if (!this.cab_) this.cabs(); const s = this.cab_; this.M = { play() { }, to() { } }; const f = this.her = this.her_, R = this.ride = this.ride_; this.use(s, null); R.lights(true); f.feel({ wide: 0.4, press: 0.3, browL: 0.3, browR: 0.3 }); this.stand = { x: 0.02, z: 4.10, h: PI }; R.cab.open(0); for (const q of R.leaves) q.visible = false; this.cut("alone"); this.E.click(); R.rides = true; this.E.rumble(); await this.wait(0.8);
        this.beat = "tips"; R.rides = false; await this.over_(0.5, k => { this.tipped = ease(k); }); R.jolt = 0.05; this.shake = 0.03; rumble(0.6, 0.5, 140); await this.wait(0.4); this.beat = "opens"; this.dusk.visible = this.roof.visible = true; R.arrives(); Object.assign(this.stand, { x: -0.14, z: 3.80, h: PI - 0.25 }); await this.wait(0.35); await this.over_(0.7, k => R.cab.open(k)); this.E.cut(); this.beat = "end"; this.done = true; if (this.o.then) this.o.then(this); if (this.o.end) this.o.end();
    }
    every(dt, use) {
        const R = this.R, O = this.O, D = this.D, moved = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.3; if (this.ride) { const f = this.her, q = this.stand; f.obj.position.set(q.x, 0, q.z); f.obj.rotation.y = q.h; f.update(dt, { walk: 0 }); this.ride.tick(dt); if (this.tipped) this.ride.obj.rotation.z = -0.055 * this.tipped; this.E.tick(); return; }
        // letting go
        if (this.beat === "off") this.lets(dt, use || (moved && !this.was)); this.was = moved;
        if (this.lampAt && this.t > this.lampAt) this.lamp = cl(this.lamp + dt / 0.6); this.lamps.push([this.t, this.lamp]); while (this.lamps.length > 1 && this.lamps[1][0] <= this.t - HALF) this.lamps.shift(); this.B.tips(ease(this.lamp)); if (this.lampAt) O.tips(ease(this.lamps[0][1]));
        R.step(dt); this.W.step(dt); if (R.bumps) { const n = R.bumps; R.bumps = 0; if (R.held.size) { this.E.bump(Math.max(n, R.stuck)); if (this.shot === "both") this.shake = Math.max(this.shake, 0.004); } }
        const t = this.track; if (t) for (const n in t) { const v = D.tips[n] || (D.tips[n] = new V3()); smallAt(R.at[t[n]], v); v.x -= 0.064; v.y += 0.035; v.z += 0.01; } for (const n in D.want) D.reach[n] = (D.reach[n] || 0) + (D.want[n] - (D.reach[n] || 0)) * tau(dt, 9);
        this.S_.update(R, this.t, O.slid * 0.028); this.B.update(dt); this.C.update(); if (this.beat === "dot") O.seen = this.set.camera.position.distanceTo(O.g.localToWorld(O.at("dot", _g))); O.update(dt, { row: ["turn", "sea", "bow", "edge", "dot"].includes(this.beat) ? null : this.W, ladyAt: this.ladyAt ?? LADY, manAt: this.man === LADY ? -1 : this.man ?? HIS }); this.u.update(dt); this.E.tick(); this.poses(this.mine, dt); this.poses(this.hers, dt);
    }
    poses(H, dt) {
        const on = this.shot === "both", W = isWide(); if (H.to) { H.k = cl(H.k + dt / 0.28); smallAt(this.R.at[H.to.i], _b); _b.x -= 0.064; _b.y += 0.030; _b.z += 0.018; } else { H.k = cl(H.k - dt / 0.4); _b.copy(H.at); _b.y = Math.min(TOP + 0.46, _b.y + 1.2 * dt); _b.z = Math.min(1.5 + LAST, _b.z + 1.6 * dt); _b.x += dt * 0.6; }
        if (H.k <= 0 && !H.to) { H.h.g.visible = false; return; } H.at.lerp(_b, H.to ? tau(dt, 16) : 1); H.h.g.visible = on; if (!on) return; const f = _c.set(-0.30, -0.62, -0.72).normalize(), palm = _d.set(-0.2, -0.75, 0.62); palm.addScaledVector(f, -palm.dot(f)).normalize(); H.h.put(H.at, f, palm, (W ? _e.set(H === this.mine ? 0.86 : 1.0, 0.36, 0.42) : _e.set(H === this.mine ? 0.42 : 0.62, 0.34, 0.84)).normalize(), _f.set(0.35, W ? 0 : 0.25, 0.92).normalize(), dt);
    }
    away() { this.unhand(); this.E.stop(); for (const H of [this.mine, this.hers]) H.h.free(); this.O.dispose(); this.C.dispose(); this.B.dispose(); this.u.dispose(); if (this.her_) { this.her = this.her_; this.her.obj.removeFromParent(); this.her.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); } if (this.cab_) this.cab_.dispose(); this.room.dispose(); }
}
const [_a, _b, _c, _d, _e, _f, _g] = Array.from({ length: 7 }, () => new V3());
Edge.prototype.px = Indoors.prototype.px; Edge.prototype.ray = Indoors.prototype.ray;
