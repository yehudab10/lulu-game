// features/fivemin/mustard.js — THE COAT CHANGES HANDS (chapter 6). People.js hands it out. Lulu wearing it: l.wear({ coat: true }) (lulu.js; the shape: 3d/blender/lulu/modern.py › mustard).
//   Mirel's pose "holdsout": her right arm out behind her with the coat in it. She doesn't look, and she walks on (update(dt, { walk })) or stands
//   const c = coatOut(m): the coat in that hand, by its collar; from m.wear({ coat: false }) on. c.update(dt) every frame, after m: it swings. c.free(): it's gone (then it's over Lulu's arm: coats.js › coatArm)
import * as THREE from "three";
import { coatHeld } from "./coats.js";
const sin = Math.sin, cos = Math.cos, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), HALF = Math.PI / 2;
/** for people.js: STAND is how she stands anyway */
export const givesCoat = STAND => ({ holdsout: { ...STAND, spine: [0.02, -0.06, 0], chest: [0, -0.20, 0], neck: [0, 0.10, 0], head: [-0.06, 0.14, 0], R: { h: [-0.168, 0.868, -0.296], e: [-1, 0.5, -0.1], f: [-0.10, -0.30, -0.95], p: [0.10, -0.95, 0.30], g: 0.92, ix: 0.9, th: 0.8 }, live(S, t) { S.R.h[1] += 0.030 * clamp(t * 2.2, 0, 1) - 0.030 + 0.006 * sin(t * 5.1); S.R.h[0] += 0.004 * sin(t * 2.5); } } });
/** for people.js: Lulu on the kerb, low, her feet in the street (.obj at the height of the STREET, under her knees' backs: her feet 0.36 in front of it, the edge of the kerb 0.05 behind it, its top 0.115 higher), her knees together, her hands on them in sleeves that are too long */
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
// ───────────── in it on the kerb ─────────────
// Her bones bend a long coat as they bend a skirt: at the knees it was over, and it looked like a jacket. So from her waist down it gets the shape it has on somebody who sits low and is cold: along her thighs, over
// both knees and halfway down her shins, at her sides over the kerb's edge, behind her on the pavement. AT[angle from the front] = four points from her waist to the hem, in her own space (pose "kerb": the edge of the kerb at z -0.05, its top at y 0.115)
const AT = [
    [0.00, [0, 0.345, 0.140], [0, 0.462, 0.205], [0, 0.408, 0.318], [0, 0.220, 0.402]], [0.60, [0.100, 0.340, 0.130], [0.115, 0.482, 0.200], [0.130, 0.415, 0.314], [0.140, 0.216, 0.394]],
    [1.10, [0.168, 0.315, 0.080], [0.190, 0.420, 0.165], [0.208, 0.340, 0.268], [0.228, 0.182, 0.330]], [1.57, [0.202, 0.285, 0.000], [0.232, 0.300, 0.060], [0.254, 0.215, 0.105], [0.278, 0.128, 0.120]],
    [2.20, [0.172, 0.262, -0.130], [0.218, 0.220, -0.170], [0.256, 0.146, -0.205], [0.288, 0.122, -0.240]], [2.70, [0.092, 0.260, -0.205], [0.122, 0.210, -0.255], [0.156, 0.143, -0.310], [0.184, 0.121, -0.365]], [Math.PI, [0, 0.260, -0.222], [0, 0.206, -0.275], [0, 0.140, -0.325], [0, 0.121, -0.400]]];
const SS = [0, 0.33, 0.60, 1], WAIST = 0.90, HEM = 0.365, WIDE = [[0.36, 0.312, 0.291], [0.50, 0.282, 0.259], [0.65, 0.254, 0.230], [0.80, 0.230, 0.202], [0.90, 0.216, 0.184], [1.00, 0.205, 0.168]], mix = (a, b, k) => a + (b - a) * k, soft = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k));
/** through points at x (not evenly spaced), without a corner */
function through(X, f, x) { let i = 0; while (i < X.length - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = clamp((x - X[i]) / h, 0, 1), a = f(i), b = f(i + 1), m = j => (j <= 0 ? (f(1) - f(0)) / (X[1] - X[0]) : j >= X.length - 1 ? (f(j) - f(j - 1)) / (X[j] - X[j - 1]) : (f(j + 1) - f(j - 1)) / (X[j + 1] - X[j - 1])), t2 = t * t, t3 = t2 * t; return a * (2 * t3 - 3 * t2 + 1) + m(i) * h * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + m(i + 1) * h * (t3 - t2); }
const ANG = AT.map(q => q[0]);
function lies(a, s, o) { const g = Math.abs(a), v = e => through(ANG, i => through(SS, j => AT[i][j + 1][e], s), g); o.set(v(0) * (a < 0 ? -1 : 1), v(1), v(2)); const w = 0.013 * s * s * cos(8 * a), b = soft((g - 1.4) / 0.6); o.y += (w + 0.013 * s * s) * b * 0.8; if (g < 1.9) { o.x += w * sin(a) * 0.8; o.z += w * cos(a) * (1 - b); } return o; }
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), KNEE = [0.404, 0.220], DOWN = [-0.899, 0.437];
/** what each point of her clothes is, once a garment: 0 nothing of ours, 1 the coat (where it goes to: 3 numbers in `to`), 2 what's under it */
const known = new WeakMap(), OUTER = 7;
function sorted(geo, arm, foot) {
    if (known.has(geo)) return known.get(geo); const P = geo.attributes.position, K = geo.attributes.luKind, J = geo.attributes.skinIndex, n = P.count, what = new Uint8Array(n), to = new Float32Array(n * 3), how = new Float32Array(n), ids = new Map(), same = new Int32Array(n), N = geo.attributes.normal;
    for (let i = 0; i < n; i++) {
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i), j = J.getX(i), key = [x, y, z].map(q => Math.round(q * 2e3)).join() + (N.getX(i) * x + N.getZ(i) * z > 0 ? "+" : "-") + K.getX(i); if (!ids.has(key)) ids.set(key, i); same[i] = ids.get(key); if (arm(j) || foot(j) || y > 0.96) continue;
        let k = 1; while (k < WIDE.length - 1 && WIDE[k][0] < y) k++; const A = WIDE[k - 1], B = WIDE[k], t = clamp((y - A[0]) / (B[0] - A[0]), 0, 1), w = mix(A[1], B[1], t), d = mix(A[2], B[2], t), r = Math.hypot(x / w, z / d), slot = K.getX(i), lining = slot === 0 && y < 0.46 && r < 0.95;
        if (y > 0.36 && (slot === OUTER || (slot === 0 && (lining || r > 0.95)))) { const a = Math.atan2(x / w, z / d), s = clamp((WAIST - y) / (WAIST - HEM), 0, 1), off = lining ? (s > 0.99 ? 0 : Math.abs(a) > 1.5 ? -0.003 : -0.013) : (r - 1) * (w + d) / 2; lies(a, s, _a); const e = 0.02; lies(a + e, s, _b).sub(lies(a - e, s, _c)); const s1 = Math.min(1, s + e), s0 = Math.max(0, s - e); _n.copy(_b); lies(a, s1, _b).sub(lies(a, s0, _c)); _n.cross(_b).negate().normalize(); if (!Number.isFinite(_n.x)) _n.set(0, 1, 0);
            _a.addScaledVector(_n, Math.abs(off) < 0.016 && !lining && slot === OUTER ? Math.max(0, off) * 0.5 : off); what[i] = 1; how[i] = soft((0.955 - y) / 0.075); _a.toArray(to, i * 3); } else if (y < 0.60) { what[i] = 2; how[i] = 1; }
    }
    const S = { what, to, how, same }; known.set(geo, S); return S;
}
/** Every frame, after her clothes have been hung on her: k = how far she sits on the kerb, 0 … 1. l: the Story's Lulu, in the coat */
export function wrapped(l, dt) {
    const m = l.clothMesh, on = !!(l.outfit && l.outfit.mustard && l.dressed === l.outfit), c = l.cur && l.cur.name === "kerb", u = soft(l.u), W = l.wrap ||= { k: 0, k0: 0, geo: null, mine: null, still: 0 };
    if (W.mine && m.geometry !== W.mine) { W.mine.dispose(); W.mine = null; }          // (she has something else on)
    if (l.u >= 1) W.k0 = W.k = c ? 1 : 0; else { if (l.u < W.u0) W.k0 = W.k; W.k = mix(W.k0, c ? 1 : 0, u); } W.u0 = l.u;
    if (!on || W.k < 1e-3) { if (W.mine) { m.geometry = W.geo; W.mine.dispose(); W.mine = null; } return; }
    if (!W.mine) { const g = W.geo = m.geometry, q = W.mine = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, /^(position|normal|skinIndex|skinWeight)$/.test(k) ? g.attributes[k].clone() : g.attributes[k]); q.setIndex(g.index); q.boundingSphere = g.boundingSphere; q.boundingBox = g.boundingBox; q.userData = { ...g.userData }; m.geometry = q; W.still = 0; }
    W.still = W.k >= 1 ? W.still + dt : 0; if (W.still > 1.2) return;          // (she sits: from here on it goes along with her hips by itself)
    const g = W.geo, q = W.mine, bones = m.skeleton.bones, inv = m.skeleton.boneInverses, hips = bones.indexOf(l.B.hips), side = bones.map((b, j) => [l.B.armL, l.B.armR, l.B.foreL, l.B.foreR].includes(b)), feet = bones.map(b => b === l.B.footL || b === l.B.footR), S = sorted(g, j => side[j], j => feet[j]);
    l.obj.updateMatrixWorld(true); _i.copy(m.matrixWorld).invert(); const M = bones.map((b, j) => new THREE.Matrix4().multiplyMatrices(_i, b.matrixWorld).multiply(inv[j])), back = M[hips].clone().invert(), P = g.attributes.position, J = g.attributes.skinIndex, G = g.attributes.skinWeight, N = g.attributes.normal, p = q.attributes.position, n = P.count, at = W.at && W.at.length === n * 3 ? W.at : W.at = new Float32Array(n * 3);
    const kk = soft((W.k - 0.30) / 0.70);          // (on her way down it hangs from her as ever until she's nearly there)
    for (let i = 0; i < n; i++) {
        _a.fromBufferAttribute(P, i); _b.set(0, 0, 0); for (let e = 0; e < 4; e++) { const w = G.getComponent(i, e); if (w) _b.addScaledVector(_c.copy(_a).applyMatrix4(M[J.getComponent(i, e)]), w); }
        if (S.what[i] === 1) _b.lerp(_c.fromArray(S.to, i * 3), kk * S.how[i]);
        else if (S.what[i] === 2) { _c.copy(_b); const y = _b.y - KNEE[0], z = _b.z - KNEE[1], t = y * DOWN[0] + z * DOWN[1], f = y * DOWN[1] - z * DOWN[0], more = Math.max(0, t - 0.245);          // (what looks out under the hem begins inside it; what's behind her isn't seen at all)
            if (_b.z < 0.10) _c.set(_b.x * 0.5, clamp(_b.y, 0.16, 0.24), Math.max(-0.10, _b.z)); else if (t < 0.33) { const F = Math.min(f, 0.058 + more * 2.2), X = mix(0.115, 0.158, soft((f + 0.05) / 0.09)) + more * 1.5; _c.x = clamp(_b.x, -X, X); const T = Math.max(t, 0.06); _c.y = KNEE[0] + T * DOWN[0] + F * DOWN[1]; _c.z = KNEE[1] + T * DOWN[1] - F * DOWN[0]; } _b.lerp(_c, kk); }
        _b.toArray(at, i * 3);
    }
    const nn = new Float32Array(n * 3), ix = g.index.array; for (let t = 0; t < ix.length; t += 3) { const [a, b, d] = [ix[t], ix[t + 1], ix[t + 2]]; if (!(S.what[a] || S.what[b] || S.what[d])) continue; _a.fromArray(at, a * 3); _b.fromArray(at, b * 3).sub(_a); _c.fromArray(at, d * 3).sub(_a); _n.crossVectors(_b, _c); for (const v of [a, b, d]) { const o = S.same[v] * 3; nn[o] += _n.x; nn[o + 1] += _n.y; nn[o + 2] += _n.z; } }
    const qj = q.attributes.skinIndex, qw = q.attributes.skinWeight, qn = q.attributes.normal; for (let i = 0; i < n; i++) if (S.what[i]) { _a.fromArray(at, i * 3).applyMatrix4(back); p.setXYZ(i, _a.x, _a.y, _a.z); _n.fromArray(nn, S.same[i] * 3).normalize().transformDirection(back); qn.setXYZ(i, _n.x, _n.y, _n.z); qj.setXYZW(i, hips, 0, 0, 0); qw.setXYZW(i, 1, 0, 0, 0); }
    p.needsUpdate = qj.needsUpdate = qw.needsUpdate = qn.needsUpdate = true;
}
