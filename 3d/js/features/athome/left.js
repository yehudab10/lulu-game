// features/athome/left.js — 7.5, "YOU DO THE LEFT." (season 2, chapter 7; docs/next/home/cold.md): what comes before it (leftstart.js), and the big event: the pen, twelve rows, and a world that tips back.
//     open(o) → the scene. storymode.html?storymode=1&athome=left       o.from: "pull" | "leg": it begins with the pen, or when all of them have stopped
// FOR THE HANDS, one thing: a finger on the headlights down there on the left, and pull the line uphill. Wherever it goes, they drive. The stick pulls the pen, too; the button: a row by itself (never faster than one a second). Nobody does anything: Platz moves her elbow with one finger, and it draws.
// A beat later Platz's row on the right, along a ruler. She looks over at Lulu's line, once, and doesn't say anything.
// WHAT TIPS IS THE TOWN, NOT THE LENS: slowly, and hardly at all while somebody's drawing (leftrows.js); the lens only follows with its look, so that the edge stays about where it was.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import * as PP from "../fivemin/people.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Hand } from "./hand.js";
import { Pull, PULL } from "./leftrows.js";
import { leftView, LEFT } from "./leftview.js";
import { ears75 } from "./leftears.js";
import { Before, SHOTS75, needBefore } from "./leftstart.js";
import { After } from "./leftleg.js";
import { calmly, warm, shape } from "./slideshape.js";
import { promptAt } from "../fivemin/night.js";
import { HILL7 } from "./downhill.js";
import "./coldlines.js";
export const need = () => Promise.all([PP.ready("ima", "lulu", "six"), readyPlatz(), needBefore()]);
export const open = async (o = {}) => { await need(); return warm(new Left(o)); };
export const make = o => new Left(o);
/** upright | lying down: where the lens is (y, z), where it looks (y, z), field of view · last: the same, for the very last picture, when it's level: higher and farther back; to: how long it takes to get there · people: so much larger than life (they're a long way down) · ima, platz: where they stand · pen: how far from the lens the pen's tip is · rests: how long it sways when it's level · gets: how long one watches somebody climb in, between two rows */
export const T75 = { lens: [[14.5, 14.5, -6.2, -34, 62], [12.0, 14.5, -6.0, -34, 54]], last: [[27, 25, -4.6, -30, 66], [23, 24, -1.2, -30, 62]], to: 2.6, people: 1.92, ima: [0, 0.6], platz: [2.7, 0.0], pen: 1.25, rests: 3.8, gets: 2.6 };
/** the houses uphill, seen from below, behind the three: how far away the two rows stand, how high their roofs are over the road */
const UPHILL = [27, 36, 6.2], FROMBELOW = ["three", "pen", "says", "see"];
export class Left extends Scene {
    constructor(o) {
        super(o); this.made(this.makes());
    }
    *makes() {
        const o = this.o, s = this.room = makeSet({ light: "night", shadows: false, sky: HILL7.sky }), own = x => { s.own(x); return x; }; this.low = !gfx.T.shadows; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.calm = !!calmly(); s.scene.fog = new THREE.Fog(HILL7.haze, ...HILL7.fog); s.camera.far = 500; s.camera.updateProjectionMatrix(); s.hemi.color.set("#C9D0E8"); s.hemi.groundColor.set("#A08C80"); s.hemi.intensity = 1.5; s.sun.color.set("#FFC796"); s.sun.intensity = 1.6; s.sun.position.set(-20, 40, -30); yield "hard";
        const O = this.O = leftView({ own, low: this.low }); O.calm = this.calm; s.add(O.g); this.E = ears75(); this.P = new Pull({ on: (e, a, b) => this.hears(e, a, b) }); this.log = []; /* (uphill, behind the three of them: the street goes on, and there are people up) */ { const S = HILL7.slope, n = 22, m = this.uphill = new THREE.InstancedMesh(O.H.houses.geometry, O.H.houses.material, n), M = new THREE.Matrix4(), C = new THREE.Color(), W = ["#B9A596", "#A3A8AA", "#C2A08F", "#B4B09A", "#A9988F", "#C6B08C"]; for (let i = 0; i < n; i++) { const r = i % 2, x = ((i >> 1) - 5) * 6.5 + (r ? 3.1 : 0), z = UPHILL[r]; M.makeTranslation(x, z * S + UPHILL[2] + ((i * 7) % 5) * 0.5 + r * 2.4, z); m.setMatrixAt(i, M); m.setColorAt(i, C.set(W[(i * 5 + 2) % 6]).multiplyScalar(1.15)); } m.frustumCulled = false; m.visible = false; own(m); O.g.add(m); } this.beat = "made"; this.sign = { hit: false }; /* (a finger right on the ✋: night.js. Without it only the round button heard her, and whoever pressed the sign itself waited for Platz's elbow) */
        yield "hard"; const f = this.ima = PP.ima(); f.wear({ towel: false }); f.obj.scale.multiplyScalar(T75.people); O.g.add(f.obj); const z = this.platz = platz(); z.obj.scale.multiplyScalar(T75.people); O.g.add(z.obj); for (const [p, [x, w], h] of [[f, T75.ima, PI], [z, T75.platz, PI + 0.25]]) { p.obj.position.set(x, w * HILL7.slope, w); p.obj.rotation.y = h; p.obj.traverse(q => { if (q.isMesh) { q.frustumCulled = false; q.castShadow = false; } }); }
        yield "hard"; const h = this.hand_ = new Hand({ size: 0.80, sleeve: 2.4, thin: 0.8 }); h.grip = { g: 0.80, ix: 0.52, th: 0.72 }; s.add(h.g); this.pen = new THREE.Mesh(own(shape([["c", 0, 0.012, 0, 0.0085, 0.150, "#F2EFE6", 1.1], ["c", 0, 0.150, 0, 0.0095, 0.045, "#2347C8", 1.2], ["c", 0, 0, 0, 0.0035, 0.014, "#2347C8", 1.4]])), own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }))); this.pen.frustumCulled = false; s.add(this.pen); this.tip = new V3(-0.5, -0.8, -T75.pen); this.at2 = [-PULL.mouth, PULL.from[0]]; this.held = false;
        this.SHOTS = { ...SHOTS75, road: { up: () => this.eye(0), wide: () => this.eye(1) } }; this.use(s, null); O.update(0, this.P); this.cut("road"); this.finger(); this.level = 0; this.big = T75.people; yield "hard"; const B = this.B = new Before(this, { own, low: this.low }); yield "hard"; this.A = new After(this, { own }); this.beat = "pull"; if (o.from === "leg") { B.skip(); this.P.all(); this.fin = T75.to; this.ends(); } else if (o.from === "pull") B.skip(); else { this.beat = "before"; this.hand_.g.visible = this.pen.visible = false; this.go(async () => { await B.runs(); this.beat = "pull"; }); }
    }
    eye(w) { const k = soft((this.fin || 0) / T75.to), [y, z, ay, az, f] = T75.lens[w].map((v, i) => lerp(v, T75.last[w][i], k)); return [0, y, z, 0, ay + 34 * HILL7.slope * (this.level || 0) * 0.9, az, f]; }
    ray(x, y) { const r = document.getElementById("scene").getBoundingClientRect(), R = this.R_ || (this.R_ = new THREE.Raycaster()); R.setFromCamera({ x: (x - r.left) / r.width * 2 - 1, y: 1 - (y - r.top) / r.height * 2 }, this.room.camera); return R.ray; }
    finger() {
        const el = document.getElementById("scene"), v = new V3(); let id = null, x0 = 0, y0 = 0, t0 = 0; const down = e => { if (this.gone || ctx.paused || this.beat !== "pull" || e.target !== el || id !== null) return; x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); if (!this.riding && !this.O.on(this.ray(e.clientX, e.clientY), v)) { if (e.clientY > innerHeight / 3) this.sign.hit = true; return; } if (this.P.elbow) { this.P.elbow = null; } id = e.pointerId; let last = e; /* (a finger that comes down while somebody climbs in, or too early: it draws as soon as it may, from where it is by then) */ this.takes = l => { last = l || last; if (this.riding) return false; const q = this.O.on(this.ray(last.clientX, last.clientY), v); if (!q || !(this.P.cur || this.P.begin(q.x, q.z))) return false; this.takes = null; this.held = true; this.drew = (this.drew || 0) + 1; this.press = [e.clientX, e.clientY]; const r = this.P.cur, c = r.i ? [q.x, r.z] : [...r.way.end]; this.off_ = [c[0] - q.x, c[1] - q.z]; this.grown = 0; return true; }; this.takes(); },
            move = e => { if (e.pointerId !== id) return; if (!this.held && this.takes) this.takes(e); if (!this.held || !this.P.cur) return; const q = this.O.on(this.ray(e.clientX, e.clientY), v); if (!q) return; this.goal = [q.x, q.z]; }, up = e => { if (e.pointerId !== id) return; id = null; const tap = e.type === "pointerup" && performance.now() - t0 < 350 && Math.hypot(e.clientX - x0, e.clientY - y0) < 14; this.takes = null; if (this.held) { this.held = false; this.goal = null; this.P.up(); } if (tap) this.sign.hit = true; /* (only tapped, wherever: there's only this one thing to do, so it's the ✋) */ };
        window.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); this.unhand = () => { window.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
    }
    hears(e, a, b) {
        this.log.push([+this.t.toFixed(1), e, e === "there" ? (a.side < 0 ? "L" : "R") + a.i : a]); const E = this.E; if (e === "down") E.toot(a); if (e === "sets" && b < 0) { E.comes(a); this.held = false; this.goal = null; this.stuck = false; } if (e === "sets" && b > 0) E.answers(a); if (e === "stops") E.puzzled(a); if (e === "there") { if (a.side < 0 && PULL.gets.includes(a.i + 1)) this.next_ = a.i ? "bus" : "tow"; E.there(a.i, a.side); rumble(0.25, 0.2, 90); if (a.side < 0 && a.i === this.first) void 0; if (a.side > 0 && !this.looked) { this.looked = true; this.looks = 2.2; } } if (e === "tips") { E.tips(a); rumble(0.4, 0.1, 160); } if (e === "level") E.stops();
    }
    every(dt, use) { const q = this.sign; if (q.hit) { q.hit = false; use = true; } this.goes_(dt, use); if (this.spot) promptAt.q = q; else if (promptAt.q === q) promptAt.q = null; }
    goes_(dt, use) {
        this.uphill.visible = FROMBELOW.includes(this.shot);
        if (this.beat === "before") { this.B.update(dt); this.O.update(dt, this.P); this.E.tick(this.P); this.spot = null; this.thumb = "off"; return; }
        if (this.beat === "after") { if (this.A.beat !== "under") { this.P.update(dt); this.level = 1; this.B.update(dt); this.O.update(dt, this.P); } this.spot = null; this.A.update(dt, use); this.E.tick(this.P); this.thumb = "off"; return; }
        // (between two rows, when nobody's drawing: somebody gets into what comes next. The cars wait)
        if (this.riding) { this.B.update(dt); this.O.update(dt, this.P); this.E.tick(this.P); this.spot = null; this.thumb = "off"; if ((this.riding -= dt) <= 0) { this.riding = 0; this.B.rode(); this.O.clear = null; this.O.hold = false; this.cut("road"); } return; }
        if (this.next_ && !this.P.cur && !this.P.elbow && !this.held) { const k = this.next_; this.next_ = null; this.riding = T75.gets; this.O.clear = [999, -999, 999]; this.O.hold = true; this.hand_.g.visible = this.pen.visible = false; this.spot = null; this.B.gets(k); this.cut(k === "tow" ? "peg" : "winston"); return; }
        const P = this.P, O = this.O, mx = input.moveX || 0, my = input.moveY || 0, moved = Math.hypot(mx, my) > 0.25; if (use) { this.hits = 0.6; } if (this.hits > 0) { this.hits -= dt; if (!P.cur && P.alone()) this.hits = 0; }
        // the finger, a little ahead of the pen
        if (this.goal && P.cur) { this.grown = cl((this.grown || 0) + dt / 0.35); const k = 1 - this.grown; P.draw(this.goal[0] + this.off_[0] * k, this.goal[1] + this.off_[1] * k); }
        // the stick pulls it: toward oneself is uphill (any other way, too, only more slowly: nobody's stuck because she pushes the wrong way)
        if (moved && !this.held && !P.elbow) { if (!P.cur && P.begin()) this.stuck = true; if (P.cur && this.stuck) { const r = P.cur, e = r.i ? [0, r.z] : P.at, v = 30; P.draw(e[0] + mx * v * dt * 1.5, e[1] + (Math.max(my, 0) + 0.4 * Math.max(-my, 0) + 0.3 * Math.abs(mx)) * v * dt * 1.35); } } else if (this.stuck && !moved) { this.stuckT = (this.stuckT || 0) + dt; if (this.stuckT > 0.5) { this.stuck = false; this.stuckT = 0; P.up(); } } else this.stuckT = 0;
        P.update(dt); if (P.done && !this.fin) this.B.joins(); if (P.done) this.fin = Math.min(T75.to, (this.fin || 0) + dt); this.B.grow = soft((this.fin || 0) / T75.to); O.all = cl(P.tips >= PULL.rows ? P.over / 1.5 : 0); this.level += (P.level - this.level) * tau(dt, 2.2); O.update(dt, P);
        this.B.update(dt); if (this.looks > 0) { this.looks -= dt; const r = P.L.find(q => q.there) || P.L[0], m = r.way.P[Math.floor(r.way.P.length * 0.45)]; this.platz.look(O.place(m[0], m[1], _a, 0.5)); if (this.looks <= 0) this.platz.look(null); }
        this.E.tick(P); this.pens(dt); if (P.done && P.over > 1.9 + T75.to + T75.rests - 2.6 && !this.over_) { this.ends(); }
        this.spot = !P.cur && P.pick(true) && !P.done ? this.badge() : null; this.thumb = "off";
    }
    /** they've stopped, it's level: and now the man from six */
    ends() { this.over_ = true; if (this.o.soon) this.o.soon(); this.pulled = this.t; this.beat = "after"; this.spot = null; this.hand_.g.visible = this.pen.visible = false; this.go(async () => { await this.A.runs(); this.over75 = true; if (this.o.then) this.o.then(this); if (this.o.end) this.o.end(); }); }
    /** the button's sign: beside Ima, where nobody drives, and well away from the lights (a finger that wants to draw there must not press it) */
    badge() { return this.O.place(isWide() ? -2.7 : -2.4, 1.2, this.m_ || (this.m_ = new V3()), 0.5); }
    /** the pen's before the lens: its tip lies on the line from the lens to where it's drawing; the hand comes in from the left, below, and never over Ima */
    pens(dt) {
        const P = this.P, C = this.room.camera; C.updateMatrixWorld(); const w = isWide(), sz = this.hand_.size = w ? 0.58 : 0.80; this.pen.scale.setScalar(sz / 0.80); const r = P.cur || P.pick(), q = _b, on = !!r && !P.done; if (P.cur) this.O.place(...P.tip, q, 0.05); else if (r) this.O.place(-PULL.mouth + 1, r.i ? r.z : r.z0, q, 0.6); if (on) { q.applyMatrix4(C.matrixWorldInverse); q.multiplyScalar(T75.pen / -q.z); { const h = Math.tan(C.fov * PI / 360) * T75.pen, m = 0.09; q.x = cl(q.x, -h * C.aspect + m, h * C.aspect - m); q.y = cl(q.y, -h + m, h - m); } if (!P.cur) { q.x -= 0.05; q.y -= 0.06 + 0.012 * Math.sin(this.t * 2.4); } } else q.set(w ? -0.9 : -0.6, -1.1, -T75.pen); this.tip.lerp(q, tau(dt, P.cur ? 22 : 5)); const u = _c.set(-0.50, 0.58, 0.64).normalize().transformDirection(C.matrixWorld); this.pen.position.copy(this.tip).applyMatrix4(C.matrixWorld); this.pen.quaternion.setFromUnitVectors(_up, u); const dir = (x, y, z) => new V3(x, y, z).transformDirection(C.matrixWorld);
        const T = this.pen.position.clone().addScaledVector(u, 0.065 * sz); this.hand_.put(T, dir(0.55, 0.35, -0.72), dir(0.45, -0.75, -0.25), dir(-0.55, -0.62, 0.42), dir(-0.35, -0.80, 0.45), dt); this.hand_.g.visible = this.pen.visible = on || this.tip.y > -1;
    }
    away() { if (promptAt.q === this.sign) promptAt.q = null; this.unhand(); this.E.stop(); this.hand_.free(); this.A.free(); this.B.free(); this.O.dispose(); this.room.dispose(); }
}
const _a = new V3(), _b = new V3(), _c = new V3(), _up = new V3(0, 1, 0); void LEFT; void lerp;
