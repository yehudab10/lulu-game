// features/athome/clearatable.js — 7.7, "CLEAR A TABLE" (chapter 7; docs/next/home/cold.md). GRAY so far. storymode.html?storymode=1&athome=clear  (&at=7: the hand's there already)
// The round room, everything quiet, only Lulu. On the wall the telephone Connie dialed on in 5.9, at the table a chair, pulled out a little. Over the hall's door a brass dial: L, 2 … 12, 14 (the house has no 13), and at each floor more people with more chairs get into one elevator.
// THE HANDS   the stick walks her · ✋ only right next to something, and at everything the same: the telephone (picks up, dials L, hangs up), the chair (a hand on its back, sits down, gets up), two houses that stand crooked, the notebook on its string. Going away or pressing again undoes it, until the hand has passed 12.
// NOTHING POINTS AT ANYTHING. No line, no light, no hint; the telephone and the chair are equally far from where she stands at the beginning (start()), and the one ✋ is as large as the other.
// ONE PICTURE, and the lens stands still: her, the telephone, the chair and the dial are always in it.
// Over (o.end): "told" she's dialed · "kept" she sits · "nothing" neither, when the door opens. Whoever touches nothing: "nothing", after about 45 seconds.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { Bag, lathe } from "../fivemin/guests.js";
import { hand, TOP, GLASS } from "../fivemin/upstairs.js";
import * as NB from "../fivemin/neighbors.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { fullroom, needEmpty, BACK, FRONT, HIGH, WIN, SILL, TOPS, HOW, stood, sat } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { WOOD } from "./boardplan.js";
import { LEAF } from "./leafbeach.js";
import { coldtable, LAST, FRONTS } from "./coldtable.js";
import { dollhouse } from "./dollhouse.js";
import { ears77 } from "./rollears.js";
export const need = () => Promise.all([needEmpty(), NB.luluReady()]);
export const open = async (o = {}) => { await need(); return new Clear(o); };
export const FLOORS = ["L", 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14];
/** seconds. quiet: before the hand moves for the first time · floor: from one to the next; done: the same, once she's dialed or sat down (nobody wants to wait for something she's already answered) · note: so long the notebook, at most · opens: the door, at the end · near: this close to where one stands for it, and there's the ✋, meters */
export const T77 = { quiet: 2.4, floor: 3.35, done: 2.0, note: 5, opens: 1.5, near: 0.62 };
/** the two ways out of here, as far from the table as they are from her: where one stands for them */
export function places(L, wide) { const phone = [L.kitchen[1] + (wide ? 0.34 : 0.165), 1.44, BACK + 0.05], chair = [1.96, -0.58], ry = Math.atan2(-chair[0], -chair[1]), s = Math.sin(ry), c = Math.cos(ry); return { phone, chair, ry, tells: [phone[0] + 0.48, BACK + 0.52], rests: [chair[0] - s * 0.50, chair[1] - c * 0.50], seat: [chair[0] + s * 0.20, chair[1] + c * 0.20], beside: [chair[0] - c * 0.50, chair[1] + s * 0.50] }; }
/** where she stands at the beginning: before the window, and to the one and to the other it's the same number of steps, straight ahead, and nothing in between */
export function start(P, z = BACK + 0.62) { const [ax, az] = P.tells, [bx, bz] = P.rests; return [(bx * bx - ax * ax + (bz - z) ** 2 - (az - z) ** 2) / (2 * (bx - ax)), z]; }
/** out of the table: the round one, longer to the left (the beach) and to the front (the last leaf) */
export function round(x, z, r = 0.24) { const cx = cl(x, -LEAF, 0), cz = cl(z, 0, LAST), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), m = WOOD + r; return d >= m ? [x, z] : d < 1e-4 ? [cx, cz - m] : [cx + dx / d * m, cz + dz / d * m]; }
const BIG = [1.10, 1.35], turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, HOUSES = [[-0.72, -1.28, 0.55, "#e3a487"], [0.06, -1.36, -0.62, "#b7ccb0"]], DIAL = i => PI * (1 - (i + 0.5) / FLOORS.length);
export class Clear extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: false, sky: "#1d1512" }), wide = this.wide = isWide(), low = this.low = !gfx.T.shadows, mine = this.mine = [], own = q => { mine.push(q); return q; };
        const u = this.u = fullroom({ wide, apart: true, people: false, open: true }), L = u.L, B = this.B = bigBoard({ wide, low, light: true }); this.L_ = L; u.dummies(false); u.board.add(B.obj); B.shop({ x: 0.30, y: 0, z: 0.03 }); this.C = coldtable(u, B, { low, sea: 0.55 }); s.add(u.obj); u.lights(s);
        const P = this.P = places(L, wide); u.adds("clear7", { cam: [0, 0, 0], lay: "none", lulu: null, people: {}, chairs: [[...P.chair, P.ry, "#8f8a84"]] }); u.scene("clear7"); u.door(1); this.before = this.o.used || ""; this.seat(0);          /* (o.used: what she did the time before, if she came back here from the curb. That one looks a little used: the receiver hangs a bit askew, the chair stands turned a bit. Nobody says so) */
        this.things(own); this.dial(own); this.E = ears77(); this.has = null; this.floor = -1; this.next = T77.quiet; this.since = 9; this.ding = 9;
        const l = this.L = this.person("lulu", NB.lulu(), s), f = l.f, k = f.obj.scale.y; { const A = f.def.poses, base = { ...stood, spine: [0.03, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [-0.02, 0, 0] }, D = this.D = { dials: 0 }, H = HOW.phone(k), live = S => { const a = D.dials * PI * 2, e = D.dials > 0 && D.dials < 1 ? 1 : 0; S.R.h[1] += 0.035 * Math.sin(a) * e; S.R.h[2] += 0.035 * Math.cos(a) * e; };
            f.def = { ...f.def, poses: { ...A, lifts7: { ...base, ...H }, dials7: { ...base, ...H, R: hand(k, -1, [0.30, 1.20, 0.30], [1, -0.9, -0.1], [-0.60, 0.25, 0.75], [-0.2, -0.9, 0.3], { g: 0.85, ix: 0.05, th: 0.7 }), live }, sits7: { ...base, ...sat(k, f, 0.46), L: hand(k, 1, [0.15, TOP + 0.03, 0.42], [1, -0.3, -0.4], [-0.35, -0.05, 0.9], [0, -0.99, -0.1], { g: 0.4 }), R: hand(k, -1, [0.15, TOP + 0.03, 0.42], [1, -0.3, -0.4], [-0.35, -0.05, 0.9], [0, -0.99, -0.1], { g: 0.4 }) } } }; }
        { const up = f.update.bind(f); f.update = (dt, q = {}) => up(dt, { ...q, sit: this.sits }); this.sits = false; } const S0 = this.from = start(P); l.put(...S0, 0.12); l.steps = () => this.E.wood(); const [x0, x1] = L.half; this.bounds = { x0: x0 + 0.30, x1: x1 - 0.30, z0: BACK + 0.42, z1: FRONTS + 0.95 }; { const [d0, d1] = L.door; this.solid = [{ id: "leaf", x0: d1 + 0.02, x1: d1 + 0.10 + Math.sin(L.leaf) * (d1 - d0), z0: BACK, z1: BACK + 0.10 + Math.cos(L.leaf) * (d1 - d0) }]; }
        this.SHOTS = { room: { up: [0.30, 6.10, 10.90, 0.30, 0.42, -0.95, 47], wide: [0.55, 3.10, 5.50, 0.66, 1.02, -1.30, 40] }, note: { up: [0.70, 0.64, FRONTS + 0.68, 0.70, 0.575, FRONTS, 33], wide: [0.70, 0.64, FRONTS + 0.68, 0.70, 0.575, FRONTS, 24] } };
        this.speed = 1.7; this.yaw = PI; this.off = 0; this.use(s, null); this.cut("room"); this.free = true; this.go(() => this.script());
    }
    /** a table and what's beside it */
    clear(x, z, r = 0.24) { const [cx, cz] = this.P.chair, m = 0.14 + r; for (let i = 0; i < 16; i++) { const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d < m) { const e = d || 1; x = cx + (d ? dx : 1) / e * m; z = cz + dz / e * m; } [x, z] = super.clear(...round(x, z, r), r); } return [x, z]; }
    // ── what's in the room that isn't the room's
    things(own) {
        const P = this.P, u = this.u, put = (b, n, to = u.obj) => { const m = b.done(n); own(m.geometry); m.castShadow = false; to.add(m); return m; }, blue = "#8fc4bc";
        /* (on a dark board, and a third larger than life: from here it has to be as easy to see as the chair) */ { const b = new Bag().box(0.29, 0.44, 0.03, "#5a3a30", 0, 0.01, -0.030).box(0.20, 0.30, 0.07, blue, 0, 0, 0).box(0.22, 0.03, 0.09, "#79b0a8", 0, 0.155, 0.01).cyl(0.075, 0.075, 0.02, "#f3efe4", 0, -0.02, 0.040, PI / 2, 0, 0, 18).cyl(0.030, 0.030, 0.024, blue, 0, -0.02, 0.042, PI / 2, 0, 0, 12); for (let i = 0; i < 10; i++) b.ball(0.010, 0.010, 0.006, "#5a5a62", 0.054 * Math.sin(i * 0.56 + 0.4), -0.02 + 0.054 * Math.cos(i * 0.56 + 0.4), 0.052, 6); { const m = put(b, "Telephone"); m.position.set(...P.phone); m.scale.setScalar(BIG[+this.wide]); }
            this.horn = put(new Bag().rod([0, -0.085, 0.018], [0, 0.085, 0.018], 0.014, blue, 7).ball(0.030, 0.026, 0.026, blue, 0, 0.092, 0, 8).ball(0.030, 0.026, 0.026, blue, 0, -0.092, 0, 8), "Receiver"); this.horn.scale.setScalar(BIG[+this.wide]); }
        this.houses = HOUSES.map(([x, z, a, c], i) => { const g = put(new Bag().box(0.10, 0.12, 0.09, c, 0, 0.06, 0).box(0.012, 0.045, 0.004, "#5a3a30", 0, 0.022, 0.046).box(0.112, 0.012, 0.102, "#80598c", 0, 0.126, 0), "House" + i, this.C.on); g.position.set(x, 0, z); g.rotation.set(0, a, 0.10); return { g, x, z, a, k: 0 }; });
        { const w = 0.170, h = 0.235, at = [0.70, 0.575, FRONTS + 0.035], g = new THREE.Group(); g.position.set(...at); this.u.obj.add(g); put(new Bag().box(w, h, 0.012, "#e9dfc6", 0, 0, -0.008).rod([0, h / 2, 0], [0, TOP - at[1] + 0.004, -0.045], 0.003, "#b98a3a", 5), "Notebook", g); this.note = g;
            if (typeof document !== "undefined" && document.createElement) void import("./smalltable.js").then(T => { if (this.gone) return; const c = document.createElement("canvas"); c.width = 860; c.height = 1190; T.page(c.getContext("2d"), 860, 1190); const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }))); m.position.z = 0.001; m.name = "Page"; g.add(m); }); }
        /* five cups on the edge */ { const b = new Bag(); [[-1.52, 0.62], [-0.72, 1.62], [0.30, 1.80], [1.16, 1.24], [1.26, -0.60]].forEach(([x, z], i) => lathe(b, GLASS, ["#f0b060", "#e8e2d8", "#a8d0c4"][i % 3], x, 0, z, 10)); put(b, "Cups", this.C.on); }
        /* the house cut open round it, as in 7.2 (dollhouse.js): nothing leans any more, and the picture downstairs has stayed crooked */ this.doll = dollhouse({ wide: this.wide, half: this.L_.half, back: BACK, front: FRONT, high: HIGH }); u.obj.add(this.doll.obj); for (let i = 0; i < 9; i++) this.doll.lands(); for (let i = 0; i < 90; i++) this.doll.update(0.03);
        /* outside: a quite ordinary night, and it has stars */ { const b = new Bag().box(WIN, TOPS - SILL, 0.01, "#1c2748", 0, (TOPS - SILL) / 2, -0.12); for (let i = 0; i < 16; i++) b.box(0.014, 0.014, 0.004, "#dfe6f5", ((i * 0.618) % 1 - 0.5) * (WIN - 0.2), 0.75 + ((i * 0.377) % 1) * 1.25, -0.11); const m = put(b, "Night", u.view); m.material = own(new THREE.MeshBasicMaterial({ vertexColors: true })); }
        [this.lying, this.told] = [[P.phone[0] - 0.02, P.phone[1] + 0.02, P.phone[2] + 0.080], 0];
    }
    /** half a clock over the hall's door; behind it, out in the hall, the elevator */
    dial(own) {
        const [d0, d1] = this.L_.door, x = (d0 + d1) / 2, R = 0.40, y = 2.30, g = new THREE.Group(), b = new Bag(), add = (b, n, to) => { const m = b.done(n); own(m.geometry); m.castShadow = false; to.add(m); return m; }; g.name = "Dial"; g.position.set(x, y, BACK + 0.02); this.u.obj.add(g);
        const N = 26; for (let i = 0; i < N; i++) { const a = PI * i / N, c = PI * (i + 1) / N, m = (a + c) / 2; b.rod([R * Math.cos(a), R * Math.sin(a), 0.03], [R * Math.cos(c), R * Math.sin(c), 0.03], 0.018, "#b98a3a", 6); const w = 2 * (R - 0.01) * Math.tan(PI / N / 2) + 0.004; b.box(w, R - 0.01, 0.02, "#f0e4c4", Math.cos(m) * (R - 0.01) / 2, Math.sin(m) * (R - 0.01) / 2, 0.012, 0, 0, m - PI / 2); } b.box(2 * R + 0.04, 0.045, 0.05, "#b98a3a", 0, -0.02, 0.02);
        FLOORS.forEach((_, i) => { const a = DIAL(i); b.box(0.010, 0.045, 0.004, "#4a3524", Math.cos(a) * (R - 0.045), Math.sin(a) * (R - 0.045), 0.024, 0, 0, a - PI / 2); }); add(b, "DialFace", g); const h = this.needle = new THREE.Group(); h.position.z = 0.040; g.add(h); add(new Bag().box(R - 0.10, 0.020, 0.008, "#26190f", (R - 0.10) / 2, 0, 0).ball(0.032, 0.032, 0.016, "#b98a3a", 0, 0, 0, 10), "Needle", h); this.angle = h.rotation.z = DIAL(0) + 0.16;
        if (typeof document !== "undefined" && document.createElement) { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const q = c.getContext("2d"); q.font = "800 38px Georgia, serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "#3a2617"; FLOORS.forEach((f, i) => { const a = DIAL(i), r = 0.70 * 256; q.fillText(String(f), 256 + Math.cos(a) * r, 256 - Math.sin(a) * r); }); const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(own(new THREE.PlaneGeometry(2 * R, R)), own(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))); m.position.set(0, R / 2, 0.028); m.name = "Numbers"; g.add(m); }
        const e = this.lift = new THREE.Group(); e.position.set(x, 0, BACK - 1.12); this.u.obj.add(e); const w = 0.62, H = 1.96; add(new Bag().box(2 * w, H + 0.16, 0.02, "#7a4a34", 0, (H + 0.16) / 2, -0.03).box(w + 0.02, H, 0.01, "#ffe3ae", 0, H / 2, -0.012), "Shaft", e); this.wings = [-1, 1].map(s => { const m = add(new Bag().box(w / 2, H, 0.02, "#a9865a", 0, H / 2, 0).box(0.03, H - 0.3, 0.012, "#c7a470", 0, H / 2, 0.012), "Wing" + s, e); m.position.x = s * w / 4; m.userData.s = s; return m; });
    }
    // ── what she can do. on: where one stands for it · ✋: where the hand is
    get locked() { return this.floor >= FLOORS.length - 1; }
    spots() { const P = this.P, H = this.houses; return [{ id: "phone", at: P.tells, hand: [P.phone[0], P.phone[1] - 0.02, P.phone[2] + 0.10] }, { id: "chair", at: P.rests, hand: [P.chair[0] - Math.sin(P.ry) * 0.18, 0.92, P.chair[1] - Math.cos(P.ry) * 0.18] }, ...H.map((h, i) => ({ id: "house" + i, h, at: round(h.x * 1.4, h.z * 1.4, 0.30), hand: [h.x, TOP + 0.14, h.z], off: h.k > 0 })), { id: "note", at: [0.70, FRONTS + 0.36], hand: [0.70, 0.62, FRONTS + 0.06] }]; }
    offer() { if (this.has) return this.spots()[this.has === "rests" || this.has === "kept" ? 1 : 0]; let best = null, d = T77.near; for (const q of this.spots()) { if (q.off) continue; const e = Math.hypot(this.L.x - q.at[0], this.L.z - q.at[1]); if (e < d) { d = e; best = q; } } return best; }
    /** pressed. One thing at a time; whatever she's doing goes to its end first (under a second) */
    async does(q) {
        if (this.busy || this.locked) return; this.busy = true; const L = this.L, P = this.P, E = this.E; try {
            if (q.id === "phone") { if (!this.has) { this.free = false; await L.go([[...P.tells]], 1.2, -1.10); L.pose("lifts7", 0.3); await this.wait(0.22); this.has = "lifted"; E.lifts(); await this.wait(0.35); }
                else if (this.has === "lifted") { L.pose("dials7", 0.25); await this.wait(0.25); E.turns(); await this.Z.over(1.15, k => { this.D.dials = k; }); this.D.dials = 0; L.pose("lifts7", 0.35); this.has = "told"; } else await this.undo(); }
            else if (q.id === "chair") { if (!this.has) { this.free = false; await L.go([[...P.rests]], 1.2, P.ry); const h = q.hand; L.hand = { x: h[0], y: h[1] - 0.02, z: h[2], w: 0 }; await this.Z.over(0.3, k => { L.hand.w = soft(k); }); E.wood(); this.has = "rests"; }
                else if (this.has === "rests") { await this.lets(); await L.go([[...P.beside]], 1.2, P.ry); this.has = "kept"; this.sits = true; L.pose("sits7", 0.55); E.chair(1); const a = [L.x, L.z]; await this.Z.over(0.6, k => { const e = soft(k); L.x = lerp(a[0], P.seat[0], e); L.z = lerp(a[1], P.seat[1], e); this.seat(e); }); } else await this.undo(); }
            else if (q.h) { const h = q.h; this.free = false; L.f.look(h.g); await L.go([[...q.at]], 1.2, Math.atan2(h.x - q.at[0], h.z - q.at[1])); const v = h.g.getWorldPosition(new V3()); L.hand = { x: v.x, y: v.y + 0.13, z: v.z, w: 0 }; await this.Z.over(0.35, k => { L.hand.w = soft(k); }); E.house(); await this.Z.over(0.30, k => { h.k = soft(k); }); h.k = 1; await this.lets(); L.f.look(null); this.free = true; }
            else if (q.id === "note") { this.free = false; E.paper(); this.cut("note"); this.shut = false; this.reads = true; const from = this.t; await this.when(() => this.shut || this.t - from > T77.note || this.locked, 20); this.reads = false; this.cut("room"); this.free = true; }
        } finally { this.busy = false; }
    }
    async lets() { const h = this.L.hand; if (!h) return; await this.Z.over(0.22, k => { h.w = 1 - soft(k); }); this.L.hand = null; }
    /** hangs up; takes her hand off the chair; gets up. As if nothing had been */
    async undo() {
        const L = this.L, was = this.has, P = this.P; this.has = null; if (was === "lifted" || was === "told") { this.E.hangs(); L.pose("stand", 0.3); await this.wait(0.2); } if (was === "rests") await this.lets(); if (was === "kept") { this.E.chair(0.7); this.sits = false; L.pose("stand", 0.4); const a = [L.x, L.z]; await this.Z.over(0.45, k => { const e = soft(k); L.x = lerp(a[0], P.beside[0], e); L.z = lerp(a[1], P.beside[1], e); this.seat(1 - e); }); } this.free = true;
    }
    /** the chair: 0 pulled out a little … 1 at the table, with her on it */
    seat(k) { const P = this.P; this.u.chair(0, lerp(P.chair[0], P.seat[0], k), lerp(P.chair[1], P.seat[1], k), P.ry + (this.before === "kept" ? 0.24 * (1 - k) : 0)); }
    async leaves() { if (this.busy) return; this.busy = true; await this.undo(); this.busy = false; }
    // ── the elevator comes up
    async script() {
        const at = this.o.floor || 0; if (at) { this.floor = FLOORS.indexOf(at); this.angle = this.needle.rotation.z = DIAL(this.floor); this.next = T77.floor; } await this.when(() => this.floor >= FLOORS.length - 1, 1e6); /* past 12: whatever she has in her hand now, counts */
        this.free = false; await this.when(() => !this.busy, 4); await this.wait(1.1); this.E.opens(); await this.Z.over(T77.opens, k => { for (const w of this.wings) w.position.x = w.userData.s * (0.155 + 0.29 * soft(k)); }); await this.wait(0.5); this.over_ = true; const ending = this.has === "told" ? "told" : this.has === "kept" ? "kept" : "nothing"; if (this.o.end) this.o.end(ending);
    }
    every(dt, use) {
        const moves = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.3; this.next -= dt * (this.has === "told" || this.has === "kept" ? T77.floor / T77.done : 1); this.ding += dt; if (this.next <= 0 && this.floor < FLOORS.length - 1) { this.floor++; this.next = T77.floor; this.ding = 0; this.E.floor(this.floor / (FLOORS.length - 1)); rumble(0.05, 0.08, 40); }
        { const to = this.floor < 0 ? DIAL(0) + 0.16 : DIAL(this.floor); this.angle += (to - this.angle) * tau(dt, 16); this.needle.rotation.z = this.angle + 0.05 * Math.exp(-this.ding * 7) * Math.sin(this.ding * 38); }
        this.since += dt; if (this.reads && (use || moves)) { if (this.since > 0.5) this.shut = true; } else if (!this.locked && !this.busy) { if (moves && this.has) void this.leaves(); else if (use) { const q = this.offer(); if (q) { this.since = 0; void this.does(q); } } }
        const q = !this.busy && !this.locked && !this.reads && this.offer(); this.spot = q ? new V3(...q.hand) : null; for (const h of this.houses) h.g.rotation.set(0, turn(h.a, 0.0, h.k), 0.10 * (1 - h.k)); this.B.update(dt); this.doll.update(dt); this.C.update(); this.u.update(dt); this.E.tick(dt);
    }
    /** the receiver: on its hook, or at her ear */
    late() { const r = this.horn, up = this.has === "lifted" || this.has === "told"; if (!up) { r.position.set(...this.lying); r.rotation.set(0, 0, PI / 2 - (this.before === "told" ? 0.20 : 0)); return; } const b = this.L.f.B.head; b.getWorldPosition(r.position); b.getWorldQuaternion(r.quaternion); const k = this.L.f.obj.scale.y; r.position.add(new V3(0.235, 0.075, 0.055).multiplyScalar(k).applyQuaternion(r.quaternion)); r.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.45, -PI / 2, 0))); }
    away() { this.E.stop(); this.C.dispose(); this.B.dispose(); this.doll.dispose(); this.u.dispose(); this.mine.forEach(q => q.dispose()); this.room.dispose(); }
}
