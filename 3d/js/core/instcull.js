// core/instcull.js — 👁️ OF A THING DRAWN MANY TIMES, ONLY THE COPIES IN THE PICTURE (ci/polish-home, 2026-12-23).
// three.js leaves out a mesh that's out of view, but an InstancedMesh is one mesh: a hundred parking meters, a town's crowd or the
// protest at City Hall went to the graphics card whole, wherever she looked: on Avenue J at half past five 106–117k of 225k
// triangles a frame were behind her or streets away. Here, right around the world's draw, each registered mesh hands over
// only the copies whose ball touches the camera's view. Same picture. Everybody else sees the mesh as it always was (all its
// copies, its own arrays, its count): it is put back as soon as the frame is drawn.
//   cullCopies(im, { pad })    register (pad: metres the shader may move a corner beyond the shape's own ball) → im
// The rest it finds by itself, a few hundred things of the world a frame: a mesh three.js may leave out as a whole (its places are where
// its matrices say) or one with an ordinary material, worth ≥ 600 triangles. One that places its copies in its shader (frustumCulled =
// false + a shader of its own) must register itself, or stays whole. im.userData.wholeCopies = true: never.
// No second buffer on the card: the same attribute, filled with the ones in view (only when they or their places changed).
// A mesh that throws a shadow keeps the copies near the view too (its shadow may reach in); those in the sun's box come first
// in it, and the sun's pass draws only them. ?instcull=0 = off. Test: instcull.js.
import * as THREE from "three";
import { whenBack } from "./comeback.js";

export const CULL = { on: !(typeof location !== "undefined" && /[?&]instcull=0\b/.test(location.search)), shadow: 9, seen: 0, all: 0, tris: 0, ms: 0, only: null };
const LIST = new Set(), F = new THREE.Frustum(), M = new THREE.Matrix4(), W = new THREE.Matrix4(), S = new THREE.Sphere();
// (it holds nobody: a town that was left without a word, a few of its meshes never disposed, stayed in memory whole, ~40 MB, for one mesh's parent)
const ref = im => (typeof WeakRef === "function" ? new WeakRef(im) : { deref: () => im });
/** Everybody on the list who still exists. */
function* each() { for (const r of LIST) { const im = r.deref(); if (im) yield im; else LIST.delete(r); } }
const listed = im => !!(im.userData.cullRef && LIST.has(im.userData.cullRef));
let VIS = new Int32Array(256), REST = new Int32Array(256), busy = null;
const FS = new THREE.Frustum();

export function cullCopies(im, { pad = 0 } = {}) {
    if (!im || !im.isInstancedMesh || im.morphTexture || listed(im)) return im;
    const r = ref(im); LIST.add(r); Object.defineProperty(im.userData, "cullRef", { value: r, enumerable: false, configurable: true, writable: true }); im.userData.cullPad = pad;      // (not enumerable: a copy of the mesh copies userData, and is somebody else)
    im.addEventListener("dispose", function gone() { LIST.delete(r); im.removeEventListener("dispose", gone); });
    return im;
}
// ── finding them ──
let stack = [], rest = 0;
function look(scene) {
    if (!stack.length) { if (rest-- > 0) return; rest = 150; stack.push(...scene.children); }
    for (let i = 0; i < 250 && stack.length; i++) {
        const o = stack.pop();
        if (o.isInstancedMesh) { if (!listed(o) && !o.userData.wholeCopies && fits(o)) cullCopies(o, { pad: 0.5 }); }
        for (const c of o.children) stack.push(c);
    }
}
function fits(o) {
    const g = o.geometry, cap = o.instanceMatrix.count;
    if (!g || !g.attributes.position || cap < 2 || (g.index ? g.index.count : g.attributes.position.count) / 3 * cap < 600) return false;
    return o.frustumCulled || [].concat(o.material).every(m => m && !m.isShaderMaterial && !Object.prototype.hasOwnProperty.call(m, "onBeforeCompile"));
}
const shown = o => { for (; o; o = o.parent) { if (!o.visible) return null; if (o.isScene) return o; } return null; };
/** Its per-copy attributes: the matrix, the colour, whatever its geometry carries per instance. */
function attrsOf(im) {
    const g = im.geometry, E = im.userData.cullE || (im.userData.cullE = { g: null, A: null, n: 0, m: null, c: null, v: [], out: [], sig: -1, k: -1 });
    if (E.g !== g || E.m !== im.instanceMatrix || E.c !== im.instanceColor) {
        E.A = [im.instanceMatrix]; if (im.instanceColor) E.A.push(im.instanceColor);
        for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInstancedBufferAttribute && a.meshPerAttribute === 1) E.A.push(a); }
        Object.assign(E, { g, m: im.instanceMatrix, c: im.instanceColor, v: E.A.map(() => -1), out: E.A.map(() => null), sig: -1, k: -1 });
    }
    return E;
}
/** The sun's pass draws the first E.sun of its copies. (Not one somebody else watches, nor one you can see through: its order shows.) */
function sunny(im) {
    const E = im.userData.cullE; if (E.says !== undefined) return E.says;
    const own = k => Object.prototype.hasOwnProperty.call(im, k); E.says = !own("onBeforeShadow") && !own("onAfterShadow") && ![].concat(im.material).some(m => !m || m.transparent);
    let n = 0; if (E.says) { im.onBeforeShadow = () => { n = im.count; const e = im.userData.cullE; if (busy && e && e.sun >= 0 && e.sun < n) im.count = e.sun; }; im.onAfterShadow = () => { im.count = n; }; }
    return E.says;
}
/** Left out of it this time (switched off): the card gets every copy again, not the last view's. */
function whole(im) { const E = im.userData.cullE; if (!E || E.k < 0) return; E.k = E.sig = -1; for (const a of E.A) { a.clearUpdateRanges(); a.version++; } }
// (the card is empty after the graphics were taken away: three.js would send the whole list, and the first k of it are not the ones in view)
whenBack(() => { for (const im of each()) whole(im); });
/** Right before the world is drawn with `cam`. */
export function cullBegin(scene, cam, shadows, sun = null) {
    if (busy) return false;
    if (!CULL.on) { for (const im of each()) whole(im); return false; }
    look(scene); if (!LIST.size) return false;
    const t0 = performance.now(); busy = []; CULL.seen = CULL.all = CULL.tris = 0;
    if (cam.parent === null) cam.updateMatrixWorld(); else cam.updateWorldMatrix(true, false);
    F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem);
    const P = F.planes;
    if (!shadows || !sun || !sun.castShadow) sun = null;
    else { sun.updateWorldMatrix(true, false); sun.target.updateWorldMatrix(true, false); sun.shadow.updateMatrices(sun); const c = sun.shadow.camera; FS.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), c.coordinateSystem); }
    for (const r of LIST) {
        const im = r.deref(); if (!im) { LIST.delete(r); continue; }
        const n = im.count; if (!n || shown(im) !== scene) continue;
        if (CULL.only && !CULL.only(im)) { whole(im); continue; }          // (tests: which one)
        im.updateWorldMatrix(true, false);
        const g = im.geometry; if (g.boundingSphere === null) g.computeBoundingSphere();
        if (im.frustumCulled && im.boundingSphere === null) im.computeBoundingSphere();      // (three's own, for the whole mesh: before some are out)
        const E = attrsOf(im), a = im.instanceMatrix.array, w = im.matrixWorld.elements, b = g.boundingSphere, bx = b.center.x, by = b.center.y, bz = b.center.z, pad = im.userData.cullPad + (shadows && im.castShadow ? CULL.shadow : 0), ws = im.matrixWorld.getMaxScaleOnAxis();
        if (VIS.length < n) { VIS = new Int32Array(n * 2); REST = new Int32Array(n * 2); }
        const lit = sun && im.castShadow && sunny(im) ? FS.planes : null; let k = 0, no = 0, sig = n | 0;
        for (let i = 0, o = 0; i < n; i++, o += 16) {
            // (the ball's middle through the copy's matrix, then the mesh's; its size by the longer side: Sphere.applyMatrix4)
            const lx = a[o] * bx + a[o + 4] * by + a[o + 8] * bz + a[o + 12], ly = a[o + 1] * bx + a[o + 5] * by + a[o + 9] * bz + a[o + 13], lz = a[o + 2] * bx + a[o + 6] * by + a[o + 10] * bz + a[o + 14];
            const s2 = Math.max(a[o] * a[o] + a[o + 1] * a[o + 1] + a[o + 2] * a[o + 2], a[o + 4] * a[o + 4] + a[o + 5] * a[o + 5] + a[o + 6] * a[o + 6], a[o + 8] * a[o + 8] + a[o + 9] * a[o + 9] + a[o + 10] * a[o + 10]);
            const x = w[0] * lx + w[4] * ly + w[8] * lz + w[12], y = w[1] * lx + w[5] * ly + w[9] * lz + w[13], z = w[2] * lx + w[6] * ly + w[10] * lz + w[14], r = b.radius * Math.sqrt(s2) * ws + pad;
            let q = 0; for (; q < 6; q++) { const p = P[q], N = p.normal; if (N.x * x + N.y * y + N.z * z + p.constant < -r) break; }
            if (q < 6) continue;
            if (lit) { for (q = 0; q < 6; q++) { const p = lit[q], N = p.normal; if (N.x * x + N.y * y + N.z * z + p.constant < -r) break; } if (q < 6) { REST[no++] = i; continue; } }
            VIS[k++] = i;
        }
        E.sun = lit ? k : -1; for (let i = 0; i < no; i++) VIS[k++] = REST[i];
        for (let i = 0; i < k; i++) sig = (Math.imul(sig, 31) + VIS[i]) | 0;
        CULL.all += n; CULL.seen += k; CULL.tris += (n - k) * (g.index ? g.index.count : g.attributes.position.count) / 3;
        const allIn = k === n && !no, rec = { im, n, A: null }; busy.push(rec); im.count = k;
        if (!k) continue;                                       // (none in view: nothing to send either)
        const same = E.sig === sig && E.k === k;
        for (let j = 0; j < E.A.length; j++) {
            const at = E.A[j]; if (same && E.v[j] === at.version) continue;
            if (!allIn) {
                const z = at.itemSize, src = at.array; let out = E.out[j]; if (!out || out.length !== src.length) out = E.out[j] = new src.constructor(src.length);
                for (let i = 0, d = 0; i < k; i++) { let s = VIS[i] * z; for (let e = 0; e < z; e++) out[d++] = src[s++]; }
                (rec.A || (rec.A = [])).push(at, src); at.array = out; at.clearUpdateRanges(); at.addUpdateRange(0, k * z);
            } else at.clearUpdateRanges();                      // (what somebody asked to send of it isn't enough: the card has the last view's)
            at.version++; E.v[j] = at.version;
        }
        E.sig = sig; E.k = k;
    }
    CULL.ms += (performance.now() - t0 - CULL.ms) * 0.05;
    return true;
}
/** …and right after it. */
export function cullEnd() {
    if (!busy) return;
    for (const { im, n, A } of busy) { im.count = n; if (A) for (let i = 0; i < A.length; i += 2) A[i].array = A[i + 1]; }
    busy = null;
}
/** Every draw of the world goes through it (app.js, once): the frame itself, the picture held for a soft cut, a photo, a window. */
export function installCull(renderer, worldOf, sunOf = () => null) {
    const draw = renderer.render;
    renderer.render = function (scene, cam) {
        if (scene !== worldOf() || !cullBegin(scene, cam, renderer.shadowMap.enabled, sunOf())) return draw.call(this, scene, cam);
        try { return draw.call(this, scene, cam); } finally { cullEnd(); }
    };
}
