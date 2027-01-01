// features/athome/leaf.js — THE TABLE COMES APART, AND A LEAF GOES IN (chapter 6: 6.2 the sea, 6.8 the last one). The table and the board are cut along one of the board's two seams (boardplan.js: SEAMS), once, when it's built; from then on one half of them is a group of its own that slides.
//     const T = tableLeaf(u, B, { cut: "x" | "z", w, len })      u: fullroom({ apart: true }), B: bigBoard. "x": the cut to the left of Avenue K, the left end goes to the left (6.2) · "z": the one in front of the green awning, the front half comes toward us (6.8) · w: how wide the leaf is
//         T.open(k): 0 shut … 1 open, a finger wider than the leaf · T.lies(k): the leaf: 0 it's just been laid on the runners, sticking far out in front … 1 it's all the way in · T.shuts(k): 0 … 1, that finger's width closes: that's the clack
//         T.leaf: a group on the leaf, for whatever's on it: x (cut "x") or z (cut "z") from 0 at the half that stays, away from it to w; y 0 the wood · T.half: the group with the half that slides · T.gap: how far it has slid, in meters · T.at(k, v): where the leaf's middle is in the room, at lies(k); T.end(v): where one takes hold of the table to pull (both in the room's meters) · T.update(): after B.update(): cars don't drive across · T.dispose()
//     CLACK: the sound's two blows, seconds from its beginning · OPENS: where table-opens hits the end
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import { SEAMS, WOOD, GREEN } from "./boardplan.js";
import { TOP } from "./fullroom.js";
export const CLACK = [0, 0.026], OPENS = 0.93, ROOMY = 0.035;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** a geometry cut in two by the plane `axis` = at: → [below, above], every attribute along (whatever lies across is cut, not torn) */
export function cutGeometry(g, axis, at) {
    const names = Object.keys(g.attributes), A = names.map(n => g.attributes[n]), S = A.map(a => a.itemSize), W = S.reduce((a, b) => a + b, 0), pi = names.indexOf("position"), off = S.slice(0, pi).reduce((a, b) => a + b, 0) + axis, ix = g.index, n = ix ? ix.count : A[0].count, out = [[], []], read = i => { const o = []; A.forEach((a, k) => { for (let c = 0; c < S[k]; c++) o.push(a.getComponent(i, c)); }); return o; };
    for (let i = 0; i < n; i += 3) {
        const t = [0, 1, 2].map(k => read(ix ? ix.getX(i + k) : i + k)), d = t.map(v => v[off] - at), lo = d.every(v => v <= 1e-7), hi = d.every(v => v >= -1e-7); if (lo || hi) { const o = out[lo ? 0 : 1]; for (const v of t) for (const x of v) o.push(x); continue; }
        for (const s of [0, 1]) { const P = [], q = s ? 1 : -1; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], da = d[k] * q, db = d[(k + 1) % 3] * q; if (da >= 0) P.push(a); if (da >= 0 !== db >= 0) { const f = da / (da - db); P.push(a.map((v, j) => v + (b[j] - v) * f)); } } for (let k = 1; k + 1 < P.length; k++) for (const v of [P[0], P[k], P[k + 1]]) for (const x of v) out[s].push(x); }
    }
    return out.map(l => { const o = new THREE.BufferGeometry(), c = l.length / W; let at = 0; A.forEach((a, k) => { const q = new Float32Array(c * S[k]); for (let i = 0; i < c; i++) for (let j = 0; j < S[k]; j++) q[i * S[k] + j] = l[i * W + at + j]; o.setAttribute(names[k], new THREE.BufferAttribute(q, S[k])); at += S[k]; }); return o; });
}
export function tableLeaf(u, B, { cut = "x", w = 0.42, len = null } = {}) {
    const X = cut === "x", ax = X ? 0 : 2, at = SEAMS[cut], s = X ? -1 : 1, mine = [], own = q => { mine.push(q); return q; }, half = new THREE.Group(), leaf = new THREE.Group(), chord = R => Math.sqrt(R * R - at * at), L = chord(WOOD), G = chord(GREEN), V = (a, y, b) => X ? [s * a, y, b] : [b, y, s * a], box = (b, a, h, l, c, x, y, z = 0) => { const p = V(x, y, z); b.box(X ? a : l, h, X ? l : a, c, ...p); };
    half.name = "TableHalf"; leaf.name = "Leaf"; B.obj.add(half); B.obj.updateWorldMatrix(true, true); u.obj.updateWorldMatrix(true, true);
    // ── cut whatever lies across, and carry over whatever lies beyond
    const inv = new THREE.Matrix4().copy(B.obj.matrixWorld).invert(), m4 = new THREE.Matrix4(), box3 = new THREE.Box3(), todo = [], table = u.obj.getObjectByName("TableGray"); B.obj.traverse(o => { if (o.isMesh && !o.isInstancedMesh) todo.push(o); }); if (table) todo.push(table);
    for (const o of todo) { m4.copy(inv).multiply(o.matrixWorld); const g = o.geometry; g.computeBoundingBox(); box3.copy(g.boundingBox).applyMatrix4(m4); const a = X ? box3.min.x : box3.min.z, b = X ? box3.max.x : box3.max.z; if ((X ? a : -b) >= (X ? at : -at) - 1e-4) continue; const q = g.clone().applyMatrix4(m4), [lo, hi] = cutGeometry(q, ax, at), [goes, stays] = X ? [lo, hi] : [hi, lo], M = new THREE.Mesh(own(goes), o.material); q.dispose(); M.name = o.name + "Half"; M.castShadow = o.castShadow; M.receiveShadow = o.receiveShadow; M.renderOrder = o.renderOrder; half.add(M); own(stays); o.geometry = stays.applyMatrix4(m4.invert()); }
    let runs;
    // ── the cut's own faces, so that it's wood all the way through, and the runners the leaf lies on
    { const b = new Bag(), c = new Bag(), r = new Bag(); for (const [q, x] of [[b, 0.003], [c, -0.003]]) { box(q, 0.006, 0.055, 2 * L, "#c9ab7c", x, -0.0290); box(q, 0.005, 0.0115, 2 * G, "#d9bd8c", x, 0.0055); } for (const v of [-0.62, 0.62]) { box(r, w + 0.55, 0.028, 0.050, "#8a6a45", (w + ROOMY) / 2, -0.075, v); box(r, w + 0.50, 0.004, 0.012, "#c89a4a", (w + ROOMY) / 2, -0.060, v); }
        const put = (q, n, to) => { const m = q.done(n); own(m.geometry); m.castShadow = false; m.receiveShadow = true; const p = V(0, 0, 0); p[ax] += at; m.position.set(...p); to.add(m); return m; }; put(c, "CutStays", B.obj); put(b, "CutGoes", half); runs = put(r, "Runners", B.obj); }
    // ── the leaf: wood as thick as the table; its pins (brass)
    const l = len || L; { const b = new Bag(); box(b, w, 0.055, 2 * l, "#c2a274", w / 2, -0.0285); for (const e of [-1, 1]) box(b, w, 0.057, 0.006, "#a5855a", w / 2, -0.0285, e * (l - 0.003)); for (const v of [-0.9, 0.9]) for (const x of [-0.006, w + 0.006]) { const p = V(x, -0.028, v); b.ball(0.010, 0.010, 0.010, "#e0b04a", ...p, 8); } const m = b.done("LeafWood"); own(m.geometry); m.receiveShadow = true; m.castShadow = false; leaf.add(m); } B.obj.add(leaf); leaf.visible = false;
    const cars = B.parts.cars; let open = 0, lies = 0, shuts = 0; const OUT = 1.15; runs.visible = false;
    const T = { half, leaf, w, L, G, cut, get gap() { return open * (w + ROOMY) - shuts * ROOMY; }, /** (what stands in the cars' way, in x: 6.2's sea) */ front: null,
        open(k) { open = cl(k); T.puts(); return T; }, lies(k) { lies = cl(k); leaf.visible = k != null && k >= 0; T.puts(); return T; }, shuts(k) { shuts = cl(k); T.puts(); return T; },
        puts() { half.position.setComponent(ax, s * T.gap); runs.visible = open > 0.002 && shuts < 1; leaf.position.setComponent(ax, at + s * ROOMY / 2 * (1 - shuts)); leaf.position.y = 0.006 * (1 - lies); leaf.position.setComponent(2 - ax, OUT * (1 - lies)); },
        at(k, v) { const p = V(w / 2, 0.02, OUT * (1 - k)); return v.set(p[0], p[1] + TOP, p[2]).setComponent(ax, at + s * w / 2); }, end(v) { v.set(0, TOP + 0.01, 0).setComponent(ax, s * (WOOD - 0.05 + T.gap)); if (X) v.z = 0.30; return v; },
        update() { if (!X || !cars || !open || !cars.count) return; const lanes = {}, a = cars.instanceMatrix.array; for (let i = 0; i < cars.count; i++) { const o = i * 16, x = a[o + 12], e = cl((x - at - 0.02) / 0.05); a[o + 13] -= 0.040 * (1 - e); if (e <= 0) { a[o + 13] = -9; continue; } (lanes[a[o + 14].toFixed(3)] ||= []).push(o); } if (T.front != null) for (const k in lanes) { let m = T.front(+k); for (const o of lanes[k].sort((p, q) => a[p + 12] - a[q + 12])) { a[o + 12] = Math.max(a[o + 12], m + 0.048); m = a[o + 12] + 0.038; } } cars.instanceMatrix.needsUpdate = true; },
        dispose() { half.removeFromParent(); leaf.removeFromParent(); mine.forEach(q => q.dispose()); } };
    return T.puts(), T;
}
