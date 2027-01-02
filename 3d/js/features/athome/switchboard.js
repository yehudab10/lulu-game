// features/athome/switchboard.js — 3.2 THE SWITCHBOARD (season 2, chapter 3, docs/next/home/up.md), in gray: storymode.html?storymode=1&athome=board · &seed=7
// Mrs. Fein is eating. A lamp blinks: ONE plugs in, one hears who it is, and plugs the other end in somewhere else. Those two are talking. Who fits whom, who calls when, what a wrong one leaves behind: calls.js. What it looks like: boardset.js. What it sounds like: callsounds.js.
// THE HANDS   a finger on a lamp, a finger on another one (or straight across from the one to the other) · stick: to the nearest lamp that way; one button. Nothing is held down, nothing can go wrong for good. Whoever does nothing: her elbow does it.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import * as talk from "../fivemin/talk.js";
import { Particles } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { Scene, V3, PI, cl, lerp, soft, tau, wrap } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Board, WHO, OFFICE, HOLES, place } from "./calls.js";
import { BoardSet, icon, GOLD, CX } from "./boardset.js";
import { Hall, needHall, DESK, atDesk } from "./hallset.js";
import { Fein, needFein } from "./fein.js";
import { Bag } from "../fivemin/guests.js";
import * as SND from "./callsounds.js";
import { tone, noise } from "./sound.js";
export const need = () => Promise.all([needHall(), needFein()]);
export const open = async (o = {}) => { await need(); return new Switchboard(o); };
const DARK = "#33251D", PALE = "#FFF3D6", DIM = "#8A765F", HEAD = 1.36, CORDS = ["#B5483C", "#2F6F73", "#8E5A9B", "#C9772E", "#4B6FA5", "#6E7F3A"], D = 1.6;
/** What somebody has caught shows on their lamp. t: seconds, p: their own beat → { x, y, r, sx, sy, dim } */
const HAS = {
    hic: t => { const k = t % 1.25; return k < 0.22 ? { y: 0.014 * Math.sin(k / 0.22 * PI) } : null; }, jump: t => { const k = t % 1.9; return k < 0.3 ? { sx: 1 - 0.3 * Math.sin(k / 0.3 * PI), sy: 1 - 0.3 * Math.sin(k / 0.3 * PI) } : null; }, sleep: t => ({ r: -0.45, y: -0.003 + 0.002 * Math.sin(t * 1.6), dim: 0.45 + 0.2 * Math.sin(t * 1.6) }), wake: t => ({ sy: 1 + 0.12 * Math.max(0, Math.sin(t * 5)) }),
    wail: t => (Math.sin(t * 1.5) > 0 ? { x: 0.0022 * Math.sin(t * 55) } : null), sway: t => ({ r: 0.30 * Math.sin(t * 2.4) }), howl: t => { const k = t % 2.8; return k < 0.9 ? { sy: 1 + 0.30 * Math.sin(k / 0.9 * PI), y: 0.006 * Math.sin(k / 0.9 * PI) } : null; }, ears: t => ({ r: (t % 2.4) < 0.7 ? 0.35 : 0 }), knock: t => { const k = t % 2.0; return k < 0.5 ? { x: 0.005 * Math.max(0, Math.sin(k * 6 * PI)) } : null; },
    beat: t => { const k = t % 2.6, b = [0, 0.22, 0.33, 0.44, 0.66, 1.1, 1.32].some(q => k >= q && k < q + 0.09); return b ? { sx: 1.16, sy: 1.16 } : null; }, bow: t => { const k = t % 2.2; return k < 0.8 ? { sy: 1 - 0.38 * Math.sin(k / 0.8 * PI), y: -0.008 * Math.sin(k / 0.8 * PI) } : null; }, echo: t => { const k = t % 1.8; return k < 0.12 || (k > 0.25 && k < 0.37) ? { sx: 0.86, sy: 0.86 } : null; }, stamp: t => { const k = t % 1.6; return k < 0.16 ? { y: -0.010 * Math.sin(k / 0.16 * PI), sy: 0.86 } : null; },
    buzz: t => ({ x: 0.004 * Math.cos(t * 9), y: 0.004 * Math.sin(t * 13) }), sneeze: t => { const k = t % 2.7; return k < 0.5 ? { r: -0.35 * k / 0.5 } : k < 0.65 ? { r: 0.45, y: -0.006 } : null; }, crack: t => ({ r: 0.10, x: Math.random() < 0.05 ? 0.002 : 0, dim: Math.random() < 0.07 ? 0.5 : 0 }),
};
/** …and falls off it: [color, how often a second, up or down, size] */
const FALLS = { leaves: ["#6FA04A", 3, -0.12, 0.012], saw: ["#E0BE84", 5, -0.18, 0.006], feather: ["#59B36A", 2.2, -0.06, 0.013], steam: ["#F2EFE8", 5, 0.12, 0.013], wet: ["#8CC7E8", 3.4, -0.35, 0.008], sneeze: ["#FFF3B0", 2, -0.05, 0.007], sleep: ["#CFE0F2", 1, 0.06, 0.009] };

export class Switchboard extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#5d5347" }), own = this.own = x => { s.own(x); return x; }; s.keyLevel = 0.5; s.hemi.color.set("#FFF3DE"); s.hemi.groundColor.set("#8A7460"); s.hemi.intensity = 1.7; s.sun.color.set("#FFEBC8"); s.sun.intensity = 1.5; s.sun.position.set(-1.2, 2.2, 3.4); s.sun.target.position.set(0, -0.4, 0); s.sun.target.updateMatrixWorld(); Object.assign(s.sun.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 0.5, far: 8 }); s.sun.shadow.camera.updateProjectionMatrix();
        this.S_ = new BoardSet(s, own, "open"); { const H = this.H = new Hall(own, { low: true }); s.add(H.g); H.D.visible = H.floor.visible = false; const F = this.F_ = new Fein(own); s.add(F.obj); this.goes_ = []; this.ears = SND.ears(); } this.S_.lay(isWide()); this.fx = new Particles(s); this.B = new Board({ seed: o.seed || 7 }); this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.look = Array.from({ length: HOLES }, () => ({ pop: 0, wave: 9, wk: "", gold: 0, on: 0 })); this.cord = []; this.flying = []; this.late_ = []; this.hold = null; this.sel = -1; this.finale = null; this.elbow(); this.shots(); this.use(s, null); this.finger(); this.cut("board"); this.go(() => this.plays());
    }
    // ── the picture: the board as big as it fits, under the strip where they talk ──
    /** → [pixels in one meter, the pixel its upper edge is at] */
    fits() { const W = innerWidth, H = innerHeight, S = this.S_; if (isWide()) { const s = Math.min(W / (S.w + 0.07), (H - 100) / (S.h + 0.03)); return [s, Math.max(80, (H - S.h * s) / 2 + 24)]; } const s = Math.min(W / (S.w + 0.035), (H - 215) / S.h), top = Math.max(184, Math.min(H * 0.36, H - S.h * s - 34)); return [s, top]; }
    shots() { const f = () => { const [s, top] = this.fits(), y = (top - innerHeight / 2) / s; return [0, y, D, 0, y, 0, 2 * Math.atan(innerHeight / s / 2 / D) * 180 / PI]; }; this.SHOTS = { board: { up: f, wide: f }, desk: { up: () => atDesk(0.06), wide: [-0.22, 1.40, 1.05, 0.26, 1.22, -0.56, 40] }, near: { up: [0.12, 1.50, 1.20, 0.04, 1.12, -0.46, 40], wide: [-0.12, 1.50, 1.15, 0.06, 1.06, -0.46, 34] }, benches: { up: [0.75, 2.00, 0.05, -1.42, 0.80, -3.3, 46], wide: [0.70, 1.75, -0.75, -1.75, 0.98, -4.5, 34] } }; }
    /** Mrs. Fein over the upper edge of the board: held upright she sits above it, sideways she looks in over the corner. The lines go over her hair, never over her eyes and her sandwich */
    sits() {
        const W = innerWidth, H = innerHeight, k = W + "x" + H; if (this.finale === "after" || k === this.sat) return; this.sat = k; const [s, top] = this.fits(), w = isWide(), cy = (top - H / 2) / s, face = w ? 104 : Math.min(176, Math.max(100, (top - 88) * 0.80)), m = face / 0.36, z = -0.95, pm = s * D / (D - z), X = w ? Math.min(80, W * 0.10) : W * 0.5, Y = w ? top - face * 0.72 : 22 + face * 0.5, h = HEAD, F = this.F_.obj;
        F.scale.setScalar(this.F_.k * m / pm); F.position.set((X - W / 2) / pm, cy + (H / 2 - Y) / pm - h * m / pm, z); F.rotation.y = w ? 0.42 : 0; this.joint = [(X - W / 2) / s, w ? 0.012 : 0.02]; this.fx0 = F.position.x; this.fk = s / pm; const g = this.H.g; g.position.set(0, F.position.y + 0.42, -1.6); this.lines_(w ? `@media (min-aspect-ratio:1/1) and (max-height:500px){#smTalk#smTalk{left:${Math.round(X + face * 0.82)}px;right:76px;max-width:none}}` /* (beside her, not over her) */ : `@media (max-aspect-ratio:1/1){#smTalk#smTalk{top:calc(env(safe-area-inset-top,0px) + 10px);left:12px;right:72px;max-width:none;font-size:clamp(15px,4.7vw,19px);padding:6px 12px 8px}}`);
    }
    lines_(css) { let e = document.getElementById("smFein"); if (!css) { if (e) e.remove(); return; } if (!e) { e = document.createElement("style"); e.id = "smFein"; document.head.appendChild(e); } e.textContent = css; }
    /** her elbow: it comes down over the upper edge, sleeve and all, and she's put a napkin under it */
    elbow() {
        const A = this.arm = new THREE.Group(), own = this.own, C = "#00897B", SK = "#E9B48F";
        // a sleeve: a tube that has folds where it bends, thinner toward its far end
        const sleeve = (l, r0, r1, folds, more) => { const L = []; for (let i = 0; i <= 40; i++) { const u = i / 40, f = folds(u); L.push(new THREE.Vector2(lerp(r0, r1, u) + 0.0052 * f * (Math.abs(Math.sin(u * 17)) - 0.35), u * l)); } const b = new Bag(); b.add(new THREE.LatheGeometry(L, 16), C, 0, 0, 0, 0, 0, -PI / 2); if (more) more(b); const m = b.done("Sleeve"); own(m.geometry); return m; };
        const up = this.bars = sleeve(1, 0.037, 0.041, u => u < 0.6 ? 1 : 0.3), low = this.fore = sleeve(0.115, 0.037, 0.029, u => u < 0.55 ? 1 : 0.15, b => { b.cyl(0.032, 0.032, 0.014, "#FBF3E0", 0.120, 0, 0, 0, 0, PI / 2, 16).cyl(0.019, 0.019, 0.03, SK, 0.140, 0, 0, 0, 0, PI / 2, 12).ball(0.031, 0.026, 0.024, SK, 0.170, 0, 0, 16); for (let i = 0; i < 4; i++) b.ball(0.0125, 0.0095, 0.012, SK, 0.186 - 0.003 * i, 0.018 - 0.012 * i, 0.016, 10); b.ball(0.016, 0.0095, 0.010, SK, 0.166, 0.024, 0.014, 10, 0); });
        const t = new Bag(); t.ball(0.041, 0.039, 0.040, C, 0, 0, 0, 16); const tip = t.done("Elbow"), n = new Bag(); own(tip.geometry); n.box(0.15, 0.13, 0.004, "#FFF6E0", 0, -0.005, 0, 0, 0, 0.35).box(0.11, 0.004, 0.005, "#E6D3A6", 0, 0.040, 0.001, 0, 0, 0.35).box(0.11, 0.004, 0.005, "#E6D3A6", 0, -0.050, 0.001, 0, 0, 0.35); const nap = this.nap = n.done("Napkin"); own(nap.geometry); nap.position.z = -0.045; A.add(up, low, tip, nap); A.visible = false; this.room.add(A);
    }
    /** down onto the lamp and up again. Sideways she's only got the corner to look in at: she leans over to where her elbow is wanted */
    elbows(dt) {
        const A = this.arm_, w = isWide(), S = this.S_; if (!A) return; A.t += dt; const [x, y] = S.at(A.i), k = A.t < 0.22 ? soft(A.t / 0.22) : 1 - soft((A.t - 0.42) / 0.4), J = this.joint;
        /* (on a phone the line lies beside her: as long as there is one, she stays where she is and reaches farther) */ this.lk = (this.lk ?? 1) + ((talk.speaking() && innerHeight <= 500 ? 0 : 1) - (this.lk ?? 1)) * Math.min(1, dt * 12); const lean = w ? Math.max(0, x + (x > 0 ? -0.24 : 0.24) - J[0]) * k * this.lk : 0; this.F_.obj.position.x = this.fx0 + lean * this.fk;
        const ex = w ? J[0] + lean + (x > J[0] + lean ? 0.115 : -0.115) : J[0] + (x < J[0] ? -0.19 : 0.19), ey = J[1], X = lerp(ex, x, k), Y = lerp(ey, y - 0.015, k), dx = ex - X, dy = ey - Y; this.arm.visible = k > 0; this.arm.position.set(X, Y, 0.11); this.bars.scale.set(Math.max(0.10, Math.hypot(dx, dy)), 1, 1); this.bars.rotation.z = Math.atan2(dy, dx); this.fore.rotation.set(0, -0.25, PI / 2 + (dx < 0 ? -1 : 1) * (Math.abs(x) > S.w / 2 - 0.13 ? 0.06 : 0.42)); this.fore.position.z = 0.03; this.nap.visible = k > 0.4; if (A.t > 0.85) { this.arm_ = null; this.arm.visible = false; this.F_.obj.position.x = this.fx0; }
    }

    // ── a finger: down on a lamp, and it's in. Up again somewhere else: the other end, too ──
    finger() {
        const el = document.getElementById("scene"), P = this.P = { x: 0, y: 0, in: false }; let id = null, from = -1; const down = e => { if (id != null || this.gone || e.target !== el) return; id = e.pointerId; this.point(e); from = this.B.open < 0 ? this.hit(e) : -1; const i = this.again(e, this.hit(e)); if (i >= 0) this.tap(i); }, move = e => { if (id != null && id !== e.pointerId) return; if (e.target === el || id != null) this.point(e, id == null); }, up = e => { if (id !== e.pointerId) return; id = null; P.in = e.pointerType === "mouse"; if (e.type !== "pointerup") return; const i = this.hit(e); if (from >= 0 && i >= 0 && i !== from && this.B.open === from) this.tap(i); from = -1; };
        const L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]; for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    /** Again and again on one and the same spot: then it isn't that lamp that's meant. From then on two of three taps are the next plugs Mrs. Fein would put in */
    again(e, i) { const S = this.sameAt, old = S && this.t - S[2] < 3.2 && Math.hypot(e.clientX - S[0], e.clientY - S[1]) < 24; this.same = old ? this.same + 1 : 1; this.sameAt = [e.clientX, e.clientY, this.t]; if (this.same < 3) return i; const k = this.same % 3 && this.playing && !this.finale ? this.B.knows() : -1; return k >= 0 ? k : this.B.open >= 0 ? -1 : i; }
    /** a point of the screen → of the board */
    on_(e) { const R = this.ray(e.clientX, e.clientY), t = -R.origin.z / R.direction.z; return [R.origin.x + R.direction.x * t, R.origin.y + R.direction.y * t]; }
    point(e) { [this.P.x, this.P.y] = this.on_(e); this.P.in = true; }
    hit(e) { const [x, y] = this.on_(e), S = this.S_; if (Math.abs(x) > S.w / 2 + 0.03 || y > 0.03 || y < -S.h - 0.03) return -1; return this.B.means(...S.cells(x, y), S.wide); }
    tap(i) { if (this.finale || !this.playing) return; this.idle = 0; this.sel = i; this.B.tap(i); this.hears(); }
    /** a hole on the screen, for a test → [x, y] */
    holePx(i) { const [x, y] = this.S_.at(i), l = this.S_.lampAt(i); return this.px(new V3(x, (y + l[1]) / 2, 0)); }

    /** stick, arrows: to the nearest lamp that way */
    steers(dt) {
        const x = input.moveX || 0, y = -(input.moveY || 0), n = this.nav || (this.nav = { t: 0, d: "" }), l = Math.hypot(x, y); if (l < 0.45) { n.d = ""; n.t = 0; return; } const d = Math.abs(x) > Math.abs(y) ? (x > 0 ? "r" : "l") : y > 0 ? "u" : "d"; if (d === n.d && (n.t -= dt) > 0) return; n.t = d === n.d ? 0.18 : 0.36; n.d = d; this.idle = 0; const [a, b] = this.S_.at(this.sel < 0 ? 14 : this.sel), dx = (d === "r") - (d === "l"), dy = (d === "u") - (d === "d"); let best = -1, bd = 9;
        for (const h of this.B.holes) { if (h.i === this.sel || !(h.lamp === "call" || h.lamp === "open" || h.i >= 36)) continue; const [u, v] = this.S_.at(h.i), f = (u - a) * dx + (v - b) * dy, q = Math.abs((u - a) * dy) + Math.abs((v - b) * dx); if (f < 0.03 || q > f * 2.2) continue; const e = f + q * 1.6 + (h.lamp === "call" ? 0 : 0.25); if (e < bd) { bd = e; best = h.i; } } if (best >= 0) { this.sel = best; tone(520, 0.03, "sine", 0.03, 560); }
    }

    // ── what happens ──
    async plays() {
        await this.wait(0.7); this.playing = true; await this.when(() => this.B.done, 1e6); this.playing = false; await this.ends(); this.end();
    }
    end() { this.done = true; if (this.o.then) this.o.then(this); }
    speaks(id) { talk.hush(); this.say(id); }
    /** who's calling: in words the first time, and once more to whoever comes back to them later. Somebody who plugs the same one in and out hears only what one hears there */
    asks_(id) { const H = this.heard_ || (this.heard_ = {}), t = H[id]; if (t != null && (this.last_ === id || this.t - t < 45)) return; H[id] = this.t; this.last_ = id; this.speaks(id); }
    /** What calls.js says has happened, to be seen and heard */
    hears() {
        for (const e of this.B.happened.splice(0)) {
            const K = this.look, h = e.i != null ? this.B.holes[e.i] : null; if (e.is === "calls") { K[e.i].pop = 1; K[e.i].on = this.t; SND.buzz(e.i); }
            else if (e.is === "hears") { if (!e.second) { SND.plug(); this.out_(e.i); } K[e.i].pop = 1.7; rumble(0.2, 0.15, 40); if (WHO[e.who].line) this.asks_(WHO[e.who].line); SND.sounds(e.who, 1, 1); }
            else if (e.is === "nobody") { SND.plug(); this.out_(e.i); K[e.i].pop = 1; if (e.i === OFFICE.parking) this.waves(e.i, "hush"); else SND.sounds("nobody", 1, 1); }
            else if (e.is === "out") { SND.pop(); this.cord = this.cord.filter(c => !(c.open && c.a === e.i)); }
            else if (e.is === "pluck") { const c = this.cord.find(q => q.gold && (q.a === e.i || q.b === e.i)); if (c) c.twang = 1; tone(392 + e.i % 5 * 49, 0.35, "triangle", 0.09, 380 + e.i % 5 * 49); }
            else if (e.is === "elbow") { this.arm_ = { t: 0, i: e.i }; noise(0.08, 0.05, 1500); for (let i = 0; i < 3; i++) noise(0.03, 0.07, 1900, 0.35 + i * 0.09); }
            else if (e.is === "polite") this.polite(e); else if (e.is === "meet") this.meets(e); else if (e.is === "pulls") this.pulls(e); void h;
        }
    }
    out_(i) { this.cord.push({ a: i, b: -1, open: true, t: 0, col: CORDS[this.cord.length % CORDS.length], lx: this.S_.at(i)[0], ly: this.S_.at(i)[1] - 0.12, vx: 0, vy: 0 }); }
    joins(a, b) { const c = this.cord.find(q => q.open) || (this.out_(a), this.cord[this.cord.length - 1]); c.open = false; c.a = a; c.b = b; c.t = 0; c.twang = 0.6; SND.plug(); return c; }
    /** they talk to each other in turn, both of them asking */
    polite(e) {
        const c = this.joins(e.a, e.b), [p, q] = e.who, at = (s, f) => this.late_.push([this.t + s, () => { if (this.cord.includes(c) && !c.gold) f(); }]); c.talk = true; this.look[e.b].pop = 1; const first = e.who.some(w => w && WHO[w].line && this.said[this.said.length - 1] === WHO[w].line);
        const s0 = first ? 0.8 : 0.15; at(s0, () => { SND.sounds(p, 1.12, 0.7); this.look[e.a].pop = 0.8; c.lump = { t: 0, from: 0 }; }); at(s0 + 0.85, () => { SND.sounds(q, 1.16, 0.7); this.look[e.b].pop = 0.8; c.lump = { t: 0, from: 1 }; });
        if (e.office === "complaints") this.swing = 1; if (e.office === "parking") this.waves(OFFICE.parking, "hush"); if (e.office === "taxes") at(0.2, () => this.waves(OFFICE.taxes, "hush"));
    }
    /** a cord whose plugs have come out: it falls down onto the desk */
    flies(c) { this.cord.splice(this.cord.indexOf(c), 1); const A = this.S_.at(c.a), Z = c.open ? [c.lx, c.ly] : this.S_.at(c.b); this.flying.push({ col: c.col, t: 0, p: [[...A], [...Z]], v: [[(Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.3], [(Math.random() - 0.5) * 0.7, 0.6 + Math.random() * 0.3]] }); }
    pulls(e) {
        // what the one has goes over to the other, along the cord; only then the plugs come out
        const c = this.cord.find(q => !q.gold && !q.open && q.a === e.a && q.b === e.b), G2 = e.got, far = G2.length ? 0.62 : 0; if (c) c.talk = false; for (const [i, k] of G2) { const o = i === e.a ? e.b : e.a; this.goes_.push({ t: 0, a: o, b: i, who: this.B.holes[o].who, k }); this.F_.look(this.S_.g.localToWorld(new V3(...this.S_.at(i), 0))); this.eyes_ = this.t + 1.8; }
        this.late_.push([this.t + far, () => { if (c && this.cord.includes(c)) this.flies(c); SND.pop(); rumble(0.25, 0.2, 60); this.gets(G2); }]);
    }
    gets(got) {
        for (const [i, k] of got) { this.look[i].pop = 1.3; this.look[i].big = 1.5; this.look[i].what = k; const G = { jump: "hop", wake: "hop", howl: "howl", sleep: "hush", hic: "hop", crack: "howl", sneeze: "hop", wail: "howl", knock: "hop", stamp: "hop" }[k]; if (G) this.waves(i, G); const f = FALLS[k], [x, y] = this.S_.lampAt(i); for (let j = 0; j < (f ? 14 : 0); j++) this.fx.emit(x + (Math.random() - 0.5) * 0.05, y, 0.03, (Math.random() - 0.5) * 0.3, 0.12 + Math.random() * 0.2, 0.05, f[3] * (0.7 + Math.random() * 0.6), 1.1, f[0], f[2] < 0 ? 0.7 : -0.1); }
    }
    /** something goes over the whole board, from here */
    waves(i, k) { const [a, b] = place(i, this.S_.wide); this.look.forEach((q, j) => { const [u, v] = place(j, this.S_.wide); q.wave = -Math.hypot(u - a, v - b) * 0.055; q.wk = k; }); if (k === "howl") for (let j = 0; j < 4; j++) SND.sounds("dog", 0.8 + j * 0.16, 0.16); if (k === "hop") tone(90, 0.14, "sine", 0.12, 60); }
    meets(e) {
        this.F_.feel({ smile: 0.9, glad: 0.6, browL: 0.5, browR: 0.5 }); this.mood_ = this.t + 1.3; const c = this.joins(e.a, e.b); c.gold = true; c.talk = false; c.lump = { t: 0, from: 0 }; c.twang = 1; this.look[e.a].gold = this.look[e.b].gold = 0.001; this.look[e.a].pop = this.look[e.b].pop = 1.9; SND.meet(e.n); this.late_.push([this.t + 0.12, () => SND.sounds(e.who[0], 1.5, 0.6)], [this.t + 0.55, () => SND.sounds(e.who[1], 1.6, 0.6)]); rumble(0.5, 0.5, 120);
        for (const i of [e.a, e.b]) { const [x, y] = this.S_.lampAt(i); for (let j = 0; j < 12; j++) { const a = j / 12 * 2 * PI; this.fx.emit(x, y, 0.045, Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.06, 0.007 + Math.random() * 0.005, 0.55, GOLD, 0); } }
    }
    /** The last one's in. All that's left on the desk goes in by itself, faster and faster. Then a breath in which there's nothing at all; then forty gold lamps, and a town talking */
    async ends() {
        this.finale = "hush"; this.ring_(false); talk.hush(); for (const c of this.cord.filter(q => !q.gold)) this.flies(c); await this.wait(0.55); const L = this.B.holes.filter(h => h.lamp !== "gold").map(h => h.i), n = L.length / 2; for (let k = 0; k < n; k++) { const a = L.shift(), b = L.splice(Math.floor((k * 7 + 5) % L.length), 1)[0]; this.out_(a); const c = this.joins(a, b); c.gold = c.self = true; this.look[a].gold = this.look[b].gold = 0.001; this.look[a].pop = this.look[b].pop = 1.4; for (const i of [a, b]) this.B.holes[i].lamp = "gold"; tone(262 * 2 ** (k * 1.5 / 12), 0.25, "triangle", 0.08); rumble(0.2, 0.2, 30); await this.wait(lerp(0.34, 0.07, k / Math.max(1, n - 1))); }
        await this.wait(0.25); this.finale = "breath"; this.F_.at("holds"); this.F_.look(null); await this.wait(1.25);
        this.finale = "gold"; this.glow = 1; SND.chord(); rumble(0.6, 0.4, 500); this.F_.look(this.S_.g.localToWorld(new V3(0, -0.3, 0))); this.F_.feel({ wide: 0.7, browL: 0.8, browR: 0.8, open: 0.25 }); await this.wait(2.4); await this.after();
    }
    /** In the lobby, as one saw it before: it has stopped. Somebody's phone rings on a bench, and he goes home. Then a second. The 37 is still a 37 */
    async after() {
        const F = this.F_, H = this.H, C = H.people, L = H.waiting.filter(p => p.x < 0).sort((p, q) => Math.abs(p.x) - Math.abs(q.x) || q.z - p.z), one = L[0], two = L[2]; this.finale = "after"; this.lines_(""); this.S_.g.visible = false; this.arm.visible = false; H.g.position.set(0, 0, 0); H.D.visible = H.floor.visible = true; F.obj.scale.setScalar(F.k); H.gold = true; H.lights(this.room); this.room.sun.target.position.set(0, 0, -1); this.room.sun.target.updateMatrixWorld(); Object.assign(this.room.sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 16 }); this.room.sun.shadow.camera.updateProjectionMatrix(); F.obj.position.set(0.02, 0, -0.56); F.obj.rotation.y = 0; C.area[3] = 6;
        this.cut("desk"); F.look(null); await this.wait(0.5); F.says = true; await this.say("itstopped"); F.says = false;
        const goes = async (p, n) => { const x0 = p.x, z0 = p.z, y0 = p.yaw; this.ears.rings(n); this.phone(p); await this.wait(0.55); C.set(p, { armR: 1.85, gape: 0.5, pitch: 0.05, yaw: 0 }); await this.wait(0.5); this.ears.laughs(n); await this.wait(0.8); C.set(p, { sit: 0, gape: 0.3 }); this.Z.over(6, k => { const t = k * 6, q = soft(t / 0.55); C.put(p, lerp(x0, x0 + 0.52, q), z0 + 1.2 * Math.max(0, t - 0.55), lerp(y0, 0, soft((t - 0.35) / 0.5))); if (t > 0.6 && !p.goes) p.goes = true, C.set(p, { stride: 0.8, armR: 0.2 }); if (t > 0.6 && this.caller === p) this.call.visible = false; }); };
        this.cut("benches"); await this.wait(0.35); F.at("holds"); await goes(one, 1); await this.wait(1.1); await goes(two, 2); await this.wait(1.9);
        // the big book, with one line in it
        this.book(); this.cut("near"); F.at("writes"); F.look(this.page); F.feel({ press: 0.4, browL: 0.3, browR: 0.3 }); await this.wait(0.9); F.says = true; await this.say("thursdayfour"); F.says = false; noise(0.10, 0.03, 3200); noise(0.14, 0.03, 2700, 0.16); await this.wait(0.5); F.at("whispers"); F.look(this.room.camera); F.feel({ squint: 0.35, browL: 0.8, browR: 0.2, smile: 0.2 }); await this.wait(0.35); F.says = true; await this.say("dontbelate"); F.says = false;
        C.set("all", { gape: 0.35, pitch: -0.04, yaw: p => Math.max(-1.3, Math.min(1.3, wrap(Math.atan2(-0.3 - p.x, 1.2 - p.z) - p.yaw))) }); this.cut("benches"); await this.wait(0.7); await this.say("shehasthursday"); await this.wait(0.8);
    }
    /** the phone in somebody's right hand, lit */
    phone(p) { this.caller = p; if (!this.call) { const b = new Bag(); b.box(0.075, 0.145, 0.012, "#1d1d22", 0, 0, 0); const m = this.call = b.done("Phone"), l = new THREE.Mesh(this.own(new THREE.PlaneGeometry(0.066, 0.13)), this.own(new THREE.MeshBasicMaterial({ color: "#FFE9A8" }))); this.own(m.geometry); l.position.z = -0.0065; l.rotation.y = PI; m.add(l); this.H.g.add(m); } const s = p.s, a = 1.85, x = -0.19 * s, z = Math.sin(a) * 0.56 * s, c = Math.cos(p.yaw), n = Math.sin(p.yaw), m = this.call; m.visible = true; m.position.set(p.x + x * c + z * n, (1.215 - 0.275 - Math.cos(a) * 0.56 + 0.05) * s, p.z - x * n + z * c); m.rotation.set(0, p.yaw, 0); }
    book() { const b = new Bag(); b.box(0.46, 0.016, 0.31, "#7A2F2A", 0, 0.008, 0).box(0.215, 0.018, 0.29, "#FBF3DC", -0.110, 0.024, 0).box(0.215, 0.018, 0.29, "#FBF3DC", 0.110, 0.024, 0).box(0.15, 0.002, 0.005, "#3A2A6A", -0.105, 0.034, -0.05); for (let i = 0; i < 6; i++) b.box(0.18, 0.001, 0.0016, "#CDBE98", 0.110, 0.0335, -0.10 + i * 0.036).box(0.18, 0.001, 0.0016, "#CDBE98", -0.110, 0.0335, -0.012 + i * 0.026); const m = this.page = b.done("Book"); this.own(m.geometry); this.room.add(m); m.position.set(0.0, DESK, -0.13); m.rotation.y = 0.05; }
    /** what she's doing while others work: she chews, looks down now and then, and up when two have found each other */
    fein(dt) {
        const F = this.F_; this.H.update(dt); this.sits(); if (this.finale === "after") { const b = this.shot === "benches"; this.H.D.visible = F.obj.visible = !b; if (this.page) this.page.visible = !b; } F.update(dt); this.ears.tick(dt, this.finale === "gold" || this.finale === "after" ? 1 : 0); if (this.finale) return;
        if (this.arm_) { this.eyes_ = this.t + 0.8; F.look(this.S_.g.localToWorld(new V3(...this.S_.at(this.arm_.i), 0))); } else if (this.t > (this.eyes_ || 0)) { this.eyes_ = this.t + 2.2 + 2.2 * Math.random(); const C = this.B.holes.filter(h => h.lamp === "call"), h = C.length && Math.random() < 0.6 ? C[Math.floor(Math.random() * C.length)] : null; F.look(h ? this.S_.g.localToWorld(new V3(...this.S_.at(h.i), 0)) : F.lunch); }
        if (this.t > (this.mood_ || 0)) { this.mood_ = 1e9; F.feel({ smile: 0.35, cheeks: 0.4 }); }
    }
    ring_(on) { this.S_.ring.visible = on; }

    every(dt, use) {
        const B = this.B, S = this.S_; if (S.lay(isWide())) { for (const c of this.cord) if (c.open) [c.lx, c.ly] = [S.at(c.a)[0], S.at(c.a)[1] - 0.12]; }
        if (this.playing) { B.tick(dt); this.hears(); this.steers(dt); if (this.sel < 0 || !(B.holes[this.sel].lamp === "call" || B.holes[this.sel].lamp === "open" || this.sel >= 36)) { const L = B.holes.filter(h => h.lamp === "call"), [a, b] = this.sel < 0 ? [0, -0.3] : S.at(this.sel); this.sel = (L.sort((p, q) => Math.hypot(S.at(p.i)[0] - a, S.at(p.i)[1] - b) - Math.hypot(S.at(q.i)[0] - a, S.at(q.i)[1] - b))[0] || { i: this.sel }).i; } if (use && this.sel >= 0) this.tap(this.sel); }
        const due = this.late_.filter(q => q[0] <= this.t); this.late_ = this.late_.filter(q => q[0] > this.t); for (const q of due) q[1](); if (this.swing > 0) this.swing = Math.max(0, this.swing - dt * 0.55); { const [x, y] = S.at(OFFICE.complaints); S.card.position.set(x, y - 0.001, 0.014); S.card.rotation.z = -0.05 + 0.35 * (this.swing || 0) * Math.sin(this.t * 9); }
        // the lamps
        for (const h of B.holes) {
            const q = this.look[h.i], t = this.t + h.i * 0.37; q.pop = Math.max(0, q.pop - dt * 2.6); q.wave += dt; q.big = Math.max(0, (q.big || 0) - dt); const B_ = q.big ? Math.min(1, q.big / 0.35, (1.5 - q.big) / 0.15) : 0; let x = 0, y = 0, r = 0, sx = 1, sy = 1, dim = 0, k; const G = h.lamp === "gold", ic = h.who && h.heard ? icon(h.who) : -1;
            if (G) { q.gold = Math.min(1, q.gold + dt * 5); k = 1; } else if (h.lamp === "call") k = h.heard ? 0.72 + 0.28 * Math.sin(t * 5) : Math.sin(t * 9) > -0.1 ? 1 : 0.12; else if (h.lamp === "open") k = 1; else if (h.lamp === "busy") k = h.who ? 0.86 + 0.14 * Math.sin(t * 14) : 0.42; else k = 0;
            if (!G && h.who) for (const e of h.has) { const L_ = B_ && e === q.what, m = HAS[e] && HAS[e](L_ ? 1.5 - q.big : t); if (m) { const f = L_ ? 1 + 2.2 * B_ : 1, w = v => Math.max(0.45, 1 + ((v || 1) - 1) * f); x += (m.x || 0) * f; y += (m.y || 0) * f; r += (m.r || 0) * f; sx *= w(m.sx); sy *= w(m.sy); dim = Math.max(dim, m.dim || 0); } const f = FALLS[e]; if (f && Math.random() < f[1] * dt) { const [a, b] = S.lampAt(h.i); this.fx.emit(a + (Math.random() - 0.5) * 0.05, b - 0.01, 0.03, (Math.random() - 0.5) * 0.08, f[2], 0.02, f[3], 1.0, f[0], f[2] < 0 ? 0.25 : -0.05); } }
            if (q.wave > 0 && q.wave < 0.9) { const e = Math.sin(q.wave / 0.9 * PI); if (q.wk === "hop") y += 0.012 * Math.max(0, Math.sin(q.wave / 0.35 * PI)) * (q.wave < 0.35); else if (q.wk === "howl" && !G) { k = Math.max(k, 0.75 * e); sy *= 1 + 0.18 * e; } else if (q.wk === "hush") dim = Math.max(dim, 0.85 * e); }
            const s = (1 + 0.20 * Math.min(1.4, q.pop)) * (1 + 0.42 * B_); this.C = this.C || new THREE.Color(); const c = this.C.set(DARK); if (k > 0) c.lerp(this.C2 || (this.C2 = new THREE.Color(PALE)), k); if (G) c.set(PALE).lerp(this.C3 || (this.C3 = new THREE.Color(GOLD)), q.gold); c.multiplyScalar((1 - dim * 0.7) * (this.finale === "breath" ? 0.42 : this.glow && G ? 1.0 + 0.10 * Math.sin(this.t * 0.9) : 1)); S.lamp(h.i, { col: c, icon: ic, x, y, r, sx: sx * s, sy: sy * s, z: 0.03 * B_ });
        }
        for (let j = 0; j < 4; j++) { const q = this.goes_[j]; if (!q) { S.goes(j, 0, 0, 0); continue; } q.t += dt / 0.62; if (q.t >= 1) { this.goes_.splice(j, 1); S.goes(j, 0, 0, 0); continue; } const [x, y] = S.along(q.a, q.b, soft(q.t)); S.goes(j, x, y, 0.62 + 0.22 * Math.sin(q.t * PI), q.who ? icon(q.who) : -1, "#FFE2A0"); }
        this.fein(dt);
        this.strings(dt); void DIM; void cl; void CX;
        this.elbows(dt);
        S.ring.visible = input.device !== "touch" && this.playing && !this.P.in && this.sel >= 0; if (S.ring.visible) { const [x, y] = S.lampAt(this.sel); S.ring.position.set(x, y, 0.024); }
    }
    /** the cords as they are now */
    strings(dt) {
        const S = this.S_, out = []; let k = 0; for (const c of this.cord) {
            c.t += dt; c.twang = Math.max(0, (c.twang || 0) - dt * 1.7); const A = S.at(c.a); let Z, sag; if (c.open) { let tx = A[0] + 0.02 * Math.sin(this.t * 2), ty = A[1] - 0.13; const P = this.P; if (P.in) { tx = P.x; ty = P.y; } else if (input.device !== "touch" && this.sel >= 0 && this.sel !== c.a) { const q = S.at(this.sel); tx = q[0] + 0.02; ty = q[1] - 0.015; } c.vx += ((tx - c.lx) * 260 - c.vx * 20) * dt; c.vy += ((ty - c.ly) * 260 - c.vy * 20) * dt; c.lx += c.vx * dt; c.ly += c.vy * dt; Z = [c.lx, c.ly]; sag = 0.05 + 0.04 * Math.max(0, 1 - Math.abs(Z[0] - A[0]) / 0.3); } else { const q = S.at(c.b), g = soft(c.t / 0.12); Z = c.self ? q : [lerp(c.lx, q[0], g), lerp(c.ly, q[1], g)]; const d = Math.hypot(q[0] - A[0], q[1] - A[1]); sag = 0.022 + 0.05 * Math.min(1, d / 0.5) + (k % 4) * 0.007; }
            sag += 0.022 * c.twang * Math.sin(this.t * 42) + (c.talk ? 0.004 * Math.sin(this.t * 26) : 0); let fat = null; if (c.lump) { c.lump.t += dt; const u = c.lump.t / 0.55; if (u >= 1) c.lump = null; else fat = c.lump.from ? 1 - u : u; } out.push({ a: A, b: Z, sag, col: c.gold ? "#D9A93A" : c.col, fat, loose: c.open, back: c.gold && c.t > 0.7, z: c.open || c.talk ? 0.012 : (k % 5) * 0.0015 }); k++;
        }
        for (const f of this.flying) { f.t += dt; f.p.forEach((p, i) => { const v = f.v[i]; v[1] -= 4.2 * dt; p[0] += v[0] * dt; p[1] += v[1] * dt; }); out.push({ a: f.p[0], b: f.p[1], sag: 0.05, col: f.col, loose: true, z: 0.03 }); } this.flying = this.flying.filter(f => f.t < 0.8); S.cords = out.slice(0, 21); S.draw();
    }
    late() { }
    away() { this.unhand(); this.lines_(""); this.ears.stop(); this.H.free(); this.F_.free(); this.S_.body && this.S_.body.traverse(o => { if (o.geometry) o.geometry.dispose(); }); this.room.dispose(); }
}
for (const k of ["px", "ray"]) Switchboard.prototype[k] = Indoors.prototype[k];
