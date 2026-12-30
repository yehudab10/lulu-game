// features/fivemin/nearear.js — BUBBE'S KITCHEN (chapter 4, 4.8): her ear from very near, the tiny screw behind it, Lulu's fingers; and her coat. People.js hands it out: await ready("bubbe", "lulu", "earring", "bubCoat").
//   THE EARRING  const e = earring(b, l);   b: bubbe(), l: lulu() (or null: nobody's hand). Her small ear, her hair and Mirel's earring on her left are the fine ones from now on.
//                e.place()        Lulu's chair: behind her left shoulder (her .obj, pose "unscrew"). Bubbe sits already
//                e.hold(true)     Lulu's thumb and first finger keep the screw, her other hand lies on Bubbe's shoulder; false: both hands in her lap
//                e.out = 0 … 6    how far the screw is out, every value in between, too · e.push = 0 … 1 the last one: first in, then left, and at 1 it's off
//                e.nudge = 0 … 1  how hard she presses just now. Only the screw and the drop show it; the ear never moves
//                e.swing(k)       the drop swings · e.glint = 0 … 1 a small light on it
//                e.give("ear" | "palm" | "held" | "fist"): in her ear · in Lulu's open right hand (pose "palm"; l.close = 0 … 1) · between her fingers, held out (pose "holdout") · in Bubbe's right fist (poses "fist", "lock", "coatSit"), only a bit of red looks out of it
//                e.view(tall, "ear" | "screw" | "side") -> { from, to, fov }: from 0.9 m through a narrow lens; from her side: the face of the ear, and the screw behind the lobe; Lulu stays visible. "screw": more from behind, hide Lulu (l.obj.visible is yours) in a wide picture; "side": more of the flower
//                e.fine(false)    the small ones again (a picture of the whole room), true: the fine ones
//                e.update(dt)     every frame, after b.update and l.update · e.free()
//   gem()        the earring by itself (a drawer, a table), 0.045 high; its middle is 0
//   BUBBE        poses: "wall" (sitting, hands in her lap, her thumb rubs the apron; b.hush = true: it stops) · "earSit" (her hand at her ear) · "lock" (a hand on a lock: 1.00 high, 0.40 before her, 0.12 to her right; still) · "drawer" (b.pull = 0 … 1: a drawer 0.66 high; 0.34 before her when it's shut, 0.20 nearer when it's open) · "fist" · "coatSit" (in the hall, the fist in her lap)
//   HER COAT     const c = intoCoat(b, l); c.place(): Lulu behind her with the coat by its shoulders. c.right = 0 … 1, then c.left = 0 … 1 (0.9 s each); c.done(): it's on her, wear({ coat: true }) and all. c.update(dt) every frame, after b and l
//                bubCoat()       the coat by itself: 0 is the middle between two hands that hold it, it hangs down 0.62, its front to +z
import * as THREE from "three";
import { models } from "../../models.js";
import { folkMaterial } from "./acting.js";
import { gfx } from "../../core/quality.js";
const near = n => models["fiveNear" + n + (gfx.tier === "low" ? "low" : "")] || models["fiveNear" + n] || models["fiveNear" + n + "low"];          // (for weak phones a light one, 17,000 triangles instead of 41,000; whichever was loaded, should that change on the way)
const V = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4, Y = new V(0, 1, 0), sin = Math.sin, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), A40 = 40 * PI / 180, mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), _v = new V(), _q = new Q();
/** the turn whose x, y, z are these (z and y are straightened, x follows) */
const frame = (z, y) => { z = z.clone().normalize(); y = y.clone().addScaledVector(z, -y.dot(z)).normalize(); return new Q().setFromRotationMatrix(new M4().makeBasis(y.clone().cross(z), y, z)); };
function piece(g, name, mat, casts = true) {
    let src; g.traverse(q => { if (q.isMesh && q.name === name) src = q; }); const o = src.geometry; o.userData.kept = true; if (!o.attributes.stuff) { o.setAttribute("stuff", o.attributes.uv); o.deleteAttribute("uv"); }
    const m = new THREE.Mesh(o, mat); m.name = "Near" + name; m.castShadow = casts; m.receiveShadow = false; if (o.morphAttributes.position) { m.updateMorphTargets(); m.morphTargetDictionary = src.morphTargetDictionary; } return m;          // (no shadows ON them: a lamp's shadow map is far too coarse for a picture 25 cm high; what's dark in there is painted in)
}
const DROP = [0, -0.0165, 0.0092], SCREW = -0.0052, HELD = -0.0212;
export function gem() { const g = new THREE.Group(), r = new THREE.Group(), mat = folkMaterial(); g.name = "Earring"; for (const n of ["Earring", "Drop", "Screw"]) { const m = g[n] = piece(near("ear"), n, mat); if (n === "Drop") m.position.set(...DROP); if (n === "Screw") m.position.z = SCREW - 0.006; r.add(m); } r.position.y = 0.014; g.add(r); return g; }
let star = null;
function glint() {
    if (!star) { const s = new THREE.Shape(); for (let i = 0; i < 16; i++) { const r = i % 4 === 0 ? 1 : i % 2 ? 0.11 : 0.20, a = i * PI / 8; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, sin(a) * r); } star = new THREE.ShapeGeometry(s); star.userData.kept = true; }
    const m = new THREE.Mesh(star, new THREE.MeshBasicMaterial({ color: "#fff3cf", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.name = "Glint"; m.visible = false; m.onBeforeRender = (r, s, c) => { m.parent.getWorldQuaternion(_q).invert(); m.quaternion.copy(_q.multiply(c.getWorldQuaternion(new Q()))); }; return m;
}
const nearSkin = [0.97, 1.09, 1.13];          // (this near, in the light of a lamp, she would look sore: less red, a little lighter)

class Ear {
    constructor(b, l) {
        const E = near("ear"); let I = {}; E.traverse(q => { if (q.userData && q.userData.lobe) I = q.userData; }); const at = v => new V(...v).sub(b.at0.head);
        Object.assign(this, { b, l, out: 0, push: 0, nudge: 0, glint: 0, holds: false, where: "ear", t: 0, p: 0, sw: 0, sv: 0 }); this.was = b.bodyMesh.material; this.soft = folkMaterial({ ...b.def.style, skin: nearSkin });
        const r = this.root = new THREE.Group(); r.name = "NearEar"; b.B.head.add(r); for (const n of ["Side", "Ear"]) { const o = piece(E, n, this.soft); o.position.copy(b.at0.head).negate(); r.add(o); }
        this.W = new V(...I.out); this.lobe = at(I.lobe); const e = this.ring = new THREE.Group(); e.position.copy(this.lobe); e.quaternion.setFromRotationMatrix(new M4().makeBasis(new V(...I.face).negate(), Y, this.W)); r.add(e);
        this.g = gem(); this.g.children[0].position.y = 0; this.star = glint(); this.star.position.set(-0.004, 0.004, 0.016); this.g.children[0].add(this.star);
        if (l) { const m = folkMaterial(l.def.style); this.pinch = piece(near("hand"), "Pinch", m, false); this.palm = piece(near("hand"), "Palm", m, false); this.palm.scale.x = -1; const k = l.info.hs / 0.96, ad = new V(-sin(A40), -Math.cos(A40), 0), pn = new V(Math.cos(A40), -sin(A40), 0), q = new M4().makeBasis(new V(0, 0, 1).negate(), pn, ad); this.palm.quaternion.setFromRotationMatrix(q); this.palm.position.copy(ad).multiplyScalar(0.066 * k); l.B.handR.add(this.palm); this.palm.visible = false; r.parent.add(this.pinch); this.pinch.visible = false; }
        this.at = new V(); this.f = new V(); this.pn = new V(); this.fine(true); this.give("ear"); this.update(0);
    }
    /** which ear is drawn */
    fine(on = true) { const b = this.b; this.isFine = this.root.visible = on; b.near = on; b.bodyMesh.material = b.faceMesh.material = on ? this.soft : this.was; b.faceMesh.receiveShadow = !on; this.dress(); return this; }
    dress() { const has = this.where === "ear"; this.b.wear({ earring: has && !this.isFine }); const l = this.l; if (l) { this.pinch.visible = this.holds && has && this.isFine; this.palm.visible = this.where === "palm"; l.wear({ handR: !(this.pinch.visible || this.palm.visible) }); } }
    place() { const l = this.l, b = this.b, y = b.obj.rotation.y; l.obj.rotation.y = y - 0.26; l.obj.position.set(0.32, 0, -0.50).applyAxisAngle(Y, y).add(b.obj.position); l.pose("unscrew", 0); l.tuck("L"); l.ear = this; l.update(0, { sit: true }); this.update(0); l.update(0, { sit: true }); return this; }
    hold(on = true) { this.holds = on; if (this.l) this.l.ear = this; this.dress(); return this; }
    swing(k = 1) { this.sv += 5 * k; return this; }
    give(to) {
        const g = this.g, { l, b } = this; this.where = to; g.removeFromParent(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); g.children[0].position.y = to === "ear" ? 0 : 0.014;
        if (to === "ear") this.ring.add(g); else if (to === "palm") { this.palm.add(g); g.scale.setScalar(0.74); g.position.set(0.004, 0.0080, 0.002); g.rotation.set(-1.30, 0.20, 0.7); } else if (to === "held") { l.B.propR.add(g); g.position.set(0.004, -0.012, 0.030); } else { b.B.propR.add(g); g.position.set(0.008, -0.014, -0.008); g.rotation.set(0.3, 0.6, 0.2); }
        if (to === "ear") { this.out = this.push = 0; } this.dress(); return this;
    }
    update(dt) {
        this.t += dt; const { l } = this, o = clamp(this.push), press = Math.max(clamp(this.nudge), o > 0 && o < 0.4 ? sin(PI * o / 0.4) : 0), left = ease((o - 0.36) / 0.44), away = ease((o - 0.80) / 0.20), G = this.g, k = 1 - Math.exp(-dt * 24); const p0 = this.p; this.p = dt ? p0 + (press - p0) * k : press;
        // the drop is what shows it
        this.sv += (-this.sw * 170 - this.sv * 2.6) * dt + (this.p - p0) * 1.5; this.sw = clamp(this.sw + this.sv * dt, -0.6, 0.6); G.Drop.rotation.set(0.35 * this.sw, 0, this.sw + (this.where === "ear" ? 0.008 * sin(this.t * 1.9) : 0));
        const s = clamp(this.out, 0, 7), z = SCREW - 0.00085 * s - 0.0060 * left + 0.0007 * this.p; if (this.where === "ear") { G.Screw.position.z = z; G.Screw.rotation.z = s * 0.62 + left * 5.2 + 0.03 * this.p; G.position.set(0.004 * away, -0.006 * away, 0.020 * away); }
        this.star.visible = this.glint > 0.01; if (this.star.visible) { this.star.material.opacity = clamp(this.glint); this.star.scale.setScalar(0.004 + 0.012 * clamp(this.glint)); this.star.rotation.z = 0.2; }
        if (!l) return this; const mt = this.palm.morphTargetInfluences; mt[this.palm.morphTargetDictionary.close] = clamp(l.close || 0);
        // the two fingers are where the screw is; her arm goes after them. A turn goes in small ones: let go, take it again
        const P = this.pinch, turn = 0.16 * sin(this.t * 1.3) * 0.12 + 0.10 * this.p + (left > 0 && left < 1 ? 0.42 * sin(left * PI * 5) : 0) + 0.10 * (s % 1); this.ring.updateWorldMatrix(true, false); _v.set(0, 0, HELD + (this.where === "ear" ? G.Screw.position.z + G.position.z : SCREW)).applyQuaternion(this.ring.quaternion).add(this.ring.position); P.position.copy(_v);
        _q.setFromAxisAngle(new V(0, 0, 1), turn); const e = this.ring.quaternion, d = new V(...FROM).applyQuaternion(_q).applyQuaternion(e), n = new V(0, 0, 1).cross(new V(...FROM)); if (n.y < 0) n.negate(); n.z += ROLL; n.applyQuaternion(_q).applyQuaternion(e); P.quaternion.copy(frame(d, n));
        P.updateWorldMatrix(true, false); this.at.set(-0.0268, -0.0085, -0.136); P.localToWorld(this.at); const W = P.getWorldQuaternion(new Q()); this.f.set(0, 0, 1).applyQuaternion(W); this.pn.set(0, -1, 0).applyQuaternion(W); return this;
    }
    view(tall = false, name = "ear") { const S = { side: [0.86, 0.08, 0.16], ear: [0.87, 0.07, -0.15], screw: [0.74, 0.08, -0.50] }[name], m = this.b.B.head, d = new V(...S).normalize(); m.updateWorldMatrix(true, false); const g = q => m.localToWorld(q.add(this.lobe)); return { from: g(d.clone().multiplyScalar(0.9)), to: g(new V(0, tall ? 0.006 : 0.010, tall ? -0.012 : -0.022)), fov: tall ? 17 : 14 }; }
    free() { this.fine(false); this.root.removeFromParent(); this.g.removeFromParent(); if (this.l) { this.pinch.removeFromParent(); this.palm.removeFromParent(); this.l.ear = null; this.l.tuck("L", false); this.l.wear({ handR: true }); } this.star.material.dispose(); }
}
const ROLL = 0.22, FROM = [-0.62, 0.62, 0.30];          // (where the two fingers point, seen from the earring: x to the back of her head, y up, z out of the ear)
export const earring = (b, l = null) => new Ear(b, l);

// ───────────── her coat ─────────────
export function bubCoat() { const g = new THREE.Group(), mat = folkMaterial(); g.name = "BubCoat"; for (const n of ["Body", "SleeveL", "SleeveR"]) { const m = g[n] = piece(models.fiveBubcoat, n, mat); m.receiveShadow = true; g.add(m); } return g; }
class Coat {
    constructor(b, l) { this.b = b; this.l = l; this.c = bubCoat(); this.right = this.left = 0; b.wear({ coat: false, inL: false, inR: false }); }
    place() { const { b, l } = this, y = b.obj.rotation.y; l.obj.rotation.y = y; l.obj.position.set(0, 0, -0.60).applyAxisAngle(Y, y).add(b.obj.position); l.pose("coatfor", 0); l.carry(this.c); b.pose("sleeves", 0.4); this.set(); return this; }
    set() { const { b, l, c } = this, r = clamp(this.right), f = clamp(this.left); b.sleeve = [f, r]; l.coatUp = (r + f) / 2; const a = r > 0.46, q = f > 0.46; if (a !== this.a || q !== this.q) { this.a = a; this.q = q; b.wear({ inR: a, inL: q }); c.SleeveR.visible = !a; c.SleeveL.visible = !q; } }
    update() { this.set(); return this; }
    done() { const { b, l } = this; l.carry(null); this.c.removeFromParent(); b.wear({ inL: undefined, inR: undefined }); b.outside(true); return this; }
}
export const intoCoat = (b, l) => new Coat(b, l);

// ───────────── how they sit and stand there ─────────────
export function bubbes({ R0, BELLY, B1, B2 }) {
    const FIST = { h: [-0.060, 0.735, 0.255], e: [-1, -0.5, -0.4], f: [0.72, 0.42, 0.40], p: [0.42, -0.10, -0.90], g: 0.95, ix: 0.9, th: 0 }, IN = (g, k) => {          // one arm into a sleeve: down beside her, back and up into the hole, through, and forward out of the end of it
        const K = [[0, [g * 0.215, 0.610, 0.050], [g * 0.1, -1, 0.05]], [0.30, [g * 0.225, 0.650, -0.175], [g * 0.1, -0.75, -0.65]], [0.48, [g * 0.215, 0.600, -0.140], [g * 0.1, -0.95, -0.3]], [0.78, [g * 0.275, 0.640, 0.130], [g * 0.35, -0.6, 0.7]], [1, [g * 0.150, 0.700, 0.215], [-g * 0.60, 0.05, 0.75]]]; let i = 0; while (i < 3 && k > K[i + 1][0]) i++; const [a, h, f] = K[i], [b, h2, f2] = K[i + 1], q = ease((k - a) / (b - a)); return { h: mix(h, h2, q), e: [g * 0.7, 0.1, -1], f: mix(f, f2, q), p: [-g, -0.1, 0.1], g: 0.35 };
    };
    return {
        // her face to the wall. Her thumb goes over the hem of the apron, until it stops
        wall: { ...B1, ...R0, ...B1, ...B2, head: [0.02, 0, 0], L: { ...B2.L, h: [0.062, 0.522, 0.262] }, R: { ...B2.R, h: [-0.052, 0.536, 0.268], g: 0.42, th: 0.5 }, live(S, t, p) { p.rub = (p.rub ?? 1) + ((p.hush ? 0 : 1) - (p.rub ?? 1)) * 0.12; const a = sin(t * 4.4) * p.rub; S.R.th = 0.5 + 0.34 * a; S.R.h[0] += 0.005 * a; S.R.h[2] += 0.003 * a; } },
        lock: { ...R0, stiff: true, spine: [0.06, -0.06, 0], chest: [0.05, -0.08, 0], head: [0.05, 0.08, 0], L: { ...BELLY.L, h: [0.090, 0.700, 0.240] }, R: { h: [-0.128, 0.948, 0.332], e: [-1, -0.9, -0.2], f: [0.10, 0.62, 0.78], p: [0.35, -0.60, 0.42], g: 0.55, ix: 0.40, th: 0.85 } },
        drawer: { ...R0, stiff: true, spine: [0.10, 0, 0], chest: [0.09, 0, 0], head: [0.12, 0, 0], fL: [0.085, 0, -0.03, 0.24, 0], fR: [-0.085, 0, 0.015, -0.24, 0], L: { h: [0.105, 0.690, 0.285], e: [1, -0.1, -0.7], f: [-0.10, -0.25, 0.96], p: [0, -0.96, -0.25], g: 0.80, th: 0.7 }, R: { ...FIST, h: [-0.075, 0.760, 0.205] }, live(S, t, p) { const k = clamp(p.pull || 0); S.L.h[2] -= 0.175 * k; S.L.h[1] += 0.012 * k; S.chest[0] -= 0.07 * k; S.hips[2] -= 0.030 * k; S.head[0] += 0.10 * k; } },
        fist: { ...R0, ...BELLY, L: { ...BELLY.L, h: [0.060, 0.690, 0.262] }, R: FIST },
        coatSit: { ...R0, ...B1, L: { ...B2.L, h: [0.105, 0.500, 0.250], f: [-0.25, -0.05, 0.96], g: 0.25 }, R: { h: [-0.055, 0.560, 0.270], e: [-1, -0.3, -0.5], f: [0.40, -0.05, 0.90], p: [0.90, -0.10, -0.40], g: 0.95, ix: 0.9, th: 0 }, head: [0.10, 0, 0.02], chest: [0.09, 0, 0] },
        sleeves: { ...R0, stiff: true, live(S, t, p) { const [l, r] = p.sleeve || [0, 0]; S.L = IN(1, l); S.R = IN(-1, r); const a = sin(PI * clamp(r)), b = sin(PI * clamp(l)); S.chest[1] += 0.20 * (b - a); S.spine[1] += 0.08 * (b - a); S.chest[2] += 0.07 * (a - b); S.head[1] -= 0.30 * (a - b); S.head[0] += 0.05 * (a + b); } },
    };
}
export function lulus(L0, L1, LAP, SIDES) {
    const PALM = { h: [-0.085, 1.075, 0.300], e: [-1, -0.8, -0.1], f: [0.34, -0.06, 0.94], p: [0.05, 1, 0.06], g: 0.10, th: 0.10 };
    return {
        // on a chair behind somebody's shoulder. With .ear (earring()) her right hand is at the screw, the other one lies on that shoulder
        unscrew: { ...L1, ...LAP, spine: [0.22, 0.10, 0], chest: [0.22, 0.12, 0], neck: [0.03, 0, 0], head: [-0.10, -0.10, 0.04], live(S, t, p) { const E = p.ear; if (!E || !E.holds) return; p.obj.updateWorldMatrix(true, false); const q = p.obj.getWorldQuaternion(_q).invert(), a = S.R; _v.copy(E.at); p.obj.worldToLocal(_v); a.h = _v.toArray(); a.f = _v.copy(E.f).applyQuaternion(q).toArray(); a.p = _v.copy(E.pn).applyQuaternion(q).toArray(); a.e = [-0.9, -0.9, -0.2]; const L = S.L; E.b.B.chest.updateWorldMatrix(true, false); _v.set(0.115, 0.120, -0.105); E.b.B.chest.localToWorld(_v); p.obj.worldToLocal(_v); L.h = _v.toArray(); L.e = [1, -0.6, -0.2]; L.f = [-0.45, 0.10, 0.88]; L.p = [-0.10, -0.98, 0.10]; L.g = 0.16; } },
        palm: { ...L0, ...SIDES, spine: [0.04, 0, 0], chest: [0.08, 0, 0], head: [0.16, -0.08, 0], R: PALM, live(S, t, p) { S.R.g = 0.10 + 0.35 * clamp(p.close || 0); } },
        holdout: { ...L0, ...SIDES, spine: [0.05, 0.05, 0], chest: [0.06, 0.08, 0], head: [0.02, -0.04, 0.05], R: { h: [-0.110, 1.080, 0.390], e: [-1, -0.9, -0.1], f: [0.14, 0.22, 0.95], p: [0.90, -0.30, -0.10], g: 0.70, ix: 0.52, th: 0.95 } },
        // a coat by its shoulders, for somebody shorter to get into: it goes a little down and round with every sleeve
        coatfor: { ...L0, hips: [0, -0.030, -0.015], spine: [0.10, 0, 0], chest: [0.08, 0, 0], head: [0.06, 0, 0.03], L: { h: [0.132, 0.945, 0.300], e: [1, -0.4, -0.5], f: [-0.10, 0.10, 0.98], p: [-0.35, -0.90, 0.05], g: 0.72, th: 0.7 }, R: { h: [-0.132, 0.945, 0.300], e: [-1, -0.4, -0.5], f: [0.10, 0.10, 0.98], p: [0.35, -0.90, 0.05], g: 0.72, th: 0.7 }, live(S, t, p) { const [l, r] = (p.load && p.coatUp !== undefined) ? [p.coatUp, p.coatUp] : [0, 0]; for (const s of "LR") { S[s].h[1] += 0.012 * sin(PI * 2 * l) + 0.020 * r; S[s].h[2] += 0.030 * r; } } },
    };
}
