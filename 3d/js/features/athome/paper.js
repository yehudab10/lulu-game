// features/athome/paper.js — A BLUE PAPER (season 2, 1.2; docs/next/home/key.md): the next morning, the curb in front of her mother's. Nine cars, an orange ticket on every windshield, and under the wiper of hers a blue paper. One pulls it out.
// It fills the picture; Ima has read it over her shoulder. Then the boxes are on the car, Ima hands in a pot, and upstairs somebody jumps on the wrong bed. If nobody pulls, the wind does, and it lands on Lulu's face.
//     const N = await open({ end() {} })   N.update(dt, P)   N.free()   N.phase: "curb" → "fill" (or "wind" → "fill") → "read" → "pot" → "upstairs"
import * as THREE from "three";
import { ensureModels } from "../../models.js";
import { input, rumble } from "../../input.js";
import * as F from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import { fuse } from "../fivemin/props.js";
import * as talk from "../fivemin/talk.js";
import { Still, isWide } from "./still.js";
import { Hand } from "./hand.js";
import { curb, NEED, CAR, STEPS, BIG } from "./paperset.js";
import * as EARS from "./lampears.js";
import "./lines.js";
const V = THREE.Vector3, PI = Math.PI, sin = Math.sin, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), soft = (dt, r) => 1 - Math.exp(-dt * r), Q = THREE.Quaternion;
/** says: when Dina says what she sees · alone: how long nobody touches it before the wind has it · give: how far one has to pull (meters on the glass) · holds: how much of the pull the blade keeps back · reads: how long it fills the picture (a touch: sooner, but not before `least`) */
export const PAPER = { says: 1.7, alone: 9.5, give: 0.13, holds: 0.55, reads: 4.4, least: 1.5 };
/** Where the lens stands, what it looks at, how wide (upright | sideways) */
const SHOTS = {
    curb: [[-2.52, 2.85, 3.95, -2.58, 1.17, -3.0, 63], [-2.75, 2.50, 3.35, -2.70, 1.00, -3.0, 46]],
    read: [[-1.95, 1.75, 5.70, -2.12, 1.32, 2.6, 48], [-1.75, 1.70, 5.30, -2.10, 1.30, 2.6, 34]],
    pot: [[1.25, 2.85, 3.10, -2.36, 1.20, -0.42, 52], [1.10, 2.70, 2.90, -2.35, 1.36, -0.40, 37]],
    seat: [[-3.55, 2.95, 1.35, -2.22, 1.16, -0.42, 40], [-3.40, 2.75, 1.25, -2.05, 1.52, -0.42, 39]],
    upstairs: [[1.5, 2.3, -1.5, -8.5, 4.55, -4.55, 28], [1.5, 2.3, -1.5, -8.5, 4.62, -4.55, 18]],
};
export async function open(o = {}) { await Promise.all([ensureModels(NEED), F.luluReady()]); return new Paper(o); }
export class Paper {
    constructor(o) {
        Object.assign(this, { o, t: 0, pt: 0, phase: "curb", pulled: 0, up: 0, gone: false, said: {}, wind: 0, touched: false, d: new V(), v: new V() }); this.ears = EARS.street(); const S = this.S = curb(), set = this.set = S.set, me = this; set.camera.near = 0.06; set.camera.updateProjectionMatrix();
        // ── Dina, with a toothbrush ──
        const d = this.dina = F.dina(); if (d.own) set.own(d.own); set.add(d.obj); d.obj.position.set(STEPS[0], 0.23, STEPS[1]); d.obj.rotation.y = 0.55; const P0 = d.def.poses; if (!P0.brush) P0.brush = { ...P0.stand, live(S, t, p) { const a = p.brush_ ?? 1; S.R = { in: "head", h: [-0.135 + 0.016 * sin(t * 17) * a, 1.005, 0.235], e: [-1, -0.7, 0], f: [0.72, 0.30, -0.45], p: [0.35, 0.35, -0.80], g: 0.85, ix: 0.8, th: 0.7 }; S.head[2] += 0.02 * sin(t * 8.5) * a; S.L = { h: [0.205, 0.600, 0.030], e: [0.7, 0, -1], g: 0.22, free: true }; } }; d.pose("brush", 0);
        { const g = new THREE.Group(), a = new THREE.Mesh(set.own(new THREE.CapsuleGeometry(0.0065, 0.15, 4, 8).rotateZ(PI / 2)), set.own(new THREE.MeshStandardMaterial({ color: "#35b6a6", roughness: 0.4 }))), b = new THREE.Mesh(set.own(new THREE.SphereGeometry(0.017, 10, 8)), set.own(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 }))); a.position.x = -0.085; b.scale.set(1.3, 0.8, 0.8); g.add(a, b); g.position.set(-0.012, 0.068, 0.165); g.rotation.set(0, 0.45, 0.10); d.B.head.add(g); this.brush = g; }
        // ── Lulu and Ima wait outside the picture until it's about them ──
        const L = this.L = F.lulu(); set.add(L.obj); L.obj.visible = false; const m = this.ima = PP.ima(); if (m.own) set.own(m.own); set.add(m.obj); m.obj.visible = false; this.hand = new Hand({ size: 1.0, sleeve: 1.3 }); set.add(this.hand.g); this.hand.g.visible = false; this.hk = 0;
        // ── what one can take hold of: the paper (and, because it's what people do, the tickets: they stay) ──
        const st = this.still = new Still({ camera: set.camera, scene: set.scene, stops: [0], keep: true, mute: true, on: {} }), B = r => new THREE.Box3(new V(-r, -r, -r), new V(r, r, r)); Object.defineProperty(st, "marks", { get: () => [0] }); S.car.g.updateMatrixWorld(true); const at = S.car.glass.localToWorld(S.rest.p.clone()); this.T = st.add({ id: "paper", at: at.toArray(), obj: true, box: B(0.24), free: true, shy: -2, pull: { low: true, start: () => me.grab(), move: () => me.drag(), end: () => me.let(), tap: () => me.take() } });
        const t0 = S.car.glass.localToWorld(S.mine.position.clone()); st.add({ id: "ticket", at: t0.toArray(), obj: true, box: B(0.12), free: true, pull: { low: true, start: () => { me.touched = true; me.flick = 1; me.ears.play("curb-off", { vol: 0.35, rate: 1.5, secs: 0.12 }); }, tap() { } } });
        this.fall = new V(); this.shot("curb"); this.update(0.001, null);
    }
    shot(n) { this.sh = n; const w = isWide(), q = SHOTS[n][w ? 1 : 0], c = this.set.camera; c.position.set(q[0], q[1], q[2]); c.lookAt(q[3], q[4], q[5]); if (c.fov !== q[6]) { c.fov = q[6]; c.updateProjectionMatrix(); } c.updateMatrixWorld(true); }
    go(p) { this.phase = p; this.pt = 0; }
    say(id, after) { if (this.said[id]) return null; this.said[id] = true; return talk.say(id, after); }
    /** the finger on the glass, in the glass's own meters */
    onGlass() { const D = this.still.drag; if (!D) return null; this.still.floorOf({ clientX: D.x, clientY: D.y }); const g = this.S.car.glass, r = this.still.ray.ray, I = g.matrixWorld.clone().invert(), o = r.origin.clone().applyMatrix4(I), e = r.origin.clone().add(r.direction).applyMatrix4(I).sub(o); return Math.abs(e.z) < 1e-4 ? null : o.addScaledVector(e, -o.z / e.z); }
    grab() { if (this.phase !== "curb") return; this.touched = true; this.g0 = this.onGlass(); this.held = true; this.out = true; rumble(0.1, 0.3, 60); }
    drag() { if (!this.held || this.phase !== "curb") return; const p = this.onGlass(); if (!p) return; if (!this.g0) this.g0 = p; this.want = p.clone().sub(this.g0).setZ(0); if (this.want.length() * (1 - PAPER.holds) > PAPER.give) this.free_(); }
    let() { this.held = false; this.want = null; if (this.d.length() > PAPER.give * 0.45 && this.phase === "curb") this.free_(); }
    /** only touched, or a button: her hand does it */
    take() { if (this.phase !== "curb" || this.self) return; this.touched = true; this.out = true; this.self = 0.001; }
    /** out from under it */
    free_() { if (this.phase !== "curb") return; this.held = false; this.from = null; this.byHand = true; this.ears.play("curb-snap"); this.ears.play("curb-opens", { late: 0.24 }); rumble(0.5, 0.2, 110); this.go("fill"); }

    update(dt, P) {
        if (this.gone) return; const S = this.S, c = this.set.camera, L = this.L, m = this.ima, d = this.dina, k = S.letter; this.t += dt; this.pt += dt; const p = this.phase; this.still.update(dt, null); this.shot(this.sh); /* (every frame: turning the phone makes the still picture put its own lens back) */ S.update(dt, CAR.x, CAR.z);
        const use = P && (P.confirm || P.interact) || P && input.device !== "touch" && Math.hypot(input.moveX, input.moveY) > 0.5; if (use && p === "curb") this.take(); const tap = use && this.pt > 0.3 || this.still.drag && this.still.drag.t > this.still.t - 0.1;
        // ── a line, and whose it is ──
        if (p === "curb" && this.t > PAPER.says) this.say("yoursisblue"); const who = talk.speaking(); this.brush.visible = this.sh === "curb"; if (this.sh === "curb") { d.brush_ = who === "dina" ? 0.15 : 1; d.feel(who === "dina" ? "calm" : "doubt"); d.look(new V(-1.9, 1.2, 0.8)); d.update(dt, { talk: who === "dina" }); }
        if (p === "curb") { this.curb(dt); if (!this.touched && this.t > PAPER.alone) { this.go("wind"); S.car.glass.attach(k.g); } if (this.touched && !this.held && !this.self && this.pt > PAPER.alone + 7) this.go("wind"); }
        if (p === "wind") this.blown(dt); if (p === "fill") this.fills(dt, tap); if (p === "read") this.reads(dt); if (p === "pot") this.pot(dt); if (p === "upstairs") this.upstairs(dt); this.ears.update(dt, { wind: this.phase === "curb" ? (0.25 + 0.6 * (this.gustK || 0)) * (1 - 0.7 * clamp(this.d.length() / PAPER.give)) : 0, out: this.phase === "curb" ? this.d.length() : 0, brush: this.sh === "curb" && this.phase !== "fill" ? d.brush_ ?? 1 : 0 }); talk.tick(dt);
    }
    // ── under the wiper ──
    curb(dt) {
        const S = this.S, k = S.letter, q = k.g; if (this.self) { this.self += dt; this.want = new V(0.10, -0.6, 0).multiplyScalar(0.40 * ease((this.self - 0.28) / 0.45) * 1.3); if (this.self > 0.72) { this.self = 0; this.free_(); } } const w = this.want && (this.held || this.self) ? this.want.clone().multiplyScalar(1 - PAPER.holds) : new V(); this.d.lerp(w, soft(dt, this.held ? 22 : 14)); const n = this.d.length(), pull = clamp(n / PAPER.give);
        // (somebody has put it there, and the wind would like to have it: one corner flutters, now and then all of it)
        const gust = 0.35 + 0.65 * Math.max(0, sin(this.t * 1.1)) ** 2; this.gustK = gust; k.wave((0.30 + 0.75 * gust) * (1 - 0.6 * pull), this.t); q.position.copy(S.rest.p).add(this.d); q.position.z = 0.012 + 0.24 * pull; q.rotation.set(-0.10 * gust * (1 - pull) - 0.30 * pull, 0, S.rest.r + this.d.x * 0.6 + 0.012 * sin(this.t * 9) * gust); S.lay(pull, sin(this.t * 40) * pull); this.flick = Math.max(0, (this.flick || 0) - dt * 2); S.mine.rotation.z = -0.22 + 0.10 * sin(this.flick * 20) * this.flick;
        // her hand
        this.hk = clamp(this.hk + (this.out ? dt * 5.5 : -dt * 4)); this.hands(dt, q, new V(0.115, 0.025, 0), this.hk, 1.9);
    }
    /** her fingers at this place of the paper; k: 0 still out of the picture … 1 */
    hands(dt, o, at, k, size = 1) { const H = this.hand; H.g.visible = k > 0.02; if (!H.g.visible) return; const c = this.set.camera; o.updateWorldMatrix(true, false); const tip = o.localToWorld(at.clone()), X = new V().setFromMatrixColumn(c.matrixWorld, 0), Y = new V().setFromMatrixColumn(c.matrixWorld, 1), Z = new V().setFromMatrixColumn(c.matrixWorld, 2), mix = (a, b, e) => X.clone().multiplyScalar(a).addScaledVector(Y, b).addScaledVector(Z, e).normalize(); tip.addScaledVector(Y, -0.5 * (1 - ease(k))).addScaledVector(X, 0.12 * (1 - ease(k))); H.size = size; const n = clamp((1.9 - size) / 0.9); H.sleeve = 1.3 + 2.1 * (1 - n); /* (from the windshield to where one stands it's farther) */ const G = [0.45, 0.42, 0.90, 0, [-0.7, 0.7, -0.1], [-0.10, -0.15, -0.98], [0.5, -0.8, 0.3]], m2 = (a, b) => a.lerp(b, n).normalize(); tip.addScaledVector(Z, G[3] * n); H.grip = { g: 0.34 + (G[0] - 0.34) * n, ix: 0.30 + (G[1] - 0.30) * n, th: 0.75 + (G[2] - 0.75) * n };          // (she reaches in from where one looks; then she holds it up in front of herself, two fingers on this side, her thumb behind it)
        H.put(tip, m2(mix(-0.42, 0.30, -0.86), mix(...G[4])), m2(mix(-0.35, -0.90, -0.15), mix(...G[5])), m2(mix(0.30, -0.42, 0.86), mix(...G[6])), m2(mix(0.34, -0.26, 0.90), mix(0.25, -0.80, 0.45)), Math.min(dt, 0.05)); }
    // ── nobody pulls: a gust, and it's loose ──
    blown(dt) { const S = this.S, k = S.letter, u = this.pt; k.wave(1 + 1.8 * ease(u / 0.9), this.t * (1 + 0.6 * ease(u))); const j = ease((u - 0.3) / 0.9); k.g.position.copy(S.rest.p).add(new V(0.05 * j, 0.10 * j, 0.02 + 0.05 * j)); k.g.rotation.set(-0.5 * j, 0.2 * j, S.rest.r + 0.35 * j + 0.05 * sin(this.t * 22) * j); S.lay(j, sin(this.t * 50)); if (!this.gust) { this.gust = true; this.ears.play("curb-gust"); } if (u > 1.25) { this.byHand = false; this.go("fill"); this.ears.play("curb-opens", { late: 0.1 }); } }
    // ── it fills the picture ──
    fills(dt, tap) {
        const S = this.S, k = S.letter, c = this.set.camera, q = k.g, u = this.pt; if (!this.from) { this.set.scene.attach(q); this.from = { p: q.position.clone(), q: q.quaternion.clone() }; this.hk = this.byHand ? 1 : 0; } const T = this.byHand ? 0.62 : 0.85, a = ease(u / T), hf = Math.tan(c.fov * PI / 360), dist = Math.max(0.60, isWide() ? 0.42 / (0.94 * 2 * hf) : 0.30 / (0.84 * 2 * hf * c.aspect)), sway = this.byHand ? 0.4 : 1.6;
        const to = new V(0.003 * sin(this.t * 1.7) * sway, (isWide() ? -0.004 : 0.02) + 0.004 * sin(this.t * 2.3) * sway, -dist).applyMatrix4(c.matrixWorld), tq = c.quaternion.clone().multiply(new Q().setFromEuler(new THREE.Euler(-0.03 + 0.02 * sin(this.t * 2.1) * sway, 0.02 * sin(this.t * 1.3) * sway, (this.byHand ? -0.012 : 0.05) + 0.01 * sin(this.t * 1.9) * sway))); q.scale.setScalar(BIG + (1 - BIG) * a); q.position.lerpVectors(this.from.p, to, a); q.position.y += 0.10 * sin(a * PI); const spin = this.byHand ? 0 : (1 - a) * 2.4; q.quaternion.slerpQuaternions(this.from.q, tq, a).multiply(new Q().setFromEuler(new THREE.Euler(0.6 * spin * sin(u * 9), spin * 0.5, spin * 0.6))); k.fold(ease((u - (this.byHand ? 0.22 : 0.05)) / 0.42)); k.wave(this.byHand ? 0.16 : 0.75 * (1.4 - a), this.t); S.lay(Math.max(0, 1 - u * 5), 0); if (this.byHand) this.hands(dt, q, new V(0.115 + 0.010 * a, 0.025 - 0.163 * k.open, 0), 1, 1.9 - 0.9 * a); else this.hand.g.visible = false;
        if (u > PAPER.reads || tap && u > T + PAPER.least) { this.go("read"); this.hand.g.visible = false; }
    }
    // ── Ima has read it over her shoulder ──
    reads(dt) {
        const S = this.S, L = this.L, m = this.ima, q = S.letter.g, u = this.pt, face = !this.byHand; if (!this.set_) {
            this.set_ = true; this.shot("read"); L.obj.visible = m.obj.visible = true; L.obj.position.set(-1.86, 0.0, 2.80); L.obj.rotation.y = 0.04; m.obj.position.set(-2.52, 0.08, 2.52); m.obj.rotation.y = 0.34; const P1 = L.def.poses; if (!P1.reading) { const h = (s, g) => ({ h: [g * 0.150, 0.985, 0.285], e: [g, -0.8, -0.4], f: [-0.25 * g, 0.55, 0.70], p: [-0.75 * g, 0.30, -0.45], g: 0.55, th: 0.6 }); P1.reading = { ...P1.stand, chest: [0.04, 0, 0], head: [-0.02, 0, 0], L: h("L", 1), R: h("R", -1) }; } if (!m.def.poses.over) m.def.poses.over = { ...m.def.poses.stand, hips: [0.03, 0, -0.03], spine: [0.16, 0, -0.08], chest: [0.14, 0.05, -0.08], neck: [0.06, 0, 0], head: [0.02, 0.10, -0.08] };
            L.pose(face ? "stand" : "reading", 0); m.pose("over", 0); m.feel("calm"); L.face_.own.reads = { browL: 0.45, browR: 0.30, wide: 0.22, open: 0.10, still: 1, head: [0, 0, 0.04] }; L.face_.own.what = { browL: 0.6, browR: 0.6, wide: 0.35, press: 0.4, still: 1 }; m.face_.own.over = { sad: 0.15, browL: 0.25, wide: 0.15, still: 1 }; m.feel("over"); L.feel("reads"); S.letter.fold(1); S.letter.wave(0.2, 0); if (face) this.ears.play("curb-face"); }
        const off = face ? ease((u - 2.0) / 0.55) : 1; if (face && u > 2 && !this.off_) { this.off_ = true; this.ears.play("curb-off"); } if (face && u > 1.55 && L.cur.name !== "reading") L.pose("reading", 0.5); L.feel(who() === "ima" || this.next ? "what" : "reads"); const down = new V(L.obj.position.x - 0.03, 1.30, L.obj.position.z + 1.05); L.look(u < 1.9 && !face || u > 2 && u < 2.6 ? down : u > 2.2 ? this.head(m) : null); m.look(face && off < 1 ? this.head(L) : down); L.update(dt, {}); m.update(dt, { talk: who() === "ima" });
        // in both her hands; or flat on her face, until she takes it off
        const W = L.world(), a = L.obj.localToWorld(W.handL.p.clone()), b = L.obj.localToWorld(W.handR.p.clone()), mid = a.add(b).multiplyScalar(0.5), held = { p: mid.add(new V(0, 0.120, 0.075)), q: new Q().setFromEuler(new THREE.Euler(-0.62 + PI, 0, PI)) }; q.scale.setScalar(0.72); if (off < 1) { const h = L.obj.localToWorld(W.head.p.clone()), f = new V(h.x - 0.01, h.y + 0.150 + 0.006 * sin(this.t * 19), h.z + 0.375); q.position.lerpVectors(f, held.p, off); q.quaternion.setFromEuler(new THREE.Euler(0.10, PI, 0.13 + 0.02 * sin(this.t * 13))).slerp(held.q, off); q.scale.setScalar(1.12 - 0.40 * off); S.letter.wave(0.75 * (1 - off) + 0.15, this.t); } else { q.position.copy(held.p); q.quaternion.copy(held.q); }
        if (u > (face ? 0.9 : 0.55)) { const s = this.say("whatswrong", 0.5); if (s) s.then(() => { this.next = true; }); } if (this.next && u > 2.4 && this.phase === "read") this.go("pot");
    }
    // ── the boxes are on the car, and a pot comes in ──
    pot(dt) {
        const S = this.S, L = this.L, m = this.ima, u = this.pt; if (!this.packed) { this.packed = true; this.shot("pot"); this.dina.obj.visible = false; S.letter.g.visible = false; S.boxes.visible = true; S.mine.visible = false; L.pose("stand", 0); L.look(null); F.atWheel(L, S.car.body); L.feel("calm"); m.obj.position.set(CAR.x - 1.34, 0.12, -0.32); m.obj.rotation.y = PI / 2 - 0.05; const B = m.def.poses.bowl; if (!m.def.poses.hands) { const up = h => ({ ...h, h: [h.h[0] * 1.42, h.h[1] + 0.22, h.h[2] + 0.17] }); m.def.poses.hands = { ...B, spine: [0.16, 0, 0], chest: [0.16, 0, 0], head: [0.0, 0, 0], L: up(B.L), R: up(B.R) }; } m.pose("hands", 0); m.look(null); this.P = pot_(this.set); this.set.add(this.P); }
        const W = m.world(), a = W.handL.p, b = W.handR.p, mid = m.obj.localToWorld(new V((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.02, (a.z + b.z) / 2 + 0.045)), seat = new V(CAR.x - 0.42, 1.20, -0.38), k = this.given ? ease((this.gt += dt) / 0.6) : 0; if (u > 0.5) { const s = this.say("potback", 0.45); if (s) s.then(() => { this.after = true; }); } if (!this.given && u > 2.3) { this.given = true; this.gt = 0; this.ears.play("curb-pot"); this.ears.play("curb-seat", { late: 0.56 }); m.pose("stand", 0.8); } this.P.position.lerpVectors(mid, seat, k); this.P.rotation.y = 0.4; L.look(u > 0.4 ? (k > 0.8 && u < 4.4 ? this.P.position.clone() : this.head(m)) : null); m.look(this.head(L)); m.feel("warm"); L.update(dt, { sit: true }); m.update(dt, { talk: who() === "ima" }); if (this.given && this.gt > 0.72 && this.sh === "pot") { this.shot("seat"); m.obj.visible = false; } if (this.after && this.gt > 3.2) this.go("upstairs");
    }
    // ── and upstairs somebody has a bed by the window now ──
    upstairs(dt) {
        const S = this.S, d = this.dina, u = this.pt, H = S.house; if (!this.jump) { this.jump = true; this.shot("upstairs"); d.obj.visible = true; H.sheet.visible = true; H.g.updateMatrixWorld(true); d.obj.removeFromParent(); H.g.add(d.obj); d.obj.rotation.set(0, 0.12, 0); d.obj.traverse(o => { if (o.isMesh) { o.renderOrder = 2; o.castShadow = false; } }); this.brush.visible = false; d.pose("cheerUp", 0).feel("laugh"); d.look(null); this.jt = 0.1; }
        this.jt += dt; const q = (this.jt / 0.62) % 1, h = 4 * q * (1 - q); d.obj.position.set(H.at.x + 0.10 * sin(this.jt * 2.1), 3.05 + 0.36 * h, 4.36); d.obj.rotation.y = 0.12 + 0.25 * sin(this.jt * 2.1); d.obj.scale.set(1 + 0.03 * (1 - h), 1 - 0.04 * Math.max(0, 1 - h * 4), 1); if (q < this.jq) this.ears.play("curb-bed", { pan: -0.15 }); this.jq = q; if (u > 0.45) { const s = this.say("nowmyside", 0.9); if (s) s.then(() => { this.over = true; }); } d.update(dt, { talk: who() === "dina" }); if (this.over && u > 2.8 && !this.ended) { this.ended = true; if (this.o.end) this.o.end(); }
    }
    head(p) { p.obj.updateWorldMatrix(true, false); return p.obj.localToWorld(p.world().head.p.clone()).setY(p.obj.localToWorld(p.world().head.p.clone()).y + 0.16); }
    free() { this.gone = true; talk.hush(); this.ears.stop(); this.still.free(); this.hand.free(); this.L.free(); this.S.free(); }
}
const who = () => talk.speaking();
/** the pot: hers, dark blue, a lid, two handles; heavy */
function pot_(set) { const B = "#2f5a8c", g = P_([[new THREE.CylinderGeometry(0.155, 0.145, 0.17, 28).translate(0, 0.085, 0), B], [new THREE.TorusGeometry(0.156, 0.008, 6, 32).rotateX(PI / 2).translate(0, 0.172, 0), "#f2efe6"], [new THREE.SphereGeometry(0.155, 28, 8, 0, PI * 2, 0, PI / 2).scale(1, 0.24, 1).translate(0, 0.172, 0), B], [new THREE.SphereGeometry(0.022, 12, 8).translate(0, 0.222, 0), "#1d1f24"], ...[-1, 1].map(s => [new THREE.TorusGeometry(0.036, 0.009, 6, 14, PI).rotateX(PI / 2).rotateY(s > 0 ? PI / 2 : -PI / 2).translate(s * 0.150, 0.125, 0), "#1d1f24"])]); set.own(g.geometry, g.material); const o = new THREE.Group(); o.add(g); return o; }
const P_ = l => { const m = fuse(l, { roughness: 0.32 }); m.castShadow = m.receiveShadow = true; return m; };
