// features/athome/left.js — 7.5, "YOU DO THE LEFT." (season 2, chapter 7; docs/next/home/cold.md): THE TOY, alone and in gray: the pen, twelve rows, and a world that tips back.
//     open(o) → the scene. storymode.html?storymode=1&athome=left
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
import { calmly, warm, shape } from "./slideshape.js";
import { HILL7 } from "./downhill.js";
import "./coldlines.js";
export const need = () => Promise.all([PP.ready("ima", "lulu"), readyPlatz()]);
export const open = async (o = {}) => { await need(); return warm(new Left(o)); };
/** upright | lying down: where the lens is (y, z), where it looks (y, z), field of view · people: so much larger than life (they're a long way down) · ima, platz: where they stand · pen: how far from the lens the pen's tip is */
export const T75 = { lens: [[14.5, 14.5, -6.2, -34, 62], [12.0, 14.5, -6.0, -34, 54]], people: 1.55, ima: [0, 1.2], platz: [2.5, 0.6], pen: 1.25, rests: 2.6 };
export class Left extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "night", shadows: false, sky: HILL7.sky }), own = x => { s.own(x); return x; }; this.low = !gfx.T.shadows; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.calm = !!calmly(); s.scene.fog = new THREE.Fog(HILL7.haze, ...HILL7.fog); s.camera.far = 500; s.camera.updateProjectionMatrix(); s.hemi.color.set("#C9D0E8"); s.hemi.groundColor.set("#A08C80"); s.hemi.intensity = 1.5; s.sun.color.set("#FFC796"); s.sun.intensity = 1.6; s.sun.position.set(-20, 40, -30);
        const O = this.O = leftView({ own, low: this.low }); O.calm = this.calm; s.add(O.g); this.E = ears75(); this.P = new Pull({ on: (e, a, b) => this.hears(e, a, b) }); this.log = []; this.beat = "pull";
        const f = this.ima = PP.ima(); f.wear({ towel: false }); f.obj.scale.multiplyScalar(T75.people); O.g.add(f.obj); const z = this.platz = platz(); z.obj.scale.multiplyScalar(T75.people); O.g.add(z.obj); for (const [p, [x, w], h] of [[f, T75.ima, PI], [z, T75.platz, PI + 0.25]]) { p.obj.position.set(x, w * HILL7.slope, w); p.obj.rotation.y = h; p.obj.traverse(q => { if (q.isMesh) { q.frustumCulled = false; q.castShadow = false; } }); }
        const h = this.hand_ = new Hand({ size: 0.80, sleeve: 2.4, thin: 0.8 }); h.grip = { g: 0.80, ix: 0.52, th: 0.72 }; s.add(h.g); this.pen = new THREE.Mesh(own(shape([["c", 0, 0.012, 0, 0.0085, 0.150, "#F2EFE6", 1.1], ["c", 0, 0.150, 0, 0.0095, 0.045, "#2347C8", 1.2], ["c", 0, 0, 0, 0.0035, 0.014, "#2347C8", 1.4]])), own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }))); this.pen.frustumCulled = false; s.add(this.pen); this.tip = new V3(-0.5, -0.8, -T75.pen); this.at2 = [-PULL.mouth, PULL.from[0]]; this.held = false;
        this.SHOTS = { road: { up: () => this.eye(0), wide: () => this.eye(1) } }; this.use(s, null); O.update(0, this.P); this.cut("road"); this.finger(); this.level = 0;
    }
    eye(w) { const [y, z, ay, az, f] = T75.lens[w], up = 13.5 * soft(this.level || 0) * (HILL7.slope / 0.118); void up; return [0, y, z, 0, ay + 34 * HILL7.slope * (this.level || 0) * 0.9, az, f]; }
    ray(x, y) { const r = document.getElementById("scene").getBoundingClientRect(), R = this.R_ || (this.R_ = new THREE.Raycaster()); R.setFromCamera({ x: (x - r.left) / r.width * 2 - 1, y: 1 - (y - r.top) / r.height * 2 }, this.room.camera); return R.ray; }
    finger() {
        const el = document.getElementById("scene"), v = new V3(); let id = null; const down = e => { if (this.gone || ctx.paused || e.target !== el || id !== null) return; const q = this.O.on(this.ray(e.clientX, e.clientY), v); if (!q) return; if (this.P.elbow) { this.P.elbow = null; } id = e.pointerId; if (this.P.cur || this.P.begin(q.x, q.z)) { this.held = true; this.drew = (this.drew || 0) + 1; this.press = [e.clientX, e.clientY]; const c = this.P.way0 = [...this.P.cur.way.end]; this.off_ = [c[0] - q.x, c[1] - q.z]; this.grown = 0; } },
            move = e => { if (e.pointerId !== id || !this.held || !this.P.cur) return; const q = this.O.on(this.ray(e.clientX, e.clientY), v); if (!q) return; this.goal = [q.x, q.z]; }, up = e => { if (e.pointerId !== id) return; id = null; if (this.held) { this.held = false; this.goal = null; this.P.up(); } };
        window.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); this.unhand = () => { window.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
    }
    hears(e, a, b) {
        this.log.push([+this.t.toFixed(1), e, e === "there" ? (a.side < 0 ? "L" : "R") + a.i : a]); const E = this.E; if (e === "down") E.toot(a); if (e === "sets" && b < 0) { E.comes(a); this.held = false; this.goal = null; this.stuck = false; } if (e === "sets" && b > 0) E.answers(a); if (e === "stops") E.puzzled(a); if (e === "there") { E.there(a.i, a.side); rumble(0.25, 0.2, 90); if (a.side < 0 && a.i === this.first) void 0; if (a.side > 0 && !this.looked) { this.looked = true; this.looks = 2.2; } } if (e === "tips") { E.tips(a); rumble(0.4, 0.1, 160); } if (e === "level") E.stops();
    }
    every(dt, use) {
        const P = this.P, O = this.O, mx = input.moveX || 0, my = input.moveY || 0, moved = Math.hypot(mx, my) > 0.25; if (use && !P.cur) P.alone();
        // the finger, a little ahead of the pen
        if (this.goal && P.cur) { this.grown = cl((this.grown || 0) + dt / 0.35); const k = 1 - this.grown; P.draw(this.goal[0] + this.off_[0] * k, this.goal[1] + this.off_[1] * k); }
        // the stick pulls it: down on the stick is toward oneself, uphill
        if (moved && !this.held && !P.elbow) { if (!P.cur && P.begin()) this.stuck = true; if (P.cur && this.stuck) { const e = P.at, v = 17; P.draw(e[0] + mx * v * dt * 3.2, e[1] - my * v * dt * 4.4); } } else if (this.stuck && !moved) { this.stuckT = (this.stuckT || 0) + dt; if (this.stuckT > 0.5) { this.stuck = false; this.stuckT = 0; P.up(); } } else this.stuckT = 0;
        P.update(dt); this.level += (P.level - this.level) * tau(dt, 2.2); O.update(dt, P);
        for (const p of [this.ima, this.platz]) p.update(dt, {}); if (this.looks > 0) { this.looks -= dt; const r = P.L.find(q => q.there) || P.L[0], m = r.way.P[Math.floor(r.way.P.length * 0.45)]; this.platz.look(O.place(m[0], m[1], _a, 0.5)); if (this.looks <= 0) this.platz.look(null); }
        this.E.tick(P); this.pens(dt); if (P.done && P.over > 1.9 + T75.rests && !this.over_) { this.over_ = true; this.over75 = true; if (this.o.then) this.o.then(this); if (this.o.end) this.o.end(); }
        this.spot = !P.cur && P.pick() && !P.done ? this.badge() : null; this.thumb = "off";
    }
    /** the button's sign: beside Ima, where nobody drives, and well away from the lights (a finger that wants to draw there must not press it) */
    badge() { return this.O.place(isWide() ? -2.7 : -2.4, 1.2, this.m_ || (this.m_ = new V3()), 0.5); }
    /** the pen's before the lens: its tip lies on the line from the lens to where it's drawing; the hand comes in from the left, below, and never over Ima */
    pens(dt) {
        const P = this.P, C = this.room.camera; C.updateMatrixWorld(); const w = isWide(), sz = this.hand_.size = w ? 0.58 : 0.80; this.pen.scale.setScalar(sz / 0.80); const r = P.cur || P.pick(), q = _b, on = !!r && !P.done; if (P.cur) this.O.place(P.at[0], P.at[1], q, 0.05); else if (r) this.O.place(-PULL.mouth + 1, r.z0, q, 0.6); if (on) { q.applyMatrix4(C.matrixWorldInverse); q.multiplyScalar(T75.pen / -q.z); if (!P.cur) { q.x -= 0.05; q.y -= 0.06 + 0.012 * Math.sin(this.t * 2.4); } } else q.set(w ? -0.9 : -0.6, -1.1, -T75.pen); this.tip.lerp(q, tau(dt, P.cur ? 22 : 5)); const u = _c.set(-0.50, 0.58, 0.64).normalize().transformDirection(C.matrixWorld); this.pen.position.copy(this.tip).applyMatrix4(C.matrixWorld); this.pen.quaternion.setFromUnitVectors(_up, u); const dir = (x, y, z) => new V3(x, y, z).transformDirection(C.matrixWorld);
        const T = this.pen.position.clone().addScaledVector(u, 0.065 * sz); this.hand_.put(T, dir(0.55, 0.35, -0.72), dir(0.45, -0.75, -0.25), dir(-0.55, -0.62, 0.42), dir(-0.35, -0.80, 0.45), dt); this.hand_.g.visible = this.pen.visible = on || this.tip.y > -1;
    }
    away() { this.unhand(); this.E.stop(); this.hand_.free(); for (const p of [this.ima, this.platz]) { p.obj.removeFromParent(); p.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); } this.O.dispose(); this.room.dispose(); }
}
const _a = new V3(), _b = new V3(), _c = new V3(), _up = new V3(0, 1, 0); void LEFT; void lerp;
