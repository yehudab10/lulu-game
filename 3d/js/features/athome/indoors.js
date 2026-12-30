// features/athome/indoors.js — THE LOBBY AS 1.5 AND 1.6 NEED IT (chapter 1: doesntfit.js, cupboard.js): the regular game's own lobby and elevator, Kaminer's clock, the light of 1.3, and a finger that points at things in the picture. What a scene is, how one goes about in it: walkin.js.
//     class X extends Indoors { constructor(o) { super(o, { mail }) } }      this.L Lulu · this.K Kaminer · this.cab · this.hall (.mail: the mailboxes, if they're to be pushed aside)
//     this.taps = (x, y, D) => …      a finger came down and went up again in one place (pixels) · this.drags = (dx, dy) => …      it was pulled along instead. (The hand's own label lies over the canvas: a click on it counts, too)
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ensureModels } from "../../models.js";
import { buildLobby, buildCab, SHAFT } from "../apartments/parts.js";
import { LOBBYF } from "../apartments/data.js";
import * as PP from "../fivemin/people.js";
import * as NB from "../fivemin/neighbors.js";
import { Particles } from "../interiors/fx.js";
import { Scene, V3, PI } from "./walkin.js";
import { tone, noise } from "./sound.js";
import { pic } from "./front.js";
/** Behind his desk; the clock that hangs over his board of keys (it says five to six) */
export const DESK = [4.6, -2.33], CLOCK = [4.6, 2.90, -3.98];
export const need = (...who) => Promise.all([ensureModels(["homesKit", "lulu"]), PP.ready("lulu", "kaminer", ...who)]);

export class Indoors extends Scene {
    constructor(o, { mail = false } = {}) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#1c1512" }), own = this.own = x => { s.own(x); return x; }; s.keyLevel = 0.42; s.hemi.color.set("#FFF3DE"); s.hemi.groundColor.set("#8A7460"); s.hemi.intensity = 1.35; s.sun.color.set("#FFEBC8"); s.sun.intensity = 1.0; s.sun.position.set(-3, 9, 7); s.sun.target.position.set(1, 0, -2); s.sun.target.updateMatrixWorld(); Object.assign(s.sun.shadow.camera, { left: -13, right: 13, top: 8, bottom: -8, near: 1, far: 26 }); s.sun.shadow.camera.updateProjectionMatrix();
        this.lamp = new THREE.PointLight("#FFE2B8", 7, 15, 1.4); this.lamp.position.set(0, 2.4, -1.6); this.warm = new THREE.PointLight("#FFD6A0", 2.6, 6, 1.5); this.warm.position.set(5.4, 1.75, -1.4); s.scene.add(this.lamp, this.warm);
        this.cab = buildCab(own); s.add(this.cab.g); this.cab.num("L"); const h = this.hall = buildLobby(own, { mail }); s.add(h.g); this.bounds = h.bounds; this.solid = [...h.cols.map(c => ({ ...c })), { id: "back", x0: -2, x1: 2, z0: -9, z1: SHAFT.z1 + 0.02 }]; this.clock(); this.fx = new Particles(s);
        this.L = this.person("lulu", NB.lulu(), s); this.K = this.person("kaminer", PP.kaminer(), s); this.L.steps = () => noise(0.035, 0.045, 900); this.K.steps = () => noise(0.04, 0.05, 620); this.K.put(...DESK, 0); this.K.pose("desk", 0); this.K.f.feel("flat"); this.finger();
    }
    casts() { for (const p of this.folk) p.f.obj.traverse(q => { if (q.isMesh) q.castShadow = true; }); }
    clock() {
        const own = this.own, T = own(pic(256, 256, (x, W) => { const c = W / 2; x.fillStyle = "#2B1B0E"; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill(); x.fillStyle = "#FBF6E6"; x.beginPath(); x.arc(c, c, c * 0.88, 0, 7); x.fill(); x.strokeStyle = x.fillStyle = "#2B1B0E"; x.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i * PI / 6; x.lineWidth = i % 3 ? 4 : 9; x.beginPath(); x.moveTo(c + Math.sin(a) * c * 0.70, c - Math.cos(a) * c * 0.70); x.lineTo(c + Math.sin(a) * c * 0.80, c - Math.cos(a) * c * 0.80); x.stroke(); } const hand = (a, l, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(c, c); x.lineTo(c + Math.sin(a) * l, c - Math.cos(a) * l); x.stroke(); }; hand((5 + 55 / 60) * PI / 6, c * 0.42, 13); hand(55 * PI / 30, c * 0.64, 8); }));
        const o = this.dial = new THREE.Mesh(own(new THREE.CircleGeometry(0.21, 36)), own(new THREE.MeshStandardMaterial({ map: T, roughness: 0.6 }))); o.position.set(...CLOCK); this.room.add(o);
    }
    /** A finger in the picture. (The stick is off here, so that all of it is free) */
    finger() {
        const el = document.getElementById("scene"); let D = null; const down = e => { if (D || this.gone || e.target !== el && !(e.target.closest && e.target.closest(".prompt"))) return; D = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, far: 0 }; }, move = e => { if (!D || D.id !== e.pointerId) return; const dx = e.clientX - D.x, dy = e.clientY - D.y; D.x = e.clientX; D.y = e.clientY; D.far = Math.max(D.far, Math.hypot(D.x - D.x0, D.y - D.y0)); if (D.far > 12 && this.drags) { this.idle = 0; this.drags(dx, dy); } }, up = e => { if (!D || D.id !== e.pointerId) return; const d = D; D = null; if (e.type === "pointerup" && d.far <= 12 && this.taps) { this.idle = 0; this.taps(d.x, d.y); } };
        for (const [n, f] of [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.addEventListener(n, f); this.unhand = () => { for (const [n, f] of [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]) window.removeEventListener(n, f); };
    }
    /** where a point of the room is on the screen → [x, y] in pixels */
    px(v) { const r = document.getElementById("scene").getBoundingClientRect(), q = (v.isVector3 ? v.clone() : new V3(...v)).project(this.room.camera); return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; }
    /** the line from the lens through a point of the screen */
    ray(x, y) { const r = document.getElementById("scene").getBoundingClientRect(), R = this.R || (this.R = new THREE.Raycaster()); this.room.camera.updateMatrixWorld(); R.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.room.camera); return R.ray; }
    away() { if (this.unhand) this.unhand(); if (this.leaves) this.leaves(); this.room.dispose(); }
    end() { this.done = true; if (this.o.then) this.o.then(this); }
}
/** The elevator's bell, a hand on brass, something heavy on a stone floor */
export const bell = () => { tone(988, 0.7, "sine", 0.10, 985); tone(784, 0.9, "sine", 0.08, 782, 0.18); }, scrape = (s = 0.4) => { noise(s, 0.09, 260); tone(92, s, "sawtooth", 0.022, 74); }, thud = (v = 1) => { tone(70, 0.22, "sine", 0.22 * v, 42); noise(0.10, 0.16 * v, 240); };
