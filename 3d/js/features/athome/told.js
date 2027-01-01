// features/athome/told.js — 7.8 A, "THE BIG ONE." (chapter 7; docs/next/home/cold.md): for whoever kept everybody's things apart. storymode.html?storymode=1&athome=told  (&from=swing | hands | home | avenue | page | peg: it begins there)
// Lobby. The big one. (toldcall.js) → the front of the Parkway Arms swings open over the trees (swing.js) → "That's my HOUSE!", and Lulu hands them out (handing.js) → everybody goes home, from above (nighthome.js) → Avenue L (avenuel.js) → Platz reads to the last line, and puts on her shoes (lastpage.js) → Peg doesn't understand.
// THE HANDS   the receiver · the big one · three times: whatever one points at on the board, somebody's there for · the one window that's still dark · one notch · and once, one may go along with Platz. Whoever does nothing sees it all the same, a second or two later each time, with the first three given away by themselves.
// 88 SECONDS for whoever presses, 95 for whoever does nothing, at most (scripts/tests3d/hometold.js).
// ONE PART AFTER THE OTHER, and never two of them there at once: the next one's built in the dark between two pictures, the last one's thrown away first (part). Over (o.end): "told".
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { Scene } from "./walkin.js";
import { isWide } from "./still.js";
import { nightTown, night, TN, DOORS } from "./nighthome.js";
import { call, needCall } from "./toldcall.js";
import { swing } from "./swing.js";
import { handing, need as needHands } from "./handing.js";
import { avenueL, needAvenue } from "./avenuel.js";
import { lastpage, needLast } from "./lastpage.js";
import { readyCrowd } from "../fivemin/crowd.js";
import "./coldlines.js";
import * as talk from "../fivemin/talk.js";
import { toldears } from "./toldears.js";
export const need = () => Promise.all([needCall(), needHands(), needAvenue(), needLast(), readyCrowd()]);
export const open = async (o = {}) => { await need(); return new Told(o); };
const PARTS = ["call", "swing", "hands", "home", "avenue", "page", "peg"];
export class Told extends Scene {
    constructor(o) { super(o); this.wide = isWide(); this.low = !gfx.T.shadows; this.E = toldears(); this.now_ = null; this.dark = makeSet({ light: "night", shadows: false, sky: "#0d1120" }); this.use(this.dark); this.S = { up: [0, 1, 3, 0, 1, 0, 50] }; this.go(() => this.plays()); }
    /** the last part goes, the next one's built, and its first picture's there at once */
    async part(name, make) { this.drops(); this.at = name; await null; if (this.gone) return null; const o = { wide: this.wide = isWide(), low: this.low }, t0 = performance.now(), P = await make(o); (this.took ||= {})[name] = Math.round(performance.now() - t0); if (this.gone) { P.dispose(); return null; } return this.now_ = P; }
    drops() { const P = this.now_; this.now_ = null; if (P) { this.use(this.dark); this.snap = true; for (const p of this.folk.splice(0)) { const f = p.f; f.hand = f.hand2 = null; f.obj.removeFromParent(); f.obj.traverse(q => { if (q.isSkinnedMesh && q.skeleton) q.skeleton.dispose(); if (q.geometry && !q.geometry.userData.kept) q.geometry.dispose(); }); if (f.own) f.own.dispose(); } this.L = null; P.dispose(); } this.asks = null; }
    async plays() {
        const from = Math.max(0, PARTS.indexOf(this.o.from)), is = n => PARTS.indexOf(n) >= from; let P, along = false;
        if (is("call")) { P = await this.part("call", o => call(this, o)); if (!P) return; await P.plays(); }
        if (is("swing")) { P = await this.part("swing", o => swing(this, o)); if (!P) return; this.use(P.set); await P.plays(); }
        if (is("hands")) { P = await this.part("hands", o => handing(this, o)); if (!P) return; this.F = null; this.use(P.set); await P.mine(); await P.gives(); this.given = P.given.slice(); }
        if (is("home")) { P = await this.part("home", o => goinghome(this, o)); if (!P) return; await P.plays(); }
        if (is("avenue")) { P = await this.part("avenue", o => avenueL(this, o)); if (!P) return; await P.plays(); }
        P = await this.part("page", o => lastpage(this, o)); if (!P) return; if (is("page")) { along = this.along = await P.reads(); await P.home(along); } await P.peg();
        this.done = true; const end = this.o.end; this.o.end = null; if (end) end("told"); else if (this.o.then) this.o.then();
    }
    /** (no breath after a line: the next picture is the answer) */ say(id, after = 0.08) { this.said.push(id); return talk.say(id, after); }
    late(dt) { if (this.now_ && this.now_.update) this.now_.update(dt); this.E.tick(); }
    away() { this.E.stop(); if (this.now_) this.now_.dispose(); this.now_ = null; this.dark.dispose(); }
}
/** nighthome.js's own clock, and how much of it one sees: [from, to, how fast]. Out of the door a moment, past the three stoops a little quickly, and up in one go */ const WARP = [[5.0, TN.doors, 1], [6.75, 12.3, 1.6], [TN.rise, TN.up, 2.33], [TN.up, 1e9, 3]];
/** Everybody goes home. The lens has a way of its own (T.lens), and stands still for the last windows; one stays dark, and somebody's light has stopped in front of it */
function goinghome(S, { low }) {
    const s = makeSet({ light: "night", shadows: false, sky: "#1a2444" }), own = x => { s.own(x); return x; }; s.keyLevel = 0; s.hemi.intensity = 0; s.sun.intensity = 0; night(s.scene); s.camera.far = 4200; const T = nightTown(own, { low }); s.scene.add(T.obj); let t = WARP[0][0], last = 0, seen = -1; const E = S.E;
    const eye = () => { const c = T.lens(t, isWide()); return [c.at.x, c.at.y, c.at.z, c.to.x, c.to.y, c.to.z, c.fov]; }; S.SHOTS.above = { up: eye, wide: eye };
    return {
        set: s, T, get t() { return t; }, async plays() { S.use(s); s.camera.near = 0.5; s.camera.updateProjectionMatrix(); S.cut("above"); E.many(0.55); await S.when(() => t >= TN.up + 0.9, 30); /* one window's still dark down there */ const H = T.LASTONE, v = H && new THREE.Vector3(H.x, 4, H.z); await S.hand(() => v, 1.3); },
        update(dt) { const q = WARP.find(w => t < w[1]) || WARP[WARP.length - 1]; t = Math.max(t, q[0]) + dt * q[2]; T.at(t, dt); const h = innerHeight; if (h !== last) T.size(last = h); E.many(0.55 * Math.max(0.12, 1 - t / 20)); DOORS.forEach(([, at], i) => { if (seen < i * 2 && t > at - 1.1) { seen = i * 2; E.near(i); } if (seen < i * 2 + 1 && t > at + 1.5) { seen = i * 2 + 1; E.window(i); } }); },
        dispose() { T.dispose(); s.dispose(); },
    };
}
void THREE;
