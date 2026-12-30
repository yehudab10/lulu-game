// features/athome/tow.js — THE HOOKS, AND ROOF TO ROOF (season 2, chapter 2: the end of 2.3, and 2.4; docs/next/home/housewarming.md), place "tow": the town's own Ocean Parkway on a blue evening. By itself: storymode.html?storymode=1&try=tow (&from=run | van)
// From her window: forty cars at the curb, a truck in front of each; forty hooks, at one moment. Then she's out from under the awning and after them: the column rolls, a slow trot, and she's a little faster. Touching is a jump, a push to a side the other row (towline.js). Nobody has to do anything: she gets there.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { input, rumble, fingerPlay, glyph, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels, models } from "../../models.js";
import * as FOLK from "../fivemin/people.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import { promptAt } from "../fivemin/night.js";
import * as thumbs from "../fivemin/thumbs.js";
import { waits } from "../fivemin/waits.js";
import { Runner } from "../fivemin/footrun.js";
import { hideTagged } from "../town/kit.js";
import { nearCarsMesh, setShapeAt, SHAPES } from "../town/carshape.js";
import { wx, wz, wH } from "../town/plan.js";
import { column, Over, CO, Way, WAY, STREET } from "./towline.js";
import { build, truckParts, hookParts, doors, glows, HINGE, BAR } from "./towtruck.js";
import { Her } from "./towher.js";
import "./towlines.js";
import { paper, kugel } from "./towend.js";
import { Sound, fetches } from "./towsound.js";
import { sweep, beams, TURN, STEP } from "./towlight.js";
import { soft } from "../fivemin/storm.js";
import { windows, Onlookers, wash } from "./towstreet.js";
import { readyCrowd } from "../fivemin/crowd.js";
import { preload as clothes, fromSave } from "../fivemin/lulu.js";
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), C = new THREE.Color(), Y = new V3(0, 1, 0), X = new V3(1, 0, 0), ZZ = new V3(0, 0, 1);
const PAINT = ["#A9B2B8", "#8C3A34", "#3F5674", "#D5CFC0", "#4F6A50", "#B0966A", "#5E7488", "#2F343B", "#C7CBCB"], PINK = "#F0A2C6";
const EYE = [-226.6, 9.6, 190.5];
/** The curb under her window, the town's own meters: the two rows, where their tail is, and the lens in the window */
export const CURB = { rows: [-235.9, -231.2], tail: EYE[2] - 0.5, eye: EYE, look: [-233.7, 0.6, EYE[2] - 19.5], drop: 0.13, up: 0.55 };
/** How much brighter */
export const EVE = { hemi: 1.75, sun: 1.35 };
let N = null; export const now = () => N;
const D = () => ctx.town.debug, Q = () => new URLSearchParams(location.search);
export const need = () => Promise.all([ctx.town.load("midwood"), ensureModels(["town_minivan"]), FOLK.ready("lulu", "signman", "kaminer", "adler", "bathrobe", "homeThings"), readyCrowd(), clothes({ ...fromSave(), hair: "avigail" }), void fetches()]);

/** A convertible, its top down: the sedan's measures, in the car's own meters */
function openCar() {
    const s = SHAPES.sedan, L = s.L, A = s.zA + 0.12, B = s.zD - 0.02, col = "#2FA39B", W = s.W * 2 - 0.04, two = f => [-1, 1].flatMap(f), seat = (z, w, x = 0) => [["slab", x, w, [[z, 0.50], [z + 0.52, 0.50], [z + 0.54, 0.70], [z, 0.68]], "#F0DFC0", 1.15, 0.05], ["slab", x, w, [[z - 0.02, 0.60], [z + 0.12, 0.60], [z + 0.02, 1.10], [z - 0.12, 1.10]], "#E3CDA6", 1.15, 0.05]];
    return build([["slab", 0, W, [[A, 0.32], [L, 0.32], [L, 0.62], [L - 0.14, 0.80], [A, 0.95]], col, 1, 0.05], ["slab", 0, W, [[-L, 0.34], [B, 0.34], [B, 0.96], [-L + 0.10, 0.91], [-L, 0.74]], col, 1, 0.05], ...two(q => [["slab", q * (W / 2 - 0.09), 0.18, [[B - 0.1, 0.32], [A + 0.1, 0.32], [A + 0.1, 0.96], [B - 0.1, 0.96]], col, 1, 0.04], ["box", q * (W / 2 - 0.09), 0.965, (A + B) / 2, 0.10, 0.03, A - B, "#D9DEE0"]]), ["box", 0, 0.44, (A + B) / 2, W - 0.3, 0.06, A - B, "#3A2F2E"],
        ...seat(B + 0.22, 1.34), ...seat(A - 1.02, 0.60, 0.36), ...seat(A - 1.02, 0.60, -0.36), ["box", 0, 0.86, A - 0.16, W - 0.34, 0.20, 0.30, "#3A2F2E"], ["drum", 0.36, 0.98, A - 0.40, 0.17, 0.03, "#22201F", 1, "z", 10], ...two(q => [["box", q * (W / 2 - 0.12), 1.16, A - 0.16, 0.05, 0.52, 0.05, "#D9DEE0", 1, -0.5]]), ["box", 0, 1.39, A - 0.285, W - 0.20, 0.05, 0.05, "#D9DEE0"], ["box", 0, 1.02, B - 0.02, W - 0.30, 0.16, 0.24, "#F0DFC0"],
        ...two(q => [s.FZ, s.RZ].flatMap(z => [["drum", q * s.track, s.R, z, s.R, s.TW, "#17181A"], ["drum", q * (s.track + s.TW / 2), s.R, z, s.R * 0.55, 0.03, "#C9D0D3", 1, "x", 8]])), ...two(q => [["box", q * 0.62, 0.70, -L - 0.03, 0.34, 0.13, 0.05, "#E8402E", 1.6], ["box", q * 0.62, 0.66, L + 0.03, 0.26, 0.14, 0.05, "#FFF0CC", 1.4]]), ["box", 0, 0.44, -L - 0.03, W - 0.1, 0.12, 0.10, "#C9D0D3"], ["box", 0, 0.62, -L - 0.035, 0.44, 0.13, 0.03, "#F2EFE6", 1.2], ["box", 0, 0.42, L + 0.03, W - 0.1, 0.12, 0.10, "#C9D0D3"]]);
}
/** The minivan, the one car one looks into: the same measures as in the column, but with an inside: a dashboard, seats, a wheel, and out through its back window all the lights */
function openVan(col) {
    const s = SHAPES.minivan, L = s.L, W = s.W * 2, A = s.zA, B = s.zB, two = f => [-1, 1].flatMap(f), IN = "#2B2F38", lean = -Math.atan2(A - B, s.roof - s.belt), slant = Math.hypot(A - B, s.roof - s.belt);
    return build([["slab", 0, W, [[A - 0.02, 0.36], [L, 0.36], [L, 0.70], [L - 0.14, s.noseY], [A, s.belt - 0.02], [A - 0.02, s.belt - 0.02]], col, 1, 0.05], ...two(q => [["slab", q * (W / 2 - 0.06), 0.12, [[-L + 0.05, 0.36], [A + 0.05, 0.36], [A + 0.05, s.belt], [-L + 0.05, s.belt]], col, 1, 0.04], ["box", q * (W / 2 - 0.09), (s.belt + s.roof) / 2, (A + B) / 2, 0.08, slant + 0.06, 0.09, col, 1, lean], ["box", q * (W / 2 - 0.09), 1.46, -0.10, 0.07, 0.70, 0.12, col], ["box", q * (W / 2 - 0.09), 1.46, -2.26, 0.09, 0.72, 0.22, col], ["box", q * (W / 2 + 0.12), s.belt + 0.10, A - 0.20, 0.20, 0.16, 0.08, col]]), ["slab", 0, W - 0.10, [[-2.36, 1.75], [B + 0.05, 1.75], [B - 0.02, 1.81], [-2.30, 1.82]], col, 1, 0.03], ["slab", 0, W, [[-L, 0.36], [-L + 0.22, 0.36], [-L + 0.22, 1.16], [-L, 1.10]], col, 1, 0.05],
        ["box", 0, 0.46, -0.5, W - 0.2, 0.08, 3.6, IN], ["slab", 0, W - 0.22, [[A - 0.72, 0.84], [A - 0.02, 0.84], [A - 0.02, 1.07], [A - 0.60, 1.07], [A - 0.72, 1.00]], "#4A4F5C", 1.1, 0.03], ["slab", 0.42, 0.52, [[A - 0.74, 1.02], [A - 0.42, 1.02], [A - 0.50, 1.18], [A - 0.72, 1.16]], IN, 1, 0.03], ["drum", 0.42, 1.10, A - 0.86, 0.19, 0.035, "#17181A", 1, "z", 14], ["box", -0.30, 1.078, A - 0.10, 0.66, 0.012, 0.05, "#17181A"], ["box", 0.30, 1.078, A - 0.10, 0.50, 0.012, 0.05, "#17181A"],
        ...two(q => [["slab", q * 0.42, 0.52, [[-0.45, 0.62], [0.10, 0.62], [0.12, 0.80], [-0.45, 0.80]], "#6B5F63", 1, 0.05], ["slab", q * 0.42, 0.52, [[-0.52, 0.70], [-0.34, 0.70], [-0.44, 1.36], [-0.58, 1.36]], "#6B5F63", 1, 0.05], ["slab", q * 0.42, 0.28, [[-0.56, 1.40], [-0.44, 1.40], [-0.47, 1.62], [-0.56, 1.62]], "#6B5F63", 1, 0.04]]), ["slab", 0, 1.5, [[-1.62, 0.70], [-1.46, 0.70], [-1.56, 1.30], [-1.68, 1.30]], "#6B5F63", 1, 0.05], ["box", 0, 1.68, B - 0.14, 0.24, 0.07, 0.03, "#17181A"],
        ...two(q => [s.FZ, s.RZ].flatMap(z => [["drum", q * s.track, s.R, z, s.R, s.TW, "#17181A"], ["drum", q * (s.track + s.TW / 2), s.R, z, s.R * 0.55, 0.03, "#C9D0D3", 1, "x", 8]])), ...two(q => [["box", q * 0.70, 0.76, L + 0.02, 0.36, 0.13, 0.05, "#FFF0CC", 1.4], ["box", q * 0.84, 0.92, -L - 0.02, 0.15, 0.36, 0.05, "#E8402E", 1.5]]), ["box", 0, 0.44, L + 0.03, W - 0.1, 0.14, 0.10, "#8D9698"], ["box", 0, 0.44, -L - 0.03, W - 0.1, 0.14, 0.10, "#8D9698"]]);
}
class Tow {
    constructor(W, o) {
        const a = ctx.atmos.debug; a.time(0.531); a.weather("clear", 1); a.settle(); W.night = true; const home = ctx.town.home, pl = ctx.town.placement("midwood", home.exitS); ctx.town.warp({ town: "midwood", exitS: home.exitS, at: { x: pl.x, z: pl.z, h: 0 }, speed: 0, quiet: true });
        const T = this.town = D().S.T, low = this.low = gfx.tier === "low"; if (ctx.traffic) { ctx.traffic.config.enabled = false; ctx.traffic.clear(); } T.coinMesh.visible = false; for (const c of T.coins) c.taken = true; if (ctx.foot) ctx.foot.stay = true; ctx.atmos.headlights(0); ctx.car.showDriver(false);
        this.gone = []; for (const pc of T.pcars || []) if (!pc.gone && !pc.live && pc.x < -222) { pc.gone = true; hideTagged(pc.tag, true); for (const c of pc.cols) c.off = true; this.gone.push(pc); }
        this.trash = []; const own = this.own = x => (this.trash.push(x), x), root = this.root = new THREE.Group(); root.name = "smTow"; T.root.add(root); this.Z = waits(); this.t = 0; this.phase = ""; this.o = o; this.lift = 1; this.drop = 1; this.roll = 0; this.flash = []; this.n = 0; this.pend = { jump: false, lane: 0 }; this.stop = 1; this.soft = soft();          // (soft: the light goes round at half the speed, doesn't flare, and nothing blinks)
        const mat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05 })), many = (g, n, m = mat) => { const i = new THREE.InstancedMesh(own(g), m, n); i.frustumCulled = false; i.receiveShadow = i.castShadow = !low; i.count = 0; root.add(i); return i; };
        this.cap = low ? 26 : 41; this.trucks = many(build(truckParts()), this.cap); this.hooks = many(build(hookParts()), this.cap); const d = doors(own); this.names = many(d.geometry, this.cap, d.material); this.cars = nearCarsMesh(this.cap, false, { solid: true }); this.cars.frustumCulled = false; this.cars.receiveShadow = this.cars.castShadow = !low; root.add(this.cars);
        this.bed = many(build([["slab", 0, 1.5, [[-1, 0], [1, 0], [1, 0.24], [-1, 0.24]], "#DAD5E2", 1, 0.06], ["box", 0, 0.12, 0, 1.53, 0.045, 2.03, "#8893B8"], ["slab", 0, 1.1, [[0.45, 0.24], [0.85, 0.24], [0.85, 0.36], [0.45, 0.36]], "#F0ECF3", 1, 0.05]]), 4); this.hole = many(openCar(), 3);
        this.sun = many(build([["box", 0, 0, 0, 0.98, 0.05, 0.86, "#15181C"], ["box", 0, 0.045, -0.80, 0.86, 0.03, 0.72, "#7E97A8"], ["box", 0, 0.035, 0.45, 1.04, 0.05, 0.05, "#8D9698"], ["box", 0.5, 0.03, -0.3, 0.04, 0.04, 1.5, "#8D9698"], ["box", -0.5, 0.03, -0.3, 0.04, 0.04, 1.5, "#8D9698"]]), 2);
        // a low branch, its foot at 0, reaching out along -x over one row
        this.branch = many(build([["box", -2.6, -0.16, 0, 5.4, 0.15, 0.17, "#4A3C31", 1, 0, 0.06], ["box", -4.3, -0.42, 0.28, 1.5, 0.07, 0.07, "#4A3C31", 1, 0.2, 0.25], ["box", -3.3, -0.05, -0.35, 1.3, 0.07, 0.07, "#4A3C31", 1, -0.3, -0.3], ...Array.from({ length: 17 }, (_, i) => { const u = i / 16, a = i * 2.4; return ["tuft", -1.7 - 3.9 * u, -0.22 - 0.16 * u + 0.17 * Math.sin(a), 0.42 * Math.cos(a), 0.30 + 0.10 * Math.sin(i * 1.7), ["#4E6E3A", "#5E8045", "#6F914E"][i % 3], 1, 0.8]; })]), 3);
        this.glow = glows(low ? 150 : 230, own); root.add(this.glow.mesh); this.cOr = new THREE.Color("#FF9A30"); this.cRed = new THREE.Color("#FF4A36"); this.cLamp = new THREE.Color("#FFE2A0"); this.C = column(SHAPES); this.way = new Way(); this.her = new Her(root, this.way, own, mat); this.snd = new Sound(); this.air = beams(this.cap, own); root.add(this.air.mesh); this.sweep = sweep(T.root, this.way); this.street(mat); this.key = new THREE.PointLight("#FFD9B0", 0, 6, 1.3); root.add(this.key);
        this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.q2 = new THREE.Quaternion(); this.p = new V3(); this.one = new V3(1, 1, 1); this.big = new V3(1.3, 1.1, 1.3); this.face = new THREE.Quaternion(); this.pt = {}; this.off = this.fingers(); fingerPlay(true); this.car(this.way.at(0, 0, {}));
    }
    /** The light, the people at their windows, the car wash */
    street(mat) {
        const own = this.own, U = this.C.units, b = U[0].truckW + BAR[0][2]; this.beacon = { from: b, every: CO.unit / 2, n: 40 }; this.lookers = new Onlookers(this.root, windows(this.town, this.way), own, mat, this.way, this.low ? 24 : 32); this.wash = wash(own, mat, this.way, STREET.wash[0], STREET.wash[1]); this.root.add(this.wash.obj); this.sweep.light(this.town.root).light(this.lookers.C.obj); this.lined = "";
    }
    /** where the light's trucks stand: at the curb, or on their way */
    line() { const c = this.curb ? "curb" : "way"; if (this.lined === c) return; this.lined = c; if (this.curb) this.sweep.line({ ...this.beacon, x: (CURB.rows[0] + CURB.rows[1]) / 2, z: CURB.tail, gap: (CURB.rows[1] - CURB.rows[0]) / 2 }); else this.sweep.line({ ...this.beacon, x: WAY.x, z: WAY.z, gap: CO.rows[1], bend: true }); }
    // ── a thumb ──
    fingers() {
        const el = document.getElementById("scene"); let I = null; const ok = () => N === this && !ctx.paused && this.phase === "run", W = () => Math.min(innerWidth, innerHeight), down = e => { if (N === this && this.take && e.button <= 0) return take(); if (I || !ok() || e.button > 0) return; I = { id: e.pointerId, x: e.clientX, last: 0, px: e.clientX }; try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } this.pend.jump = true; }, move = e => { if (!I || I.id !== e.pointerId) return; const q = e.clientX - I.x, s = Math.sign(e.clientX - I.px); I.px = e.clientX; if (Math.abs(q) > 26 * Math.max(1, W() / 480)) { this.pend.lane = Math.sign(q); I.x = e.clientX; } else if (I.last && s && s !== I.last && Math.abs(q) < 4) I.x = e.clientX; I.last = s || I.last; }, up = e => { if (I && I.id === e.pointerId) I = null; };
        const L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]; for (const [n, f] of L) el.addEventListener(n, f); return () => { for (const [n, f] of L) el.removeEventListener(n, f); };
    }
    hand() { const h = this.pend, P = input.pressed || {}, x = input.device === "touch" ? 0 : input.moveX || 0; this.pend = { jump: false, lane: 0 }; if (input.device !== "touch" && (P.confirm || P.interact || P.jump || P.up)) { h.jump = true; P.interact = P.confirm = false; } if (Math.abs(x) > 0.5 && Math.abs(this.sx || 0) <= 0.5) h.lane = Math.sign(x); this.sx = x; return h; }
    // ── the run ──
    begin() {
        const lead = { x: CO.rows[0], w: -11, hw: 1, hl: 11, y: () => 0, vx: 0, vw: 0, rail: true, kind: "road", part: () => "road" }; this.O = new Over(Runner, this.C, { lead, on: (n, ...a) => this.told(n, ...a) }); this.O.r.put(lead, 0.47); this.O.go = 2.2; this.her.at(this.O.r); this.her.L.pose("stand", 0); this.phase = "run"; this.combo = 0; this.rt = 0;
    }
    told(n, ...a) {
        const h = this.her, r = this.O ? this.O.r : null, SND = this.snd; if (!r) return;
        if (n === "step") SND.step(this.O.part(), a[0]); else if (n === "part") SND.step(a[0], a[1]); else if (n === "hop") { SND.hop(); h.fly(); } else if (n === "jump") { SND.jump(); rumble(0.1, 0.3, 50); h.fly(); } else if (n === "bump") h.fly(); else if (n === "up") { SND.up(); h.fly(); } else if (n === "boing") { SND.boing(); rumble(0.3, 0.6, 160); h.fly(1); }
        else if (n === "land") { const [T, v, own, p, streak] = a; h.land(); if (v < 0.5) return; SND.lands(p, T, cl(v / 6, 0.4, 1), own, streak, this.last); if (T.kind !== "road" && T.U) this.flash.push({ U: T.U, t: 0 }); h.puff(r, v, own ? "#FFE3B0" : "#9FA0B4", own ? 9 : 5); rumble(cl(v * 0.05), 0.1, 60); }
        else if (n === "stay") { const [k, T] = a; h.stays(k); if (k === "open") { SND.lands("seat", T, 0.9, true, this.O.streak, this.last); rumble(0.3, 0.1, 90); } else if (k === "roof") SND.mint(); else if (k === "hers") SND.pat(); }
        else if (n === "go") { h.goes(a[0]); if (a[0] === "wash") { h.puff({ x: r.x, w: r.w, y: r.y + 1.2 }, 14, "#FFFFFF", 16); this.L_up(); } }
        else if (n === "soft") { SND.soft(); rumble(0.4, 0.2, 140); h.L.pose("floor", 0.1); h.puff(r, 5, "#6B6F7A", 14); } else if (n === "leaves") { SND.leaves(); h.puff({ x: r.x, w: r.w, y: r.y + 1.3 }, 9, "#8EA04A", 12); } else if (n === "duck") SND.leaves(); else if (n === "off" && a[0] === "mat") { SND.flap(); h.puff({ x: r.x, w: r.w, y: r.y + 1.5 }, 12, "#3C4048", 4); }
    }
    /** Dry-cleaned, and her hair's up */
    L_up() { this.her.L.hairdo("avigail"); this.up = true; }
    // ── once a frame ──
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); thumbs.stick("off"); thumbs.pedals(false); this.quiet(); this.Z.tick(dt); if (this.O && this.phase === "run") { this.rt += dt; const O = this.O, r = O.r; O.update(dt, this.hand()); this.roll = this.her.roll = O.roll; const S = r.w + O.roll; this.last = S > this.way.s - 20; this.snd.tick(dt, { air: !r.on, streak: O.streak, last: this.last }); this.her.draw(dt, r, O); if (O.hold && O.hold.kind === "wash") this.her.suds(dt, r); this.car(this.way.at(S, 0, this.pt)); }
        { const S = this.O ? this.O.r.w + this.roll : 0, p = this.way.at(S, 0, this.pt), run = this.phase === "run", w = STREET.wash; this.lookers.C.obj.visible = this.lookers.plates.visible = run; if (run) this.lookers.tick(dt, S, p.x, p.z); this.wash.obj.visible = run && S > w[0] - 150 && S < w[0] + 26; if (this.wash.obj.visible) this.wash.tick(dt); const d = Math.max(w[0] - S, S - w[0] - w[1], 0); this.snd.round(this.phase === "hooks" ? 0.5 : this.phase === "van" ? 0.55 : 1, run ? 1 / (1 + d * d * 0.02) * (d < 60) : 0, run ? this.lookers.near : 0); }
        if (this.live) this.live(dt); if (this.take) { const P = input.pressed || {}; if (P.interact || P.confirm) { P.interact = P.confirm = false; take(); } else promptAt(glyph("interact"), this.take, ctx.camera, 44); } ctx.car.obj.visible = false; if (ctx.car.model) ctx.car.model.visible = false; A.updateEngine(0, 0, 0, 0, false, false);
    }
    /** (the town looks after what's near her car: it goes along, unseen) */
    car(p) { const c = ctx.car; c.place(wx(p.x, p.z), wz(p.x, p.z), wH(p.h)); c.vx = c.vz = c.vF = 0; c.obj.visible = false; if (c.model) c.model.visible = false; }          // (no model: no shadow under it either, core/gfx.js)
    quiet() { const L = D().LIFE; if (L) { for (const b of L.bikes || []) b.obj.visible = false; for (const p of L.people || []) p.p.obj.visible = false; } if (ctx.traffic && ctx.traffic.cars.length) ctx.traffic.clear(); }
    look(dt, cam) {
        const wide = innerWidth > innerHeight; if (this.phase === "run" && this.O) this.her.lens(dt, this.O.r, cam, wide, !!this.O.hold && this.O.hold.kind === "wash"); else if (this.shot) this.shot(cam, wide, dt); this.root.getWorldQuaternion(this.face).invert().multiply(cam.quaternion); this.sweep.trees(lerp(wide ? 0.44 : 0.72, 0.42, this.phase === "run" ? this.her.rise : 0)); this.draw(dt);
        this.her.v.copy(cam.position); this.root.worldToLocal(this.her.v); this.key.position.copy(this.her.v); this.key.position.y += 0.4; if (this.phase === "run" && this.O) { const r = this.O.r, a = this.way.at(r.w + this.roll - 2.4, r.x, {}); this.key.position.set(a.x, r.y + 2.7, a.z); } if (this.keyAt) this.key.position.set(...this.keyAt); this.key.intensity = this.phase === "run" ? 4.2 : this.fill || 0;
    }
    /** A place in the picture for something w along and x across: in the column, or at the curb */
    spot(w, x, r) { const o = this.pt; if (this.curb) { o.x = CURB.rows[r]; o.z = CURB.tail - w; o.h = PI; return o; } return this.way.at(w, x, o); }
    draw(dt) {
        const { M, q, q2, p, one, cars, trucks, hooks, names, glow, face } = this, near = this.curb ? this.at ?? 20 : this.near ?? (this.O ? this.O.r.w : 0), turn = this.t * TURN * (this.soft ? 0.5 : 1), F = CO.bed[0] + CO.cab[0] + CO.hood[0]; glow.clear(); this.air.clear(); this.line(); this.sweep.at(turn, this.roll, this.shine ?? 3.6); const eye = this.her.v2.copy(ctx.camera.position); this.root.worldToLocal(eye); let n = 0, k = 0, h = 0, b = 0, o = 0, l = 0, u = 0; this.flash = this.flash.filter(f => (f.t += dt) < 0.5);
        const L = this.C.units.filter(U => U.w0 > near - (this.curb ? 60 : 16) && U.w0 < near + (this.low ? 150 : 260)).sort((a, c) => Math.abs(a.w0 - near) - Math.abs(c.w0 - near)), a = CO.tilt * this.lift;
        for (const U of L) {
            if (this.phase === "out" && !U.r) continue;          // (the row the lens stands in is through already)
            const bare = U.what === "bare" && !this.curb;
            if (!bare && !U.mine && n < this.cap) {
                const s = SHAPES[U.id], P = this.spot(U.carW + this.roll, U.x, U.r), y0 = CO.axle * Math.sin(a) - U.dip + 0.02 + (this.jolt || 0) * (U.n % 2 ? 1 : 0.6), set = (m, i, z, y) => { m.setMatrixAt(i, M.compose(p.set(P.x + Math.sin(P.h) * z, y, P.z + Math.cos(P.h) * z), q, one)); }; q.setFromAxisAngle(Y, P.h).multiply(q2.setFromAxisAngle(X, -a)); if (U.what === "open") set(this.hole, o++, 0, y0); else set(cars, n, 0, y0); if (U.what !== "open") cars.setColorAt(n, C.set(U.what === "hers" ? PINK : PAINT[(U.i * 5 + U.r * 4) % 9])); if (U.what !== "open") setShapeAt(cars, n++, U.id); const Y_ = U.car && U.car.y;
                if (U.what === "mattress" && !this.curb) set(this.bed, b++, -s.L * 0.06, Y_(0.47) - 0.28); if (U.what === "roof" && u < 2 && !this.curb) { q.setFromAxisAngle(Y, P.h).multiply(q2.setFromAxisAngle(X, -0.02)); set(this.sun, u++, -s.L * 0.02, Y_(0.5) + 0.005); q.setFromAxisAngle(Y, P.h).multiply(q2.setFromAxisAngle(X, -a)); }
                if (this.alarm > 0 && (this.soft || this.alarm > 0.9 || (this.t * 2.2 + U.n * 0.37) % 1 < 0.5)) { const ny = y0 + (s.noseY - 0.14) * Math.cos(a) + s.L * Math.sin(a), nz = s.L * Math.cos(a) + 0.10; for (const d of [-1, 1]) glow.put(P.x + Math.sin(P.h) * nz - Math.cos(P.h) * d * 0.60, ny, P.z + Math.cos(P.h) * nz + Math.sin(P.h) * d * 0.60, 1.15, this.cLamp, face); }
                const f = this.flash.find(v => v.U === U), sz = f ? 1.6 : this.stop * 0.72; if (sz > 0.05) for (const d of [-1, 1]) glow.put(P.x - Math.sin(P.h) * (s.L + 0.06) - Math.cos(P.h) * d * 0.66, 0.60 + (1 - this.lift) * 0.25, P.z - Math.cos(P.h) * (s.L + 0.06) + Math.sin(P.h) * d * 0.66, sz, this.cRed, face);
            }
            if (k < this.cap) {
                const P = this.spot(U.truckW + F / 2 + this.roll, U.x, U.r), S = Math.sin(P.h), K = Math.cos(P.h), x = P.x - S * F / 2, z = P.z - K * F / 2; q.setFromAxisAngle(Y, P.h); M.compose(p.set(x, -U.dip, z), q, one); trucks.setMatrixAt(k, M); names.setMatrixAt(k++, M);
                q.multiply(q2.setFromAxisAngle(X, (1 - this.drop) * 1.25 + (bare ? 1.25 : 0))); hooks.setMatrixAt(h++, M.compose(p.set(x + S * HINGE[2], HINGE[1] - U.dip + this.lift * 0.16 * (bare ? 0 : 1), z + K * HINGE[2]), q, one));
                const t = turn + U.n * STEP, bz = BAR[0][2], bx = x + S * bz, bz_ = z + K * bz, by = BAR[0][1] - U.dip, ex = eye.x - bx, ez = eye.z - bz_, el = Math.hypot(ex, ez) || 1, c = Math.abs(ex * Math.sin(P.h - t) + ez * Math.cos(P.h - t)) / el, f = c ** 14; this.air.put(bx, by + 0.03, bz_, P.h - t); glow.put(bx, by + 0.02, bz_, 1.5 + (this.soft ? 0.6 : 2.6) * f * cl(el / 9), this.cOr, face);
            }
        }
        if (!this.curb && this.O) STREET.branch.forEach((at, i) => { const S = this.O.r.w + this.roll; if (at < S - 12 || at > S + 160) return; const B = this.ups || (this.ups = []), past = S > at - 0.4; B[i] = lerp(B[i] || 0, past ? 1 : 0, 1 - Math.exp(-dt * 7)); const P = this.way.at(at, 6.3, this.pt); q.setFromAxisAngle(Y, P.h + PI).multiply(q2.setFromAxisAngle(ZZ, B[i] * 0.95 + (past ? 0 : 0.015 * Math.sin(this.t * 1.3 + i)))); this.branch.setMatrixAt(l++, M.compose(p.set(P.x, 3.62, P.z), q, this.big)); });          // (it hangs over the street from a tree beside it, and springs back up when she's through)
        cars.count = n; trucks.count = names.count = k; hooks.count = h; this.bed.count = b; this.hole.count = o; this.branch.count = l; this.sun.count = u; for (const m of [this.sun, cars, trucks, names, hooks, this.bed, this.hole, this.branch]) m.instanceMatrix.needsUpdate = true; cars.instanceColor.needsUpdate = cars.geometry.attributes.ishape.needsUpdate = true; glow.done(); this.air.done();
    }
    free() {
        this.off(); fingerPlay(false); this.snd.stop(); this.sweep.free(); this.lookers.dispose(); for (const { p } of this.neighbors || []) p.free ? p.free() : p.own && p.own.dispose(); this.her.L.free(); if (this.driver && this.driver.own) this.driver.own.dispose(); if (this.sheet) this.sheet.remove(); for (const x of this.trash) x.dispose(); const g = this.cars.geometry; for (const k of Object.keys(g.attributes)) if (k !== "ishape") g.deleteAttribute(k); g.dispose(); this.root.removeFromParent(); for (const pc of this.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const c of pc.cols) c.off = false; } if (ctx.foot) ctx.foot.stay = false; this.town.coinMesh.visible = true; ctx.car.obj.visible = true; if (ctx.car.model) ctx.car.model.visible = true; ctx.car.showDriver(true); HUD.prompt("");
    }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
/** A blue evening one can see in: brighter than the town's own at that hour, and no moon in front of her nose (after the sky has had its say, atmos: 60) */
hook("prerender", () => { if (!N || ctx.state !== "playing") return; const L = ctx.lights, u = N.moon || (N.moon = moon()); L.hemi.intensity *= EVE.hemi; L.sun.intensity *= EVE.sun; u.value = 0; }, 70);
function moon() { let u = null; ctx.scene.traverse(o => { const q = o.material && o.material.uniforms; if (q && q.uMoon) u = q.uMoon; }); return u || { value: 0 }; }

// ── what happens ──
const wait = s => N.Z.wait(s), when = (f, m) => N.Z.when(f, m), over = (s, f) => N.Z.over(s, f);
/** A lens that stands: [x, y, z] → [x, y, z], how wide; upright, lying down */
const stands = (up, wide) => (cam, w) => { const [v, q, f] = w ? wide : up; N.her.v.set(...v); N.her.q.set(...q); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } N.her.aim(cam); };
/** Down there now. One hook from the side, big, and behind it the other row's; then along the curb, where the noses go up at us, all together */
const LOW = { near: 82, hook: { up: [[-225.4, 1.25, 109.6], [-231.4, 1.15, 115.9], 47], wide: [[-225.2, 1.1, 108.6], [-231.4, 1.0, 114.9], 38] }, noses: { up: [[-225.6, 2.3, 98.2], [-231.6, 1.0, 104.7], 56], wide: [[-224.9, 2.1, 100.0], [-231.4, 1.25, 105.2], 40] } };
async function hooks() {
    N.curb = true; N.phase = "hooks"; N.lift = 0; N.drop = 0; N.stop = 0; N.roll = 0; N.her.L.obj.visible = N.her.spot.visible = false; const win = stands([CURB.eye, CURB.look, 64], [CURB.eye, [-234.5, 2.2, 176], 50]); N.shot = win; await wait(2.0);
    N.shot = stands(LOW.hook.up, LOW.hook.wide); N.fill = 16; N.keyAt = [-227.6, 3.4, 108]; N.key.distance = 13; N.at = LOW.near; await wait(0.9); await over(CURB.drop, k => { N.drop = k * k; }); N.snd.clack(); rumble(0.7, 0.4, 120); N.alarm = 1; let q = 0; N.live = dt => { q += dt; N.alarm = q < 1.9 ? 1 : 0.5; N.jolt = 0.05 * Math.exp(-q * 9) * Math.sin(q * 60); }; await wait(0.55); N.shot = stands(LOW.noses.up, LOW.noses.wide); await wait(0.22); N.snd.lift(); await over(CURB.up, k => { N.lift = k * 1.12; }); void over(0.25, k => { N.lift = 1.12 - 0.12 * k; }); await wait(1.0); let v = 0; N.live = dt => { v = Math.min(5.2, v + dt * 1.7); N.roll += v * dt; }; await wait(1.3); N.fill = 0; N.keyAt = null; N.key.distance = 6; N.jolt = 0; N.at = null; N.shot = win; void talk.say("thekugel"); await wait(2.5);
}
/** Three who know that kugel, on the second floor of 280: [who, z, pose]. What's below their sill nobody sees (the veil: only a depth, drawn after the wall and before them) */
const AT280 = { x: -223.44, sill: 5.35, who: [["adler", 199.0, "wave"], ["bathrobe", 200.8, "high"], ["kaminer", 202.8, "hip"]] };
function neighbors() {
    const box = N.own(build([["box", 0, -0.12, 0, 1.16, 0.24, 0.30, "#7C4A3A"], ["box", 0, 0.02, 0.02, 1.22, 0.05, 0.36, "#D9CDB8"], ...Array.from({ length: 7 }, (_, i) => ["tuft", -0.48 + i * 0.16, 0.10, 0.08, 0.10, ["#5E8045", "#D8483A", "#6F914E"][i % 3], 1.2, 0.8])])), L = N.neighbors = [], V = N.veil = new THREE.Mesh(N.own(new THREE.PlaneGeometry(9, 1.5).rotateY(-PI / 2)), N.own(new THREE.MeshBasicMaterial({ colorWrite: false }))); V.position.set(AT280.x - 0.24, AT280.sill - 0.78, 201.6); V.renderOrder = 1; N.root.add(V); for (const [n, z, pose] of AT280.who) { const p = FOLK[n](), g = new THREE.Mesh(box, N.trucks.material); if (n === "bathrobe") { p.soaked && p.soaked(false); p.takes(FOLK.trumpet()); } N.root.add(p.obj, g); p.obj.position.set(AT280.x + 0.12, AT280.sill - (n === "adler" ? 0.66 : 0.93), z); p.obj.rotation.y = -PI / 2; p.pose(pose, 0); p.obj.traverse(o => { o.renderOrder = 2; }); g.renderOrder = 2; g.position.set(AT280.x - 0.13, AT280.sill, z); g.rotation.y = -PI / 2; L.push({ p, g }); }
}
/** Out from under the awning, and the last one's just rolling past (HERE: the town's own awning, her way, the lens) */
const HERE = { tail: 209.6, door: [-224.9, 201.8], way: [[-229.2, 201.7], [-232.9, 195.5], [-233.5, 180]], v: 4.7, up: [[-234.9, 1.45, 202.3], [-226, 1.85, 201.6], 66], wide: [[-234.9, 1.45, 202.6], [-226, 1.8, 201.4], 44] };
async function out() {
    N.curb = true; N.phase = "out"; N.fill = 15; N.keyAt = [-228.6, 3.7, 201.6]; N.key.distance = 11; N.lift = N.drop = 1; N.stop = 0.4; N.roll = CURB.tail - HERE.tail; const h = N.her, L = h.L; L.obj.visible = true; h.napkin.visible = true; N.shot = stands(HERE.up, HERE.wide); neighbors(); let i = 0, x = HERE.door[0], z = HERE.door[1], yaw = -PI / 2, v = 4.6; L.pose("stand", 0);
    N.live = dt => { v += dt * 0.9; N.roll += v * dt; const t = HERE.way[i]; if (t) { const dx = t[0] - x, dz = t[1] - z, l = Math.hypot(dx, dz), s = Math.min(l, HERE.v * dt); x += dx / l * s; z += dz / l * s; const w = Math.atan2(dx, dz); yaw += Math.atan2(Math.sin(w - yaw), Math.cos(w - yaw)) * (1 - Math.exp(-dt * 9)); if (l < 0.3) i++; } L.obj.position.set(x, x > -230 ? 0.12 : 0.03, z); L.obj.rotation.y = yaw; L.update(dt, { walk: HERE.v, mood: "gasp" }); for (const { p } of N.neighbors) p.update(dt, {}); };
    await wait(1.9); for (const { p, g } of N.neighbors) { p.obj.removeFromParent(); g.removeFromParent(); p.free ? p.free() : p.own && p.own.dispose(); } N.neighbors = null; N.keyAt = null; N.key.distance = 6; N.veil.removeFromParent();
}
function run() { N.curb = false; N.alarm = 0; N.live = null; N.lift = N.drop = N.stop = 1; N.roll = 0; N.her.L.obj.visible = N.her.spot.visible = true; N.shot = null; N.begin(); }
/** x to the right, y up, z ahead of something in the column that stands at w → the town's own meters */
const beside = (w, x, y, z) => { const p = N.way.at(w + N.roll, 0, {}), s = Math.sin(p.h), k = Math.cos(p.h); return [p.x + s * z - k * x, y, p.z + k * z + s * x]; };
/** The minivan, the first in line. The window's open a crack; on the dashboard something round, in foil. She's at that window, and the lens looks in through the windshield */
const DASH = [0.40, 1.075, 0.98], AT_V = { she: [1.24, 0.06, 0.72], up: [[0.10, 1.74, 2.52], [0.63, 1.43, 0.90], 58], wide: [[-0.10, 1.70, 2.62], [0.56, 1.34, 0.92], 36] };
async function van() {
    const V = N.C.van, U = V, s = SHAPES.minivan, h = N.her, L = h.L, P = N.way.at(U.carW + N.roll, 0, {}), o = N.van = new THREE.Group(), glass = N.own(new THREE.MeshStandardMaterial({ color: "#b8cfe0", transparent: true, opacity: 0.13, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide })); U.mine = true;
    o.add(new THREE.Mesh(N.own(openVan(PAINT[(U.i * 5 + U.r * 4) % 9])), N.trucks.material)); const pane = new THREE.Mesh(N.own(new THREE.PlaneGeometry(s.W * 2 - 0.26, Math.hypot(s.zA - s.zB, s.roof - s.belt))), glass); pane.position.set(0, (s.belt + s.roof) / 2, (s.zA + s.zB) / 2); pane.rotation.x = -Math.atan2(s.zA - s.zB, s.roof - s.belt); pane.renderOrder = 3; o.add(pane); o.position.set(P.x, CO.axle * Math.sin(CO.tilt) + 0.02, P.z); o.rotation.set(-CO.tilt, P.h, 0, "YXZ"); N.root.add(o); o.updateMatrixWorld(true); N.sweep.light(o);
    const at = q => N.root.worldToLocal(o.localToWorld(new V3(...q))).toArray(), k = N.kugel = kugel(N.own), S = i => stands([at(i.up[0]), at(i.up[1]), i.up[2]], [at(i.wide[0]), at(i.wide[1]), i.wide[2]]); k.obj.position.set(...DASH); k.obj.scale.setScalar(1.12); o.add(k.obj); N.phase = "van"; N.keyAt = at([-0.05, 1.55, 1.75]); N.key.distance = 5; N.fill = 3.2; h.spot.visible = h.mat.visible = h.leaves.visible = h.foam.visible = false; h.big = 0;
    L.pose("reach", 0); L.obj.position.set(...at(AT_V.she)); L.obj.rotation.y = P.h - PI / 2 + 0.25; N.shot = S(AT_V);
    const eye = k.obj.getWorldPosition(new V3()), hand = (x, y, z, w, g) => { const e = o.localToWorld(new V3(x, y, z)); L.hand = { x: e.x, y: e.y, z: e.z, w, left: false, g }; }; L.look(eye); hand(DASH[0] + 0.34, DASH[1] + 0.20, DASH[2] - 0.06, 1, 0.08); N.live = dt => { k.tick(dt, N.t); L.update(dt, { walk: 0, mood: "calm" }); }; await wait(0.7); N.near = null; N.take = eye; N.took = false; await when(() => N.took, 6); N.take = null; HUD.prompt("");
    await over(0.32, q => hand(DASH[0] + 0.34 - 0.18 * ease(q), DASH[1] + 0.20 - 0.14 * ease(q), DASH[2] - 0.06, 1, 0.08 + 0.3 * q)); N.snd.foil(); rumble(0.1, 0.2, 60); await wait(0.25); await over(0.75, q => { const e = ease(q); k.obj.position.set(DASH[0] + 0.42 * e, DASH[1] + 0.17 * Math.sin(Math.min(1, q * 1.6) * PI / 2), DASH[2] - 0.10 * e); hand(k.obj.position.x + 0.16, k.obj.position.y + 0.06, k.obj.position.z - 0.06, 1, 0.38); }); await wait(0.1);
    L.hand = null; k.obj.removeFromParent(); k.obj.scale.setScalar(1); N.keyAt = null; N.key.distance = 6; N.fill = 7; L.pose("hold", 0); L.carry(k.obj); N.live = dt => { k.tick(dt, N.t); L.update(dt, { walk: 0, mood: "calm" }); };
    // by the cab, he leans out
    const F = U.truckW + CO.bed[0] + 0.62, D_ = N.driver = FOLK.signman(); N.root.add(D_.obj); D_.obj.position.set(...beside(F, -0.30, 0.75, 0)); D_.obj.rotation.set(0, P.h + PI / 2, 0, "YXZ"); D_.obj.rotateX(0.78); D_.pose && D_.pose("stand", 0); L.pose("hold", 0); L.obj.position.set(...beside(F, -2.15, 0.02, 0.10)); L.obj.rotation.y = P.h - PI / 2;
    N.shot = stands([beside(F, -3.35, 1.95, 1.75), beside(F, -1.25, 1.55, -0.05), 56], [beside(F, -3.6, 1.8, 2.0), beside(F, -1.35, 1.55, 0), 40]); const cb = N.board = new THREE.Mesh(N.own(build([["box", 0, 0, 0, 0.26, 0.35, 0.012, "#8A6A44"], ["box", 0, -0.012, 0.009, 0.225, 0.29, 0.006, "#F7F1E1"], ["box", 0, 0.155, 0.012, 0.10, 0.03, 0.014, "#8D9698"]])), N.trucks.material), cp = beside(F, -1.52, 1.30, 0.42); cb.position.set(...cp); cb.rotation.set(-0.5, P.h - PI / 2 - 0.35, 0.1, "YXZ"); N.root.add(cb); { const w = N.root.localToWorld(new V3(cp[0], cp[1] - 0.12, cp[2])); D_.hand = { x: w.x, y: w.y, z: w.z, w: 1, left: false, g: 0.8 }; } D_.look && D_.look(L.B.head); L.look(D_.B.head); const live = N.live; N.live = dt => { live(dt); D_.update(dt, { walk: 0, mood: "calm" }); D_.obj.updateMatrixWorld(true); };
    await wait(0.5); await talk.say("itssigned"); const Pp = N.sheet = paper(); await wait(3.6); Pp.remove(); N.sheet = null; await talk.say("cantakekugel"); await wait(0.9); await talk.say("notonorder"); await wait(0.6);
    // she's off at the corner, and they all go past her
    D_.obj.visible = N.board.visible = false; o.visible = false; U.mine = false; L.look(null); const c = beside(U.truckW, -6.6, 0.12, 2.0); L.obj.position.set(...c); L.obj.rotation.y = P.h - PI / 2 - 0.3; N.near = U.truckW - 8; N.fill = 6; N.stop = 0.45; N.keyAt = null; N.shot = stands([beside(U.truckW, -9.3, 2.0, -2.2), beside(U.truckW, -4.0, 1.25, 7), 58], [beside(U.truckW, -9.6, 1.8, -3.4), beside(U.truckW, -3.5, 1.45, 7), 42]); let v = 0; N.live = dt => { live(dt); v = Math.min(7.5, v + dt * 1.6); N.roll += v * dt; }; await wait(9);
}
async function plays(from) {
    const n = N; if (from !== "run" && from !== "van") { await hooks(); await out(); } run(); if (from === "van") { const V = N.C.van.car; N.O.r.put(V, 0.45); N.O.there = true; N.O.roll = N.roll = STREET.stop - N.C.end; N.O.go = 0; } await when(() => N.O.there && N.O.r.speed === 0 && N.O.go === 0); await wait(0.5); await van(); await stage.fade(1, 1.2); if (N !== n) return; n.done = true; if (n.o.empty) { n.o.empty(); stage.fade(0, 0.8); }
}
const take = () => { if (N && N.take && !ctx.paused) N.took = true; };
addTouchButton({ id: "smKugel", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.take) });
const PLACES = { tow: { need, make(W) { N = new Tow(W, make.o || {}); void plays(Q().get("from") || ""); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.free(); } }; } } }, make = { o: {} };
export async function enter(o = {}) { make.o = o; stage.extend({ PLACES }); await stage.setup({ place: "tow", mirel: "none" }); ctx.tow = { get now() { return N; }, input }; }
