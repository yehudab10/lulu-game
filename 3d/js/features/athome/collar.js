// features/athome/collar.js — THE LAST YARDS (season 2, chapter 7; docs/next/home/cold.md 7.4): they're the steepest. She slips: on the spot, on her knees, on her stomach; a hedge comes past, she grabs it, the hedge slides, too. ✋ Her hand. And stops: something's got her by the collar.
//     const c = new Collar(slide, { mesh, gray, R, low })     c.begin()     c.shows(near, back): Ima herself (or, far away, slideshape.js › sketch())     c.starts(); then every frame: c.update(dt, tap), c.cam(camera, dt, wide), until c.over
// SLOW FRAMES HERE (about 200 ms, every fifth, on a test machine at a sixth of the speed): looked into 2026-12-31. It isn't this scene's code (1 to 12 ms a frame) and nothing is made at that moment: without a graphics chip the browser draws with the processor, and waits for five frames' drawing at once. The picture costs 23 ms there while she runs, 31 here, 33 looking back; no one thing in it stands out.
// IMA WALKS. She doesn't hurry and she doesn't look at the ground; everything goes round her. She takes the next step, and the next.
// IF NOTHING: Lulu puts her hand out by herself, a moment later. Nobody can slide away from here.
import "./coldlines.js";
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import * as talk from "../fivemin/talk.js";
import * as HUD from "../../hud.js";
import { glyph, rumble } from "../../input.js";
import { promptAt } from "../fivemin/night.js";
import { hear } from "./voices.js";
import { shape } from "./slideshape.js";
import { pot } from "./lobbythings.js";
import { tone, noise } from "./sound.js";
const V = THREE.Vector3, PI = Math.PI, RAD = PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** Seconds after she has slipped: on her knees, on her stomach, the hedge is there, she's holding on to it, her hand's asked for · walk: Ima, m/s · arm: from so far away she has got her · alone: so long after Ima's there Lulu does it by herself · after the grab: up on her feet, the line, how long one sees the two of them */
export const CO = { knees: 0.95, down: 1.75, hedge: 2.5, holds: 2.95, asks: 3.5, walk: 1.45, arm: 1.12, alone: 2.4, up: 0.55, says: 1.7, two: 3.4, v: [0, -0.9, -0.55] };
export const needCollar = () => { hear("7.4"); return PP.ready("ima"); };
export class Collar {
    constructor(N, { mesh, gray, R, low }) {
        this.N = N; void gray; const I = this.I = PP.ima(); I.obj.rotation.order = "YXZ"; I.wear({ towel: false }); N.set.add(I.obj); I.obj.visible = false; I.obj.traverse(q => { if (q.isMesh) { q.frustumCulled = false; if (low) q.castShadow = false; } });
        const S0 = I.def.poses.stand, ARM = { h: [0.205, 0.985, 0.225], e: [1, -0.6, -0.5], f: [-0.93, -0.05, 0.36], p: [-0.25, 0.30, -0.92], g: 0.30, th: 0.2 }; Object.assign(I.def.poses, { potarm: { ...S0, L: ARM }, potbend: { ...S0, L: ARM, stiff: true, live: S => { const k = this.bend || 0; S.hips = [0, -0.26 * k, -0.12 * k]; S.turn = [0.34 * k, 0.20 * k, 0]; S.spine = [0.05 + 0.22 * k, 0, 0]; S.chest = [0.06 + 0.14 * k, 0, 0]; S.head = [-0.05 - 0.25 * k, 0, 0]; S.L = { ...ARM, h: [0.205 + 0.12 * k, 0.985 - 0.20 * k, 0.225 + 0.10 * k] }; S.fL = [0.10, 0, 0.10 * k, 0.16, 0]; S.fR = [-0.10, 0, -0.10 * k, -0.16, 0]; } } }); I.pose("potarm", 0); I.feel("calm");
        const p = this.p = pot(x => R.own(x)); p.traverse(q => { if (q.isMesh) q.frustumCulled = false; }); p.scale.setScalar(1.15); I.obj.add(p);
        this.hedge = mesh(shape([[0, 0, 0, 0.66, 0.75, 1.5, "#66785C"], ...[[-0.2, 0.75, 0.5, 0.24], [0.2, 0.72, 0.3, 0.26], [-0.1, 0.80, -0.1, 0.27], [0.18, 0.74, -0.5, 0.25], [-0.2, 0.72, -0.55, 0.22]].map(([x, y, z, r]) => ["o", x, y, z, r, "#7C9068"]), [0, -0.04, 0, 0.8, 0.10, 1.65, "#4F4238"]])); this.hedge.visible = false;
        const P0 = N.L.def.poses; Object.assign(P0, {
            athomeKnees: { ...P0.stand, stiff: true, live: S => { S.hips = [0, -0.40, -0.10]; S.turn = [0.55, 0, 0]; S.spine = [0.22, 0, 0]; S.chest = [0.15, 0, 0]; S.head = [-0.62, 0, 0]; S.fL = [0.10, 0.05, -0.42, 0.1, 0.9]; S.fR = [-0.10, 0.05, -0.30, -0.1, 0.9]; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * 0.22, 0.20 + 0.05 * Math.sin((this.k || 0) * 13 + g), 0.50], e: [g, 0.3, -0.5], g: 0.05 }; } },
            // (her own meters, lying: up is ahead. One hand has the hedge, the other one goes on, as far as it can)
            athomeSlides: { ...P0.stand, stiff: true, live: S => { const t = this.k || 0, h = this.hold || 0, o = this.out || 0; S.turn = [0, 0, 0]; S.spine = [-0.12, 0, 0]; S.chest = [-0.14, 0, 0]; S.head = [-0.85, 0, 0]; const kick = (1 - o) * 0.10; S.fL = [0.09, 0.08 + kick * Math.max(0, Math.sin(t * 8)), -0.08, 0, 0.5]; S.fR = [-0.09, 0.08 + kick * Math.max(0, -Math.sin(t * 8)), -0.04, 0, 0.5]; const w = this.side || 1, a = { h: [w * lerp(0.24, 0.42, h), lerp(1.62 + 0.10 * Math.sin(t * 9), 1.72, h), lerp(0.10, 0.34, h)], e: [w, -0.2, -0.2], g: lerp(0.1, 0.9, h) }, b = { h: [-w * lerp(0.24, 0.10, o), lerp(1.62 - 0.10 * Math.sin(t * 9), 1.93, o), lerp(0.10, 0.30, o)], e: [-w, -0.2, -0.2], f: [0, 0.92, 0.2 + 0.2 * o], g: 0.05 }; S[w > 0 ? "L" : "R"] = a; S[w > 0 ? "R" : "L"] = b; } },
            // (held up by her collar: on her toes, her shoulders by her ears)
            athomeHeld: { ...P0.stand, stiff: true, live: S => { const t = this.k3 || 0, q = 0.03 * Math.sin(t * 5) * Math.exp(-t * 0.6); S.turn = [0.03, 0, q]; S.spine = [-0.03, 0, 0]; S.chest = [-0.05, 0, 0]; S.neck = [0.10, 0, 0]; S.head = [0.02, this.gaze || 0, 0.06]; S.fL = [0.065, 0.02, 0.03, 0.05, 0.35]; S.fR = [-0.065, 0.03, -0.02, -0.05, 0.42]; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * 0.34, 0.90, 0.05], e: [g * 0.6, 0.1, -1], g: 0.10 }; } },
        });
        this.sign = { hit: false };          // (a finger right on the ✋ itself: night.js)
        this.begin();
    }
    begin() { this.on = false; this.over = false; this.back = false; this.k = 0; this.k3 = 0; this.hold = this.out = this.bend = 0; this.phase = ""; this.hedge.visible = false; this.loud = 1; this.wait = 0; this.said = false; this.out_ = this.freeH = this.asks = false; this.ot = this.t2 = 0; this.cur = ""; this.I.hand = null; this.lie = 0; this.tapped = false; this.walks = 0; this.gaze = 0; HUD.prompt(""); }
    get feet() { return this.N.run.w - 0.3; }
    fov(w) { return this.back ? (w ? 44 : 60) : w ? 46 : 62; }
    /** near: she's here herself. She stands in the middle of the road; the stones go by under her feet, and she takes the next step */
    shows(near, back) { const I = this.I.obj; I.visible = near && (this.on || !back); if (!this.on && near) { I.position.set(0, 0, -this.N.postW); I.rotation.y = 0; this.I.update(1 / 60, { walk: this.N.mean }); this.potAt(); } }
    potAt() { const k = this.bend || 0, s = 1 / this.I.obj.scale.y; this.p.position.set((0.17 + 0.12 * k) * s, (0.88 - 0.20 * k) * s, (0.25 + 0.10 * k) * s); this.p.rotation.set(0.10 * k, 0, 0); }          // (it stays level, whatever she does)
    starts() { const N = this.N; this.on = true; this.k = 0; this.phase = "slips"; this.w = N.postW; this.side = -1; this.x0 = N.run.x; N.L.pose("stand", 0.12); this.cy = N.cam.position.clone(); this.co = 0; noise(0.25, 0.14, 900); tone(300, 0.25, "sine", 0.10, 150); rumble(0.3, 0.5, 220); this.hw = N.run.w + 13; }
    update(dt, tap) {
        const N = this.N, r = N.run, L = N.L, I = this.I; this.k += dt; const k = this.k, p = (t, f) => { if (k >= t && k - dt < t) f(); }; r.x += (-0.12 - r.x) * (1 - Math.exp(-dt * 2.5)); talk.tick(dt);
        p(CO.knees, () => { L.pose("athomeKnees", 0.20); noise(0.18, 0.18, 380); tone(110, 0.2, "sine", 0.2, 60); rumble(0.5, 0.2, 140); }); p(CO.down, () => { L.pose("athomeSlides", 0.24); noise(0.6, 0.11, 800); tone(220, 0.5, "sine", 0.07, 110); rumble(0.4, 0.3, 300); });
        const got = this.phase === "got", v = got ? 0 : k < CO.knees ? CO.v[0] : k < CO.down ? CO.v[1] : CO.v[2] - 0.3 * Math.exp(-(k - CO.down) * 2); r.w += v * dt; r.y = 0;
        // the hedge comes past, she has it, and it slides, too; when she lets go of it, it goes on alone
        const hx = r.x + this.side * 0.72; if (!this.freeH) { const q = ease((k - 1.3) / (CO.hedge - 1.3)); this.hedge.visible = k > 1.2; this.hedge.position.set(lerp(-2.6, hx, q), 0, -(r.w + lerp(11, 1.45, q))); this.hedge.rotation.y = lerp(-0.5, -0.06, q) + 0.03 * Math.sin(k * 4); } else { this.hedge.position.z += (N.mean + 1.2) * dt; this.hedge.rotation.y -= dt * 0.5; this.hedge.position.x -= dt * 0.35; if (this.hedge.position.z > -r.w + 7) this.hedge.visible = false; }
        if (!this.freeH && k > CO.hedge) this.hold = ease((k - CO.hedge) / (CO.holds - CO.hedge)); p(CO.holds, () => { noise(0.20, 0.13, 2200); rumble(0.3, 0.3, 120); }); if (k > CO.holds && !this.freeH && Math.floor(k * 2.2) !== Math.floor((k - dt) * 2.2)) noise(0.12, 0.05, 1600);
        // Ima
        const gap = this.w - r.w; if (!got && gap > CO.arm) { this.w -= Math.min(gap - CO.arm, CO.walk * (gap > 3.2 ? 1.25 : 1) * dt); this.walks = CO.walk; } else this.walks = got ? 0 : N.mean * 0.4;
        if (!got && k > CO.asks) { this.asks = !this.out_; if ((tap || this.sign.hit) && this.asks) this.goes(); this.sign.hit = false; if (gap <= CO.arm + 0.05) this.wait += dt; if (this.wait > CO.alone && this.asks) this.goes(); if (this.out_) { this.out = ease((this.ot += dt) / 0.35); if (gap <= CO.arm + 0.05 && this.ot > 0.4) this.grab(); } else if (gap < 2.2) this.bend = 0; }
        if (got) {
            this.k3 += dt; const t = this.k3; if (t > CO.up) this.w += (r.w + 0.62 - this.w) * (1 - Math.exp(-dt * 3.5)); this.hold *= Math.exp(-dt * 8); this.loud = lerp(0.12, 0.42, ease((t - 1) / 3)); if (t >= CO.up && t - dt < CO.up) { L.pose("athomeHeld", 0.42); tone(180, 0.35, "sine", 0.08, 330); } this.bend = 1 - ease((t - CO.up) / 0.7); if (!this.said && t > CO.says) { this.said = true; void talk.say("nojacket", 0.1); } if (this.said && !this.back && t > CO.says + 1.5 && !talk.speaking()) { this.back = true; this.t2 = 0; }
            if (this.back) { this.t2 += dt; this.gaze = lerp(0.55, 0, ease((this.t2 - 1.1) / 0.7)); if (this.t2 > CO.two) this.over = true; }
        } else this.bend = 0;
        this.poses(dt); this.hand_();
    }
    goes() { this.out_ = true; this.ot = 0; this.asks = false; this.freeH = true; this.hold = 0; HUD.prompt(""); noise(0.12, 0.07, 1200); tone(330, 0.2, "sine", 0.07, 520); }
    grab() { this.phase = "got"; this.k3 = 0; this.wait = 0; this.I.pose("potbend", 0.16); this.N.L.feel("gasp"); tone(92, 0.32, "sine", 0.42, 48); noise(0.10, 0.22, 420); rumble(0.9, 0.5, 200); this.bend = 1; }
    poses(dt) {
        const N = this.N, r = N.run, L = N.L, I = this.I, t = this.k3, got = this.phase === "got", o = L.obj; const lie = got ? 1 - ease((t - CO.up) / 0.5) : ease((this.k - CO.down) / 0.28); this.lie = lie; o.rotation.set(lie * 1.40, PI, 0, "YXZ"); o.position.set(r.x, lie * 0.13 + (got && lie < 1 ? 0.05 * (1 - lie) : 0), -r.w + lie * 0.85); if (this.back) { o.rotation.y = 0.10 + PI; o.position.set(0.24, 0.04, -this.feet); }
        L.update(dt, { walk: this.k < CO.knees ? 8.5 : 0, mood: this.back ? (this.t2 > 1.5 ? "fed" : "doubt") : got ? "surprised" : "gasp" }); N.spot.visible = !lie; N.spot.position.set(o.position.x, 0.03, o.position.z);
        const i = I.obj; if (this.back) { i.position.set(-0.36, 0, -this.feet + 0.02); i.rotation.y = PI - 0.16; } else { i.position.x += ((got || this.w - r.w < 3 ? 0.50 : 0) - i.position.x) * (1 - Math.exp(-dt * 3)); i.position.z = -this.w; i.position.y = 0; i.rotation.y = got ? -0.12 : 0; }
        // her hand has the collar: from behind, where it is
        const H = L.B.head.getWorldPosition(this.v || (this.v = new V())), c = this.c || (this.c = new V()); if (got) { const q = L.obj; c.set(0, 0, -1).applyQuaternion(q.quaternion); c.multiplyScalar(0.07); c.add(H); c.y -= lerp(0.06, 0.02, lie); c.x += 0.06 * (1 - lie); c.z += lie * 0.13; I.hand = { x: c.x, y: c.y, z: c.z, w: ease(t / 0.12), left: false }; } else if (this.out_ && this.w - r.w < 1.6) I.hand = null; else I.hand = null;
        if (!got && this.cur !== "potarm") { I.pose("potarm", 0.2); this.cur = "potarm"; } if (got) this.cur = "potbend"; I.look(H); I.update(dt, { walk: got ? 0 : this.walks, talk: talk.speaking() === "ima" }); this.potAt();
    }
    /** ✋ beside the two of them, on the side of the hand she puts out: between them it lay on her back */
    hand_() { if (!this.asks) { if (promptAt.q === this.sign) promptAt.q = null; return void (this.shown && (HUD.prompt(""), this.shown = false)); } this.shown = true; promptAt.q = this.sign; const o = this.N.L.obj, v = this.hv || (this.hv = new V()); v.set(o.position.x - this.side * (innerHeight < innerWidth ? 1.25 : 0.95), 0.75, o.position.z - 1.5); promptAt(glyph("interact"), v, this.N.cam, 0); }
    /** Behind her, low: over her one sees Ima coming. Then from above, both of them, and behind them all of it, down to the edge */
    cam(C, dt, w) {
        const N = this.N, r = N.run, got = this.phase === "got", A = N.A || (N.A = new V()), to = this.to || (this.to = new V()); if (this.back) { const z = -this.feet, d = w ? 2.5 : 3.0, s = 0.06 * ease(this.t2 / 3.4); C.position.set(-0.06, (w ? 1.55 : 1.85) + s, z - d - s * 3); A.set(-0.06, w ? 1.45 : 1.25, z + 4); C.up.set(0, 1, 0); C.lookAt(A); return; }
        const q = got ? ease((this.k3 - 0.1) / 1.3) : 0, near = ease(this.k / 1.6); to.set(lerp(lerp(r.x * 0.8, 0.10, near), w ? 0.95 : 0.62, q), lerp(lerp(3.3, w ? 1.75 : 2.15, near), w ? 1.45 : 1.55, q), -r.w + lerp(lerp(6.4, w ? 4.3 : 4.6, near), w ? 2.9 : 3.0, q)); this.co = Math.min(1, this.co + dt / 0.9); C.position.lerpVectors(this.cy, to, ease(this.co)); A.set(lerp(lerp(r.x * 0.8, 0.0, near), 0.18, q), lerp(0.9, lerp(w ? 0.75 : 0.72, 1.12, q), near), -r.w - lerp(lerp(7, 2.2, near), 0.45, q)); C.up.set(0, 1, 0); C.lookAt(A);
    }
    free() { if (promptAt.q === this.sign) promptAt.q = null; HUD.prompt(""); talk.hush(); this.I.obj.removeFromParent(); if (this.I.free) this.I.free(); }
}
