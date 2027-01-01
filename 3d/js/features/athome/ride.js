// features/athome/ride.js — UP IN THE ELEVATOR (season 2: 2.6, 3.3 and whoever else gets out at a button without a number): the cab of apartments/parts.js, turned round so that it stands behind the doors of a room; chapter 1's buttons, and over all of them the small ones, one more in every chapter, the topmost lit.
//   In a scene of walkin.js whose room has its elevator doors in front (z = DOORS + 0.1, as fivemin/upstairs.js has them):
//     const R = this.ride = new Ride(this, own, { small: 2 }); set.add(R.obj)       R.arm(p): her figure (people.js), once for each figure: so that her arm reaches the button (R.arm(p) calls the bend she has, too)
//     every(dt) { … R.tick(dt); this.M.to("motor", …R.hum); }                       this.L = { x, z, h, to, v }: where she stands (the scene puts her there, once a frame)
//     await R.starts(l)     alone in there; the panel; ✋; up it goes. l: { p: the figure }           await R.doors(1)     they open. R.lights(true, near, far): the room's light is the cab's as long as she's in it; false: as it was
//     R.shown = false: she's out
//   ears: "ride" (NEEDS) or have its sounds among your own
import * as THREE from "three";
import { rumble } from "../../input.js";
import { buildCab } from "../apartments/parts.js";
import { LOBBYF, floorList, PENTHOUSE } from "../apartments/data.js";
import { NEEDS } from "../fivemin/sound.js";
import { Buttons } from "./lobbythings.js";
import { isWide } from "./still.js";
import { V3, PI, lerp, tau } from "./walkin.js";
NEEDS.ride = ["motor", "shutter-pull", "bulb-click"];
/** The cab's own metres (apartments/parts.js) → the room's; where the doors are */
const Z0 = -1.10, W = (x, y, z) => [-x, y, Z0 - z]; export const DOORS = 2.9;
/** where she stands: in the cab, at the buttons (upright, lying down), before the doors: x, z, turn */
export const AT = { cab: [0.02, 4.10, PI], buttons: [-0.46, 4.08, -PI / 2], buttonsW: [-0.46, 4.36, -PI / 2], door: [-0.14, 3.80, PI - 0.25] };
/** seconds till she presses it herself; how far one small button is over the next */
export const T = { button: 12 }, STEP = 0.142;
export class Ride {
    constructor(S, own, { small = 1 } = {}) {
        this.S = S; this.hum = 0; this.push = 0; const g = this.obj = new THREE.Group(); g.name = "smRide"; g.rotation.y = PI; g.position.z = Z0; this.cab = buildCab(own); g.add(this.cab.g); this.cab.num("L"); const f = [LOBBYF, ...floorList(), PENTHOUSE.label].slice(-18); f[0] = LOBBYF; const c = this.buttons = new Buttons(own, f.map(q => [q, q === LOBBYF ? "L" : String(q)])); c.g.rotation.y = -PI / 2; g.add(c.g); c.tick(0, false);
        const brass = own(new THREE.MeshStandardMaterial({ color: "#C39B46", metalness: 0.35, roughness: 0.38 })), rim = own(new THREE.MeshStandardMaterial({ color: "#8E6C2C", metalness: 0.4, roughness: 0.4 })), G = {}, cyl = (to, r, r2, d, m, z) => { const k = [r, r2, d].join(), q = new THREE.Mesh(G[k] || (G[k] = own(new THREE.CylinderGeometry(r, r2, d, 30))), m); q.rotation.x = PI / 2; q.position.z = z; to.add(q); return q; };
        this.small = Array.from({ length: small }, (_, i) => { const o = new THREE.Group(), lit = i === small - 1, lamp = own(new THREE.MeshStandardMaterial(lit ? { color: "#FFE9B0", emissive: "#FFC45A", emissiveIntensity: 1.25, roughness: 0.35 } : { color: "#7D7052", roughness: 0.45 })); cyl(o, 0.068, 0.070, 0.022, rim, -0.012); cyl(o, 0.062, 0.062, 0.030, brass, -0.008); cyl(o, 0.043, 0.045, 0.016, rim, 0.010); const cap = cyl(o, 0.036, 0.038, 0.020, lamp, 0.020); c.g.add(o); return { o, lamp, cap }; }); this.one = this.small[small - 1]; this.lays(); this.shots();
        // (its two doors, seen from behind the lens: not while one looks at her from there)
        this.leaves = this.cab.g.children.filter(q => q.isMesh && q.geometry.type === "BoxGeometry");
    }
    get shown() { return this.obj.visible; } set shown(v) { this.obj.visible = v; }
    lays() { const c = this.buttons, w = isWide(), n = this.small.length - 1; c.lay(w ? 6 : 3); c.g.position.set(1.085, (w ? 1.10 : 0.99) - 0.75 * n * STEP, w ? -4.80 : -4.74); this.small.forEach((q, i) => q.o.position.set(0, c.plates[c.cols].HH / 2 + 0.082 + i * STEP, 0)); this.obj.updateMatrixWorld(true); this.at = this.one.o.localToWorld(new V3(0, 0, 0.03)); }
    /** the pictures, among the scene's own: alone, panel, falls (alone, and a little to her left), door */
    shots() {
        const n = this.small.length - 1, set = (k, up, wide, o) => { this.S.SHOTS[k] = { up, wide, ...o }; };
        set("alone", [0.0, 1.62, 1.55, 0.0, 1.42, 4.2, 56], [0.0, 1.66, 1.30, 0.0, 1.60, 4.2, 33]); set("falls", [-0.24, 1.62, 1.50, -0.24, 1.46, 4.2, 56], [-0.10, 1.66, 1.30, -0.10, 1.60, 4.2, 33]);
        set("panel", [...W(-1.10, 1.44, -4.90), ...W(1.08, 1.24, -4.80), 50 + 2.5 * n], [...W(-1.30, 1.42, -4.98), ...W(1.08, 1.24, -4.98), 29 + 2.5 * n]);
        set("door", [0.46, 1.94, 4.98, -0.02, 1.00, 0.6, 62], [0.70, 1.84, 4.96, 0.02, 1.02, 0, 46], { to: { up: [0.40, 1.98, 4.86, -0.02, 0.96, 0.4, 60], wide: [0.56, 1.92, 4.80, 0.02, 1.00, 0, 45] }, sec: 5 });
    }
    /** her right arm, out to the button */
    arm(p) { const bend = p.bend; p.bend = S => { bend(S); const q = this.press; if (!q || q.w < 0.001) return; const k = q.w, t = p.obj.worldToLocal(q.at.clone()), R = S.R, f = [0.10, 0.10, 0.99], to = { h: [t.x - f[0] * 0.125, t.y - f[1] * 0.125, t.z - f[2] * 0.125], e: [-1, -0.6, -0.2], f, p: [0.75, -0.62, 0.1] }; for (const n of ["h", "e", "f", "p"]) R[n] = (R[n] || to[n]).map((x, i) => lerp(x, to[n][i], k)); R.g = lerp(R.g ?? 0.3, 0.82, k); R.ix = lerp(R.ix ?? R.g, 0.02, k); R.th = lerp(R.th ?? 0.4, 0.6, k); R.free = false; S.spine[1] += 0.16 * k; S.chest[1] += 0.20 * k; S.spine[0] += 0.05 * k; }; }
    /** the light in there: one lamp in the ceiling, and some of it comes back from the door. near: a point light of the room's that comes into the cab, far: one that nearly goes out meanwhile */
    lights(on, near, far) { const s = this.S.set || this.S.room, all = [s.hemi, s.sun, near, far].filter(Boolean); if (on && !this.was) { this.was = all.map(q => [q, q.intensity, q.position.clone()]); s.hemi.intensity = 1.9; s.sun.intensity = 1.5; if (near) { near.position.set(0.35, 2.25, 2.75); near.intensity = 5.5; } if (far) far.intensity = 0.6; } else if (!on && this.was) { for (const [q, i, p] of this.was) { q.intensity = i; q.position.copy(p); } this.was = null; } }
    /** a finger on the panel (window, "pointerdown"): any of them lights up and goes out again, and the lit one is ✋ */
    tap(e) { const S = this.S, el = document.getElementById("scene"); if (S.shot !== "panel" || !S.asks || e.target !== el) return; const r = el.getBoundingClientRect(), R = new THREE.Raycaster(); R.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), S.set.camera); if (R.ray.distanceToPoint(this.at) < 0.10) { S.asks.hit = true; return; } const i = this.buttons.hit(R); if (i >= 0) { S.idle = 0; if (!this.others) S.notIt(); this.others = (this.others || 0) + 1; /* (another button: it lights up, and the first time that's all. From then on a finger anywhere means the one that leads on) */ this.buttons.light(i); this.click(); S.wait(0.45).then(() => this.buttons.dark(i)); } }
    click() { this.S.M.play("bulb-click", { vol: 0.22, rate: 1.3, hz: 5000 }); rumble(0.25, 0.1, 40); }
    tick(dt) { if (!this.shown) { this.hum = 0; return; } this.lays(); this.buttons.tick(dt, false); this.one.cap.position.z = 0.020 - 0.012 * this.push; this.cab.g.position.y = this.rides ? Math.sin(this.S.t * 31) * 0.003 + (this.jolt || 0) : 0; if (this.jolt) this.jolt *= Math.exp(-dt * 9); this.hum += ((this.rides ? 1 : 0) - this.hum) * tau(dt, 3); }
    /** it jerks */
    jerks() { const S = this.S; this.jolt = 0.05; S.shake = 0.05; S.M.play("strap", { vol: 0.6, rate: 0.7 }); S.M.play("tow-clack", { vol: 0.35, rate: 0.7 }); rumble(0.7, 0.5, 160); }
    async doors(to) { const a = this.cab.k; this.S.M.play("shutter-pull", { take: to > a ? 1 : 2, vol: 0.55, rate: 0.7, hz: 2400 }); await this.S.Z.over(0.95, k => this.cab.open(lerp(a, to, k))); this.cab.open(to); }
    /** alone in there; then the buttons; ✋; and up it goes, and she looks at us again. secs: how long one sees her first */
    async starts(l, secs = 2.3) {
        const S = this.S, L = S.L; this.cab.open(0); S.cut("alone"); for (const q of this.leaves) q.visible = false; l.look = null; l.p.look(null); await S.wait(secs); L.to = -PI / 2; l.p.look(this.at); await S.wait(0.9);
        { const B = isWide() ? AT.buttonsW : AT.buttons; Object.assign(L, { x: B[0], z: B[1], h: B[2], to: B[2] }); } S.cut("panel"); await S.wait(0.5); await S.hand(() => this.at, T.button); this.press = this.one.far ? null : { at: this.at.clone(), w: 0 }; /* (far: down by the floor, out of her reach: the player's finger has pressed it) */ if (this.press) await S.Z.over(0.45, k => { this.press.w = k; }); this.push = 1; this.click(); this.one.lamp.emissiveIntensity = 1.9; await S.wait(0.22); await S.Z.over(0.35, k => { if (this.press) this.press.w = 1 - k; this.push = 1 - k; }); this.press = null;
        Object.assign(L, { x: AT.cab[0], z: AT.cab[1], h: AT.cab[2] - 0.35, to: AT.cab[2] }); S.cut("alone"); l.p.look(null); this.rides = true;
    }
    /** before the doors, over her shoulder; they're still shut */
    arrives() { this.rides = false; for (const q of this.leaves) q.visible = true; this.cab.open(0); this.cab.g.traverse(q => { if (q.userData.keepClear) q.visible = false; }); Object.assign(this.S.L, { x: AT.door[0], z: AT.door[1], h: AT.door[2], to: AT.door[2] }); this.S.cut("door"); this.S.M.play("ding", { vol: 0.42 }); }
}
