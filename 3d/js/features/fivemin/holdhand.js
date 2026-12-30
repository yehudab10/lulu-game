// features/fivemin/holdhand.js — WHOSE HAND IS ON THE BRASS (chapter 5, 5.7). Three of them on one handle: Lulu's, a small quick one in an old raincoat, and Mirel's, sixty years on.
// Each is really hers (people.js, sixtytwo.js), taken off her once in the pose that holds the handle, and stands still from then on: a hand and a sleeve, no body behind the lens, nobody's face.
//   hand("lulu" | "young" | "mirel") → a Group in the tiller's own metres (its handle lies along z at 0, 0, −1.50): .on(k) 0 … 1: how much it holds (0: open, a little above it)
import * as THREE from "three";
import * as FOLK from "./people.js";
import { mirel62 } from "./sixtytwo.js";
import { pieceById } from "../clothes/data.js";
const V3 = THREE.Vector3, PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k;
export const need = () => FOLK.ready("lulu", "mirel", "mirel62");
/** (Lulu's sleeve has the color of what she has on, as the player dressed her.) left: which hand · sleeve: its color, how rough, how wide · up: how far above the handle's middle the palm's bone lies · z: where along it · deg: how the arm comes (0 = from straight behind her, + = from the right) */
const WHO = {
    lulu: { make: () => FOLK.lulu(), left: false, cloth: "#c98aa0", rough: 0.8, r: [0.033, 0.048], z: -1.50, cuff: "#f0c3d2" },
    young: { make: mirel62, left: false, cloth: "#59603a", rough: 0.34, r: [0.039, 0.060], z: -1.50, cuff: "#4a5030", plain: true },
    mirel: { make: () => FOLK.mirel(), left: true, cloth: "#8f6d2a", rough: 0.92, r: [0.040, 0.060], z: -1.50, cuff: "#8f6a20" },
};
const GRIP = {      // (as the right hand has it, looked at from behind her: x to the right, z back to her. Fingers across the handle to the left, thumb toward her)
    hold: { f: [-0.93, -0.10, -0.34], p: [-0.10, -1, 0.04], g: 0.50, ix: 0.44, th: 0.55 }, open: { f: [-0.86, 0.10, -0.50], p: [0.0, -1, -0.08], g: 0.22, ix: 0.12, th: 0.2 },
};
/** How far round the arm comes from the side (0 = from straight behind the handle) */
const SIDE = 0.80;
const turned = (v, m) => { const x = v[0], z = v[2], c = Math.cos(SIDE), s = Math.sin(SIDE), X = x * c - z * s, Z = x * s + z * c; return [-X * m, v[1], -Z]; };      // (her own space looks the other way, and is turned back by SIDE once she's drawn)
function take(L, w, how) {
    const s = w.left ? "L" : "R", m = w.left ? -1 : 1, G = GRIP[how], P = L.def.poses, name = "hd" + how + s, q = { ...P.stand, stiff: true, live: undefined, hips: [0, 0, 0], turn: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
    q[s] = { h: [-0.17 * m, 0.95, 0.36], e: [-0.6 * m, -1, -0.3], f: turned(G.f, m), p: turned(G.p, m), g: G.g, ix: G.ix, th: G.th }; P[name] = q; L.pose(name, 0); L.hand = L.hand2 = null; L.obj.position.set(0, 0, 0); L.obj.rotation.set(0, PI, 0); L.update(0, {}); L.obj.updateMatrixWorld(true);
    const M = L.bodyMesh, g = M.geometry, A = g.attributes, bones = M.skeleton.bones, mine = bones.map(b => new RegExp(`^(hand|th|ix|fg|prop|lf|md|rg)${s}`).test(b.name)), fore = bones.map(b => b.name === "fore" + s); M.skeleton.update();
    const at = [], keep = [], v = new V3(), n = new V3(), H = L.B["hand" + s].getWorldPosition(new V3()), F = L.B["fore" + s].getWorldPosition(new V3()), d = H.clone().sub(F), len = d.length(); d.normalize(); const N3 = new THREE.Matrix3();
    for (let i = 0; i < A.position.count; i++) { let a = 0, b = 0; for (let k = 0; k < 4; k++) { const j = A.skinIndex.getComponent(i, k), q = A.skinWeight.getComponent(i, k); if (mine[j]) a += q; else if (fore[j]) b += q; } keep[i] = a > 0.45 || a + b > 0.6; if (keep[i]) { M.applyBoneTransform(i, v.fromBufferAttribute(A.position, i)).applyMatrix4(M.matrixWorld); at[i] = v.clone(); keep[i] = v.clone().sub(F).dot(d) > len * 0.72; } }
    const ix = g.index.array, kind = i => Math.round(A.stuff.getY(i)), map = new Map(), pos = [], nor = [], col = [], st = [], idx = [], E = new THREE.Matrix4(); const skin = i => keep[i] && (kind(i) === 10 || _v.copy(at[i]).sub(F).dot(d) > len * 1.12);      // (no cloth: only her nails and her skin)
    const bone = i => { let b = 0, w9 = -1; for (let k = 0; k < 4; k++) { const q = A.skinWeight.getComponent(i, k); if (q > w9) { w9 = q; b = A.skinIndex.getComponent(i, k); } } return b; };
    for (let t = 0; t < ix.length; t += 3) { const T = [ix[t], ix[t + 1], ix[t + 2]]; if (!T.every(skin)) continue; for (const i of T) { if (!map.has(i)) { map.set(i, pos.length / 3); const q = at[i]; pos.push(q.x, q.y, q.z); E.multiplyMatrices(M.matrixWorld, M.bindMatrixInverse).multiply(_m.multiplyMatrices(bones[bone(i)].matrixWorld, M.skeleton.boneInverses[bone(i)])).multiply(M.bindMatrix); N3.setFromMatrix4(E); n.fromBufferAttribute(A.normal, i).applyMatrix3(N3).normalize(); nor.push(n.x, n.y, n.z); if (A.color) col.push(A.color.getX(i), A.color.getY(i), A.color.getZ(i)); st.push(A.stuff.getX(i), A.stuff.getY(i)); } idx.push(map.get(i)); } }
    // (plain: no red on her nails; so one sees at once it isn't Lulu's hand)
    if (w.plain && col.length) { const nail = i => Math.round(st[i * 2 + 1]) !== 10, N = st.length / 2, sum = [0, 0, 0, 0]; let as = null; for (let i = 0; i < N; i++) if (!nail(i)) { for (let j = 0; j < 3; j++) sum[j] += col[i * 3 + j]; sum[3]++; as = as || [st[i * 2], st[i * 2 + 1]]; } if (as) for (let i = 0; i < N; i++) if (nail(i)) { for (let j = 0; j < 3; j++) col[i * 3 + j] = Math.min(1, sum[j] / sum[3] * 1.12); st[i * 2] = as[0]; st[i * 2 + 1] = as[1]; } }
    // the middle of the palm comes to lie where the handle is
    const palm = L.B["prop" + s] ? L.B["prop" + s].getWorldPosition(new V3()) : H.clone().addScaledVector(d, 0.06);
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); if (col.length) o.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); o.setAttribute("stuff", new THREE.Float32BufferAttribute(st, 2)); o.setIndex(idx); return { g: o, H, F, d, len, palm, mat: M.material, names: bones.map(b => b.name).filter(q => q.endsWith(s) || /[LR]\d$/.test(q)) };
}
const _m = new THREE.Matrix4();
/** A sleeve from her wrist back along her arm and on, out of the picture; it has folds, and a cuff */
function sleeve(q, w, flat = false) {
    const K = 22, R = 26, pos = [], idx = [], back = q.d.clone().negate(), down = flat ? new V3(0.02, 0.42, 0.90) : new V3(0.02, -0.55, 0.85), a = new V3(), b = new V3(), c = q.H.clone().addScaledVector(back, 0.026), ax = back.clone(), P = [];
    for (let i = 0; i <= R; i++) { const k = i / R, r = i === 0 ? w.r[0] * 0.80 : i === 1 ? w.r[0] * 1.02 : lerp(w.r[0], w.r[1], Math.min(1, k * 1.5)) * (flat ? 0.80 : 1); P.push([c.clone(), ax.clone(), r, k]); const step = i < 2 ? 0.004 : 0.86 / R; if (k > 0.5) ax.lerp(_v.copy(down).setX(q.d.x * -0.3), 0.06).normalize(); c.addScaledVector(ax, step); }
    for (const [m, x, r, k] of P) { a.crossVectors(x, _u).normalize(); b.crossVectors(x, a).normalize(); for (let j = 0; j < K; j++) { const t = j / K * 2 * PI, fold = k < 0.05 ? 0 : 0.055 * Math.sin(k * 41 + Math.sin(t + 0.6) * 1.7) * (0.5 + 0.5 * Math.sin(t * 2 + k * 9)) + 0.03 * Math.sin(k * 90 + t * 3), rr = r * (1 + fold); pos.push(m.x + (a.x * Math.cos(t) + b.x * Math.sin(t)) * rr, m.y + (a.y * Math.cos(t) + b.y * Math.sin(t)) * rr, m.z + (a.z * Math.cos(t) + b.z * Math.sin(t)) * rr); } }
    for (let i = 0; i < R; i++) for (let j = 0; j < K; j++) { const p = i * K + j, n = i * K + (j + 1) % K; idx.push(p, p + K, n, n, p + K, n + K); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: w.cloth, roughness: w.rough, side: THREE.DoubleSide }));
    if (flat) { const a = new Float32Array(pos.length / 3); for (let i = 0; i < a.length; i++) a[i] = Math.floor(i / K) / R; g.setAttribute("aK", new THREE.BufferAttribute(a, 1)); m.material.transparent = true; m.material.forceSinglePass = true; m.material.onBeforeCompile = s => { s.vertexShader = "attribute float aK;varying float vK;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvK=aK;"); s.fragmentShader = "varying float vK;\n" + s.fragmentShader.replace("#include <opaque_fragment>", "#include <opaque_fragment>\ngl_FragColor.a*=1.-smoothstep(.16,.52,vK);"); }; m.name = "sleeve"; m.userData.rings = [K, R]; }
    return m;
}
const _u = new V3(0, 1, 0.01), _v = new V3();
/** flat: it isn't on the handle but lies flat on something (them.js: on a rag, on the glass): the arm rises a little behind it, doesn't fall away, and is gone before it's across the picture */
export function hand(who, set, { flat = false } = {}) {
    const L = WHO[who].make(), o = who === "lulu" && L.look_ ? L.look_.outfit : null, piece = o && (pieceById(o.outer) || pieceById(o.top)), w = o ? { ...WHO.lulu, cloth: (piece && piece.color) || "#4FC3F7" } : WHO[who], out = new THREE.Group(), S = {}; out.name = "Hand_" + who;
    for (const how of ["hold", "open"]) { const q = take(L, w, how), m = new THREE.Group(), a = new THREE.Mesh(q.g, q.mat), b = sleeve(q, w, flat); set.own(q.g, b.geometry, b.material); a.frustumCulled = b.frustumCulled = false; m.add(a, b); m.position.copy(q.palm).negate(); const g = new THREE.Group(); g.add(m); g.rotation.y = w.left ? -SIDE : SIDE; g.scale.setScalar(1.16); g.position.y = how === "hold" ? 0.020 : 0.016; out.add(g); S[how] = g; out.names = q.names; }
    if (L.free) L.free(); let k = 1;
    out.on = v => { k = v; S.hold.visible = v > 0.5; S.open.visible = v <= 0.5; const u = 1 - v; out.position.set(0.02 * u, 0.055 * Math.min(1, u * 2), w.z + 0.05 * u); return out; }; out.k = () => k; return out.on(1);
}
