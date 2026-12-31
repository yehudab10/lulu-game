// features/athome/stays.js — HER ROOM IN CHAPTER 3: the same still picture as in chapter 1 (settle.js), everything where the player has left it, and she's at home in it for half a minute. What's sent to her stands about (presents.js). Nothing can be moved now, and nothing here is ever saved.
//     class X extends Stays { constructor(o) { super({ ...o, hour }); } script() { return async () => { … } } every(dt, use) {} away() {} }     hour: 0 morning … 1 night
//     S.sits(eats)                  on the couch (or whatever she has for one), the lamp beside it on
//     S.place(obj, wants, r)        a thing on the floor, as near to one of these as there's room: [[x, z] …] in the room's meters → { x, z }
//     S.wait(s), S.when(f, max), S.Z.over(s, k => …), S.say(id), await S.hand(where, most)   as in walkin.js
//     S.looks(view | null)          another picture instead of the room (across.js)
import * as THREE from "three";
import { glyph } from "../../input.js";
import { ctx } from "../../core/ctx.js";
import * as HUD from "../../hud.js";
import * as talk from "../fivemin/talk.js";
import { waits } from "../fivemin/waits.js";
import { promptAt } from "../fivemin/night.js";
import { Settle } from "./settle.js";
import { STILL } from "./still.js";
import { USE } from "./living.js";
import { Home } from "./home.js";
import { STUFF } from "../apartments/stuff.js";
import { flowers, stack } from "./presents.js";
import { tone } from "./sound.js";
export const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = cl(k), k * k * (3 - 2 * k));
/** half as wide as she is, shoulders and elbows, and a hand's breadth of air */
const HER = 0.42;
const SEATS = ["couch", "tub", "boat", "spin", "bed"], FIRST = ["velvet", "brass", "goodlamp"];
export class Stays extends Settle {
    constructor(o) {
        const got = o.got || []; super({ ...o, got: got.some(k => STUFF[k] && SEATS.includes(STUFF[k].kind)) ? got : [...new Set([...got, ...FIRST])] /* (whoever jumps in here: the hook always leaves her the couch and the bed) */, save: null, day: 1e9, pot: "stove", wakes: false, then: null }); this.next_ = o.then || null; this.wave = null; this.Z = waits(); this.said = []; this.asks = null; this.hour = o.hour ?? 1; this.life.wait = 1e9; const st = this.still; st.keep = true; st.mute = true; st.on.floor = () => { }; st.on.room = null; st.on.land = () => { }; st.on.pick = () => { }; Object.defineProperty(st, "marks", { get: () => [this.mid || 0] });
        this.ready = this.ready.then(() => { this.things.forEach(T => { T.pull = { low: true, start() { }, move() { }, end() { }, tap: () => this.taps(T) }; }); this.life.me.pull = { low: true, start() { }, move() { }, end() { }, tap: () => this.taps(this.life.me) }; { const C = this.get("carpet"); /* (she has lived here for a while) */ if (C && C.piece.rolled > 0) { C.piece.rolled = 0; C.open_ = true; C.piece.tick(); } } this.life.wait = 1e9; this.life.path = []; this.life.phase = "idle"; this.dusk = this.hour; this.sets(); this.set_ = true; st.stop(this.mid); this.update(0.001, null); this.idle = 0; this.t = 0; const f = this.script(); f().catch(e => { if (!this.gone) console.error("[story] " + this.constructor.name, e); }); });
    }
    /** what stands where, before one sees it */
    sets() { }
    script() { return async () => { }; }
    /** her clock on the wall, if she has it: this late (and ten minutes slow, it always has been) */
    shows(h, m) { const C = this.get("clock"); if (!C) return; const f = C.piece.tick, [, , hh, mm] = C.piece.obj.children, v = h * 60 + m - 10; C.piece.tick = (...a) => { f.apply(C.piece, a); const q = v + this.t / 60; hh.rotation.z = -(q / 60 % 12) * PI / 6; mm.rotation.z = -(q % 60) * PI / 30; }; }
    /** touched: it does what a thing does that's touched, and nothing more */
    taps(T) { if (T.person || T.roll) return; if (T.kind === "lamp") return void this.turnOn(T, !T.on); if (T.wall) { T.swing.v += 0.8; return; } if (T.hang) return void (T.sw.vx += 0.6); T.quiet = true; T.vy = 0.8; T.y = 0.001; T.wob = 0.03; T.ph = 0; tone(180 / T.heavy, 0.06, "triangle", 0.05, 240 / T.heavy); }
    /** Where she sat on her first evening, or where she'd sit now: first of all where one sees her face (settle.js › sees), then the couch, then by a lamp */
    get seat_() { const lamps = this.lampsOf(), near = T => lamps.find(q => Math.hypot(q.p.x - T.p.x, q.p.z - T.p.z) < 2.9); return this.things.filter(T => SEATS.includes(T.kind) && T.body && !T.flat).sort((a, b) => this.sees(b) - this.sees(a) || (Home.looks(b) > 0.3) - (Home.looks(a) > 0.3) || (Home.looks(b) > -0.2) - (Home.looks(a) > -0.2) || (b.kind === "couch") - (a.kind === "couch") || !!near(b) - !!near(a) || SEATS.indexOf(a.kind) - SEATS.indexOf(b.kind))[0] || null; }
    /** Which way she looks on it: in a bed, the tub, the boat, on the beanbag she sits the way round that shows her face (home.js › other); a chair is turned toward us */
    facing(T) { const a = Math.atan2(Math.sin(T.ry), Math.cos(T.ry)); return T.kind === "spin" ? cl(a, -0.6, 0.6) : T.ry + (USE[T.kind].face || 0) + (this.life.other ? PI : 0); }
    sits(eats = false) {
        const S = this.life, T = this.sat_ = this.seat_; this.evening = 1; this.eats = false; if (T) { const U = USE[T.kind], b = T.body; if (Home.looks(T) < -0.2) { T.ry = T.ryTo = b.a = T.ry + PI; b.c = Math.cos(b.a); b.s = Math.sin(b.a); } /* (they've all got their backs to us: she has turned this one round. It isn't saved.) */ S.u_ = 0; S.seat_ = 0; S.other = Home.either(T) && Math.cos(T.ry + (U.face || 0)) < -0.1; S.on_ = T; S.U = U; S.phase = "use"; S.sat = 1; S.t = 1e9; S.lying = false; S.place(T, U); S.h = this.facing(T); if (S.chair >= 0) { const c = T.piece.chairs[0]; c.x = S.h - T.ry; c.v = 0; } this.still.stop(T.p.x); } this.pose_ = S.legs ? "Legs" : ""; const L = this.lampsOf().find(q => T && Math.hypot(q.p.x - T.p.x, q.p.z - T.p.z) < 3.2) || this.lampsOf()[0]; for (const q of this.things) if (q.kind === "lamp" || q.kind === "disco") q.on = q === L; this.lamp_ = L; if (eats) { this.eats = true; this.L.pose(S.legs ? "soupLegs" : "soup", 0); } else this.L.pose(S.legs ? "legs" : "sit", 0);
        this.middle();
    }
    /** half as wide as the picture is, upright, at a height and a depth of the room */
    half(y, z) { const S = STILL.up, a = S.down * PI / 180; return Math.tan(S.fov / 2 * PI / 180) * innerWidth / innerHeight * ((S.z - z) * Math.cos(a) + (S.y - y) * Math.sin(a)); }
    /** The middle of the picture: sideways the middle of the room she's in. Upright: 1. her whole head and shoulders are in it, wherever she sits; 2. it doesn't look past the wall at the end (as far out as in still.js, minds()); 3. a little toward the lamp, if that's near enough to be in it, too (lamp: false: she's in the very middle) */
    middle(x0 = this.life.p.x, lamp = true) { const P = this.flat.stops, st = this.still, near = P.reduce((b, c) => (Math.abs(c - x0) < Math.abs(b - x0) ? c : b)); if (innerWidth >= innerHeight) this.mid = near; else { const S = STILL.up, L = lamp && this.lamp_, d = L ? L.p.x - x0 : 9, far = Math.max(S.step / 2, S.step - 1.5 * Math.tan(S.fov / 2 * PI / 180) * innerWidth / innerHeight - 0.1), me = this.life.p, m = Math.max(0, this.half(1.25, me.z) - HER); this.mid = cl(cl(x0 + (Math.abs(d) < 1.7 ? cl(d / 2, -0.45, 0.45) : 0), near - far, near + far), me.x - m, me.x + m); } st.stop(this.mid); return this.mid; }
    follows() { const k = innerWidth >= innerHeight; if (k !== this.was_) { this.was_ = k; this.middle(this.at0 ?? this.life.p.x, !this.alone_); } }
    // (settle.js' day: nobody pushes anything, nobody sits down by herself, nothing gets dark)
    hello() { } alone() { } hanging() { } night_() { } keep() { } unpack() { } touch() { this.idle = 0; } knock() { }
    potted() { super.potted(); if (this.pots_) this.lid.visible = false; }
    /** a thing on the floor, on the nearest free spot to one of these places (ok: (x, z) → may it stand there?) */
    place(obj, wants, r, more = 0, ok = null) {
        const st = this.still, B = this.flat.bounds, H = this.life.p, L = this.floor.list.filter(b => !b.off), box = this.stood || (this.stood = []), free = (x, z) => x > B.x0 - 0.25 + r && x < B.x1 + 0.25 - r && z > B.z0 - 0.28 + r && z < 1.75 && !L.some(b => { const u = Math.abs((x - b.x) * b.c - (z - b.z) * b.s), v = Math.abs((x - b.x) * b.s + (z - b.z) * b.c); return u < b.hx + r && v < b.hz + r; }) && !box.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + 0.02) && !(z > H.z - 0.1 && Math.abs(x - H.x) < 0.36 + r * 0.6 && z < H.z + 1.6) && !(Math.abs(x - (this.flat.door.position.x * -1)) < 0.55 + r && z < -1.5);
        let best = null, bd = 1e9; for (const [wx, wz] of wants) for (let u = -1.6; u <= 1.6; u += 0.1) for (let v = -1.6; v <= 1.6; v += 0.1) { const e = Math.hypot(u, v) + (wants[0][0] === wx && wants[0][1] === wz ? 0 : 0.2); if (e < bd && free(wx + u, wz + v) && (!ok || ok(wx + u, wz + v))) { bd = e; best = [wx + u, wz + v]; } } if (!best) return null; box.push([...best, r + more]); obj.position.set(best[0], 0, best[1]); this.set.add(obj); void st; return { x: best[0], z: best[1] };
    }
    /** all the flowers there's room for, in the picture, not before her */
    blooms(n, x0 = this.mid) { const w = innerWidth >= innerHeight ? 2.7 : 1.15, R = [[-1, -1.9], [1, -1.7], [-0.6, -2.2], [0.72, -2.3], [-0.95, 0.2], [0.95, 0.35], [0.3, -2.3], [-0.3, -2.2], [-0.8, -0.8], [0.85, -0.6], [-0.7, 1.0], [0.75, 1.1]]; for (let i = 0; i < n; i++) { const o = flowers(this.R.own, i); if (!this.place(o, [[x0 + R[i % 12][0] * w, R[i % 12][1]]], 0.17)) { o.geometry.dispose(); continue; } o.rotation.y = i * 1.3; o.scale.setScalar(1.0 + 0.12 * (i % 3)); } }
    /** Ima's, on the stove */
    potsOn(n) { const o = this.pots_ = stack(this.R.own, n); o.position.set(this.stove.x, this.stove.y, this.stove.z); this.set.add(o); }
    wait(s) { return this.Z.wait(s); } when(f, m) { return this.Z.when(f, m); }
    say(id) { this.said.push(id); return talk.say(id); }
    async hand(where, most) { const q = this.asks = promptAt.q = { where, hit: false }, ok = await this.when(() => q.hit, most); if (this.asks === q) this.asks = null; return ok; }
    /** another corner of her own room, from close by: [x, y, z, x, y, z, fov]; null: the whole picture again */
    corner(v) { this.near_ = v; }
    /** the pots on the stove, and nobody there */
    get kitchen() { const { x, y, z } = this.stove, w = innerWidth >= innerHeight, B = this.flat.bounds, s = x > (B.x0 + B.x1) / 2 ? -1 : 1; return w ? [x + s * 1.75, y + 0.50, z + 0.45, x, y + 0.20, z + 0.05, 38] : [x + s * 1.95, y + 0.58, z + 0.30, x, y + 0.10, z, 48]; }
    looks(A) { this.seen = A; if (A) A.show(); else this.set.show(); }
    update(dt, P) {
        dt = Math.min(dt, 0.05); const use = !!(P && (P.interact || P.confirm)), d = this.dusk; if (use && this.asks) this.asks.hit = true; if (this.sat_) { const S = this.life; S.t = 1e9; S.wait = 1e9; } else if (!this.life.path.length && this.life.phase !== "walk") this.life.wait = 1e9; const c = this.life.chair; if (c >= 0 && this.life.on_) { const q = this.life.on_.piece.chairs[c]; const to = this.facing(this.life.on_) - this.life.on_.ry - q.x; q.v += (Math.atan2(Math.sin(to), Math.cos(to)) * 26 - q.v * 6) * dt; }
        this.again = 9; this.pump = 0; const p = P && { ...P, confirm: false, interact: false }; super.update(dt, p); if (this.dusk !== d && d < 1) this.dusk = this.hour; this.Z.tick(dt); if (this.near_) { const q = this.near_, c = this.set.camera; c.position.set(q[0], q[1], q[2]); c.fov = q[6]; c.updateProjectionMatrix(); c.lookAt(q[3], q[4], q[5]); c.updateMatrixWorld(); this.far_ = true; } else if (this.far_) { this.far_ = false; this.still.stop(this.mid); } if (this.every && this.set_) this.every(dt, use); if (this.seen) this.seen.update(dt); if (this.gone) return;
        const w = this.asks && this.asks.where; if (w && !ctx.paused && !this.seen && !this.near_) { const v = typeof w === "function" ? w() : w; promptAt(glyph("interact"), v, this.set.camera, 0); } else HUD.prompt("");
    }
    /** It's over: the last picture stays until the next one is there */
    ends() { if (this.over) return; this.over = this.done = true; if (this.next_) this.then_ = this.next_; }
    free() { HUD.prompt(""); if (this.away) this.away(); super.free(); }
}
