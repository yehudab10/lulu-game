// features/athome/whosthat.js — 7.1 "WHO'S THAT?" (chapter 7, docs/next/home/cold.md). storymode.html?storymode=1&athome=whosthat
//     open(o) → the scene; o.end(): plaster on the cake, and they all look up
// The window's full of eye (bigeye.js), and it's her own. Nobody says so before she does; one's meant to see it by the spoon.
//     play    she stands at the side of the window, with her back to the table: one sees all of the eye. Left, right, a hop, down, a blink: it does it, too, LATE seconds later; and every time it takes a closer look at her (answers(): wide open, then squinting, then nearer). The toy; nothing in it is right or wrong. After three of those it goes on
//     come    behind her the cups begin to walk, and there they are again in the door, in what they sleep in (nightclothes.js). Nobody called them
//     chin    "She's got cake on her chin, love." Lulu wipes hers, and outside a crumb as big as a couch falls past the window
//     spoon   beside the eye something shiny hangs in a strand of hair. She takes hold of hers; that one moves. "That's ME."
//     broom   the splinter in her pocket: back to the radiator with it (broomhouse.js). THE FIRST THING IN THE WHOLE SEASON SHE PUTS BACK. One knock, tiny, offended
//     knock   and one from overhead
// THE HANDS   the stick or a finger beside her: a step · up, or a finger on the wall over the window: a hop · down, or a finger on the table: she ducks · ✋ or a finger on herself: she blinks. The ✋ is on the glass beside her, under the eye, never on her. NOTHING IS HELD, NOTHING CAN BE MISSED: nobody does anything → she does it herself, and the big one comes a little nearer and squints. It's over by its own clock (T71.play)
// NEVER MORE THAN eye, brow, strand, spoon. The four aren't beside one another; no straight arm.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { Bag, lathe } from "../fivemin/guests.js";
import { CAST_, hand, GLASS } from "../fivemin/upstairs.js";
import * as card from "../fivemin/card.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { needFullroom, fullroom, TOP, SILL, BACK, DOWN } from "./fullroom.js";
import { NIGHT, needNight, nightly } from "./nightclothes.js";
import { bigBoard } from "./board.js";
import { coldtable } from "./coldtable.js";
import { hangs } from "./hairspoon.js";
import { bigEye } from "./bigeye.js";
import { broomhouse } from "./broomhouse.js";
import { glueAll } from "./glue.js";
import { ARMS, WEAR } from "./rollroom.js";
import { ears71 } from "./whoears.js";
import "./coldlines.js";
export const need = () => Promise.all([needFullroom(), needNight()]);
export const open = async (o = {}) => { await need(); return new Whosthat(o); };
/** seconds. first: till she takes her first step · play: how long that goes on by itself, from there on · three: after so many presses it's enough (but at least `enough` seconds, and its answer is still to be seen: seen) · idle: then she does something herself; every: and again · walks: the cups, before anybody comes · comes: till they stand there · gives: nobody puts the broom back, then she does · looks: at the end */
export const T71 = { first: 1.6, play: 12, three: 3, enough: 4.5, seen: 1.7, idle: 2.6, every: 1.7, nears: 5.5, walks: 1.6, comes: 5.2, gives: 6, looks: 2.2 };
/** how much later it does what she does · how far she can go to either side [upright, sideways] · where she stands (z), and how far from the window's middle once they come (until then she's at its side: as far as SIDE) */
export const LATE = 0.45, SIDE = [0.60, 0.86], STANDS = -1.98, FROM = -0.10;
/** who comes, where to (x from the door's middle, z), in their order. Between any two of the four there's somebody else */
const COMES = [["peg", -1.06, -1.98], ["six", -0.72, -2.26], ["curls", -0.66, -1.70], ["gus", -0.28, -1.98], ["mother", -0.16, -1.42], ["robe", 0.12, -2.24], ["connie", 0.38, -1.62], ["neighbor", 0.62, -2.10], ["wants", 0.02, -1.02], ["tree1", 0.60, -1.30], ["arm", 0.92, -1.80], ["sofa", 0.46, -0.72]];
export class Whosthat extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: false, sky: "#1a120f" }), w = this.wide = isWide(), low = this.low = !gfx.T.shadows, own = q => { (this.mine = this.mine || []).push(q); return q; }; this.own = own; this.said_ = []; this.past = []; this.did = new Set(); this.beat = "play"; this.side = SIDE[w ? 1 : 0]; this.thumb = "on"; this.signs = true; /* (upright the ✋ lies in the stick's zone, and the finger lands there: night.js tells the two apart and says so through this) */ this.pulse = 0;
        const u = this.u = fullroom({ wide: w, lulu: false, apart: true, cast: NIGHT }); s.add(u.obj); u.lights(s); u.dummies(false); u.lamp(0.12); nightly(u.who, own); this.B = bigBoard({ wide: w, low, light: true }); u.board.add(this.B.obj); this.C = coldtable(u, this.B, { low, sea: 1 }); this.E = ears71(); const W = this.W = u.L.win, d = this.door = (u.L.door[0] + u.L.door[1]) / 2, k = w ? 1.30 : 1;
        // ── they aren't there yet
        const at = this.spots = {}; for (const [n, x, z] of COMES) if (u.who[n]) at[n] = [d - (w ? 0.75 : 0) + x * k, z]; const P = {}; for (const n in at) { const [x, z] = at[n], arms = ARMS[WEAR[n]]; P[n] = { xz: [x, z], ry: Math.atan2(W + 0.1 - x, STANDS - 0.4 - z), how: (k, p) => { const A = arms(k, p); for (const j in A) if (A[j] === undefined) delete A[j]; return { hips: [0, 0, 0], turn: [0, 0, 0], ...A }; }, live: n === "wants" ? S => this.onBack(S) : undefined, mood: { wide: 0.5, browL: 0.6, browR: 0.6, open: 0.12 } }; }
        u.adds("who7", { glass: true, lay: "none", cam: [0, 0, 0], chairs: [], people: P, lulu: null }).scene("who7"); this.shows(false); { const q = u.obj.getObjectByName("Laid"); if (q) q.visible = false; }          /* (its glasses stand still. These walk) */
        // (the man from six his leg, Peg her pan: as in rollroom.js)
        { const a = new Bag(), b = new Bag(); a.rod([0, -0.26, 0], [0, 0.24, 0], 0.024, "#9c6840", 9).ball(0.036, 0.036, 0.036, "#8a5a36", 0, 0.26, 0, 9).ball(0.030, 0.018, 0.030, "#8a5a36", 0, -0.27, 0, 9); b.cyl(0.135, 0.11, 0.045, "#4a4f55", 0, 0, 0, 0, 0, 0, 18).cyl(0.120, 0.105, 0.006, "#d99a4e", 0, 0.022, 0, 0, 0, 0, 16).rod([0, 0.01, -0.12], [0, 0.03, -0.32], 0.014, "#2f3236", 6); for (const [n, q, p, r] of [["six", a, [0.02, 1.04, 0.29], [0.15, 0, 0.75]], ["peg", b, [0.03, 1.04, 0.42], [0, 0.5, 0]]]) { const w = u.who[n], c = w.obj.scale.y, m = q.done(n + "Has7"); own(m.geometry); m.castShadow = false; m.position.set(...p).divideScalar(c); m.rotation.set(...r); m.scale.setScalar(1 / c); w.obj.add(m); } }
        // ── she, with the spoon, and a crumb on her chin
        const L = this.lu = CAST_.lulu(); L.wear({ bag: false }); const D = L.def.poses, S = D.stand, A = L.at0, c = [A.head.x, A.head.y, A.head.z]; L.def = { ...L.def, poses: { ...D, duck7: { ...S, hips: [0, -0.40, -0.10], spine: [0.30, 0, 0], chest: [0.24, 0, 0], neck: [-0.10, 0, 0], head: [-0.22, 0, 0], fL: [0.10, 0, 0.06, 0.2, 0], fR: [-0.10, 0, 0.02, -0.2, 0] }, blink7: { ...S, head: [0.13, 0, 0], chest: [0.05, 0, 0] }, hop7: { ...S, head: [-0.10, 0, 0], fL: [0.06, 0.05, -0.05, 0.1, 0], fR: [-0.06, 0.03, -0.08, -0.1, 0] },
            wipes7: { ...S, head: [0.06, 0, 0], R: { in: "head", h: [c[0] - 0.055, c[1] - 0.030, c[2] + 0.235], e: [-1, -0.7, 0.1], f: [0.75, 0.62, 0.15], p: [0.10, 0.10, -1], g: 0.35 }, live(q, t) { q.R.h = [q.R.h[0] + 0.030 * Math.sin(t * 11), q.R.h[1], q.R.h[2]]; } }, holds7: { ...S, head: [-0.08, 0, -0.08], L: { in: "head", h: [c[0] + 0.290, c[1] + 0.07, c[2] + 0.07], e: [1, -0.6, -0.1], f: [-0.35, 0.80, 0.35], p: [-0.9, -0.1, 0.1], g: 0.55, th: 0.6 } }, shows7: { ...S, head: [0.30, 0, -0.06], neck: [0.08, 0, 0], R: hand(1, -1, [0.06, 1.12, 0.27], [1, -0.7, -0.2], [-0.75, 0.55, 0.30], [-0.2, 0.1, -1], { g: 0.75, th: 0.7 }) }, pocket7: { ...S, head: [0.16, 0, 0], R: hand(1, -1, [0.185, 0.80, 0.10], [1, -0.1, -0.8], [0.1, -0.95, 0.15], [-0.8, 0, -0.4], { g: 0.5 }) } } };
        const l = this.L = this.person("lulu", L, s); l.put(W - this.side, STANDS, PI); l.steps = () => this.E.step(); this.spoon = hangs(L, own); { const b = new Bag().ball(0.021, 0.015, 0.014, "#e88a8a", 0, 0, 0, 8).ball(0.013, 0.011, 0.011, "#fff6ee", 0.012, 0.010, 0.004, 7), m = this.chin = b.done("ChinCrumb"); own(m.geometry); m.castShadow = false; m.position.set(-0.028, 0.026, 0.176); L.B.head.add(m); }
        { const b = new Bag().rod([0, 0, 0], [0, 0.085, 0], 0.0045, "#c98a4a", 6).box(0.040, 0.010, 0.016, "#c8402f", 0, -0.004, 0).box(0.044, 0.020, 0.018, "#e0b04a", 0, -0.018, 0), m = this.splinter = b.done("Splinter"); own(m.geometry); m.castShadow = false; m.visible = false; m.position.set(0, -0.055, 0.045); m.rotation.set(0, 0, 0.5); m.scale.setScalar(1.5); L.B.handR.add(m); }
        // ── the big one, and nothing behind it
        const E = this.Eye = bigEye({ low, hair: L.look_ && L.look_.color || undefined }); this.big = w ? 0.90 : 0.84; E.obj.scale.setScalar(this.big); E.obj.position.set(-0.08, 1.02, -0.60); E.spoon(false).crumb(true).kind(0.95).brow(0.35); u.view.add(E.obj);
        // ── cups on the table, a piece of cake, plaster
        const cup = (b => { lathe(b, GLASS, "#e9e2d2", 0, 0, 0, 10); return b.done("Cup"); })(new Bag()), X = this.cupsAt = [[-1.30, -0.62], [-1.02, 1.06], [-0.56, 1.42], [0.18, 1.62], [0.62, 1.36], [1.12, 0.96], [1.32, 0.20], [1.12, -0.74], [0.56, -1.22], [-0.58, -1.20]].map(([x, z], i) => ({ x, z, i, on: 0 })), M = this.cups = new THREE.InstancedMesh(own(cup.geometry), cup.material, X.length); own(M); M.name = "Cups71"; M.frustumCulled = false; M.castShadow = M.receiveShadow = false; X.forEach((_, i) => M.setColorAt(i, new THREE.Color(["#f0b060", "#e8e2d8", "#a8d0c4"][i % 3]))); this.C.on.add(M);
        { const b = new Bag().cyl(0.095, 0.070, 0.014, "#f8f2e6", 0, 0.007, 0, 0, 0, 0, 20).box(0.070, 0.046, 0.090, "#e88a8a", 0, 0.037, 0).box(0.071, 0.010, 0.091, "#fff0e0", 0, 0.037, 0).box(0.072, 0.012, 0.092, "#fff6ee", 0, 0.064, 0).ball(0.014, 0.014, 0.014, "#d83a34", -0.012, 0.078, -0.024, 7), m = b.done("Piece"); own(m.geometry); m.castShadow = false; this.cake = new THREE.Group(); this.cake.add(m); this.cake.position.set(w ? 0.34 : 0.10, 0.002, 1.30); this.cake.scale.setScalar(1.7); this.C.on.add(this.cake);
            const q = new Bag(); for (let i = 0; i < 9; i++) q.box(0.020 + 0.012 * (i % 3), 0.010, 0.018 + 0.008 * (i % 2), "#f4f0e6", 0.052 * Math.sin(i * 2.4), 0.010 * (i % 4), 0.052 * Math.cos(i * 2.4), i, i * 2, 0); const n = this.plaster = q.done("Plaster71"); own(n.geometry); n.castShadow = false; n.visible = false; this.cake.add(n); }
        /* start: under the chapter's title there's wall, not the lampshade: the lens begins in front of the lamp, and goes back once the title's gone */
        const H = this.H = broomhouse(); H.has(); const z = STANDS; this.SHOTS = {
            start: { up: [W + 0.03, 1.60, 0.30, W, 1.50, BACK, 61], wide: [W + 0.05, 1.56, 0.42, W + 0.02, 1.62, BACK, 50] }, eye: { up: [W + 0.03, 1.86, 1.35, W, 1.33, BACK, 61], wide: [W + 0.05, 1.86, 1.55, W + 0.02, 1.36, BACK, 44] }, hers: { up: [W - 0.50, 1.62, BACK + 0.13, W - 0.11, 1.53, z, 72], wide: [W - 0.60, 1.62, BACK + 0.13, W - 0.14, 1.60, z, 62] },
            door: { up: [W + 0.10, 1.62, 1.30, d - 0.52, 1.05, BACK, 60], wide: [W + 0.60, 1.62, 1.80, d - 0.70, 1.05, BACK, 42] }, they: { up: [1.15, 1.75, 1.55, 0.55, 1.12, -2.1, 66], wide: [W - 0.70, 1.56, BACK + 0.24, W + 1.45, 1.08, -1.30, 52] }, faces: { up: [W - 0.52, 1.56, BACK + 0.22, W + 0.92, 1.12, -1.20, 66], wide: [W - 0.70, 1.56, BACK + 0.24, W + 1.45, 1.08, -1.30, 52] },
            knock: { up: [0.12, 1.90, 3.05, 0.10, 0.86, -0.6, 62], wide: [0.25, 1.78, 2.90, 0.52, 0.74, -0.6, 46] }, broom: H.SHOTS.broom };
        for (const n of ["start", "eye", "hers", "door", "they", "faces", "knock"]) this.SHOTS[n] = { ...this.SHOTS[n], about: ["L"] };
        const keep = [...Object.values(u.who).map(q => q.obj), "Cups71", "Cars", "Lamp", E.obj, this.cake]; this.glued = [...glueAll(this.C.tips, [this.C.tips], keep), ...glueAll(u.obj, [u.obj], [...keep, this.C.tips])]; this.use(s, null); this.cut(o.card ? "start" : "eye"); this.finger(); u.update(1 / 30); this.go(() => this.script());
    }
    shows(on) { for (const n in this.spots) this.u.who[n].obj.visible = on; this.here = on; }
    // ── the order of it
    async script() {
        const T = T71, u = this.u, E = this.Eye, L = this.L, W = this.W, wait = s => this.wait(s), says = n => this.said_.push(n);
        await wait(T.first); if (!this.did.size) this.does("blink", true); this.t1 = this.t; this.quiet = 0; await this.when(() => this.t - this.t1 > T.play || this.taps >= T.three && this.t - this.t1 > T.enough && this.t - this.thirdAt > T.seen, T.play + 1); says("played");
        // behind her
        this.beat = "come"; this.cupsOn = true; this.E.stairs(0.15); await wait(T.walks); says("cups"); this.thumb = "off"; this.toy = false; this.down = 0; L.go([[W + FROM, STANDS]], 0.9, PI); this.cut("door"); this.shows(true); const d = this.door; Object.keys(this.spots).forEach((n, i) => { const [x, z] = this.spots[n]; u.goes(n, [[d + 0.10 * (i % 3 - 1), BACK + 0.30], [x, z]], { v: 1.5 + 0.15 * (i % 3), wait: 0.35 + 0.24 * i, from: [d + 0.12 * (i % 2 ? 1 : -1), BACK - 0.75] }); }); this.E.stairs(1); await wait(T.comes - 1.2); this.E.stairs(0); await wait(1.2);
        // they look at the window. They look at her
        says("there"); this.beat = "chin"; L.h = PI; this.cut("they"); u.gaze(this.eyeAt(), 0.3); await wait(1.6); u.gaze(new V3(L.x, 1.40, L.z), 0.5); await wait(1.0); L.f.look(new V3(this.spots.peg[0], 1.5, this.spots.peg[1])); await this.say("gotcake"); says("cake"); L.f.look(null); await wait(0.3); this.cut("hers"); await wait(0.5); L.pose("wipes7", 0.3); await wait(1.0); this.chin.visible = false; await wait(0.5); L.pose("stand", 0.4); u.gaze(this.eyeAt(), 0.4); E.look(0, -0.3); E.drops(); this.E.falls(); this.cut("eye"); says("falls"); await wait(1.6); this.E.thump(); rumble(0.3, 0.2, 60); this.shake = 0.012; await wait(0.9);
        // and then one sees it
        this.beat = "spoon"; E.spoon(true); this.leans = true; says("spoon"); await wait(1.5); L.pose("holds7", 0.5); this.swing = this.t; await wait(2.4); this.cut("hers"); L.f.feel({ wide: 0.6, browL: 0.8, browR: 0.8 }); await wait(0.7); await this.say("thatsme7"); says("me"); await wait(0.4); L.pose("stand", 0.6); await wait(0.3);
        // nobody says a word about having gone home
        this.cut("faces"); this.beat = "pocket"; u.gaze(new V3(L.x, 1.35, L.z), 0.4); { const n = "wants", w = u.who[n]; if (w) u.goes(n, [[L.x + 0.40, L.z + 0.26]], { v: 1.0, face: Math.atan2(-0.40, -0.26) }); this.when(() => !w.way || !w.way.length, 3).then(() => { this.pats = true; }); } await wait(2.0); L.pose("pocket7", 0.5); await wait(1.6); this.splinter.visible = true; L.pose("shows7", 0.45); says("pocket"); await wait(1.5);
        this.beat = "broom"; this.use(this.H.set, null); this.cut("broom"); this.asked = false; await wait(0.6); this.spot = () => this.H.hold(); await this.when(() => this.asked, T.gives); this.spot = null; let let_ = false; this.H.gives(() => { let_ = true; }); await this.when(() => let_, 3); noise_(this); says("back"); await wait(1.1); this.H.knocks(1); await wait(0.10); this.E.small(); says("small"); await wait(1.5);
        // and then one from overhead
        this.beat = "knock"; this.use(this.room, null); this.splinter.visible = false; L.pose("stand", 0); u.gaze(this.eyeAt(), 0); this.cut("knock"); await wait(0.9); this.E.big(); this.shake = 0.05; rumble(0.8, 0.5, 220); this.fell = 0; says("big"); u.ducks(0.5, 1.2); L.pose("duck7", 0.12); await wait(0.9); L.pose("stand", 0.5); u.gaze(new V3(W, 3.0, -0.6), 0.5); L.f.look(new V3(W, 3.0, -0.6)); await wait(T.looks); says("over"); this.beat = "end"; this.done = true; if (this.o.end) this.o.end();
    }
    /** somebody's hand on her back: the elbow stays bent */
    onBack(S) { this.pat = lerp(this.pat || 0, this.pats ? 1 : 0, 0.10); if (this.pat < 0.02) return; const T = hand(1, -1, [0.02, 1.16, 0.36], [1, -0.7, -0.2], [-0.25, 0.45, 0.85], [0, -0.4, 1], { g: 0.15 }), R = S.R; if (R.in) return; for (const j of ["h", "e", "f", "p"]) R[j] = R[j].map((x, i) => lerp(x, T[j][i], this.pat)); }
    eyeAt() { return new V3(this.W, 1.5, BACK - 0.6); }
    // ── the toy. own: she does it herself
    does(what, own = false) {
        if (this.beat !== "play" && this.beat !== "come" || this.toy === false) return; if (!own) { this.did.add(what); this.press(); } const L = this.L; this.last = what;
        if (what === "left" || what === "right") this.goal = cl((this.goal ?? L.x - this.W) + (what === "left" ? -1 : 1) * this.side / 2, -this.side, this.side); else if (what === "hop") { if (this.air == null) { this.air = 0; this.E.hops(); } } else if (what === "duck") { this.down = own ? 0.9 : 0.75; } else if (what === "blink") { if (this.t - (this.blinkt ?? -9) < 0.8) return; this.blinkt = this.t; /* (whoever taps fast is playing, too: they both blink, only not faster than an eye does) */ this.winks = 0; this.E.shuts(); this.later(() => { this.Eye.blink(); this.E.blinks(); this.said_.push("blink"); }); }
    }
    /** one press more: it's going to be answered, LATE seconds later */
    press() { this.quiet = 0; if (this.beat !== "play" || this.t - (this.tapAt ?? -9) < 0.15) return; this.tapAt = this.t; const n = this.taps = (this.taps || 0) + 1; if (n === T71.three) this.thirdAt = this.t; this.later(() => { this.hits = Math.min(3, n); this.how = (n - 1) % 3; this.hitAt = this.t; }); }
    /** how the big one takes a closer look at her: 0 … 1, a second and a half long. First its eye gets wide, then it squints, then it comes nearer; and every time it stays a bit nearer than it was */
    answers(dt) { const a = this.t - (this.hitAt ?? -9), k = soft(cl(a / 0.18)) * (1 - soft(cl((a - 0.95) / 0.55))), on = this.beat === "play" || this.beat === "come"; this.close = lerp(this.close || 0, on ? 0.045 * (this.hits || 0) : 0, tau(dt, 3)); return on ? { wide: k * (this.how === 0), squint: k * (this.how === 1), near: this.close + k * (this.how === 2 ? 0.10 : 0.035), brow: k } : { wide: 0, squint: 0, near: this.close, brow: 0 }; }
    later(f) { (this.due = this.due || []).push([this.t + LATE, f]); }
    /** a finger: beside her, on her, on the table, over the window */
    finger() {
        const el = document.getElementById("scene"), down = e => { if (this.gone || e.target !== el && !(e.target.closest && e.target.closest(".prompt"))) return; if (this.beat === "broom") { this.asked = true; return; } const cam = this.set.camera, q = (y, z) => { _a.set(this.L.x, y, z).project(cam); return [(_a.x + 1) / 2 * innerWidth, (1 - _a.y) / 2 * innerHeight]; }, h = q(1.35, STANDS), t = q(TOP, -1.2), x = e.clientX - h[0], wide = Math.max(34, Math.abs(q(1.7, STANDS)[1] - q(1.0, STANDS)[1]) * 0.42); this.idle = 0; if (e.target !== el) return; /* (on the ✋ itself: it comes as a press, signs) */ if (e.clientY > t[1]) this.does("duck"); else if (e.clientY < innerHeight * 0.20) this.does("hop"); else if (Math.abs(x) < wide) this.does("blink"); else this.does(x < 0 ? "left" : "right"); };
        window.addEventListener("pointerdown", down); this.unhand = () => window.removeEventListener("pointerdown", down);
    }
    plays(dt, use) {
        const L = this.L, W = this.W, x = input.moveX || 0, y = input.moveY || 0; let v = 0; this.quiet = (this.quiet || 0) + dt;
        if (this.toy !== false && (this.beat === "play" || this.beat === "come")) {
            if (Math.abs(x) > 0.3) { v = Math.sign(x) * 1.25 * Math.min(1, Math.abs(x) * 1.2); this.goal = null; this.quiet = 0; this.did.add(x < 0 ? "left" : "right"); if (this.way_ !== Math.sign(x)) { this.way_ = Math.sign(x); this.press(); } } else this.way_ = 0; if (Math.abs(y) < 0.3) this.rest = true; else if (this.rest && Math.abs(y) > 0.55) { this.rest = false; this.does(y < 0 ? "hop" : "duck"); } if (y > 0.55) this.down = Math.max(this.down || 0, 0.1); if (use) this.does("blink");
            // (nobody's doing anything: she tries it out herself; and after a while the big one wants to see it more exactly)
            if (this.t > T71.first && this.quiet > T71.idle && (this.auto = (this.auto || 0) - dt) <= 0) { this.auto = T71.every; this.does(["duck", "right", "blink", "left", "hop", "blink"][(this.n_ = (this.n_ ?? -1) + 1) % 8], true); }
        }
        if (this.goal != null && !v) { const d = this.goal - (L.x - W); if (Math.abs(d) < 0.02) this.goal = null; else v = Math.sign(d) * Math.min(1.25, 0.25 + Math.abs(d) * 4); } const on = this.toy !== false && !L.way.length;
        if (on) { const nx = cl(L.x + v * dt, W - this.side, W + this.side); L.stick = Math.abs(nx - L.x) / (dt || 1); L.x = nx; L.h += (PI - Math.sign(v) * (L.stick > 0.1 ? 0.75 : 0) - L.h) * tau(dt, 9); }
        if (this.air != null) { this.air += dt; const k = this.air / 0.42; L.y = 0.26 * 4 * cl(k) * (1 - cl(k)); if (k >= 1) { this.air = null; L.y = 0; this.E.lands(); } } if (this.down > 0) this.down -= dt; if (this.winks != null && (this.winks += dt) > 0.30) this.winks = null;
        if (on) { const p = this.air != null ? "hop7" : this.down > 0 ? "duck7" : this.winks != null ? "blink7" : "stand"; if (p !== L.still) { L.pose(p, p === "stand" ? 0.22 : 0.10); L.f.feel(p === "blink7" ? { blink: 1 } : { wide: 0.35, browL: 0.4, browR: 0.4 }); } } this.low7 = lerp(this.low7 || 0, this.down > 0 && on ? 1 : 0, tau(dt, 12));
    }
    every(dt, use) {
        if (use && this.beat === "broom") this.asked = true; if (this.o.card) { if (!this.carded && this.t > 0.15) { this.carded = true; card.chapter("7 · IT'S GETTING COLD"); } card.tick(dt); if (this.shot === "start" && this.t > 3.3) this.cut("eye", 2.4); } this.E.tick(dt); if (this.set === this.H.set) { this.H.update(dt); return; }
        const L = this.L, W = this.W, E = this.Eye; this.plays(dt, use); if (this.beat === "play") this.spot = this.t > T71.first ? _p.set(L.x + (L.x < W ? 1 : -1) * (this.wide ? 0.50 : 0.66), SILL + 0.16, BACK + 0.02) : null; else if (this.spot && this.beat !== "broom") this.spot = null;
        // ── LATE seconds later: it looks where she was then. And the one in its sparkle, who's in no hurry either
        this.past.push([this.t, (L.x - W) / this.side, -0.30 - 0.60 * (this.low7 || 0) + 2.6 * L.y, this.low7 || 0]); while (this.past.length > 1 && this.past[1][0] <= this.t - LATE) this.past.shift(); const q = this.past[0]; if (this.beat === "play" || this.beat === "come") E.look(q[1] * 0.95, q[2]); const A = this.answers(dt); E.wide(Math.max(q[2] > 0.1 ? 0.5 : 0, 0.9 * A.wide)).brow(0.35 + 0.5 * A.brow * (this.how !== 1)); E.sees(q[1], q[3]); if (this.due) this.due = this.due.filter(([at, f]) => (at <= this.t ? (f(), false) : true));
        const n = this.beat === "play" && this.quiet > T71.nears ? 1 : 0; this.nears = lerp(this.nears || 0, n, tau(dt, 1.6)); this.lean = lerp(this.lean || 0, this.leans ? 1 : 0, tau(dt, 1.8)); E.obj.position.x = -0.08 - (this.wide ? 0.30 : 0.50) * this.lean; if (this.leans) E.look(0.35 * this.lean, -0.25); E.squint(Math.max(0.75 * this.nears, 0.95 * A.squint)).obj.scale.setScalar(this.big * (1 + 0.10 * this.nears + A.near)); { const a = this.swing != null ? this.t - this.swing - LATE : -1; this.spoonSwings = a > 0 ? 0.32 * Math.exp(-a * 1.1) * Math.sin(a * 6.5) : 0; } E.update(dt); { const o = E.obj.getObjectByName("Spoon"); if (o) o.rotation.z += this.spoonSwings; }
        // ── cups on the walk; plaster
        if (this.cupsOn) this.walk = Math.min(1, (this.walk || 0) + dt / 1.2); const k = this.walk || 0; this.trot = (this.trot || 0) + dt * k; this.cupsAt.forEach((c, i) => { const r = Math.abs(Math.sin(this.t * 13 + i * 1.7)); const l = Math.hypot(c.x, c.z), go = 0.11 * k * Math.sin((this.trot || 0) * 0.9 + i * 1.9), px = c.x - c.z / l * go, pz = c.z + c.x / l * go; if (k && (c.next = (c.next ?? 0.2 * i) - dt) <= 0) { c.next = 0.35 + 0.5 * Math.random(); this.E.cup(k * (this.beat === "come" ? 1 : 0.4)); } _m.compose(_a.set(px, 0.004 + 0.012 * k * r, pz), _q.setFromEuler(_e.set(0.10 * k * Math.sin(this.t * 13 + i), i, 0.10 * k * Math.cos(this.t * 11 + i))), _s.setScalar(1)); this.cups.setMatrixAt(i, _m); }); this.cups.instanceMatrix.needsUpdate = true;
        if (this.fell != null) { this.fell += dt; const f = cl(this.fell / 0.42); this.plaster.visible = this.fell > 0.05; this.plaster.position.y = lerp(1.2, 0.072, f * f); this.cake.position.y = 0.002 + (f >= 1 ? 0.010 * Math.exp(-(this.fell - 0.42) * 9) : 0); }
        this.B.update(dt); this.C.update(); this.u.update(dt); if (!this.here) for (const m in this.spots) this.u.who[m].obj.visible = false;
    }
    away() { this.unhand(); this.glued.forEach(g => g.dispose()); if (this.o.card) card.clear(); this.E.stop(); this.Eye.dispose(); this.H.dispose(); this.C.dispose(); if (this.B.dispose) this.B.dispose(); this.u.dispose(); this.mine.forEach(o => o.dispose && o.dispose()); this.room.dispose(); }
}
const noise_ = S => S.E.cup(0.6), _a = new V3(), _s = new V3(), _p = new V3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(); 
