// features/athome/nine.js — 5.3 NINE FLOORBOARDS (season 2, chapter 5; docs/next/home/downthehall.md): storymode.html?storymode=1&athome=nine (&board=1 … 9). GRAY: one picture.
// The still picture, the empty rooms, afternoon. From the door to the window it's nine boards, and Platz stands on one of them, both shoes side by side. Things go along the floor to where one wants them; she says nothing, she comes a board closer or she doesn't.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { Kit } from "../decor/props.js";
import { readyPlatz, platz, thing } from "../fivemin/platz.js";
import { light } from "./place.js";
import { makeFlat } from "./flatroom.js";
import { STILL, shot, isWide } from "./still.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
/** Nine boards from the door to the window: how deep one is, where the first one's middle lies */
export const BOARD = 5.6 / 9, boardZ = i => -2.8 + (i - 0.5) * BOARD;
export const need = () => readyPlatz("all");
export const open = async o => { await need(); return new Nine(o); };
export class Nine {
    constructor(o = {}) {
        this.o = o; this.t = 0; const set = this.set = makeSet({ light: "indoor", sky: "#E9DCC6", shadows: gfx.T.shadows }); set.camera.near = 0.1; set.camera.far = 60; light(set); const own = this.own = x => { set.own(x); return x; }, R = { own, add: q => set.add(q) }, A = this.flat = makeFlat(R, { id: "midwood:9010:3" }), X = this.X = -A.plan.doorX;
        const lx = -A.plan.lx, k = new Kit(); for (let i = 1; i <= 9; i++) k.box(6.05, 0.006, BOARD - 0.022, i % 2 ? "#C08B58" : "#B37E4D", lx, 0.004, boardZ(i)); const f = k.build("Boards", { shadow: false }); f.traverse(m => { if (m.geometry) own(m.geometry); m.receiveShadow = true; m.castShadow = false; }); set.add(f);
        const n = this.n = +Q.get("board") || 5, p = this.p = platz(); p.coat(n < 2 ? 0 : n < 4 ? 1 : n < 6 ? 2 : 3); p.pose(n < 3 ? "stand" : "sides", 0); p.feel("level"); set.add(p.obj); p.obj.position.set(X + 0.10, 0.008, boardZ(n)); p.obj.rotation.y = 0; this.gray(own, X, lx); this.follow();
    }
    /** gray things: a table and a straight chair at the window; along the wall what's still to come */
    gray(own, X, lx) {
        const G = [], add = (x, z, ry, f, hx, hz) => { const k = new Kit(); f(k); const o = k.build("Gray", { shadow: true }); o.traverse(m => m.geometry && own(m.geometry)); o.position.set(x, 0.008, z); o.rotation.y = ry; this.set.add(o); G.push([x, z, hx, hz]); return o; }, a = "#9C948A", b = "#8A8279", c = "#B4ABA0";
        const chair = k => { k.box(0.42, 0.04, 0.42, a, 0, 0.45, 0); k.box(0.42, 0.50, 0.035, a, 0, 0.73, -0.195); for (const s of [-1, 1]) for (const u of [-1, 1]) k.box(0.035, 0.45, 0.035, b, s * 0.185, 0.225, u * 0.185); };
        add(X - 0.56, 1.12, 0.0, k => { k.box(0.86, 0.045, 0.62, c, 0, 0.73, 0); for (const s of [-1, 1]) for (const u of [-1, 1]) k.box(0.05, 0.71, 0.05, b, s * 0.37, 0.355, u * 0.25); }, 0.44, 0.32);
        add(X - 0.98, 0.52, 0.45, chair, 0.2, 0.2); add(X + 1.05, -1.95, -0.3, chair, 0.2, 0.2);
        add(X - 1.15, -2.0, 0, k => { k.ball(0.46, a, 0, 0.25, 0, { sy: 0.58 }, 18); k.ball(0.30, b, 0, 0.45, -0.14, { sy: 0.6 }, 14); }, 0.44, 0.44); add(X + 1.75, -2.45, 0, k => { k.box(0.95, 1.7, 0.20, c, 0, 0.88, 0, { rx: -0.09 }); }, 0.48, 0.14); add(X + 1.02, 1.0, 0, k => { k.cyl(0.16, 0.18, 0.03, b, 0, 0.015, 0); k.cyl(0.013, 0.013, 1.35, b, 0, 0.69, 0); k.cyl(0.12, 0.21, 0.24, c, 0, 1.42, 0, {}, 18); }, 0.18, 0.18);
        add(X, -2.90, 0, k => { k.box(1.0, 2.1, 0.02, "#8F7F6C", 0, 1.05, 0); k.box(0.10, 2.1, 0.03, "#6B4630", -0.46, 1.05, 0.01); }, 0.5, 0.1); const P = thing("plant"); P.position.set(X + 0.55, 0.008, boardZ(1) + 0.15); this.set.add(P);
    }
    follow() { const w = isWide(), lx = -this.flat.plan.lx; shot(this.set.camera, w ? lx : lx - STILL.up.step / 2 + 0.05, 0, w); }
    update(dt) { this.t += dt; const p = this.p; p.update(dt, {}); this.follow(); this.set.camera.updateMatrixWorld(); }
    free() { this.set.dispose(); }
}
