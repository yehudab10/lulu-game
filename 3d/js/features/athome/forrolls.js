// features/athome/forrolls.js — 6.5 "MISS, THERE'S A LINE.", DOWN ON THE AVENUE (chapter 6, docs/next/home/yourturn.md): storymode.html?storymode=1&athome=rolls (and then upstairs: line.js) · &to=rolls: only this one
// It smells of rolls. Shoes in her hand, up to her ankles in the sea, under the bow. Eight people stand in line, barefoot, and have all the time in the world; she walks past them up to the front, as she's gone up to the front of everything since Thursday.
// THE HANDS   the stick walks her · ✋ (over the bakery's door): she goes there by herself · nothing at all, or nowhere in particular: she goes there by herself, too, as she has since Thursday. There's no way past the man in line: whoever's here hears him. She goes home without a roll.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { rumble } from "../../input.js";
import * as talk from "../fivemin/talk.js";
import * as PP from "../fivemin/people.js";
import * as F from "../fivemin/neighbors.js";
import { Scene, V3, PI, cl, tau } from "./walkin.js";
import { needAvenue, avenue, DOOR, FRONT, MID } from "./avenue.js";
import { rollsears } from "./lineears.js";
import "./turnlines.js";
import { hangs } from "./hairspoon.js";
/** seconds. low: from down in the water · still: nobody's touched anything, then she goes up to the front · most: so long somebody walks about, then she goes there too · after: the honk, till it's over */
export const T65 = { low: 3.6, still: 12, most: 34, after: 1.1 };
const START = [9.6, 2.30];
export const need = () => Promise.all([needAvenue(), F.luluReady()]);
export const open = async (o = {}) => { await need(); return new Rolls(o); };
const both = (up, wide, more) => ({ up, wide: wide || up, ...more });
export const SHOTS65 = {
    low: both([12.5, 0.30, 3.05, 9.3, 1.02, 2.62, 60], [12.4, 0.32, 3.10, 9.2, 0.98, 2.94, 42], { to: both([12.35, 0.38, 3.05, 9.3, 1.16, 2.62, 60], [12.3, 0.40, 3.10, 9.2, 1.08, 2.94, 42]), sec: 4 }),
    miss: both([0.42, 1.50, 4.35, 0.16, 1.16, 0.9, 47], [0.70, 1.46, 4.05, 0.62, 1.16, 0.9, 36]),
    /* (from the front rather: from the side her face and his lay one on top of the other as she turned) */ pink: both([-0.95, 1.50, 3.30, 0.09, 1.07, 1.0, 59], [-1.00, 1.46, 3.05, 0.36, 1.21, 1.05, 41]),
    home: both([6.6, 1.05, 7.55, 1.5, 1.08, 6.75, 50], [6.8, 1.02, 7.75, 1.5, 0.98, 6.45, 36]),
};
/** where her cheeks are, from the bone of her head */
export const PINK = [0.092, 0.108, 0.186], FLUSH = new THREE.Color("#ff8f9c");
export class Rolls extends Scene {
    constructor(o) {
        super(o); const low = !gfx.T.shadows, s = this.room = makeSet({ light: "dusk", shadows: gfx.T.shadows, sky: "#bfd4e6", fog: [46, 92] }); s.hemi.color.set("#f3efe6"); s.hemi.groundColor.set("#b9a58c"); s.hemi.intensity = 1.55; s.sun.color.set("#ffdca4"); s.sun.intensity = 2.3; s.sun.position.set(-16, 15, 20); s.sun.target.position.set(1, 0, 1); s.sun.target.updateMatrixWorld(); s.keyLevel = 0; Object.assign(s.sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -10, near: 1, far: 60 }); s.sun.shadow.camera.updateProjectionMatrix(); s.scene.fog.color.set("#f2dcc0"); s.scene.background = this.dusk(); s.camera.far = 160;
        this.E = rollsears(); this.A = avenue(s, { low }); const L = this.L = this.person("lulu", F.lulu(), s); L.f.wear({ bag: false, shades: true }); L.f.barefoot(true); L.f.obj.traverse(q => { if (q.isMesh) q.castShadow = !low; }); this.A.shoes(L.f, L.f.shoeColor(), "R"); hangs(L.f, x => (s.own(x), x)); /* (since 5.9) */ L.put(...START, 1.25); L.steps = () => { this.E.step(); this.A.ring(L.x, L.z).ring(L.x + 0.08, L.z - 0.05, 0.7); }; this.pinks = this.blush(); this.pink = 0; this.pinkTo = 0;
        // whoever's in the red car: he sits, both hands on the wheel
        const d = this.driver = PP.passer(2), D = d.def.poses, arm = g => ({ h: [g * 0.15, 1.02, 0.34], e: [g, -0.6, -0.3], f: [-g * 0.3, 0.5, 0.7], p: [-g * 0.3, -0.7, 0.4], g: 0.8 }); d.def = { ...d.def, style: { ...d.def.style, a: "#8a9a5a", d: "#5a5048", hair: "#6a4a30" }, seat: "drive", poses: { ...D, drive: { ...D.stand, sit: true, hips: [0, -0.40, 0], fL: [0.07, 0, 0.40, 0.1, 0], fR: [-0.07, 0, 0.40, -0.1, 0], L: arm(1), R: arm(-1) } } }; d.soaked(false); d.wear({ apron: false, beard: false, laced: false }); d.pose("drive", 0); d.obj.rotation.y = PI / 2; s.scene.add(d.obj); this.A.drives(d); this.A.red.put(-40);
        this.bounds = { x0: -0.55, x1: 10.7, z0: 0.62, z1: 9.0 }; this.solid = [...this.A.line.map(w => ({ x0: w.x - 0.17, x1: w.x + 0.17, z0: 0, z1: w.z + 0.12 })), { x0: 2.0, x1: 7.3, z0: 3.5, z1: 5.4 }, { x0: 12.7, x1: 18, z0: 3.5, z1: 5.4 }]; this.SHOTS = SHOTS65; this.use(s, () => ({ x0: -3, x1: 13.6, z0: 2.15, z1: 9.6 })); this.cut("low"); this.done = false; this.go(() => this.plays());
    }
    dusk() { const c = document.createElement("canvas"); c.width = 8; c.height = 256; const g = c.getContext("2d"), l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, "#8fbfe0"); l.addColorStop(0.45, "#cfdfe4"); l.addColorStop(0.72, "#f7dfba"); l.addColorStop(1, "#f6cf9c"); g.fillStyle = l; g.fillRect(0, 0, 8, 256); const t = this.room.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t; }
    /** two soft spots on her cheeks */
    blush() { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, "rgba(240,70,110,1)"); r.addColorStop(0.45, "rgba(240,80,118,.72)"); r.addColorStop(1, "rgba(240,90,125,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const own = x => this.room.own(x), t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = own(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })), G = own(new THREE.PlaneGeometry(0.135, 0.100, 8, 6)); { const p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -5.0 * p.getX(i) ** 2 - 4.0 * p.getY(i) ** 2); } return [-1, 1].map(s => { const q = new THREE.Mesh(G, m); q.userData.s = s; q.name = "Pink"; q.visible = false; q.renderOrder = 4; this.L.f.obj.add(q); return q; }); }
    get at() { const L = this.L; return L.x < 1.45 && L.z < 3.4 || L.x < 0.2; }

    async plays() {
        const L = this.L; await this.wait(1.2); L.f.look(new V3(5, 1.5, 0.6)); await this.wait(0.9); L.turn = -PI / 2; await this.wait(T65.low - 2.1); L.f.look(null); this.follow({ yaw: -PI / 2, d: 2.75, h: 1.62, look: 1.52, fov: [54, 42], ahead: 1.4, over: 1.5 }); this.t0 = this.t; this.idle = 0; this.spot = () => new V3(DOOR + 0.1, 2.05, 0.9);
        await this.when(() => this.at || this.walks || this.idle > T65.still || this.t - this.t0 > T65.most, 1e6); this.spot = null; this.free = false; this.lost = 0;
        await this.front(); await this.home(); this.done = true; if (this.o.end) this.o.end();
    }
    /** up to the front, past everybody */
    async front() {
        const L = this.L; /* (not close past his shoulder: along outside of them all, and in only at the door; and there one sees her from the front already) */ const near = L.go([...(this.at ? L.x > 0.15 && L.z < 3.4 ? [[Math.min(L.x, 1.3), 2.45]] : [] : L.z > 3.4 ? [[1.4, Math.max(L.z, 6)]] : [[Math.min(L.x, 8), 2.4]]), [-0.12, 2.42], FRONT], this.at ? 1.7 : 2.0, PI); await this.when(() => L.x < 0.3 && L.z < 2.0, 14); this.cut("miss"); await near; const M = this.A.line[0]; await this.wait(0.15); await this.say("theresaline"); L.turn = 1.05; L.f.look(new V3(M.x, 1.5, M.z)); await this.wait(0.25); L.f.feel({ smile: 0.75, browL: 0.5, browR: 0.5, squint: 0.2 }); await this.say("madethesea"); await this.wait(0.2); M.p.feel({ smile: 0.55, sad: 0.35, browL: 0.35, browR: 0.35, head: [0.03, 0, 0.10] }); await this.say("nicesea");
        // he's quite right. (And there they stand, all eight of them, and nobody minds)
        this.cut("pink"); L.turn = 0.35; L.f.look(new V3(M.x, 1.5, M.z)); L.f.feel({ wide: 0.45, press: 0.35, browL: 0.6, browR: 0.6, still: 1 }); await this.wait(0.4); this.pinkTo = 1; await this.wait(0.6); /* (she goes on looking at him: he means it kindly) */ L.f.feel({ press: 0.55, smile: 0.15, sad: 0.25, browL: 0.55, browR: 0.55, head: [0.04, 0, 0.07] }); await this.wait(0.8);
    }
    /** home, down the middle of the road, and something comes along behind her */
    async home() {
        const L = this.L, R = this.A.red; L.f.feel({ press: 0.7, sad: 0.35, heavy: 0.25, head: [0.09, 0, 0] }); L.f.look(null); L.put(-0.4, MID + 0.10, PI / 2); this.cut("home"); void L.go([[3.4, MID + 0.10]], 1.18, PI / 2); this.rolls = { x: -10.0, to: -3.6, v: 4.8 }; await this.when(() => this.rolls.to - this.rolls.x < 0.05, 6); await this.wait(0.15);
        this.E.honk(); R.put(R.x, 0.025); rumble(0.4, 0.3, 90); await this.wait(0.12); this.hop = 0; L.stop(); L.f.feel({ wide: 1, browL: 1, browR: 1, oo: 0.7 }); this.E.splash(); for (let i = 0; i < 3; i++) this.A.ring(L.x + 0.1 * i, L.z, 1.3); await this.wait(0.42); L.f.look(new V3(R.x + 0.3, 1.1, MID)); L.turn = PI / 2 + 0.75; await this.wait(0.75); L.f.feel({ press: 0.6, wide: 0.3, browL: 0.5, browR: 0.5 }); this.pinkTo = 1.3; L.f.look(null); void L.go([[5.4, MID + 0.10]], 1.75); await this.wait(T65.after - 0.75);
    }
    every(dt, use) {
        const L = this.L, A = this.A; if (use && this.free) this.walks = true;
        // everybody looks after her as she walks past
        A.eyes(_a.set(L.x, 1.45, L.z)); A.update(dt, talk.speaking() === "lineman" ? 0 : -1);
        if (this.rolls) { const r = this.rolls, d = r.to - r.x; if (d > 0.02) { r.x += Math.min(r.v, Math.max(0.1, d * 1.7)) * dt; A.red.put(r.x); } const n = Math.floor(r.x * 1.2); if (n !== r.n) { r.n = n; for (const z of [-0.75, 0.75]) A.ring(r.x + 1.3, MID - 0.1 + z, 1.6); } }
        if (this.hop < 1) { this.hop += dt / 0.34; L.y = 0.20 * Math.sin(Math.min(1, this.hop) * PI); } this.pink += (this.pinkTo - this.pink) * tau(dt, 2.2); this.E.tick(dt);
    }
    /** what hangs on her, once she stands where she stands */
    late() {
        const f = this.L.f, W = f.world(), hd = W.head, k = cl(this.pink, 0, 1.3), skin = f.doll && f.doll.U && f.doll.look && f.doll.U.luPal.value[1]; if (skin) skin.set(f.doll.look.pal[0]).lerp(FLUSH, 0.42 * Math.min(1, k)); for (const q of this.pinks) { q.visible = k > 0.02; const s = q.userData.s; q.quaternion.copy(hd.q).multiply(_q.setFromEuler(_e.set(0.05, s * 0.50, 0))); q.position.set(s * PINK[0], PINK[1], PINK[2]).applyQuaternion(hd.q).add(hd.p); q.material.opacity = Math.min(1, k) * 0.85; }
    }
    away() { this.E.stop(); this.A.dispose(); this.driver.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); if (this.driver.own) this.driver.own.dispose(); this.room.dispose(); }
}
const _a = new V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
