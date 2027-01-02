// features/athome/seven.js — 6.6 SEVEN O'CLOCK (chapter 6, docs/next/home/yourturn.md): THE LAMP ON ITS CORD, ALONE, GRAY. storymode.html?storymode=1&athome=seven. Nobody on the roofs yet, nobody in the room.
// THE HANDS   finger: down and up, anywhere; round and round (or a tap) once it's right · stick: down and up; to the side: once round · the button: whatever comes next · nothing at all: she does it.
// The table goes with the hand, the window comes half a second after it (HALF). A tap when it's wound: undone (only here on the trial page).
import { steady } from "../fivemin/steady.js";
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ctx } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { hammering, given, works } from "../fivemin/lap.js";
import { Bag } from "../fivemin/guests.js";
import { needEmpty, fullroom, TOP, HIGH } from "./fullroom.js";
import { needUpstairs } from "../fivemin/upstairs.js";
import { bigBoard } from "./board.js";
import { windowView, HALF, AFTER } from "./answers.js";
import { stillThere } from "./stillthere.js";
import { Scene, V3, cl, lerp, soft, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Hand } from "./hand.js";
import { Cord, MOST } from "./cord.js";
import { Hum } from "./hum.js";
import { sundown, onTable, SHOP } from "./sundown.js";
import { roofing, FLY } from "./rooftops.js";
import { carding } from "./postcard.js";
import { sill } from "./sill.js";
import * as PP from "../fivemin/people.js";
import "./turnlines.js";
import { brassBell } from "./brassbell.js";
import { tone, noise } from "./sound.js";
import { ears66 } from "./sevenears.js";
export const need = () => Promise.all([needEmpty(), needUpstairs("lulu"), PP.ready("nurse")]);
export const open = async (o = {}) => { await need(); return new Seven(o); };
/** the clock that belongs to where the cord is: one number, as everywhere out there */
export const hourAt = p => p < 1 ? lerp(16, 19, p) : lerp(19, 20.4, (p - 1) / (MOST - 1));
/** low and near: so that the rim of the lamp ends above the window and doesn't hang in it, and over the roofs there's sky for the sun to go down in */
export const LENS = { cord: { up: [0.26, 1.45, 2.55, -0.16, 0.71, -1.0, 60], wide: [0.24, 1.36, 2.95, 0.12, 0.88, -1.0, 44] } };
/** where the cord comes down (over the front edge of the table), the nail in that edge; how far the end goes, how far the lamp */
/** the bus stop has gone on a little: it stands before the clock shop, and the middle house is free */
const PLACES = { stop: [2.55, -15], bench: [4.35, -15] };
/** once it's wound, in seconds: nothing for a moment while the lens sets off (LEAVES), it's outside (OUT) · the first door (DOOR) · somebody's seen her (CALLS, after the first door) */
export const TOP6 = { leaves: 0.4, flies: 3.6, door: 3.9, calls: 11.2, card: 14.6 };
const AT = { up: [0.345, 1.475], wide: [0.62, 1.44] }, NAILY = TOP - 0.03, ENDY = 1.34, GOES = 0.56, SINKS = 0.22, LIFTS = { up: 0.12, wide: 0.24 }, WOUND = 0.0165;
/** the postcard: a little warm light on her face, from the lens. y: how high over her feet · away: from her, toward the lens · d: it doesn't get as far as the bricks */
const RIM = { y: 1.0, away: 1.0, i: 0.34, d: 2.2 };
export class Seven extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows, wide = this.wide = isWide(); this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.said_ = []; this.mine = []; this.past = []; this.loud = this.swing = this.sv = this.wob = 0; this.hand2 = new V3();
        const u = this.u = fullroom({ wide, people: o.crowd || false, apart: true, shades: true }); s.add(u.obj); u.lights(s); u.scene("empty"); u.dummies(false); this.B = bigBoard({ wide, low, light: true, loose: true }); this.V = windowView({ wide, low, loose: true, town: false, places: PLACES }); this.V.stop(1); this.V.shopStands(1, AFTER);          /* (5.10 has been: the shop's beside the bakery, the row has moved up) */ this.B.shop({ ...SHOP, y: 0 }).awning(0).row(1); for (let i = 0; i < 40; i++) this.V.update(0.05); u.board.add(this.B.obj); u.view.add(this.V.obj); this.X = stillThere(u, this.B, this.V, { wide, low }); u.update(1 / 30);
        this.K = brassBell(u); this.C = new Cord({ on: (n, a) => this.happens(n, a) }); this.H = new Hum(); this.E = ears66(); this.out = this.C.p; this.D = sundown(this.V, { wide, low, places: PLACES }); this.R = null; this.making = this.makes({ wide, low }); this.makes_(0); this.D.onStir = (n, p) => this.stirs(n, p); this.T = onTable(this.B, { wide }); this.cord(wide); const h = this.hand_ = new Hand({ size: 1.02, sleeve: 1.3, thin: 0.8 }); h.grip = { g: 0.5, ix: 0.55, th: 0.62 }; s.add(h.g); this.tip = new V3(this.x + 0.2, 0.9, this.z + 0.1);
        this.SHOTS = { ...LENS, fly: { up: () => this.flight(), wide: () => this.flight() }, card: { up: () => this.card(), wide: () => this.card() } }; steady(s.scene, 12); this.use(s, null); this.cut("cord"); if (o.roofs) { this.C.p = this.C.raw = this.out = 1; this.C.turns = 2; this.C.tied = true; this.since = 0; } this.light(0); this.finger();
    }
    own(q) { this.mine.push(q); return q; }
    /** THE ROOFS, EVERYBODY UP THERE AND THE POSTCARD: made in small steps while one's still playing with the lamp, so that nothing stops once it's wound */
    *makes(o) { const g = roofing(this.V, o); this.r0 = g.next().value; yield; for (;;) { const r = g.next(); if (r.done) { this.R = r.value; break; } yield; } if (ctx.renderer) ctx.renderer.initTexture(this.R.folk.tex); yield; const C = this.P6 = yield* carding(o); C.obj.visible = false; this.u.view.add(C.obj); C.wings(0).sits(0); }
    /** one frame's worth of it (ms), or everything that's left */
    makes_(ms) { if (!this.making) return; const t0 = performance.now(); do if (this.making.next().done) { this.making = null; break; } while (performance.now() - t0 < ms); }
    /** the fringe, the pulleys under the ceiling, the cord with its wooden end, the nail */
    cord(wide) {
        [this.x, this.z] = AT[wide ? "wide" : "up"]; const lamp = this.lamp = this.u.obj.getObjectByName("Lamp"), g = this.G = new THREE.Group(), L = this.at0 = wide ? [-0.42, 2.20, -0.30] : [-0.38, 2.34, -0.35]; this.room.add(g); const mat = this.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })), put = (b, n, to = g) => { const m = b.done(n); this.own(m.geometry); m.material = mat; m.castShadow = false; to.add(m); return m; };
        { const b = new Bag(); for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; b.rod([L[0] + 0.342 * Math.cos(a), L[1] - 0.045, L[2] + 0.342 * Math.sin(a)], [L[0] + 0.347 * Math.cos(a), L[1] - 0.115 - 0.012 * (i % 2), L[2] + 0.347 * Math.sin(a)], 0.0055, i % 2 ? "#c88a4a" : "#e0a862", 4); } b.rod([L[0], HIGH - 0.02, L[2]], [L[0], HIGH + 0.6, L[2]], 0.007, "#6a6058"); this.fringe = put(b, "Fringe", lamp); }          // (the rod's long enough for when it's down)
        { const b = new Bag(); for (const [x, z] of [[L[0], L[2]], [this.x, this.z]]) b.ball(0.035, 0.035, 0.035, "#b08a4a", x, HIGH - 0.03, z, 10); b.rod([L[0], HIGH - 0.02, L[2]], [this.x, HIGH - 0.02, this.z], 0.006, "#efe2c4"); put(b, "Pulleys"); this.nail = put(new Bag().rod([this.x, NAILY, this.z - 0.03], [this.x, NAILY + 0.012, this.z + 0.085], 0.0065, "#8d8a88").ball(0.015, 0.015, 0.006, "#a9a6a2", this.x, NAILY + 0.013, this.z + 0.087, 10), "Nail"); this.dz = 0;          /* (how far the nail has come toward us with the table's front half: 6.8) */ }
        this.end = put(new Bag().ball(0.021, 0.034, 0.021, "#c4803c", 0, -0.030, 0, 12).ball(0.014, 0.010, 0.014, "#8a5426", 0, 0.004, 0, 10), "End");
        const n = this.n = 64, ix = [], geo = this.own(new THREE.BufferGeometry()); this.r = 0.0068; for (let i = 0; i < n - 1; i++) for (let j = 0; j < 5; j++) { const a = i * 5 + j, c = i * 5 + (j + 1) % 5; ix.push(a, c, a + 5, c, c + 5, a + 5); } for (const k of ["position", "normal"]) geo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 15), 3)); geo.setIndex(ix); this.line = new THREE.Mesh(geo, this.own(new THREE.MeshStandardMaterial({ color: "#efe2c4", roughness: 0.9 }))); this.line.name = "Cord"; this.line.frustumCulled = false; g.add(this.line); this.pts = Array.from({ length: n }, () => new V3());
    }
    /** where its end is: under the pulley, or on its way round the nail */
    endAt(v) { const C = this.C, k = C.turns, y = ENDY - GOES * C.p; if (!k) return v.set(this.x + 0.02 * this.swing, y, this.z + 0.045); const a = -Math.PI / 2 - k * Math.PI * 2, e = cl(k * 5), R = lerp(0.075, 0.105, cl(k / 2)); return v.set(this.x + Math.cos(a) * R * e, lerp(y, NAILY + Math.sin(a) * R, e), this.z + this.dz + 0.050 + 0.030 * e); }
    draws() {
        const C = this.C, P = this.pts, n = this.n, k = C.turns; this.endAt(_a); if (!k) for (let i = 0; i < n; i++) { const q = i / (n - 1); P[i].set(lerp(this.x, _a.x, q * q) + this.wob * Math.sin(q * 9.4) * 0.010, lerp(HIGH - 0.02, _a.y, q), lerp(this.z, _a.z, cl(q * 4))); }
        else { const m = 20, w = n - m - 6; for (let i = 0; i < m; i++) { const q = i / (m - 1); P[i].set(this.x + WOUND * q * q, lerp(HIGH - 0.02, NAILY + 0.006, q), lerp(this.z, this.z + 0.034, cl(q * 4)) + this.dz * q); } for (let i = 0; i < w; i++) { const q = i / (w - 1) * k, a = -q * Math.PI * 2; P[m + i].set(this.x + Math.cos(a) * WOUND, NAILY + 0.006 + Math.sin(a) * WOUND, this.z + this.dz + 0.034 + q * 0.0145); } const l = P[m + w - 1]; for (let i = 0; i < 6; i++) P[m + w + i].lerpVectors(l, _a, (i + 1) / 6); }
        const g = this.line.geometry, p = g.attributes.position, N = g.attributes.normal, r = this.r; for (let i = 0; i < n; i++) { _b.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize(); _c.set(0, 0, 1); if (Math.abs(_b.z) > 0.9) _c.set(1, 0, 0); _c.addScaledVector(_b, -_c.dot(_b)).normalize(); _d.crossVectors(_b, _c); for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), q = i * 5 + j, nx = _c.x * x + _d.x * y, ny = _c.y * x + _d.y * y, nz = _c.z * x + _d.z * y; N.setXYZ(q, nx, ny, nz); p.setXYZ(q, P[i].x + nx * r, P[i].y + ny * r, P[i].z + nz * r); } } p.needsUpdate = N.needsUpdate = true; this.end.position.copy(_a); this.end.rotation.z = k ? Math.atan2(P[n - 1].x - P[n - 6].x, -(P[n - 1].y - P[n - 6].y)) : 0;
    }
    // ── what one hears and feels
    happens(n, a) {
        this.said_.push(n); if (n === "take") { noise(0.03, 0.07, 1500); rumble(0.10, 0.06, 20); } if (n === "snap") { noise(0.02, 0.10, 2400); tone(392, 0.10, "sine", 0.07, 388); tone(130, 0.14, "sine", 0.14, 98); rumble(0.35, 0.25, 45); this.sv += 0.8; } if (n === "slip") { noise(0.02, 0.06, 1300); rumble(0.12, 0.08, 18); }
        if (n === "turn") { noise(0.10, 0.12, 900 + 300 * a); tone(a === 1 ? 294 : 392, 0.12, "triangle", 0.07, a === 1 ? 300 : 396); rumble(0.25, 0.2, 50); } if (n === "tied") { tone(98, 0.20, "sine", 0.20, 70); noise(0.04, 0.12, 1800); rumble(0.6, 0.4, 90); this.since = 0; } if (n === "bump") { noise(0.06, 0.22, 420); tone(110, 0.16, "sine", 0.18, 70); this.sv += 7; rumble(0.4, 0.3, 80); }
    }
    /** pigeons: wings when they get up, a coo when they settle */
    stirs(n, p) { for (let i = 0; i < Math.min(3, n); i++) { if (p < 0.8) noise(0.05, 0.035, 1900, i * 0.07); else tone(330 - 14 * i, 0.16, "sine", 0.018, 290, i * 0.17); } }
    // ── a finger: wherever it is, down is down
    get perPx() { const a = this.px(_a.set(this.x, 1.3, this.z)), b = this.px(_b.set(this.x, 0.8, this.z)); return 0.5 / GOES / Math.max(40, Math.abs(b[1] - a[1])); }
    finger() {
        const el = document.getElementById("scene"), C = this.C; let id = null, far = 0, t0 = 0, x, y; const down = e => { if (id != null || this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; this.idle = 0; if (hammering(true)) return; if (C.tied) { if (this.done6 && !this.o.end) { this.again = true; return; } if (this.S6) { id = e.pointerId; x = e.clientX; y = e.clientY; far = 0; t0 = this.t;  } return; } if (!C.take()) return; id = e.pointerId; x = e.clientX; y = e.clientY; far = 0; t0 = this.t; }, move = e => { if (id !== e.pointerId) return; const dx = e.clientX - x, dy = e.clientY - y, d = Math.hypot(dx, dy); x = e.clientX; y = e.clientY; far += d; this.idle = 0; if (C.tied) { if (this.S6 && this.S6.asks) this.S6.drag(d); return; } if (far > 8) C.glide = false; C.drag(dy * this.perPx, dx, d); }, up = e => { if (id !== e.pointerId) return; id = null; if (C.tied) { if (this.S6 && this.S6.asks && far < 9) this.S6.tap(); return; } C.drop(); if (far < 9 && this.t - t0 < 0.45) C.flick("press"); }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
        for (const [n, f] of L) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of L) window.removeEventListener(n, f); };
    }
    next() { const C = this.C; if (C.tied && this.S6 && this.S6.asks) return this.u.obj.localToWorld(_e.set(...this.S6.asks).add(this.u.view.position)); if (C.tied || C.own || C.glide || C.goal || C.held) return null; if (C.found) return _e.set(this.x, NAILY + 0.06, this.z + 0.08); if (C.inIt || this.t < 1.2) return null; return this.endAt(_e); }
    // ── wound: out through the window
    /** a way through four points: the table, under the lamp, the window (between its bars), over the street */
    flight() {
        const w = this.wide, A = LENS.cord[w ? "wide" : "up"], F = FLY[w ? "wide" : "up"], O = this.u.obj.localToWorld(_a.copy(this.u.view.position)), P = [[A[0] - O.x, A[1] - O.y, A[2] - O.z], [0.10, 1.12, 2.3], [0, 1.42, 0], F.eye], k = this.k6, i = k < 0.36 ? 0 : k < 0.62 ? 1 : 2, T = [0, 0.36, 0.62, 1], u = (k - T[i]) / (T[i + 1] - T[i]), at = n => P[cl(n, 0, 3)], c = [0, 1, 2].map(j => { const [a, b, c, d] = [at(i - 1)[j], at(i)[j], at(i + 1)[j], at(i + 2)[j]]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); });
        _b.set(A[3] - A[0], A[4] - A[1], A[5] - A[2]).normalize().lerp(_c.set(...F.dir).normalize(), cl(k * 1.25)); return [c[0] + O.x, c[1] + O.y, c[2] + O.z, c[0] + O.x + _b.x * 10, c[1] + O.y + _b.y * 10, c[2] + O.z + _b.z * 10, lerp(A[6], F.fov, k)];
    }
    /** 6.6, the postcard: our window from outside (its set's made the first time it's needed) */
    card() { const S = this.P6.shot, O = this.u.obj.localToWorld(_a.copy(this.u.view.position)); return [S.eye[0] + O.x, S.eye[1] + O.y, S.eye[2] + O.z, S.to[0] + O.x, S.to[1] + O.y, S.to[2] + O.z, S.fov]; }
    outside6() {
        this.makes_(1e9); const C = this.P6, S = this.room, O = this.u.obj.localToWorld(_a.copy(this.u.view.position)); C.obj.visible = true; C.takes(this.R.folk); this.S6 = sill(C, { wide: this.wide, hears: n => this.hears6(n) }); this.V.obj.visible = false; this.inside(false); this.cut("card");
        this.sun0 = { p: S.sun.position.clone(), t: S.sun.target.position.clone() }; S.sun.target.position.copy(O); S.sun.position.copy(O).addScaledVector(C.sun, 9); S.sun.color.set("#ffb45c"); S.sun.intensity = this.low ? 3.8 : 5.4; S.hemi.color.set(this.low ? "#d8a0b4" : "#ffc89a"); S.hemi.groundColor.set("#8a5a78"); S.hemi.intensity = this.low ? 0.95 : 1.9; if (S.key) S.key.color.set("#ffd0a0"); this.w_ = this.e_ = undefined;
        // (behind her it's the lit room: without this her face is brown. It's the lamp behind the door of the house, which nobody sees from out here: no new light, so nothing's built anew)
        const q = S.three && S.three[1], h = C.her.obj; if (q) { this.rim0 = { p: q.position.clone(), c: q.color.clone(), i: q.intensity, d: q.distance }; const E = new V3(...C.shot.eye).add(O); h.updateWorldMatrix(true, true); h.localToWorld(q.position.set(0, RIM.y, 0)); E.sub(q.position).setLength(RIM.away); this.u.obj.worldToLocal(q.position.add(E)); q.color.set("#ffd9a0"); q.intensity = RIM.i; q.distance = RIM.d; }
    }
    /** what one hears out there */
    hears6(n) { this.said_.push(n); this.E.hears(n); if (n === "window") rumble(0.3, 0.2, 60); if (n === "grating") rumble(0.25, 0.2, 40); if (n === "tomato") rumble(0.15, 0.1, 25); if (n === "blind") rumble(0.4, 0.2, 60); }
    /** the lens is at the table again. again: for one more time (trial page) */
    in6(again) { this.done6 = false; this.cut("cord"); this.V.obj.visible = true; if (this.sun0) this.home6(again); else if (again && !this.P6 && !this.making) this.home6_(); this.inside(true); this.k6 = 0; this.k7 = undefined; this.room.scene.userData.vignette = true; if (this.R) this.R.out(0).party(-1); this.D.out(0); this.D.party = this.called = false; }
    /** once it's lasted: the table, the cord round its nail, the light as it was. The bell rings. Then it rings again */
    after6(dt) { this.ended += dt; const t = this.ended; this.R.party(-1); for (const [i, s] of [1.7, 4.3].entries()) if (t > s && this.rang === i) { this.rang++; this.K.ring(); this.E.bell(); this.said_.push("bell"); } if (t > 5.8 && !this.done6) { this.done6 = true; if (this.o.end) this.o.end(); } }
    /** back in the room */
    home6(again) { const S = this.room; { const q = S.three && S.three[1], r = this.rim0; if (q && r) { q.position.copy(r.p); q.color.copy(r.c); q.intensity = r.i; q.distance = r.d; } this.rim0 = null; } S.sun.position.copy(this.sun0.p); S.sun.target.position.copy(this.sun0.t); this.sun0 = null; this.w_ = this.e_ = undefined; this.golds(this.out); this.P6.dispose(); this.P6 = this.S6 = null; if (again) this.home6_(); }
    home6_() { this.making = (function* () { const C = this.P6 = yield* carding({ wide: this.wide, low: this.low }); C.obj.visible = false; this.u.view.add(C.obj); }).call(this); }
    /** nothing of the room's drawn any more once one's out of it */
    inside(on) { if (this.in_ === on) return; this.in_ = on; for (const o of this.u.obj.children) if (o !== this.u.view && !o.isLight) o.visible = on; this.G.visible = this.hand_.g.visible = on; }
    top6(dt) {
        const C = this.C; if (!C.tied) { if (this.shot !== "cord" || this.ended !== undefined) { this.in6(true); this.ended = undefined; } if (this.R) this.R.party(-1); else this.r0.shine(); if (this.t > 0.8) this.makes_(5); return; }
        if (this.ended !== undefined) return this.after6(dt); const t = this.since, k = this.k6 = soft((t - TOP6.leaves) / TOP6.flies); if (this.shot !== "fly" && this.shot !== "card") this.cut("fly"); if (k > 0.05 && !this.R) while (!this.R) this.makes_(0); if (this.R && k !== this.k7) { this.k7 = k; this.room.scene.userData.vignette = k < 0.5; this.R.out(cl((k - 0.30) / 0.45)); this.D.out(cl((k - 0.30) / 0.60)); } this.inside(k < 0.625); const p = t - TOP6.door; this.D.party = p > 0; if (this.shot === "card") { this.S6.update(dt, { x: input.moveX || 0, y: input.moveY || 0, press: this.pressed }); if (this.S6.over) { this.in6(false); this.ended = this.rang = 0; this.done6 = false; return; } this.P6.folk(p).update(dt); return; } this.makes_(5); if (!this.R) { this.r0.shine(); return; } if (p > TOP6.card) { this.card0 = t; this.outside6(); this.P6.folk(p).update(dt); return; } this.R.party(p); if (p > TOP6.calls && !this.called) { this.called = true; void this.say("leaveit6"); }
    }
    // ── the light: the table at once, the street half a second later
    light(dt) {
        const C = this.C, Q = this.past; Q.push([this.t, C.p]); while (Q.length > 1 && Q[1][0] <= this.t - HALF) Q.shift(); this.out += cl(Q[0][1] - this.out, -1.3 * dt, 1.3 * dt); if (this.lit_ === undefined || Math.abs(this.out - this.lit_) > 0.0005) { this.lit_ = this.out; this.V.hour(hourAt(this.out)); this.V.mat.color.multiply(_col.setRGB(1 + 0.22 * at(this.out), 1 + 0.04 * at(this.out), 1 - 0.16 * at(this.out))); this.D.sets(this.out); if (!this.low) for (const n of ["Shine", "LampShine"]) { const o = this.V.obj.getObjectByName(n); if (o) o.material.color.multiplyScalar(1 + 1.3 * at(this.out)); }          /* (at seven there's so much light that on a strong phone the windows would go dull) */ } this.golds(this.out); this.T.sets(C.p);
        const d = LIFTS[this.wide ? "wide" : "up"] - SINKS * C.p, [x, y, z] = this.at0, s = Math.sin(0.05 * this.swing) * (HIGH - y); this.lamp.position.set(s, d, 0); const a = this.room.three && this.room.three[0]; if (a) a.position.set(x + s, y - 0.1 + d, z);
    }
    /** the room at p: noon; toward seven the light gets lower and golden; AT seven, and only there, everything's gold and the shade is blue; and then it's evening */
    golds(p) {
        const S = this.room, w = 0.45 * cl(p) ** 2 * (1 - cl((p - 1) / 0.3)) + 0.55 * at(p), e = cl((p - 1.05) / 0.3); if (!this.noon) this.noon = { s: S.sun.color.clone(), i: S.sun.intensity, h: S.hemi.color.clone(), g: S.hemi.groundColor.clone(), j: S.hemi.intensity, k: S.key && S.key.color.clone() }; if (Math.abs(w - (this.w_ ?? 9)) + Math.abs(e - (this.e_ ?? 9)) < 1e-3) return; this.w_ = w; this.e_ = e; const N = this.noon;
        S.sun.color.copy(N.s).lerp(_col.set("#ff8a1e"), w * 0.92).lerp(_col.set("#7a6cc0"), e * 0.6); S.sun.intensity = N.i * (1 + 0.55 * w - 0.45 * e); if (N.k) S.key.color.copy(N.k).lerp(_col.set("#ff9a4a"), w * 0.85).lerp(_col.set("#8a80c8"), e * 0.6); S.hemi.color.copy(N.h).lerp(_col.set("#e08a94"), w * 0.85).lerp(_col.set("#6a6ab0"), e * 0.7); S.hemi.groundColor.copy(N.g).lerp(_col.set("#5a3a78"), w * 0.7); S.hemi.intensity = N.j * (1 - 0.22 * w - 0.30 * e);
    }
    /** her hand: on the end of the cord while anybody pulls it; otherwise near by */
    poses(dt) {
        const C = this.C, on = !C.tied && (C.held || C.glide || C.own || C.goal || this.sticks); this.endAt(_c); if (on) _c.y -= 0.028; else _c.set(this.x + (this.wide ? 0.26 : 0.13), Math.min(_c.y - 0.10, 0.86), this.z + 0.14); this.hold_ = on ? Math.min(1, (this.hold_ || 0) + dt * 6) : 0; this.tip.lerp(_c, Math.max(this.hold_ ** 2, tau(dt, on ? 24 : 4.5)));          /* (once she has it she has it: her hand's exactly where the end of the cord is) */ const g = this.hand_.grip, w = on ? 1 : 0; g.g = lerp(g.g, 0.35 + 0.30 * w, tau(dt, 12)); g.ix = lerp(g.ix, 0.25 + 0.38 * w, tau(dt, 12)); g.th = lerp(g.th, 0.40 + 0.36 * w, tau(dt, 12));
        const f = _d.set(-0.72, 0.42, -0.40).normalize(), palm = _f.set(-0.30, -0.35, -0.85); palm.addScaledVector(f, -palm.dot(f)).normalize(); this.hand_.put(this.tip, f, palm, _g.set(0.60, -0.62, 0.42).normalize(), _h.set(0.45, -0.55, 0.70).normalize(), dt);
    }
    every(dt, use) {
        const C = this.C, x = input.moveX || 0, y = input.moveY || 0; if (this.again) { this.again = false; C.back(); this.said_.length = 0; } this.sticks = !C.tied && Math.hypot(x, y) > 0.25 && !given(); if (!given()) C.stick(x, y, dt); else C.rest = false; this.pressed = use && C.tied; if (use) { if (C.tied) { if (this.done6 && !this.o.end) this.again = true; } else C.flick("press"); } C.update(dt, given()); works(C.p + C.turns + (this.S6 ? this.S6.k : 0), 0.03); this.since = (this.since || 0) + dt; if (C.tied) { this.E.at(this.since, dt, this.ended !== undefined ? 1 : 0); if (this.R) this.R.folk.blows = this.E.blows(this.since); } else this.E.quiet();
        const a = Math.abs(C.moving); this.loud += ((C.tied ? cl(1 - this.since / 3) * 0.7 : C.inIt ? 0.85 : cl(a * 3) * 0.8 + (C.held ? 0.18 : 0)) - this.loud) * tau(dt, C.inIt ? 6 : 3.5); this.H.at(C.inIt ? 0 : cl(Math.abs(C.p - 1) / 0.8, 0.005), this.loud); this.sv += (-this.swing * 38 - this.sv * 2.2) * dt; this.swing += this.sv * dt; this.wob = C.inIt ? 0 : cl(a * 1.4) * Math.sin(this.t * 34);
        this.light(dt); this.top6(dt); this.K.update(dt); this.D.update(dt); this.V.update(dt); { const below = this.k6 >= 0.985 && C.tied; for (const n of ["Bubbe", "ClockShop", "BowShadow", "BigGlass", "BigCars", "Shine", "Street"]) { const o = this.V.obj.getObjectByName(n); if (o && (below || this.below)) o.visible = !below; } this.below = below; }          /* (outside, the street's far below the picture) */ this.B.update(dt); this.X.update(dt); this.u.update(dt); this.draws(); this.poses(dt); const q = this.next(); this.spot = q && this.hand2.copy(q);
    }
    away() { this.unhand(); this.H.free(); this.E.stop(); this.hand_.free(); this.K.dispose(); if (this.making && !this.R) while (!this.R) this.makes_(0); this.P6 && this.P6.dispose(); (this.R || this.r0).dispose(); this.D.dispose(); this.T.dispose(); this.X.dispose(); this.G.removeFromParent(); this.fringe.removeFromParent(); this.mine.forEach(o => o.dispose()); this.B.dispose(); this.V.dispose(); this.u.dispose(); this.room.dispose(); }
}
/** how much it's exactly seven: a hand's width farther up or down there's next to nothing left of it */
const at = p => Math.exp(-(((p - 1) / 0.13) ** 2)), _col = new THREE.Color();
const [_a, _b, _c, _d, _e, _f, _g, _h] = Array.from({ length: 8 }, () => new V3());
Seven.prototype.px = Indoors.prototype.px; Seven.prototype.ray = Indoors.prototype.ray;
