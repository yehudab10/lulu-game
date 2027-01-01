// features/athome/moreleaf.js — 6.8 ONE MORE LEAF (chapter 6, docs/next/home/yourturn.md). storymode.html?storymode=1&athome=moreleaf
//     open(o) → the scene; o.end(): it's over (6.9 begins at this last picture)
// The room is 6.6's (seven.js): the lamp down, its cord wound, seven o'clock and it stays that. Only the table comes apart here: across, right in front of the green awning; its front half comes toward us, and the leaf goes in from the right.
//     bell    two short ones every four seconds. The kitchen: Peg dries a plate and doesn't turn round. The pot before the awning, a hand that doesn't even try. The leaf that leans there
//     pull    ✋ the front half toward us          bow     out in the window the big bow lies down          leaf    ✋ in it goes. THE SAME MOVE AS IN 6.2 (seascene.js › MOVES: as far, as fast, the same sound); only the directions are others
//     clack   in the middle of a ring, and the ring breaks off. Half a second later the row across the way parts (longstreet.js)
//     hers    TEN SECONDS that belong to nobody but her, and nothing makes them shorter: blossoms, the houses' tune, a bite of cake, her feet up. Nothing in it is odd
//     window  ✋ her plate, and she gets up with it: the long street, the dot. It's walking
// THERE'S NO WAY THROUGH HERE ON WHICH THE LEAF WASN'T DONE: whatever a hand does or doesn't, after WAITS she does it by herself, without looking.
import * as THREE from "three";
import { input, rumble } from "../../input.js";
import { hammering, given } from "../fivemin/lap.js";
import { Bag } from "../fivemin/guests.js";
import { CAST_, hand } from "../fivemin/upstairs.js";
import { needFullroom, stood, TOP, WIN, SILL, BACK } from "./fullroom.js";
import { Seven, need as need6 } from "./seven.js";
import { roofing } from "./rooftops.js";
import { tableLeaf } from "./leaf.js";
import { leafTrees } from "./leaftrees.js";
import { longStreet } from "./longstreet.js";
import { glue, glueAll } from "./glue.js";
import { left67 } from "./whatroom.js";
import { ears68 } from "./leafears.js";
import { MOVES } from "./seascene.js";
import { WOOD, SEAMS } from "./boardplan.js";
import { readyOutside } from "./answers.js";
import { V3, cl, lerp, tau } from "./walkin.js";
const PI = Math.PI, ease = k => (k = cl(k), k * k * (3 - 2 * k));
export const need = () => Promise.all([need6(), needFullroom(), readyOutside()]);
export const open = async (o = {}) => { await need(); return new MoreLeaf(o); };
export const W68 = 0.42;
export const LENS68 = { table: { up: [0.10, 1.95, 2.60, -0.12, 0.86, -0.55, 60], wide: [0.24, 1.50, 2.95, 0.05, 0.90, -1.0, 46] }, kitchen: { up: [-2.30, 1.56, -0.20, -2.50, 1.10, -3.4, 40], wide: [-2.05, 1.52, -0.35, -2.50, 1.24, -3.4, 30] }, hers: { up: [0.18, 2.18, 3.55, -0.08, 0.92, -0.30, 58], wide: [0.24, 1.55, 3.05, 0.02, 0.86, -1.0, 48] }, leans: { up: [1.45, 1.75, 4.35, 0.82, 0.50, 0.85, 56], wide: [1.60, 1.40, 3.90, 0.90, 0.52, 0.9, 34] } };
/** the two moves: which way on the screen (x to the right, y down); everything else is 6.2's. waits: seconds nobody does anything before she does it */
export const MOVES68 = { pull: { ...MOVES.pull, way: [0, 1], waits: 6 }, leaf: { ...MOVES.leaf, way: [-1, 0], waits: 4 } };
/** seconds. every: from one bell to the next · opens: from the clack till the row begins to part, how long that takes · HERS: from the clack to her first step toward the window · there: how long that takes · look: how long one looks · after: how long one still sees the avenue once the bow lies in it */
export const T68 = { every: 4, opens: 0.5, parts: 2.2, hers: 10, there: 2.4, plate: 4.5, look: 20.6, enough: 14, after: 1.4 };
/** what the dot does, from the moment the lens is at the window: [from second, what]. In between she goes on walking, always as fast */
export const PACE = 1.60, DOT = { stops: 9.4, arm: 9.9, number: 11.2, nods: 12.3, up: 13.5, goes: 15.2 };
export class MoreLeaf extends Seven {
    constructor(o) {
        super(o); const C = this.C, w = this.wide; C.p = C.raw = this.out = 1; C.turns = 2; C.tied = true; this.past.length = 0; this.since = 0; Object.assign(this.SHOTS, LENS68, { bow: { up: [-0.40, 1.62, -0.62, -0.47, 1.60, -2.75, 74], wide: [-0.30, 1.78, -0.50, -0.46, 1.50, -2.75, 60] } });
        this.Lf = tableLeaf(this.u, this.B, { cut: "z", w: W68 }); this.F_ = leafTrees(this.Lf, { low: this.low }); this.St = longStreet(this.V, { wide: w, low: this.low }); this.St.comes(); this.E8 = ears68(); this.said_ = []; this.left7 = left67(this.u, q => this.own(q), { washed: !!o.washed }); this.things8(); this.glues(); this.birds = this.V.obj.getObjectByName("Pigeons"); this.bubbe = this.V.obj.getObjectByName("Bubbe");
        const p = this.V.obj.localToWorld(this.St.opens(1).at("dot", new V3())), mid = this.St.obj, e = this.V.obj.localToWorld(new V3(mid.position.x + (w ? 0.10 : 0.22), 1.42, w ? 0.25 : 0.05)); this.St.opens(0); this.SHOTS.win = { up: [e.x, e.y, e.z, e.x - 0.05, e.y - 0.20, e.z - 10, 46], wide: [e.x + 0.30, e.y, e.z, e.x + 0.18, e.y - 0.15, e.z - 10, 34] }; this.SHOTS.dot = { up: [e.x, e.y, e.z, p.x + 0.26, p.y + 0.42, p.z, 14], wide: [e.x - 0.40, e.y, e.z, p.x + 0.20, p.y + 0.30, p.z, 9.5] };
        const q = this.B.obj.localToWorld(this.B.at("pot", new V3())); this.potAt = q; this.SHOTS.pot = { up: [q.x + 0.21, q.y + 0.36, q.z + 0.90, q.x + 0.030, q.y + 0.020, q.z, 24], wide: [q.x + 0.30, q.y + 0.30, q.z + 0.95, q.x + 0.045, q.y + 0.035, q.z, 17.5] };
        this.k = { pull: 0, leaf: 0 }; this.goal = this.rests = 0; this.move = null; this.own8 = this.hold = this.let_ = false; this.beat = "bell"; this.belled = 3.2; this.at8 = new V3(0.5, TOP + 0.3, 1.9); this.cut("table"); this.light(0); if (o.after) this.after(); else this.go(() => this.plays());
    }
    *makes(o) { const g = roofing(this.V, o); this.r0 = g.next().value; }
    /** THE BOW COMES UNDONE, AND NOBODY MEANT IT TO: the seam runs right under it. As the front half comes toward her the loops slip out, and it lies down in its avenue again. The big one outside does exactly the same (it reads what the table's line has written down), but it waits until one is looking: the lens is on the window then and not on her hand. Its cars set themselves back on the road and drive on. FROM THEN ON IT'S GONE, in 6.9, in 6.10 and in chapter 7: where it lay there's the avenue it always was */
    unties(dt) {
        const X = this.X, T = X.tie; if (!T) return; const p = this.k.pull; X.small.obj.position.z = this.Lf.gap; if (p > 0.10 && this.slips == null) { this.slips = 0; T.C = T.M = T.T = 0; T.tied = false; X.bow.pace(0).rights(true); this.said_.push("undone"); } if (this.slips == null) return; this.slips += dt; const a = this.slips; T.C = T.M = T.T = T.U = 0; T.idle = 0; T.t = Math.min(T.t, 0.6 * (1 - ease(a / 0.5))); T.m = Math.min(T.m, 1 - ease((a - 0.15) / 0.75)); T.c = Math.min(T.c, 1 - ease((a - 0.55) / 0.75)); { const x = cl((a - 1.0) / 3.5); T.u = 1 - (x < 0.25 ? 1.6 * x : 0.4 + 0.8 * (x - 0.25)); }          /* (its ends first; in the second stretch the middle comes down, and that takes its time) */
        if (this.shot === "bow" && this.st > 0.35) X.bow.pace(1);
    }
    /** how much of the big one is still in the air, 0 … 1 */
    aloft() { let k = 0; if (this.X.bow && !this.nobow) for (const f of this.X.bow.F) k = Math.max(k, f.k); return k; }
    /** what never moves here is drawn in one go: the board behind the seam, its half before it, the room, the leaf */
    glues() {
        const F = this.Lf, B = this.B.obj, S = this.room.scene, V = this.V.obj, was = F.leaf.visible, at = (o, ...n) => n.map(k => o.getObjectByName(k)).filter(Boolean); F.leaf.visible = true;
        this.glued = [...glueAll(B, [B], [F.half, F.leaf, "Runners", "Oilcloth", "OilclothHalf", "Row"]), ...glueAll(F.half, [F.half], ["OilclothHalf"]), ...glueAll(F.leaf, [F.leaf]), glue(S, [...at(this.u.obj, "RoomGray", "KitchenDoor", ...(this.o.washed ? [] : ["Laid"]), "TableGray"), ...at(this.fan, "Fan"), ...this.left7.still]), ...(this.X.tie ? glueAll(this.X.small.knot, [this.X.small.knot]) : []), ...glueAll(V, at(V, "StopBody", "Bench", "ClockShop"))]; F.leaf.visible = was;
    }
    /** Peg at the sink, the fan on the sill, the plate with her cake, her feet */
    things8() {
        const S = this.room.scene, L = this.u.L, mat = this.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })), put = (b, n, to = S) => { const m = b.done(n); this.own(m.geometry); m.material = mat; m.castShadow = false; to.add(m); return m; };
        const P = this.peg = CAST_.peg(), k = P.obj.scale.y, st = P.def.poses.stand; P.def = { ...P.def, poses: { ...P.def.poses, dries: { ...st, ...stood, spine: [0.04, 0, 0], chest: [0.08, 0, 0], head: [0.24, 0, 0], L: hand(k, 1, [0.10, 1.02, 0.27], [1, -0.5, -0.4], [-0.45, 0.10, 0.85], [-0.6, 0.7, 0.2], { g: 0.35 }), R: hand(k, -1, [0.05, 1.05, 0.31], [1, -0.4, -0.3], [-0.5, 0.2, 0.8], [-0.3, -0.5, -0.8], { g: 0.4 }), live(q, t) { const a = t * 3.6; q.R.h = [q.R.h[0] + 0.035 * Math.cos(a), q.R.h[1] + 0.035 * Math.sin(a), q.R.h[2]]; q.chest[1] += 0.03 * Math.sin(a); } } } }; P.pose("dries", 0).feel("calm"); P.obj.position.set((L.kitchen[0] + L.kitchen[1]) / 2 - 0.02, 0, BACK - 0.55); P.obj.rotation.y = PI - 0.62; P.obj.traverse(o => { if (o.isMesh) o.castShadow = false; }); S.add(P.obj);
        this.dish = put(new Bag().cyl(0.115, 0.080, 0.016, "#f8f2e6", 0, 0, 0, 0, 0, 0, 20).cyl(0.075, 0.075, 0.004, "#c9d8e0", 0, 0.010, 0, 0, 0, 0, 18), "PegsPlate", P.obj); this.dish.position.set(0.07 / k, 1.09 / k, 0.33 / k); this.dish.scale.setScalar(1 / k); this.dish.rotation.x = -1.15;
        // a small fan on the sill: a foot, a ring, and what turns in it
        const fan = this.fan = new THREE.Group(); fan.position.set(L.win - WIN / 2 + 0.30, SILL, BACK + 0.14); fan.rotation.y = 0.35; S.add(fan); { const b = new Bag(); b.cyl(0.075, 0.085, 0.025, "#5f8f86", 0, 0.013, 0, 0, 0, 0, 14).rod([0, 0.02, 0], [0, 0.15, -0.02], 0.012, "#5f8f86", 7).ball(0.035, 0.035, 0.05, "#5f8f86", 0, 0.23, -0.03, 9); b.add(new THREE.TorusGeometry(0.130, 0.006, 5, 24), "#e9ddc4", 0, 0.23, 0.01).add(new THREE.TorusGeometry(0.070, 0.004, 4, 18), "#e9ddc4", 0, 0.23, 0.02); for (let i = 0; i < 6; i++) { const a = i * PI / 3; b.rod([0, 0.23, 0.024], [Math.cos(a) * 0.130, 0.23 + Math.sin(a) * 0.130, 0.012], 0.0025, "#e9ddc4", 4); } put(b, "Fan", fan); const c = new Bag(); for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3; c.box(0.060, 0.105, 0.005, "#e2a63c", Math.sin(a) * 0.060, Math.cos(a) * 0.060, 0, 0, 0.35, -a); } c.ball(0.018, 0.018, 0.014, "#c8842c", 0, 0, 0.004, 8); this.blades = put(c, "FanBlades", fan); this.blades.position.set(0, 0.23, 0.006); }
        // her cake, on the wood to the right: with a bite in it afterward. And her red shoes
        const cake = this.cake = new THREE.Group(); const dish = () => new Bag().cyl(0.095, 0.070, 0.014, "#f8f2e6", 0, 0.007, 0, 0, 0, 0, 20); this.piece = put(dish().box(0.070, 0.046, 0.090, "#e88a8a", 0, 0.037, 0).box(0.071, 0.010, 0.091, "#fff0e0", 0, 0.037, 0).box(0.072, 0.012, 0.092, "#fff6ee", 0, 0.064, 0).ball(0.014, 0.014, 0.014, "#d83a34", -0.012, 0.078, -0.024, 7), "Piece", cake); this.rest_ = put(dish().box(0.070, 0.046, 0.046, "#e88a8a", 0, 0.037, -0.022).box(0.071, 0.010, 0.047, "#fff0e0", 0, 0.037, -0.022).box(0.072, 0.012, 0.047, "#fff6ee", 0, 0.064, -0.022).ball(0.014, 0.014, 0.014, "#d83a34", -0.012, 0.078, -0.024, 7).ball(0.005, 0.004, 0.005, "#e88a8a", 0.018, 0.018, 0.020, 5).ball(0.004, 0.004, 0.004, "#fff0e0", -0.016, 0.018, 0.034, 5), "Bitten", cake); this.rest_.visible = false; S.add(cake);
        const feet = this.feet = new THREE.Group(); { const b = new Bag(); for (const [x, y, t] of [[0.055, 0, -0.22], [-0.040, 0.052, 0.30]]) { b.rod([x + t * 0.25, y + 0.065, 0.95], [x, y + 0.075, 0.035], 0.043, "#1d1a22", 9).ball(0.047, 0.078, 0.050, "#c8202a", x, y + 0.055, 0.020, 10).ball(0.045, 0.098, 0.040, "#d8242e", x - t * 0.05, y + 0.125, -0.012, 11).ball(0.034, 0.030, 0.030, "#1d1a22", x - t * 0.02, y + 0.105, 0.030, 8).box(0.060, 0.016, 0.014, "#8e1720", x, y + 0.012, 0.012); } put(b, "Feet", feet); } feet.visible = false; S.add(feet);
    }
    // ── hands
    finger() {
        const el = document.getElementById("scene"); let id = null, x = 0, y = 0, far = 0; const down = e => { if (id != null || this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; if (hammering(true)) return; if (e.target !== el) return void this.does(); id = e.pointerId; x = e.clientX; y = e.clientY; far = 0; this.hold = true; if (this.beat === "hers") this.touches(x, y); }, move = e => { if (id !== e.pointerId) return; const dx = e.clientX - x, dy = e.clientY - y; x = e.clientX; y = e.clientY; far += Math.hypot(dx, dy); if (this.beat === "hers") return void this.touches(x, y, true); if (!this.move) return; const w = MOVES68[this.move].way; this.drags((dx * w[0] + dy * w[1]) / Math.min(innerWidth, innerHeight)); }, up = e => { if (id !== e.pointerId) return; id = null; this.hold = false; if (far < 9) this.does(); }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    drags(d) { const m = this.move; if (!m || this.own8 || Math.abs(d) < 1e-4) return; if (d > 0) this.rests = 0; this.goal = cl(this.goal + d / MOVES68[m].far); }
    does() { if (this.move && !this.own8) { this.own8 = this.asked = true; this.rests = 0; } }
    /** the ten seconds: on the leaf the trees come out, on the houses there's a tune */
    touches(x, y, on = false) {
        const R = this.rc ||= new THREE.Raycaster(), r = document.getElementById("scene").getBoundingClientRect(); this.room.camera.updateMatrixWorld(); R.setFromCamera(_v2.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.room.camera); const o = R.ray.origin, d = R.ray.direction, t = (TOP + 0.03 - o.y) / d.y; if (!(t > 0)) return; const X = o.x + d.x * t, Z = o.z + d.z * t; if (Math.hypot(X, Z) > 1.7) return; if (Z > SEAMS.z - 0.02) { if (on && Math.hypot(X - (this.tx || 9), Z - (this.tz || 9)) < 0.10) return; this.tx = X; this.tz = Z; this.F_.touch(X, cl(Z - SEAMS.z, 0.02, W68 - 0.02)); rumble(0.10, 0.05, 25); this.said_.push("blossom"); } if (Z < 0.16 && !on) this.plays_(X);
    }
    plays_(x = 0) { if (this.E8.tune(x)) { this.said_.push("tune"); this.look8 = 0; } }
    next8(m) { this.move = m; this.goal = 0; this.rests = 0; this.own8 = this.asked = false; this.tried = 0; if (m) this.beat = m; }
    /** where the hand has something to do */
    place(m, v) { const T = this.Lf; if (m === "pull") { T.end(v); v.x += this.wide ? 0.45 : 0.22; return v; } T.at(cl(this.k.leaf), v); v.x = Math.min(v.x + T.L - 0.10, this.wide ? 1.42 : 0.36); return v; }
    // ── the order of it
    async plays() {
        await this.wait(1.7); this.beat = "kitchen"; this.cut("kitchen"); await this.wait(2.7); this.beat = "pot"; this.cut("pot"); await this.wait(2.6); this.beat = "leans"; this.cut("leans"); await this.wait(1.4); this.cut("table"); this.next8("pull");
    }
    /** open({ after: true }): THE ROOM AS 6.8 LEAVES IT, without playing it (6.9, 6.10): the leaf's in, its trees are out, the bell hangs still, there's no bow any more, and out there goes the long street with her in it. From there on the lens belongs to whoever opened it */
    after() {
        const T = this.Lf, X = this.X; this.k.pull = this.k.leaf = this.comes = 1; T.open(1); T.lies(1); T.shuts(1); this.slips = 99; if (X.tie) { Object.assign(X.tie, { C: 0, M: 0, T: 0, U: 0, c: 0, m: 0, t: 0, u: 0, tied: false }); X.bow.obj.visible = X.bow.shade.visible = false; } this.nobow = true; this.K.stop(); this.St.opens(1).near(true); this.F_.wakes(0); for (let i = 0; i < 150; i++) this.F_.update(0.1); this.piece.visible = false; this.rest_.visible = true; this.t0 = this.t - 60; this.t1 = this.t - 40; this.beat = "after"; this.done = true;
    }
    rings() { this.belled = 0; this.E8.bell(); this.K.ring(); this.said_.push("bell"); }
    /** the clack: always in the middle of a ring */
    clacks() {
        this.Lf.shuts(1); this.said_.push("clack"); this.E8.clack(); this.E8.cut(); this.K.stop(); this.hop = 0; this.jolt = 0.7; rumble(0.8, 0.7, 60); this.t0 = this.t; const x = this.at8.x; this.next8(null); this.beat = "hers"; this.F_.wakes(cl(x, -0.5, 0.5)); this.go(() => this.hers());
    }
    async hers() {
        const at = s => this.when(() => this.t - this.t0 >= s); await at(0.6); this.cut("hers", 3); await at(1.0); this.E8.wind(1); await at(4.2); this.feet.visible = true; this.E8.feet(); this.said_.push("feet"); await at(6.4); this.said_.push("bites"); this.bites = 0; await at(6.95); this.piece.visible = false; this.rest_.visible = true; this.E8.bite(); rumble(0.25, 0.15, 50); await at(T68.hers);
        this.gone8 = this.t - this.t0;
        // ✋ her plate: she gets up and goes to the window with it. (The ten seconds are over by then. Whoever leaves it stands there a little longer, and then she does it)
        { const v = new V3(); await this.hand(() => v.copy(this.cake.position).setY(TOP + 0.06), T68.plate); } this.said_.push("plate");
        this.beat = "goes"; this.said_.push("goes"); this.E8.feet(); this.feet.visible = false; this.cake.visible = false; this.E8.puts(); this.St.near(true); this.cut("win", T68.there); await this.wait(T68.there); this.beat = "street"; this.t1 = this.t; 
        await this.when(() => this.t - this.t1 >= T68.look); this.beat = "end"; this.done = true; this.said_.push("end"); if (this.o.end) this.o.end();
    }
    /** SHE STANDS, and one goes in to her until one sees her face: the pot from one arm to the other, a number, up the street, and on she goes. (Then back to where one was: she's no nearer) */
    nears() { const m = this.St.her && this.St.her.mesh; if (!m) return; m.updateWorldMatrix(true, false); const v = m.localToWorld(new V3(0, 1.26, 0.1)), P = this.SHOTS.dot[this.wide ? "wide" : "up"], a = [P[0], P[1], P[2], v.x, v.y, v.z]; this.SHOTS.her = { up: [...a, 3.4], wide: [...a, 2.7] }; this.cut("her"); this.said_.push("nears"); }
    outside8(dt) {
        const S = this.St, q = this.t0 == null ? -1 : this.t - this.t0 - T68.opens; if (q > 0 && S.k < 1) S.opens(q / T68.parts); const s = this.t1 == null ? -1 : this.t - this.t1, D = DOT, r = (a, b) => cl((s - a) / b); if (S.k >= 1) { const stands = s > D.stops && s < D.goes; S.walks(stands ? 0 : PACE, s >= 0); if (stands) { S.arm(s > D.arm ? -1 : 1); if (s < D.number) S.is("holds"); else if (s < D.nods) S.is("holds", "number", ease(r(D.number, 0.45))); else if (s < D.up) S.is("number", "nods", 0.8 * Math.sin(PI * r(D.nods, 0.8))); else if (s < D.goes - 0.5) S.is("number", "upstreet", ease(r(D.up, 0.6))); else S.is("upstreet", "holds", ease(r(D.goes - 0.5, 0.5))); } } S.update(dt);
        if (s >= 0 && this.shot === "win") { this.cut("dot", 9); } if (this.shot === "dot" && s > D.stops + 0.35 && s < D.goes) this.nears(); else if (this.shot === "her" && s > D.goes + 1.3) this.cut("dot"); if (this.birds) this.birds.visible = false; /* (from the table she's behind the sill or a few points wide) */ if (this.bubbe) this.bubbe.visible = this.beat === "goes" && this.st > 0.8 || this.beat === "street" && this.shot === "win" || this.beat === "street" && this.wide && s < 5;
    }
    every(dt, use) {
        const T = this.Lf, m = this.move, x = input.moveX || 0, y = -(input.moveY || 0); this.since += dt; this.belled += dt; this.rests += dt; if (Math.hypot(x, y) < 0.2) this.let_ = true;
        if (this.t0 == null && this.belled >= T68.every) this.rings();
        if (use && !hammering() && !given()) { if (m) this.does(); else if (this.beat === "hers") { this.nth = (this.nth || 0) + 1; this.F_.touch(((this.nth * 0.618) % 1 - 0.5) * (this.wide ? 1.5 : 0.8), W68 / 2); if (this.nth % 3 === 1) this.plays_(0); } }
        if (this.beat === "hers" && this.let_ && Math.hypot(x, y) > 0.4 && this.t > (this.sticky || 0)) { this.sticky = this.t + 0.35; this.sx = cl((this.sx || 0) + x * 0.12, -0.8, 0.8); this.F_.touch(this.sx, W68 / 2 - y * -0.12); }
        if (m) {
            /* (a finger that rubs back and forth and gets nowhere: after a while she does it) */ if ((this.tried += dt) > T68.enough) this.own8 = true; const M = MOVES68[m], along = x * M.way[0] + y * M.way[1]; if (along > 0.4 && this.let_ && !given()) { this.rests = 0; this.goal = cl(this.goal + along * dt / M.secs); } if (this.rests > (m === "leaf" && this.alone ? 0.5 : M.waits)) { if (!this.own8) this.alone = true; this.own8 = true; }
            if (this.own8 || (this.goal > 0.55 && !this.hold)) this.goal = cl(this.goal + dt / M.secs); const heavy = { pull: 7, leaf: 16 }[m]; this.k[m] += (this.goal - this.k[m]) * tau(dt, heavy); if (this.goal >= 1 && this.k[m] > 0.985) this.k[m] = 1; if (m === "pull" && this.k.pull > 0.02 && !this.heard) { this.heard = true; this.E8.pulls(); }
            if (m === "pull") { T.open(this.k.pull); if (this.k.pull >= 1) { this.said_.push("open"); this.next8(null); this.jolt = 1; rumble(0.6, 0.5, 120); this.go(async () => { await this.wait(0.35); T.lies(0); this.comes = 0; await this.when(() => (this.comes = cl(this.comes + this.dt_ / 0.45)) >= 1); if (this.X.tie) { this.beat = "bow"; this.cut("bow"); await this.when(() => this.aloft() < 0.01); this.said_.push("lies"); await this.wait(T68.after); this.nobow = true; this.X.bow.obj.visible = this.X.bow.shade.visible = false; this.cut("table"); } this.next8("leaf"); }); } }
            else { T.lies(this.k.leaf); const quiet = this.belled > 1.35; if (this.k.leaf > 0.45 && quiet) this.rings(); if (this.k.leaf >= 1 && this.belled > 0.12) this.clacks(); }
        }
        this.dt_ = dt; this.leans8(); this.hop = (this.hop ?? 9) + dt; this.B.obj.position.y = this.hop < 0.24 ? 0.003 * Math.sin(this.hop / 0.24 * PI) : 0; if (this.jolt > 0.01) { this.jolt *= Math.exp(-dt * 7); this.shake = 0.004 * this.jolt; }
        this.look8 = (this.look8 ?? 9) + dt; if (this.look8 < 4) this.B.looks(this.look8 < 3.2 ? 0.5 - 0.5 * Math.cos(this.look8 / 0.42 * PI) : 0);
        this.light(dt); this.r0.shine(); this.K.update(dt); this.D.update(dt); this.V.update(dt); this.B.update(dt); T.update(); this.left7.front(T.gap); this.unties(dt); this.X.update(dt); this.F_.update(dt); this.dz = this.nail.position.z = T.gap; this.outside8(dt); this.u.update(dt); this.draws(); this.E8.tick(dt); this.inside8(dt); this.poses8(dt); this.spot = this.move && !this.own8 && !this.hold && this.rests > 0.6 ? () => this.place(this.move, _b) : null;
    }
    /** until it's needed it leans against the table on the right, on its long side */
    leans8() { const T = this.Lf, g = T.leaf; if (this.comes == null) { g.visible = this.shot === "leans" || this.shot === "table"; g.position.set(0.88, 0.425 - TOP, 0.88 + T.gap); g.quaternion.setFromEuler(_e.set(1.20, 0.80, 0, "YXZ")); g.scale.setScalar(1); return; } g.quaternion.identity(); if (this.k.leaf < 1) { g.visible = true; g.position.x = 1.15 * (1 - this.k.leaf) + 0.7 * (1 - ease(this.comes)); } }
    inside8(dt) {
        const T = this.Lf, W = this.wide; this.blades.rotation.z -= dt * 2 * PI / 3 / 0.6 * 1.0; this.cake.position.set(W ? 0.92 : -0.36, TOP + 0.001, (W ? 1.02 : 1.30) + T.gap - (W ? 0 : 0.02)); this.feet.position.set(W ? -0.42 : 0.14, TOP, WOOD + T.gap - 0.06); if (this.feet.visible) { this.up8 = Math.min(1, (this.up8 || 0) + dt / 0.55); const a = 1 - ease(this.up8); this.feet.position.y += 0.05 * Math.sin(PI * this.up8) - 0.35 * a; this.feet.position.z += 0.55 * a; this.feet.rotation.z = 0.03 * Math.sin(this.t * 2.4); }
        const near = this.shot === "kitchen" || (W && ["table", "hers"].includes(this.shot)); this.peg.obj.visible = near; if (near) this.peg.update(dt, {});
    }
    poses8(dt) {
        const m = this.move, W = this.wide, H = this.hand_, g = H.grip; let on = true, f, palm, fore, up, grip = [0.3, 0.3, 0.5], quick = 7; if (this.bites != null) this.bites += dt;
        if (this.shot === "pot") { const r = this.belled < 1.5 ? 1 : 0.25; this.at8.set(this.potAt.x + (this.wide ? 0.105 : 0.060) + 0.0022 * r * Math.sin(this.t * 47), this.potAt.y + 0.035 + 0.0026 * r * Math.sin(this.t * 61), this.potAt.z + 0.125 + 0.05 * ease((this.st - 1.5) / 0.9)); _c.copy(this.at8); f = [-0.62, -0.30, -0.72]; palm = [-0.30, -0.85, 0.20]; fore = [0.52, 0.30, 0.80]; up = [0.25, 0.10, 0.95]; }
        else if (m === "pull") { this.place(m, _c); _c.y += 0.010; f = [-0.20, -0.62, -0.75]; palm = [0, -0.70, 0.60]; fore = [0.25, 0.34, 0.90]; up = [0.20, 0.25, 0.92]; grip = [0.62, 0.5, 0.6]; quick = this.hold || this.own8 ? 24 : 9; }
        else if (m === "leaf") { this.place(m, _c); _c.y += 0.02; f = [-0.92, -0.30, -0.22]; palm = [-0.35, -0.90, 0]; fore = [0.62, 0.30, 0.72]; up = [0.30, 0.20, 0.92]; grip = [0.12, 0.10, 0.2]; quick = this.hold || this.own8 ? 24 : 9; }
        else if (this.beat === "hers" && this.bites > 0 && this.bites < 1.3) { const a = this.bites, k = a < 0.5 ? ease(a / 0.4) : 1 - ease((a - 0.55) / 0.5); _c.copy(this.cake.position); _c.y += 0.075; _c.z += 0.035; _c.lerp(_d.set(_c.x + 0.25, TOP + 0.55, _c.z + 0.95), 1 - k); f = [-0.25, -0.62, -0.74]; palm = [-0.80, -0.30, 0.20]; fore = [0.30, 0.42, 0.85]; up = [0.20, 0.30, 0.92]; grip = [0.45, 0.35, 0.6]; quick = 30; }
        else { on = this.shot === "table" && !m && this.t0 == null && this.k.pull >= 1; _c.set(W ? 1.1 : 0.55, TOP + 0.20, 1.5); f = [-0.6, -0.4, -0.7]; palm = [-0.3, -0.85, 0.1]; fore = [0.5, 0.3, 0.8]; up = [0.25, 0.2, 0.94]; }
        H.g.visible = on && ["pot", "table", "hers"].includes(this.shot); if (!H.g.visible) { this.at8.copy(_c); return; } if (this.shot !== this.was8) { this.was8 = this.shot; this.at8.copy(_c); } this.at8.lerp(_c, tau(dt, quick)); ["g", "ix", "th"].forEach((q, i) => { g[q] = lerp(g[q], grip[i], tau(dt, 10)); }); const F = new V3(...f).normalize(), P = new V3(...palm); P.addScaledVector(F, -P.dot(F)).normalize(); H.put(this.at8, F, P, new V3(...fore).normalize(), new V3(...up).normalize(), dt);
    }
    away() { this.E8.stop(); this.glued.forEach(g => g.dispose()); this.St.dispose(); this.F_.dispose(); this.Lf.dispose(); for (const o of [this.fan, this.cake, this.feet, this.peg.obj]) o.removeFromParent(); this.peg.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); if (this.peg.own) this.peg.own.dispose(); this.left7.dispose(); super.away(); }
}
const _b = new V3(), _c = new V3(), _d = new V3(), _v2 = new THREE.Vector2(), _e = new THREE.Euler();
