// features/athome/roll.js — THE ROLL (season 2, chapter 7; docs/next/home/cold.md 7.4, 1): a lid in a roof goes up, a lady stands there to her waist with a baker's peel, and on it lies a roll, for whoever comes past. Lulu takes it in passing and eats it while she runs. Nobody presses anything, and nobody says a word.
//     const t = new Treat({ mesh, gray, set, low })     t.begin()     every frame: t.update(dt, slide)
// It's always the roof she's coming to: the lid opens when that's certain. Whoever lands somewhere else after all is offered it again, a few roofs on. The peel is as long as it has to be.
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import { hand } from "../fivemin/upstairs.js";
import { shape } from "./slideshape.js";
import { topY } from "../fivemin/footrun.js";
import { tone, noise } from "./sound.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** from: seconds after she has set off · again: so long after one she didn't get · bites: when, after she has it; the last one is all of it · ahead: how far away the roof may be */
const TR = { from: 8, again: 1, bites: [1.0, 2.1, 3.2], ahead: [4.2, 15], in: 0.95 };
export class Treat {
    constructor({ mesh, gray, set, low }) {
        const p = this.p = PP.guest(8, { a: "#B4685A", d: "#EFE3CB", hair: "#8A5A34" }).wear({ pearls: false }), k = this.k = p.obj.scale.y; void gray; p.obj.traverse(q => { if (q.isMesh) { q.frustumCulled = false; if (low) q.castShadow = false; } }); set.add(p.obj); this.arm = 1;
        const P0 = p.def.poses; p.def = { ...p.def, poses: { ...P0, peel: { ...P0.stand, spine: [0.10, 0, 0], live: S => { const g = this.arm; S.chest = [0.08, 0.30 * g, 0]; S.head = [0.02, 0.35 * g, 0]; const near = hand(k, g, [0.20, 1.06, 0.34], [1, -0.6, -0.3], [0.1, 0.1, 0.9], [0, -0.9, 0.3], { g: 0.95, th: 0.9 }), far = hand(k, -g, [0.10, 1.00, 0.22], [1, -0.6, -0.3], [-0.5, 0.1, 0.8], [0, -0.9, 0.3], { g: 0.95, th: 0.9 }); S[g > 0 ? "L" : "R"] = near; S[g > 0 ? "R" : "L"] = far; } } } }; p.pose("peel", 0); p.feel("content");
        this.lid = mesh(shape([[0, -0.03, 0, 1.18, 0.06, 1.1, "#4E4038"], [0, 0, -0.56, 1.24, 0.10, 0.08, "#8A6A4E"], [0, 0, 0.56, 1.24, 0.10, 0.08, "#8A6A4E"], [0.6, 0, 0, 0.08, 0.10, 1.1, "#8A6A4E"], [-0.6, 0, 0, 0.08, 0.10, 1.1, "#8A6A4E"]])); this.flap = mesh(shape([[0, 0, 0, 1.2, 1.1, 0.07, "#8FA39A"], [0, 0.45, 0.05, 1.05, 0.08, 0.04, "#6E8078"], [0, 0.85, 0.05, 1.05, 0.08, 0.04, "#6E8078"]]));
        this.rod = mesh(shape([[0.5, -0.018, 0, 1, 0.036, 0.036, "#B98552"]])); this.blade = mesh(shape([[0, -0.012, 0, 0.44, 0.024, 0.34, "#D3A56C"], [-0.22, -0.02, 0, 0.12, 0.04, 0.09, "#B98552"]]));
        this.roll = mesh(shape([["o", 0, 0.06, 0, 0.115, "#D9923E", 1.1], ["o", 0.08, 0.055, 0.01, 0.085, "#C97F30", 1.1], ["o", -0.08, 0.055, -0.01, 0.085, "#C97F30", 1.1], [0, 0.155, 0, 0.17, 0.018, 0.03, "#F2D29A", 1.2], [0.01, 0.145, 0.055, 0.14, 0.018, 0.025, "#F2D29A", 1.2]])); this.parts = [p.obj, this.lid, this.flap, this.rod, this.blade]; this.begin();
    }
    begin() { this.at = null; this.age = 0; this.up = 0; this.next = TR.from; this.has = 0; this.done = false; this.got = 0; for (const o of [...this.parts, this.roll]) o.visible = false; }
    /** which roof: the one that's next, if there's room at its outer edge and she's still far enough away */
    picks(N) { const r = N.run, T = r.on || r.from; if (!T || !T.line) return; const q = r.ahead().find(o => o.T.line && o.s < 1.2); if (!q) return; const h = q.T, o = h.line.s ? 1 : -1, d = h.w - r.w; if (d < TR.ahead[0] || d > TR.ahead[1] || h.what || (h.bumps || []).some(b => b.x * o > 0)) return; h.what = "roll"; h.keep = 1.35; this.at = h; this.o = o; this.arm = o; this.age = 0; this.took = 0; noise(0.10, 0.10, 500); tone(140, 0.12, "triangle", 0.08, 220); }
    update(dt, N) {
        const r = N.run, L = N.L; if (!this.done && !this.at && N.time > this.next) this.picks(N); const h = this.at; if (h) {
            this.age += dt; const x = h.x + this.o * (h.hw - 0.72), y = topY(h, h.w), w = h.w + TR.in, d = w - r.w, k = ease((this.age - 0.12) / 0.4) * (this.took || d < -0.6 ? 1 - ease((this.late = (this.late || 0) + dt) / 0.6) : 1); if (!(this.took || d < -0.6)) this.late = 0; for (const o of this.parts) o.visible = true; this.lid.position.set(x, y + 0.02, -w); this.flap.position.set(x, y + 0.06, -w - 0.56); this.flap.rotation.x = -lerp(1.5, 0.12, ease(this.age / 0.3)) * (k < 1 && this.late ? 0.3 + 0.7 * k : 1); if (this.late && k < 0.02) { this.flap.rotation.x = -1.5; this.p.obj.visible = false; }
            const p = this.p; p.obj.position.set(x + this.o * 0.10, y - 0.62 - 1.35 * (1 - k), -w - 0.10); p.obj.rotation.y = -this.o * 1.05; const reach = clamp(Math.abs(x - r.x) - 0.55, 0.35, 3.6) * ease((this.age - 0.35) / 0.45) * k, tip = [x - this.o * (0.30 + reach), y + 0.98 - 1.2 * (1 - k), -w + 0.12]; p.look(d < 7 ? L.B.head.getWorldPosition(this.v || (this.v = new V())) : null); p.update(dt, {});
            this.rod.visible = this.blade.visible = k > 0.05; const back = 0.65; this.rod.position.set(x + this.o * back, tip[1] - 0.04, tip[2]); this.rod.scale.x = (0.30 + back + reach) * -this.o; this.blade.position.set(tip[0], tip[1] - 0.03, tip[2]); this.blade.rotation.y = this.o > 0 ? Math.PI : 0;
            if (!this.took && !this.done) { this.roll.visible = k > 0.05; this.roll.scale.setScalar(1.25); this.roll.position.set(tip[0], tip[1], tip[2]); if (d < 2.6 && Math.abs(r.x - x) < 5) { L.hand = { x: tip[0], y: tip[1] + 0.08, z: tip[2], w: ease((2.6 - d) / 1.8), left: this.o < 0 }; L.reachOut(); } if (d < 0.55 && d > -0.6 && Math.abs(r.x - x) < 4.4 && r.y < y + 1.6) { this.took = 1; this.done = true; this.has = 1e-6; this.side = this.o < 0 ? "handL" : "handR"; this.got = N.time; tone(523, 0.10, "triangle", 0.07); tone(784, 0.16, "triangle", 0.06, 0, 0.07); } }
            if (this.late > 0.75 && d < -2) { if (!this.done) this.next = N.time + TR.again; for (const o of this.parts) o.visible = false; if (!this.done) this.roll.visible = false; this.at = null; this.late = 0; }
        }
        if (this.has) {          // (in her hand; to her mouth, three times, and then it's gone)
            this.has += dt; const t = this.has, n = TR.bites.findIndex(b => t < b), b = n < 0 ? null : TR.bites[n], l = this.side === "handL", W = L.world()[this.side], K = L.obj.scale.y; if (b === null) { this.has = 0; this.roll.visible = false; return; } const q = ease((t - b + 0.42) / 0.36), was = n > 0 ? 1 - ease((t - TR.bites[n - 1]) / 0.35) : 0, w = Math.max(q, was); if (w > 0.02) { const H = L.B.head.getWorldPosition(this.v || (this.v = new V())), a = L.obj.rotation.y, s = Math.sin(a), c = Math.cos(a), sx = l ? 0.05 : -0.05; L.hand = { x: H.x + s * 0.17 + c * sx, y: H.y - 0.02, z: H.z + c * 0.17 - s * sx, w, left: l }; L.reachOut(); }
            const g = this.g || (this.g = new V()); g.set(0, -0.06, 0.03).applyQuaternion(W.q).add(W.p).multiplyScalar(K); L.obj.localToWorld(g.divideScalar(K)); this.roll.visible = true; this.roll.position.copy(g); this.roll.position.y -= 0.05; this.roll.scale.setScalar(1.25 - 0.32 * n); if (t + dt >= b && t < b) { noise(0.05, 0.10, 1800); noise(0.04, 0.08, 1300, 0.08); for (let i = 0; i < 5; i++) N.fx.emit(g.x, g.y + 0.05, g.z, Math.random() * 1.4 - 0.7, 0.8 + Math.random(), 1 + Math.random(), 0.025, 0.4, "#E8B468", 8); }
        }
    }
    free() { this.p.obj.removeFromParent(); }
}
