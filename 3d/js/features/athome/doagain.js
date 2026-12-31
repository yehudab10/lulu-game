// features/athome/doagain.js — 6.4, EVERYTHING ON THE TABLE (chapter 6; docs/next/home/yourturn.md): the phone book under the cloth, and Midwood has a hill. And then it's all hers, and nobody shows her anything.
//     open({ end, quick }) → the scene. storymode.html?athome=doagain · &quick=1: the book's under it already
// Whatever happens on the table happens in the window half a second later (ground.js: the same ground twice).
// THE THINGS   trees: a finger along them, and they're in blossom; along them again: it snows petals · houses: press on the row, or push it together: an accordion, two chords; the second time they've breathed in before she's even there · lamps: they nod; the second time they nod back · roofs: "Come in!" · sky: hold the window, and it blows · bow: pull, a third loop
//     finger: wherever it lands, whatever's nearest there · stick: from thing to thing, the button does it · nobody: she leans her elbow on the houses, and after that nobody can keep their fingers off them
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { hammering } from "../fivemin/lap.js";
import { needFullroom, fullroom, TOP } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { windowView, readyOutside, HOUSES, WTREES, DEEP, AFTER } from "./answers.js";
import * as PLAN from "./boardplan.js";
import { Scene, V3, cl, lerp, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Hand } from "./hand.js";
import { Tie } from "./ribbon.js";
import { ribbonLook } from "./ribbonlook.js";
import { bigBow } from "./bigbow.js";
import { PLACES } from "./bow.js";
import { phone63 } from "./bowphone.js";
import { sea, STOPS } from "./sea.js";
import { hangs } from "./hairspoon.js";
import { beachStays } from "./leafbeach.js";
import { Ground, splits, HOUSE, WALL, LEAF, LAMP, FOOT } from "./ground.js";
import { hillFolk, flakes, needMan } from "./hillfolk.js";
import { thirdLoop } from "./thirdloop.js";
import { layout64, shots64, phoneBook, foilOver, LAMPS64, POSTS } from "./hillroom.js";
import { brassBell } from "./brassbell.js";
import { BELL } from "./bowears.js";
import { ears64 } from "./hillears.js";
import "./turnlines.js";
const ease = k => (k = cl(k), k * k * (3 - 2 * k)), hyp = Math.hypot, { sin, exp, abs, PI } = Math;
export const need = () => Promise.all([needFullroom(), readyOutside(), needMan()]);
export const open = async (o = {}) => { await need(); return new Every(o); };
/** THE BOOK: where it goes in (x, z on the board) and where it stays: under the row beside our house; how high the ground's over it, and how far around. And in the street: under the houses across the way */
export const BOOK = { from: [0.24, 1.16], to: [0.34, -0.04], h: 0.095, r: 0.42 }, HILL = { up: { from: [0.6, -1], to: [-0.4, -18.0], h: 2.1, r: 7.6 }, wide: { from: [1.2, -1], to: [0.2, -18.0], h: 2.2, r: 8.2 } };
/** the lamps in between, along the sidewalk, so that a finger can run along them; and theirs out there */
export const LATE = 0.5;
/** the table and the window in one picture */
export const LENS64 = { all: { up: [0.25, 1.92, 1.75, -0.02, 1.12, -0.40, 62], wide: [0.66, 1.60, 1.46, 0.15, 0.93, -0.68, 54] } };
/** which houses the two hands close up: the row on the right on the table */
const ROW = { x: 0.325, half: 0.17 };
/** SECONDS: how long nobody touches anything before she leans on it by herself, and from one thing to the next then · how long it's hers at least, and at most · from how many things on it may end · how far a finger goes for it, in pixels at 390: houses, bow · how near counts as on it (half of 44, and a little) */
export const PLAY = { idle: 6.5, next: 3.6, least: 16, most: 45, enough: 3, squeeze: 90, pull: 70, near: 30 };
/** (in the order the ✋ goes to them by itself: whoever only ever taps gets to the best ones first) */ export const THINGS = ["trees", "houses", "lamps", "sky", "roofs", "bow"];
/** how much prouder the hill stands while we're out there with it */ const PROUD = 1.75;
export class Every extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows, wide = isWide(), K = wide ? "wide" : "up"; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; const u = this.u = fullroom({ wide, apart: true, shades: true }); layout64(u); hangs(u.who.lulu.p, x => s.own(x)); s.add(u.obj); u.lights(s); u.dummies(false);
        const B = this.B = bigBoard({ wide, low, light: true, loose: true, lamps: LAMPS64 }); B.flag(PLAN.RIBBON.x[0] + 0.02, true); u.board.add(B.obj); this.Lf = beachStays(u, B, { low }); const V = this.V = windowView({ wide, low, loose: true, places: PLACES[K], lamps: POSTS }); V.shopStands(1, AFTER); V.dry = STOPS; V.hour(17.7); V.update(0.05); u.view.add(V.obj);
        const T = this.T = new Tie(); T.off(); Object.assign(T, { u: 1, C: 1, M: 1, T: 0.6, tied: true }); for (let i = 0; i < 90; i++) { T.idle = 0; T.update(1 / 30); } this.K = ribbonLook({ low }); this.K.obj.position.y = 0.012; u.board.add(this.K.obj); this.W = bigBow(V, { wide, low }); this.S_ = sea(V, { low, front: STOPS }); this.Ph = phone63(u); this.Ph.at = "away"; u.obj.updateMatrixWorld(true); this.K.update(T.P, 0.01, T.c * T.m, T.t); this.W.sees(T.P, this.K, T.c * T.m, T.t);
        this.D3 = [thirdLoop(this.K.knot, { mat: this.mat3 = Object.assign(this.K.knot.children[0].material.clone(), { side: THREE.DoubleSide }) }), thirdLoop(this.W.obj.getObjectByName("BigKnot"), { mat: this.W.strip.material, light: n => 0.70 + 0.30 * Math.max(0, n.y * 0.8 - n.x * 0.4) })]; this.grounds(K); this.E = ears64();
        const h = this.hand_ = new Hand({ size: 1.02, sleeve: 1.3, thin: 0.8 }); h.grip = { g: 0.6, ix: 0.1, th: 0.6 }; s.add(h.g); this.at = new V3(0.5, TOP + 0.3, 1.3); this.SHOTS = { ...LENS64, ...shots64(u) }; this.Bk = phoneBook(); u.obj.add(this.Bk.shut, this.Bk.open); this.Bk.shut.visible = this.Bk.open.visible = false; this.Fo = foilOver(u, "win1"); this.Bb = brassBell(u); this.use(s, null); u.scene(o.quick ? "hill64" : "phone64"); u.update(1 / 30); this.cut(o.quick ? "all" : "phone");
        Object.assign(this, { sq: 0, sqTo: 0, sqV: 0, under: o.quick ? 1 : 0, up_: o.quick ? 1 : 0, proud: 0, edge: 0, past: [], soon: [], beat: "book", play: false, tried: {}, mode: null, blown: 0, loop: 0, loopTo: 0, loopV: 0, bl: {}, no: {}, stroke: 0, own: null, played: 0, quiet: 0, station: -1, puffed: 0, book: 0, pushing: false }); this.finger(); if (o.quick) this.begins(); else this.go(() => this.starts());
    }
    /** both grounds: what stands on them, and what they do with it */
    grounds(K) {
        const G = this.G = new Ground(this.u.board).tall(0.055), O = this.O = new Ground(this.V.st).tall(2.4), B = this.B.obj, V = this.V.st; this.hill = HILL[K]; const near = (l, x, z, r) => { let b = -1, m = r; l.forEach((q, i) => { const d = hyp(q[0] - x, q[1] - z); if (d < m) { m = d; b = i; } }); return b; };
        // the table
        const off = this.off = PLAN.beside(isWide()); splits(B.getObjectByName("Green"), 0.085, (a, b) => Math.max(a[0], b[0]) > -0.22 && Math.min(a[0], b[0]) < 0.9 && a[1] < 0.02 && b[1] < 0.02); const houses = this.houses = [...PLAN.HOUSES.map(h => [...h.slice(0, 5), 0]), ...PLAN.ROW.map(([x, z, w, d, h]) => [x + off, z, w, d, h, 1])], stays = ([x, z]) => z < 0.485 || z > 0.68 || abs(x) >= 0.66, lamps = this.lamps = [...PLAN.LAMPS.filter(stays), ...LAMPS64]; this.trees = PLAN.TREES.map((q, i) => ({ x: q[0], z: q[1], i })).filter(q => stays([q.x, q.z]));
        const on = (x, y, z) => { for (const [a, b, w, d, , q] of houses) if (abs(x - a) < w / 2 + 0.012 && abs(z - b) < d / 2 + 0.016) return [a, b, y < 0.012 ? WALL : HOUSE, q]; let i = near(PLAN.TREES, x, z, 0.036); if (i >= 0) return [...PLAN.TREES[i], y > 0.030 ? LEAF : FOOT, i]; i = near(lamps, x, z, 0.012); if (i >= 0) return [...lamps[i], LAMP, i]; return null; };
        for (const n of ["Glued", "Glow", "Row"]) { const m = B.getObjectByName(n); if (m) G.asks(m, on); } { const q = this.B.parts.shop, x = q.g.position.x, z = q.g.position.z; q.g.traverse(m => { if (m.isMesh) G.asks(m, () => [x, z, FOOT]); }); } { /* (the leaf and what's beyond it lie still) */ const { half, leaf } = this.Lf.T, b = half.parent; b.remove(half, leaf); G.takes(this.u.board, true); b.add(half, leaf); }
        // the street
        const st = V.getObjectByName("Street"); splits(st, 1.7, (a, b) => a[1] < 0.35 && b[1] < 0.35 && Math.min(a[2], b[2]) < -3 && Math.min(a[2], b[2]) > -21 && !(a[0] < -13 && b[0] < -13) && !(a[0] > 13 && b[0] > 13)); const posts = this.posts = [-5.2, 2.4, 8.2, ...POSTS], mid = 4, group = new Set([3, 4, 5]); this.mid = HOUSES[mid].x;
        const out = (x, y, z) => { if (z < DEEP.houses + 0.8 && z > -20.2) { const i = HOUSES.findIndex(h => abs(x - h.x) <= h.w / 2 + 0.01); if (i >= 0) return [HOUSES[i].x, DEEP.houses, y < 0.05 ? WALL : HOUSE, group.has(i) ? 1 : 0]; } if (z < -20.2) return [x, -20, FOOT]; let i = near(WTREES, x, z, 1.25); if (i >= 0 && y > 0.1) return [WTREES[i][0], WTREES[i][1], y > 1.2 ? LEAF : FOOT, i]; i = posts.findIndex(q => abs(q - x) < 0.35 && z < -14.8 && y > 0.1); if (i >= 0) return [posts[i], -16.2, LAMP, i]; return null; };
        for (const n of ["Street", "Shine"]) O.asks(V.getObjectByName(n), out); O.takes(this.V.obj); this.H = hillFolk(this.V, O, { low: this.low, mid, group }); this.Fl = flakes(this.B.obj, { n: this.low ? 40 : 80, size: 0.0085 });
        // (in which order they stand there, from the left: the one under the finger, and the one that answers)
        const order = l => l.map((q, i) => [q, i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), rank = (l, x) => { const xs = l.map(q => q).sort((a, b) => a - b); let i = 0; while (i < xs.length - 1 && xs[i] < x) i++; return i / Math.max(1, xs.length - 1); }; const wt = order(WTREES.map(q => q[0])), wl = order(posts), tx = this.trees.map(q => q.x), lx = lamps.map(q => q[0]); this.outTree = x => wt[Math.round(rank(tx, x) * (wt.length - 1))]; this.outLamp = x => wl[Math.round(rank(lx, x) * (wl.length - 1))]; this.lampRow = order(lx);
    }
    after_(f, s = LATE) { this.soon.push([this.t + s, f]); }
    // ── what they do
    does(n) { this.tried[n] = (this.tried[n] || 0) + 1; this.quiet = 0; }
    /** a tree comes out; once it has, and she comes by again: petals */
    blooms(q) {
        const id = q.i, was = this.bl[id]; if (was && was.stroke === this.stroke) return; const w = this.outTree(q.x); this.quiet = 0; if (!was) { this.bl[id] = { t: 0, stroke: this.stroke }; this.E.tree(); rumble(0.06, 0.08, 14); this.after_(() => this.bloomsOut(w)); return; } was.stroke = this.stroke; this.G.at(q.x, 0.055, q.z, _a); this.B.obj.worldToLocal(_a); this.Fl.from(_a, 5, 0.022); this.E.tree(); if (!this.fell || this.t - this.fell > 1.5) { this.fell = this.t; this.E.falls(); } this.after_(() => this.H.petals(w));
    }
    bloomsOut(i) { let j = i; for (let n = 0; n < WTREES.length && this["o" + j]; n++) j = (i + (n % 2 ? -1 : 1) * Math.ceil((n + 1) / 2) + WTREES.length) % WTREES.length; if (this["o" + j]) return; this["o" + j] = 1e-3; }
    /** those that stand on the bow bloom as well */
    onBow(i) { const c = _tint.set(i % 2 ? "#f6a8c0" : "#fff0ee"); if (this.kb && this.kb.has(i)) return; (this.kb = this.kb || new Set()).add(i); this.K.trees.setColorAt(i, _tint.setRGB(c.r / 0.24, c.g / 0.40, c.b / 0.10)); this.K.trees.instanceColor.needsUpdate = true; this.E.tree(); this.quiet = 0; const j = Math.min(this.W.trees.count - 1, Math.floor(i * this.W.trees.count / this.K.trees.count)); this.after_(() => { this.W.trees.setColorAt(j, _tint.set(i % 2 ? "#ffa9c4" : "#fff4f0")); this.W.trees.instanceColor.needsUpdate = true; }); }
    nods(i, d = 0) { const go = () => { if (this.no[i] !== undefined && this.no[i] < 0.45) return; this.no[i] = 0; this.E.lamp(); rumble(0.06, 0.08, 14); const w = this.outLamp(this.lamps[i][0]); this.after_(() => { this["n" + w] = 0; }); }; this.quiet = 0; if (d) this.after_(go, d); else go(); }
    /** the row's pressed together so far: 0 … 1. The first time they breathe in when it gets narrow; the second time they've done it before anybody's touched them */
    squeezes(k) { if (!this.pressed) { this.pressed = true; this.does("houses"); if (this.tried.houses > 1) this.puffed = 1; } this.sqTo = cl(k); if (this.sqTo > 0.55 && !this.rang) { this.rang = true; this.E.chord(1); rumble(0.25, 0.15, 90); } }
    letsgo() { if (!this.pressed) return; this.pressed = false; if (this.sqTo > 0.3 || this.sq > 0.3) { this.E.chord(2); rumble(0.15, 0.25, 90); this.oncemore = (this.oncemore || 0) + 1; } this.sqTo = 0; this.rang = false; const twice = this.tried.houses > 1; this.after_(() => { this.puffed = 0; }, twice ? LATE + 1.1 : LATE); }
    knocks(x) { this.does("roofs"); this.E.comein(); let i = 0, m = 9; this.H.lives.forEach(([h, f, k], j) => { const d = abs(HOUSES[h].x / 9 - (x - 0.2)) + (this.last === j ? 5 : 0) + 0.02 * j; void f; void k; if (d < m) { m = d; i = j; } }); this.last = i; this.after_(() => this.H.waves(i), 0.12); this.tap = { x, t: 0 }; tapped(); }
    blows(dt) { if (!this.gusts) { this.gusts = true; this.does("sky"); } this.H.blows(1); this.quiet = 0; if ((this.puff = (this.puff || 0) - dt) <= 0) { this.puff = 0.10; this.E.wind(this.H.wind); } if (this.H.wind > 0.55 && !this.snapped) { this.snapped = true; this.E.snap(); rumble(0.2, 0.1, 60); } }
    calm() { this.gusts = false; this.snapped = false; }
    pullsBow(k) { if (this.loop > 0.95) { this.loopV += 0.25; return; } if (!this.pulling) { this.pulling = true; this.does("bow"); } this.loopTo = cl(k) * 0.55; if (k >= 1) this.pops(); }
    pops() { if (this.loopTo >= 1) { this.W.sways(0.8); this.W.sheds(10); return; } this.loopTo = 1; this.loopV = 3; this.E.pops(); rumble(0.5, 0.4, 90); this.after_(() => { this.W.sways(1); this.W.sheds(16); }); }
    dropsBow() { this.pulling = false; if (this.loopTo > 0.25 && this.loopTo < 1) this.pops(); else if (this.loopTo < 1) this.loopTo = 0; }
    /** by itself, by the button, by her elbow: the whole of it, once */
    async acts(n, on = false) {
        if (this.own) return; this.own = n; this.stroke++; this.E.starts(); const over = (s, f) => { const t0 = this.t; return this.when(() => { const k = cl((this.t - t0) / s); f(k); return k >= 1; }); };
        if (n === "trees") { this.does(n); const l = this.trees.filter(q => q.z < 0.30 && q.z > 0 && abs(q.x) < 0.7).sort((a, b) => a.x - b.x); let i = 0; await over(1.3, k => { while (i < l.length && k * l.length >= i + 0.5) { const q = l[i++]; this.blooms(q); this.G.at(q.x, 0.06, q.z, this.goal_ = this.goal_ || new V3()); } }); }
        if (n === "houses") { await over(0.55, k => this.squeezes(ease(k))); await this.wait(0.75); this.letsgo(); await this.wait(0.3); }
        if (n === "lamps") { this.does(n); await this.sweeps(1.2); }
        if (n === "roofs") { this.knocks(this.last === undefined ? 0.3 : 0.6 - (this.last * 0.37) % 1); await this.wait(0.8); }
        if (n === "sky") { await over(1.3, () => this.blows(1 / 30)); this.calm(); }
        if (n === "bow") { await over(0.5, k => this.pullsBow(Math.min(0.9, k))); this.pullsBow(1); this.pulling = false; await this.wait(0.5); }
        this.own = null; this.goal_ = null; this.quiet = 0; if (on && !this.ending) this.nexts(n);
    }
    /** the ✋ goes on to whatever hasn't been tried yet */
    nexts(n) { let k = THINGS.indexOf(n); if (THINGS.every(q => this.tried[q])) return void (this.station = (k + 1) % THINGS.length); for (let i = 0; i < THINGS.length; i++) { k = (k + 1) % THINGS.length; if (!this.tried[THINGS[k]]) break; } this.station = k; }
    sweeps(s) { const l = this.lampRow; let i = 0; const t0 = this.t; return this.when(() => { const k = (this.t - t0) / s; while (i < l.length && k * l.length >= i + 0.4) this.nods(l[i++]); return i >= l.length; }); }
    // ── a finger
    zone(x, y) {
        const G = this.G, P = (a, b, c) => this.px(G.at(a, b, c, _a)), near = this.near_(); let best = null, m = 1e9; const say = (n, d, more) => { if (d < m) { m = d; best = { n, ...more }; } }; { const o = this.V.obj, W = 1.15; o.updateWorldMatrix(true, false); const a = this.px(o.localToWorld(_a.set(-W, 0.05, 0))), b = this.px(o.localToWorld(_a.set(W, 1.75, 0))); if (x > a[0] && x < b[0] && y < a[1] && y > b[1] - 40) return { n: "sky" }; }
        const row = this.rowBox(); if (x > row[0] - 14 && x < row[2] + 14 && y > row[1] - 10 && y < row[3] + 8) return { n: "houses" };
        for (const q of this.trees) { const p = P(q.x, 0.045, q.z); say("trees", hyp(p[0] - x, p[1] - y), { q }); } this.lamps.forEach(([a, c], i) => { for (const h of [0.095, 0.05]) { const p = P(a, h, c); say("lamps", hyp(p[0] - x, p[1] - y), { i }); } }); for (const [a, c, , , h, q] of this.houses) if (!q) { const p = P(a, h * 0.7, c); say("roofs", hyp(p[0] - x, p[1] - y) * 0.9, { x: a }); } if (m < near) return best;
        let d = 1e9; for (const f of this.K.F) { const p = this.px(this.K.obj.localToWorld(_a.copy(f.p))); d = Math.min(d, hyp(p[0] - x, p[1] - y)); } if (d < near * 1.6) return { n: "bow" }; return m < near * 1.8 ? best : null;
    }
    near_() { return PLAY.near * Math.max(0.85, Math.min(innerWidth, innerHeight) / 390); }
    rowBox() { const b = [1e9, 1e9, -1e9, -1e9]; for (const [x, z, w, d, h, q] of this.houses) if (q) for (const s of [-1, 1]) for (const y of [0, h * 1.25]) { const p = this.px(this.G.at(x + s * w / 2, y, z + d / 2, _a)); b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); } return b; }
    /** along whatever it began with: everything the finger's passed on the way */
    strokes(x0, y0, x1, y1) {
        const near = this.near_() * 1.15, L = hyp(x1 - x0, y1 - y0) || 1, off = (p, r) => { const k = cl(((p[0] - x0) * (x1 - x0) + (p[1] - y0) * (y1 - y0)) / L / L); return hyp(p[0] - x0 - k * (x1 - x0), p[1] - y0 - k * (y1 - y0)) < r; };
        if (this.mode === "trees") { for (const q of this.trees) if (off(this.px(this.G.at(q.x, 0.045, q.z, _a)), near)) this.blooms(q); for (let i = 0; i < this.K.trees.count; i++) { this.K.trees.getMatrixAt(i, _m); _a.setFromMatrixPosition(_m); if (off(this.px(this.K.obj.localToWorld(_a)), near * 0.7)) this.onBow(i); } }
        if (this.mode === "lamps") this.lamps.forEach(([a, c], i) => { if ([0.09, 0.05, 0.01].some(y => off(this.px(this.G.at(a, y, c, _a)), near))) this.nods(i); });
    }
    finger() {
        const el = document.getElementById("scene"), P = new Map(); const down = e => {
            if (this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; const by = e.target !== el; /* (on the ✋: whoever only taps it gets it by itself, whoever holds on or moves does it with their own finger) */ if (!this.play) return void this.pressedBook(); if (this.own) return; const s0 = this.station; this.station = -1;
            P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2 && this.mode === "houses") { const [a, b] = [...P.values()]; this.span = Math.abs(a[0] - b[0]); return; } if (P.size > 1) return; const z = by && s0 >= 0 ? { n: THINGS[s0], x: this.last === undefined ? 0.3 : 0.6 - (this.last * 0.37) % 1 } : this.zone(e.clientX, e.clientY); if (!z) { this.station = s0; if (s0 >= 0) void this.acts(THINGS[s0], true); return; } this.mode = z.n; this.hold = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: this.t, far: 0, z, by }; this.stroke++; this.E.starts(); if (by) return; if (z.n === "trees" || z.n === "lamps") { this.does(z.n); this.strokes(e.clientX, e.clientY, e.clientX, e.clientY); } if (z.n === "houses" && this.tried.houses) this.puffed = 1;
        }, move = e => {
            if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]); const h = this.hold; if (!h || !this.mode) return; const S = Math.min(innerWidth, innerHeight) / 390; if (this.mode === "houses" && P.size > 1) { const [a, b] = [...P.values()]; h.far = 99; this.squeezes((this.span - Math.abs(a[0] - b[0])) / (60 * S)); return; } if (h.by && h.far > 10) { h.by = false; if (this.mode === "trees" || this.mode === "lamps") this.does(this.mode); } if (!h.by) this.strokes(h.x, h.y, e.clientX, e.clientY); h.x = e.clientX; h.y = e.clientY; h.far = Math.max(h.far, hyp(h.x - h.x0, h.y - h.y0)); if (this.mode === "houses" && h.far > 10) this.squeezes(h.far / (PLAY.squeeze * S)); if (this.mode === "bow" && h.far > 8) this.pullsBow(hyp(h.x - h.x0, h.y - h.y0) / (PLAY.pull * S)); this.quiet = 0;
        }, up = e => {
            if (!P.delete(e.pointerId) || P.size || !this.mode) return; const h = this.hold, m = this.mode, tap = h.far < 10 && this.t - h.t < 0.32; this.mode = null; this.hold = null; if (h.by && m !== "roofs" && m !== "bow" && (tap || m !== "sky")) { this.calm(); void this.acts(m, true); return; } if (m === "houses") { if (tap && !this.pressed) { this.puffed = 0; this.knocks(ROW.x + this.off); } else this.letsgo(); } if (m === "roofs") this.knocks(h.z.x); if (m === "sky") this.calm(); if (m === "bow") { if (tap) { this.pullsBow(1); this.pulling = false; } else this.dropsBow(); } if (m === "lamps" && this.tried.lamps > 1) this.back(); if (h.by && !this.ending) this.nexts(m);
        }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]; for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    /** the second time, they nod back: from the other end, by themselves */
    back() { [...this.lampRow].reverse().forEach((i, n) => this.nods(i, 0.7 + n * 0.09)); }
    pressedBook() { if (this.asks) this.asks.hit = true; }
    lasts(s, f) { const t0 = this.t; return this.when(() => { const k = cl((this.t - t0) / s); f(k); return k >= 1; }); }
    shows(n) { const u = this.u; u.scene(n); u.says(null); u.view.visible = n !== "crowd64"; const s = this.sky_ = this.sky_ || this.V.obj.getObjectByName("Sky"), v = n === "view64"; s.scale.y = v ? 1.9 : 1; s.position.y = v ? 10.85 : 3.2; if (!this.soft) { this.soft = new THREE.PointLight("#ffe0b8", 0, 2.6, 1.2); u.obj.add(this.soft); } /* (she looks down at the book: some light comes back up from its pages, or half her face is in the dark) */ this.soft.intensity = n === "phone64" ? 1.8 : 0; if (n === "phone64") { this.soft.position.copy(u.obj.worldToLocal(u.who.lulu.obj.localToWorld(new V3(-0.12, 1.08, 0.95)))); } }
    /** where something is in the street, as a picture: from there to there */
    sees(name, eye, to, fov) { const o = this.V.st; o.updateWorldMatrix(true, false); const a = o.localToWorld(new V3(...eye)), b = o.localToWorld(new V3(...to)), P = [...a.toArray(), ...b.toArray(), fov]; this.SHOTS[name] = { up: P, wide: P }; return name; }
    /** SHE LEAFS, SHE SIGHS, SHE LOOKS HOW THICK IT IS. Behind her the receiver's dangling, and Peg hangs it up; that's all, nobody says anything about it */
    async starts() {
        const u = this.u, D = u.call63, Bk = this.Bk, W = isWide(), her = u.who.lulu; this.beat = "leafs"; this.shows("phone64"); this.cut("phone"); this.Ph.at = "dangles"; Bk.open.visible = true; this.carries = () => { const c = ease(D.shut), g = c > 0.5 ? Bk.shut : Bk.open; Bk.open.visible = c <= 0.5; Bk.shut.visible = c > 0.5; g.position.copy(her.obj.localToWorld(_h.set(0.015, 1.005, 0.355).divideScalar(her.obj.scale.y))); g.rotation.set(0.52 - 0.35 * c, her.obj.rotation.y + PI, 0); };
        u.goes("peg", [D.peg], { v: 1.15, wait: 0.55, face: 1.15, from: D.from }); void this.wait(0.35).then(() => this.E.hello(1)); void this.wait(1.65).then(() => this.E.hello(2)); void (async () => { await this.when(() => !u.who.peg.way && this.t > 1.5, 4); const at = new V3(D.phone[0] - 0.05, 0.62, D.phone[2] + 0.16), up = new V3(D.phone[0] - 0.13, 1.20, D.phone[2] + 0.26), on = new V3(D.phone[0] - 0.05, D.phone[1] + 0.02, D.phone[2] + 0.10); D.held.copy(at); await this.lasts(0.35, k => { D.grabs = k; }); this.Ph.at = "held"; await this.lasts(0.55, k => { D.held.lerpVectors(at, up, ease(k)); }); await this.wait(0.85); await this.lasts(0.35, k => { D.held.lerpVectors(up, on, ease(k)); }); this.Ph.at = "hung"; this.E.hangs(); await this.lasts(0.4, k => { D.grabs = 1 - k; }); this.hung = true; })();
        for (let i = 0; i < 3 && !this.gone; i++) { await this.wait(0.25); this.E.page(); await this.lasts(0.50, k => { D.leaf = k; Bk.leafs(k); }); } this.E.sighs(); her.p.feel({ ache: 0.5, wide: 0.5, press: 0.3, browL: -0.4, browR: -0.4 }); await this.wait(1.0); await this.when(() => this.hung, 5); await this.lasts(0.28, k => { D.shut = k; }); this.E.shut(); her.p.feel({ smirk: 0.8, smile: 0.2, wide: 0.5, browL: -0.1, browR: -0.6 }); await this.wait(0.35); if (this.gone) return;
        // the cloth up, and under with it
        this.carries = null; this.beat = "tuck"; this.shows("hill64"); this.Ph.at = "away"; Bk.open.visible = false; Bk.shut.visible = true; const z0 = 1.33, z1 = 0.96, x = BOOK.from[0]; const lies = k => { this.book = k; Bk.shut.position.set(x + 0.02 * k, TOP + 0.004, lerp(z0, z1, ease(k))); Bk.shut.rotation.set(0, 0.10 * (1 - k), 0); }; lies(0); this.cut("tuck"); await this.wait(0.35); await this.hand(() => _h.set(x, TOP + 0.08, z0), 4.5); if (this.gone) return; this.pushing = true; this.E.lifts(); await this.lasts(0.35, k => { this.edge = ease(k); }); void this.lasts(0.75, k => { lies(k); if (k >= 1) Bk.shut.visible = false; }); await this.wait(0.40); void this.lasts(0.6, k => { this.edge = 1 - ease(k); }); this.cut("all", 1.5); this.shake = 0.004; rumble(0.4, 0.3, 160); let n = 0; await this.lasts(1.75, k => { this.under = k; if (k * 14 > n) { n++; this.E.slides(k); } }); this.pushing = false; rumble(0.6, 0.4, 120);
        // and out there it arrives
        this.beat = "view"; this.shows("view64"); this.cut(this.sees("view", W ? [0.6, 2.5, -4.6] : [0.2, 2.9, -4.4], W ? [-0.1, 2.75, -16.8] : [-0.3, 2.9, -16.8], W ? 50 : 58)); await this.wait(0.45); /* one moment it's the avenue as it has always been */ this.E.hill(); rumble(0.5, 0.5, 500); this.H.out(1); void this.wait(0.62).then(() => { this.H.rolls(); this.E.balls(); }); void this.wait(1.5).then(() => this.E.bark(0)); void this.wait(2.0).then(() => this.E.bark(1)); this.proud = 1; { let v = 0, l = this.t; const t0 = this.t; await this.when(() => { const dt = Math.min(0.05, this.t - l); l = this.t; v += ((1 - this.up_) * 14 - v * 4) * dt; this.up_ += v * dt; return this.t - t0 > 2.3; }); this.up_ = 1; } this.shake = 0; await this.wait(1.15); const f = this.H.street(2, new V3()); this.cut(this.sees("sill", [f.x + 0.45, f.y - 0.35, f.z + 4.2], [f.x + (W ? 0.2 : 0.02), f.y - (W ? 0.25 : 0.40), f.z], W ? 30 : 42)); this.H.near(2); await this.wait(0.3); this.H.says(2); await this.say("aview"); this.H.says(-1); await this.wait(0.35); this.H.near(-1); if (this.gone) return; this.proud = 0; this.shows("hill64"); this.cut("all"); this.begins();
    }
    /** THEY'RE STANDING THREE DEEP. And then the first ones have to go */
    async ends() {
        const u = this.u, D = u.call63; this.ending = true; this.beat = "again"; await this.when(() => !this.own && !this.mode, 3); this.play = false; this.station = -1; this.shows("crowd64"); this.cut("crowd"); await this.wait(0.45); u.says("connie"); await this.say("doagain"); u.says(null); if (this.gone) return; this.shows("hill64"); this.cut("all"); this.play = true; this.quiet = 0; this.wants = "houses"; const n0 = this.oncemore || 0; await this.when(() => (this.oncemore || 0) > n0 || this.quiet > 3.2, 14); if ((this.oncemore || 0) === n0) await this.acts("houses"); await this.when(() => !this.mode && !this.own, 6); await this.wait(0.9); this.play = false; this.station = -1; this.wants = null; if (this.gone) return;
        this.beat = "leave"; this.shows("leave64"); this.Fo.on(true); u.gaze(new V3(...this.Bb.at), 0.3); this.cut("leave"); this.E.bell(); await this.wait(BELL.before); this.Bb.ring(); void this.wait(0.8).then(() => { this.E.foil(); return this.lasts(0.9, k => this.Fo.folds(k)); }); await this.wait(1.0); u.gaze(null, 0.3); this.E.plates(); await this.wait(0.55); this.E.nights(); const [a, b] = D.out; for (const [n, dx, w] of [["neighbor", 0, 0], ["kid0", -0.40, 0.10], ["kid1", 0.40, 0.10]]) u.goes(n, [[a[0] + dx * 0.9, a[1]], [b[0] + dx * 0.6 - 0.05, -3.25], [b[0] - 0.95, -3.35 + dx * 0.4]], { v: 1.05, wait: w, gone: true }); await this.wait(1.3); u.goes("win1", [a, [b[0] - 0.05, -3.25], [b[0] - 0.95, -3.35]], { v: 1.1, gone: true }); await this.wait(2.6); if (this.gone) return; this.beat = "end"; this.done = true; if (this.o.end) this.o.end();
    }
    begins() { this.station = 0; this.under = 1; this.up_ = 1; this.proud = 0; this.beat = "play"; this.play = true; this.H.out(1); this.t0 = this.t; this.quiet = 0; this.played = 0; }
    /** where each of them is, for the ✋ */
    place(n, v) { const G = this.G; if (n === "bow") return this.K.obj.localToWorld(v.copy(this.K.knot.position)); if (n === "lamps") return G.at(-0.055, 0.09, 0.215, v); if (n === "trees") { const q = this.trees.reduce((a, b) => hyp(b.x - 0.28, b.z - 0.245) < hyp(a.x - 0.28, a.z - 0.245) ? b : a); return G.at(q.x, 0.05, q.z, v); } if (n === "houses") return G.at(ROW.x + this.off, 0.10, -0.10, v); if (n === "roofs") return G.at(0.02, 0.08, -0.62, v); const o = this.V.obj; o.updateWorldMatrix(true, false); return o.localToWorld(v.set(0.3, 1.1, 0)); }
    every(dt, use) {
        const x = input.moveX || 0; for (let i = 0; i < this.soon.length; i++) if (this.soon[i][0] <= this.t) { const [q] = this.soon.splice(i--, 1); q[1](); }
        if (this.play) {
            this.played += dt; if (!this.mode && !this.own) this.quiet += dt; if (abs(x) < 0.25 && abs(input.moveY || 0) < 0.25) this.rest = true; else if (this.rest && hyp(x, input.moveY || 0) > 0.55) { this.rest = false; this.quiet = 0; const n = THINGS.length; if (this.station < 0) this.station = 0; else this.station = (this.station + (x > 0 ? 1 : n - 1)) % n; } if (use && !hammering() && !this.own) { if (this.station < 0) this.station = this.wants ? 1 : 0; void this.acts(THINGS[this.station], true); }
            const h = this.hold; if (this.mode === "sky" && !(h && h.by && this.t - h.t < 0.32)) this.blows(dt); if (this.mode === "houses" && h && h.far <= 10 && this.t - h.t > 0.32) this.squeezes((this.t - h.t - 0.32) / 0.5);
            if (!this.ending && this.quiet > (this.alone ? PLAY.next : PLAY.idle)) { const l = ["houses", "trees", "lamps", "sky", "houses", "roofs", "bow"], n = l[(this.alone = (this.alone || 0) + 1) - 1 - l.length * Math.floor((this.alone - 1) / l.length)]; void this.acts(n); }
        } else if (use) this.pressedBook(); if (this.play && !this.ending && !this.mode && !this.own && (this.played > PLAY.most && Object.keys(this.tried).length >= PLAY.enough || this.played > PLAY.most * 1.5 || this.played > PLAY.least && Object.keys(this.tried).length >= PLAY.enough && this.quiet > 1.2)) this.go(() => this.ends()); if (this.carries) this.carries();
        // the numbers, and half a second later the same ones out there
        this.sqV += ((this.sqTo - this.sq) * (this.sqTo > this.sq ? 190 : 150) - this.sqV * (this.sqTo > 0.02 ? 20 : 9)) * dt; this.sq = cl(this.sq + this.sqV * dt, -0.16, 1.1); this.loopV += ((this.loopTo - this.loop) * 170 - this.loopV * 11) * dt; this.loop = Math.max(0, this.loop + this.loopV * dt);
        this.past.push([this.t, this.under, this.sq, this.loop, this.puffed]); while (this.past.length > 1 && this.past[1][0] <= this.t - LATE) this.past.shift(); const [, , sqL, loopL] = this.past[0], late = this.up_ > 0.5 ? 1 : 0, at = (P, k) => [lerp(P.from[0], P.to[0], k), lerp(P.from[1], P.to[1], k)], rise = k => ease(k / 0.12); this.late_ = late;
        this.G.hill(...at(BOOK, this.under), BOOK.h * rise(this.under), BOOK.r).edge(0.085 * this.edge, 0.90).squeeze(ROW.x + this.off, 0.42 * this.sq, 0.60 * this.sq); this.O.hill(...this.hill.to, this.hill.h * this.up_ * lerp(1, PROUD, this.proud), this.hill.r * lerp(1, 0.8, this.proud)).squeeze(this.mid, 0.42 * sqL, 0.40 * sqL); this.breath = lerp(this.breath || 0, Math.max(this.puffed, cl(sqL * 1.2)), tau(dt, 12)); this.H.breathes(this.breath); this.D3[0].k = this.loop; this.D3[1].k = loopL;
        for (const id in this.bl) { const b = this.bl[id]; b.t += dt; const q = b.t; this.G.bloom[id] = q > 1.2 ? 1 : 1 + -exp(-q * 6) * Math.cos(q * 11); } for (let i = 0; i < WTREES.length; i++) if (this["o" + i]) { const q = this["o" + i] += dt; this.O.bloom[i] = q > 1.2 ? 1 : 1 - exp(-q * 6) * Math.cos(q * 11); } const nod = t => t > 2 ? 0 : 0.85 * exp(-1.9 * t) * sin(t / 0.85 * PI); for (const i in this.no) this.G.nod[i] = nod(this.no[i] += dt); for (let i = 0; i < this.posts.length; i++) if (this["n" + i] !== undefined) this.O.nod[i] = nod(this["n" + i] += dt);
        this.T.idle = 0; this.T.update(dt); this.K.update(this.T.P, dt, this.T.c * this.T.m, this.T.t); this.W.sees(this.T.P, this.K, this.T.c * this.T.m, this.T.t); this.B.update(dt); this.Lf.update(dt); this.V.update(dt); this.W.update(dt); this.S_.update(dt); this.D3[0].update(1); this.D3[1].update(this.W.s * 1.05); this.H.update(dt); this.Fl.update(dt); this.u.update(dt); this.Ph.update(dt); this.Bb.update(dt); this.E.sea(this.late_ > 0.9 && this.u.view.visible ? 1 : 0.35); this.E.tick(dt);
        if (this.wants && this.quiet > 1.4 && this.station < 0) this.station = 1; if (this.play && !this.ending && this.station < 0 && !this.mode && this.quiet > 1.8) this.station = Math.max(0, THINGS.findIndex(q => !this.tried[q])); this.spot = this.play && this.station >= 0 && !this.own ? () => this.place(THINGS[this.station], _b) : null; this.poses(dt);
    }
    /** her hand, over whatever's being touched; otherwise it waits at the edge of the table */
    poses(dt) {
        const h = this.hold, W = isWide(), on = this.play && h && this.mode !== "sky" || this.goal_; if (this.goal_) _c.copy(this.goal_); else if (on) { const R = this.ray(h.x, h.y), t = (TOP + 0.09 - R.origin.y) / R.direction.y; _c.copy(R.origin).addScaledVector(R.direction, cl(t, 0.2, 4)); } else _c.set(W ? 1.05 : 0.62, TOP + 0.16, 1.40); this.at.lerp(_c, tau(dt, on ? 30 : 6)); const T = this.beat === "tuck"; if (T) { _c.set(BOOK.from[0] + 0.05, TOP + 0.05 - 0.02 * this.book, this.Bk.shut.position.z + (this.pushing ? 0.10 : 0.17) + (this.under > 0.2 ? 0.35 * this.under : 0)); this.at.lerp(_c, tau(dt, 14)); } this.hand_.g.visible = T || this.shot === "all" && !!(on || this.at.z < 1.25);
        const k = cl((this.at.x + 0.45) / 0.9), f = _d.set(-0.42, -0.62, -0.62 - 0.1 * k).normalize(), palm = _e.set(-0.25, -0.80, 0.30); palm.addScaledVector(f, -palm.dot(f)).normalize(); if (T) { f.set(-0.12, -0.30, -0.94).normalize(); palm.set(-0.10, -0.92, 0.30); palm.addScaledVector(f, -palm.dot(f)).normalize(); } this.hand_.put(this.at, f, palm, _f.set(0.50, 0.24, 0.80).normalize(), _g.set(0.40, 0.10, 0.90).normalize(), dt);
    }
    away() { this.unhand(); this.E.stop(); this.hand_.free(); this.D3.forEach(d => d.dispose()); this.mat3.dispose(); this.Fl.dispose(); this.Bk.dispose(); this.Fo.dispose(); this.Bb.dispose(); this.H.dispose(); this.G.dispose(); this.O.dispose(); this.S_.dispose(); this.Ph.dispose(); this.W.dispose(); this.K.dispose(); this.Lf.dispose(); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
const tapped = () => rumble(0.12, 0.1, 25), _tint = new THREE.Color(), _m = new THREE.Matrix4(), [_a, _b, _c, _d, _e, _f, _g, _h] = Array.from({ length: 8 }, () => new V3());
Every.prototype.px = Indoors.prototype.px; Every.prototype.ray = Indoors.prototype.ray;
