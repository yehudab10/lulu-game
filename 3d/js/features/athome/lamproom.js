// features/athome/lamproom.js — 6.1 ONLY THE LAMP, the second half, upstairs (chapter 6; docs/next/home/yourturn.md): storymode.html?storymode=1&athome=lamproom. It's full, three hours early: they've been standing at the window since morning, looking at a bus stop. She comes in, it gets quiet, they make way. "Only the lamp." ✋ She pushes it back to the bells; ✋ she pushes a bench in under it. Outside a lamp strolls along, and a bench trots after it, and they shout as if somebody had scored a goal. She could go now. Winston goes out in his slippers and comes back with a long board.
// TWO MOVES, both a push: a matchstick, by the width of a finger; a bit of bark, all across the avenue. A finger takes it along, or the stick, or one press and her hand does it. Whoever does nothing: she reaches for the sugar, and her elbow takes the lamp along; and the bench has wanted to go after it anyway.
// The first half (the stove, the elevator): onlylamp.js. Who stands where: lampfolk.js. What comes next begins out of the last picture: seascene.js.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { hammering } from "../fivemin/lap.js";
import { Bag } from "../fivemin/guests.js";
import * as X from "../fivemin/sound.js";
import * as talk from "../fivemin/talk.js";
import { needFullroom, fullroom, TOP, BACK, SILL } from "./fullroom.js";
import { bigBoard, BIG } from "./board.js";
import { windowView, readyOutside, bake, AFTER } from "./answers.js";
import * as PLAN from "./boardplan.js";
import { Scene, V3, PI, cl, lerp, tau, soft } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Hand } from "./hand.js";
import { layout62 } from "./searoom.js";
import { crowd } from "./bowroom.js";
import { TUCK } from "./imaspot.js";
import { layout61, shots61, things, SPOT, DISH, HER } from "./lampfolk.js";
import { PLACES } from "./bow.js";
import { hangs } from "./hairspoon.js";
import "./turnlines.js";
Object.assign(X.LOOPS, { "murmur-twenty": 14 }); Object.assign(X.TAKES, { "plate-soft": 5 }); X.NEEDS.lamp61 = ["murmur-twenty", "roar-twenty", "cheer-all", "stop-tick", "stop-thump", "lamp-off", "lamp-on", "stop-steps", "slippers", "dish-give", "plate-soft", "chair-out"];
export const need = () => Promise.all([needFullroom(), readyOutside(), X.load("lamp61")]);
export const open = async (o = {}) => { await need(); return new LampRoom(o); };
/** how long nobody does anything before it happens by itself, seconds · how long it takes then */
export const MOVES = { lamp: { waits: 6, secs: 0.7 }, bench: { waits: 5, secs: 1.5 } };
/** Seconds: at the window · it gets quiet · she comes in · the pot goes down · the lamp and the bench outside · they shout · before Winston says it · he's away · he comes back · the end */
export const T61 = { win: 1.5, hush: 0.6, comes: 1.7, puts: 0.8, outside: 3.6, shouts: 1.9, plate: 0.8, away: 0.7, back: 1.5, end: 0.7 };
const LX = -1.25, GONE = 2.1, OLD = [PLAN.RIBBON.x[1] - 0.06, PLAN.RIBBON.z - 0.03], D3 = (x, y, z) => new V3(x, y, z).normalize();
/** her hand: which way the fingers point, the palm, the forearm, the upper arm. The lamp from its left side, the bench from behind it */
const AT = { lamp: [D3(0.42, -0.58, -0.70), D3(0.62, -0.70, 0.35), D3(-0.10, 0.50, 0.86), D3(0.25, 0.10, 0.96)], bench: [D3(-0.45, -0.50, -0.74), D3(-0.40, -0.84, 0.36), D3(0.35, 0.44, 0.82), D3(0.40, 0.10, 0.90)] };
export class LampRoom extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows, wide = isWide(), own = this.own = x => { s.own(x); return x; }; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.D = { puts: 0, merry: 0 }; this.M = X.mouth(); this.loud = 0.7;
        const u = this.u = fullroom({ wide, shades: true }); layout62(u); layout61(u, this.D); hangs(u.who.lulu.p, own); u.merry = u.hers = u.beat63 = 0; s.add(u.obj); u.lights(s); u.dummies(false); const B = this.B = bigBoard({ wide, low, light: true }); B.flag(PLAN.RIBBON.x[0] + 0.02, true); B.stroll(1).update(0.02); /* (the pot as big as a pea has stood on the step since Sunday) */ u.board.add(B.obj); const V = this.V = windowView({ wide, low, places: PLACES[wide ? "wide" : "up"] }); V.shopStands(1, AFTER); V.hour(17.2); V.update(0.05); u.view.add(V.obj); u.obj.updateMatrixWorld(true);
        const T = this.T = things(own); u.obj.add(T.pot, T.napkin, T.plate); u.who.winston.obj.add(T.board); { const k = u.who.winston.obj.scale.y; T.board.scale.setScalar(1 / k); T.board.position.set(-0.235 / k, 0.915 / k, 0.10 / k); } T.napkin.position.set(SPOT[0], TOP, SPOT[1]); T.plate.position.set(DISH[0], TOP, DISH[1]);
        this.barks(); this.trots(); const h = this.hand_ = new Hand({ size: 0.86, sleeve: 1.2, thin: 0.72 }); h.grip = { g: 0.86, ix: 0.05, th: 0.7 }; s.add(h.g); h.g.visible = false; this.tip = new V3(); this.near = 0; this.k = { lamp: 0, bench: 0 }; this.goal = 0; this.move = null; this.SHOTS = { ...shots61(u, this.D), ...this.closes() }; this.beat = "win"; this.use(s, null); this.finger(); this.go(() => this.plays());
    }
    /** a bit of bark on four splinters: the bench at the bus stop's old place, at Avenue J */
    barks() { const b = new Bag(); b.box(0.044, 0.0042, 0.015, "#8a5a38", 0, 0.0145, 0, 0.05, 0, 0.03).box(0.040, 0.0030, 0.011, "#b98558", 0.001, 0.0172, 0, 0.05, 0, 0.03); for (const x of [-0.016, 0.016]) for (const z of [-0.004, 0.004]) b.rod([x, 0, z], [x * 0.94, 0.0135, z * 0.9], 0.0016, "#caa078", 5); const m = this.bark = b.done("BarkBench"); this.own(m.geometry); m.scale.setScalar(BIG); m.castShadow = false; this.B.obj.add(m); const l = this.B.at("lamp", new V3()); this.lampAt = l; this.from = new V3(OLD[0], 0.013, OLD[1]); this.to = new V3(l.x + 0.039 + 0.002, 0.013, l.z + 0.026); m.position.copy(this.from); }
    /** and the one out there: a bench on four legs, and they know what to do */
    trots() { const b = new Bag(), w = "#d08a48", ir = "#4f7a68", st = this.V.obj.getObjectByName("LampLight").parent.parent, g = this.bench = new THREE.Group(); this.post = this.V.obj.getObjectByName("LampLight").parent; for (const z of [-0.15, 0, 0.15]) b.box(1.75, 0.05, 0.12, w, 0, 0, z); for (const y of [0.18, 0.32]) b.box(1.75, 0.11, 0.04, w, 0, y, -0.24); for (const x of [-0.70, 0.70]) b.box(0.05, 0.05, 0.44, ir, x, -0.035, -0.02).box(0.05, 0.42, 0.05, ir, x, 0.18, -0.26); const m = b.done("Trots"), q = new Bag().box(0.07, 0.44, 0.07, ir, 0, -0.20, 0).box(0.16, 0.05, 0.12, "#3a5a50", 0.03, -0.42, 0).done("TrotLeg"); for (const x of [m, q]) { this.own(bake(x.geometry)); x.material = this.V.mat; x.castShadow = x.receiveShadow = false; } g.add(m); this.legs = [[-0.66, -0.20], [0.66, -0.20], [-0.66, 0.18], [0.66, 0.18]].map(([x, z]) => { const l = new THREE.Mesh(q.geometry, this.V.mat); l.position.set(x, -0.02, z); g.add(l); return l; }); g.scale.setScalar(1.15); g.visible = false; st.add(g); const q2 = this.own(new THREE.SphereGeometry(0.26, 14, 10)), w2 = this.own(new THREE.MeshBasicMaterial({ color: "#ffe6a4" })); this.glow = new THREE.Mesh(q2, w2); this.glow.position.y = 3.1; this.glow.visible = false; this.post.add(this.glow); /* (in the afternoon its beam alone hardly shows) */ }
    /** the pictures at the board, and the one straight down out of the window */
    closes() {
        const l = this.lampAt, x = l.x + 0.02, y = TOP + 0.05, z = l.z, b = this.from, mx = (b.x + this.to.x) / 2, mz = (b.z + this.to.z) / 2, d = this.V.down, X = this.u.L.win, q = [X + d.at[0], SILL + d.at[1], BACK + d.at[2], X + d.to[0], SILL + d.to[1], BACK + d.to[2], d.fov];
        return { lamp: { up: [x + 0.020, y + 0.115, z + 0.330, x + 0.020, y + 0.016, z, 40], wide: [x + 0.04, y + 0.14, z + 0.38, x + 0.05, y - 0.005, z, 34] }, bench: { up: [mx + 0.10, TOP + 1.22, mz + 1.24, mx + 0.05, TOP, mz + 0.02, 53], wide: [mx + 0.05, TOP + 0.95, mz + 1.12, mx, TOP, mz + 0.06, 42] }, leans: { up: q, wide: q } };
    }
    // ── a finger: it takes the thing along, as far as it goes on the glass
    ends() { const m = this.move, a = m === "lamp" ? _a.copy(this.lampAt) : _a.copy(this.from), b = m === "lamp" ? _b.copy(this.lampAt).setX(this.lampAt.x + 0.039) : _b.copy(this.to); a.y += TOP + 0.04; b.y += TOP + 0.04; const p = this.px(a), q = this.px(b); return [q[0] - p[0], q[1] - p[1]]; }
    finger() {
        const el = document.getElementById("scene"); let id = null, x = 0, y = 0, far = 0; const down = e => { if (id != null || this.gone || !this.move || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; if (hammering(true)) return; id = e.pointerId; x = e.clientX; y = e.clientY; far = 0; this.hold = true; }, move = e => { if (id !== e.pointerId || !this.move) return; const [a, b] = this.ends(), l = Math.max(40, Math.hypot(a, b)), dx = e.clientX - x, dy = e.clientY - y, d = (dx * a + dy * b) / Math.hypot(a, b) / l; x = e.clientX; y = e.clientY; far += Math.hypot(dx, dy); if (!this.own_) { this.rests = 0; this.goal = cl(this.goal + d); } }, up = e => { if (id !== e.pointerId) return; id = null; this.hold = false; if (far < 9) this.does(); }, l = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of l) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of l) window.removeEventListener(n, f); };
    }
    does() { if (this.move && !this.own_) { this.own_ = "hand"; this.rests = 0; } }
    next(m) { this.move = m; this.goal = 0; this.own_ = null; this.rests = 0; this.near = 0; if (m) this.beat = m; }
    place(v) { const m = this.move || this.last; if (m === "bench") return this.bark.getWorldPosition(v).add(_c.set(0, 0.03, 0)); this.B.at("lamp", v); v.y += 0.055; return this.B.obj.localToWorld(v); }
    push(dt, use) {
        const m = this.move; if (!m) return; const M = MOVES[m], [a, b] = this.ends(), l = Math.hypot(a, b) || 1, along = ((input.moveX || 0) * a + (input.moveY || 0) * b) / l; this.rests += dt; if (use && !hammering()) this.does(); if (along > 0.4) { this.rests = 0; this.goal = cl(this.goal + along * dt / M.secs); } if (this.rests > M.waits && !this.hold && !this.own_) this.own_ = "elbow"; if (this.own_ ? this.near > 0.9 : this.goal > 0.6 && !this.hold) this.goal = cl(this.goal + dt / M.secs);
        const k0 = this.k[m]; let k = this.goal >= 1 ? cl(k0 + dt / 0.35, 0, 1) : k0; if (k < 1) k = Math.max(k0, k0 + (this.goal - k0) * tau(dt, 14)); this.k[m] = k; if (Math.floor(k * 5) !== Math.floor(k0 * 5)) this.M.play("stop-tick", { vol: 0.6 }); if (k >= 1) { this.last = m; this.next(null); this.M.play("stop-thump", { vol: 0.5, hz: 2400 }); rumble(0.4, 0.3, 60); this.happens(m); }
    }
    happens(m) { this.pushed = m; }
    // ── her hand: from the front onto the lamp, or behind the bark. (Nobody has touched the lamp: she reaches past it for the sugar, and her sleeve takes it along)
    poses(dt) {
        const m = this.move || this.last, on = this.shot === "lamp" || this.shot === "bench"; this.near += ((on && (this.move ? this.hold || this.own_ || this.goal > 0 || this.rests > 0.3 : this.near > 0.2) ? 1 : 0) - this.near) * tau(dt, this.move ? 7 : 5); const H = this.hand_, n = this.near; H.g.visible = on && n > 0.02; if (!H.g.visible) return; const o = 1 - soft(n), A = AT[m === "bench" ? "bench" : "lamp"]; this.place(_d); const sugar = this.own_ === "elbow" && m === "lamp" ? 1 : 0;
        if (m === "bench") _d.add(_c.set(0.046 + 0.16 * o, -0.012 + 0.30 * o, 0.006 + 0.30 * o)); else _d.add(_c.set(-0.012 + 0.075 * sugar - 0.10 * o, -0.012 + 0.030 * sugar + 0.24 * o, 0.012 - 0.030 * sugar + 0.30 * o)); this.tip.copy(_d); H.put(this.tip, ...A, dt);
    }
    // ── the pot: under her arm, then on its napkin. She walks in with it
    pots() { const p = this.T.pot, l = this.u.who.lulu, e = soft(this.D.puts); p.visible = l.obj.visible; if (!p.visible) return; _a.set(TUCK[0], TUCK[1] / 1, TUCK[2]); l.obj.updateMatrixWorld(true); l.obj.localToWorld(_a); this.u.obj.worldToLocal(_a); _b.set(SPOT[0], TOP + 0.004, SPOT[1]); p.position.lerpVectors(_a, _b, e); p.position.y += 0.16 * Math.sin(e * PI); p.rotation.y = l.obj.rotation.y + 0.9; this.T.napkin.visible = this.u.now !== "door61"; }
    shows(n) { this.u.scene(n); this.u.says(null); this.u.view.visible = n === "win61" || this.shot === "leans" || this.u.wide && (n === "door61" || n === "go61"); }
    sees(n) { this.V.leans(n === "leans"); this.V.caller(null); this.post.visible = this.bench.visible = n === "leans"; this.u.view.visible = n === "leans"; this.cut(n); }
    /** out there: it goes out, strolls back to the bells and comes on again; the bench can't wait */
    async strolls() {
        const P = this.post, G = this.bench, lit = this.V.obj.getObjectByName("LampLight"), t0 = this.t, at = (a, b) => cl((this.t - t0 - a) / (b - a)); this.M.play("lamp-off", { vol: 0.35, hz: 2600 }); this.M.play("stop-steps", { vol: 0.4 }); let on = false;
        await this.when(() => { const t = this.t - t0, g = soft(at(0.25, 2.45)), j = soft(at(0.55, 2.85)), s = g > 0 && g < 1 ? Math.sin(g * PI * 6) : 0, r = j > 0 && j < 1 ? 1 : 0; P.position.set(LX - GONE * (1 - g), 0.14 * Math.abs(s), -1.4); P.rotation.z = -0.10 * s; lit.visible = this.glow.visible = t < 0.2 || t > 2.55; if (t > 2.55 && !on) { on = true; this.M.play("lamp-on", { vol: 0.4, hz: 3000 }); }
            G.position.set(lerp(LX - GONE - 2.3, LX + 0.10, j), 0.50 + 0.10 * r * Math.abs(Math.sin(t * 13)), -0.80); G.rotation.z = 0.09 * r * Math.sin(t * 13); this.legs.forEach((l, i) => { l.rotation.z = r * 0.75 * Math.sin(t * 13 + (i % 3 ? PI : 0)); }); return t > T61.outside; });
    }
    async plays() {
        const u = this.u, D = this.D, M = this.M, who = u.who, over = (s, f) => { const t0 = this.t; return this.when(() => { const k = cl((this.t - t0) / s); f(k); return k >= 1; }); }, feel = m => { for (const n of Object.keys(who)) if (n !== "lulu" && who[n].obj.visible) who[n].p.feel(m); };
        // since this morning
        this.shows("win61"); this.cut("win"); await this.wait(T61.win); this.loud = 0.06; u.gaze(new V3(D.door, 1.35, BACK + 0.2), 0.55); feel({ wide: 0.3, browL: 0.6, browR: 0.6, press: 0.15 }); await this.wait(T61.hush);
        this.beat = "door"; this.shows("door61"); u.gaze(null, 0); this.cut("door"); const l = who.lulu, z0 = BACK - 0.25, z1 = -1.30, x0 = D.door, x1 = x0 - (u.wide ? 0.32 : 0.14); u.goes("curls", [[x0 + 0.52, -0.80]], { v: 1.5, wait: 0.05 }); M.play("slippers", { vol: 0.35 }); await over(T61.comes, k => { const e = soft(k); l.obj.position.set(lerp(x0, x1, e), 0, lerp(z0, z1, e)); l.obj.rotation.y = Math.atan2(x1 - x0, z1 - z0) * Math.min(1, k * 4); l.v = k < 0.92 ? 0.95 : 0; }); l.v = 0;
        // at the table
        this.beat = "only"; this.shows("only61"); this.cut("only"); await this.wait(0.25); void over(T61.puts, k => { D.puts = k; }).then(() => M.play("dish-give", { vol: 0.6 })); u.says("lulu"); await this.say("onlythelamp"); u.says(null); D.puts = 1; await this.wait(0.15);
        // the matchstick; the bark
        this.sees("lamp"); this.next("lamp"); await this.when(() => this.pushed === "lamp"); await this.wait(0.35); this.sees("bench"); this.next("bench"); await this.when(() => this.pushed === "bench"); await this.wait(0.40);
        this.beat = "leans"; this.shows("win61"); this.sees("leans"); await this.strolls();
        // as if somebody had scored a goal
        this.beat = "cheer"; this.V.leans(false); this.post.visible = this.bench.visible = false; this.shows("only61"); this.cut("cheer"); this.loud = 0.6; M.play("roar-twenty", { vol: 1 }); M.play("cheer-all", { vol: 0.8 }); crowd(u, "roar"); who.lulu.p.feel({ smile: 0.8, glad: 0.6, wide: 0.2, browL: 0.7, browR: 0.7 }); void over(0.25, k => { u.merry = k; u.hers = 0.6 * k; }); await this.wait(T61.shouts); void over(0.8, k => { u.merry = 1 - k; u.hers = 0.6 * (1 - k); });
        // somebody has put a plate in front of her already
        this.beat = "eye"; this.shows("eye61"); crowd(u, "content"); this.T.plate.visible = true; M.play("plate-soft", { vol: 0.7 }); this.loud = 0.35; this.cut("eye"); await this.wait(T61.plate); u.says("winston"); await this.say("fineeye"); u.says(null); await this.wait(0.35);
        // out he goes, in his slippers; and back
        this.beat = "go"; this.shows("go61"); this.cut("door"); M.play("slippers", { vol: 0.6 }); u.goes("winston", [[D.door, -2.55], [D.door - 0.10, -3.45], [D.door - 1.3, -3.55]], { v: 1.35 }); await this.when(() => who.winston.x < D.door - 0.9, 4); await this.wait(T61.away); this.T.board.visible = true; { const p = who.winston.p; p.def = { ...p.def, poses: { ...p.def.poses, carries: { ...p.def.poses.go61, ...this.u.L.apart61.people.winston.how(p.obj.scale.y, p) } } }; p.pose("carries", 0); }
        M.play("slippers", { vol: 0.6 }); u.goes("winston", [[D.door - 0.05, -2.2], [D.door - 0.35, -0.9]], { v: 1.25, from: [D.door + 0.02, -3.45] }); await this.wait(T61.back);
        this.beat = "apart"; this.shows("apart61"); crowd(u, "content"); this.cut("apart"); await this.wait(0.35); u.says("winston"); await this.say("itpullsapart"); u.says(null); await this.wait(T61.end); this.beat = "end"; this.done = true; if (this.o.end) this.o.end();
    }
    every(dt, use) {
        const u = this.u; this.push(dt, use); this.B.stroll(1 - this.k.lamp); { const k = this.k.bench, e = k; this.bark.position.lerpVectors(this.from, this.to, e); this.bark.position.y += 0.004 * Math.abs(Math.sin(k * 40)) * (k > 0 && k < 1 ? 1 : 0); this.bark.rotation.y = 0.35 * Math.sin(k * PI); } u.beat63 += dt; this.B.update(dt); if (u.view.visible) this.V.update(dt); if (this.shot === "leans" && !this.post.visible) this.post.visible = true; u.update(dt); this.T.board.visible = this.T.board.visible && (u.now === "go61" || u.now === "apart61"); if (u.now === "apart61") this.T.board.visible = true; this.pots(); this.spot = this.move && !this.own_ && !this.hold && (!this.goal || this.rests > 0.9) ? () => { const m = this.move, v = this.place(_e); if (m === "bench") v.z -= 0.13; else { v.y += 0.035; v.x -= 0.012; } return v; } : null; this.poses(dt); const v = this.loud * (talk.speaking() ? 0.4 : 1); this.lo_ = (this.lo_ ?? v) + (v - (this.lo_ ?? v)) * tau(dt, 4); this.M.to("murmur-twenty", this.lo_, { tc: 0.12, hz: 9000 }); this.M.tick();
    }
    away() { this.unhand(); this.M.stop(0.5); X.free("lamp61"); this.hand_.free(); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
const [_a, _b, _c, _d, _e] = Array.from({ length: 5 }, () => new V3());
void HER; LampRoom.prototype.px = Indoors.prototype.px;
