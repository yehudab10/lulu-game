// features/town/detail.js — 🔎 SMALL THINGS FAR OFF (ci/polish-away).
// A block of a town is one mesh: walls, roofs, and every rail, mullion, flower and fruit on them. A hundred metres on, most of its
// triangles are smaller than a dot on the screen, and in the sun's shadow they are smaller than a dot of the shadow map.
// Here a mesh's loose pieces (whatever hangs together) are put in order of size ONCE; after that "leave out what
// nobody can see from here" is one number: how much of the list is drawn (drawRange). Nothing is made twice, nothing is remade.
//   watch(mesh…)      from the moment it's built: sorted a few ms at a time while nothing else is going on, then thinned by how far
//                     its nearest corner is from the lens. Forgotten by itself when its geometry is disposed.
//   The sun's shadow pass draws what throws a shadow one would miss (SHADOW m and more), whatever the camera's pass draws (three's onBeforeShadow).
// OFF for one page: ?detail=0. In use: the towns' blocks (index.js), the code-built places (jerusalem/geo.js › Parts.build).
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { forgetTree } from "../../core/raytree.js";

const OFF = typeof location !== "undefined" && new URLSearchParams(location.search).get("detail") === "0";
export const TUNE = { on: !OFF, K: { low: 0.004, medium: 0.0027, high: 0.0014 }, FROM: 35, SHADOW: 0.24, SLICE: 1.5 };
// (K: a piece goes when its size (m) is under K × its distance · FROM: nothing goes nearer than this · SLICE: ms a frame for sorting)
const STEPS = [0.08, 0.12, 0.17, 0.24, 0.33, 0.45, 0.6, 0.8, 1.1];

/** Its loose pieces, the biggest first. A piece's size = the side of a square as big as its widest face: a lamp post (6 × 0.12 m) is 0.85.
 *  A short thin one counts for less (three times its width): a window's bar 0.24, a rail's 0.1. */
export function sortDetail(mesh) { const it = sortSteps(mesh); for (;;) { const r = it.next(); if (r.done) return r.value; } }
function* sortSteps(mesh) {
    const g = mesh.geometry; if (mesh.userData.detail !== undefined) return mesh.userData.detail;
    mesh.userData.detail = null;
    if (g.groups.length || g.drawRange.start || g.drawRange.count !== Infinity || !g.attributes.position || mesh.isInstancedMesh) return null;
    const P = g.attributes.position, p = P.array, n = P.count, st = P.isInterleavedBufferAttribute ? 0 : 3; if (!st) return null;
    const I = g.index ? g.index.array : null, m = I ? I.length : n; if (m < 900) return null;
    // the corners that are in one place are one corner
    const size = 1 << Math.ceil(Math.log2(n * 2)), head = new Int32Array(size).fill(-1), up = new Int32Array(n), id = new Int32Array(n);
    for (let i = 0; i < n; i++) {
        if (i % 4000 === 3999) yield;
        const x = Math.round(p[i * 3] * 500), y = Math.round(p[i * 3 + 1] * 500), z = Math.round(p[i * 3 + 2] * 500);
        let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (size - 1);
        for (;;) { const j = head[h]; if (j < 0) { head[h] = i; id[i] = i; break; }
            if (Math.round(p[j * 3] * 500) === x && Math.round(p[j * 3 + 1] * 500) === y && Math.round(p[j * 3 + 2] * 500) === z) { id[i] = j; break; } h = (h + 1) & (size - 1); }
        up[i] = i;
    }
    const root = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
    for (let t = 0; t < m; t += 3) { if (t % 12000 === 11997) yield; const a = root(id[I ? I[t] : t]), b = root(id[I ? I[t + 1] : t + 1]), c = root(id[I ? I[t + 2] : t + 2]); up[b] = a; up[root(c)] = a; }
    // (userData.glue [[a corner, whose]…]: what belongs together though it doesn't touch — a person)
    if (mesh.userData.glue) { const first = new Map(); for (const [v, k] of mesh.userData.glue) { const r = root(id[v]); if (first.has(k)) up[r] = root(first.get(k)); else first.set(k, r); } mesh.userData.glue = null; }
    // each piece's box → its size
    const at = new Map(), B = [];
    const of = new Int32Array(m / 3);
    for (let t = 0; t < m; t += 3) {
        if (t % 12000 === 11997) yield;
        const r = root(id[I ? I[t] : t]); let k = at.get(r); if (k === undefined) { k = B.length; at.set(r, k); B.push([1e9, 1e9, 1e9, -1e9, -1e9, -1e9, 0]); }
        const b = B[k]; of[t / 3] = k; b[6]++;
        for (let q = 0; q < 3; q++) { const i = (I ? I[t + q] : t + q) * 3; for (let a = 0; a < 3; a++) { const v = p[i + a]; if (v < b[a]) b[a] = v; if (v > b[3 + a]) b[3 + a] = v; } }
    }
    const S = B.map(b => { const d = [b[3] - b[0], b[4] - b[1], b[5] - b[2]].sort((x, y) => y - x); const s = Math.sqrt(d[0] * Math.max(d[1], 0.01)); return d[0] < 2 ? Math.min(s, d[1] * 3) : s; });
    // who throws a shadow anyone would miss: not what is thin and up on a wall (a window's bars, a rail), nor small and high up.
    // Those come first, the smallest first; then all that casts, the biggest first. So the camera leaves out small pieces at BOTH ends
    // of the list, and the sun draws the second part of it: one stretch each time.
    const flat = B.map((b, i) => (Math.min(b[3] - b[0], b[5] - b[2]) < 0.13 && b[1] > 0.9 && S[i] < 0.8) || (b[1] > 2.6 && S[i] < 0.45));
    const order = S.map((_, i) => i), head0 = order.filter(k => flat[k]).sort((x, y) => S[x] - S[y]), tail = order.filter(k => !flat[k]).sort((x, y) => S[y] - S[x]);
    const start = new Int32Array(B.length); let sum = 0, mid = 0;
    for (const k of head0) { start[k] = sum; sum += B[k][6] * 3; } mid = sum;
    for (const k of tail) { start[k] = sum; sum += B[k][6] * 3; }
    const out = n > 65535 ? new Uint32Array(m) : new Uint16Array(m);
    yield;
    for (let t = 0; t < m; t += 3) { const k = of[t / 3]; let w = start[k]; out[w++] = I ? I[t] : t; out[w++] = I ? I[t + 1] : t + 1; out[w++] = I ? I[t + 2] : t + 2; start[k] = w; }
    const cuts = STEPS.map(s => { let a = 0, z = mid; for (const k of head0) { if (S[k] >= s) break; a += B[k][6] * 3; } for (const k of tail) { if (S[k] < s) break; z += B[k][6] * 3; } return [a, z - a]; });
    const sun = [mid, cuts[SH][0] + cuts[SH][1] - mid];
    // (somebody gave it another list while it was being sorted — artblock/cut.js takes the new block's pieces out: that list stays, drawn whole)
    if (gone.has(g) || (g.index ? g.index.array : null) !== I) return null;
    const list = new THREE.BufferAttribute(out, 1);
    g.setIndex(list); forgetTree(g);
    if (mesh.castShadow && sun[1] < m) { mesh.onBeforeShadow = () => { k0 = g.drawRange.start; k1 = g.drawRange.count; if (g.index !== list) return; g.drawRange.start = sun[0]; g.drawRange.count = sun[1]; }; mesh.onAfterShadow = () => { g.drawRange.start = k0; g.drawRange.count = k1; }; }
    return (mesh.userData.detail = { all: m, cuts, sun, list });
}
const SH = STEPS.indexOf(TUNE.SHADOW), gone = new WeakSet(), LIVE = new Set(), TODO = [];
let k0 = 0, k1 = Infinity, job = null, turn = 0;
export function watch(...meshes) {
    if (TUNE.on) for (const m of meshes) {
        if (!m || !m.isMesh || m.isInstancedMesh || LIVE.has(m)) continue;
        LIVE.add(m); TODO.push(m);
        m.geometry.addEventListener("dispose", () => { gone.add(m.geometry); LIVE.delete(m); });
    }
}
/** How much of a mesh is drawn from `d` metres away. */
export function cutAt(mesh, d) {
    const D = mesh.userData.detail; if (!D) return;
    const least = d < TUNE.FROM ? 0 : d * (TUNE.K[ctx.gfx ? ctx.gfx.tier : "medium"] || TUNE.K.medium); let i = -1;
    while (i + 1 < STEPS.length && STEPS[i + 1] <= least) i++;
    if (mesh.geometry.index !== D.list) i = -1;          // (the numbers are of the list sorted here: any other one is drawn whole, or whole walls were missing from afar on Avenue J)
    const R = mesh.geometry.drawRange; R.start = i < 0 ? 0 : D.cuts[i][0]; R.count = i < 0 ? Infinity : D.cuts[i][1];
}
const _b = new THREE.Box3();
hook("tick", () => {
    if (!LIVE.size || !ctx.camera) return;
    if (job || TODO.length) { const t0 = performance.now(); do { if (!job) { const m = TODO.shift(); if (!m) break; if (!LIVE.has(m)) continue; job = sortSteps(m); } if (job.next().done) job = null; } while (performance.now() - t0 < TUNE.SLICE); }
    if (turn++ % 6) return;
    const cam = ctx.camera.position;
    for (const m of LIVE) { if (!m.visible || !m.userData.detail) continue; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); cutAt(m, _b.copy(g.boundingBox).applyMatrix4(m.matrixWorld).distanceToPoint(cam)); }
});
export const debug = { LIVE, TODO, STEPS, get busy() { return !!job || TODO.length; } };
