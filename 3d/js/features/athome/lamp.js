// features/athome/lamp.js — THE LAMP (season 2, 1.1; docs/next/home/key.md): the bedroom at her mother's at night, one still picture. A lamp goes round on a record player, over Dina's face every three seconds.
// One pushes it round, from anywhere in the picture: it points where the finger is. Wherever it points, there's somebody. If nobody does anything, Dina gets up and puts the laundry basket over it.
//     const N = await open({ mirel: true | false, end() {} })   mirel: whose lamp it is (left out: Mirel's for whoever has finished season 1)   N.update(dt, P)   N.free()
//     N.phase: "turn" (nobody has touched it) → "play" → "talk" → "end", or "turn" → "basket" → "talk" → "end" · N.met: whom she has lit herself · N.a: which way it points (radians, 0: toward the lens)
import { works } from "../fivemin/lap.js";
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { ensureModels } from "../../models.js";
import { input, rumble } from "../../input.js";
import * as F from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import * as talk from "../fivemin/talk.js";
import * as card from "../fivemin/card.js";
import { S as STATE } from "../fivemin/state.js";
import { Still } from "./still.js";
import { room, AXIS, BED, BOX, DOOR } from "./lampset.js";
import { NEED } from "./place.js";
import * as EARS from "./lampears.js";
import { D } from "../realestate/rooms.js";
import "./lines.js";
const V = THREE.Vector3, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = clamp(k), k * k * (3 - 2 * k)), off = (a, b) => Math.atan2(sin(a - b), cos(a - b)), soft = (dt, r) => 1 - Math.exp(-dt * r), UPV = new V(0, 1, 0);
/** once: seconds for one round · eyes: when Dina has had enough · alone: how long nobody touches it before she gets up · stays: how long it stays where it was pushed · two: how many of door, window and wall have to have been lit before they talk · much, late: seconds of pushing after which they talk, with that many lit and whatever has happened · wide: how far beside somebody it still counts (radians) */
export const LAMP = { once: 3, eyes: 3.4, alone: 10.4, stays: 1.7, two: 2, much: 16, late: 20, wide: 0.30 };
/** how high the middle of its light is, that way */
const HIGH = { dina: 0.95, door: 1.32, window: 0.98, lulu: 0.56, wall: 1.15 };

/** What's said stands at the lower edge here, over the boxes: everybody's in the upper half of this picture. */
function low(on) { let s = document.getElementById("smLow"); if (on && !s) { s = document.createElement("style"); s.id = "smLow"; s.textContent = "#smTalk{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 12vh)}@media (min-aspect-ratio:1/1){#smTalk{bottom:calc(env(safe-area-inset-bottom,0px) + 14px)}}"; document.head.append(s); } else if (!on && s) s.remove(); }
export async function open(o = {}) { await Promise.all([ensureModels(NEED), F.luluReady(), PP.ready("gent")]); return new Lamp(o); }
export class Lamp {
    constructor(o) {
        low(true); this.ears = EARS.bedroom(TAU / LAMP.once); EARS.load("homepaper"); /* (the next one's, too: it follows at once) */ Object.assign(this, { o, t: 0, phase: "turn", pt: 0, met: new Set(), n: {}, flop: 0, a: 0, w: TAU / LAMP.once, spin: 0, rest: 0, dwell: 0, on: "", touched: false, still_: 0, bk: 0, light: 1, said: {}, white: 0, gone: false }); const mirel = this.mirel = o.mirel ?? STATE.done.includes(6);
        const set = this.set = makeSet({ light: "night", sky: "#0a0f1c", shadows: false }); set.scene.userData.vignette = false; set.keyLevel = 0; set.hemi.color.set("#7f92cc"); set.hemi.groundColor.set("#4a3f52"); set.hemi.intensity = 0.78; set.sun.intensity = 0; set.camera.near = 0.1; set.camera.far = 40; set.camera.updateProjectionMatrix(); const R = this.R = room(set, { mirel });
        const L = this.L = F.lulu(); set.add(L.obj); L.glasses(false); L.pose("sleep", 0); const bl = BED.lulu; L.obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V(0, 0, 1), new V(1, 0, 0), UPV)); L.obj.position.set(bl.x + bl.l / 2 - 1.80, bl.y + 0.055, bl.z); L.barefoot(true); L.feel("tired");
        const d = this.d = F.dina(), P0 = d.def.poses; if (d.own) set.own(d.own); set.add(d.obj); d.obj.rotation.order = "YXZ"; if (!P0.inbed) { P0.inbed = { ...P0.sit, live: null, fL: [0.062, 0.02, 0.34, 0.08, 0.3], fR: [-0.062, 0.02, 0.34, -0.08, 0.3] }; delete P0.inbed.live; P0.lies = { ...P0.stand, live: null, fL: [0.050, 0.02, 0, 0.05, 0.9], fR: [-0.050, 0.02, 0, -0.05, 0.9] }; delete P0.lies.live; P0.shade = { ...P0.inbed, head: [0.10, 0, 0.05], R: { in: "head", h: [-0.100, 1.085, 0.225], e: [-1, -0.5, 0], f: [0.92, 0.25, 0.10], p: [0.10, -0.55, -0.80], g: 0.08, th: 0.1 } }; P0.hide = { ...P0.inbed, head: [0.16, 0, 0], R: { in: "head", h: [-0.095, 1.045, 0.250], e: [-1, -0.7, 0], f: [0.38, 0.92, 0.05], p: [0.10, 0.05, -1], g: 0.10, th: 0.1 }, L: { in: "head", h: [0.095, 1.045, 0.250], e: [1, -0.7, 0], f: [-0.38, 0.92, 0.05], p: [-0.10, 0.05, -1], g: 0.10, th: 0.1 } }; } d.pose("lies", 0); this.up = 0; this.upTo = 0;
        const m = this.ima = PP.ima(); if (m.own) set.own(m.own); set.add(m.obj); m.obj.position.set(DOOR[0] + 0.12, 0, -D / 2 - 0.20); m.obj.rotation.y = 0.10; if (!m.def.poses.peers) m.def.poses.peers = { ...m.def.poses.stand, turn: [0.10, 0, 0], hips: [0, -0.02, -0.06], spine: [0.24, 0, -0.05], chest: [0.20, 0, -0.06], neck: [0, 0, 0], head: [-0.20, 0.05, 0.10] }; if (!m.def.poses.shades) m.def.poses.shades = { ...m.def.poses.peers, R: { in: "head", h: [-0.115, 1.640, 0.265], e: [-1, -0.5, 0], f: [0.92, 0.25, 0.10], p: [0.10, -0.60, -0.75], g: 0.08, th: 0.1 } }; m.pose("peers", 0).feel("half"); m.obj.visible = false; this.dk = 0;
        this.a = R.aims.dina - TAU * 0.40;          // (the first time it comes over her face after a good second)
        // ── hands: the whole picture is the lamp's ──
        const me = this, st = this.still = new Still({ camera: set.camera, scene: set.scene, stops: [0], on: {} }); Object.defineProperty(st, "marks", { get: () => [0] }); st.stop(0);          // (the whole room is in the picture, upright, too: there's no other half to push to)
        const pull = (id, tap) => ({ low: true, start: () => me.grab(id), move: () => me.push(), end: () => me.leave(), tap: () => tap() }), B3 = (a, b, c, x, y, z) => new THREE.Box3(new V(a, b, c), new V(x, y, z)), add = (id, at, box, tap, more = {}) => st.add({ id, at, obj: true, box, free: true, pull: pull(id, tap), ...more }), to = id => () => me.point(R.aims[id]);
        this.T = add("lamp", [AXIS.x, 0, AXIS.z], B3(-0.24, BOX - 0.05, -0.22, 0.24, BOX + 0.70, 0.22), () => me.shove(), { shy: -1.5 }); add("dina", [BED.dina.x, 0, -2.25], B3(-0.42, 0.4, -0.35, 0.42, 1.35, 0.5), to("dina")); add("door", [DOOR[0], 0, -D / 2], B3(-0.45, 0, -0.1, 0.45, 2.1, 0.1), to("door")); add("window", [1.02, 0, -D / 2], B3(-0.55, 0.6, -0.1, 0.55, 2.0, 0.1), to("window")); add("lulu", [0.35, 0, BED.lulu.z], B3(-0.6, 0.3, -0.5, 0.6, 0.95, 0.5), to("lulu"));
        add("room", [0, 0, 0], B3(-3.1, 0, -2.8, 3.1, 2.7, 2.75), () => { const p = me.finger(); if (p) me.point(Math.atan2(p.x - AXIS.x, p.z - AXIS.z)); }, { shy: 60 });
        R.squares(L.obj, d.obj, m.obj, R.man.obj); this.update(0.001, null);
    }
    // ── the finger ──
    /** where the finger points: on the level of the lamp's light, or, over that, on the back wall */
    finger() { const st = this.still, q = st.drag || this.last; if (!q) return null; this.last = { x: q.x, y: q.y }; st.floorOf({ clientX: q.x, clientY: q.y }); const r = st.ray.ray, o = r.origin, d = r.direction, h = 0.82, a = d.y < -0.02 ? (h - o.y) / d.y : 1e9, b = d.z < -0.01 ? (-D / 2 - o.z) / d.z : 1e9; return o.clone().addScaledVector(d, Math.min(a, b)); }
    begin() { if (this.phase === "end") return false; this.still_ = 0; if (!this.touched) { this.touched = true; if (this.phase === "turn" && !this.bk) this.go("play"); } return true; }
    grab(id) { if (!this.begin()) return; this.held = id; this.aim = null; this.spin = 0; this.rest = LAMP.stays; const T = this.T; T.wob = 0.07; T.ph = 0; T.vs += 1.4; this.snap = this.still.t; this.ears.play("home-nudge"); rumble(0.15, 0.3, 70); }
    push() { const D0 = this.still.drag; if (!this.held || !D0 || D0.far < 9) return; const p = this.finger(); if (!p) return; const x = p.x - AXIS.x, z = p.z - AXIS.z; if (Math.hypot(x, z) < 0.13) return; this.aim = Math.atan2(x, z); }
    leave() { this.held = null; this.aim = null; this.rest = LAMP.stays; }
    /** to there, by itself */
    point(a) { if (!this.begin()) return; this.goal = a; this.rest = LAMP.stays + 0.3; this.spin = 0; }
    /** a tap on the lamp itself: it's given a shove, and runs out */
    shove() { if (!this.begin()) return; this.ears.play("home-nudge"); this.spin = 9.5; this.rest = LAMP.stays; this.goal = null; }
    go(p) { this.phase = p; this.pt = 0; }
    say(id, after) { if (this.said[id]) return; this.said[id] = true; return talk.say(id, after); }

    update(dt, P) {
        if (this.gone) return; const R = this.R, A = R.aims; this.t += dt; this.pt += dt; this.still_ += dt; if (this.t > 0.15 && !this.said.card) { this.said.card = true; card.chapter("1 · THE KEY"); } this.still.update(dt, null);
        // a stick: it's pushed round, as far as it's leaned
        if (P && input.device !== "touch" && this.phase !== "end") { const x = Math.abs(input.moveX) > 0.18 ? input.moveX : 0; if (x) { works(); this.begin(); this.goal = null; this.spin = 0; this.a += x * dt * 3.4; this.rest = LAMP.stays; if (!this.stick) { this.T.wob = 0.06; this.T.ph = 0; this.ears.play("home-nudge", { vol: 0.8 }); rumble(0.12, 0.25, 60); } } this.stick = !!x; if (P.confirm || P.interact) this.shove(); }
        // ── which way ──
        const a0 = this.a; if (this.held && this.aim !== null) { this.a += off(this.aim, this.a) * soft(dt, 15); this.rest = LAMP.stays; this.still_ = 0; } else if (this.goal != null && !this.held) { const q = off(this.goal, this.a); this.a += q * soft(dt, 9); if (Math.abs(q) < 0.01) this.goal = null; } else if (Math.abs(this.spin) > 0.2) { this.a += this.spin * dt; this.spin *= Math.exp(-dt * 2.6); } else if (!this.held) { this.rest -= dt; const run = this.rest <= 0 && !(this.phase === "end"); this.mot = lerp(this.mot ?? 1, run ? 1 : 0, soft(dt, run ? 2.2 : 12)); this.a += this.w * (1 - 0.62 * this.bk) * this.mot * dt; } if (this.held) this.mot = 0;
        if (this.phase === "end") this.a += off(A.lulu, this.a) * soft(dt, 5); this.v = (this.a - a0) / Math.max(dt, 1e-3); R.turn.rotation.y = this.a; const T = this.T; R.Z.g.rotation.set(T.wob * 0.7 * sin(T.ph * 0.83 + 1), 0, T.wob * sin(T.ph)); R.Z.g.scale.set(1 + T.sq * 0.4, 1 - T.sq, 1 + T.sq * 0.4); R.Z.tick(dt);
        // ── whom ──
        let on = "wall", near = 9; for (const k in A) { const q = Math.abs(off(this.a, A[k])); if (q < near) { near = q; if (q < (k === "lulu" ? 0.42 : LAMP.wide)) on = k; } } if (on !== this.on) { this.on = on; this.dwell = 0; this.hit = false; } else this.dwell += dt; const wide = clamp((near - 0.30) / 0.45), back = Math.abs(off(this.a, PI)) < 1.0 ? wide * 0.25 : wide, lit = k => (1 - this.bk) * (1 - ease((Math.abs(off(this.a, A[k])) - 0.20) / 0.26));
        let h = 0, ws = 0; for (const k in A) { const w = Math.exp(-((off(this.a, A[k]) / 0.34) ** 2)); h += HIGH[k] * w; ws += w; } { const w = 0.12; h += HIGH.wall * w; ws += w; } R.ray(this.a, this.light * (1 - this.bk), back, h / ws, 2.0, lit("lulu")); this.all = back * (1 - this.bk);
        const mine = this.touched && !this.bk && (this.held || this.rest > 0 || this.phase === "play" && this.dwell > 0.5); if (mine && this.dwell > 0.28 && Math.abs(this.v) < 1.6 && this.phase !== "end") this.meet(on);
        // ── Dina ──
        const d = this.d, ld = Math.max(lit("dina"), 0.8 * this.all); this.dl = ld; if (this.phase === "turn" && this.t > LAMP.eyes && ld > 0.6) { this.upTo = 1; this.say("inmyeyes", 0.55); } if (this.phase === "play" && this.pt > 0.2) { this.flop = Math.max(0, this.flop - dt); if (this.n.wall > 1 && on === "wall" && this.hit) this.flop = 0.9; this.upTo = this.flop > 0 ? 0 : 1; } if (this.phase === "talk") this.upTo = 1; if (this.upTo !== this.upWas) { if (this.upWas !== undefined && !this.out) this.ears.play("home-sits", { vol: this.upTo ? 1 : 0.7, pan: -0.35 }); this.upWas = this.upTo; } this.up += clamp(this.upTo - this.up, -dt * 1.8, dt * 1.8); this.dinas(dt, ld);
        // ── Lulu: she isn't asleep, either ──
        const L = this.L, ll = Math.max(lit("lulu"), 0.75 * this.all, this.phase === "talk" ? 0.6 : 0); const sham = this.n.lulu > 1 && on === "lulu" && this.hit && this.phase === "play"; /* (the second time she is asleep, she says) */ if (!L.face_.own.sham) L.face_.own.sham = { blink: 1, squint: 0.35, press: 0.5, smile: 0.35, browL: 0.35, browR: 0.35, still: 1 }; L.feel(sham ? "sham" : ll > 0.4 ? "awake" : "tired"); if (!L.face_.own.awake) L.face_.own.awake = { wide: 0.55, press: 0.25, browL: 0.25, browR: 0.25, still: 1 }; L.update(dt, { idle: false, mood: sham || ll <= 0.4 ? "asleep" : "awake", talk: talk.speaking() === "lulu" }); R.beds.lulu.drape(1, this.t); R.beds.dina.drape(1 - 0.42 * ease(this.up), this.t, this.out ? 0 : 1, this.out ? 0 : 0.07 * (1 - ease(this.up)));
        // ── the door, and who's behind it ──
        const ask = this.met.has("door") && (on === "door" || talk.speaking() === "ima") && !this.bk ? 1 : 0; this.dk += clamp(ask - this.dk, -dt * 1.5, dt * 2.6); if (ask !== this.ajar) { if (this.ajar !== undefined && (ask || this.dk > 0.3)) this.ears.play(ask ? "home-door" : "home-door-to", { late: ask ? 0 : 0.35, pan: -0.1 }); this.ajar = ask; } const k = ease(this.dk); R.door(0.05 + 0.80 * k); const m = this.ima; m.obj.visible = this.dk > 0.02; if (m.obj.visible) { m.pose(this.n.door > 1 && this.dk > 0.4 && lit("door") > 0.3 ? "shades" : "peers", 0.35); m.feel(lit("door") > 0.4 ? "dazzled" : "half"); if (!m.face_.own.dazzled) m.face_.own.dazzled = { squint: 1, heavy: 0.55, sad: 0.8, browL: 0.7, browR: 0.3, head: [0.05, 0.12, 0.08] }; m.update(dt, { talk: talk.speaking() === "ima" }); }
        // ── and across the street ──
        R.man.lit(lit("window")); R.man.update(dt);
        this.basket(dt); this.ears.update(dt, { v: this.v, under: this.bk, walk: this.out ? this.walk : 0 }); R.dapple(2.9 * ease((this.bk - 0.6) / 0.4) * this.light, this.a); this.story(dt); talk.tick(dt); card.tick(dt);
    }
    head(p) { p.obj.updateWorldMatrix(true, false); return p.obj.localToWorld(p.world().head.p.clone()); }
    /** Somebody has had it in the face long enough. (n: how often. Everybody does something else about it the second time: Dina both hands, Ima one, he has no sandwich, Lulu is asleep, and with the whole room bright Dina lies down again) */
    meet(on) { if (this.hit) return; this.hit = true; const n = this.n[on] = (this.n[on] || 0) + 1; if (on === "window") this.R.man.way = n === 1 ? 1 : n % 2 ? 3 : 2; if (this.met.has(on)) return; this.met.add(on); if (on === "door") this.say("whosthereima", 0.55); }
    /** She lies there; she sits up; she gets out. up: 0 flat … 1 sitting (round her hips) */
    dinas(dt, ld) {
        const d = this.d, b = BED.dina, hb = b.z - b.l / 2, o = d.obj, k = ease(this.up); if (!this.out) {
            const w = ld > 0.45; if (this.up < (this.upTo > this.up ? 0.30 : 0.97)) d.pose("lies", this.upTo > this.up ? 0.3 : 0.18); else d.pose(this.up < 0.9 ? "inbed" : w ? (this.n.dina > 1 && this.on === "dina" ? "hide" : "shade") : "inbed", w ? 0.22 : 0.4); d.feel(this.up < 0.5 ? (w ? "wince" : "asleep") : w ? "wince" : talk.speaking() === "dina" ? "want" : "doubt"); if (!d.face_.own.wince) d.face_.own.wince = { squint: 1, blink: 0.35, mad: 0.8, frown: 0.7, head: [0.06, 0.10, 0.05] }; d.look(w || this.up < 0.9 ? null : this.phase === "talk" ? this.head(this.L) : new V(AXIS.x, 0.8, AXIS.z));
            o.rotation.set(-PI / 2 * (1 - k) * 0.78, 0.10 * k, 0); /* (her head on the pillow, her feet deep in the mattress: her skirt stays under the cover) */ const hip = d.world().hips.p.clone().applyQuaternion(o.quaternion), at = new V(b.x, b.y + lerp(-0.055, 0.075, k), lerp(hb + 0.30 + 0.62, hb + 0.52, k)); o.position.copy(at).sub(hip); d.update(dt, { sit: d.cur.name !== "lies", talk: talk.speaking() === "dina" }); return;
        }
        d.update(dt, { walk: this.walk || 0, talk: talk.speaking() === "dina" });
    }
    /** Nobody does anything about it, so she does. */
    basket(dt) {
        const R = this.R, d = this.d, B = R.basket; if (this.phase !== "basket" && !this.out) return; const t = this.bt = (this.bt || 0) + dt, from = new V(BED.dina.x + 0.62, 0, -1.62), pick = new V(-0.52, 0, -0.80), at = new V(-0.08, 0, -0.84), face = (x, z, r = 9) => { const o = d.obj; o.rotation.y += off(Math.atan2(x - o.position.x, z - o.position.z), o.rotation.y) * soft(dt, r); };
        if (t < 0.7) { if (!this.out) { this.out = { p: d.obj.position.clone() }; d.pose("stand", 0.5); d.feel("sulk"); this.ears.play("home-out", { pan: -0.35 }); } const k = ease(t / 0.7); d.obj.rotation.x = 0; d.obj.rotation.y = lerp(0.1, 1.2, k); d.obj.position.lerpVectors(this.out.p, from, k); d.obj.position.y += sin(k * PI) * 0.16; return; }
        const w = 1.15, len = at.distanceTo(pick), t1 = 2.15, t2 = t1 + len / w, t3 = t2 + 0.75, t4 = t3 + 0.55, floor0 = new V(-0.60, 0, -0.34), rim = BOX + 0.005, H = R.basketH; let lift = 0, flip = 0;
        if (t < t1) { const k = clamp((t - 0.7) / 0.72); face(floor0.x, floor0.z); d.obj.position.lerpVectors(from, pick, k); this.walk = k < 1 ? w : 0; lift = ease((t - 1.65) / 0.45); if (!this.spilt && t > 1.7) { this.spilt = true; R.g.attach(R.wash); this.wv = 0; this.ears.play("home-wash", { pan: -0.2 }); } } else if (t < t2) { const k = (t - t1) / (t2 - t1); d.obj.position.lerpVectors(pick, at, k); face(at.x + 0.3, at.z, 7); this.walk = w; lift = 1; } else { this.walk = 0; d.obj.position.copy(at); face(AXIS.x, AXIS.z, 12); lift = 1; }
        if (this.spilt && this.wv != null) { const q = R.wash; this.wv += dt * 7; q.position.y -= this.wv * dt; if (q.position.y < -H + 0.10) { q.position.y = -H + 0.10; this.wv = null; q.scale.set(1.25, 0.85, 1.25); } }
        flip = ease((t - t2 + 0.25) / 0.7); const up = ease((t - t2) / 0.65), down = ease((t - t3) / 0.5), o = d.obj, fx = o.position.x + sin(o.rotation.y) * 0.32, fz = o.position.z + cos(o.rotation.y) * 0.32, hand = new V(fx, 0.44, fz), over = new V(AXIS.x, rim + 0.80, AXIS.z);          // (its middle)
        const c = new V(floor0.x, H / 2, floor0.z).lerp(hand.setY(0.62), lift); if (t > t2) { c.lerp(over.clone().setY(over.y + 0.10), up); c.y = lerp(c.y, rim + H / 2, down); } B.position.set(0, 0, 0); B.rotation.set(PI * flip, o.rotation.y * lift * (1 - up), 0); const mid = new V(0, H / 2, 0).applyQuaternion(B.quaternion); B.position.copy(c).sub(mid);
        if (t < t4 && t > 1.45) for (const s of [-1, 1]) { const y = o.rotation.y, q = lerp(0.02, -0.22, up); d.hand = { x: c.x + cos(y) * 0.25 * s - sin(y) * 0.06, y: c.y + q, z: c.z - sin(y) * 0.25 * s - cos(y) * 0.06, w: ease((t - 1.45) / 0.25) * (1 - ease((t - t4 + 0.15) / 0.2)), left: s > 0 }; d.reachOut(); }
        this.bk = ease((t - t3 - 0.22) / 0.24); if (this.bk > 0.5 && !this.thud) { this.thud = true; this.ears.play("home-basket"); rumble(0.4, 0.2, 100); d.feel("proud"); } if (t > t4) { d.feel(talk.speaking() === "dina" ? "want" : "calm"); face(0.52, 0.80, 4); d.look(this.head(this.L)); if (this.phase === "basket" && t > t4 + 1.6) this.go("talk"); }
    }
    story() {
        const p = this.phase; if (p === "turn" && !this.touched && this.t > LAMP.alone) this.go("basket"); if (p === "play") { const n = ["door", "window", "wall"].filter(k => this.met.has(k)).length, us = this.met.has("lulu") && this.dwell > 0.9; if (talk.idle() && (n >= LAMP.two && (us && this.on === "lulu" || this.pt > LAMP.much) || n > LAMP.two && us || this.pt > LAMP.late)) this.go("talk"); }
        if (p === "talk" && !this.asked) { this.asked = true; talk.say("wantyourside", 0.45); talk.say("notmoving", 0.3); talk.say("butwhenyoudo", 0.5).then(() => { if (!this.gone) this.go("end"); }); }
        if (p === "end" && this.pt > 1.5 && !this.over) { this.over = true; if (this.o.end) this.o.end(); }
    }
    free() { this.gone = true; talk.hush(); this.ears.stop(); if (!this.over) EARS.free("homepaper"); low(false); card.clear(); this.still.free(); this.L.free(); this.R.free(); this.set.dispose(); }
}

