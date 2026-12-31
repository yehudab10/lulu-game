// features/athome/belowset.js — THE HOUSE FROM DOWN THERE (season 2, chapter 5: 5.4; docs/next/home/downthehall.md): 280 at dusk, both halves of the Parkway in front of it, and over on the far side the gray car. below.js plays in it.
//     const D = new Down({ low })      D.set · D.p Platz, D.car · D.lamp(0 … 1) the one on her windowsill (Platz's), next to Lulu's own · D.lulu(true): she's standing behind it · D.update(dt) · D.dispose()
// x: along the front, y: up, z: out into the street, the front's face at z = 0 (front.js). LAMPS: the two windows with a lamp in them, side by side, nearly thirty meters up.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { ensureModels } from "../../models.js";
import { Kit } from "../decor/props.js";
import { platz, readyPlatz, settle } from "../fivemin/platz.js";
import { platzCar, readyCar } from "../fivemin/platzcar.js";
import { Front, H, pic } from "./front.js";
import { Evening } from "./outside.js";
const PI = Math.PI, V3 = THREE.Vector3;
export const FAR = 44.3, ROAD = -0.19, SPOT = [-1.35, 42.9], HER = [0.75, 45.15], LAMPS = { hers: [4.5, H.top + 1.62], lulus: [1.62, H.top + 1.55] };
export const needDown = () => Promise.all([readyPlatz("all"), readyCar(), ensureModels(["lulu"])]);
const dusk = () => pic(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#25356e"); g.addColorStop(0.28, "#4f5a94"); g.addColorStop(0.52, "#a97f9c"); g.addColorStop(0.72, "#e3a583"); g.addColorStop(1, "#e9b184"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
/** a window with somebody's lamp in it, on the sill: curtains, a shade, the wall behind it warm · her: Lulu beside it, small and dark, two ears */
const pane = (wall, shade, her) => pic(160, 224, (x, w, h) => { let g = x.createRadialGradient(80, 128, 6, 80, 128, 150); g.addColorStop(0, "#FFEDBE"); g.addColorStop(0.45, wall); g.addColorStop(1, "#8f5527"); x.fillStyle = g; x.fillRect(0, 0, w, h); if (her) { x.fillStyle = "#4a2a1c"; x.beginPath(); x.ellipse(44, 214, 25, 58, 0, 0, 7); x.fill(); x.beginPath(); x.arc(44, 140, 19, 0, 7); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(44 + s * 5, 124); x.lineTo(44 + s * 17, 108); x.lineTo(44 + s * 19, 134); x.fill(); } } x.fillStyle = "#6d3d1c"; x.fillRect(93, 150, 6, 58); x.beginPath(); x.ellipse(96, 210, 19, 6, 0, 0, 7); x.fill(); g = x.createLinearGradient(0, 100, 0, 154); g.addColorStop(0, "#FFF6D8"); g.addColorStop(1, shade); x.fillStyle = g; x.beginPath(); x.moveTo(78, 102); x.lineTo(114, 102); x.lineTo(130, 154); x.lineTo(62, 154); x.fill(); x.fillStyle = "#EFE4CE"; x.fillRect(0, 0, w, 8); x.fillRect(0, 0, 8, h); x.fillRect(w - 8, 0, 8, h); x.fillRect(0, h - 9, w, 9); });
const halo = () => pic(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,206,120,.85)"); g.addColorStop(0.25, "rgba(255,180,90,.34)"); g.addColorStop(1, "rgba(255,160,70,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
export class Down {
    constructor({ low = false } = {}) {
        const s = this.set = makeSet({ light: "night", shadows: false }), own = this.own = x => { s.own(x); return x; }; s.camera.far = 400; s.camera.near = 0.1; this.t = 0; this.k = 0;
        const F = this.F = new Front(own, s, { low }), E = this.E = new Evening(F, { early: 0.62 }); F.opens(0); s.scene.background = own(dusk()); E.far.position.z = 66; E.far.position.y = 8.5; E.paint(0.22); for (const q of E.all) q.m.material.color.setRGB(0.60, 0.50, 0.44); F.leafGlass.visible = F.leafPane.visible = false; /* (the others' lamps stay behind the two) */ for (const x of [-1.61, -0.54, 0.54]) { const m = new THREE.Mesh(own(new THREE.PlaneGeometry(1.0, 1.62)), this.dim || (this.dim = own(new THREE.MeshBasicMaterial({ color: "#7a4f30" })))); m.position.set(x, LAMPS.lulus[1], -0.12); s.add(m); }
        // dusk: blue from above, the last of the sun on the brick
        s.hemi.color.set("#9FAEDD"); s.hemi.groundColor.set("#7d6470"); s.hemi.intensity = 1.55; s.sun.color.set("#F0A98C"); s.sun.intensity = 0.85; s.sun.position.set(-26, 22, 40); s.sun.target.position.set(0, 12, 0); s.sun.target.updateMatrixWorld(); s.keyLevel = 0;
        // the far half: the road goes on to a curb, a sidewalk, a lamppost; benches and trees on the mall, aside, so that one sees the house between them
        { const k = new Kit(), I = "#2E3236"; for (let x = -40; x <= 40; x += 4) k.box(1.9, 0.02, 0.13, "#D9D2C2", x, -0.18, 37.4); for (const z of [23.45, 30.55]) k.box(90, 0.2, 0.24, "#A79E90", 0, -0.09, z); k.box(90, 0.03, 2.0, "#B9AC97", 0, 0.012, 27); k.box(90, 0.22, 0.28, "#A79E90", 0, -0.09, FAR); k.box(90, 0.18, 12, "#B8AC99", 0, -0.09, FAR + 6.1); for (let x = -42; x <= 42; x += 1.6) k.box(0.025, 0.012, 12, "#998D7C", x, 0.002, FAR + 6.1); for (let z = 1.6; z < 12; z += 1.6) k.box(90, 0.012, 0.025, "#998D7C", 0, 0.002, FAR + z);
            for (const x of [-9.5, 9.0]) { for (const y of [0.45, 0.72, 0.88]) k.box(1.9, 0.07, y < 0.5 ? 0.46 : 0.05, "#5d4634", x, y, y < 0.5 ? 25.6 : 25.36); for (const e of [-0.8, 0.8]) k.box(0.07, 0.86, 0.42, I, x + e, 0.43, 25.56); }
            const tree = (x, z, q, c) => { k.cyl(0.11 * q, 0.20 * q, 3.4 * q, "#5a4236", x, 1.7 * q, z); for (const [u, v, r, b] of [[0, 4.3, 1.5, 1], [-1.0, 3.9, 1.05, 0.9], [1.1, 4.0, 1.1, 0.94], [0.2, 5.3, 1.0, 1.1]]) k.ball(r * q, "#" + new THREE.Color(c).multiplyScalar(b).getHexString(), x + u * q, v * q, z + 0.2 * u, {}, 9); }; tree(-13.5, 27, 1.15, "#6f7d45"); tree(13.2, 27, 1.2, "#7b7f42"); tree(-25, 27, 1.1, "#7b7f42"); tree(25, 27, 1.15, "#6f7d45");
            /* (the iron hinges look like somebody standing there, from so far away: a strip of the wall over them) */ { const w = 0.62, h = 2.92, g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * h); F.mesh(g, F.brick).position.set(3.16, H.top + 1.33, 0.42); } F.kit(k, "FarSide", { cast: false }); }
        const c = this.car = platzCar(); settle(c); c.sky({ top: "#3d4468", low: "#b98a78", ground: "#2a2830", gloss: 0.5 }); c.obj.position.set(SPOT[0], ROAD, SPOT[1]); c.obj.rotation.y = PI / 2; s.add(c.obj);
        const p = this.p = platz(); s.add(p.obj); p.coat(3, false); p.pose("stand", 0); p.obj.position.set(HER[0], 0, HER[1]); p.obj.rotation.y = PI;
        // the two lamps
        const T = own(halo()), one = ([x, y], w, h, map) => { const m = own(new THREE.MeshBasicMaterial({ map: own(map) })), g = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), m), q = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: T, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); g.position.set(x, y, -0.12); q.position.set(x, y, 1.0); q.scale.set(6.6, 6.6, 1); s.add(g, q); return { m, g, q }; };
        this.lulus = one(LAMPS.lulus, 1.0, 1.62, pane("#F2B765", "#FFE2A0", false)); this.hers = one(LAMPS.hers, 1.12, 1.62, pane("#F2B765", "#FFE2A0", true)); this.lamp(1);
    }
    lamp(k) { this.k = k; const h = this.hers; h.m.color.setRGB(0.10 + 0.90 * k, 0.12 + 0.88 * k, 0.24 + 0.76 * k); h.q.material.opacity = k; h.q.visible = k > 0.01; return this; }
    update(dt) { this.t += dt; this.p.update(dt); this.car.update(dt); }
    dispose() { this.p.free && this.p.free(); this.set.dispose(); }
}
