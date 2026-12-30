// features/athome/evening.js — THE HOUSEWARMING (season 2, 2.1 the bell and 2.2 who sits where; docs/next/home/housewarming.md): her living room in the still picture, evening. The house phone buzzes, every press lets somebody in. Then they all sit,
// and all wrong. One picks somebody up a hand's breadth, chair and all, as one picks up a couch in chapter 1, and points at another chair: they get up and go and sit there, and it was their own idea. Who gets on with whom one sees (seating.js); nobody says it.
//     const N = await open({ from: "seats", end() {} })   N.update(dt, P)   N.free()   N.phase: "bell" → "seats" → "laugh" → "over"     N.S: who's where, N.G[name]: one of them, N.held: who's in hand
// How a body does it is guests.js; the camera and the hand are still.js; the room is eveningset.js. This file: who's where and when.
import * as THREE from "three";
import { ensureModels } from "../../models.js";
import { input, rumble } from "../../input.js";
import { luluReady } from "../fivemin/neighbors.js";
import * as talk from "../fivemin/talk.js";
import * as K from "../fivemin/know.js";
import { needGuests, guest, laughs, spoon, dina, SPOTS, OWN } from "../fivemin/guests.js";
import { Still, isWide } from "./still.js";
import { NEED } from "./place.js";
import { room } from "./eveningset.js";
import { seating, WHO8, LAUGHS } from "./seating.js";
import { tone, noise } from "./sound.js";
import "./lines.js";
const V = THREE.Vector3, PI = Math.PI, sin = Math.sin, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = clamp(k), k * k * (3 - 2 * k)), soft = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);
/** Seconds. come: nobody presses the button · secs: how long 2.2 lasts at most · alone: nobody has touched anybody: Ima and Mrs. Adler do it · calls: until the first of them looks up · keeps: how long somebody stays in hand · settled: so long they sit before the table laughs, because the last two who have found each other also want to be seen (soon: if it was Ima) */
export const EVE = { come: 6, next: 2.6, secs: 145, alone: 32, calls: 5, keeps: 9, settled: 5.5, soon: 1.2, near: 78 };
/** how fast they walk; how they sit when there's nobody they care about beside them (radians: a little off, every one of them) */
const GAIT = { bubbe: 1.5, zaidy: 1.1, adler: 1.9, six: 1.6, marisol: 1.8, robe: 1.5, kaminer: 1.25, ima: 1.8 }, ODD = { bubbe: 0.34, zaidy: -0.30, adler: -0.38, six: 0.28, marisol: 0.42, robe: -0.34, kaminer: 0.36, ima: -0.30 };
const LINE = { bubbe: "adraft", zaidy: "goodhere", adler: "cantsee", six: "roomforleg", kaminer: "notstaying", robe: "isanybody", ima: "sheisnteating" }, COMES = ["bubbe", "zaidy", "adler", "six", "marisol", "robe", "kaminer", "ima"], VOICE = { bubbe: 300, zaidy: 150, adler: 340, six: 125, marisol: 250, robe: 170, kaminer: 140, ima: 280 };
const RISE = 0.55, SIT = 0.60, STEP = 0.55;          // (seconds to get up, to sit down; how far behind the chair they stand)

export async function open(o = {}) {
    await Promise.all([ensureModels(NEED), luluReady(), needGuests()]); if (!o.id) { const D = await import("../fivemin/flat.js"), T = await import("../fivemin/things.js"); if (!D.hers()) await D.ask(); const t = T.things() || {}; o = { ...t, moved: t.moved || !Object.keys(t.decor || {}).length, ...o }; } return new Evening(o, await room(o));
}
export class Evening {
    constructor(o, R) {
        Object.assign(this, { o, R, t: 0, pt: 0, phase: o.from === "seats" ? "seats" : "bell", held: null, fresh: false, aim: null, idle: 0, moves: 0, said: {}, warm: 0, calm: 0, asks: 0, in_: 0, log: [], over: false }); const set = this.set = R.set, me = this; this.S = seating(); this.G = {};
        const st = this.still = new Still({ camera: set.camera, scene: set.scene, stops: [R.x], keep: false, mute: false, on: { floor: () => (me.phase === "bell" ? me.press() : me.down()), pick: () => { me.idle = 0; } } }); Object.defineProperty(st, "marks", { get: () => [R.x] }); st.stop(R.x); const box = st.pick.bind(st); st.pick = (x, y, past) => me.meant(x, y) || box(x, y, past);
        for (const n of WHO8) { const g = guest(n); if (g.p.own) set.own(g.p.own); set.add(g.obj); const B = this.G[n] = { n, g, obj: g.obj, seat: this.S.at[n], k: 1, out: 0, u: 0, v: 0, h: 0, x: 0, z: 0, here: this.phase === "seats", act: "", door: 0, T: null }; B.T = st.add({ id: n, at: [0, 0, 0], obj: true, box: new THREE.Box3(new V(-0.27, 0.28, -0.24), new V(0.27, 1.26, 0.30)), free: true, heavy: 1.1, pull: this.hand(() => B.want) }); B.T.B = B; Object.defineProperty(B, "want", { get: () => me.S.at[n] }); g.obj.visible = B.here; B.T.off = !B.here; }
        this.C = R.chairs.map((c, i) => { const T = st.add({ id: "chair" + i, at: [c.x, 0, c.z], obj: true, box: new THREE.Box3(new V(-0.24, 0, -0.24), new V(0.24, 0.92, 0.24)), free: true, pull: this.hand(() => i) }); return Object.assign(c, { T, a: c.ry, back: 0, sx: 0, sz: 0, nx: 0, nz: 0 }); });
        this.bell = st.add({ id: "bell", at: R.phone.position.toArray(), obj: true, box: new THREE.Box3(new V(-1.5, -1.3, -0.05), new V(1.0, 0.9, 0.30)), free: true, off: this.phase !== "bell", shy: -1, pull: { start: () => me.press(), tap() { } } });
        this.L = guest("lulu"); R.G.add(this.L.obj); this.spoon = spoon(this.L); this.d = dina(); R.G.add(this.d.obj); this.d.obj.visible = false; if (this.phase === "bell") R.table.bowl.visible = false; this.dp = { t: 4, i: 0 }; if (this.phase === "bell") for (const n of WHO8) this.G[n].k = 0;
        this.places(); if (this.phase === "seats") this.pt = 0; this.update(0.001, null);
    }
    // ── the way round the table: behind the chairs, and across its open end ──
    places() {
        const R = this.R; this.wide = R.wide; for (const c of R.chairs) { c.a = c.ry; c.g.position.set(c.x, 0, c.z); c.g.rotation.set(0, c.a, 0); } const P = R.chairs.map(c => [c.x + c.out[0] * STEP, c.z + c.out[1] * STEP]), a = P[8], b = P[0]; if (!R.wide) { const z = Math.max(a[1], b[1]) + 0.42; P.push([lerp(a[0], b[0], 0.18), z], [lerp(a[0], b[0], 0.82), z]); } this.way = P; const L = this.len = [0]; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); } this.all = L[P.length];
        for (const n of WHO8) { const B = this.G[n]; B.u = this.len[B.want]; B.out = 0; B.v = 0; B.g.takesPlace(R.table, B.want); if (B.here) { B.seat = B.want; B.k = 1; B.since = 0; B.door = 0; B.path = null; B.sat = true; B.act = ""; B.g.sits(R.chairs[B.seat].g); } } for (let i = 0; i < 9; i++) if (!this.S.on(i)) R.table.gone(i, true);  const s = R.wide ? [R.x + 0.28, R.z - 2.35] : [R.x + (R.door.x > R.x ? 0.52 : -0.52), R.z - 2.02]; const y = [R.phone.position.x + Math.sign(R.phone.position.x - R.door.x) * 0.02, -2.32]; this.spots_ = [y, s].map(([x, z]) => { const q = R.G.worldToLocal(new V(x, 0, z)); return { x: q.x, z: q.z, h: Math.atan2(R.x - x, R.z + 0.4 - z) - R.G.rotation.y }; }); { const o = this.L.obj, q = this.spots_[this.phase === "bell" ? 0 : 1]; o.position.set(q.x, 0, q.z); o.rotation.y = q.h; } this.still.stop(R.x);
    }
    on(u, lane) { const L = this.len, W = this.way, n = W.length; u = ((u % this.all) + this.all) % this.all; let i = 0; while (i < n - 1 && L[i + 1] <= u) i++; const k = (u - L[i]) / Math.max(1e-6, L[i + 1] - L[i]), p = W[i], q = W[(i + 1) % n], x = lerp(p[0], q[0], k), z = lerp(p[1], q[1], k), dx = x - this.R.x, dz = z - this.R.z, d = Math.hypot(dx, dz) || 1; return [x + dx / d * lane, z + dz / d * lane]; }

    /** Whom a finger means: they sit close behind one another, so it's whose face is nearest, not whose box is in front. (null: nobody near: then as everywhere else, still.js) */
    meant(x, y) {
        const st = this.still, r = st.el.getBoundingClientRect(), v = this.v_ || (this.v_ = new V()), c = this.set.camera, U = r.height / (2 * Math.tan(c.fov * PI / 360)); c.updateMatrixWorld(); let best = null, bd = 1e9; if (this.phase === "bell") return null;
        for (const T of st.things) { if (T.off) continue; const g = !!T.B; v.set(T.p.x, (g ? 1.02 : 0.52) + T.y * 0.5, T.p.z); if (g && T.B.k < 0.5) v.y = 1.35; const far = v.distanceTo(c.position); v.project(c); const px = (v.x + 1) / 2 * r.width + r.left, py = (1 - v.y) / 2 * r.height + r.top, h = U / far * (g ? 0.16 : 0.10), dx = (x - px) * 0.72, dy = Math.max(0, Math.abs(y - py) - h), d = Math.hypot(dx, dy); if (d < bd && d < Math.max(26, U / far * 0.24)) { bd = d; best = T; } }
        if (!best) return null; st.q.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); st.ray.setFromCamera(st.q, c); return { T: best, at: new V(best.p.x, best.B ? 1.0 : 0.5, best.p.z) };
    }
    // ── the hand: the same as in chapter 1, only that what one lifts gets up and goes by itself ──
    /** seat(): which chair one has pointed at */
    hand(seat) {
        const me = this; let T = null; return {
            start() { T = me.still.drag ? me.still.drag.T : null; me.idle = 0; me.pulls = false; const n = T && T.B ? T.B.n : null; me.fresh = false; if (me.phase !== "seats") return; if (me.plan && !me.last) { me.plan = null; me.pt = Math.min(me.pt, EVE.secs - 25); } if (!me.held && n) { me.take(n); me.fresh = true; } else if (me.held && !n) { me.go(me.held, seat()); me.pulls = "done"; } },
            move() { const D = me.still.drag; if (!D || D.far < 14 || me.phase !== "seats" || me.pulls === "done") return; const n = T && T.B ? T.B.n : null; if (!me.pulls && n) { if (me.held !== n) me.take(n); me.pulls = true; } if (me.pulls) { me.aimAt(me.nearest(D.x, D.y)); me.away = clamp((D.far - 14) / 90); } },
            end(p, tap) { const D = me.pulls; me.pulls = false; me.away = 0; if (D === true) { const a = me.aim; me.aimAt(null); if (a != null && me.held && a !== me.S.at[me.held]) me.go(me.held, a); else if (!tap) me.down(null); } },
            tap() { const n = T && T.B ? T.B.n : null; if (me.phase !== "seats" || !n) return; if (me.fresh) return; if (me.held === n) me.down(null); else if (me.held) me.go(me.held, seat()); } };
    }
    take(n) { this.held = n; this.heldT = EVE.keeps; this.touched = true; this.log.push([this.t, "take", n]); const B = this.G[n]; if (B.k >= 1) B.g.lifted(1); }
    /** down again, on the same chair */
    down() { const n = this.held; if (!n) return; this.held = null; const B = this.G[n]; B.g.lifted(0); this.still.drop(B.T); this.aimAt(null); }
    /** the chair a finger that pulls somebody points at */
    nearest(x, y) { const v = new V(), r = this.still.el.getBoundingClientRect(); let b = null, bd = EVE.near; for (const c of this.C) { v.set(c.x, 0.62, c.z).project(this.set.camera); const d = Math.hypot((v.x + 1) / 2 * r.width + r.left - x, (1 - v.y) / 2 * r.height + r.top - y); if (d < bd) { bd = d; b = c.i; } } return b; }
    aimAt(i) { if (this.aim === i) return; this.aim = i; if (i == null || this.held && this.S.at[this.held] === i) return; const o = this.S.on(i), T = o ? this.G[o].T : this.C[i].T; T.vy += 0.55; T.y += 0.001; T.wob = 0.05; T.ph = 0; tone(240, 0.05, "triangle", 0.05, 300); rumble(0.06, 0.1, 40); }
    go(n, c, by = "hand") {
        if (c == null || this.S.at[n] === c || by === "hand" && this.last) { this.down(); return; }          /* (when it's late, what Ima says goes) */ const o = this.S.go(n, c), B = this.G[n]; this.moves++; this.log.push([this.t, by, n, c, o]); if (this.held === n) this.down(); for (const q of [n, o]) if (q) this.G[q].fast = 0;
        if (by === "hand" && !this.said[n] && LINE[n] && talk.idle()) { this.said[n] = true; talk.say(LINE[n], 0.2); } else if (by !== "hand" && !this.said["!" + n]) this.said["!" + n] = true; void B; noise(0.10, 0.10, 380); tone(130, 0.10, "sine", 0.07, 90);
    }

    // ── 2.1: the button by the door ──
    press() { if (this.phase !== "bell" || !this.rang) return; this.idle = 0; this.asks = Math.min(COMES.length - this.in_, this.asks + 1); this.R.lamp.material.emissiveIntensity = 0.2; noise(0.5, 0.05, 2200); tone(118, 0.45, "square", 0.035); rumble(0.2, 0.2, 120); }
    bells(dt) {
        const R = this.R; if (!this.rang && this.t > 1.4) { this.rang = true; this.buzz = 0; talk.say("saytheyknow", 0.5); } if (this.rang && this.in_ + this.asks < COMES.length) { this.buzz -= dt; if (this.buzz <= 0) { this.buzz = this.in_ ? 3.2 : 1.7; for (const w of [0, 0.22]) { tone(92, 0.16, "square", 0.045, 0, w); noise(0.16, 0.03, 900, w); } this.bell.wob = 0.10; this.bell.ph = 0; } }
        const T = this.bell; R.phone.rotation.z = T.wob * sin(T.ph) * 1.6; R.phone.position.y = 1.42 + T.y * 0.35; R.lamp.material.emissiveIntensity = this.rang && this.in_ < COMES.length ? 0.6 + 0.9 * Math.max(0, sin(this.t * 7)) : 0.05;
        this.gap = Math.max(0, (this.gap || 0) - dt); if (this.rang && !this.asks && this.in_ < COMES.length && this.idle > (this.in_ ? EVE.next : EVE.come)) { this.asks = 1; this.idle = this.in_ ? 0.6 : 0; }
        if (this.asks && !this.gap && (this.in_ < COMES.length)) { const n = COMES[this.in_++]; this.asks--; this.gap = 0.75; const B = this.G[n]; B.here = true; B.T.off = false; B.obj.visible = true; B.k = 0; B.out = 1; B.door = 1; B.x = R.door.x; B.z = R.door.z - 0.5; B.h = 0; B.obj.position.set(B.x, 0, B.z); B.obj.rotation.set(0, 0, 0); this.ajar = 1.2; B.brings = true; if (n === "bubbe") R.table.bowl.visible = true; B.g.brings(n === "bubbe" ? R.table.bowl : undefined); if (n === "ima") { this.dp.t = 3; talk.say("smallsign", 0.6); talk.say("wheresmypot", 1.2); } }
        this.ajar = Math.max(0, (this.ajar || 0) - dt); this.dk = clamp((this.dk || 0) + (this.ajar > 0 ? dt * 3.5 : -dt * 2)); R.open(this.dk);
        if (this.in_ >= COMES.length && WHO8.every(n => this.G[n].k >= 1) && talk.idle()) { this.phase = "seats"; this.pt = 0; this.idle = 0; this.bell.off = true; }
    }

    // ── each of them, every frame. What counts is only where they want to be: whoever's sent somewhere else on the way turns round on the way ──
    body(B, dt) {
        const R = this.R, S = this.S, g = B.g, want = B.want, c = this.C[want], T = B.T, home = B.seat === want && B.out <= 0; if (!B.here) return;
        if (B.k > 0 && !home && B.out <= 0) { if (B.sat !== false) { B.sat = false; g.lifted(0); g.rises(RISE); T.up = false; T.y = 0; T.vy = 0; } B.k = Math.max(0, B.k - dt / RISE); if (B.k <= 0) { B.u = this.len[B.seat]; const f = this.len[want] - B.u, a = this.all; B.dir = Math.abs(wrap(f / a * 2 * PI)) / 2 / PI * a; } }
        else if (!home) {
            if (B.door > 0) { const [x, z] = this.on(this.len[want], 0), A = this.way[4], back = R.wide ? [R.door.x, R.z - 1.45] : [R.door.x + (R.x - R.door.x) * 0.3, R.z - 1.80]; void A; if (!B.path) { let i0 = 0, bd = 1e9; for (let i = 0; i < 9; i++) { const d = Math.hypot(this.way[i][0] - back[0], this.way[i][1] - back[1]); if (d < bd) { bd = d; i0 = i; } } B.u = this.len[i0]; B.path = [back, this.way[i0]]; } void x; void z; }
            const v0 = Math.max(GAIT[B.n], 1.2) * (B.fast || 1); if (B.path && B.path.length) { const q = B.path[0], dx = q[0] - B.x, dz = q[1] - B.z, d = Math.hypot(dx, dz), s = Math.min(d, v0 * 1.35 * dt); if (d > 1e-4) { B.x += dx / d * s; B.z += dz / d * s; B.h += wrap(Math.atan2(dx, dz) - B.h) * soft(dt, 9); } if (d < 0.06) { B.path.shift(); if (!B.path.length) { B.door = 0; B.path = null; } } B.v = v0 * 1.35; }
            else {
                const a = this.all; let f = ((this.len[want] - B.u) % a + a) % a; if (f > a / 2) f -= a; const far = Math.abs(f), v = v0 * clamp(0.75 + far * 0.35, 1, 2.1); if (far > 0.02) { B.lane = lerp(B.lane || 0, f < 0 ? 0.26 : 0, soft(dt, 5)); B.u += Math.sign(f) * Math.min(far, v * dt); B.out = Math.min(1, B.out + dt / 0.24); if (far < 0.5) B.seat = want; } else { B.seat = want; B.out = Math.max(0, B.out - dt / 0.26); }
                if (B.out > 0) { const q = this.on(B.u, B.lane || 0), s = this.C[B.seat], w = 0.32 * sin(PI * ease(B.out)) * (B.side_ || 1), x = lerp(s.x + s.sx, q[0], ease(B.out)) - s.out[1] * w, z = lerp(s.z + s.sz, q[1], ease(B.out)) + s.out[0] * w, /* (past their own chair, not through it) */ dx = x - B.x, dz = z - B.z, d = Math.hypot(dx, dz); B.v = dt > 0 ? d / dt : 0; const to = far > 0.02 ? Math.atan2(dx, dz) : s.a; if (d > 1e-4 || far <= 0.02) B.h += wrap(to - B.h) * soft(dt, far > 0.02 ? 11 : 9); B.x = x; B.z = z; } else { B.seat = want; B.v = 0; }
            }
            T.y = 0; T.vy = 0; T.up = false;
        } else if (B.k < 1) { if (B.sat !== true) { B.sat = true; if (B.brings) { B.brings = false; const x = g.puts(); if (x) { R.G.add(x); x.position.set(...R.table.BOWL); x.rotation.set(0, 0, 0); tone(330, 0.2, "triangle", 0.10, 260); } } g.takesPlace(R.table, want); g.sits(c.g, SIT); g.does("eat"); B.act = ""; tone(150, 0.06, "sine", 0.06, 100); } B.v = 0; B.k = Math.min(1, B.k + dt / SIT); if (B.k >= 1) { noise(0.06, 0.12, 420); tone(105, 0.12, "sine", 0.12, 60); c.T.vs += 0.8; this.sat_(B); } }
        else if (B.sat !== true) { B.sat = true; g.takesPlace(R.table, want); g.sits(c.g); B.act = ""; }
        if (B.k > 0 || home) { const s = this.C[B.seat]; if (B.out <= 0) { B.x = s.x + s.sx; B.z = s.z + s.sz; B.h += wrap(s.a - B.h) * soft(dt, 14); } }
        // how it looks: chair and all a hand's breadth up, and a wobble
        const held = this.held === B.n, sit = home && B.k >= 1; if (held && !T.up && sit) { T.up = true; T.high = 1; } if (held) T.rest = 1; T.p.set(B.x, 0, B.z); T.ry = T.ryTo = B.h; T.to.copy(T.p); const o = g.obj; o.position.set(B.x, sit ? T.y : 0, B.z); const lean = held && this.aim != null ? wrap(Math.atan2(this.C[this.aim].x - B.x, this.C[this.aim].z - B.z) - B.h) : 0; B.lean = lerp(B.lean || 0, sin(lean) * 0.16 * (this.away || 0), soft(dt, 9)); o.rotation.set(sit ? T.wob * 0.7 * sin(T.ph * 0.83 + 1) : 0, B.h, (sit ? T.wob * sin(T.ph) : 0) - B.lean, "YXZ"); o.scale.set(1 + T.sq * 0.25, 1 - T.sq * 0.5, 1 + T.sq * 0.25);
        const walk = B.v > 0.15 && !home; g.walks(walk ? B.v : 0); if (sit) this.mind(B); g.update(dt);
    }
    /** what somebody who sits does: with whom they like, away from whom they don't */
    mind(B) {
        const g = B.g, q = this.S.sees(B.n), here = n => this.G[n].k >= 1 && this.G[n].seat === this.S.at[n], fit = q.fit.filter(here), bad = q.bad.filter(here), c = this.C[B.seat]; let act = "eat", turn = c.ry + ODD[B.n] * (fit.length ? 0 : 1), side = 1, w = null; const to = n => { const d = this.C[this.S.at[n]]; return wrap(Math.atan2(d.x - c.x, d.z - c.z) - c.ry); };
        c.nx = c.nz = 0; if (fit.length || bad.length) { const l = fit.length ? fit : bad; w = l.reduce((a, b) => (this.G[b].since > this.G[a].since ? b : a)); /* (between two: the one who has come last) */ const a = to(w); side = a > 0 ? 1 : -1; act = "pair"; if (fit.length) { turn = c.ry + (fit.length > 1 ? 0.12 * side : clamp(a, -0.55, 0.55) * 0.6); if (Math.cos(turn) < Math.cos(c.ry)) turn = c.ry + wrap(turn - c.ry) * 0.25; /* (not with their back to us: the body does the rest) */ if (fit.length < 2) { const d = this.C[this.S.at[w]], e = Math.hypot(d.x - c.x, d.z - c.z), m = clamp((e - 0.58) / 2, 0, 0.07) / e; c.nx = (d.x - c.x) * m; c.nz = (d.z - c.z) * m; } } else { turn = c.ry - side * 0.42; const d = this.C[this.S.at[w]], e = Math.hypot(d.x - c.x, d.z - c.z); c.nx = -(d.x - c.x) / e * 0.04; c.nz = -(d.z - c.z) / e * 0.04; } } else if ((this.S.at[B.n] + B.n.length) % 3 === 0) act = "sit";
        if (this.phase === "laugh" || this.phase === "over") { c.turn = c.ry + wrap(turn - c.ry) * 0.4; return; } c.turn = turn; const key = act + side + w; if (key !== B.act) { B.act = key; g.side = side; if (act === "pair") g.does("pair", { with: this.G[w].g, side }); else g.does(act, 0.5); }
    }
    sat_(B) { B.since = this.t; const n = this.S.pairs().length; if (n > (this.pn || 0)) this.fed = 1; this.pn = n; }

    // ── the noise of a table: forks when nobody has anything to say; the more get on, the lower and the fuller it is ──
    noise_(dt) {
        const h = this.S.happy(), P = this.phase; this.nt = (this.nt || 0) - dt; if (this.nt <= 0) { this.nt = rnd(0.35, 0.9) * (1 + h * 0.12); const n = rnd(1900, 3100); tone(n, 0.05, "sine", 0.028 / (1 + h * 0.3)); tone(n * 1.51, 0.03, "sine", 0.014 / (1 + h * 0.3)); }
        for (const n of WHO8) { const B = this.G[n], s = this.S.sees(n); if (!B.here || B.k < 1 || !s.fit.length || n === "zaidy" || n === "kaminer" || P === "laugh") continue; B.mt = (B.mt ?? rnd(0, 0.4)) - dt; if (B.mt > 0) continue; B.word = (B.word || 0) + 1; B.mt = B.word % 6 === 0 ? rnd(0.5, 1.1) : rnd(0.10, 0.19); const f = VOICE[n] * rnd(0.84, 1.18); tone(f, 0.10, "triangle", 0.030, f * rnd(0.85, 1.1)); }
        if (P === "laugh") { this.ha = (this.ha || 0) - dt; if (this.ha <= 0) { this.ha = 0.055; const l = WHO8.filter(n => this.G[n].g.now === "roar"), n = l[Math.floor(Math.random() * l.length)]; if (n) { const f = VOICE[n] * rnd(1.1, 1.5); tone(f, 0.09, "triangle", 0.05 * this.big, f * 0.8); } } }
    }
    // ── the laugh: from him, along the table to one end, to the other, and back ──
    laugh(short = false) { this.phase = "laugh"; this.pt = 0; this.big = 1; this.down(); this.W = laughs([...Array(9).keys()].map(i => this.S.on(i)).filter(Boolean).map(n => this.G[n].g).concat(this.L), { teller: this.G.robe.g, short, spoon: this.spoon }); this.still.open = false; this.log.push([this.t, "laugh", this.S.happy()]); K.know("seats", Array.from({ length: 9 }, (_, i) => this.S.on(i) || "")); K.know("happy", this.S.happy()); }
    laughs() { const W = this.W; if (this.spoon.obj.parent !== this.L.p.socket("head") && !this.fell) { this.fell = true; tone(2100, 0.05, "sine", 0.05); } if (W.t > W.secs - 0.9) { this.phase = "over"; this.over = true; if (this.o.end) this.o.end(); } }

    // ── nobody does anything, or it takes too long: Ima and Mrs. Adler ──
    helps(dt) { if (this.pt > EVE.secs && !this.last) { this.last = true; this.plan = null; this.down(); } this.ht = (this.ht || 0) - dt; if (this.ht > 0) return; if (!this.plan) { this.plan = this.S.sorted(); if (this.plan.length < 4) { const free = [...Array(9).keys()].find(i => !this.S.on(i)); void free; } } const q = this.plan.shift(); if (!q) return; this.go(q[0], q[1], "ima"); this.ht = 1.5; }
    // ── a stick, a key ──
    pad(P) { const st = this.still; if (this.phase === "bell") { if (P.confirm || P.interact) { this.bell.wob = 0.1; this.bell.vy += 0.6; this.press(); } return; } if (this.phase !== "seats") return; const s = st.sel; if (s !== this.was) { this.was = s; this.idle = 0; } if (P.confirm || P.interact) { this.idle = 0; if (!s) return void st.hop(0, 0); if (!this.held) { if (s.B) this.take(s.B.n); else s.wob = 0.075; } else if (s.B && s.B.n === this.held) this.down(); else this.go(this.held, s.B ? s.B.want : this.C.findIndex(c => c.T === s)); } if (P.back) this.down(); }

    update(dt, P) {
        if (this.gone) return; dt = Math.min(dt, 0.1); this.t += dt; this.pt += dt; this.idle += dt; const R = this.R, st = this.still, w = isWide(); if (w !== R.wide) { R.lay(w); this.places(); } const pad = P && input.device !== "touch"; if (pad) this.pad(P); st.update(dt, pad ? QUIET : null); if (this.held) { if (!st.drag && (this.heldT -= dt) <= 0 && !(pad && st.sel)) this.down(); }
        if (this.W && !this.W.done) this.W.update(dt); this.spoon.update(dt); for (const n of WHO8) this.body(this.G[n], dt); this.lulus(dt); this.dinas(dt);
        // a chair: turned the way whoever sits there wants to look, pushed back while they get up, up in the air with them
        const by = Array(9).fill(null), who = Array(9).fill(null); for (const n of WHO8) { const B = this.G[n]; if (!B.here) continue; if (B.out < 0.999 && !B.door) by[B.seat] = B; if (B.k >= 1 && B.out <= 0) who[B.seat] = B; }
        this.C.forEach((c, i) => { const B = by[i], s = who[i], T = c.T, back = B && B.k < 0.8 ? 0.34 : 0; c.back = lerp(c.back, back, soft(dt, 9)); if (!s) { c.turn = c.ry + 0.12 * sin(i * 2.1); c.nx = c.nz = 0; } c.sx = lerp(c.sx, c.nx, soft(dt, 3)); c.sz = lerp(c.sz, c.nz, soft(dt, 3)); c.a += wrap((c.turn ?? c.ry) - c.a) * soft(dt, 5); T.off = !!B || this.phase !== "seats"; const Y = s ? s.T : T, X = s && s.obj; T.p.set(c.x + c.sx + c.out[0] * c.back, 0, c.z + c.sz + c.out[1] * c.back); T.to.copy(T.p); T.ry = T.ryTo = c.a; c.g.position.set(T.p.x, Y.y, T.p.z); if (X) { c.g.position.set(X.position.x, X.position.y, X.position.z); c.g.rotation.copy(X.rotation); } else c.g.rotation.set(T.wob * 0.7 * sin(T.ph * 0.83 + 1), c.a, T.wob * sin(T.ph), "YXZ"); c.g.scale.set(1, 1 - Y.sq * 0.4, 1); if (c.kind === OWN && this.phase === "bell") c.g.visible = this.G.adler.here && !this.G.adler.brings; else c.g.visible = true; });
        if (this.phase === "bell") this.bells(dt); else if (this.dk > 0) { this.dk = clamp(this.dk - dt * 2); R.open(this.dk); }
        const all = WHO8.every(n => this.G[n].k >= 1 && this.G[n].seat === this.G[n].want), h = this.S.happy(); if (this.phase === "seats") {
            this.calm = h < LAUGHS ? 0 : this.calm + (all && !this.held ? dt : 0);          /* (whoever goes on trying doesn't keep the table from laughing, as long as six are happy) */ if (!this.touched && this.idle > EVE.calls && all) { this.call = (this.call || 0) - dt; if (this.call <= 0) { this.call = 3.4; const l = COMES.filter(n => !this.S.glad(n)), n = l[this.cn = ((this.cn || 0) + 3) % l.length], T = this.G[n].T; T.vy = 1.25; T.y = 0.002; T.wob = 0.05; T.ph = 0; } }
            if (h >= LAUGHS && all && !this.held && this.calm > (this.plan ? EVE.soon : EVE.settled)) this.laugh(!!this.plan); else if (this.plan || this.pt > EVE.secs || this.idle > (this.touched ? EVE.alone * 1.6 : EVE.alone)) this.helps(dt);
        } else if (this.phase === "laugh") this.laughs(dt);
        this.warm += clamp((this.phase === "bell" ? this.in_ * 0.02 : h / 8 + (this.phase === "seats" ? 0 : 0.15)) - this.warm, -dt * 0.5, dt * 0.35); R.warm(clamp(this.warm)); this.noise_(dt); talk.tick(dt);
    }
    lulus(dt) { const L = this.L, o = L.obj, q = this.spots_[this.phase === "bell" ? 0 : 1], dx = q.x - o.position.x, dz = q.z - o.position.z, d = Math.hypot(dx, dz), v = d > 0.03 ? 1.1 : 0; if (v) { const m = Math.min(d, v * dt) / d; o.position.x += dx * m; o.position.z += dz * m; } o.rotation.y += wrap((v ? Math.atan2(dx, dz) : q.h) - o.rotation.y) * soft(dt, 7); L.walks(v); const s = talk.speaking(), n = s && this.G[s] ? s : this.held; if (this.phase !== "laugh" && this.phase !== "over") { L.look(n && this.G[n] ? this.G[n].g : null); const h = this.S.happy(), f = h > 4 ? "laugh" : h > 1 ? "smile" : "doubt"; if (f !== this.lf) { this.lf = f; L.p.feel(f); } } L.update(dt); }
    /** She's under the table, and comes up somewhere else every time */
    dinas(dt) { const q = this.dp, d = this.d; if (this.phase === "bell" && (!this.G.ima.here || this.G.ima.door)) return; q.t -= dt; if (q.t < 0) { q.t = q.up ? rnd(3.5, 6.5) : rnd(3, 4.6); q.up = !q.up; if (q.up) { if (!d.obj.visible) { d.obj.visible = true; d.obj.position.set(-0.6, 0, 0); } const l = SPOTS(this.R.wide); q.i = (q.i + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length; d.pops(...l[q.i]); } else d.ducks(); } d.update(dt); }
    free() { if (this.gone) return; this.gone = true; talk.hush(); this.still.free(); if (this.L.p.free) this.L.p.free(); for (const n of WHO8) this.G[n].g.dispose(); this.R.free(); }
}
const QUIET = {};
