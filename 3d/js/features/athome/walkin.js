// features/athome/walkin.js — A SCENE ONE WALKS ABOUT IN (chapter 1: 1.3 lobby.js, 1.4 bare.js): the stick, one ✋, people who go where they're told, pictures cut one after the other and a lens that follows her in between.
//     class X extends Scene { constructor(o) { super(o); … this.go(async () => { … }) } }      show(new X(o))      what the scene has to say itself: every(dt, use) once a frame, away() when it's thrown away
//     S.use(set, box)                 this set is on now; box { x0, x1, z0, z1 }: where the lens may stand while it follows (null: anywhere)
//     S.person(key, folk, set)        → p: put(x, z, h) · await go([[x, z] …], v, face) · pose(name) · p.f the Folk itself · p.hand, p.hand2 = { x, y, z, w, left }: the palm is there, till it's null
//     S.lower = { name: [up, wide] }  how much a picture gives way to the line on a small phone (talk.js: lower)
//     S.cut(name, over)               a picture out of S.SHOTS: { up: [x, y, z, x, y, z, fov], wide: […], to: { up, wide }, sec, light }; over: seconds to get there from the last one, 0: a cut
//     S.follow({ yaw, d, h, … })      behind her; the player walks (S.free = true). S.solid: boxes she goes round
//     await S.hand(where, most)       ✋ over a point of the room, until it's pressed (true) or `most` seconds are over (false: then the scene goes on by itself)
//     ONE THING, ONE TAP              where one ✋ is offered, a short tap anywhere in the lower two thirds of the picture is a press on it (ONE, at the end). S.notIt(): this finger meant something of the scene's own, another button for instance
//     S.say(id)                       a line; S.on[id] = what one does with it
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import { waits } from "../fivemin/waits.js";
import { faces } from "../fivemin/guard.js";
import { promptAt } from "../fivemin/night.js";
import { isWide } from "./still.js";
import "./lines.js";
export const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
const _a = new V3(), _b = new V3(), _c = new V3();
let N = null, D = null; export const now = () => N;
export function show(n) { N = n; setState("smHere"); }

/** Seconds of walking about without anything having come of it */
const LOST = 75;
export class Scene {
    constructor(o = {}) { this.o = o; this.t = 0; this.idle = 0; this.st = 0; this.Z = waits(); this.folk = []; this.on = {}; this.SHOTS = {}; this.said = []; this.solid = []; this.free = false; this.hot = null; this.asks = null; this.snap = true; this.shot = ""; this.c = new V3(); this.l = new V3(0, 0, -1); this.fov = 50; this.over = 0; this.F = null; this.speed = 1.55; this.shake = 0; if (!o.held) talk.hush(); }
    use(set, box = null) { this.set = set; this.box = box; this.snap = true; set.camera.near = 0.06; if (N === this) set.show(); }
    /** MADE WHILE ANOTHER ONE IS STILL PLAYING (o.held: chapter.js › early): a little a frame (makes: a generator, one yield between two pieces), and nothing of it begins before it's there (starts) */
    made(job) { if (this.o.held) this.making = job; else while (!job.next().done); }
    starts() { this.o.held = false; talk.hush(); const L = this.later_ || []; this.later_ = null; for (const f of L) this.go(f); }
    /** The script. It stops where it is when the scene is thrown away */
    go(f) { if (this.o.held) { (this.later_ || (this.later_ = [])).push(f); return; } f().catch(e => { if (!this.gone) console.error("[story] " + this.constructor.name, e); }); }
    wait(s) { return this.Z.wait(s); } when(f, max) { return this.Z.when(f, max); }

    // ── people ──
    person(key, f, set = this.set) {
        const S = this, p = { key, f, x: 0, y: 0, z: 0, h: 0, v: 0, way: [], top: 1, still: "stand", turn: null, hand: null, hand2: null }; set.scene.add(f.obj); this.folk.push(p); return Object.assign(p, {
            put(x, z, h = p.h, y = 0) { Object.assign(p, { x, z, h, y, v: 0, way: [], turn: null }); f.obj.visible = true; f.obj.position.set(x, y, z); f.obj.rotation.set(0, h, 0); return p; },
            to(set2) { set2.scene.add(f.obj); return p; },
            go(way, v = 1.1, face = null) { const was = p.res; p.res = null; if (was) was(false); return new Promise(res => { p.way = way.map(q => [...q]); p.top = v; p.face = face; p.res = res; }); },
            stop() { p.way = []; const r = p.res; p.res = null; if (r) r(false); return p; },
            pose(n, s = 0.4) { p.still = n; p.walks = false; f.pose(n, s); return p; },
            tick(dt) {
                const q = p.way[0]; let v = 0; if (q) { const dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz), s = Math.min(d, p.top * dt); if (d > 1e-3) { p.x += dx / d * s; p.z += dz / d * s; p.h += wrap(Math.atan2(dx, dz) - p.h) * tau(dt, 7); } v = p.top; if (d < 0.05) p.way.shift(); if (!p.way.length) { p.turn = p.face; const r = p.res; p.res = null; if (r) r(true); } }
                if (p.stick) { v = p.stick; p.stick = 0; p.turn = null; } if (p.turn != null) p.h += wrap(p.turn - p.h) * tau(dt, 6); p.v += (v - p.v) * tau(dt, 10); const w = p.v > 0.15; if (w !== p.walks) { p.walks = w; if (p.still === "stand") f.pose(w ? "walk" : "stand", 0.3); }
                f.obj.position.set(p.x, p.y, p.z); f.obj.rotation.set(p.bow || 0, p.h, 0); if (f.reachOut) for (const h of [p.hand, p.hand2]) { if (h) { f.hand = h; f.reachOut(); } } else { f.hand = p.hand; f.hand2 = p.hand2; } f.update(dt, { walk: w ? p.v : 0, talk: talk.speaking() === key }); if (p.v > 0.15 && p.steps) { p.sd = (p.sd || 0) + p.v * dt; if (p.sd > 0.66) { p.sd = 0; p.steps(); } } void S;
            } });
    }
    /** out of whatever is solid */
    clear(x, z, r = 0.24) { const B = this.bounds; if (B) { x = cl(x, B.x0, B.x1); z = cl(z, B.z0, B.z1); } for (const s of this.solid) if (s.on !== false && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r) { const q = [[s.x0 - r - x, 0], [s.x1 + r - x, 0], [0, s.z0 - r - z], [0, s.z1 + r - z]].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0]; x += q[0]; z += q[1]; } return [x, z]; }
    /** With the stick, as the picture stands. → she walks */
    stick(dt) {
        const x = input.moveX || 0, y = -(input.moveY || 0), l = Math.min(1, Math.hypot(x, y)), L = this.L; if (l < 0.22) return false; if (L.way.length) L.stop(); const a = this.yaw + (this.off || 0) - Math.atan2(x, y), v = this.speed * (0.45 + 0.55 * l); L.h += wrap(a - L.h) * tau(dt, 9); const [nx, nz] = this.clear(L.x + Math.sin(a) * v * dt, L.z + Math.cos(a) * v * dt); L.stick = Math.max(0.2, Math.hypot(nx - L.x, nz - L.z) / (dt || 1)); L.x = nx; L.z = nz; return true;
    }

    // ── words, the hand ──
    say(id) { this.said.push(id); const f = this.on[id]; if (f) this.Z.when(() => talk.log[talk.log.length - 1] === id && talk.speaking(), 8).then(ok => { if (ok && !this.gone) f(); }); return talk.say(id); }
    async hand(where, most = 1e9) { const q = this.asks = { where, hit: false }; promptAt.q = q; const ok = await this.when(() => q.hit, most); if (this.asks === q) this.asks = null; return ok; }

    notIt() { D = null; }

    // ── the lens ──
    cut(name, over = 0) { const S = this.SHOTS[name]; if (!S) return void console.error("[story] no picture", name); this.F = null; this.shot = name; this.S = S; this.st = 0; this.over = over; this.lo0 = this.lo || 0; if (over) { this.c0 = this.c.clone(); this.l0 = this.l.clone(); this.f0 = this.fov; } else this.snap = true; faces(this.set.camera, ...(S.about || []).map(k => this[k] && this[k].f)); if (S.go) S.go(); }
    follow(o = {}) { const was = this.shot === "follow"; this.F = Object.assign({ d: 3.1, h: 1.98, look: 1.10, fov: [56, 44], ahead: 0.9, lag: 1.4 }, o); this.shot = "follow"; this.S = null; this.st = 0; this.over = o.over || 0; this.lo0 = this.lo || 0; if (o.yaw != null) this.yaw = o.yaw; if (this.over) { this.c0 = this.c.clone(); this.l0 = this.l.clone(); this.f0 = this.fov; } else if (!was) this.snap = true; this.free = true; faces(this.set.camera); }
    lens(dt) {
        const w = isWide(), cam = this.set.camera, L = this.L; let c = _a, l = _b, f; this.st += dt; if (this.F) {
            const F = this.F, d = F.d * (w ? 1.12 : 1); if (L.v > 0.2 && !F.fixed) this.yaw += wrap(L.h - this.yaw) * tau(dt, F.lag * cl(1.3 - Math.abs(wrap(L.h - this.yaw)) / 2.6));
            // her back to a wall: the lens goes round her until there's room, rather than up over her head
            const B = this.box && this.box(L), at = o => { const a = this.yaw + o + (F.by || 0), x = L.x - Math.sin(a) * d, z = L.z - Math.cos(a) * d; return B ? [cl(x, B.x0, B.x1), cl(z, B.z0, B.z1)] : [x, z]; }, far = o => { const q = at(o); return Math.hypot(q[0] - L.x, q[1] - L.z); }, least = Math.min(1.9, d * 0.66);
            if (B) { const now = this.offTo || 0; if (far(now) < least * 0.9 || (now && far(0) > least * 1.1)) { let best = 0, m = far(0); for (const o of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.8, -1.8, 2.2, -2.2]) { const q = far(o); if (q >= least) { best = o; break; } if (q > m + 0.05) { m = q; best = o; } } this.offTo = best; } } else this.offTo = 0; this.offTo = this.offTo || 0; this.off = this.snap ? this.offTo : (this.off || 0) + (this.offTo - (this.off || 0)) * tau(dt, 2.6);
            const y = this.yaw + this.off + (F.by || 0) /* (by: a little round to the side of her, to see what she's passing) */, s = Math.sin(y), k = Math.cos(y), side = w ? 0.42 : 0, P = at(this.off), g = Math.max(0, d - far(this.off)); c.set(P[0] - k * side, L.y + F.h + g * (F.up ?? 0.10), P[1] + s * side); if (B) { c.x = cl(c.x, B.x0, B.x1); c.z = cl(c.z, B.z0, B.z1); } l.set(L.x + s * F.ahead - k * side * 0.6, L.y + F.look, L.z + k * F.ahead + s * side * 0.6); f = F.fov[w ? 1 : 0]; if (F.eye) { c.set(...F.eye); l.set(...F.to); f = F.eyes[w ? 1 : 0]; }          // (she has stopped to read something: from beside her head)
            const e = this.snap ? 1 : tau(dt, F.eye ? 3.2 : 7); this.c.lerp(c, e); this.l.lerp(l, this.snap ? 1 : tau(dt, F.eye ? 4 : 9)); this.fov += (f - this.fov) * e;
        } else if (this.S) {
            const S = this.S, q = v => (typeof v === "function" ? v(this) : v), P = q(w ? S.wide || S.up : S.up), k = S.to ? soft(this.st / (S.sec || 6)) : 0, Q = S.to ? q(w ? S.to.wide || S.to.up : S.to.up) : P; c.set(lerp(P[0], Q[0], k), lerp(P[1], Q[1], k), lerp(P[2], Q[2], k)); l.set(lerp(P[3], Q[3], k), lerp(P[4], Q[4], k), lerp(P[5], Q[5], k)); this.c.copy(c); this.l.copy(l); this.fov = f = lerp(P[6], Q[6], k);
        } else return;
        cam.position.copy(this.c); _c.copy(this.l); let fov = this.fov; if (this.over && this.st < this.over) { const k = soft(this.st / this.over); cam.position.lerpVectors(this.c0, this.c, k); _c.lerpVectors(this.l0, this.l, k); fov = lerp(this.f0, this.fov, k); }
        if (this.shake > 0.001) { this.shake *= Math.exp(-dt * 8); cam.position.y += Math.sin(this.t * 57) * this.shake; } cam.lookAt(_c); if (Math.abs(cam.fov - fov) > 1e-3) { cam.fov = fov; cam.updateProjectionMatrix(); } { const m = this.lower && this.lower[this.shot], a = m ? m[w ? 1 : 0] : 0; this.lo = this.over && this.st < this.over ? lerp(this.lo0 || 0, a, soft(this.st / this.over)) : a; talk.lower(cam, this.lo); } this.snap = false; cam.updateMatrixWorld();
    }

    step(dt, P = {}) {
        dt = Math.min(dt, 0.05); this.t += dt; const use = !!(P.interact || P.confirm || this.onSign), moved = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.22;
        // (somebody who walks and walks and comes nowhere, with a thumb that never lets go: after a while she goes by herself, as if there were none)
        this.lost = this.free ? (this.lost || 0) + dt : 0; const lost = this.lost > LOST; if (use && this.hot) this.lost = Math.min(this.lost, LOST - 8); if ((use || moved) && !lost) this.idle = 0; else this.idle += dt;
        if (this.free && !lost) this.stick(dt); if (this.asks && use) { this.asks.hit = true; this.used = true; } if (this.every) this.every(dt, use && !this.used, P); this.used = this.onSign = false; this.Z.tick(dt); for (const p of this.folk) if (p.f.obj.visible && p.set !== false) p.tick(dt); if (this.late) this.late(dt); talk.tick(dt); this.lens(dt); thumbs.stick(this.free ? "on" : this.thumb || "off"); thumbs.pedals(false);
        let w = this.asks ? this.asks.where : this.spot;
        // walking about: there's no hand for something that isn't in the picture. Once she stands still, the picture comes round to it
        if (w && w === this.spot && this.F && this.free) { const v = typeof w === "function" ? w() : w; (v.isVector3 ? _a.copy(v) : _a.set(...v)); const x = _a.x, z = _a.z; _a.project(this.set.camera); if (_a.z > 1 || Math.abs(_a.x) > 0.88 || Math.abs(_a.y) > 0.92) { w = null; if (this.L.v < 0.15) this.yaw += wrap(Math.atan2(x - this.L.x, z - this.L.z) - this.yaw) * tau(dt, 2.6); } }
        this.hot = w || null; if (w && !ctx.paused) { const v = typeof w === "function" ? w() : w; promptAt(glyph("interact"), v.isVector3 ? v : _a.set(...v), this.set.camera, 0); } else HUD.prompt("");
    }
    free_() { this.gone = true; talk.hush(); HUD.prompt(""); if (this.away) this.away(); for (const { f } of this.folk) { f.hand = f.hand2 = null; f.obj.removeFromParent(); f.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); if (o.geometry && !o.geometry.userData.kept) o.geometry.dispose(); }); if (f.own) f.own.dispose(); } }
}
registerState("smHere", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); A.setMusic(null); N.set.show(); },
    exit() { if (!N) return; const n = N; N = null; input.stick2d = n.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && n.lbl != null) l.textContent = n.lbl; n.free_(); ctx.view = null; },
    update(dt, P) { if (N) N.step(dt, P); },
});
addTouchButton({ id: "smHere", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.hot && !N.only) });          // (only: a scene that wants nothing but the sign in the picture, and takes a finger anywhere for it)
// (a finger right on the ✋ in the picture: night.js finds out, and asks here. While she walks about it's a press; where a scene waits for a hand (asks) it has been counted already; and a scene that shows a spot and doesn't listen to the sign itself says `this.signs = true`)
promptAt.here = () => { if (N && (N.free || N.signs) && N.hot && !N.asks) N.onSign = true; };
/** ONE THING, ONE TAP. Where only one thing can be done, nobody has to hit it: a short tap anywhere in the lower two thirds of the picture does it. Upper third: only the sign, and whatever the scene listens to there itself.
 *  Where there's a choice the spot counts, as before: those scenes show their signs themselves (spot, without `free`) or take the finger first (their own pointerdown, or S.notIt()).
 *  low: from here down, in heights of the picture · tap: no longer than this, ms (longer: a thumb that rests) · far: no further than this, px (further: it looks round, or steers) */
export const ONE = { low: 1 / 3, tap: 450, far: 12 };
addEventListener("pointerdown", e => {
    D = null; const S = N; if (!S || ctx.state !== "smHere" || ctx.paused || e.button > 0 || !(S.asks || S.free && S.hot) || e.clientY < innerHeight * ONE.low || !promptAt.shows()) return;
    const el = e.target; if (!el || !el.closest || !(el.id === "scene" || el.closest("#stickZone"))) return; D = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), S, q: S.asks };          // (the sign itself and the round button: night.js, input.js)
}, true);
addEventListener("pointerup", e => {
    const d = D; if (!d || d.id !== e.pointerId) return; D = null; const S = d.S, q = S.asks; if (S !== N || ctx.paused || performance.now() - d.t > ONE.tap || Math.hypot(e.clientX - d.x, e.clientY - d.y) > ONE.far) return;
    if (d.q) { if (!d.q.hit && q && q.where === d.q.where) q.hit = true; } else if (!q && S.free && S.hot) S.onSign = true;          // (where: some ask again and again for the same thing. hit: the scene's own finger has been quicker)
});
addEventListener("pointercancel", () => { D = null; });
