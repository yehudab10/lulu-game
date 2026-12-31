// features/athome/doagain.js — 6.4, EVERYTHING ON THE TABLE (chapter 6; docs/next/home/yourturn.md): the phone book under the cloth, and Midwood has a hill. And then it's all hers, and nobody shows her anything. GRAY so far.
//     open({ end, quick }) → the scene. storymode.html?athome=doagain · &quick=1: the book's under it already
// Whatever happens on the table happens in the window half a second later (ground.js: the same ground twice).
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { hammering } from "../fivemin/lap.js";
import { needFullroom, fullroom, TOP } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { windowView, readyOutside, HOUSES, WTREES, DEEP } from "./answers.js";
import * as PLAN from "./boardplan.js";
import { Scene, V3, cl, lerp, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Hand } from "./hand.js";
import { Tie, HALF_N } from "./ribbon.js";
import { ribbonLook } from "./ribbonlook.js";
import { bigBow } from "./bigbow.js";
import { PLACES, LENS } from "./bow.js";
import { layout63 } from "./bowroom.js";
import { phone63 } from "./bowphone.js";
import { sea, STOPS } from "./sea.js";
import { Ground, splits, HOUSE, WALL, LEAF, LAMP, FOOT } from "./ground.js";
import "./turnlines.js";
const ease = k => (k = cl(k), k * k * (3 - 2 * k)), hyp = Math.hypot;
export const need = () => Promise.all([needFullroom(), readyOutside()]);
export const open = async (o = {}) => { await need(); return new Every(o); };
/** THE BOOK: where it goes in (x, z on the board) and where it stays: under the row beside our house; how high the ground's over it, and how far around. And in the street: under the houses across the way */
export const BOOK = { from: [0.24, 1.16], to: [0.34, -0.04], h: 0.095, r: 0.42 }, HILL = { up: { from: [0.6, -1], to: [-0.4, -18.0], h: 3.2, r: 7.6 }, wide: { from: [1.2, -1], to: [0.2, -18.0], h: 3.2, r: 8.2 } };
/** the lamps along the edge of the lawn, in front, where a finger can run along them; and theirs out there */
export const LAMPS64 = [-0.45, -0.27, -0.09, 0.09, 0.27, 0.45].map(x => [x, 1.0]), POSTS = [-8.2, -2.6, 0, 5.2], LATE = 0.5;
/** which houses the two hands close up: on the table the row on the right, in the window the three across the way: the middle, the half width */
export const LENS64 = { all: { up: [0.25, 1.92, 1.75, -0.02, 1.12, -0.40, 62], wide: [0.72, 1.50, 1.42, 0.12, 1.02, -0.60, 54] } };
const ROW = { x: 0.325, half: 0.17 };
export class Every extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows, wide = isWide(), K = wide ? "wide" : "up"; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; const u = this.u = fullroom({ wide }); layout63(u); s.add(u.obj); u.lights(s); u.dummies(false);
        const B = this.B = bigBoard({ wide, low, light: true, loose: true, lamps: LAMPS64 }); B.flag(PLAN.RIBBON.x[0] + 0.02, true); u.board.add(B.obj); const V = this.V = windowView({ wide, low, loose: true, places: PLACES[K], lamps: POSTS }); V.hour(17.7); V.update(0.05); u.view.add(V.obj);
        const T = this.T = new Tie(); T.off(); Object.assign(T, { u: 1, C: 1, M: 1, T: 0.6, tied: true }); for (let i = 0; i < 90; i++) { T.idle = 0; T.update(1 / 30); } this.K = ribbonLook({ low }); this.K.obj.position.y = 0.012; u.board.add(this.K.obj); this.W = bigBow(V, { wide, low }); this.S_ = sea(V, { low, front: STOPS }); this.Ph = phone63(u); this.Ph.at = "away"; u.obj.updateMatrixWorld(true); this.K.update(T.P, 0.01, T.c * T.m, T.t); this.W.sees(T.P, this.K, T.c * T.m, T.t); this.grounds(K);
        this.SHOTS = { ...LENS, ...LENS64 }; this.use(s, null); u.scene("tie63"); u.update(1 / 30); this.cut("all"); this.sq = 0; this.under = o.quick ? 1 : 0; this.past = []; this.beat = "book";
    }
    /** both grounds: what stands on them, and what they do with it */
    grounds(K) {
        const G = this.G = new Ground(this.u.board).tall(0.055), O = this.O = new Ground(this.V.st).tall(2.4), B = this.B.obj, V = this.V.st, H = this.hill = HILL[K]; const near = (l, x, z, r) => { let b = -1, m = r; l.forEach((q, i) => { const d = hyp(q[0] - x, q[1] - z); if (d < m) { m = d; b = i; } }); return b; };
        // the table
        splits(B.getObjectByName("Green"), 0.085, (a, b) => Math.max(a[0], b[0]) > -0.22 && Math.min(a[0], b[0]) < 0.9 && a[1] < 0.02 && b[1] < 0.02); const off = PLAN.beside(isWide()), houses = [...PLAN.HOUSES.map(h => [...h, 0]), ...PLAN.ROW.map(([x, z, w, d]) => [x + off, z, w, d, 0, 1])], lamps = [...PLAN.LAMPS, ...LAMPS64]; this.lamps = lamps;
        const on = (x, y, z) => { for (const [a, b, w, d, , q] of houses) if (Math.abs(x - a) < w / 2 + 0.012 && Math.abs(z - b) < d / 2 + 0.016) return [a, b, y < 0.012 ? WALL : HOUSE, q]; let i = near(PLAN.TREES, x, z, 0.036); if (i >= 0) return [...PLAN.TREES[i], y > 0.030 ? LEAF : FOOT, i % 24]; i = near(lamps, x, z, 0.012); if (i >= 0) return [...lamps[i], LAMP, i % 24]; return null; };
        for (const n of ["Glued", "Glow", "Row"]) { const m = B.getObjectByName(n); if (m) G.asks(m, on); } G.takes(this.u.board, true);
        // the street
        const st = V.getObjectByName("Street"); splits(st, 1.7, (a, b) => a[1] < 0.35 && b[1] < 0.35 && Math.max(Math.abs(a[0]), Math.abs(b[0])) > 0 && Math.min(a[2], b[2]) < -3 && Math.min(a[2], b[2]) > -21 && Math.min(Math.abs(a[0]), Math.abs(b[0])) < 24 && !(a[0] < -13 && b[0] < -13) && !(a[0] > 13 && b[0] > 13)); const posts = [-5.2, 2.4, 8.2, ...POSTS]; this.posts = posts;
        const mid = K === "up" ? 4 : 4, group = new Set([mid - 1, mid, mid + 1]); this.mid = HOUSES[mid].x; const out = (x, y, z) => { if (z < DEEP.houses + 0.8 && z > -20.2) { const i = HOUSES.findIndex(h => Math.abs(x - h.x) <= h.w / 2 + 0.01); if (i >= 0) return [HOUSES[i].x, DEEP.houses, y < 0.05 ? WALL : HOUSE, group.has(i) ? 1 : 0]; } if (z < -20.2) return [x, -20, FOOT]; let i = near(WTREES, x, z, 1.25); if (i >= 0 && y > 0.1) return [WTREES[i][0], WTREES[i][1], y > 1.2 ? LEAF : FOOT, i]; i = posts.findIndex(q => Math.abs(q - x) < 0.35 && z < -14.8 && y > 0.1); if (i >= 0) return [posts[i], -16.2, LAMP, i]; return null; };
        for (const n of ["Street", "Shine"]) O.asks(V.getObjectByName(n), out); O.takes(this.V.obj); this.S_.m.visible = true; void H;
    }
    /** the book's come this far, 0 … 1: here at once, in the window half a second later */
    pushes(k) { this.under = cl(k); }
    every(dt, use) {
        void use; void input; void rumble; void hammering; this.past.push([this.t, this.under, this.sq]); while (this.past.length > 1 && this.past[1][0] <= this.t - LATE) this.past.shift(); const [, late, sqL] = this.past[0], at = (P, k) => [lerp(P.from[0], P.to[0], k), lerp(P.from[1], P.to[1], k)], rise = k => ease(k / 0.12);
        this.G.hill(...at(BOOK, this.under), BOOK.h * rise(this.under), BOOK.r).squeeze(ROW.x + PLAN.beside(isWide()), 0.42 * this.sq, 0.55 * this.sq); this.O.hill(...at(this.hill, late), this.hill.h * rise(late), this.hill.r).squeeze(this.mid, 0.42 * sqL, 0.40 * sqL);
        this.T.idle = 0; this.T.update(dt); this.K.update(this.T.P, dt, this.T.c * this.T.m, this.T.t); this.W.sees(this.T.P, this.K, this.T.c * this.T.m, this.T.t); this.B.update(dt); this.V.update(dt); this.W.update(dt); this.S_.update(dt); this.u.update(dt); this.Ph.update(dt);
    }
    away() { this.G.dispose(); this.O.dispose(); this.S_.dispose(); this.Ph.dispose(); this.W.dispose(); this.K.dispose(); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
Every.prototype.px = Indoors.prototype.px; Every.prototype.ray = Indoors.prototype.ray;
void [tau, Hand, HALF_N, V3];
