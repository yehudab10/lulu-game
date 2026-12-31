// features/athome/thursday.js — 3.8 THURSDAY, 3:58 (season 2, chapter 3; docs/next/home/up.md): storymode.html?storymode=1&athome=thursday. City Hall, a corridor (corridor.js). People flatten themselves against the walls, the doors spring open by themselves, and at the far end there's one that doesn't.
// ✋ she walks up to it. ✋ she pushes. She pushes again. It says what time it is. And then nobody can do anything, and neither can the player: a press only makes her look at the clock. At four, not before, not after, it opens. Black.
// Played straight: no smile, no line and no picture that comments on it after the door has spoken. All its numbers are T.
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { rumble } from "../../input.js";
import * as PP from "../fivemin/people.js";
import { readyCrowd } from "../fivemin/crowd.js";
import * as X from "../fivemin/sound.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { Corridor, START, END } from "./corridor.js";
import { tone, noise } from "./sound.js";
X.NEEDS.homethursday = ["hall-air", "lobby-step", "door-opens", "steel-door", "knuckle", "timer-tick", "clock-hands", "sleeve", "coat-sleeve"];
export const need = () => Promise.all([PP.ready("lulu"), readyCrowd(), X.load("homethursday")]);
export const open = async (o = {}) => { await need(); return new Thursday(o); };
/** Seconds: she stands there and looks down the corridor · ✋ at most · ✋ on the door at most, each time · after the door has spoken until the hand is at 3:59, and at 4:00 · how long one sees it open */
export const T = { starts: 1.5, walk: 4, push: 3.5, one: 7.5, four: 9.0, opens: 1.7 };
/** where she stops, where she stands back; how fast she comes */
const AT = END + 0.53, OFF = END + 1.10, BACK = END + 1.50, V = 2.15;
export class Thursday extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#D8C8A4" }), own = x => { s.own(x); return x; }; s.keyLevel = 0.5; const C = this.C = new Corridor(own, { low: !gfx.T.shadows }); s.add(C.g); C.lights(s); this.M = X.mouth(); this.min = 58; this.hush = 0; this.way = 0; this.tk = 0; this.sway = 0;
        const L = this.L = this.person("lulu", PP.lulu({}), s); L.f.wear({ bag: false, shades: false }); L.put(0, START, PI); L.steps = () => this.M.play("lobby-step", { vol: 0.42, rate: 1.05, hz: 5200 }); L.f.feel({ smile: 0.35, glad: 0.3 }); const D = L.f.def.poses; D.tall = { ...D.stand, stiff: true, turn: [0, 0, 0], hips: [0, 0.004, 0], spine: [-0.03, 0, 0], chest: [-0.05, 0, 0], neck: [-0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.045, 0, 0, 0.05, 0], fR: [-0.045, 0, 0, -0.05, 0] };
        // (her sweater straight: both hands at its hem, and down)
        const hem = (y, z) => ({ L: { h: [0.150, y, z], e: [1, -0.2, -0.6], f: [-0.35, -0.8, 0.3], p: [-0.5, 0, -0.85], g: 0.8, th: 0.7 }, R: { h: [-0.150, y, z], e: [-1, -0.2, -0.6], f: [0.35, -0.8, 0.3], p: [0.5, 0, -0.85], g: 0.8, th: 0.7 } }); D.hemon = { ...D.stand, head: [0.20, 0, 0], ...hem(0.945, 0.175) }; D.hemtug = { ...D.stand, spine: [-0.02, 0, 0], chest: [-0.03, 0, 0], head: [0.10, 0, 0], ...hem(0.855, 0.165) };
        // (one flat hand on the door)
        D.press1 = { ...D.stand, spine: [0.07, 0.10, 0], chest: [0.06, 0.14, 0], R: { h: [-0.10, 1.115, 0.405], e: [-1, -0.8, -0.1], f: [0.05, 0.86, 0.30], p: [0, 0.10, 1], g: 0.05, th: 0.15 } }; D.press2 = { ...D.stand, hips: [0, -0.05, 0.03], turn: [0.16, 0, 0], spine: [0.08, 0, 0], chest: [0.06, 0, 0], head: [-0.10, 0, 0], fL: [0.075, 0, 0.10, 0.05, 0], fR: [-0.085, 0, -0.24, -0.15, 0.25], L: { h: [0.120, 1.120, 0.430], e: [1, -0.8, -0.1], f: [-0.05, 0.86, 0.30], p: [0, 0.10, 1], g: 0.05, th: 0.15 }, R: { h: [-0.120, 1.120, 0.430], e: [-1, -0.8, -0.1], f: [0.05, 0.86, 0.30], p: [0, 0.10, 1], g: 0.05, th: 0.15 } };
        this.shots(); this.use(s, null); for (const { p } of C.inside) C.people.set(p, { gape: 0.10, armR: 0 }); this.go(() => this.plays());
    }
    shots() {
        const E = END, z = () => this.L.z;
        this.SHOTS = {
            // from behind her, down the whole length of it; then along with her, in front of her: one sees her and what happens behind her
            long: { up: [0.42, 1.78, START + 2.5, -0.06, 1.18, START - 5, 50], wide: [0.30, 1.80, START + 2.1, -0.10, 1.32, START - 6, 36] },
            along: { up: () => [0.34, 1.74, z() + 2.75, -0.02, 1.16, z() - 3.2, 58], wide: () => [0.42, 1.86, z() + 2.5, -0.06, 1.30, z() - 3.6, 46] },
            front: { up: () => [0.10, 1.66, z() - 3.0, -0.02, 1.16, z() + 1.4, 56], wide: () => [-0.34, 1.62, z() - 2.7, 0.10, 1.24, z() + 1.6, 44] },
            door: { up: [0.55, 1.80, E + 3.75, -0.04, 1.66, E, 50], wide: [0.50, 1.70, E + 3.30, -0.10, 1.78, E, 42] },
            push: { up: [1.42, 1.40, E + 0.50, -0.02, 1.24, E + 0.36, 56], wide: [1.44, 1.42, E + 0.52, -0.06, 1.26, E + 0.36, 44] },
            // all of them behind her
            hall: { up: [0.0, 1.92, E + 2.45, 0.0, 1.16, E + 6.4, 56], wide: [-0.20, 1.84, E + 2.45, 0.08, 1.22, E + 6.4, 42] },
            her: { up: [0.14, 1.46, E + 0.14, 0.0, 1.24, BACK, 58], wide: [0.36, 1.48, E + 0.14, -0.20, 1.36, BACK, 49] },
            says: { up: [0.36, 1.48, E + 0.08, -0.07, 1.27, OFF, 66], wide: [0.42, 1.46, E + 0.10, 0.12, 1.37, OFF, 40], about: ["L"] },
            clock: { up: [0, 2.44, E + 3.55, 0, 2.62, E, 40], wide: [0.0, 2.52, E + 1.70, 0, 2.70, E, 31] },
            waits: { up: [0.34, 1.76, E + 4.30, 0.0, 1.70, E, 46], wide: [0.48, 1.72, E + 4.05, -0.14, 1.80, E, 39], to: { up: [0.22, 1.76, E + 3.60, 0.0, 1.72, E, 46], wide: [0.42, 1.72, E + 3.45, -0.12, 1.84, E, 39] }, sec: 9 },
        };
    }
    async plays() {
        const L = this.L, C = this.C, f = L.f, door = new V3(0.24, 1.05, END + 0.08), panel = new V3(-0.02, 1.22, END + 0.06); this.cut("long"); f.look(new V3(0, 1.5, END)); await this.wait(T.starts);
        await this.hand(() => new V3(0, 1.30, START - 3.2), T.walk); this.goes = true; f.look(null); f.feel({ smile: 0.6, glad: 0.5 }); const there = L.go([[0, AT]], V); this.cut("along", 0.9);
        await this.when(() => L.z < -5.6, 6); this.cut("front"); await this.when(() => L.z < -10.8, 6); this.cut("along"); await this.when(() => L.z < END + 1.9, 8); this.cut("door"); await there; L.pose("stand", 0.25);
        // it doesn't open. She waits a moment for it, as one does
        f.look(door); await this.wait(1.25); f.feel({ smile: 0.15, browL: 0.7, browR: 0.3 });
        await this.hand(() => panel, T.push); this.cut("push"); L.pose("press1", 0.22); await this.wait(0.26); this.thud(0.7); await this.wait(0.55); f.feel({ browL: 0.8, browR: 0.8, wide: 0.3, press: 0.2 }); L.pose("stand", 0.35); await this.wait(0.35);
        await this.hand(() => panel, T.push); L.pose("press2", 0.25); await this.wait(0.30); this.thud(1); this.holds = true; this.hush = 1; await this.wait(0.55); this.cut("hall"); f.look(null); await this.wait(1.5);
        /* (the lens is on the door's side now, and she's half a step off it: this one is about her face) */ this.off = true; L.z = OFF; this.cut("says"); L.pose("stand", 0.3); f.look(panel); f.feel({ smile: 0.22, browL: 0.55, browR: 0.55 }); await this.wait(0.45); await this.say("threefiftyeight");
        // from here on nothing's funny, and nothing's said
        this.still_ = true; await this.wait(0.35); f.look(C.hand); f.feel({ smile: 0, wide: 0.45, browL: 0.65, browR: 0.65, press: 0.2 }); await this.wait(1.5); this.cut("waits"); await this.wait(0.25); this.off = false; this.back = true; L.turn = PI; await this.Z.over(0.9, k => { L.z = lerp(OFF, BACK, soft(k)); }); this.back = false; this.waits_ = this.t; await this.wait(2.0); this.cut("her"); f.look(null); await this.wait(0.5); L.pose("hemon", 0.35); await this.wait(0.45); this.M.play("coat-sleeve", { vol: 0.35 }); L.pose("hemtug", 0.16); await this.wait(0.55); L.pose("stand", 0.4); f.look(C.hand); f.feel({ wide: 0.1, press: 0.15 });
        await this.when(() => this.t - this.waits_ >= T.one, T.one); this.cut("clock"); await this.wait(0.55); await this.jumps(59); await this.wait(1.5); this.cut("hall"); f.look(null); await this.wait(2.0); this.cut("her"); f.look(null); await this.wait(0.4); L.pose("tall", 0.9); f.feel({ press: 0.2, wide: 0.1 }); await this.when(() => this.t - this.waits_ >= T.one + T.four - 1.4, T.four); this.cut("waits"); this.st = 20; await this.wait(1.4);
        await this.jumps(60); this.silent = true; await this.wait(0.55); this.M.play("door-opens", { vol: 0.85, rate: 0.82 }); rumble(0.25, 0.35, 160); this.opened = true; this.Z.over(T.opens, k => C.last.open(soft(k))); await this.wait(T.opens * 0.86); this.black(); await this.wait(0.9); this.end();
    }
    end() { if (this.done) return; this.done = true; if (this.o.then) this.o.then(this); }
    /** Black, and it stays black: whatever comes next begins there */
    black() { this.dark = true; const q = this.veil = document.createElement("div"); q.id = "smBlack"; q.style.cssText = "position:fixed;inset:0;background:#000;z-index:4;pointer-events:none"; document.body.appendChild(q); }
    thud(k) { if (!this.M.play("steel-door", { vol: 0.32 * k, rate: 0.72, hz: 900, secs: 0.22 })) noise(0.12, 0.2 * k, 260); tone(74, 0.13, "sine", 0.26 * k, 50); rumble(0.6 * k, 0.4, 90); this.shake = 0.010 * k; this.jolt = k; }
    async jumps(m) { this.M.play("clock-hands", { vol: 0.8 }); tone(150, 0.06, "triangle", 0.20, 110); rumble(0.3, 0.2, 40); const a = this.min; await this.Z.over(0.13, k => { this.min = lerp(a, m, k < 0.75 ? k * 1.50 : 1.125 - 0.5 * (k - 0.75)); }); this.min = m; }
    every(dt, use) {
        const L = this.L, C = this.C, P = C.people, M = this.M; if (this.back) L.stick = 0.5; if (this.off) L.z = OFF; M.tick(this.silent ? 0.9 : 1); M.to("hall-air", this.hush ? 0.10 : 0.30, { tc: 0.7 });
        // they make room: whoever she comes near is at the wall already, his back to it
        for (const r of C.row) { const to = this.goes && r.z > L.z - 5.4 - 1.4 * r.r ? 1 : 0; if (to > r.k) { if (!r.k) r.went = this.t; r.k = Math.min(1, r.k + dt / (0.36 + 0.24 * r.r)); const k = soft(r.k); r.p.x = lerp(r.x0, r.x, k); P.set(r.p, { stride: r.k < 1 ? 1 : 0, lean: -0.05 * k, armL: 0, armR: 0, gape: this.hush ? 0.18 : 0.10 + 0.5 * (1 - k) }); }
            // once she's by, all of them look after her; and when she pushes, nobody breathes
            if (r.to && r.k >= 1 && L.z < r.z - 2.2 - 0.8 * r.r && !r.stands) { const dx = r.to[0] - r.p.x, dz = r.to[1] - r.p.z, d = Math.hypot(dx, dz), s = Math.min(d, 1.45 * dt); if (d < 0.03) { r.stands = true; r.y = null; } else { r.p.x += dx / d * s; r.p.z += dz / d * s; if (!r.comes) { r.comes = true; P.set(r.p, { stride: 0.8, yaw: 0, lean: 0, gape: 0.1 }); } r.p.yaw += wrapped(Math.atan2(dx, dz) - r.p.yaw) * tau(dt, 8); continue; } }
            const a = Math.atan2(L.x - r.p.x, L.z - r.p.z); if (r.k >= 1) { r.p.yaw += wrapped((r.stands ? a : lerpYaw(-r.side * PI / 2, a, 0.42)) - r.p.yaw) * tau(dt, 5); const y = cl(wrapped(a - r.p.yaw), -1, 1); if (Math.abs((r.y ?? 9) - y) > 0.02 || this.hush !== r.hush) { r.y = y; r.hush = this.hush; P.set(r.p, { yaw: y, stride: 0, gape: this.hush ? 0.12 : 0.22 * r.r, pitch: 0 }); } } }
        // the doors, one after the other, by themselves
        for (const d of C.doors) { if (!d.go && this.goes && L.z < d.z + 3.6 + (d.side > 0 ? 0 : 0.7) && this.t - (this.sprung ?? -9) > 0.22) { d.go = this.sprung = this.t; M.play("door-opens", { vol: 0.34 + 0.02 * d.i, rate: 1.25 + 0.05 * d.i, pan: d.side * 0.55 }); noise(0.05, 0.08, 700 + 60 * d.i); rumble(0.18, 0.15, 40); const p = C.inside.find(q => q.d === d); if (p) { P.set(p.p, { gape: 0.55, lean: 0.10 }); if (d.i % 2 === (d.side > 0 ? 0 : 1)) P.wave(p.p, 2.6); } } if (d.go && d.k < 1.0001) { const t = (this.t - d.go) / 0.42, k = t >= 2.4 ? 1 : 1 - Math.exp(-5.2 * t) * Math.cos(7.5 * t); d.open(cl(k, 0, 1.12)); if (t >= 2.4) d.k = 2; } }
        for (const { p, d } of C.inside) if (d.go) p.yaw += wrapped(Math.atan2(L.x - p.x, L.z - p.z) * 1 - p.yaw) * tau(dt, 5); P.update(dt);
        // the clock: nobody has heard it before; now it's all there is
        C.clock(this.min); const h = this.waits_ ? 1 : this.hush ? 0.5 : 0; if (h && !this.silent) { this.tk += dt; if (this.tk >= 1) { this.tk -= 1; this.tick_ = !this.tick_; if (!M.play("timer-tick", { vol: 0.34 * h * (this.shot === "clock" ? 1.5 : 1), rate: this.tick_ ? 0.72 : 0.66, hz: 3600, secs: 0.12 })) noise(0.02, 0.05 * h, 2400); } }
        if (this.jolt) { this.jolt *= Math.exp(-dt * 14); C.last.D.rotation.y = 0.008 * this.jolt; if (this.jolt < 0.02) { this.jolt = 0; C.last.D.rotation.y = 0; } }
        // a press while there's nothing to press: her eyes go up to the clock, and that's all
        if (use && this.waits_ && !this.opened) this.up_ = this.t; if (this.up_ && this.shot === "her") { L.f.look(this.t - this.up_ < 0.9 ? C.hand : null); if (this.t - this.up_ > 1) this.up_ = 0; }
    }
    away() { if (this.veil) this.veil.remove(); this.M.stop(); this.C.free(); this.room.dispose(); X.free("homethursday"); }
}
const wrapped = a => Math.atan2(Math.sin(a), Math.cos(a)), lerpYaw = (a, b, k) => a + wrapped(b - a) * k;
