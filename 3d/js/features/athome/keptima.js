// features/athome/keptima.js — IMA, TWICE (7.9 B, lastkept.js): as large as life in front of the awning, when the glass door swings open all by itself; and at the end of Lulu's hall, where somebody has laid two cloths. Nobody says a word.
//     const D = new Door(): another picture (S.looks(D)): D.cut("door" | "up"), D.k { opens 0 … 1, up 0 … 1: she looks up, turn 0: to the door … 1: to whoever looks down at her, x: how far in she's gone } · const E = endofhall(S, W): the last room in the small house; E.comes(k): she's at the door … she sits, E.lamp(k): 0 where it stood … 1 by the table, E.post: where a finger goes, E.eats
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import * as PP from "../fivemin/people.js";
import { Bag } from "../fivemin/guests.js";
import { platz } from "../fivemin/platz.js";
import { hand } from "../fivemin/upstairs.js";
import { Front } from "./front.js";
import { Evening, blue } from "./outside.js";
import { covered } from "./doorstep.js";
import { sat, stood } from "./fullroom.js";
import { letsGo } from "./hand.js";
import { isWide } from "./still.js";
import { V3, PI, cl, lerp, soft } from "./stays.js";
const SIDES = k => ({ L: hand(k, 1, [0.175, 0.99, 0.29], [1, -0.6, -0.3], [-0.2, 0.1, 0.95], [-0.95, 0.1, 0], { g: 0.45 }), R: hand(k, -1, [0.175, 0.99, 0.29], [1, -0.6, -0.3], [-0.2, 0.1, 0.95], [-0.95, 0.1, 0], { g: 0.45 }) });
const ima = () => { const p = PP.ima(), k = p.obj.scale.y; if (p.wear) p.wear({ towel: false }); p.def = { ...p.def, poses: { ...p.def.poses, pot9: { ...p.def.poses.stand, ...stood, ...SIDES(k) }, potwalk9: { ...p.def.poses.walk, ...SIDES(k) }, sits9: { ...p.def.poses.sit, ...sat(k, p, 0.47), spine: [0.06, 0, 0], chest: [0.06, 0, 0], head: [0, 0, 0] } } }; return p; }, pots = (p, own) => { const q = covered(); own(q.geometry); const k = p.obj.scale.y; q.scale.setScalar(1 / k); q.position.set(0, 0.88 / k, 0.30 / k); p.obj.add(q); return q; };
// ── the street, in the evening
export class Door {
    constructor() {
        const s = this.set = makeSet({ light: "night", shadows: gfx.T.shadows }), own = x => { s.own(x); return x; }; blue(s, 1.25); s.hemi.color.set("#D2C2C6"); s.hemi.intensity *= 1.5; s.sun.position.set(-7, 14, 14); s.sun.target.position.set(0, 0, 2); s.sun.target.updateMatrixWorld(); s.camera.far = 400;
        const F = new Front(own, s, { low: gfx.tier === "low" }), E = this.E = new Evening(F); E.on(); F.opens(0); const l = this.l = new THREE.PointLight("#ffb45e", 9, 7.5, 1.3); l.position.set(0.5, 1.8, 1.3); s.add(l);
        // the glass door's right half: behind it it's bright
        const basic = (c, o) => own(new THREE.MeshBasicMaterial({ color: c, ...o })), box = (w, h, d, m, to) => { const q = new THREE.Mesh(own(new THREE.BoxGeometry(w, h, d)), m); to.add(q); return q; }, in_ = this.in_ = box(1.20, 2.48, 0.012, basic("#ffe7b0"), s.scene); in_.position.set(0.70, 1.36, 0.345); const floor = box(1.20, 0.50, 0.012, basic("#c99a5c"), s.scene); floor.position.set(0.70, 0.37, 0.352);
        const leaf = this.leaf = new THREE.Group(); leaf.position.set(1.30, 1.36, 0.37); s.scene.add(leaf); const brass = own(new THREE.MeshStandardMaterial({ color: "#C99F45", roughness: 0.35, metalness: 0.4 })); for (const [x, y, w, h] of [[-0.60, 1.20, 1.20, 0.10], [-0.60, -1.20, 1.20, 0.16], [-0.03, 0, 0.07, 2.5], [-1.17, 0, 0.07, 2.5]]) box(w, h, 0.05, brass, leaf).position.set(x, y, 0); box(0.05, 0.9, 0.05, brass, leaf).position.set(-1.08, 0, 0.07); box(1.10, 2.3, 0.01, basic("#ffd48a", { transparent: true, opacity: 0.45, depthWrite: false }), leaf).position.set(-0.60, 0, 0);
        const p = this.p = ima(); s.scene.add(p.obj); this.pot = pots(p, own); p.obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); p.pose("pot9", 0); this.k = { opens: 0, up: 0, turn: 0, x: 0 }; this.was = 0; this.shot = "door"; this.t = 0; this.lit = 0;
        { const f = p.fade; p.fade = k => f.call(p, Math.max(k, this.lit)); }          // (fivemin/guard.js sets it before every picture, by how near the lens is)
    }
    get camera() { return this.set.camera; }
    show() { this.set.show(); }
    cut(n) { this.shot = n; this.t = 0; }
    update(dt) {
        this.t += dt; const { opens, up, turn, x } = this.k, steps = dt > 0 && Math.abs(turn - this.was) / dt > 0.25, p = this.p, w = isWide(), c = this.camera; this.leaf.rotation.y = 1.75 * opens; this.l.intensity = 9 + 16 * opens; const z = lerp(3.05, -0.35, x); p.obj.position.set(lerp(-0.05, 0.62, cl(x * 1.6)), x > 0.62 ? 0.02 : 0, z); p.obj.rotation.y = lerp(lerp(PI - 0.55, PI, soft(x * 4)), 0.75, turn); this.was = turn; { /* (she goes into the light: gone before the bright pane behind the door could cut off her arms, then all but her skirt) */ this.lit = cl((0.80 - z) / 0.42); p.fade(0); p.obj.visible = this.lit < 1; }
        p.look(up > 0.5 ? this.camera.position : new V3(0.7, 1.45, 0.3)); p.update(dt, { walk: x > 0 && x < 1 ? 0.9 : steps ? 0.4 : 0 }); this.E.update(dt);
        const S = this.shot === "up" ? (w ? { at: [1.6, 7.4, 6.6], to: [0.0, 1.05, 3.0], f: 22 } : { at: [1.6, 7.4, 6.6], to: [0.0, 1.05, 3.0], f: 30 }) : w ? { at: [-3.3, 1.55, 4.7], to: [0.30, 1.35, 1.6], f: 40 } : { at: [-2.5, 1.60, 7.0], to: [0.10, 1.42, 1.6], f: 42 }; c.position.set(...S.at); c.lookAt(...S.to); c.fov = S.f; c.updateProjectionMatrix(); c.updateMatrixWorld();
    }
    drops() { if (this.gone) return; this.gone = true; delete this.p.fade; this.p.fade(0); letsGo(this.p); this.set.scene.traverse(o => { if (o.geometry && !o.geometry.userData.kept) o.geometry.dispose(); }); this.set.dispose(); }
}
// ── the last room of her hall
export function endofhall(S, W) {
    const own = S.R.own, H = W.H, x0 = H.room(S.flat.plan.n), g = new THREE.Group(); g.position.set(x0, 0.01, 0); S.set.add(g); const put = (b, n, to = g) => { const m = b.done(n); own(m.geometry); m.castShadow = m.receiveShadow = false; to.add(m); return m; };
    { const b = new Bag(), Y = 0.80; for (const [s, a, c] of [[-1, "#6f9fb5", "#f3efe4"], [1, "#d9795a", "#f6ecd0"]]) { const x = s * 0.46; b.box(0.46, 0.010, 0.62, c, x, Y + 0.006, 1.30); for (let i = 0; i < 4; i++) b.box(0.46, 0.011, 0.045, a, x, Y + 0.007, 1.07 + i * 0.155); for (let i = 0; i < 3; i++) b.box(0.045, 0.012, 0.62, a, x - 0.15 + i * 0.15, Y + 0.007, 1.30); b.cyl(0.125, 0.075, 0.065, "#fbf6e8", x, Y + 0.045, 1.30, 0, 0, 0, 20).cyl(0.108, 0.108, 0.004, "#e0a24a", x, Y + 0.074, 1.30, 0, 0, 0, 18); } put(b, "TwoCloths"); }
    const p = platz(), i = ima(); p.coat(3); p.shoes(false); p.holds({ pen: 0, book: 0, rule: false }); g.add(p.obj, i.obj); p.obj.position.set(-1.12, 0.02, 1.27); p.obj.rotation.y = PI / 2; p.pose("sit", 0); const pot = covered(); own(pot.geometry); pot.castShadow = false; pot.position.set(0, 0.805, 1.12); g.add(pot);
    // the lamp: on the floor, its shade wide and low
    const l = new THREE.Group(); g.add(l); put(new Bag().cyl(0.17, 0.20, 0.05, "#6a4a30", 0, 0.025, 0, 0, 0, 0, 22).cyl(0.022, 0.022, 1.46, "#6a4a30", 0, 0.76, 0, 0, 0, 0, 10), "TheirLamp", l); const sh = new THREE.Mesh(own(new THREE.CylinderGeometry(0.17, 0.33, 0.34, 24, 1, true)), own(new THREE.MeshBasicMaterial({ color: "#ffcf7a", side: THREE.DoubleSide }))); sh.position.y = 1.56; l.add(sh); const light = new THREE.PointLight("#FFC468", 0, 6.5, 1.3); light.position.set(-0.10, 1.36, 0.10); l.add(light);
    const E = { g, ima: i, platz: p, post: new V3(), on: false, show(a) { E.on = a; g.visible = a; light.intensity = a ? E.lit : 0; return E; }, lit: 5,
        /** 0: in the doorway at the back … 1 at her chair, and she sits */
        comes(k) { const a = cl(k / 0.62), b = cl((k - 0.66) / 0.34), c = soft(cl((k - 0.62) / 0.22)), o = i.obj; /* (past the end of the table, and in from the side: a chair's in the way) */ o.position.set(lerp(1.60, 1.12, soft(a)), 0.02, lerp(lerp(-2.2, 0.66, a), 1.27, soft(b))); o.rotation.y = lerp(0, -PI / 2, c); { const q = new V3(0, 0.96, 0.32).applyAxisAngle(new V3(0, 1, 0), o.rotation.y).add(o.position); pot.position.copy(q).lerp(new V3(0, 0.805, 1.12), c); pot.position.y += 0.14 * Math.sin(PI * c); } if (b > 0 && !E.sat) { E.sat = true; i.pose("sits9", 0.5); } if (b <= 0) { E.sat = false; } E.walks = k > 0 && a < 1 ? 0.9 : 0; return E; },
        lamp(k) { const e = soft(k); l.position.set(lerp(2.02, 0.34, e), 0, lerp(-1.60, 0.28, e)); E.lit = lerp(5, 9, e); light.intensity = E.on ? E.lit : 0; W.glows(e); E.post.set(x0 + l.position.x + 0.14, 1.58, l.position.z + 0.10); return E; },
        free() { letsGo(p); letsGo(i); },
        update(dt) { if (!E.on) return; p.look(i.B.head); i.look(p.B.head); p.update(dt, { sit: true }); i.update(dt, { walk: E.walks || 0, sit: !!E.sat }); } };
    i.pose("stand", 0); E.comes(1).lamp(0).show(false); return E;
}
