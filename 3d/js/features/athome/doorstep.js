// features/athome/doorstep.js — DOWN, AND OUT BY THE FRONT DOOR, IN THE DARK (chapter 5, the end of 5.11, docs/next/home/downthehall.md): the elevator, all the floors; the lobby, half dark; the glass door; and on the step a pot with a dish towel over it. It's still warm. Far down the Parkway somebody small walks away and doesn't turn round. Then the lamp comes on, three meters farther left, and shines on a bit of sidewalk where nobody is.
//     await needDown();  const C = new Down({ low, shadows })     C.set: the one that's on (C.inside, C.street) · C.show("lift" | "lobby" | "step") · C.lift(k): down, 0 … 1 · C.update(dt) · C.dispose()     C.k: { hand 0 … 1, away: meters Ima has walked, lamp 0 … 1 }
//     await wayout(S, C, hears): all of it, as it's played
// The regular game's own elevator and lobby (apartments/parts.js), 280's own front (front.js). In the street: x along the front, z out into the street; out of the door and to the left is +x.
import { hangs } from "./hairspoon.js";
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ensureModels } from "../../models.js";
import { buildLobby, buildCab } from "../apartments/parts.js";
import * as NB from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import { Kit } from "../decor/props.js";
import { Bag } from "../fivemin/guests.js";
import { Front } from "./front.js";
import { Evening, blue } from "./outside.js";
import { imaOut, readyOutside } from "./outfolk.js";
import { Hand } from "./hand.js";
import { POT } from "./boardplan.js";
import { isWide } from "./still.js";
const PI = Math.PI, V = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), D3 = (x, y, z) => new V(x, y, z).normalize();
export const needDown = () => Promise.all([readyOutside(), PP.ready("lulu"), ensureModels(["homesKit"])]);
/** where the pot stands, where the lamp has gone to, where Ima is when we come out (x, z); how fast she goes */
export const STEPAT = { pot: [0.10, 1.62], lamp: [5.35, 3.75], ima: [10.5, 5.2], pace: 0.95 };
const TOPOF = 0.045 + 0.200, LIT = new THREE.Color("#ffe9b0"), TIP = new V(), POTTOP = new V(STEPAT.pot[0], TOPOF + 0.03, STEPAT.pot[1]);
/** the pot she carries every evening, a dish towel tied over it, its ends in a knot */
export function covered() {
    const b = new Bag(), { pot, grip, cloth, knot } = POT; b.cyl(0.135, 0.125, 0.150, pot, 0, 0.075, 0, 0, 0, 0, 28).cyl(0.143, 0.143, 0.030, cloth, 0, 0.146, 0, 0, 0, 0, 28).ball(0.141, 0.042, 0.141, cloth, 0, 0.158, 0, 20); for (const g of [-1, 1]) b.add(new THREE.TorusGeometry(0.035, 0.009, 8, 14), grip, g * 0.150, 0.106, 0, PI / 2).box(0.085, 0.012, 0.034, knot, g * 0.045, 0.212, 0.014 * g, 0, g * 0.5, g * 0.4); b.ball(0.026, 0.022, 0.026, cloth, 0, 0.208, 0, 12); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; b.ball(0.022, 0.020, 0.012, i % 2 ? "#dcc47e" : cloth, Math.cos(a) * 0.141, 0.128, Math.sin(a) * 0.141, 8); } return b.done("Pot");
}
const HAND = [D3(0.62, -0.22, -0.70), D3(0.20, -0.98, 0.10), D3(-0.62, 0.42, 0.66), D3(-0.70, 0.25, 0.65)];
export class Down {
    constructor({ low = gfx.tier === "low", shadows = gfx.T.shadows } = {}) { this.k = { hand: 0, away: 0, lamp: 0 }; this.t = 0; this.low = low; this.ins(shadows); this.outs(shadows); this.show("lift"); }
    // ── the elevator and the lobby: at night there's one lamp in there, and the light in the cab
    ins(shadows) {
        const s = this.inside = makeSet({ light: "indoor", shadows, sky: "#0d0a10" }), own = x => { s.own(x); return x; }; s.keyLevel = 0.10; s.hemi.color.set("#b9b4d8"); s.hemi.groundColor.set("#4a3a34"); s.hemi.intensity = 0.42; s.sun.color.set("#8fa6e0"); s.sun.intensity = 0.25; s.sun.position.set(2, 7, 9); s.sun.target.position.set(0, 0, -1); s.sun.target.updateMatrixWorld();
        this.cab = buildCab(own); s.add(this.cab.g); this.cab.open(0); const h = this.hall = buildLobby(own); s.add(h.g); h.g.traverse(q => { if (q.isMesh && q.material.isMeshBasicMaterial && !q.material.map) q.material.color.set("#34426e"); });          // (the panes in the street door have daylight in them: at night they're dark blue, and the two lamps under the ceiling are off)
        const lit = new THREE.PointLight("#ffe0a8", 5.5, 5, 1.4), desk = new THREE.PointLight("#ffc27a", 3.2, 7, 1.5), pane = new THREE.PointLight("#7f9be8", 1.6, 5, 1.4); lit.position.set(0, 2.3, -5.0); desk.position.set(5.0, 1.75, -1.3); pane.position.set(0, 1.6, 4.4); s.scene.add(lit, desk, pane);
        const l = this.L = NB.lulu(); if (l.wear) l.wear({ bag: false, shades: false }); s.add(l.obj); l.obj.traverse(q => { if (q.isMesh) q.castShadow = true; }); hangs(l, own); this.at(0, -5.0); l.pose("stand", 0);
    }
    at(x, z, h = 0) { this.L.obj.position.set(x, 0, z); this.L.obj.rotation.y = h; }
    // ── the street
    outs(shadows) {
        const s = this.street = makeSet({ light: "night", shadows }), own = x => { s.own(x); return x; }; blue(s, 0.85); s.sun.position.set(-7, 16, 14); s.sun.target.position.set(3, 0, 3); s.sun.target.updateMatrixWorld(); Object.assign(s.sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); s.sun.shadow.camera.updateProjectionMatrix(); s.camera.far = 400;
        const F = this.front = new Front(own, s, { low: this.low }), E = new Evening(F); E.on(); F.opens(0); const door = new THREE.PointLight("#ffb45e", 9, 6.5, 1.3); door.position.set(-0.2, 1.7, 1.0); s.add(door);          // (warm, out of the glass door behind her)
        const p = this.pot = covered(); own(p.geometry); p.position.set(STEPAT.pot[0], 0.045, STEPAT.pot[1]); p.rotation.y = 0.5; p.castShadow = true; s.add(p);
        const k = new Kit(), [lx, lz] = STEPAT.lamp; k.cyl(0.05, 0.09, 3.1, "#2E3236", lx, 1.55, lz); k.cyl(0.15, 0.18, 0.12, "#2E3236", lx, 0.06, lz); const post = k.build("Lamp", { shadow: true }); post.traverse(q => { if (q.geometry) own(q.geometry); }); s.add(post);
        this.bulbM = own(new THREE.MeshBasicMaterial({ color: "#3a4060" })); const bulb = new THREE.Mesh(own(new THREE.SphereGeometry(0.21, 20, 14)), this.bulbM); bulb.position.set(lx, 3.24, lz); s.add(bulb); this.shine = new THREE.PointLight("#ffd08a", 0, 9, 1.3); this.shine.position.set(lx, 3.0, lz); s.add(this.shine);
        // (its light on the ground, painted on: there on a weak phone, too)
        const g = own(new THREE.RingGeometry(1e-3, 2.5, 40, 8)), P = g.attributes.position, c = new Float32Array(P.count * 3), q = new THREE.Color("#ffb75c"); for (let i = 0; i < P.count; i++) { const e = (1 - Math.min(1, Math.hypot(P.getX(i), P.getY(i)) / 2.5)) ** 1.6; c.set([q.r * e, q.g * e, q.b * e], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.rotateX(-PI / 2); this.poolM = own(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); const m = this.pool = new THREE.Mesh(g, this.poolM); m.position.set(lx, 0.012, lz); m.visible = false; m.renderOrder = 2; s.add(m);
        const i = this.ima = imaOut(z => z); i.mesh.material = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); i.mesh.material.color.setScalar(2.4);          /* (far down there, and one still has to see that it's her) */ i.mesh.geometry.computeVertexNormals(); i.mesh.scale.setScalar(1.0); s.add(i.mesh); this.none = new THREE.Matrix4().makeTranslation(0, -60, 0);          // (the pot isn't in her hands any more)
        this.H = new Hand({ size: 1, sleeve: 1.2, thin: 0.85 }); s.add(this.H.g); this.H.g.visible = false;
    }
    show(pic) { this.pic = pic; this.t = 0; this.set = pic === "step" ? this.street : this.inside; return this; }
    /** down, all the floors: k 0 … 1, from hers to the lobby */
    lift(k, floor = 8) { const f = Math.max(0, floor - k * floor), n = Math.ceil(f - 1e-6); this.cab.num(n > 0 ? String(n) : "L", n > 0 ? -1 : 0); this.rides = k > 0 && k < 1; this.cab.pass(this.rides ? f % 1 : -1); }
    get cam() {
        const w = isWide(), q = 0.10 * this.t; if (this.pic === "lift") return w ? { at: [0.52, 1.78, -7.5], to: [0.02, 1.62, -4.0], fov: 38 } : { at: [0.34, 1.76, -7.5], to: [0.02, 1.52, -4.0], fov: 50 };
        if (this.pic === "lobby") return w ? { at: [1.55, 1.52, -1.7 + q], to: [0.15, 1.26, 4.4], fov: 42 } : { at: [0.85, 1.55, -2.3 + q], to: [0.05, 1.22, 4.4], fov: 50 };
        return w ? { at: [-0.90, 0.64, 1.13], to: [6.0, 0.10, 4.30], fov: 57 } : { at: [-1.42, 0.74, 1.00], to: [5.0, -0.02, 3.42], fov: 56 };
    }
    update(dt) {
        this.t += dt; const c = this.cam, C = this.set.camera; C.position.set(...c.at); if (this.rides) C.position.y += 0.0025 * Math.sin(this.t * 31); C.lookAt(...c.to); if (Math.abs(C.fov - c.fov) > 1e-3) { C.fov = c.fov; C.updateProjectionMatrix(); } C.updateMatrixWorld();
        if (this.pic !== "step") { const l = this.L; if (l.on && l.on.shades) l.wear({ shades: false }); l.update(dt, { walk: this.v || 0 }); return; }          // (what she wears comes a moment later, and her glasses with it)
        this.k.away += STEPAT.pace * dt; const m = this.ima.mesh; m.position.set(STEPAT.ima[0] + this.k.away, 0, STEPAT.ima[1]); m.rotation.y = PI / 2; this.ima.walks(this.k.away).stays(this.none);
        const l = this.k.lamp; this.shine.intensity = 30 * l; this.bulbM.color.set("#3a4060").lerp(LIT, l); this.poolM.color.setScalar(0.85 * l); this.pool.visible = l > 0.01;
        const h = this.k.hand, H = this.H; H.g.visible = h > 0.01; if (h > 0.01) { const o = 1 - ease(h); H.grip = { g: 0.18, ix: 0.05, th: 0.4 }; TIP.set(STEPAT.pot[0] + 0.085 - 0.25 * o, TOPOF + 0.26 * o, STEPAT.pot[1] - 0.075 + 0.35 * o); H.put(TIP, ...HAND, dt); }
    }
    dispose() { this.H.free(); this.ima.dispose(); const f = this.L; f.obj.removeFromParent(); f.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); if (f.own) f.own.dispose(); this.inside.dispose(); this.street.dispose(); }
}
/** 5.11, the end, as it's played: S is the Scene that has this one on (walkin.js) */
export async function wayout(S, C, hears = () => {}) {
    const over = (s, f) => { const t0 = S.t; return S.when(() => { const k = cl((S.t - t0) / s); f(k); return k >= 1; }); };
    C.lift(0); await S.wait(0.7); hears("goes"); await over(4.4, k => { C.lift(k); }); await S.wait(0.45); hears("opens"); await over(0.9, k => { C.cab.open(ease(k)); }); await S.wait(0.15);
    // through the lobby, to the glass door
    C.show("lobby"); hears("walks"); C.v = 1.3; await over(3.7, k => { C.at(0, -0.9 + 4.85 * k); }); C.v = 0; hears("glass"); await S.wait(0.35);
    // nobody's there. The pot. (If nobody does anything, she lays her hand on it by herself)
    C.show("step"); S.use(C.street, null); await S.wait(1.3); C.used = await S.hand(() => POTTOP, 5); await over(0.9, k => { C.k.hand = k; }); hears("pot"); await S.wait(3.2);
    // …and then the lamp comes on, over there
    hears("again"); C.k.lamp = 1; await S.wait(0.07); C.k.lamp = 0.15; await S.wait(0.16); await over(0.35, k => { C.k.lamp = ease(k); }); await S.wait(5);
}
