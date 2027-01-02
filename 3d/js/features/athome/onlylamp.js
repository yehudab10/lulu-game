// features/athome/onlylamp.js — 6.1 ONLY THE LAMP, the first half (chapter 6; docs/next/home/yourturn.md): storymode.html?storymode=1&athome=onlylamp (&pic=lift). Wednesday, late afternoon. On the stove stand five pots; she takes the top one down and tucks it under her arm: tonight she'll give it back. The elevator: by the panel hangs a new paper, still wet. ✋ the small one at the very top; or L, and whoever presses that sees what she has done down there (it's dark by the bells), and gets back in.
// The kitchen, the elevator and the landing are 5.6's (lastbutton.js), all of it as it was: she lives here. The room upstairs, and what happens to the lamp: lamproom.js.
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import * as X from "../fivemin/sound.js";
import { needUpstairs } from "../fivemin/upstairs.js";
import { LastButton } from "./lastbutton.js";
import { Bag } from "../fivemin/guests.js";
import { pot, TUCK, ROUND } from "./imaspot.js";
import { pic } from "./front.js";
import { AT } from "./ride.js";
import { hangs } from "./hairspoon.js";
import { V3, PI, lerp, soft } from "./walkin.js";
import "./turnlines.js";
export const need = () => Promise.all([PP.ready("lulu"), needUpstairs("lulu"), X.load("homelast")]);
export const open = async (o = {}) => { await need(); return new OnlyLamp(o); };
/** Seconds: the five pots, before her hands come · it's under her arm, and one sees that it's there · how long one sees her in the elevator before the buttons · up · before the door that stands open */
export const T6 = { pots: 1.5, tucked: 1.1, starts: 0.9, up: 1.6, there: 0.7 };
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
export class OnlyLamp extends LastButton {
    kitchen() {
        super.kitchen(); const s = this.cook, own = x => { s.own(x); return x; }; s.hemi.color.set("#ffe2b8"); s.sun.color.set("#ffc27a"); s.sun.intensity = 1.7;
        // (half past four: the sun's low, and comes in from the side)
        this.clock.visible = false; const c = this.dial = new THREE.Mesh(this.clock.geometry, own(new THREE.MeshStandardMaterial({ roughness: 0.7, map: own(pic(256, 256, (x, w) => { const r = w / 2; x.fillStyle = "#5b86a8"; x.fillRect(0, 0, w, w); x.fillStyle = "#fbf5e6"; x.beginPath(); x.arc(r, r, r * 0.86, 0, 7); x.fill(); x.strokeStyle = "#3b332c"; x.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i * PI / 6; x.lineWidth = i % 3 ? 4 : 8; x.beginPath(); x.moveTo(r + Math.sin(a) * r * 0.70, r - Math.cos(a) * r * 0.70); x.lineTo(r + Math.sin(a) * r * 0.79, r - Math.cos(a) * r * 0.79); x.stroke(); } for (const [a, l, q] of [[4.75 / 12 * 2 * PI, 0.42, 13], [1.5 * PI, 0.66, 9]]) { x.lineWidth = q; x.beginPath(); x.moveTo(r, r); x.lineTo(r + Math.sin(a) * r * l, r - Math.cos(a) * r * l); x.stroke(); } })) }))); c.rotation.y = PI; s.add(c);
        // the fifth one: on top of the other four
        const p = this.fifth = pot(own), b = new THREE.Box3().setFromObject(this.stove.children[1]); this.top5 = b.max.y; this.stove.updateMatrixWorld(true); p.position.set(0, 0.917 + (b.max.y - b.min.y) - 0.012, -0.02); p.rotation.y = 0.12; s.add(p); this.at5 = p.position.clone();
        this.SHOTS.five = { up: [0.06, 1.86, -1.50, 0.0, 1.22, 0.55, 56], wide: [0.30, 1.80, -1.55, 0.02, 1.24, 0.6, 38] };
    }
    landing() {
        super.landing(); const s = this.room, own = x => { s.own(x); return x; }, R = this.ride;
        // the paper by the panel: put up with paste a minute ago, still wet
        const m = this.paper = new THREE.Mesh(own(new THREE.PlaneGeometry(0.30, 0.40)), own(new THREE.MeshStandardMaterial({ roughness: 0.45, map: own(pic(384, 512, (x, w, h) => { x.fillStyle = "#f3ecd6"; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(120,130,150,.20)"; for (const [a, b, c, d] of [[70, 40, 74, 44], [330, 120, 50, 70], [60, 430, 80, 60], [300, 470, 90, 40]]) { x.beginPath(); x.ellipse(a, b, c, d, 0.3, 0, 7); x.fill(); } x.fillStyle = "#2c3a64"; x.textAlign = "center"; const F = '"Arial Black", Arial, sans-serif'; for (const [t, y, z] of [["EXTRA", 82, 78], ["MEETING", 152, 66]]) { x.font = `900 ${z}px ${F}`; x.fillText(t, w / 2, y); } x.fillRect(50, 178, w - 100, 7); for (const [t, y, z] of [["WEDNESDAY", 238, 46], ["8:00", 312, 78], ["ALL WELCOME", 376, 40]]) { x.font = `800 ${z}px ${F}`; x.fillText(t, w / 2, y); } x.fillStyle = "#b23a34"; x.font = `900 34px ${F}`; x.fillText("BRING A SPOON", w / 2, 446); x.strokeStyle = "rgba(44,58,100,.55)"; x.lineCap = "round"; for (const [a, b, l, q] of [[92, 84, 40, 5], [286, 154, 54, 6], [214, 314, 38, 6], [120, 448, 44, 4], [312, 240, 26, 4]]) { x.lineWidth = q; x.beginPath(); x.moveTo(a, b); x.lineTo(a, b + l); x.stroke(); } })) }))); m.rotation.z = 0.025; R.buttons.g.add(m);
    }
    /** L, down in the panel: that one works, too. (ride.js has her arm go to whichever is `one`) */
    downs() {
        const R = this.ride, c = R.buttons, tap = R.tap.bind(R), o = new THREE.Object3D(); c.g.add(o); this.L6 = { o, far: true, lamp: { emissiveIntensity: 0 }, cap: { position: { z: 0 } } }; R.tap = e => { const el = document.getElementById("scene"); if (this.shot === "panel" && this.asks && e.target === el && !this.seen) { const q = el.getBoundingClientRect(), y = new THREE.Raycaster(); y.setFromCamera(new THREE.Vector2((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2), this.set.camera); if (c.hit(y) === 0) { o.position.copy(c.b[0].h.position); c.light(0); R.one = this.L6; R.lays(); this.asks.hit = true; this.doorstep(); return; } } tap(e); };
    }
    doorstep() { return this.step6 ||= import("./doorstep.js").then(async M => { await M.needDown(); return M; }); }
    /** the lobby, the glass door, the bells: one can hardly see them. The lamp's over there, where she has pushed it, and shines on a bit of sidewalk. She gets back in */
    async lobby() {
        const f = this.her, L = this.L, p = this.fifth, R = this.ride, M = await this.doorstep(); if (this.gone) return; const C = this.C6 = new (class extends M.Down { outs() { this.H = { free() {} }; this.ima = this.street = { dispose() {} }; } })(), s = C.inside, own = x => { s.own(x); return x; }; C.L.obj.visible = false; C.cab.open(1);
        C.hall.g.traverse(q => { if (q.isMesh && q.material.isMeshBasicMaterial && !q.material.map) { q.material.transparent = true; q.material.opacity = 0.22; q.material.color.set("#1b2340"); } });
        { const b = new Bag(); b.box(9, 0.02, 7, "#26242f", 0, -0.02, 8.2).rod([0.52, 0, 5.5], [0.52, 1.05, 5.5], 0.035, "#3a3630", 8).box(0.34, 0.46, 0.05, "#5a4a30", 0.52, 1.24, 5.5); for (let i = 0; i < 8; i++) b.ball(0.016, 0.016, 0.012, "#8a7444", 0.44 + (i % 2) * 0.16, 1.09 + Math.floor(i / 2) * 0.10, 5.47, 8); b.rod([2.15, 0, 9.4], [2.15, 2.5, 9.4], 0.045, "#2e3236", 7); const m = b.done("Outside6"); own(m.geometry); m.castShadow = false; s.add(m); const dusk = new THREE.Mesh(own(new THREE.PlaneGeometry(14, 5)), own(new THREE.MeshBasicMaterial({ color: "#4c5478" }))); dusk.position.set(0, 3.45, 13); dusk.rotation.y = Math.PI; s.add(dusk); const w = own(new THREE.MeshBasicMaterial({ color: "#ffe9b0" })), l = new THREE.Mesh(own(new THREE.SphereGeometry(0.17, 18, 12)), w); l.position.set(2.15, 2.6, 9.4); s.add(l); const g = own(new THREE.CircleGeometry(1.5, 30)), pool = new THREE.Mesh(g, own(new THREE.MeshBasicMaterial({ color: "#8a6a3a" }))); pool.rotation.x = -PI / 2; pool.position.set(2.15, 0.005, 9.4); s.add(pool); }
        { const q = new THREE.PointLight("#ffd9a0", 3.2, 5.5, 1.3); q.position.set(0.25, 1.95, 0.15); s.add(q); } /* (the elevator's light, behind the lens: on her hair, and on her face when she comes back) */
        this.SHOTS.lobby6 = { up: [0.62, 1.62, 0.20, 0.20, 1.14, 4.6, 54], wide: [0.95, 1.55, 0.75, 0.62, 1.14, 4.6, 42] }; R.rides = false; s.add(f.obj, p); this.use(s, null); Object.assign(L, { x: 0.05, z: 1.5, h: 0, to: 0 }); this.cut("lobby6"); this.M.play("ding", { vol: 0.42 }); f.pose("tuckWalk", 0); L.way = [[-0.06, 3.35]]; L.top = 1.35; await this.when(() => !L.way.length, 4); f.pose("tuck", 0.3); f.look(new V3(0.52, 1.15, 5.5)); f.feel({ press: 0.6, sad: 0.35 }); await this.wait(1.9);
        f.look(null); f.pose("tuckWalk", 0.2); L.way = [[0.05, 1.7]]; await this.when(() => !L.way.length, 4); f.pose("tuck", 0); f.feel({ smile: 0.35 }); this.room.add(f.obj, p); this.use(this.room, null); C.dispose(); this.C6 = null;
    }
    /** the paper hangs beside the panel, and the cake's where it always was: by the small one at the very top */
    pastes() { const o = this.ride.small[3].o.position; const w = innerWidth >= innerHeight; this.paper.position.set(o.x + (w ? -0.265 : 0.265), o.y - (w ? 0.17 : 0.29), 0.006); /* (held upright, her head's on the left) */ this.cake.position.set(o.x + 0.165, o.y + 0.004, 0.012); }
    async plays() {
        const f = this.her, L = this.L, M = this.M, p = this.fifth, D = f.def.poses; f.wear({ bag: false, shades: true }); hangs(f, x => (this.room.own(x), x)); this.pan.held = false; this.pan.towel.obj.visible = this.pan.obj.visible = false; this.glow.intensity = 0; this.oven.visible = false; f.def = { ...f.def, poses: { ...D, tuck: { ...D.stand, L: ROUND }, tuckWalk: { ...D.walk, L: ROUND } } };
        const side = (n, s, at) => this.at[n].copy(at).add(new V3(-s * 0.150, -0.02, 0.03)), under = () => f.obj.localToWorld(new V3(...TUCK)); this.carry = () => { p.position.copy(under()); p.rotation.y = L.h + 0.9; };
        if (Q.get("pic") !== "lift") {
            this.use(this.cook, null); this.cook.add(f.obj); f.pose("stand", 0); f.feel({ smile: 0.35 }); Object.assign(L, { x: 0, z: 1.00, h: PI, to: PI }); this.cut("five"); f.look(p); await this.wait(T6.pots);
            // the top one: with both hands, over, and under her arm
            this.at = { l: new V3(), r: new V3(), wl: 0, wr: 0 }; const on = () => { side("l", 1, p.position); side("r", -1, p.position); }; await this.Z.over(0.45, k => { on(); this.at.wl = this.at.wr = soft(k); }); M.play("dish-give", { vol: 0.45 }); const a = this.at5, b = new V3(0, 1.36, 0.52); await this.Z.over(0.55, k => { p.position.lerpVectors(a, b, soft(k)); on(); }); f.look(null); f.pose("tuck", 0.5);
            await this.Z.over(0.55, k => { const e = soft(k); p.position.lerpVectors(b, under(), e); p.rotation.y = lerp(0.12, L.h + 0.9, e); on(); this.at.wr = 1 - soft(k * 1.6); this.at.wl = 1 - e; }); this.at = null; this.held = true; f.feel({ smile: 0.7, glad: 0.4 }); await this.wait(T6.tucked);
        }
        const R = this.ride; this.held = true; this.room.add(f.obj, p); this.use(this.room, null); Object.assign(L, { x: AT.cab[0], z: AT.cab[1], h: AT.cab[2], to: AT.cab[2] }); f.pose("tuck", 0); R.lights(true, this.near, this.far); this.downs(); Object.assign(L, { x: AT.cab[0], z: AT.cab[1], h: AT.cab[2], to: AT.cab[2] }); await R.starts({ p: f }, T6.starts); if (R.one === this.L6) { await this.wait(1.3); await this.lobby(); this.seen = true; R.one = R.small[3]; R.buttons.dark(0); Object.assign(L, { x: AT.cab[0], z: AT.cab[1], h: AT.cab[2], to: AT.cab[2] }); await R.starts({ p: f }, 0.6); } f.feel({ smile: 0.5, glad: 0.3 }); await this.wait(T6.up);
        /* (the doors open at once, and the lens stands so that she's in the picture: otherwise there's a second of nothing but brown door) */ this.SHOTS.door = { ...this.SHOTS.door, up: [0.24, 1.90, 5.06, -0.10, 1.04, 0.6, 62], to: { ...this.SHOTS.door.to, up: [0.20, 1.94, 4.96, -0.08, 1.00, 0.4, 60] } }; R.arrives(); f.look(null); await this.wait(0.05); R.lights(false); this.loud = 0.5; this.hz = 1500; await R.doors(1); await this.wait(0.25); this.cut("there"); f.pose("tuckWalk", 0.3); L.way = [[-0.12, 2.6], [-0.10, 1.10]]; L.top = 1.15; this.loud = 0.8; this.hz = 2300; await this.when(() => !L.way.length, 5); f.pose("tuck", 0.3); await this.wait(T6.there); this.done = true; if (this.o.end) this.o.end(); if (this.o.then) this.o.then(this);
    }
    away() { if (this.C6) this.C6.dispose(); super.away(); }
    every(dt) { const c = this.clock; super.every(dt); this.dial.position.copy(c.position); if (this.held) this.carry(); if (this.paper) this.pastes(); }
}
