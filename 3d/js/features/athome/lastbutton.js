// features/athome/lastbutton.js — 5.6 THE LAST BUTTON (season 2, chapter 5; docs/next/home/downthehall.md): storymode.html?storymode=1&athome=lastbutton (&pic=lift | landing)
// Half past eight. Out of the oven comes a kugel, from in there one sees her; on the stove stand four pots, all of them alike. A dish towel over it, and to the elevator. Over the three small buttons there's a fourth: it has always been there and always been lit, and years ago somebody stuck a paper slice of cake beside it. ✋
// "I just wanted to say…", before the doors have quite opened. A door that stands open, wedged with a slipper, and a coat stand bent double under coats. She goes there with her kugel. Then smallstreet.js.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import * as PP from "../fivemin/people.js";
import * as X from "../fivemin/sound.js";
import { kugel, needUpstairs } from "../fivemin/upstairs.js";
import { Bag } from "../fivemin/guests.js";
import { pot } from "./imaspot.js";
import { towel } from "./dishtowel.js";
import { pic } from "./front.js";
import { Ride, AT } from "./ride.js";
import { Scene, V3, PI, cl, lerp, soft, wrap, tau } from "./walkin.js";
import * as talk from "../fivemin/talk.js";
import "./halllines.js";
X.LOOPS["kitchen-far"] = 12; X.NEEDS.homelast = ["motor", "shutter-pull", "bulb-click", "lobby-air", "ding", "foil", "towel", "sleeve", "stove", "dish-give", "kitchen-far", "step-lulu"];
export const need = () => Promise.all([PP.ready("lulu"), needUpstairs("lulu"), X.load("homelast")]);
export const open = async (o = {}) => { await need(); return new LastButton(o); };
/** Seconds: looking into the oven · with it in her hands · the pots, before the towel · after it · how long one sees her in the elevator · up · her line, then the doors */
export const T = { oven: 1.3, out: 0.9, pots: 1.1, after: 1.4, starts: 1.0, up: 2.4, line: 0.55, there: 2.2 };
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
/** both hands under the pan (smalltable.js holds it the same way) */
const ARM = s => ({ h: [s * 0.135, 0.80, 0.262], e: [s, -0.7, -0.35], f: [-s * 0.55, 0.0, 0.85], p: [-s * 0.35, 0.93, 0], g: 0.25 }), PAN = [0, 0.805, 0.285];
export class LastButton extends Scene {
    constructor(o) {
        super(o); this.M = X.mouth(); this.loud = 0; this.hz = 700; const f = this.her = PP.lulu({}); f.wear({ bag: false, shades: false }); this.folk.push({ key: "lulu", f, tick() { } }); const D = f.def.poses, A = { L: ARM(1), R: ARM(-1) };
        f.def = { ...f.def, poses: { ...D, carry: { ...D.stand, chest: [-0.03, 0, 0], ...A }, carryWalk: { ...D.walk, ...A } } }; const bend = f.bend || (() => { }); f.bend = S => { bend(S); this.bends(S); };
        this.L = { x: 0, z: 1, h: PI, to: PI, v: 0, way: [] }; this.pan = new Kugel_(this); this.kitchen(); this.landing(); const taps = e => this.ride.tap(e); window.addEventListener("pointerdown", taps); this.unhand = () => window.removeEventListener("pointerdown", taps); this.go(() => this.plays());
    }
    /** her hands somewhere else than under the pan. at: { l, r: a point of the set, wl, wr: how much } · low: how far she's bent down */
    bends(S) { const a = this.at, u = this.high || 0; if (u && S.L.h && S.R.h) for (const H of [S.L, S.R]) H.h = [H.h[0], H.h[1] + u, H.h[2]]; if (a) for (const [n, s] of [["l", 1], ["r", -1]]) { const k = a["w" + n] || 0; if (k < 0.001) continue; const t = this.her.obj.worldToLocal(a[n].clone()), H = S[s > 0 ? "L" : "R"], to = { h: [t.x + s * 0.03, t.y, t.z - 0.10], e: [s, -0.5, -0.3], f: [-s * 0.25, -0.1, 0.95], p: [-s * 0.5, 0.75, 0] }; for (const q of ["h", "e", "f", "p"]) H[q] = (H[q] || to[q]).map((x, i) => lerp(x, to[q][i], k)); H.g = 0.3; H.free = false; } if (this.low) { const k = this.low; S.hips[1] -= 0.30 * k; S.hips[2] -= 0.12 * k; S.spine[0] += 0.42 * k; S.chest[0] += 0.18 * k; S.head[0] -= 0.42 * k; } }
    // ── her kitchen, seen from where its stove stands ──
    kitchen() {
        const s = this.cook = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#1c1512" }), own = x => { s.own(x); return x; }, b = new Bag(); s.keyLevel = 0; s.hemi.color.set("#ffe7c8"); s.hemi.groundColor.set("#9a7a5c"); s.hemi.intensity = 1.25; s.sun.intensity = 1.1; s.sun.color.set("#ffd9a4");
        b.box(6, 3, 0.06, "#e9d9bd", 0, 1.5, 3.0).box(6, 0.02, 4.6, "#a9764c", 0, -0.01, 1.2).box(6, 0.12, 0.09, "#cdb791", 0, 0.06, 2.95); for (const g of [-1, 1]) b.box(0.06, 3, 5, "#dfcdae", g * 2.75, 1.5, 1.0); b.box(1.9, 0.90, 0.55, "#c9b894", 1.55, 0.45, 2.68).box(1.96, 0.045, 0.62, "#9a6a44", 1.55, 0.92, 2.66); for (const x of [0.95, 1.55, 2.15]) b.box(0.52, 0.62, 0.02, "#b9a77f", x, 0.48, 2.40).ball(0.018, 0.018, 0.018, "#a8854a", x + 0.18, 0.66, 2.385, 8); b.box(1.9, 0.62, 0.32, "#c9b894", 1.55, 1.92, 2.80); b.box(0.78, 1.72, 0.62, "#e6e9e4", -1.55, 0.86, 2.62).box(0.04, 0.5, 0.04, "#a9b0b2", -1.22, 1.22, 2.29).box(0.76, 0.012, 0.02, "#b7bfc0", -1.55, 0.92, 2.305);
        b.cyl(0.075, 0.062, 0.15, "#5b86a8", 1.05, 1.02, 2.62, 0, 0, 0, 16).cyl(0.06, 0.055, 0.11, "#c65a63", 1.75, 1.0, 2.66, 0, 0, 0, 16); const m = b.done("Kitchen"); own(m.geometry); m.receiveShadow = true; m.castShadow = false; s.add(m);
        // (the clock: half past eight)
        const c = new THREE.Mesh(own(new THREE.CircleGeometry(0.17, 40)), own(new THREE.MeshStandardMaterial({ roughness: 0.7, map: own(pic(256, 256, (x, w) => { const r = w / 2; x.fillStyle = "#5b86a8"; x.fillRect(0, 0, w, w); x.fillStyle = "#fbf5e6"; x.beginPath(); x.arc(r, r, r * 0.86, 0, 7); x.fill(); x.strokeStyle = "#3b332c"; x.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i * PI / 6; x.lineWidth = i % 3 ? 4 : 8; x.beginPath(); x.moveTo(r + Math.sin(a) * r * 0.70, r - Math.cos(a) * r * 0.70); x.lineTo(r + Math.sin(a) * r * 0.79, r - Math.cos(a) * r * 0.79); x.stroke(); } for (const [a, l, q] of [[8.5 / 12 * 2 * PI, 0.42, 13], [PI, 0.66, 9]]) { x.lineWidth = q; x.beginPath(); x.moveTo(r, r); x.lineTo(r + Math.sin(a) * r * l, r - Math.cos(a) * r * l); x.stroke(); } })) }))); c.rotation.y = PI; c.position.set(0.34, 1.98, 2.955); s.add(c); this.clock = c;
        // the stove from behind, and on it four pots: they're all the same
        const st = new Bag(); st.box(0.92, 0.88, 0.62, "#e9e6dc", 0, 0.44, 0).box(0.94, 0.025, 0.64, "#3a3734", 0, 0.892, 0); for (const x of [-0.22, 0.22]) for (const z of [-0.155, 0.155]) st.cyl(0.10, 0.10, 0.014, "#1f1d1c", x, 0.910, z, 0, 0, 0, 20); this.stove = new THREE.Group(); const sm = st.done("StoveTop"); own(sm.geometry); sm.receiveShadow = true; this.stove.add(sm); s.add(this.stove);
        for (const [x, z, r] of [[-0.22, -0.155, 0.2], [0.22, -0.155, -0.15], [-0.22, 0.155, -0.2], [0.22, 0.155, 0.1]]) { const p = pot(own); p.position.set(x, 0.917, z); p.rotation.y = r; this.stove.add(p); }
        // the oven from inside: one looks out through its mouth, past the rack and the rails, over the open door; the coil under its roof still glows
        const ov = this.oven = new THREE.Group(), d = new Bag(), iron = "#5a4334", rail = "#8d7a68", white = "#efe9dc", Z0 = -1.15, Z1 = 0.34, zm = (Z0 + Z1) / 2, zl = Z1 - Z0; for (const g of [-1, 1]) { d.box(0.05, 1.00, zl, iron, g * 0.415, 0.60, zm).box(0.24, 1.36, 0.05, white, g * 0.545, 0.60, Z1 + 0.02).box(0.05, 0.98, 0.05, "#2b2320", g * 0.410, 0.60, Z1 + 0.03); for (const y of [0.36, 0.56, 0.76]) d.box(0.022, 0.016, zl - 0.06, rail, g * 0.382, y, zm); }
        d.box(0.88, 0.05, zl, iron, 0, 0.12, zm).box(0.88, 0.05, zl, iron, 0, 1.08, zm).box(1.33, 0.24, 0.05, white, 0, 1.21, Z1 + 0.02).box(0.88, 0.05, 0.05, "#2b2320", 0, 1.08, Z1 + 0.03); for (let i = 0; i < 9; i++) d.cyl(0.006, 0.006, zl - 0.10, "#b9aa98", -0.32 + i * 0.08, 0.375, zm, PI / 2, 0, 0, 6); for (const z of [Z0 + 0.10, -0.35, Z1 - 0.03]) d.cyl(0.009, 0.009, 0.78, "#b9aa98", 0, 0.370, z, 0, 0, PI / 2, 6);
        d.box(0.84, 0.05, 0.46, white, 0, 0.07, Z1 + 0.27).box(0.62, 0.006, 0.30, "#3a2d27", 0, 0.098, Z1 + 0.27); const om = d.done("OvenInside"); own(om.geometry); ov.add(om); { const c = new Bag(); for (let i = 0; i < 4; i++) c.cyl(0.011, 0.011, 0.66, "#ff8a3c", 0, 1.03, -0.62 + i * 0.22, 0, 0, PI / 2, 8); for (let i = 0; i < 3; i++) c.cyl(0.011, 0.011, 0.22, "#ff8a3c", (i % 2 ? -1 : 1) * 0.33, 1.03, -0.51 + i * 0.22, PI / 2, 0, 0, 8); const m = c.done("Coil"); own(m.geometry); m.material = own(new THREE.MeshBasicMaterial({ color: "#ff8f45" })); ov.add(m); } s.add(ov);
        this.glow = new THREE.PointLight("#ffa253", 2.4, 3.2, 1.0); this.glow.position.set(0, 0.93, -0.42); s.add(this.glow); this.lamp = new THREE.PointLight("#ffe2b0", 3.0, 6, 1.2); this.lamp.position.set(0.3, 2.3, 0.4); s.add(this.lamp);
        this.SHOTS.oven = { up: [0.02, 0.70, -1.02, 0.0, 0.74, 1.0, 66], wide: [0.06, 0.72, -0.86, 0.0, 0.76, 1.0, 46] }; this.SHOTS.pots = { up: [0.06, 1.90, -1.42, 0.0, 1.20, 0.55, 55], wide: [0.26, 1.86, -1.45, 0.06, 1.22, 0.6, 38] };
    }
    // ── up there: a door that stands open, a slipper, and all their coats ──
    landing() {
        const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#1c1512" }), own = x => { s.own(x); return x; }; s.keyLevel = 0; const R = this.ride = new Ride(this, own, { small: 4 }); s.add(R.obj); R.arm(this.her);
        // (a slice of cake out of paper, taped up beside it, years ago)
        const cake = this.cake = new THREE.Mesh(own(new THREE.PlaneGeometry(0.135, 0.115)), own(new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.4, roughness: 0.95, map: own(pic(256, 218, (x, w, h) => { x.clearRect(0, 0, w, h); const at = L => { x.beginPath(); L.forEach(([a, c], i) => (i ? x.lineTo(a, c) : x.moveTo(a, c))); x.closePath(); }; at([[22, 92], [200, 44], [236, 82], [236, 178], [28, 190]]); x.fillStyle = "#e9d6a8"; x.fill(); x.save(); x.clip(); x.fillStyle = "#d9a9a0"; at([[0, 98], [200, 30], [260, 84], [260, 100], [0, 112]]); x.fill(); x.fillStyle = "#c98b86"; x.fillRect(0, 136, 256, 13); x.strokeStyle = "rgba(120,86,50,.35)"; x.lineWidth = 3; x.beginPath(); x.moveTo(120, 40); x.lineTo(132, 200); x.stroke(); x.restore(); x.fillStyle = "#b5524f"; x.beginPath(); x.arc(172, 52, 15, 0, 7); x.fill(); x.fillStyle = "rgba(222,205,150,.95)"; x.save(); x.translate(40, 88); x.rotate(-0.6); x.fillRect(-30, -11, 60, 22); x.restore(); x.save(); x.translate(222, 178); x.rotate(-0.5); x.fillRect(-28, -11, 56, 22); x.restore(); })) }))); cake.rotation.z = -0.07; R.buttons.g.add(cake);
        const b = new Bag(), wall = "#f2d3a4", trim = "#efe3cb", Z = 0.55, a = -0.62, c = 0.40, H = 2.12; b.box(4.4, 0.02, 2.6, "#b98f66", 0, -0.012, 1.7).box(1.6, 0.006, 1.7, "#8c4a44", -0.10, 0.003, 1.75); b.box(2.2 + a, 2.9, 0.10, wall, (a - 2.2) / 2, 1.45, Z).box(2.2 - c, 2.9, 0.10, wall, (c + 2.2) / 2, 1.45, Z).box(c - a, 2.9 - H, 0.10, wall, (a + c) / 2, (H + 2.9) / 2, Z); for (const g of [-1, 1]) b.box(0.06, 2.9, 2.5, wall, g * 1.75, 1.45, 1.75); b.box(3.6, 0.06, 2.6, "#e8d2ab", 0, 2.88, 1.75); for (const x of [a, c]) b.box(0.10, H + 0.04, 0.16, trim, x, H / 2, Z); b.box(c - a + 0.2, 0.10, 0.16, trim, (a + c) / 2, H + 0.03, Z);
        // behind it: a little of a room that's warm and dim, light from the left (the kitchen)
        b.box(3.2, 0.02, 2.4, "#9a6a44", 0, -0.012, -0.7).box(3.4, 2.9, 0.06, "#c98f5c", 0, 1.45, -1.9).box(0.06, 2.9, 2.4, "#b87d4e", 1.3, 1.45, -0.7); b.box(0.5, 0.62, 0.05, "#6b4a35", 0.02, 1.55, -1.86).box(0.40, 0.52, 0.05, "#e0b878", 0.02, 1.55, -1.85); { /* (the leaf, on its hinges at the right, open into the room) */ const w = c - a - 0.05, o = 0.48; b.box(0.045, H - 0.02, w, "#7f9c90", c - 0.06 - Math.sin(o) * w / 2, H / 2, Z - 0.07 - Math.cos(o) * w / 2, 0, o, 0).ball(0.032, 0.032, 0.032, "#a8854a", c - 0.10 - Math.sin(o) * w * 0.90, 1.02, Z - 0.05 - Math.cos(o) * w * 0.90, 10); }
        const m = b.done("Landing"); own(m.geometry); m.receiveShadow = true; m.castShadow = false; s.add(m); const bit = new THREE.Mesh(own(new THREE.PlaneGeometry(1.0, 2.0)), own(new THREE.MeshBasicMaterial({ color: "#ffd08a", transparent: true, opacity: 0.30, depthWrite: false }))); bit.position.set(-1.0, 1.0, -1.2); bit.rotation.y = 0.9; s.add(bit);
        // the slipper under the door
        { const q = new Bag(), x = -0.02, z = 0.13; q.ball(0.062, 0.030, 0.125, "#5b86a8", 0, 0.030, 0, 14).ball(0.058, 0.040, 0.070, "#6f9abb", 0, 0.044, 0.050, 14).ball(0.040, 0.020, 0.052, "#33506a", 0, 0.052, -0.030, 12).ball(0.024, 0.024, 0.024, "#f4efe6", 0, 0.088, 0.066, 10); const l = this.slip = q.done("Slipper"); own(l.geometry); l.position.set(x, 0, z); l.rotation.y = 0.9; l.scale.setScalar(1.25); l.castShadow = true; s.add(l); }
        // the coat stand: bent double
        { const q = new Bag(), W = "#6b4630", P = [[1.06, 0.04], [1.04, 0.55], [0.98, 1.05], [0.80, 1.42], [0.56, 1.52], [0.40, 1.36]], z = 1.10; for (let i = 0; i < P.length - 1; i++) q.rod([P[i][0], P[i][1], z], [P[i + 1][0], P[i + 1][1], z], 0.024 - 0.002 * i, W, 9); for (let i = 0; i < 4; i++) { const g = i * PI / 2 + 0.4; q.rod([1.06, 0.12, z], [1.06 + Math.cos(g) * 0.22, 0.02, z + Math.sin(g) * 0.22], 0.016, W, 7); }
            const coats = [["#7f94a4", 0.92, 1.36, 0.16, 0.86, 0.20], ["#c0a067", 0.74, 1.46, -0.15, 0.96, -0.12], ["#94606a", 0.60, 1.54, 0.13, 1.02, 0.10], ["#5d7a5f", 0.44, 1.42, -0.06, 0.95, -0.18], ["#8d6b4c", 0.84, 1.40, -0.20, 0.90, 0.08], ["#6c5b86", 0.52, 1.50, 0.02, 0.88, 0.05]]; coats.forEach(([k, x, y, dz, l, r], i) => { q.cyl(0.075, 0.185, l * 0.86, k, x + r * 0.3, y - l * 0.46, z + dz, 0, i, r * 0.6, 14); q.ball(0.115, 0.060, 0.085, k, x, y - 0.04, z + dz, 12); for (const g of [-1, 1]) q.rod([x + g * 0.10, y - 0.07, z + dz], [x + g * 0.19 + r * 0.3, y - l * 0.62, z + dz + 0.03], 0.043, k, 8); }); q.rod([0.36, 1.40, z + 0.02], [0.30, 0.78, z + 0.05], 0.040, "#c65a63", 8).cyl(0.09, 0.105, 0.09, "#4b4a52", 0.66, 1.60, z, 0, 0, 0.25, 16).cyl(0.16, 0.16, 0.014, "#4b4a52", 0.65, 1.555, z, 0, 0, 0.25, 18);
            const l = q.done("CoatStand"); own(l.geometry); l.castShadow = true; s.add(l); }
        this.near = new THREE.PointLight("#ffca86", 3.4, 6, 1.2); this.near.position.set(-0.4, 2.2, 1.7); this.far = new THREE.PointLight("#ffb765", 2.6, 4.5, 1.2); this.far.position.set(-0.7, 1.5, -0.7); s.add(this.near, this.far); s.hemi.color.set("#ffe2bc"); s.hemi.intensity = 0.85; s.sun.intensity = 0.7;
        this.SHOTS.there = { up: [-1.10, 1.74, 2.78, 0.12, 0.98, 0.6, 62], wide: [-1.20, 1.62, 2.80, 0.22, 1.02, 0.6, 50] }; this.SHOTS.face = { up: [-0.40, 1.46, -0.72, -0.12, 1.16, 1.28, 48], wide: [-0.40, 1.46, -0.66, -0.02, 1.25, 1.28, 38] };
    }
    /** (over the button, not on it: that it's lit is what one's meant to see) */
    hand(where, most) { return super.hand(() => { const p = where().clone(); p.y += 0.135; return p; }, most); }
    async plays() {
        const f = this.her, L = this.L, P = this.pan, M = this.M, jump = Q.get("pic"); P.towel.lay(0); if (jump) P.towel.lay(1);
        if (!jump) {
            // out of the oven
            this.use(this.cook, null); this.cook.add(f.obj); this.stove.visible = false; f.pose("stand", 0); f.feel({ smile: 0.35 }); Object.assign(L, { x: 0, z: 1.02, h: PI, to: PI }); this.low = 1; P.held = false; P.obj.position.set(0, 0.385, 0.10); this.cook.add(P.obj, P.towel.obj); P.towel.obj.visible = false; this.at = { l: new V3(), r: new V3(), wl: 0, wr: 0 }; this.cut("oven"); f.look(P.obj); await this.wait(T.oven);
            const on = () => { for (const [n, s] of [["l", 1], ["r", -1]]) this.at[n].copy(P.obj.position).add(new V3(-s * 0.155, 0.035, 0.02)); }; await this.Z.over(0.6, k => { on(); this.at.wl = this.at.wr = soft(k); }); M.play("sleeve", { vol: 0.35 }); const a = P.obj.position.clone(), b = new V3(0, 0.62, 0.74); await this.Z.over(T.out, k => { P.obj.position.lerpVectors(a, b, soft(k)); on(); }); f.feel({ smile: 0.7, glad: 0.4 });
            // the pots; the towel
            this.at = null; this.low = 0; P.held = true; f.pose("carry", 0); this.stove.visible = true; this.oven.visible = false; this.high = 0.17; this.glow.intensity = 0; L.z = 0.98; const t = P.towel.obj, c = new V3(-0.34, 0.905, 0.26); t.visible = true; t.position.copy(c); this.cut("pots"); f.look(null); await this.wait(T.pots);
            f.look(t); this.at = { l: new V3(), r: c.clone(), wl: 0, wr: 0 }; await this.Z.over(0.45, k => { this.at.r.copy(c).setY(c.y + 0.03); this.at.wr = soft(k); }); M.play("towel", { vol: 0.5 }); await this.Z.over(0.8, k => { const q = P.at(); t.position.lerpVectors(c, q, soft(k)); t.position.y += 0.16 * Math.sin(PI * k); P.towel.lay(soft((k - 0.35) / 0.65)); this.at.r.copy(t.position).add(new V3(-0.06, 0.13 * soft(k) + 0.03, 0.04)); }); P.covers = true; await this.Z.over(0.4, k => { this.at.wr = 1 - soft(k); }); this.at = null; f.look(null); f.feel({ smile: 0.8, glad: 0.5 }); await this.wait(T.after);
        } else { P.held = P.covers = true; this.glow.intensity = 0; }
        // the elevator: the fourth one
        this.high = 0;         const R = this.ride; this.room.add(f.obj, P.obj, P.towel.obj); this.use(this.room, null); Object.assign(L, { x: AT.cab[0], z: AT.cab[1], h: AT.cab[2], to: AT.cab[2] }); f.pose("carry", 0); R.lights(true, this.near, this.far);
        if (jump !== "landing") { await R.starts({ p: f }, T.starts); f.feel({ smile: 0.5, glad: 0.3 }); await this.wait(T.up); }
        // "I just wanted to say…"
        R.arrives(); f.look(null); await this.wait(0.5); this.say("itsme5"); await this.wait(T.line); R.lights(false); this.loud = 0.55; this.hz = 1500; await R.doors(1); await this.when(() => !this.speaks(), 4); await this.wait(0.7); f.feel({ smile: 0.2 });
        this.cut("there"); await this.walks([[-0.12, 2.6], [-0.10, 1.28]], 0.95); this.loud = 0.8; this.hz = 2300; f.look(new V3(-0.7, 1.3, -1.2)); await this.wait(0.5); this.cut("face"); f.feel({ smile: 0.6, glad: 0.4 }); await this.wait(T.there); this.done = true; if (this.o.then) this.o.then(this);
    }
    speaks() { return !!talk.speaking(); }
    async walks(way, v) { const L = this.L; L.way = way.map(q => [...q]); L.top = v; this.her.pose("carryWalk", 0.3); await this.when(() => !L.way.length, 9); this.her.pose("carry", 0.35); }
    every(dt) {
        if (this.clock) { const w = innerWidth >= innerHeight; this.clock.position.set(w ? -0.92 : 0.34, w ? 1.76 : 1.98, 2.955); }
        const L = this.L, f = this.her, q = L.way[0]; L.v = 0; if (q) { const dx = q[0] - L.x, dz = q[1] - L.z, d = Math.hypot(dx, dz), s = Math.min(d, L.top * dt); if (d > 1e-3) { L.x += dx / d * s; L.z += dz / d * s; L.to = Math.atan2(dx, dz); } L.v = L.top; if (d < 0.05) L.way.shift(); this.sd = (this.sd || 0) + s; if (this.sd > 0.62) { this.sd = 0; this.M.play("step-lulu", { vol: 0.25 }); } }
        L.h += wrap(L.to - L.h) * tau(dt, 5); f.obj.position.set(L.x, 0, L.z); f.obj.rotation.y = L.h; f.update(dt, { walk: L.v, talk: talk.speaking() === "lulu" }); this.pan.tick(); const on = this.set === this.room; if (on) this.ride.tick(dt); if (on && this.cake) { const o = this.ride.one.o.position; this.cake.position.set(o.x + 0.165, o.y + 0.004, 0.012); }
        const M = this.M, h = this.ride.hum || 0; M.to("motor", 0.30 * h, { rate: 0.72 + 0.28 * h, hz: 700, tc: 0.2 }); M.to("lobby-air", on ? 0.7 : 0, { hz: 900, tc: 0.6 }); M.to("stove", on ? 0 : 0.25, { tc: 0.4 }); M.to("kitchen-far", this.loud, { tc: 0.5, pan: -0.3, hz: this.hz }); M.tick();
    }
    away() { this.unhand(); this.M.stop(0.5); X.free("homelast"); for (const x of this.pan.mine) if (x.dispose) x.dispose(); this.cook.dispose(); this.room.dispose(); }
}
/** straight out of the oven: smooth, golden, browner toward the rim, with a few darker spots */
function golden(own) {
    const n = 40, P = [[0.0005, 0.100], [0.030, 0.0995], [0.060, 0.098], [0.090, 0.0945], [0.115, 0.088], [0.134, 0.079], [0.145, 0.069], [0.149, 0.058]], g = own(new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)).reverse(), n)), q = g.attributes.position, c = [], C = new THREE.Color(), a = new THREE.Color("#EDB04C"), b = new THREE.Color("#A9602A");
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z) / 0.149, k = cl(r ** 3 * 0.85 + 0.20 * Math.sin(x * 61 + 2 * Math.sin(z * 43)) * Math.sin(z * 57 + 1) * (0.4 + r)); C.copy(a).lerp(b, k); c.push(C.r, C.g, C.b); q.setY(i, q.getY(i) + 0.0012 * Math.sin(x * 70) * Math.sin(z * 64)); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide }))); m.name = "Golden"; m.castShadow = m.receiveShadow = true; return m;
}
/** the pan and its towel: where her hands are, as long as it's held */
class Kugel_ {
    constructor(S) { this.S = S; const mine = []; this.k = kugel(mine); this.obj = this.k.obj; const own = x => { mine.push(x); return x; }; this.towel = towel(own); this.mine = mine; this.k.foil.visible = false; this.obj.add(this.gold = golden(own)); }
    at() { const o = this.S.her.obj; return o.localToWorld(new V3(PAN[0], PAN[1] + (this.S.high || 0), PAN[2])); }
    tick() { if (this.held) { this.obj.position.copy(this.at()); this.obj.rotation.y = this.S.L.h; } this.gold.visible = !this.covers; if (this.covers) { this.towel.obj.position.copy(this.obj.position); this.towel.obj.rotation.y = this.obj.rotation.y; } }
}
