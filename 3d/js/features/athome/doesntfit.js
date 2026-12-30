// features/athome/doesntfit.js — 1.5 IT DOESN'T FIT (chapter 1, docs/next/home/key.md): storymode.html?storymode=1&athome=couch · &calm=1: she waits for the player as long as it takes
// Cut: the couch stands in the elevator, and half of it stands in the lobby. ✋ (or a finger on the couch): she pushes; the doors close on it, ding, and open. Again: ding. On end: it looks out at the top.
// THE HANDS   one ✋, three times. Whoever does nothing: the doors go on by themselves, ding, ding, and Lulu tries what one tries.
import * as THREE from "three";
import { SHAFT } from "../apartments/parts.js";
import * as PP from "../fivemin/people.js";
import { couch, readyCouch } from "../fivemin/velvet.js";
import { rumble } from "../../input.js";
import { Indoors, need, bell, scrape, thud, CLOCK, DESK } from "./indoors.js";
import { V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { tone, noise } from "./sound.js";
/** Seconds. first, next: how long nobody touches anything before she does it herself · tries: how long the doors wait before they try again */
export const T = { first: 4.2, next: 2.4, tries: 1.7 };
/** Half as long, half as deep, as high (stuff.js › velvet). in: where its far end is in the cab when the picture begins; it goes 0.07 farther at every push. x: where it stands on end, tilt: how far it leans out */
const C = { hx: 1.66, hz: 0.48, h: 0.86, in: -5.86, push: 0.07, x: -0.42, foot: -4.27, tilt: 0.165, out: -3.90, less: 0.045 }, LEAF = SHAFT.door - 0.07;
export async function open(o = {}) { if (/[?&]calm=1/.test(location.search)) T.first = T.next = 1e6; await Promise.all([need("six"), readyCouch()]); return new DoesntFit(o); }

export class DoesntFit extends Indoors {
    constructor(o) {
        super(o); const c = this.velvet = couch(); this.couch = c.obj; this.room.add(c.obj); this.at = { z: C.in + C.hx, end: 0, foot: C.foot, tilt: C.tilt }; this.jig = 0; this.vj = 0; this.dings = 0; this.pushed = 0;
        this.M = this.person("six", PP.ready && PP.six(), this.room); this.M.f.obj.visible = false; this.M.steps = () => noise(0.05, 0.06, 500); this.casts(); this.door = { k: 1, to: 1, v: 0, t: 0, on: true, wait: 0.9 }; this.cab.open(1); this.lays(); this.L.put(0.10, this.near() + 0.62, PI); this.L.pose("push", 0); this.K.pose("write", 0); this.K.f.feel("exact");
        this.shots(); this.use(this.room, null); this.go(() => this.plays());
    }
    /** its near end, out in the lobby */
    near() { return this.at.z + C.hx; }
    lays() {
        const o = this.couch, A = this.at, j = this.jig; if (!A.end) { o.position.set(0, 0, A.z + j * 0.4); o.rotation.set(0, PI / 2 + j * 0.25, j * 0.10); return; }
        // on its arm: its length straight up, its underside to the elevator; leaning out of the doorway
        const a = A.tilt + j * 0.5, q = this.q0 || (this.q0 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0, 1, 0), new V3(0, 0, 1), new V3(1, 0, 0)))); o.quaternion.setFromAxisAngle(new V3(1, 0, 0), a).multiply(q); o.position.set(C.x, C.hx * Math.cos(a), A.foot + C.hx * Math.sin(a));
    }
    shots() {
        const two = this.SHOTS = {
            lift: { up: [2.95, 1.86, 1.35, 0.02, 0.98, -3.25, 50], wide: [3.0, 1.70, 0.35, 0.35, 0.98, -3.5, 36], about: ["L"] },
            hears: { up: [3.62, 1.66, -0.35, 4.66, 1.40, -2.4, 40], wide: [3.35, 1.62, -0.45, 4.50, 1.42, -2.5, 34], about: ["K"] },
            end: { up: [2.75, 1.62, 1.0, 0.05, 1.62, -3.6, 50], wide: [3.1, 1.50, 1.1, 0.15, 1.62, -3.6, 41], about: ["L", "M"] },
            parts: { up: [0.95, 1.62, 1.05, 0.33, 1.40, -2.7, 46], wide: [1.05, 1.62, 0.45, 0.25, 1.42, -2.7, 36], about: ["L", "M"] },
            asks: { up: [1.95, 1.66, -3.42, -0.05, 1.32, -2.90, 52], wide: [2.05, 1.64, -3.40, 0.10, 1.40, -2.64, 32], about: ["L"] },
            april: { up: [0.55, 1.62, -1.55, 0.42, 1.44, -5.0, 38], wide: [0.65, 1.60, -1.35, 0.35, 1.42, -5.0, 30], about: ["M"] },
            shut: { up: [1.55, 1.62, 1.55, -0.05, 1.62, -3.8, 50], wide: [1.75, 1.55, 1.4, 0.05, 1.65, -3.8, 41], about: ["L"] },
            looks: { up: [4.20, 1.52, 0.55, 4.55, 1.92, -2.6, 45], wide: [4.10, 1.50, 0.75, 4.40, 1.98, -2.6, 39], about: ["K"] },
            come: { up: [2.6, 1.72, 3.2, 1.15, 1.30, -2.7, 50], wide: [2.6, 1.68, 2.4, 1.2, 1.35, -2.7, 42], about: ["K", "L"] },
        }; return two;
    }
    // ── what happens ──
    async plays() {
        const { L, K, M } = this, at = () => new V3(0.12, 0.80, this.near() - 0.12); this.cut("lift"); this.taps = (x, y) => { const q = this.asks; if (q && Math.hypot(...this.px(typeof q.where === "function" ? q.where() : q.where).map((v, i) => v - [x, y][i])) < Math.min(innerWidth, innerHeight) * 0.42) q.hit = true; };
        for (let i = 0; i < 2; i++) { await this.hand(at, i ? T.next : T.first); await this.shoves(); await this.dinged(); if (!i) { this.cut("hears"); K.f.feel("hears"); K.f.look(this.couch); await this.wait(1.25); this.cut("lift"); } }
        // on end. (How one gets three meters of couch on end in a lobby isn't in the picture)
        await this.hand(at, T.next); this.pushed++; this.door.on = false; this.door.to = 1; scrape(0.7); this.vj += 0.7; await this.wait(0.45); this.at.end = 1; this.jig = 0.10; this.vj = 0; this.door.k = 1; thud(1.2); rumble(0.5, 0.3, 160); this.cut("end"); L.put(-0.30, -2.62, PI); L.pose("push", 0); L.f.feel("doubt"); L.f.look(new V3(-0.4, 3.2, -3.4)); this.door.on = true; this.door.wait = 1.1; K.f.look(this.couch); K.pose("desk", 0);
        M.f.obj.visible = true; M.put(1.15, 2.6, PI); M.f.look(L.f.B.head); const come = M.go([[1.05, -1.4], [0.80, -2.70]], 1.25, -0.75); await this.dinged(); L.f.look(M.f.B.head); await come;
        this.door.on = false; this.cut("parts"); M.f.act("puffs"); L.f.feel("calm"); await this.wait(0.7); const said = this.say("inparts"); await this.wait(2.3); M.pose("leg", 0.4); M.f.feel("shows"); await said; this.cut("asks"); L.f.look(M.f.B.head); L.f.feel({ wide: 0.45, browL: 0.45, browR: 0.45, blinks: 1 }); await this.say("howlongparts");
        // past it, his stomach in; then he stands there and turns round
        this.cut("april"); M.f.feel("friendly"); M.pose("squeeze", 0.35); M.put(0.52, -3.35, PI - 0.0); await M.go([[0.46, -4.35], [0.32, -5.25]], 0.95); M.pose("stand", 0.4); M.turn = 0.06; this.nudged = true; await this.wait(0.55); M.f.look(L.f.B.head); M.pose("april", 0.35); M.f.feel("april"); await this.wait(0.15);
        const a = this.say("inapril"); await this.wait(1.25); this.door.to = 0; this.door.t = 0; tone(140, 0.7, "triangle", 0.03, 120); await a; await this.when(() => this.door.k < 0.02, 3); this.cut("shut"); L.f.look(null); M.f.obj.visible = false; this.rides = { t: 0.45 }; bell(); await this.wait(1.7);
        // Kaminer: the couch, the clock
        this.cut("looks"); K.pose("desk", 0.2); K.f.feel("looks"); K.f.look(this.couch); await this.wait(1.35); K.f.feel("exact"); K.f.look(this.dial); await this.wait(1.25); K.f.look(L.f.B.head); K.f.feel("seen"); K.pose("come", 0.35); await this.say("comehere");
        this.cut("come"); L.f.look(K.f.B.head); this.lets = true; L.pose("stand", 0.5); K.pose("stand", 0.3); K.go([[3.05, -2.6], [2.6, -1.1], [-1.4, 0.1]], 1.25); await this.wait(1.0); L.go([[0.2, -1.7], [-1.6, -0.3]], 1.25); await this.wait(1.5); this.end();
    }
    async shoves() { this.pushed++; const z = this.at.z, z1 = z - C.push, L = this.L; scrape(0.42); rumble(0.3, 0.2, 90); await this.Z.over(0.42, k => { this.at.z = lerp(z, z1, k); L.z = this.near() + 0.62 - 0.03 * Math.sin(k * PI); }); this.vj += 0.55; thud(0.8); this.door.wait = 0.15; await this.wait(0.2); }
    /** until the doors have closed on it once more */
    async dinged() { const n = this.dings; this.door.on = true; await this.when(() => this.dings > n && this.door.k > 0.93, 6); }
    // ── the doors ──
    every(dt) {
        const D = this.door, lies = !this.at.end, least = this.nudged ? 0 : lies ? C.hz / LEAF : (C.hz - C.x) / LEAF - 0.02;
        if (D.on) { if (D.to === 1 && D.k > 0.98) { D.wait -= dt; if (D.wait <= 0) { D.to = 0; tone(140, 0.6, "triangle", 0.03, 120); } } }
        const v = D.to ? 2.4 : 1.05; D.k = D.to ? Math.min(1, D.k + v * dt) : Math.max(least, D.k - v * dt * (0.35 + 0.65 * cl((D.k - least) * 5 + (least ? 0.4 : 0.2)))); this.cab.open(D.k);
        if (!D.to && least && D.k <= least + 1e-4) { D.to = 1; D.wait = T.tries; this.dings++; this.vj += (this.dings % 2 ? 1 : -1) * 0.38; bell(); thud(0.35); if (this.shot !== "hears") this.K.f.feel("hears"); }
        this.vj += (-this.jig * 160 - this.vj * 9) * dt; this.jig += this.vj * dt; const A = this.at; if (this.nudged) { A.foot += (C.out - A.foot) * tau(dt, 7); A.tilt += (C.less - A.tilt) * tau(dt, 7); } this.lays();
        // her hands on it: lying, on its arm; standing, on its back and its seat
        const L = this.L; if (this.lets) { L.hand = L.hand2 = null; } else if (lies) { const z = this.near() + 0.015; L.hand = { x: 0.27, y: 0.78, z, w: 0.9, left: false }; L.hand2 = { x: -0.07, y: 0.78, z, w: 0.9, left: true }; }
        // where he is
        if (this.rides) { const r = this.rides; r.t += dt; const f = Math.min(6, 1 + Math.floor(r.t / 0.85)); this.cab.num(f < 2 ? "L" : String(f), f < 6 ? 1 : 0); }
    }
    late() { const L = this.L; if (!this.lets && this.at.end) L.z = -2.62 + this.jig * 0.5; }
    leaves() { this.velvet.dispose(); }
}
void DESK; void CLOCK; void soft;
