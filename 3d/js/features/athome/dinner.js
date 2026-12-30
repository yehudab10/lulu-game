// features/athome/dinner.js — 3.6 THE DINNER (season 2, chapter 3, docs/next/home/up.md), in gray and by itself: storymode.html?storymode=1&athome=dinner · &cross=2 (seconds to the far wall) · &seed=7
// Lulu does something at her table, and two hundred people do it, too, a little later the farther away they sit. What she does and when it reaches whom: dinnercopy.js. The two hundred and their gestures: diners.js. The room: dinnerset.js.
// THE HANDS   a finger on a thing: she takes it, once more: something else with it, and then it's back · on her, on the back of her chair, on the tablecloth, too · pull anywhere: she leans that way, up: onto the chair, down: under the table
//             stick: she leans · shoulder buttons (Q, R): the next thing · one button: that one. Nothing can go wrong. Whoever does nothing: her nose itches.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import * as NB from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import * as FOUR from "../fivemin/four.js";
import { ensureModels } from "../../models.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Copy, THINGS, N } from "./dinnercopy.js";
import { Diners, pose, HEAD, TOP, IN, PINK, CRUST, RED, forkShape, spoonShape, rollShape, shoeShape, hatShape, napkinShape, maskShape } from "./diners.js";
import { layout, Room, MINE } from "./dinnerset.js";
import * as SND from "./dinnersounds.js";
export const need = async () => { await Promise.all([ensureModels(["lulu"]), PP.ready("lulu", "six"), FOUR.ready4("winston", "peg", "gus", "robe")]); };
export const open = async (o = {}) => new Dinner(o);
const EATERS = ["winston", "peg", "gus", "robe", "six"], sin = Math.sin, cos = Math.cos, clr = c => new THREE.Color(c);
/** where her things lie: [x, z, how they're turned] */
const LIE = { napkin: [-0.56, 0.98, 0.2], fork: [-0.20, 1.06, 0.30], roll: [0.18, 1.05, 0.9], spoon: [0.56, 0.98, -0.3], shoe: [0.66, 1.52, 0.45] }, WIDE = { shoe: [1.02, 1.06, 0.6] }, lie = id => (isWide() && WIDE[id]) || LIE[id];
/** THE PICTURES: from in front of her, the room behind her; and from above. [x, y, z, where to: x, y, z, how wide] */
const SHOT = { up: { her: [0, 3.75, 3.62, 0, 0.62, -0.95, 62], above: [0, 9.6, 5.4, 0, 0, -7.4, 62] }, wide: { her: [0, 2.95, 3.45, 0, 0.66, -0.45, 50], above: [0, 7.4, 6.4, 0, 0, -4.8, 52] } };

export class Dinner extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: false, sky: "#3a2622" }), own = this.own = x => { s.own(x); return x; }; s.keyLevel = 0; s.hemi.color.set("#FFEFD2"); s.hemi.groundColor.set("#8a5a48"); s.hemi.intensity = 2.1; s.sun.color.set("#FFE3B0"); s.sun.intensity = 1.5; s.sun.position.set(-3, 9, 7); s.sun.target.position.set(0, 0, -3); s.sun.target.updateMatrixWorld(); s.camera.near = 0.2; s.camera.far = 60;
        const low = this.low = gfx.tier === "low", L = this.lay = layout(isWide()); this.C = new Copy({ seed: o.seed || 7, cross: o.cross || N.cross }); this.set_ = new Room(s, L, { low, own }); this.lost(s, L); this.D = new Diners({ seats: L.seats, low, own }); s.add(this.D.group);
        this.now_ = L.seats.map(() => ({ R: [-0.2, 0.8, 0.36, 0, [0, 0]], L: [0.2, 0.8, 0.34, 0, [0, 0]], h: [0, 0, 0], s: [0, 0, 0], g: 0, e: 0, a: null, raise: 0, fwd: 0, nA: 0, nB: 0 })); this.me = { d: 0, r: 0, j: 0 }; this.tp_ = L.tables.map((_, i) => { const S = L.seats.filter(q => q.t === i); return { d: S.reduce((a, q) => a + q.d, 0) / (S.length || 1), r: 0, j: 0.5 }; });
        const l = this.L = this.person("lulu", NB.lulu(), s); l.f.glasses(false); { const up = l.f.update; l.f.update = (dt, q) => up(dt, { ...q, sit: l.still === "sit" }); } l.put(0, -0.02, 0); l.pose("sit", 0); l.f.bend = S => this.hands(S); this.hers(); this.eaters(s); this.rise = 0; this.sel = 0; this.beat_ = []; this.shots(); this.use(s, null); this.finger(); this.cut("dinner"); this.go(() => this.plays());
    }
    /** the picture: between the one from her place and the one from above, wherever this.rise is */
    shots() { const f = w => () => { const S = SHOT[w ? "wide" : "up"], k = soft(this.rise); return S.her.map((q, i) => lerp(q, S.above[i], k) + (i === 1 || i === 4 ? (1 - k) * (this.lift || 0) : 0)); }; this.SHOTS = { dinner: { up: f(false), wide: f(true) } }; }
    // ── her own things, on the table and in her hands ──
    hers() {
        const M = c => this.own(new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })), mesh = (g, m) => { const q = new THREE.Mesh(this.own(g), m); q.matrixAutoUpdate = true; this.room.add(q); return q; }, silver = M("#7d929e"), pink = M(PINK), crust = M(CRUST), red = M(RED); this.things = {}; const T = (id, g, m) => { this.things[id] = mesh(g, m); };
        T("fork", forkShape().scale(1.5, 1.4, 1.5), silver); T("spoon", spoonShape().scale(1.5, 1.4, 1.5), silver); T("roll", rollShape().scale(1.25, 1.25, 1.25), crust); T("shoe", shoeShape(1.25).rotateY(PI / 2), red); T("hat", hatShape(1.35), red); T("cap", napkinShape().scale(1.35, 1.35, 1.35), pink); T("mask", maskShape().scale(1.28, 1.28, 1.28), pink); T("fold", new THREE.BoxGeometry(0.20, 0.022, 0.20), pink); T("sweet", new THREE.SphereGeometry(0.07, 9, 6).scale(1, 0.8, 1), M("#7a3f2a"));
        this.fork2 = mesh(forkShape().scale(1.5, 1.4, 1.5), silver); this.roll2 = mesh(rollShape().scale(1.25, 1.25, 1.25), crust); this.fork2.visible = this.roll2.visible = false; this.ring = mesh(new THREE.TorusGeometry(0.13, 0.010, 6, 28).rotateX(PI / 2), M("#ffd98a")); this.ring.visible = false;
    }
    /** the shoe somebody looks for at the end. It lies behind him */
    lost(s, L) { const he = L.seats.find(q => q.end.role === "seeks"), m = this.shoe2 = new THREE.Mesh(this.own(shoeShape(1.35).rotateX(-PI / 2)), this.own(new THREE.MeshLambertMaterial({ color: "#2f63b0" }))); m.visible = false; s.add(m); if (he) m.position.set(he.end.x - 0.66, 0.13, he.end.z - 0.10); m.rotation.y = 0.7; }
    /** half the house, with their plates. They don't join in: they're eating */
    eaters(s) {
        const S = this.lay.spots, X = { winston: ["winston", S.winston], peg: ["peg", S.peg], gus: ["gus", S.gus], robe: ["robe", S.robe], six: ["six", S.six] }, plate = this.own(new THREE.CylinderGeometry(0.10, 0.07, 0.02, 12)), pm = this.own(new THREE.MeshLambertMaterial({ color: "#e9e0cc" })), food = this.own(new THREE.SphereGeometry(0.045, 7, 5)), fm = this.own(new THREE.MeshLambertMaterial({ color: "#c9824a" })), leg = this.own(new THREE.CapsuleGeometry(0.030, 0.12, 3, 7)); this.eat = [];
        for (const k of EATERS) { const make = FOUR[k] || PP[k], at = X[k][1]; if (!make || !at) { console.error("[dinner] nobody called", k); continue; } const p = this.person(k, make(), s), f = p.f, n = this.eat.length, q = { k, p, t: n * 1.7 }; this.eat.push(q); p.put(at[0], at[1], at[2]); p.pose("stand", 0); const kk = q.kk = f.obj.scale.y || 1; f.bend = S => { const w = (q.t % 3.4) / 3.4, m = q.wave ? 0 : soft(w < 0.5 ? cl((w - 0.12) * 6) : cl((0.86 - w) * 6)); S.L = { h: [0.10, 1.00 / kk, 0.30], e: [1, -0.8, -0.2], f: [-0.75, 0, 0.6], p: [0, 1, 0], g: 0.15 }; const hc = f.info.headc; S.R = q.wave ? { h: [-0.25 - 0.05 * sin(q.t * 7), hc[1] - 0.16, 0.20], e: [-1, -0.9, -0.1], f: [0, 1, 0.1], p: [0, 0, 1], g: 0.8 } : { h: [lerp(0.0, -0.05, m), lerp(1.08 / kk, hc[1] - 0.10, m), lerp(0.36, 0.30, m)], e: [-1, -0.5, 0], f: [0.7, 0.2 + 0.4 * m, lerp(0.5, -0.1, m)], p: [0.2, -0.2, -0.9], g: 0.8 }; S.head[0] += 0.10 * (1 - m) + 0.03 * sin(q.t * 9) * m; }; q.plate = new THREE.Mesh(plate, pm); q.food = new THREE.Mesh(k === "peg" ? leg : food, fm); s.add(q.plate); s.add(q.food); }
    }

    // ── a finger ──
    finger() {
        const el = document.getElementById("scene"); let D = null; const down = e => { if (D || this.gone || e.target !== el) return; this.keyed = false; D = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false, hit: this.hit(e.clientX, e.clientY), t: this.t }; }, move = e => { if (!D || D.id !== e.pointerId) return; const dx = e.clientX - D.x, dy = e.clientY - D.y; if (!D.far && Math.hypot(dx, dy) > 12) D.far = true; if (D.far) { const u = Math.min(innerWidth, innerHeight) * 0.30; this.C.drag(dx / u, -dy / u); } }, up = e => { if (!D || D.id !== e.pointerId) return; const q = D; D = null; if (q.far) return this.C.let(); if (e.type === "pointerup") this.tap(q.hit); };
        const L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]; for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    /** where one of them is on the screen → [x, y] */
    at(id) { const q = lie(id); return this.px(q ? new V3(q[0], id === "shoe" ? 0.09 : TOP + 0.03, q[1]) : id === "lulu" ? new V3(this.L.x, this.L.y + (this.L.still === "sit" ? 1.02 : 1.25), 0) : id === "chair" ? new V3(-0.40, 0.88, -0.25) : id === "cloth" ? new V3(-0.36, isWide() ? 0.62 : 0.40, MINE[1] + 0.66) : new V3(0, 2.4, -8)); }
    hit(x, y) { let best = "", bd = 1; const u = Math.min(innerWidth, innerHeight), R = { napkin: 0.085, fork: 0.085, roll: 0.085, spoon: 0.085, shoe: 0.09, lulu: 0.16, chair: 0.075, cloth: 0.17 }; for (const id in R) { const [a, b] = this.at(id), r = Math.max(24, R[id] * u), d = Math.hypot((x - a) / (id === "cloth" ? 2.2 : 1), y - b) / r; if (d < bd) { bd = d; best = id; } } return best; }
    tap(id) { this.idle = 0; this.C.tap(id); this.hears(); }

    // ── what happens ──
    async plays() { await this.when(() => this.C.done, 1e6); this.end(); }
    end() { this.done = true; if (this.o.then) this.o.then(this); }
    hears() {
        const C = this.C; for (const e of C.happened.splice(0)) {
            if (e.is === "look") { SND.does(e.look, e.was, e.how, C.cross); rumble(0.2, 0.15, 50); const l = this.L; if (e.look.at !== e.was.at) this.goes(e.look.at, e.was.at); if (e.look.nap && !e.was.nap) this.tubaAt = C.t + (e.how === "first" ? N.rest + N.first + 0.9 : C.cross + 0.5); if (!e.look.nap) this.tubaAt = 0; l.f.feel({ sneeze: "surprised", yawn: "tired", violin: "smile", dance: "smile", stare: "calm", dessert: "smile" }[e.look.does] || (e.look.nap || e.look.does || e.look.at === "chair" ? "smile" : "calm")); }
            else if (e.is === "beat") SND.beat(e.n); else if (e.is === "gust") { SND.gust(C.cross); this.gustAt = C.t + C.cross; } else if (e.is === "falls") { this.fell = { id: e.id, t: 0 }; SND.falls(); } else if (e.is === "bump") { SND.bump(); this.bulge = 1; }
            else if (e.is === "phase") { if (e.phase === "empty") SND.hush(true); if (e.phase === "alone") SND.hush(false); if (e.phase === "stare") SND.silence(); if (e.phase === "gives") SND.gives(); if (e.phase === "leaves") SND.bye(); }
        }
    }
    /** she goes down, up, onto the chair … */
    goes(to, was) { const l = this.L; this.mv = { to, was, t: 0, x: l.x, y: l.y, z: l.z }; if (to === "chair" || to === "stand" || to === "rise") l.pose("stand", 0.35); else if (to === "sit") l.pose("sit", 0.35); }
    moves(dt) {
        const l = this.L, m = this.mv; if (!m) return; m.t += dt; const k = soft(m.t / (m.to === "under" ? 0.40 : 0.55)); const to = { sit: [0, 0, -0.02], chair: [0, 0.47, -0.04], under: [0.05, -1.45, 0.40], stand: [-0.72, 0, -0.34], rise: [-0.72, 0, -0.34] }[m.to]; if (m.to === "rise" && m.t > 0.6) { const q = (m.t - 0.6) * 1.05, a = cl(q / 1.05); l.x = -0.72 - 0.98 * a; l.z = -0.34 - 0.16 * sin(a * PI / 2) + Math.max(0, q - 0.95); l.h = lerp(l.h, a < 0.85 ? -PI / 2 : 0, tau(dt, 7)); if (l.z > 3.2) l.f.obj.visible = false; /* (round the lady, and out past us) */ if (!m.walk) { m.walk = true; l.pose("walk", 0.3); } l.v = 1.0; return; }
        if (m.to === "stand" && !m.set) { m.set = true; m.x = to[0]; m.z = to[2]; } l.x = lerp(m.x, to[0], k); l.y = lerp(m.y, to[1], k) + (m.to === "chair" || m.was === "chair" ? 0.12 * sin(k * PI) : 0); l.z = lerp(m.z, to[2], k); l.f.obj.visible = l.y > -1.35; if (m.t > 1 && m.to !== "rise") this.mv = null;
    }
    /** her hands: the same gesture as everybody's, in her own measures */
    hands(S) {
        const f = this.L.f, P = this.mine_; if (!P || this.mv && this.mv.walk) return; const hc = f.info.headc, up = this.C.now.at !== "sit", sit = !up; for (const [k, sd] of [["R", -1], ["L", 1]]) { const h = P[k], a = S[k]; if (up && !h[3] && !this.busy) continue; const head = h[1] > 1.13, w = [h[0], h[1], h[2]]; if (head) for (let i = 0; i < 3; i++) w[i] = hc[i] + (h[i] - HEAD[i]) * (i === 2 ? 1.35 : 1.28); else { w[0] *= 1.10; w[1] += sit ? 0.02 : 0.26; w[2] += 0.02; } const near = Math.abs(h[0]) < 0.12;
            S[k] = head ? { in: "head", h: [w[0], w[1] - 0.05, w[2]], e: [sd, -0.8, -0.1], f: near ? [-sd * 0.75, 0.55, -0.1] : [-sd * 0.15, 0.95, 0.15], p: near ? [0.1 * sd, 0, -1] : [-sd * 0.9, 0, 0.2], g: h[3] ? 0.85 : 0.12, th: 0.6 } : { h: [w[0], w[1], w[2] - 0.05], e: [sd, -0.6, -0.4], f: [-sd * 0.35, -0.05, 0.92], p: h[3] ? [-sd * 0.85, -0.3, 0.1] : [0, -1, 0], g: h[3] ? 0.85 : 0.2, th: 0.6 }; void a; }
        S.head[0] += P.h[0]; S.head[1] += P.h[1]; S.head[2] += P.h[2]; S.spine[0] += P.s[0] * 0.7; S.spine[2] += P.s[1] * 0.9; S.chest[2] += P.s[1] * 0.5; S.turn[2] += P.s[1] * 0.4;
    }
    /** her things, wherever they are now */
    puts() {
        const C = this.C, T = this.things, P = this.mine_, f = this.L.f, W = f.world(), now = C.now, wear = C.seen(this.me).look, sit = (m, id, y = 0) => { const q = lie(id); m.visible = C.gone !== id || !!this.fell && this.fell.t < 0.6; m.position.set(q[0], y, q[1]); m.rotation.set(0, q[2], 0); m.scale.setScalar(1); if (this.fell && C.gone === id) { const k = this.fell.t; m.position.z += 0.9 * cl(k / 0.45); m.position.y = Math.max(0.05, y + 0.25 * k - 4.5 * k * k); m.rotation.x += k * 9; } }, inHand = (m, k, dir, o = 0) => { m.visible = f.obj.visible; const b = W["hand" + k]; _v.set(...dir3(dir)); frame(_m, _v); m.quaternion.setFromRotationMatrix(_m); m.position.copy(b.p).addScaledVector(_a.set(0, -1, 0).applyQuaternion(b.q).multiplyScalar(0), 0); f.obj.localToWorld(m.position); m.position.y += 0.02; if (o) m.position.addScaledVector(_v, o); }, onHead = (m, x, y, z, rx = 0, rz = 0) => { m.visible = f.obj.visible; const hc = f.info.headc, a = f.at0.head; m.position.set(hc[0] + x - a.x, hc[1] + y - a.y, hc[2] + z - a.z).applyQuaternion(W.head.q).add(W.head.p); f.obj.localToWorld(m.position); m.quaternion.copy(f.obj.quaternion).multiply(W.head.q).multiply(_q.setFromEuler(_e.set(rx, 0, rz))); };
        T.cap.visible = T.mask.visible = T.hat.visible = false; if (P.hat) onHead(T.hat, 0, 0.295, 0); T.fold.visible = !wear.nap; T.fold.position.set(LIE.napkin[0], TOP + 0.012, LIE.napkin[1]); T.fold.rotation.y = LIE.napkin[2]; if (wear.nap === 1) onHead(T.cap, 0, 0.215, -0.01, -0.05); if (wear.nap === 2) onHead(T.mask, 0, -0.035, 0.028);
        const has = { R: Math.round(P.R[3]), L: Math.round(P.L[3]) }, S = { fork: null, roll: null, spoon: null, shoe: null }; for (const k of ["R", "L"]) { const c = has[k]; if (c === IN.fork) S.fork = k; if (c === IN.roll) S.roll = k; if (c === IN.spoon) S.spoon = k; if (c === IN.shoe) S.shoe = k; if (c === IN.egg) { S.spoon = k; S.roll = "egg"; } if (c === IN.air) S.roll = "air"; if (c === IN.both) { if (k === "R") { S.fork = k; S.roll = "tip"; } } }
        for (const id of ["fork", "roll", "spoon", "shoe"]) { const m = T[id], k = S[id]; if (id === "fork" && now.ear) { onHead(m, -0.215, 0.05, 0.02, -1.25); continue; } if (id === "spoon" && now.nose) { onHead(m, 0, 0.10, 0.262, 0, PI); continue; } if (!k) { if (id === "shoe" && P.hat) { m.visible = false; continue; } if (id === "shoe") sit(m, id, 0.12), m.rotation.set(0.9 + 0.22 * Math.max(0, sin(this.t * 2.6)), lie(id)[2] + 0.15 * sin(this.t * 1.3), 0); else { sit(m, id, TOP + (id === "roll" ? 0.06 : 0.012)); if (id !== "roll" && !(this.fell && C.gone === id)) m.rotation.set(-PI / 2, 0, LIE[id][2]); else if (id === "roll") m.rotation.z = PI / 2; } continue; }
            if (k === "air") { m.visible = true; const b = _a.copy(W.handR.p).lerp(W.handL.p, cl((P.a[0] / 0.19 + 1) / 2)); m.position.set(b.x, b.y + Math.max(0.05, (P.a[1] - 1.02) * 1.0), b.z + 0.10); f.obj.localToWorld(m.position); m.rotation.set(this.t * 6, 0, this.t * 5); } else if (k === "tip" || k === "egg") { m.visible = true; inHand(m, "R", P.R[4], k === "tip" ? 0.20 : 0.15); if (k === "egg") { m.position.y += 0.055; m.rotation.set(0, 0, PI / 2); } } else inHand(m, k, P[k][4]); }
        this.fork2.visible = this.roll2.visible = has.L === IN.both; if (has.L === IN.both) { inHand(this.fork2, "L", P.L[4]); inHand(this.roll2, "L", P.L[4], 0.20); }
        T.sweet.visible = false; const q = this.sweet; if (q) { T.sweet.visible = true; T.sweet.position.copy(q); }
        for (const e of this.eat) { const w = e.p.f.world(), o = e.p.f.obj; e.plate.position.copy(w.handL.p).add(_a.set(-0.02, 0.055, 0.05)); o.localToWorld(e.plate.position); e.food.position.copy(w.handR.p).add(_a.set(0.02, 0.05, 0.03)); o.localToWorld(e.food.position); }
    }
    /** everybody else, one by one */
    all(dt) {
        const C = this.C, S = this.lay.seats, t = C.t, used = { napkin: 0, silver: 1, phones: 0, dance: 0, egg: 0, air: 0, hat: 0, shoeR: 0, shoeL: 0 }, fast = tau(dt, 26), slow = tau(dt, 9), mid = tau(dt, 7); let down = 0; const cloths = this.set_;
        for (let i = -1; i < this.lay.tables.length; i++) { const T = i < 0 ? null : this.lay.tables[i], p = T ? this.tp_[i] : this.me, e = C.seen(p, t); cloths.lift(i, e.look.does === "lift" ? soft(bump(e.t, 0.05, 1.45) * 1.4) : 0); }
        for (let i = 0; i < S.length; i++) {
            const s = S[i], q = this.now_[i], g = this.gent_ && s.gent, e = C.seen(s, t), l = g ? this.gent_.look : e.look, E = s.end, gone = l.at === "rise" && !g, own = gone ? cl((e.t - 1.6 * s.r) / 0.5) : 0, late = E.role === "late" && (e.look.does === "yawn" && e.t > 0.9 || l.at === "rise" && e.t < 0.5), stands = l.at === "chair" || g && l.at === "rise" || late || gone && own > 0 && (E.role === "stands" || E.role === "seeks"), up = stands, does = g ? this.gent_.does : own > 0.5 ? (E.role === "seeks" ? "seeks" : E.role === "late" ? "" : "chats") : l.does, T = pose(does || !l.nose ? does : "still", g ? this.gent_.t : e.t, s.ph, { beat: does === "baton" ? C.beat(s, t) : null, up, talks: E.talks === (Math.sin(t * 0.9 + (s.t || 0) * 2.1) > 0 ? 1 : 0) }), k = e.t < 0.32 ? slow : fast, copies = C.n > 0 && e.e.t > 0;
            for (const h of ["R", "L"]) { const a = q[h], b = T[h]; for (let j = 0; j < 3; j++) a[j] += (b[j] - a[j]) * k; a[3] = b[3]; a[4][0] += (b[4][0] - a[4][0]) * k; a[4][1] += (b[4][1] - a[4][1]) * k; } q.a = T.a; q.g += (T.g - q.g) * fast; q.e += (T.e - q.e) * slow;
            const to = own > 0.3 ? 0 : cl(s.to, -1.5, 1.5), eats = does === "" && !up, w = !copies ? (Math.sin(t * 0.5 + s.ph * 20) > 0.75 ? 0.6 : 0) : eats && !l.nose ? 0.45 : 1; let [lx, ly] = C.lean(s, t); if (g) lx = ly = 0; const gu = C.gust(s, t), gk = gu >= 0 ? Math.exp(-gu * 4) : 0;
            const raise = l.at === "chair" ? 0.80 : l.at === "under" ? -0.98 : gone || late || g && l.at === "rise" ? (stands ? 0.42 : 0) : e.e.how === "up" && !e.e.quick && e.t < 0.85 && !g ? -0.44 : 0, fwd = l.at === "under" ? 0.42 : l.at === "chair" ? -0.02 : raise < 0 ? 0.10 : stands ? -0.03 : 0; if (gone && own > 0) { q.go = Math.min(1, (q.go || 0) + dt / (0.8 + 0.7 * s.j)); const k = soft(q.go), a = Math.atan2(sin(E.ry - s.ry), cos(E.ry - s.ry)); if (q.go < 1 || !q.there) { q.there = q.go >= 1; this.D.place(i, lerp(s.x, E.x, k), lerp(s.z, E.z, k), s.ry + a * k); } } q.raise += (raise - q.raise) * (raise < -0.9 ? tau(dt, 11) : e.e.how === "up" ? tau(dt, 6) : tau(dt, 9)); q.fwd += (fwd - q.fwd) * mid; if (q.raise < -0.6) down++;
            const H = [T.h[0] - 0.30 * gk, T.h[1] + to * 0.62 * w, T.h[2] - 0.10 * lx], Y = [T.s[0] - 0.26 * gk + (raise < -0.9 ? 0.5 : 0), T.s[1] - (up ? 0.52 : 0.46) * lx, T.s[2] + to * 0.34 * w]; for (let j = 0; j < 3; j++) { q.h[j] += (H[j] - q.h[j]) * (j === 1 ? mid : k); q.s[j] += (Y[j] - q.s[j]) * (j === 1 ? fast : slow); }
            const nap = l.nap, n1 = nap === 1 ? 1 : 0, n2 = nap === 2 ? 1 : 0; q.nA += (n1 - q.nA) * slow; q.nB += (n2 - q.nB) * slow; const P = this.P_ || (this.P_ = {}); P.R = q.R; P.L = q.L; P.h = q.h; P.s = q.s; P.g = q.g; P.e = q.e; P.a = q.a; q.j = (q.j || 0) + ((T.j || 0) - (q.j || 0)) * fast; P.raise = q.raise + q.j + (raise < -0.9 ? 0 : ly > 0 ? 0.15 * ly : 0.36 * ly); P.fwd = q.fwd; P.nap = q.nB > 0.03 ? 1 + q.nB : q.nA; P.ear = l.ear; P.nose = l.nose; P.hat = T.hat; if (T.hat) used.hat = 1; if (P.nap > 0.02) used.napkin = 1; const c = Math.round(q.R[3]), c2 = Math.round(q.L[3]); if (c2 === IN.roll || c === IN.roll) used.phones = 1; if (c === IN.both) used.dance = 1; else if (c === IN.egg) used.egg = 1; else if (c === IN.air) used.air = 1; if (c === IN.shoe) used.shoeR = 1; if (c2 === IN.shoe) used.shoeL = 1; this.D.set(i, P);
        }
        this.D.done(used); this.down = down;
        this.shoe2.visible = C.phase === "leaves" && C.pt > 1.0;
        // she herself: nobody's before her
        { const e = C.seen(this.me, t), l = e.look, T = pose(l.does || !l.nose ? l.does : "still", e.t, 0.2, { beat: l.does === "baton" ? C.beat(this.me, t) : null, up: l.at !== "sit" }); this.busy = !!l.does; const q = this.mine_ || (this.mine_ = T), k = e.t < 0.3 ? tau(dt, 10) : tau(dt, 30); if (q !== T) { for (const h of ["R", "L"]) { for (let j = 0; j < 3; j++) q[h][j] += (T[h][j] - q[h][j]) * k; q[h][3] = T[h][3]; q[h][4] = T[h][4]; } for (let j = 0; j < 3; j++) { q.h[j] += (T.h[j] - q.h[j]) * k; q.s[j] += (T.s[j] - q.s[j]) * k; } q.a = T.a; q.hat = T.hat; } const [x, y] = C.lean(this.me, t), gu = this.gustAt && t > this.gustAt ? Math.exp(-(t - this.gustAt) * 4) : 0; q.s[1] = T.s[1] - (l.at === "chair" ? 0.42 : 0.34) * x; q.h[0] -= 0.05 * gu; this.bob = (T.j || 0) * 1.0 + (y > 0 ? 0.10 * y : 0.30 * y); }
    }
    /** the gentleman who has come up on her chair */
    gent(dt) {
        const C = this.C, S = this.lay.seats[1], P = C.phase, M = [S.x, S.z, S.ry]; if (P === "alone" && !this.gent_ && !C.met) { this.gent_ = { t: 0, does: "", look: { nap: C.now.nap, ear: false, nose: false, at: "under" }, from: M, at: [0, -0.02, 0] }; this.D.at[1][0].A.iM.setXYZW(this.D.at[1][1], 0, -0.02, 0, S.k); this.moved(); } const g = this.gent_; if (!g) return; g.t += dt;
        if (P === "heads" && C.pt > N.heads * 0.80 && g.look.at === "under") { g.look = { ...g.look, at: "sit" }; g.does = "dessert"; g.t = 0; } if (g.does === "dessert" && g.t > 2.3 && (P === "gent" || P === "heads")) g.t = 0; if (P === "stare" && C.pt > C.cross * 0.55 && g.does) { g.does = "stare"; }
        if (P === "gives" || g.back) { g.back = (g.back || 0) + dt; const k = g.back; if (k > 0.6) g.look = { ...g.look, at: "rise" }; const a = soft((k - 0.9) / 1.0), b = soft((k - 4.6) / 1.4), x = lerp(lerp(0, 0.80, a), g.from[0], b), z = lerp(lerp(-0.02, -0.42, a), g.from[1], b), r = lerp(lerp(0, -0.9, a), g.from[2], b); this.D.at[1][0].A.iM.setXYZW(this.D.at[1][1], x, z, r, S.k); this.moved(); g.does = k > 1.6 && k < 3.4 ? "" : k < 1.6 ? "stare" : ""; if (k > 6.2) { g.look = { ...g.look, at: "sit" }; if (k > 6.6) this.gent_ = null; } if (k > 2.2 && !this.sat) { this.sat = true; this.goes("sit", "stand"); } }
        const k = g.back || 0; this.sweet = g.look.at === "under" || k > 7.5 ? null : k < 1.2 ? new V3(0.10, TOP + 0.075, 0.50) : new V3(lerp(0.10, 0, soft((k - 1.2) / 0.8)), TOP + 0.075 + 0.25 * sin(cl((k - 1.2) / 0.8) * PI), 0.50);
    }
    moved() { this.D.copies(1, true); this.D.at[1][0].A.iM.needsUpdate = true; }

    every(dt, use, P) {
        const C = this.C, R = this.set_, x = input.moveX || 0, y = input.moveY || 0, l = Math.hypot(x, y); if (l > 0.3 || use || P && (P.tabNext || P.tabPrev)) this.keyed = true; if (l > 0.3) { C.drag(x, -y); this.stick_ = true; } else if (this.stick_) { this.stick_ = false; C.let(); }
        if (P && (P.tabNext || P.tabPrev)) this.sel = (this.sel + (P.tabNext ? 1 : ORDER.length - 1)) % ORDER.length; if (use) this.tap(input.device === "touch" ? "" : ORDER[this.sel]);
        C.tick(dt); this.hears(); this.idle = 0; if (this.fell) this.fell.t += dt; if (!C.gone) this.fell = null; this.gent(dt); this.moves(dt); this.all(dt); { const L = this.L; L.f.obj.position.y = L.y; if (this.mv === null && C.now.at === "sit") L.y = (this.bob || 0) * 0.5; }
        for (const q of this.eat) { q.t += dt; q.wave = q.k === "peg" && (C.phase === "empty" && C.pt > 2.0 && C.pt < 4.4 || C.phase === "play" && C.now.does === "hat" && C.pt % 9 > 6.5); }
        // the lens: up, whenever there's more to see from there
        const ph = C.phase, quiet = ph === "empty" || ph === "down"; let to = quiet ? 1 : ph === "alone" ? 0.55 : ph === "heads" ? 0.34 : C.now.at === "under" ? 0.7 : C.now.at === "chair" ? 0.42 : ph === "leaves" ? 0.6 : 0; if (C.n && !this.first) this.first = C.t; if (!to && this.first && C.t - this.first > 2.0 && C.t - this.first < 6.8) to = 0.40; if (!to && C.plays) { const a = C.t - (C.at1 || -9); if (a > 0.25 && a < C.cross + 0.5) to = 0.20; } /* (with the wave, up, and down again) */ this.rise += (to - this.rise) * tau(dt, quiet ? 1.5 : 2.2); this.lift = lerp(this.lift || 0, C.now.at === "chair" ? 0.35 : 0, tau(dt, 4));
        this.quiet = lerp(this.quiet || 0, quiet || ph === "alone" ? 1 : 0, tau(dt, 2)); R.steam(this.t, 0.16 + 0.34 * this.quiet); R.tick(this.t); this.bulge = Math.max(0, (this.bulge || 0) - dt * 2.5); R.cloth(this.bulge, this.t); SND.tick(this.t, dt, this.quiet, C); R.tuba.visible = !!this.tubaAt && C.t > this.tubaAt;
        this.ring.visible = C.plays && (this.keyed || input.device === "gamepad"); const id = ORDER[this.sel], q = lie(id); if (this.ring.visible) this.ring.position.set(q ? q[0] : id === "lulu" ? 0 : id === "chair" ? -0.36 : -0.42, q ? (id === "shoe" ? 0.03 : TOP + 0.02) : id === "lulu" ? 1.6 : id === "chair" ? 1.06 : 0.55, q ? q[1] : id === "cloth" ? 1.62 : -0.1);
    }
    late() { this.puts(); }
    away() { this.unhand(); SND.hush(false); this.room.dispose(); }
}
const ORDER = [...THINGS, "chair", "cloth", "lulu"], _v = new V3(), _a = new V3(), _x = new V3(), _z = new V3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), dir3 = ([a, b]) => [cos(a) * sin(b), sin(a), cos(a) * cos(b)];
/** the same frame the shader uses: y along d */
const frame = (m, d) => { _x.crossVectors(d, Math.abs(d.z) > 0.92 ? _z.set(0, 1, 0) : _z.set(0, 0, 1)).normalize(); _z.crossVectors(_x, d); return m.makeBasis(_x, d, _z); };
void clr;
const bump = (t, a, b) => (t > a && t < b ? sin((t - a) / (b - a) * PI) : 0);
for (const k of ["px", "ray"]) Dinner.prototype[k] = Indoors.prototype[k];
