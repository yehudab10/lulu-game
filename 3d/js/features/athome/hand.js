// features/athome/hand.js — LULU'S HAND WITH HER SLEEVE, AND NOTHING ELSE OF HER: her own figure (fivemin/lulu.js, so the sleeve is what the player wears), of which only the right arm is drawn.
// armOnly(L, true | false): for a figure somebody else poses · Hand: a hand one puts somewhere: where the fingertips are, which way they point, where the elbow is.
import * as THREE from "three";
import * as F from "../fivemin/neighbors.js";
const V = THREE.Vector3, UP = new V(0, 1, 0), ARM = /^(armR|foreR|handR|(fg|ix|th)R\d|ForeArmR|HangR|UpArmR)$/;
/** The triangles of this mesh that hang on her right arm, as a geometry of its own (same points, an index of its own). */
function cut(m) {
    const q = m.geometry, J = q.attributes.skinIndex, W = q.attributes.skinWeight, on = m.skeleton.bones.map(b => ARM.test(b.name)), ok = new Uint8Array(J.count); for (let i = 0; i < J.count; i++) { let w = 0, a = 0; for (let k = 0; k < 4; k++) { const x = W.getComponent(i, k); a += x; if (on[J.getComponent(i, k)]) w += x; } ok[i] = w > a * 0.5 ? 1 : 0; }
    const ix = q.index, n = ix ? ix.count : J.count, out = []; for (let i = 0; i < n; i += 3) { const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, c = ix ? ix.getX(i + 2) : i + 2; if (ok[a] && ok[b] && ok[c]) out.push(a, b, c); }
    const g = new THREE.BufferGeometry(); for (const k in q.attributes) g.setAttribute(k, q.attributes[k]); g.boundingSphere = q.boundingSphere; g.setIndex(out); return g;
}
/** Call it every frame while it's on: what she wears may come later than she does. */
export function armOnly(L, on = true) {
    const S = L.arm_ || (L.arm_ = { on: false, cut: new Map(), off: [] }); if (!on) { if (!S.on) return L; S.on = false; for (const [m, c] of S.cut) if (m.geometry === c.g) m.geometry = c.was; for (const c of S.cut.values()) c.g.setIndex(null); S.cut.clear(); for (const o of S.off) o.layers.enable(0); S.off = []; return L; }
    S.on = true; for (const m of [L.bodyMesh, L.clothMesh]) { if (!m || !m.geometry.attributes.skinIndex) continue; const c = S.cut.get(m); if (c && m.geometry === c.g && c.ix === (c.was.index && c.was.index.array)) continue; const was = c && m.geometry === c.g ? c.was : m.geometry; m.geometry = was; const g = cut(m); S.cut.set(m, { g, was, ix: was.index && was.index.array }); m.geometry = g; if (c) c.g.dispose(); }
    L.obj.traverse(o => { if ((o.isMesh || o.isSprite) && o !== L.bodyMesh && o !== L.clothMesh && o.layers.isEnabled(0)) { o.layers.disable(0); S.off.push(o); } }); return L;
}
/** From the wrist to where two fingertips meet, in her meters. */
export const TIPS = 0.105;
/** Somebody goes for good: her bones' picture and the body that's only hers go, too (what everybody shares stays) */
export function letsGo(f) { f.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); if (o.geometry && !o.geometry.userData.kept) o.geometry.dispose(); }); if (f.free) f.free(); if (f.own) f.own.dispose(); f.obj.removeFromParent(); }
export class Hand {
    constructor({ size = 1, sleeve = 1.2, thin = 1, who = F.lulu } = {}) {          // (who: somebody else's hand, in somebody else's sleeve)
        const L = this.L = who(), me = this; this.size = size; this.sleeve = sleeve; this.thin = thin; this.g = new THREE.Group(); this.g.add(L.obj); this.want = null; this.grip = { g: 0.3, ix: 0.34, th: 0.62 }; const P = L.def.poses; P.athomeHand = { ...P.stand, stiff: true, live(S, t, p) { if (p !== L || !me.want) return; const q = me.want; S.R = { h: q.h, e: q.e, f: q.f, p: q.p, ...me.grip }; } }; L.pose("athomeHand", 0); this.sh = L.at0.armR.clone(); L.fade = () => {};          // (she isn't drawn, only her arm: nobody's face can come too near the lens)
    }
    /** tip: where the fingertips are · f: which way they point · palm: which way the palm looks · fore: from the wrist to the elbow · up: from the elbow to the shoulder (directions in the world) */
    put(tip, f, palm, fore, up, dt = 1 / 30) {
        const s = this.size, L = this.L, w = this.wrist = tip.clone().addScaledVector(f, -TIPS * s).addScaledVector(palm, -0.030 * s), E = w.clone().addScaledVector(fore, L.len.fo * 0.985 * s), Sh = E.clone().addScaledVector(up, L.len.up * 0.985 * s); this.g.scale.setScalar(s); this.g.rotation.y = Math.PI; const Q = this.g.quaternion, I = Q.clone().invert(); this.g.position.copy(Sh).sub(this.sh.clone().multiplyScalar(s).applyQuaternion(Q));
        const loc = v => v.clone().applyQuaternion(I).toArray(), h = w.clone().sub(this.g.position).applyQuaternion(I).divideScalar(s), mid = w.clone().add(Sh).multiplyScalar(0.5); this.want = { h: h.toArray(), f: loc(f), p: loc(palm), e: loc(E.sub(mid).normalize()) }; this.pull(false); L.update(dt, {}); armOnly(L); this.g.updateMatrixWorld(true); this.sh.setFromMatrixPosition(L.B.armR.matrixWorld).sub(this.g.position).applyQuaternion(I).divideScalar(s); this.pull(true);
    }
    /** Her sleeve goes on for a while longer than her arm: so that it leaves the picture and doesn't end in it. */
    pull(on) { const { armR: A, foreR: E } = this.L.B, [a, e] = this.at || (this.at = [A.position.clone(), E.position.clone()]); A.position.copy(a); E.position.copy(e); if (!on) return; const x = e.clone().multiplyScalar(this.sleeve / this.size / e.length()); E.position.add(x); A.position.sub(x.applyQuaternion(A.quaternion)); if (this.thin !== 1) { const W = this.L.B.handR, q = W.position.toArray().map(Math.abs), i = q.indexOf(Math.max(...q)), k = this.thin; E.scale.set(k, k, k).setComponent(i, 1); W.scale.set(1 / k, 1 / k, 1 / k).setComponent(i, 1); } this.g.updateMatrixWorld(true); }
    free() { for (const c of this.L.arm_ ? this.L.arm_.cut.values() : []) c.g.dispose(); armOnly(this.L, false); letsGo(this.L); this.g.removeFromParent(); }
}
