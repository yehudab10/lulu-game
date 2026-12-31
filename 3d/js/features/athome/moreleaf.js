// features/athome/moreleaf.js — 6.8 ONE MORE LEAF (chapter 6, docs/next/home/yourturn.md). GRAY so far. storymode.html?storymode=1&athome=moreleaf
// The room is 6.6's (seven.js): the lamp down, its cord wound, seven o'clock and it stays that. Only the table comes apart here: across, right in front of the green awning; its front half comes toward us, and the leaf goes in from the right.
import { fullroom, needFullroom } from "./fullroom.js";
import { Seven, need as need6 } from "./seven.js";
import { roofing } from "./rooftops.js";
import { tableLeaf } from "./leaf.js";
import { longStreet } from "./longstreet.js";
import { readyOutside, AFTER } from "./answers.js";
import { V3, cl } from "./walkin.js";
export const need = () => Promise.all([need6(), needFullroom(), readyOutside()]);
export const open = async (o = {}) => { await need(); return new MoreLeaf(o); };
export const W68 = 0.42;
export const LENS68 = { table: { up: [0.10, 1.95, 2.60, -0.12, 0.86, -0.55, 60], wide: [0.24, 1.50, 2.95, 0.05, 0.90, -1.0, 46] }, win: { up: [-0.42, 1.98, -2.20, -1.02, 2.02, -12.0, 40], wide: [0.0, 1.98, -1.35, -0.12, 1.90, -12.0, 34] }, dot: { up: [-0.42, 1.98, -2.20, -1.1, 3.3, -60, 9], wide: [0.0, 1.98, -2.20, -0.2, 3.3, -60, 8] } };
export class MoreLeaf extends Seven {
    constructor(o) {
        super(o); const C = this.C, w = this.wide; C.p = C.raw = this.out = 1; C.turns = 2; C.tied = true; this.past.length = 0; this.since = 0; Object.assign(this.SHOTS, LENS68); this.Lf = tableLeaf(this.u, this.B, { cut: "z", w: W68 }); this.St = longStreet(this.V, { wide: w, low: this.low }); this.St.comes(); this.cut("table"); this.light(0);
    }
    room_(wide) { return fullroom({ wide, people: false, apart: true }); }
    *makes(o) { const g = roofing(this.V, o); this.r0 = g.next().value; }
    outside6() {}
    every(dt) { this.since += dt; this.light(dt); this.r0.shine(); this.K.update(dt); this.D.update(dt); this.V.update(dt); this.B.update(dt); this.Lf.update(); this.dz = this.nail.position.z = this.Lf.gap; this.St.update(dt); this.u.update(dt); this.draws(); this.hand_.g.visible = false; void cl; void V3; }
    away() { this.St.dispose(); this.Lf.dispose(); super.away(); }
}
