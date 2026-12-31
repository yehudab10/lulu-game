// features/athome/newbutton.js — THE NEW BUTTON (season 2, chapter 2: 2.6; docs/next/home/housewarming.md): the elevator, alone, with a kugel; and where it opens. By itself: storymode.html?storymode=1&try=button (&from=opens | table | cut | calendar | window)
// The room, whoever is in it and what they do: fivemin/upstairs.js, upstairs.md. Here: the elevator, her hair coming down, the cuts, the words, her knife. A scene of walkin.js: open({ then, from }), play it with chapter.js.
// THE HANDS  ✋ the button (the other ones light up, too, and go out again) · ✋ the kugel, onto the table · the knife: a finger draws it over the kugel, and where it lets go, there it cuts; or the stick (the knife lies the way it's pushed) and ✋. Whoever does nothing: after a while she does it, or somebody else does.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { makeSet } from "../../core/sets.js";
import { input, rumble } from "../../input.js";
import { buildCab } from "../apartments/parts.js";
import { LOBBYF, floorList, PENTHOUSE } from "../apartments/data.js";
import { needUpstairs, upstairs } from "../fivemin/upstairs.js";
import { preload as clothes } from "../fivemin/lulu.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import * as talk from "../fivemin/talk.js";
import { Buttons } from "./lobbythings.js";
import { beehive } from "./beehive.js";
import { tone } from "./sound.js";
import { hear } from "./voices.js";
import { isWide } from "./still.js";
import { Scene, V3, PI, cl, lerp, soft, tau, wrap, show, now } from "./walkin.js";
import "./towlines.js";
NEEDS.homebutton = ["lobby-air", "motor", "ding", "shutter-pull", "bulb-click", "creak", "lamp-joint", "cushion", "sleeve", "slippers", "room-full", "chair-out", "chair-sits", "pat", "dish-give", "shoulder", "tow-clack", "wool-brush", "towel", "glass", "spoon", "dish-tug", "soup-given", "foil", "crumb", "strap", "step-lulu"];
/** Seconds: before she (or somebody else) does it without the player: the button, the kugel, the knife; before Peg puts something on her plate meanwhile */
export const T = { button: 12, kugel: 8, knife: 12, more: 5, falls: 2.5 };
/** The cab stands turned round behind the room's elevator doors: its own metres (apartments/parts.js) → the room's */
const Z0 = -1.10, W = (x, y, z) => [-x, y, Z0 - z], DOORS = 2.9;
/** where she stands: in the cab, at the buttons, before the doors; then in the room */
const AT = { cab: [0.02, 4.10, PI], buttons: [-0.46, 4.08, -PI / 2], buttonsW: [-0.46, 4.36, -PI / 2], door: [-0.14, 3.80, PI - 0.25] };
const WHOSE = { neighbor: "mother" }, Q = () => new URLSearchParams(location.search);
export const need = () => Promise.all([needUpstairs("lulu"), clothes(), void load("homebutton").catch(() => 0)]);
export async function open(o = {}) { await need(); hear("2.6"); return new NewButton(o); }

class NewButton extends Scene {
    constructor(o) {
        super(o); this.from = o.from ?? (o.then ? "" : Q().get("from") || ""); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#1c1512" }), own = this.own = x => { s.own(x); return x; }; s.keyLevel = 0; Object.assign(s.sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 9 }); s.sun.shadow.camera.updateProjectionMatrix();
        this.M = mouth(); this.hum = 0; this.full = 0; this.lines = []; this.did = []; this.min = 99; this._v = new V3();
        const g = this.lift = new THREE.Group(); g.rotation.y = PI; g.position.z = Z0; s.add(g); this.cab = buildCab(own); g.add(this.cab.g); this.cab.num("L"); const f = [LOBBYF, ...floorList(), PENTHOUSE.label].slice(-18); f[0] = LOBBYF; this.panel(own, f.map(q => [q, q === LOBBYF ? "L" : String(q)]));
        this.L = { x: AT.cab[0], z: AT.cab[1], h: AT.cab[2], v: 0, way: null }; this.moves_(); this.use(s, null); this.go(() => this.plays());
    }
    // ── the room, for a picture that stands up or lies down. Turned round in the middle of it, they all are where they were ──
    moves_() {
        const was = this.u, w = isWide(), u = this.u = upstairs({ wide: w, low: gfx.tier === "low", lulu: true }), l = u.who.lulu, me = this; this.home0 = [...u.L.lulu]; if (!w) u.L.lulu = [-0.44, 2.30, PI - 0.80]; Object.assign(l.home, { x: u.L.lulu[0], z: u.L.lulu[1], ry: u.L.lulu[2] });          // (upright she'd stand in the door: there'd be no looking back at her)
        this.room.add(u.obj); u.lights(this.room); [this.lampA, this.lampB] = u.obj.children.filter(q => q.isPointLight); this.lampAt = this.lampB.position.clone(); const kids = u.obj.children.filter(q => !q.isLight && q !== l.p.obj && q !== u.K.obj && q !== u.napkin); this.hides = on => { if (on === !!this.hid) return; if (on) { this.hid = kids.filter(q => q.visible); for (const q of this.hid) q.visible = false; } else { for (const q of this.hid) q.visible = true; this.hid = null; } };
        const go = u.moves, H = l.home, bend = l.p.bend; u.moves = dt => { const L = me.L; if (L && !u.is("puts")) { H.x = L.x; H.z = L.z; H.ry = L.h; } go(dt); if (L && !u.is("puts")) l.says = { walk: L.v }; const k = talk.speaking(), n = k && (WHOSE[k] || k); if (n && u.who[n]) u.who[n].says = { ...u.who[n].says, talk: true }; };
        l.p.bend = S => { bend(S); const q = me.press; if (q && q.w > 0.001) { const k = q.w, t = l.p.obj.worldToLocal(q.at.clone()), R = S.R, f = [0.10, 0.10, 0.99], to = { h: [t.x - f[0] * 0.125, t.y - f[1] * 0.125, t.z - f[2] * 0.125], e: [-1, -0.6, -0.2], f, p: [0.75, -0.62, 0.1] }; for (const n of ["h", "e", "f", "p"]) R[n] = (R[n] || to[n]).map((x, i) => lerp(x, to[n][i], k)); R.g = lerp(R.g ?? 0.3, 0.82, k); R.ix = lerp(R.ix ?? R.g, 0.02, k); R.th = lerp(R.th ?? 0.4, 0.6, k); R.free = false; S.spine[1] += 0.16 * k; S.chest[1] += 0.20 * k; S.spine[0] += 0.05 * k; } if (me.shakes > 0) { const k = me.shakes; S.head[1] += 0.52 * Math.sin((1 - k) * 15) * Math.min(1, k * 2.2); } if (me.nose) S.head[2] += me.nose; };
        l.p.pose("up", 0); u.on = (a, b) => this.sounds(a, b); for (const [k, c] of Object.entries(u.cams)) this.SHOTS[k] = { up: [...c.at, ...c.to, c.fov] }; this.shots(); for (let i = 0; i < 8; i++) u.update(1 / 30);
        if (was) { const done = this.did; if (this.hive) { this.hive.free(); this.hive = null; } for (const [n, x] of done) { if (n === "cut") { u.cutting = true; u.knife(...x); u.skip("cut"); u.update(0); u.cutting = false; } else { if (n === "round") u.mine = this.mine(); u.skip(n); u.update(0); } } u.cutting = this.cuts != null; u.obj.updateMatrixWorld(true); this.drops(was); this.snap = true; }
        u.obj.traverse(q => { if (q.isMesh && !q.isInstancedMesh && !gfx.T.shadows) q.castShadow = false; });
    }
    drops(u) { u.L.lulu = this.home0; for (const n in u.who) { const p = u.who[n].p; if (p.own && p.own.dispose) p.own.dispose(); else if (p.free) p.free(); } u.dispose(); }
    start(n, ...x) { this.did.push([n, ...x]); this.u.start(n); } done(n) { return this.when(() => this.u.is(n) === 2); }
    /** The buttons of chapter 1, and over all of them one more */
    panel(own, floors) {
        const c = this.buttons = new Buttons(own, floors); c.g.rotation.y = -PI / 2; this.lift.add(c.g); c.tick(0, false); const g = this.one = new THREE.Group(), brass = own(new THREE.MeshStandardMaterial({ color: "#C39B46", metalness: 0.35, roughness: 0.38 })), rim = own(new THREE.MeshStandardMaterial({ color: "#8E6C2C", metalness: 0.4, roughness: 0.4 })), cyl = (r, r2, d, m, z) => { const q = new THREE.Mesh(own(new THREE.CylinderGeometry(r, r2, d, 30)), m); q.rotation.x = PI / 2; q.position.z = z; g.add(q); return q; };
        cyl(0.068, 0.070, 0.022, rim, -0.012); cyl(0.062, 0.062, 0.030, brass, -0.008); cyl(0.043, 0.045, 0.016, rim, 0.010); this.lamp = own(new THREE.MeshStandardMaterial({ color: "#FFE9B0", emissive: "#FFC45A", emissiveIntensity: 1.25, roughness: 0.35 })); this.cap = cyl(0.036, 0.038, 0.020, this.lamp, 0.020); c.g.add(g); this.lays();
    }
    lays() { const c = this.buttons, w = isWide(); c.lay(w ? 6 : 3); c.g.position.set(1.085, w ? 1.10 : 0.99, w ? -4.80 : -4.74); this.one.position.set(0, c.plates[c.cols].HH / 2 + 0.082, 0); this.lift.updateMatrixWorld(true); this.oneAt = this.one.localToWorld(new V3(0, 0, 0.03)); }
    // ── the pictures ──
    shots() {
        const u = this.u, w = u.wide, S = this.SHOTS, set = (n, a, b, o) => { S[n] = { up: a, wide: b, ...o }; }; { const [a, b, f] = [u.cam.at, u.cam.to, u.cam.fov], k = 0.07; S.room = { up: [...a, ...b, f] }; /* (slowly nearer, while the chair is on its way) */ S.chair = { up: S.room.up, to: { up: [...a.map((q, i) => q + (b[i] - q) * k), b[0] + 0.16, b[1], b[2], f] }, sec: 12 }; } const [lx, lz] = u.L.lulu;
        set("alone", [0.0, 1.62, 1.55, 0.0, 1.42, 4.2, 56], [0.0, 1.66, 1.30, 0.0, 1.60, 4.2, 33]);
        // (the lens goes along with what falls)
        set("falls", [-0.24, 1.62, 1.50, -0.24, 1.46, 4.2, 56], [-0.10, 1.66, 1.30, -0.10, 1.60, 4.2, 33]);
        set("panel", [...W(-1.10, 1.44, -4.90), ...W(1.08, 1.24, -4.80), 50], [...W(-1.30, 1.42, -4.98), ...W(1.08, 1.24, -4.98), 29]);
        set("door", [0.46, 1.94, 4.98, -0.02, 1.00, 0.6, 62], [0.70, 1.84, 4.96, 0.02, 1.02, 0, 46], { to: { up: [0.40, 1.98, 4.86, -0.02, 0.96, 0.4, 60], wide: [0.56, 1.92, 4.80, 0.02, 1.00, 0, 45] }, sec: 5 });
        // (at her, from the table: it was her party)
        set("she", [lx + 0.40, 1.56, lz - 1.62, lx - 0.02, 1.30, lz, 50], [lx - 0.75, 1.66, lz - 1.62, lx - 0.06, 1.46, lz, 42]);
        const at = n => { const o = u.who[n].obj.position; return [o.x, o.z]; }, [wx, wz] = at("winston"), [cx, cz] = at("connie"), [mx, mz] = at("mother");
        set("four", w ? null : [0.55, 1.62, 0.50, -0.22, 1.12, -1.5, 60], [0.62, 1.66, 0.96, 0.10, 1.10, -1.6, 46]); set("winston", [wx + 0.62, 1.66, wz + 1.42, wx + 0.02, 1.38, wz, 52], [wx + 0.95, 1.55, wz + 1.35, wx + 0.24, 1.32, wz, 40]); set("connie", [cx - 0.82, 1.62, cz + 1.36, cx - 0.02, 1.30, cz, 56], [cx - 0.98, 1.56, cz + 1.06, cx - 0.05, 1.18, cz, 40]);
        if (w) { S.window = { up: [0.42, 1.78, 0.10, -0.86, 1.34, -2.55, 46] }; const c = S.calendar.up; S.calendar = { up: [c[0] - 0.35, c[1], c[2], c[3], c[4] + 0.22, c[5], 44] }; }
        set("mother", [mx - 1.0, 1.42, mz + 0.42, mx, 1.10, mz - 0.02, 46], [mx - 1.12, 1.44, mz + 0.62, mx - 0.05, 1.20, mz, 40]);
    }
    // ── what one hears ──
    sounds(a) {
        const p = (n, vol, o) => this.M.play(n, { vol, ...o }), S = { scoot: () => p("chair-out", 0.35, { rate: 1.15 }), pat: () => p("pat", 0.8), kugel: () => { p("dish-give", 0.7); rumble(0.3, 0.1, 60); }, lifts: () => p("chair-out", 0.18, { rate: 1.4 }), hands: () => p("shoulder", 0.35), down: () => p("chair-sits", 0.3), clack: () => { p("tow-clack", 0.5, { rate: 1.25 }); rumble(0.35, 0.2, 50); }, sat: () => p("chair-sits", 0.6), hat: () => p("wool-brush", 0.35), hangs: () => p("towel", 0.45), passed: () => p("sleeve", 0.10, { rate: 1.2 }), chord: () => this.chord(), count: () => p("spoon", 0.16, { rate: 1.35 }), slides: () => p("dish-tug", 0.5), ladle: () => p("soup-given", 0.5), foil: () => p("foil", 0.6), cut: () => { p("crumb", 0.8); p("dish-give", 0.22, { rate: 1.5 }); rumble(0.3, 0.12, 50); }, piece: () => p("dish-give", 0.22, { rate: 1.25 }) }[a]; if (S) S(); this.heard = [...(this.heard || []), a].slice(-60);
    }
    /** C major, and then her thumb's on the C sharp as well */
    chord() { for (const [f, v] of [[130.8, 0.10], [261.6, 0.085], [277.2, 0.075], [329.6, 0.075], [392.0, 0.07], [493.9, 0.045]]) { tone(f, 1.9, "triangle", v, f * 0.999); tone(f * 2.001, 0.7, "sine", v * 0.35, f * 2); } }
    every(dt, use, P) {
        const u = this.u, L = this.L; if (isWide() !== u.wide && this.t > 0.2 && !this.hive) { if ((this.turnT = (this.turnT || 0) + dt) > 0.35) { this.turnT = 0; this.moves_(); } } else this.turnT = 0; if (this.buttons && this.lift.visible) { this.lays(); this.buttons.tick(dt, false); }
        if (L.way) { const [x, z, v] = L.way[0], dx = x - L.x, dz = z - L.z, d = Math.hypot(dx, dz), s = Math.min(d, v * dt); L.v += (v - L.v) * tau(dt, 9); if (d > 1e-3) { L.x += dx / d * s; L.z += dz / d * s; L.h += wrap(Math.atan2(dx, dz) - L.h) * tau(dt, 8); } if (d < 0.02) { L.way.shift(); if (!L.way.length) L.way = null; } } else { L.v = 0; if (L.to != null) L.h += wrap(L.to - L.h) * tau(dt, 5); }
        if (this.shakes > 0) this.shakes = Math.max(0, this.shakes - dt * 1.5); if (this.falling) this.fall(dt); if (this.cuts != null) this.knife(dt); u.update(dt); this.cap.position.z = 0.020 - 0.012 * (this.push || 0); if (this.lift.visible) this.cab.g.position.y = this.rides ? Math.sin(this.t * 31) * 0.003 + (this.jolt || 0) : 0; if (this.jolt) this.jolt *= Math.exp(-dt * 9);
        this.steps = (this.steps || 0) + L.v * dt; if (this.steps > 0.66) { this.steps = 0; this.M.play("step-lulu", { vol: 0.5 }); } this.hum += ((this.rides ? 1 : 0) - this.hum) * tau(dt, 3); this.full += ((this.loud || 0) - this.full) * tau(dt, 1.6); this.M.to("motor", 0.30 * this.hum, { rate: 0.72 + 0.28 * this.hum, hz: 700, tc: 0.2 }); this.M.to("lobby-air", this.lift.visible ? 0.8 : 0, { hz: 900, tc: 0.6 }); this.M.to("room-full", this.full, { tc: 0.3, hz: this.dull || 4200 }); this.M.tick(); void use; void P;
    }
    late() { const c = this.set.camera, u = this.u, v = this._v; c.updateMatrixWorld(); for (const n in u.who) { const d = u.who[n].p.B.head.getWorldPosition(v).distanceTo(c.position) - 0.24; if (d >= this.min || this.hid && n !== "lulu") continue; v.project(c); if (v.z < 1 && Math.abs(v.x) < 1.08 && Math.abs(v.y) < 1.08) { this.min = d; this.minAt = [this.shot, n]; } } }
    // ── her hair ──
    /** Over it goes, all in one piece, slowly at first: like a tree. t: seconds since it began */
    fall(dt) { const f = this.falling, k = (f.t += dt) / T.falls, H = this.hive; if (!H) return; const a = k < 1 ? 1.88 * (0.035 * Math.sin(k * 26) * (1 - k) * k + 0.10 * k + 0.90 * k ** 3.6) : 1.88 + 0.16 * Math.exp(-(f.t - T.falls) * 5) * Math.sin((f.t - T.falls) * 17); H.falls(a); this.nose = 0.10 * soft(k); for (const [at, n, o] of [[0.10, "creak", { vol: 0.35, rate: 1.5 }], [0.62, "creak", { vol: 0.5, rate: 1.2 }], [1.35, "lamp-joint", { vol: 0.5, rate: 0.8 }], [T.falls - 0.05, "cushion", { vol: 1.0 }]]) if (f.t >= at && !f[at]) { f[at] = 1; this.M.play(n, o); } }
    // ── the knife ──
    /** the pan's own metres (0, 0: its middle) under a point of the screen */
    onPan(x, y) { const K = this.u.K.obj, el = document.getElementById("scene").getBoundingClientRect(), R = this.ray || (this.ray = new THREE.Raycaster()), c = this.set.camera; R.setFromCamera(new THREE.Vector2((x - el.left) / el.width * 2 - 1, 1 - (y - el.top) / el.height * 2), c); const o = R.ray.origin, d = R.ray.direction, t = (K.position.y + 0.075 - o.y) / d.y, p = this._v.set(o.x + d.x * t, K.position.y, o.z + d.z * t); K.worldToLocal(p); return [p.x, p.z]; }
    aims(x, z, quick) { const N = this.at3, r = Math.hypot(x, z), k = r > 0.118 ? 0.118 / r : 1, X = x * k, Z = z * k, dx = X - N[0], dz = Z - N[1], d = Math.hypot(dx, dz); if (d > 0.0004) { let a = Math.atan2(dz, dx) - N[2]; a = Math.atan2(Math.sin(2 * a), Math.cos(2 * a)) / 2; N[2] += a * (quick ? cl(d / 0.022) : 0.12); } N[0] = X; N[1] = Z; }
    knife(dt) {
        const N = this.at3, x = input.moveX || 0, y = -(input.moveY || 0), l = Math.hypot(x, y); if (l > 0.2 && !this.drag) { const c = this.set.camera, e = c.matrixWorld.elements, K = this.u.K.obj, wx = e[0] * x - e[8] * y, wz = e[2] * x - e[10] * y, a = K.rotation.y, C = Math.cos(a), S = Math.sin(a), v = 0.20 * dt; this.aims(N[0] + (wx * C - wz * S) * v, N[1] + (wx * S + wz * C) * v); this.idle = 0; this.touched = true; } this.u.knife(...N);
    }
    fingers() {
        const el = document.getElementById("scene"); let id = null; const down = e => { if (id != null || this.cuts == null || !(e.target === el || e.target.closest && e.target.closest(".prompt"))) return; const [x, z] = this.onPan(e.clientX, e.clientY); if (Math.hypot(x, z) > 0.30) return; id = e.pointerId; this.drag = true; this.touched = true; this.idle = 0; const r = Math.hypot(x, z), k = r > 0.118 ? 0.118 / r : 1; this.at3[0] = x * k; this.at3[1] = z * k; }, move = e => { if (e.pointerId !== id) return; this.idle = 0; this.aims(...this.onPan(e.clientX, e.clientY), true); }, up = e => { if (e.pointerId !== id) return; id = null; this.drag = false; if (e.type === "pointerup" && this.asks) this.asks.hit = true; };
        const taps = e => { if (this.shot !== "panel" || !this.asks || e.target !== el) return; const r = el.getBoundingClientRect(), R = new THREE.Raycaster(); R.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.set.camera); const one = this._v.copy(this.oneAt), i = R.ray.distanceToPoint(one) < 0.10 ? -2 : this.buttons.hit(R); if (i === -2) this.asks.hit = true; else if (i >= 0) { this.idle = 0; this.buttons.light(i); this.click(); this.wait(0.45).then(() => this.buttons.dark(i)); } };
        const E = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["pointerdown", taps]]; for (const [n, f] of E) window.addEventListener(n, f); return () => { for (const [n, f] of E) window.removeEventListener(n, f); };
    }
    click() { this.M.play("bulb-click", { vol: 0.22, rate: 1.3, hz: 5000 }); rumble(0.25, 0.1, 40); }
    /** hers: whichever lies before her */
    mine() { const u = this.u, [px, pz] = u.place, K = u.K.obj; let b = 0, d = 9; u.pieces.forEach((m, i) => { const P = m.userData.P; if (!P) return; const x = P.reduce((s, q) => s + q[0], 0) / P.length, z = P.reduce((s, q) => s + q[1], 0) / P.length, v = K.localToWorld(this._v.set(x, 0, z)), e = Math.hypot(v.x - px, v.z - pz); if (e < d) { d = e; b = i; } }); return b; }
    // ── what happens ──
    async doors(to) { const a = this.cab.k; this.M.play("shutter-pull", { take: to > a ? 1 : 2, vol: 0.55, rate: 0.7, hz: 2400 }); await this.Z.over(0.95, k => this.cab.open(lerp(a, to, k))); this.cab.open(to); }
    walk(way, to = null) { this.L.way = way; this.L.to = to; return this.when(() => !this.L.way, 9); }
    who(n) { return this.u.who[n].p; }
    async plays() {
        this.unhand = this.fingers(); const f = this.from, ORDER = ["", "opens", "table", "cut", "calendar", "window"], n = Math.max(0, ORDER.indexOf(f)), skip = (...a) => { for (const q of a) { this.did.push([q]); this.u.skip(q); this.u.update(0); } }, room = () => { this.lift.visible = false; this.loud = 0.30; this.full = 0.3; const [x, z, r] = this.u.L.lulu; Object.assign(this.L, { x, z, h: r, way: null }); };
        if (n < 1) await this.elevator(); if (n < 2) await this.opens(n === 1); else { room(); skip("over"); if (n > 2) skip("puts", "chair", "sits", "hat", "passes", "noodles"); if (n > 3) { skip("foil"); this.u.start("round"); skip("round"); } }
        if (n < 3) await this.table(); if (n < 4) await this.cutting(); if (n < 5) await this.calendar(); await this.window(); this.end();
    }
    async elevator() {
        const L = this.L, u = this.u, C = this.cab, l = u.who.lulu; this.hides(true); this.incab(true); this.hive = beehive(l.p).on(); C.open(0); const leaves = this.leaves = C.g.children.filter(q => q.isMesh && q.geometry.type === "BoxGeometry"); this.cut("alone"); for (const q of leaves) q.visible = false; l.look = null; l.p.look(null); await this.wait(2.3);
        // the panel, and the one over all the others
        L.to = -PI / 2; l.p.look(this.oneAt); await this.wait(0.9); { const B = isWide() ? AT.buttonsW : AT.buttons; Object.assign(L, { x: B[0], z: B[1], h: B[2], to: B[2] }); } this.cut("panel"); await this.wait(0.5); await this.hand(() => this.oneAt, T.button); this.press = { at: this.oneAt.clone(), w: 0 }; await this.Z.over(0.45, k => { this.press.w = k; }); this.push = 1; this.click(); this.lamp.emissiveIntensity = 1.9; await this.wait(0.22); await this.Z.over(0.35, k => { this.press.w = 1 - k; this.push = 1 - k; }); this.press = null;
        // up it goes; and the jerk
        Object.assign(L, { x: AT.cab[0], z: AT.cab[1], h: AT.cab[2] - 0.35, to: AT.cab[2] }); this.cut("alone"); l.p.look(null); this.rides = true; await this.wait(1.7); this.jolt = 0.05; this.shake = 0.05; this.M.play("strap", { vol: 0.6, rate: 0.7 }); this.M.play("tow-clack", { vol: 0.35, rate: 0.7 }); rumble(0.7, 0.5, 160); this.hive.kick(1.5, 0); await this.wait(0.25); this.falling = { t: 0 }; await this.wait(0.7); this.cut("falls", 1.5); await this.wait(T.falls + 0.05);
        // and then it lies as it always does
        this.shakes = 1; this.M.play("wool-brush", { vol: 0.4 }); await this.wait(0.20); this.hive.falls(0); this.hive.off(); this.hive.free(); this.hive = null; this.falling = null; l.p.pose("up", 0); await this.Z.over(0.4, k => { this.nose = 0.10 * (1 - k); }); this.rides = false; await this.wait(0.35);
    }
    /** the light in there: one lamp in the ceiling, and some of it comes back from the door */
    incab(on) { const s = this.room; if (on) { this.was = [s.hemi.intensity, s.sun.intensity]; s.hemi.intensity = 1.9; s.sun.intensity = 1.5; this.lampB.position.set(0.35, 2.25, 2.75); this.lampB.intensity = 5.5; this.lampA.intensity = 0.6; } else if (this.was) { [s.hemi.intensity, s.sun.intensity] = this.was; this.lampB.position.copy(this.lampAt); this.lampB.intensity = 4.0; this.lampA.intensity = 5.2; this.was = null; } }
    async opens(cold) {
        const L = this.L, u = this.u, l = u.who.lulu; for (const q of this.leaves || []) q.visible = true; this.cab.open(0); this.hides(false); this.incab(false); this.cab.g.traverse(q => { if (q.userData.keepClear) q.visible = false; }); Object.assign(L, { x: AT.door[0], z: AT.door[1], h: AT.door[2], to: AT.door[2] }); this.cut("door"); void cold; this.M.play("ding", { vol: 0.42 }); this.loud = 0.42; await this.wait(0.45); await this.doors(1); await this.wait(1.0);
        this.start("over"); l.p.look(this.who("peg").socket("head")); await this.wait(0.9); const a = this.say("haventeaten"); await this.wait(0.9); const [x, z, r] = this.u.L.lulu; await this.walk([[x * 0.35, 3.0, 0.9], [x, z, 1.0]], r); await a; this.lift.visible = false; this.cut("she"); await this.wait(0.35); await this.say("wasmyparty"); this.cut("peg"); await this.say("nobodyeats");
    }
    async table() {
        this.cut("room"); this.L.way = null; await this.hand(() => this._v.set(this.u.MID[0], 0.80, this.u.MID[1]), T.kugel); this.start("puts"); await this.wait(3.3); this.start("chair"); this.cut("chair"); await this.when(() => this.u.is("puts") === 2, 3); await this.done("chair");
        this.start("sits"); await this.wait(1.15); this.cut("her"); await this.done("sits"); this.start("hat"); await this.wait(10.1); this.cut("connie"); await this.wait(0.35); this.start("chord"); await this.wait(2.6); this.cut("four"); await this.done("hat"); this.start("passes"); await this.wait(3.5); this.cut("gus"); this.start("noodles"); await this.wait(5.0); await this.say("takemine");
        this.cut("connie"); await this.say("onthevan"); this.cut("winston"); await this.say("fineform");
    }
    async cutting() {
        const l = this.who("lulu"); this.cut("hands"); this.start("foil"); await this.done("foil"); this.at3 = [0.012, 0.018, 0.35]; this.cuts = 0; this.u.cutting = true; await this.wait(0.35); void this.say("yourturn2"); this.thumb = "soft"; l.feel({ smile: 0.34, browL: 0.55, browR: 0.55, head: [0, 0, 0.03] }); let more = false; const at = () => { const K = this.u.K.obj; return this._v.set(K.position.x, K.position.y + 0.02, K.position.z - 0.19); };
        while (this.cuts < 4) {
            this.idle = 0; const t = this.t; let ok = false; for (;;) { ok = await this.hand(at, 0.5); if (ok || !this.drag && this.idle > (this.waits ?? T.knife)) break; if (this.idle > T.more && !more) { more = true; this.start("ladle"); } } if (!ok) break; void t; this.did.push(["cut", [...this.at3]]); this.u.knife(...this.at3); this.u.start("cut"); this.cuts++; await this.when(() => this.u.is("cut") === 2, 2);
            const [, , a] = this.at3; if (this.cuts < 4) this.at3 = [[-0.035, 0.022], [0.030, -0.036], [-0.018, -0.030]][this.cuts - 1].concat(a + 1.05); this.u.knife(...this.at3);
        }
        this.cuts = null; l.feel({ wide: 0.4, browL: 0.6, browR: 0.6, smile: 0.3 }); this.thumb = "off"; this.u.cutting = false; await this.wait(0.5); this.u.mine = this.mine(); this.start("round"); await this.wait(4.6); this.cut("four"); await this.wait(4.4); this.cut(this.u.biggest ? "gus" : "her"); await this.done("round");
    }
    async calendar() {
        this.cut("calendar"); await this.wait(1.2); await this.say("yourtrucks"); this.cut("doyle"); this.start("nothim"); await this.wait(3.2); this.cut("peg"); await this.say("minelove"); await this.say("yoursisdown"); this.cut("her"); await this.wait(0.2); await this.say("whosigns"); this.cut("four"); this.loud = 0.12; await this.wait(2.3); this.cut("mother"); this.who("mother").look(this.who("lulu").socket("head")); await this.wait(0.5); await this.say("nobodysees"); await this.wait(0.6);
    }
    async window() { this.loud = 0.22; this.cut("window"); this.start("window"); await this.when(() => this.u.is("window") === 2, 9); await this.wait(0.3); }
    away() { if (this.unhand) this.unhand(); this.M.stop(0.6); free("homebutton"); if (this.hive) this.hive.free(); this.drops(this.u); this.room.dispose(); }
    end() { this.done_ = true; if (this.o.then) this.o.then(this); }
}
/** by itself (try.js) */
export async function enter(o = {}) { const s = await open({ then: o.empty, from: Q().get("from") || "" }); show(s); ctx.button = { get now() { return now(); }, input }; }
