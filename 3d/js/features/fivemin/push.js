// features/fivemin/push.js — PUSHING THE CART (chapter 5, 5.1 to 5.3; docs/next/five/trail.md › How the cart feels). It's walking, with something heavy in front of it: the same thumb, nothing to learn.
//   Two leaning steps, then it rolls. In a bend the front swings out a little late. Let go, and it rolls on a bit by itself, and waits at the kerb.
//   One wheel squeaks once a turn: that's the beat. Every third squeak a coin comes down on it, a note higher each time; after the eighth: clank, and Lulu's belly hits the handle. ✋ Kick it: it hops, the wheel is free.
// Everything in the town's own metres, on a line (drrail.js › Rail) with some room to both sides; which scene it is, and what they say, is trail.js's.
//   const p = new Push({ L, M, cart, gold, root, rail, room: [left, right], stops: [s…] }); p.tick(dt, { mine, talk }); p.look(dt, cam); p.on = (what, …) => …   "coin" i · "clank" n · "kick" hit, who · "helps" · "free"
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, glyph, rumble } from "../../input.js";
import * as HUD from "../../hud.js";
import * as thumbs from "./thumbs.js";
import { promptAt } from "./night.js";
import { HANDLE } from "./cart.js";
import { teach } from "./row.js";
import { mouth } from "./sound.js";
import { wx, wz } from "../town/plan.js";
/** walk, run: metres a second with the thumb a little way out, and all the way · heave: the two leaning steps (s), and how fast they creep · gets: how fast it comes up to speed (1/s) · rolls: how fast it slows down by itself; stops: with the thumb pulled back (m/s²)
 *  leans: how far one steers off the line at most (rad) · swing: the front comes after the hands like something on a spring (how stiff, how damped) · hers: with nobody's hands for so long (s) Mirel pushes, and how fast · kicks: with nobody's foot for so long (s) it's Mirel's
 *  early: a press this long before the clank counts (s) · turn: metres to a squeak · side: how far to the left of the cart's middle a coin comes down (m) · fall: from the flap to the ground (s) · round: how long the picture takes to go round to the side when it jams: the first time, and later (s) */
export const PUSH = { walk: 1.25, run: 3.3, heave: 0.95, creep: 0.34, gets: 1.05, rolls: 0.75, stops: 3.6, leans: 0.62, swing: [34, 6.2], hers: 5, slow: 1.15, kicks: 6.5, early: 0.35, side: 0.5, turn: 1.55, fall: 0.27, round: [0.95, 0.6], behind: 0.93, coins: 8, every: 3 };
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r), STEPS = [0, 2, 4, 7, 9], NOTE = n => 68 + STEPS[n % 5] + 12 * Math.floor(n / 5), _a = new V3(), _b = new V3(), _n = {};

/** What one hears. log: every note, with its time. */
function voice(P) {
    const M = mouth(), log = [], play = (m, vol, late = 0, pan = 0) => { const take = m < 74 ? 1 : m < 86 ? 2 : 3; M.play("coin", { take, rate: 2 ** ((m - 56 - take * 12) / 12), vol, late, pan }); };
    return { M, log, coin(i) { play(NOTE(i), 0.72); if (i === 7) play(NOTE(i) - 12, 0.3, 0.02); log.push(["coin", P.t, NOTE(i)]); }, squeak(k, i) { M.play("pulley", { take: 1 + i % 3, rate: 1.75 + 0.5 * k + (i % 3 === 2 ? 0.12 : 0), vol: 0.17 + 0.10 * k, hz: 5200 }); log.push(["squeak", P.t]); },
        heave() { M.play("pulley", { rate: 1.2, vol: 0.18, hz: 4000 }); }, clank() { M.play("kick", { vol: 0.8, rate: 1.75 }); M.play("kick", { vol: 0.45, rate: 2.6, late: 0.07 }); for (let i = 0; i < 4; i++) play(80 + STEPS[i * 2 % 5], 0.07, 0.05 + i * 0.04); log.push(["clank", P.t]); },
        kick(hit) { M.play("kick", { vol: hit ? 0.9 : 0.55, rate: hit ? 1.25 : 2.1 }); if (hit) for (let i = 0; i < 7; i++) play(80 + STEPS[i * 3 % 5], 0.11, 0.10 + i * 0.045, (i % 3 - 1) * 0.4); log.push([hit ? "kick" : "miss", P.t]); }, land() { for (let i = 0; i < 5; i++) play(68 + STEPS[i * 2 % 5] + 12, 0.10, i * 0.03); M.play("kick", { vol: 0.3, rate: 1.9 }); }, step(k) { M.play("step-lulu", { vol: 0.35 * k }); }, tick() { M.tick(); }, stop() { M.stop(0.6); } };
}
/** One coin on its way down, a few of them in turn. */
function falling(root, r) { const g = new THREE.CylinderGeometry(r, r, r * 0.22, 16), m = new THREE.MeshStandardMaterial({ color: "#ffc93d", emissive: "#a86a00", emissiveIntensity: 0.8, roughness: 0.35, metalness: 0.4 }), L = Array.from({ length: 3 }, () => { const q = new THREE.Mesh(g, m); q.visible = false; root.add(q); return { q, t: -1 }; }); return { L, free() { for (const c of L) c.q.removeFromParent(); g.dispose(); m.dispose(); } }; }

export class Push {
    constructor(o) {
        Object.assign(this, { room: [1.2, 1.2], stops: [], s: 0, on: null }, o); const a = this.rail.at(this.s, {}); this.x = a.x; this.z = a.z; this.h = this.hands = a.h; this.w = 0; this.v = 0; this.t = 0; this.up = 0; this.off = 0;
        this.turns = 0; this.laid = 0; this.total = 0; this.ready = false; this.jam = null; this.foot = null; this.hits = 0; this.cycles = 0; this.idle = 0; this.hers = false; this.want = 0; this.belly = 0; this.bv = 0; this.kept = -9; this.swing = 0; this.swings = 0; this.cam = null; this.near = false;
        teach(this.L, this.M); this.V = voice(this); this.fall = falling(this.root, 0.115); this.cart.level(1); this.cart.on = (w, k) => { if (w === "squeak") this.squeak(k); else if (w === "land") this.V.land(); }; this.mi = { x: 0, z: 0, h: this.h, w: 0, new: true }; this.root.add(this.cart.obj, this.L.obj, this.M.obj); this.L.pose("wr_lean", 0); this.lean = true;
        this.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { this.lbl = l.textContent; l.textContent = ""; } this.put(0, null);
    }
    say(...a) { if (this.on) this.on(...a); }
    // ── the beat ──
    squeak(k) { this.V.squeak(k, this.turns); this.turns++; this.ready = false; rumble(0.02, 0.08 + 0.1 * k, 18); if (this.laid >= PUSH.coins && this.turns > PUSH.coins * PUSH.every && !this.jam) this.clank(); }
    /** The coin leaves early enough to be on the ground with the squeak: so what rings is the coin itself. */
    drops() { if (this.jam || this.laid >= PUSH.coins || this.ready || this.turns % PUSH.every !== PUSH.every - 1 || this.v < 0.15) return; const left = (1 - this.part) * PUSH.turn; if (left > this.v * PUSH.fall) return; this.ready = true; const c = this.fall.L.find(q => q.t < 0); if (!c) return; const f = [Math.sin(this.h), Math.cos(this.h)], q = [f[1], -f[0]], X = this.x + f[0] * 0.5, Z = this.z + f[1] * 0.5; c.t = 0; c.from = [X + q[0] * -0.12, 0.56, Z + q[1] * -0.12]; c.to = [X + f[0] * (0.12 + this.v * PUSH.fall) + q[0] * PUSH.side, 0.03, Z + f[1] * (0.12 + this.v * PUSH.fall) + q[1] * PUSH.side]; c.i = this.laid++; c.q.visible = true; }
    clank() { this.jam = { t: 0, who: null }; this.cycles++; this.v0 = this.v; this.v = 0; this.bv = 1.1 + 0.55 * this.v0; this.cart.jam(true); this.V.clank(); rumble(0.9, 0.5, 130); this.L.feel(this.cycles < 3 ? "surprised" : "calm"); this.say("clank", this.cycles); if (this.t - this.kept < PUSH.early) this.kick("lulu"); }
    /** The first one misses. */
    kick(who) {
        if (this.foot) return; if (!this.jam) { this.kept = this.t; return; } const hit = who === "mirel" || this.missed; this.foot = { t: 0, who, hit, did: false }; const f = this[who === "lulu" ? "L" : "M"]; f.pose("wr_back", 0.12);
    }
    kicks(dt) {
        const k = this.foot; if (!k) return; k.t += dt; const f = this[k.who === "lulu" ? "L" : "M"]; if (k.t > 0.14 && !k.out) { k.out = true; f.pose("wr_kick", 0.07); }
        if (k.t > 0.21 && !k.did) { k.did = true; this.V.kick(k.hit); rumble(k.hit ? 0.8 : 0.3, 0.6, 90); this.say("kick", k.hit, k.who); if (k.hit) { this.cart.jolt(1, k.who === "lulu" ? 0.5 : -0.5); this.cart.jam(false); this.jam = null; this.laid = 0; this.turns = 0; this.hits++; this.hitAt = this.t; this.up = 1; this.v = 0.95; this.idle = 0; this.L.feel("laugh"); this.smile = 1.4; HUD.prompt(""); this.near = false; } else { this.missed = true; this.cart.jolt(0.28, 0.2); this.L.feel("surprised"); } }
        if (k.t > 0.42) { this.foot = null; this.lean = null; if (k.who === "mirel") { this.M.pose("stand", 0.3); this.mgo = null; this.missed = true; if (!this.hers) { this.hers = true; this.say("helps"); } } }
    }
    // ── a frame ──
    /** mine: the player's hands count · talk: who's speaking. → metres a second */
    tick(dt, { mine = true, talk = null } = {}) {
        this.t += dt; thumbs.pedals(false); const mx = input.moveX || 0, my = -(input.moveY || 0), l = Math.min(1, Math.hypot(mx, my)), back = my < -0.35 && Math.abs(mx) < 0.8, go = mine && l > 0.18 && !back, tap = mine && (input.pressed.interact || input.pressed.confirm); if (tap) { input.pressed.interact = false; this.kick("lulu"); }
        if (go || tap || back) { this.idle = 0; if (this.hers) { this.hers = false; this.say("yours"); } } else if (!this.jam && (this.idle += dt) > PUSH.hers && this.v < 0.3 && !this.hers) { this.hers = true; this.say("helps"); }
        if (this.jam) { this.jam.t += dt; if (this.jam.t > PUSH.kicks && !this.foot) this.kick("mirel"); }
        // how much she wants it to go, and what that does with something this heavy
        const at = this.rail.near(this.x, this.z); this.s = at.s; const stop = this.stops.find(q => q > this.s - 0.4 && q < this.s + 5), end = this.rail.len - this.s; let want = go ? PUSH.walk + (PUSH.run - PUSH.walk) * cl((l - 0.25) / 0.7) : this.hers ? PUSH.slow : 0; if (end < 2.4) want = Math.min(want, Math.max(0, end - 0.6));
        if (this.jam) { this.v = 0; this.up = 0; } else if (want > 0) {
            if (this.up < 1) { const was = this.up; this.up = Math.min(1, this.up + dt / PUSH.heave); if (Math.floor(was * 2) !== Math.floor(this.up * 2) || !was) { if (this.up < 1) this.V.heave(); this.V.step(0.8); } this.v += (PUSH.creep * (0.35 + Math.abs(Math.sin(this.up * 2 * PI))) - this.v) * tau(dt, 9); } else this.v += (want - this.v) * tau(dt, PUSH.gets * (want < this.v ? 1.6 : 1));
        } else { this.v = Math.max(0, this.v - (back ? PUSH.stops : PUSH.rolls + (stop != null ? cl(this.v * this.v / 2 / Math.max(0.15, stop - this.s), 0, 5) : 0)) * dt); if (this.v < 0.12) { this.v = 0; this.up = 0; } }
        // the hands turn, the front comes after them
        const k = this.rail.at(this.s + 0.9 + this.v * 0.35, _n), side = (this.x - k.x) * Math.cos(k.h) - (this.z - k.z) * Math.sin(k.h), [wl, wr] = this.room, st = go ? -mx : 0, over = side > wl - 0.5 ? cl((side - wl + 0.5) / 0.5) : side < -wr + 0.5 ? -cl((-wr + 0.5 - side) / 0.5) : 0; let rel = st * PUSH.leans; if (over * st > 0) rel *= 1 - Math.abs(over); rel -= over * 0.30; if (!go || Math.abs(mx) < 0.12) rel -= this.hers ? cl(side * 0.25, -0.25, 0.25) : 0;
        const to = k.h + rel, roll = cl(this.v / 0.8); this.hands += wrap(to - this.hands) * tau(dt, 2.9) * roll; this.w += (wrap(this.hands - this.h) * PUSH.swing[0] - this.w * PUSH.swing[1]) * dt; this.h += this.w * dt * roll; if (roll < 0.05) this.w *= 1 - tau(dt, 8); this.x += Math.sin(this.hands) * this.v * dt; this.z += Math.cos(this.hands) * this.v * dt;
        this.part = (((this.part || 0) + this.v * dt / PUSH.turn) % 1); this.drops(); this.cart.flap(this.ready || this.laid < PUSH.coins && this.v > 0.4 && this.turns % PUSH.every === PUSH.every - 1); this.cart.tick(dt, this.v, this.w); this.kicks(dt);
        for (const c of this.fall.L) if (c.t >= 0) { c.t += dt; const u = Math.min(1, c.t / PUSH.fall); c.q.position.set(lerp(c.from[0], c.to[0], u), lerp(c.from[1], c.to[1], u * u) + 0.10 * Math.sin(u * PI), lerp(c.from[2], c.to[2], u)); c.q.rotation.set(u * 9, 0, u * 5); if (u >= 1) { c.t = -1; c.q.visible = false; this.gold.add(c.to[0], c.to[2]); this.V.coin(c.i); this.total++; rumble(0.05, 0.25, 14); this.say("coin", c.i); } }
        this.bv += (-this.belly * 120 - this.bv * 12) * dt; this.belly += this.bv * dt; if (this.smile > 0 && (this.smile -= dt) <= 0) this.L.feel("calm"); this.put(dt, talk); this.V.tick(); this.asks(); return this.v;
    }
    /** Where they stand, and whose hands are on it. */
    put(dt, talk) {
        const f = [Math.sin(this.h), Math.cos(this.h)], q = [f[1], -f[0]], o = this.cart.obj, L = this.L, M = this.M, m = this.mi; o.position.set(this.x, 0.03, this.z); o.rotation.y = this.h; o.updateWorldMatrix(true, true); const b = PUSH.behind - this.belly * 0.9; L.obj.position.set(this.x - f[0] * b, 0.05, this.z - f[1] * b); L.obj.rotation.set(0, this.h + wrap(this.hands - this.h) * 0.5, 0);
        const lean = this.up < 1 || this.v < 0.3; if (!this.foot || this.foot.who !== "lulu") { if (lean !== this.lean) { this.lean = lean; L.pose(lean ? "wr_lean" : "walk", 0.3); } } for (const [k, s] of [["hand", 1], ["hand2", -1]]) { _a.set(HANDLE.x * s, HANDLE.y, HANDLE.z).applyMatrix4(o.matrixWorld); L[k] = { x: _a.x, y: _a.y, z: _a.z, w: 1, left: s > 0, g: 0.8 }; } L.update(dt, { walk: lean ? this.v * 0.6 : this.v, talk: talk === "lulu" });
        // Mirel goes beside it, on the kerb's side; when nobody pushes she has a hand on the rim
        const near = this.hers || this.foot && this.foot.who === "mirel" || this.jam && this.jam.t > PUSH.kicks - 1.2, d = near ? 0.66 : 1.05, a = near ? -0.52 : 0.1, X = this.x - q[0] * d + f[0] * a, Z = this.z - q[1] * d + f[1] * a; if (m.new) { m.new = false; m.x = X; m.z = Z; } const dx = X - m.x, dz = Z - m.z, e = Math.hypot(dx, dz), sp = Math.min(e, e * 4 * dt + 0.2 * dt * cl(e * 9)); if (e > 1e-4) { m.x += dx / e * sp; m.z += dz / e * sp; } m.w += ((dt ? sp / dt : 0) - m.w) * tau(dt, 7); m.h += wrap(this.h + (this.jam ? 0.5 : 0) - m.h) * tau(dt, 5);
        M.obj.position.set(m.x, 0.05, m.z); M.obj.rotation.set(0, m.h, 0); if (this.hers) { _a.set(-0.28, 0.93, -0.18).applyMatrix4(o.matrixWorld); M.hand = { x: _a.x, y: _a.y, z: _a.z, w: 1, left: true, g: 0.5 }; } else M.hand = null; if (!this.foot || this.foot.who !== "mirel") { const go = m.w > 0.12; if (go !== this.mgo) { this.mgo = go; M.pose(go ? "walk" : "stand", 0.3); } } M.update(dt, { walk: m.w > 0.12 ? m.w : 0, talk: talk === "mirel" });
    }
    /** ✋ at the wheel, as long as it's stuck. */
    asks() { this.near = !!this.jam && !this.foot && !ctx.paused; if (this.near) { _a.set(0, 0.26, -0.42).applyMatrix4(this.cart.obj.matrixWorld); promptAt(this.jam.t > 0.35 ? glyph("interact") : "", _a, ctx.camera, 30); this.asked = true; } else if (this.asked) { this.asked = false; HUD.prompt(""); } }
    // ── the picture ──
    /** Behind them, a little toward the middle of the street, so that one sees the coins lie down; the more of them there are, the farther back and the higher, so that two or three lie behind her all the time. When it jams the picture swings round to the side: the wheel, two faces, and what they've left on the street. The first time all the way, later only so far. */
    look(_, cam) {          // (in the story's time, however often it's drawn)
        const dt = this.seen == null ? 0 : this.t - this.seen; this.seen = this.t; const t = cam.aspect < 1, to = this.jam && this.jam.t > 0.1 || this.t - (this.hitAt ?? -9) < 0.5 ? 1 : 0; if (to && !this.was) { this.was = true; this.swings++; } if (!to) this.was = false; const first = this.swings < 2; this.swing = cl(this.swing + (to ? 1 : -1) * dt / PUSH.round[first ? 0 : 1]); const k = ease(this.swing), A = lerp(PI + (t ? lerp(0.40, 0.17, this.far || 0) : lerp(0.50, 0.36, this.far || 0)), first ? 2 * PI - 0.30 : 1.5 * PI + 0.25, k), far = this.far = lerp(this.far || 0, cl(this.total / 3), tau(dt, 0.7)), R = lerp(t ? lerp(5.6, 16.5, far) : lerp(4.7, 8.4, far), first ? (t ? 6.3 : 4.6) : (t ? 5.1 : 3.9), k), y = lerp(t ? lerp(3.2, 7.0, far) : lerp(2.4, 3.5, far), first ? 2.15 : 1.4, k), aside = lerp(t ? lerp(0.38, -0.35, far) : 0.25, first ? (t ? 0.16 : 0.42) : 0.1, k);
        const hv = this.cam ? this.cam.h + wrap(this.hands - this.cam.h) * tau(dt, 1.7) : this.hands; const px = this.x - Math.sin(hv) * 0.35, pz = this.z - Math.cos(hv) * 0.35, c = this.cam || (this.cam = { h: hv, x: px, z: pz }); c.h = hv; c.x += (px - c.x) * tau(dt, 9); c.z += (pz - c.z) * tau(dt, 9);
        const a = hv - A, X = c.x + Math.sin(a) * R, Z = c.z + Math.cos(a) * R, ah = lerp(t ? lerp(1.1, -5.6, far) : lerp(1.1, -1.2, far), first ? -0.35 : -0.15, k), lx = c.x + Math.sin(hv) * ah - Math.cos(hv) * aside, lz = c.z + Math.cos(hv) * ah + Math.sin(hv) * aside; _a.set(wx(X, Z), y, wz(X, Z)); _b.set(wx(lx, lz), lerp(t ? lerp(0.72, 0.05, far) : lerp(0.85, 0.7, far), first ? 0.86 : 0.72, k), wz(lx, lz)); cam.position.copy(_a); cam.lookAt(_b); const f = lerp(t ? lerp(58, 47, far) : 46, t ? (first ? 50 : 46) : 38, k); if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
    }
    dispose() { this.V.stop(); this.fall.free(); this.cart.dispose(); this.L.hand = this.L.hand2 = this.M.hand = null; HUD.prompt(""); input.stick2d = this.stick; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && this.lbl != null) l.textContent = this.lbl; }
}
