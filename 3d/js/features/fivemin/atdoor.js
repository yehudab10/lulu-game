// features/fivemin/atdoor.js — THE DOOR, four in the morning (chapter 6, 6.9): what Mirel's and Bubbe's hands do there. People.js puts the poses into the two of them; the faces stand there with their moods.
//   Two people, each on their own height: Mirel in the street or on the step, Bubbe in the doorway. While the earring goes in: Mirel 0.40 in front of her (from middle to middle), Bubbe up to 0.20 higher.
//   MIREL   pose "knocks"    two knocks at 0.35 and 0.75 s, the knuckles 0.46 before her at 1.20; then the hand stays up. m.knocked = 1, 2: how many so far (for the sound)
//           pose "turncoin"  the ninth coin goes over between her fingers, about once in 2.2 s (m.pinch(chocCoin()) first; it stays in her hand all the time)
//           m.putsIn(b)      a promise: both hands to Bubbe's left ear, push, then left, and it's in (3.6 s). The earring is there from "push" on. Look wherever you like meanwhile: her hands know it
//   BUBBE   pose "fistup"    her right hand a fist before her chest (she has had it like that since the kitchen)
//           openHand(b)      then b.open = 0 … 1: the hand comes forward and opens, palm up: the earring, and the mark it left. .take(): it's gone from there, the mark isn't · .free()
//           pose "holdstill" chin up a bit, like a child whose hair is being combed; the open hand forgotten in front of her
//           feel("noword")   the mouth opens, shuts, opens again a little, shuts: 1.5 s, and she stays with "asking"
//   ONLY THE EYES   p.only = 0 … 1: how much of a look the eyes do by themselves (1: the head hardly moves)
import * as THREE from "three";
import { gem } from "./nearear.js";
const V = THREE.Vector3, Q = THREE.Quaternion, sin = Math.sin, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), _v = new V(), _q = new Q();
const LOBE = [0.204, 0.102, 0.034];          // (her left ear, seen from the bone of her head)

const HITS = [0.35, 0.75], WHERE = { h: [-0.150, 1.130, 0.330], e: [-1, -0.9, -0.2], f: [0.10, 0.62, 0.76], p: [0.25, -0.76, 0.60], g: 0.94, ix: 0.90, th: 0.75 };
export function mirels6({ BACK, FEET, ON_ARM }) {
    const UPRIGHT = { ...BACK, spine: [0.05, 0, 0], chest: [0.09, 0, 0], head: [-0.14, 0, 0], ...FEET };
    return {
        knocks: { ...UPRIGHT, L: ON_ARM, R: WHERE, live(S, t, p) { let k = 0, n = 0; for (const h of HITS) { const u = (t - h) / 0.17; if (u > -1 && u < 1) k = Math.max(k, (1 - u * u) ** 2); if (t >= h) n++; } p.knocked = n; S.R.h[2] += 0.052 * k; S.R.f[2] += 0.25 * k; const w = ease((t - 1.0) / 0.9); S.R.h[2] -= 0.035 * w; S.R.g -= 0.30 * w; S.R.ix -= 0.42 * w; } },
        turncoin: { ...UPRIGHT, head: [-0.10, 0, 0], L: ON_ARM, R: { h: [-0.072, 0.868, 0.262], e: [-1, -0.7, -0.4], f: [0.62, 0.48, 0.62], p: [0.30, 0.52, -0.80], g: 0.62, ix: 0.42, th: 0.85 }, live(S, t, p) { const a = t / 2.2 * PI * 2, c = sin(a); S.R.th = 0.72 + 0.22 * c; S.R.ix = 0.44 - 0.14 * c; S.R.h[1] += 0.004 * c; if (p.held) { p.coin0 = p.coin0 || p.held.quaternion.clone(); const u = t / 2.2, n = Math.floor(u) + ease((u % 1 - 0.30) / 0.45); p.held.quaternion.copy(p.coin0).premultiply(_q.setFromAxisAngle(_v.set(0, 0, 1), n * PI)); } } },
        // both hands to an ear: her right one with the earring, the left one behind the lobe, for the screw
        earring: { ...UPRIGHT, stiff: true, L: { h: [0.02, 1.10, 0.27], e: [0.9, -0.9, -0.2], f: [-0.4, 0.55, 0.72], p: [-0.86, -0.1, -0.5], g: 0.62, ix: 0.40, th: 0.80 }, R: { h: [-0.21, 1.10, 0.25], e: [-0.9, -0.9, -0.2], f: [0.25, 0.55, 0.80], p: [0.92, -0.1, -0.25], g: 0.74, ix: 0.42, th: 0.85 }, live(S, t, p) {
            const D = p.puts_; if (!D) return; const o = D.b; o.obj.updateWorldMatrix(true, true); o.B.head.localToWorld(_v.set(...LOBE)); p.obj.worldToLocal(_v); const E = _v.toArray(), k = ease(D.t / 0.9) * (1 - ease((D.t - 3.0) / 0.6)), push = ease((D.t - 1.15) / 0.22) * (1 - ease((D.t - 1.55) / 0.25)), left = ease((D.t - 1.85) / 0.55);
            // (each finger where it does its work: the right hand holds it from outside, the left thumb turns the screw behind)
            const R = [E[0] - 0.052 + 0.016 * push, E[1] - 0.058, E[2] - 0.070], L = [E[0] + 0.070 - 0.010 * push, E[1] - 0.066, E[2] - 0.052 - 0.010 * left];
            S.R.h = mix(S.R.h, R, k); S.L.h = mix([0.12, 0.90, 0.24], L, k); S.L.f = [-0.40 - 0.35 * left * k, 0.62, 0.66]; S.L.th = 0.80 - 0.25 * left * k; S.R.ix = 0.42 + 0.12 * push; S.chest[0] += 0.05 * k;
        } },
    };
}
export function bubbes6({ R0, BELLY }) {
    const FIST = { h: [-0.078, 0.800, 0.245], e: [-1, -0.6, -0.3], f: [0.66, 0.62, 0.30], p: [0.42, -0.06, -0.90], g: 0.95, ix: 0.92, th: 0.05 }, OPEN = { h: [-0.085, 0.800, 0.335], f: [0.34, 0.02, 0.94], p: [0.06, 0.99, 0.02] }, HANG = { h: [0.262, 0.590, 0.050], e: [0.6, -0.1, -1], g: 0.35 };
    const opens = (S, t, p) => { const k = clamp(p.open || 0), go = ease(k / 0.55), f = ease((k - 0.38) / 0.62), a = S.R; a.h = mix(a.h, OPEN.h, go); a.f = mix(a.f, OPEN.f, go); a.p = mix(a.p, OPEN.p, go); if (k > 0) { a.g = 0.95 - 0.80 * f; a.ix = 0.92 - 0.82 * f; a.th = 0.05 + 0.10 * f; } };
    return {
        fistup: { ...R0, L: HANG, R: FIST, live: opens },
        holdstill: { ...R0, stiff: true, spine: [0.02, 0, 0], chest: [0.02, 0, 0], head: [-0.05, 0, 0], L: { ...HANG, g: 0.55 }, R: FIST, live(S, t, p) { opens(S, t, p); S.R.h[1] -= 0.075; S.R.h[0] -= 0.030; const u = t % 3.4 / 3.4, a = u < 0.38 ? ease(u / 0.38) : 1 - ease((u - 0.38) / 0.62); S.chest[0] -= 0.045 * a; S.head[0] += 0.020 * a; S.R.h[1] += 0.010 * a; } },
    };
}
/** Mirel puts it into Bubbe's ear */
export function puts(m, b) { m.pose("earring", 0.5); let shown = false; return new Promise(done => { const D = m.puts_ = { b, t: 0, done: () => { m.puts_ = null; done(m); }, step(dt) { D.t += dt; if (!shown && D.t > 1.1) { shown = true; b.wear({ earring: true }); if (b.inHand) b.inHand.take(); } if (D.t > 3.7) D.done(); } }; }); }
let marks = null;
/** What has been in her fist */
export function openHand(b) {
    const g = gem(), k = b.info.hs / 0.96; if (!marks) { marks = [new THREE.TorusGeometry(0.0085, 0.0011, 4, 18), new THREE.MeshStandardMaterial({ color: "#c0503f", roughness: 0.9 })]; marks[0].userData.kept = true; }
    const dent = new THREE.Group(), ring = new THREE.Mesh(...marks), drop = new THREE.Mesh(...marks); drop.scale.set(0.55, 0.9, 1); drop.position.y = -0.0135; dent.add(ring, drop); const h = new THREE.Group(); h.name = "InHand"; h.add(dent, g); b.B.handR.add(h);
    // (the palm: 0.060 along the fingers, and on top of the skin)
    const A = 40 * PI / 180, ad = new V(-sin(A), -Math.cos(A), 0), pn = new V(Math.cos(A), -sin(A), 0); h.position.copy(ad).multiplyScalar(0.062 * k).addScaledVector(pn, 0.0145 * k); h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ad.clone().cross(pn).negate(), ad.clone().negate(), pn)); g.scale.setScalar(0.80); g.children[0].position.y = 0; g.rotation.z = 0.35; g.position.z = 0.006;
    const o = { g, dent, take() { g.visible = false; return o; }, free() { h.removeFromParent(); b.inHand = null; } }; return b.inHand = o;
}
