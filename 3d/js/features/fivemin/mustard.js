// features/fivemin/mustard.js — THE COAT CHANGES HANDS (chapter 6). People.js hands it out. Lulu wearing it: l.wear({ coat: true }) (lulu.js; the shape: 3d/blender/lulu/modern.py › mustard).
//   Mirel's pose "holdsout": her right arm out behind her with the coat in it. She doesn't look, and she walks on (update(dt, { walk })) or stands
//   const c = coatOut(m): the coat in that hand, by its collar; from m.wear({ coat: false }) on. c.update(dt) every frame, after m: it swings. c.free(): it's gone (then it's over Lulu's arm: coats.js › coatArm)
import * as THREE from "three";
import { coatHeld } from "./coats.js";
const sin = Math.sin, cos = Math.cos, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), HALF = Math.PI / 2;
/** for people.js: STAND is how she stands anyway */
export const givesCoat = STAND => ({ holdsout: { ...STAND, spine: [0.02, -0.06, 0], chest: [0, -0.20, 0], neck: [0, 0.10, 0], head: [-0.06, 0.14, 0], R: { h: [-0.168, 0.868, -0.296], e: [-1, 0.5, -0.1], f: [-0.10, -0.30, -0.95], p: [0.10, -0.95, 0.30], g: 0.92, ix: 0.9, th: 0.8 }, live(S, t) { S.R.h[1] += 0.030 * clamp(t * 2.2, 0, 1) - 0.030 + 0.006 * sin(t * 5.1); S.R.h[0] += 0.004 * sin(t * 2.5); } } });
/** for people.js: Lulu on the kerb, low, her feet in the street (.obj at the height of the STREET, under her knees' backs: her feet 0.36 in front of it, the pavement 0.15 higher, its edge 0.08 behind it), her knees together, her hands on them in sleeves that are too long */
export const onKerb = { kerb: { sit: true, knee: [0, 1, 0.5], hips: [0, -0.655, -0.03], spine: [0.20, 0, 0], chest: [0.16, 0, 0], neck: [0.02, 0, 0], head: [-0.24, 0, 0], fL: [0.060, 0, 0.375, 0.06, 0], fR: [-0.060, 0, 0.345, -0.06, 0], L: { h: [0.075, 0.450, 0.330], e: [1, -0.1, -0.4], f: [-0.90, -0.15, 0.35], p: [-0.1, -0.9, -0.4], g: 0.35 }, R: { h: [-0.075, 0.470, 0.345], e: [-1, -0.1, -0.4], f: [0.90, -0.15, 0.35], p: [0.1, -0.9, -0.4], g: 0.35 } } };
let made = null;
/** gathered at the collar, where the fist is: 0 is that point */
function gathered(from) {
    if (made) return made; const g = made = from.clone(), P = g.attributes.position, A = new THREE.BufferAttribute(new Float32Array(P.count * 3), 3), s = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k));
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = clamp(-y / 0.55, 0, 1), k = 0.24 + 0.50 * s(d), f = 1 + 0.5 * (1 - s(d)); A.setXYZ(i, x * k, (y > 0 ? y * 0.55 : y) - 0.55 * Math.abs(x) * (1 - s(d * 1.2)), z * f + 0.016 * sin(x * 38) * s(d)); }
    g.setAttribute("position", A); g.deleteAttribute("normal"); g.computeVertexNormals(); g.computeBoundingSphere(); g.userData.kept = true; return g;
}
export function coatOut(m) {
    const c = coatHeld(), o = new THREE.Group(), at = new THREE.Vector3(), was = new THREE.Vector3(), v = new THREE.Vector3(), w = [0, 0, 0, 0]; let first = true; c.geometry = gathered(c.geometry); c.name = "CoatOut"; c.position.y = -0.012; o.add(c); m.obj.add(o);
    o.soaked = (on = true) => { c.soaked(on); return o; };
    o.update = dt => {          // (it hangs from her fist and comes a moment later)
        const W = m.world(), p = W.propR.p; o.position.copy(p); m.obj.updateWorldMatrix(true, false); at.copy(p).applyMatrix4(m.obj.matrixWorld); if (first) { was.copy(at); first = false; } v.copy(at).sub(was).divideScalar(Math.max(dt, 1e-3)); was.copy(at); if (v.lengthSq() > 60) v.set(0, 0, 0); const a = m.obj.rotation.y, fw = v.x * sin(a) + v.z * cos(a), sd = v.x * cos(a) - v.z * sin(a);
        const T = [clamp(fw * 0.16, -0.4, 0.4), clamp(-sd * 0.16, -0.4, 0.4)]; for (let i = 0; i < 2; i++) { w[i + 2] += ((T[i] - w[i]) * 42 - w[i + 2] * 5) * Math.min(dt, 0.05); w[i] += w[i + 2] * Math.min(dt, 0.05); } o.rotation.set(w[0], HALF * 0.75, w[1], "XZY"); return o;
    };
    o.free = () => o.removeFromParent(); o.update(1 / 60); return o;
}
