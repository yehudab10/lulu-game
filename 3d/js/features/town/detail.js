// features/town/detail.js — 🔎 OF A TOWN'S BLOCK, ONLY WHAT IS IN THE PICTURE (ci/polish-away: small things far off · ci/polish-home: cells).
// A block of a town is one mesh: walls, roofs, and every rail, mullion, flower and fruit on them, 60 × 80 m of it. If one corner of
// it is in the picture (or in the sun's box around her), the graphics card got all of it; and a hundred metres on, most of its
// triangles are smaller than a dot. Here a mesh's loose pieces (whatever hangs together) are put in order ONCE: by cells of
// CELL m, and inside a cell by size. After that "leave out what nobody can see from here" is a few stretches of that one list.
//   watch(mesh…)      from the moment it's built: sorted a few ms at a time while nothing else is going on, then at every draw
//                     only the cells that touch the camera's view, without the pieces too small to see from there. Forgotten by itself
//                     when its geometry is disposed.
//   mesh.userData.reach (m): no cell farther than this · mesh.userData.thrift: its small things go sooner (× K, from 14 m on).
//   The sun's shadow pass draws the cells inside its box whose shadow falls into the picture, and of them what throws a shadow one would
//   miss (SHADOW m and more).
//   reindexed(mesh)   somebody else gave it another list of triangles (features/artblock cuts its block out of the town's): it is put in order
//                     again, and drawn whole until then. (A list that isn't ours is never drawn by our numbers: whole walls went missing.)
// Nothing is made twice, nothing is remade, nothing is sent again; one draw a mesh as before (WEBGL_multi_draw: several stretches of a list in one
// call. A device without it draws from the first of them to the last). Whoever else looks at the mesh (a ray) sees all of it.
// OFF for one page: ?detail=0. In use: the towns' blocks (build.js), the code-built places (jerusalem/geo.js › Parts.build).
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { forgetTree } from "../../core/raytree.js";

const OFF = typeof location !== "undefined" && new URLSearchParams(location.search).get("detail") === "0";
export const TUNE = { on: !OFF, K: { low: 0.004, medium: 0.0027, high: 0.0014 }, FROM: 35, SHADOW: 0.24, SLICE: 1.5, CELL: 14, GAP: 40, FAR: { low: 70, medium: 100, high: 170 }, DOT: 0.22, MULTI: true, SUNALL: false, EDGE: 0.4 };
// (K: a piece goes when its size (m) is under K × its distance · FROM: nothing goes nearer than this · SLICE: ms a frame for sorting
//  GAP: two stretches with fewer triangles than this between them are drawn as one · FAR: from here on a cell is drawn from its FAR list:
//  the same corners, but those of one piece closer together than DOT m are one — a round tree, a car's wheel arch; a piece keeps its outline)
const STEPS = [0.08, 0.12, 0.17, 0.24, 0.33, 0.45, 0.6, 0.8, 1.1], SH = STEPS.indexOf(TUNE.SHADOW);
const F = 4 + STEPS.length * 2, W = F + 1 + STEPS.length;        // (a cell's row of numbers: start, where its casters begin, where the sun stops, end; from / to at every step; its FAR list: start (-1: none), to at every step)

/** Its loose pieces, cell by cell, the biggest first. A piece's size = the side of a square as big as its widest face: a lamp post
 *  (6 × 0.12 m) is 0.85. A short thin one counts for less (three times its width): a window's bar 0.24, a rail's 0.1. */
export function sortDetail(mesh) { const it = sortSteps(mesh); for (;;) { const r = it.next(); if (r.done) return r.value; } }
function* sortSteps(mesh) {
    const g = mesh.geometry; if (mesh.userData.detail !== undefined) return mesh.userData.detail;
    mesh.userData.detail = null;
    if (g.groups.length || g.drawRange.start || g.drawRange.count !== Infinity || !g.attributes.position || mesh.isInstancedMesh) return null;
    // (a copy, with every lifted piece where it stands: a kerb car near her has all its corners on one point (kit.js › hideTagged). Sorted like that it was a
    //  speck in the wrong place, and back at its kerb it was missing from far off and threw no shadow)
    const P = g.attributes.position, p = P.array.slice(), n = P.count, st = P.isInterleavedBufferAttribute ? 0 : 3; if (!st) return null;
    if (mesh.userData.lifted) for (const q of mesh.userData.lifted) p.set(q.saved, q.start * 3);
    const idx0 = g.index, I = idx0 ? idx0.array : null, m = I ? I.length : n; if (m < 900) return null;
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
    // each piece's box → its size, and the cell its middle is in
    const at = new Map(), B = [];
    const of = new Int32Array(m / 3);
    for (let t = 0; t < m; t += 3) {
        if (t % 12000 === 11997) yield;
        const r = root(id[I ? I[t] : t]); let k = at.get(r); if (k === undefined) { k = B.length; at.set(r, k); B.push([1e9, 1e9, 1e9, -1e9, -1e9, -1e9, 0]); }
        const b = B[k]; of[t / 3] = k; b[6]++;
        for (let q = 0; q < 3; q++) { const i = (I ? I[t + q] : t + q) * 3; for (let a = 0; a < 3; a++) { const v = p[i + a]; if (v < b[a]) b[a] = v; if (v > b[3 + a]) b[3 + a] = v; } }
    }
    yield;
    const S = B.map(b => { const d = [b[3] - b[0], b[4] - b[1], b[5] - b[2]].sort((x, y) => y - x); const s = Math.sqrt(d[0] * Math.max(d[1], 0.01)); return d[0] < 2 ? Math.min(s, d[1] * 3) : s; });
    // who throws a shadow anyone would miss: not what is thin and up on a wall (a window's bars, a rail), nor small and high up.
    // Those come first in their cell, the smallest first; then all that casts, the biggest first. So the camera leaves out small pieces at
    // BOTH ends of a cell's stretch, and the sun draws the second part of it: one stretch a cell each time.
    const flat = B.map((b, i) => (Math.min(b[3] - b[0], b[5] - b[2]) < 0.13 && b[1] > 0.9 && S[i] < 0.8) || (b[1] > 2.6 && S[i] < 0.45));
    const cells = new Map(), C = TUNE.CELL;
    B.forEach((b, k) => { const i = Math.floor((b[0] + b[3]) / 2 / C), j = Math.floor((b[2] + b[5]) / 2 / C), key = i + "," + j; let c = cells.get(key); if (!c) cells.set(key, c = { i, j, list: [] }); c.list.push(k); });
    // (up one row of cells and down the next: neighbours in the list are neighbours in the street)
    const rows = [...cells.values()].sort((a, b) => a.i - b.i || (a.i & 1 ? b.j - a.j : a.j - b.j)), N = rows.length;
    const start = new Int32Array(B.length), num = new Int32Array(N * W), box = new Float32Array(N * 6); let sum = 0, sun = 0;
    rows.forEach((c, r) => {
        const o = r * W, bx = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; num[o] = sum;
        for (const k of c.list) for (let a = 0; a < 3; a++) { bx[a] = Math.min(bx[a], B[k][a]); bx[3 + a] = Math.max(bx[3 + a], B[k][3 + a]); }
        box.set(bx, r * 6);
        const small = c.list.filter(k => flat[k]).sort((x, y) => S[x] - S[y]), cast = c.list.filter(k => !flat[k]).sort((x, y) => S[y] - S[x]);
        for (const k of small) { start[k] = sum; sum += B[k][6] * 3; } num[o + 1] = sum;
        for (const k of cast) { start[k] = sum; sum += B[k][6] * 3; } num[o + 3] = sum;
        STEPS.forEach((s, i) => { let a = num[o], z = num[o + 1]; for (const k of small) { if (S[k] >= s) break; a += B[k][6] * 3; } for (const k of cast) { if (S[k] < s) break; z += B[k][6] * 3; } num[o + 4 + i * 2] = a; num[o + 5 + i * 2] = z; });
        num[o + 2] = num[o + 5 + SH * 2]; sun += num[o + 2] - num[o + 1];
    });
    yield;
    let out = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); const first = start.slice();
    for (let t = 0; t < m; t += 3) { const k = of[t / 3]; let w = start[k]; out[w++] = I ? I[t] : t; out[w++] = I ? I[t + 1] : t + 1; out[w++] = I ? I[t + 2] : t + 2; start[k] = w; }
    // the FAR lists, behind the real one (a ray never looks there: core/raytree.js › userData.real)
    const far = []; let since = 0;
    for (let r = 0; r < N; r++) {
        const o = r * W, L = rows[r].list.filter(k => S[k] >= TUNE.SHADOW).sort((x, y) => S[y] - S[x]), f0 = far.length, ends = []; let was = 0;
        for (const k of L) { const a = first[k], z = a + B[k][6] * 3; was += z - a; since += z - a; fewer(p, out, a, z, B[k], g.attributes, far); ends.push(far.length); if (since > 9000) { since = 0; yield; } }
        num[o + F] = far.length - f0 < was * 0.85 ? m + f0 : -1; if (num[o + F] < 0) { far.length = f0; continue; }
        STEPS.forEach((s, i) => { let c = 0; while (c < L.length && S[L[c]] >= s) c++; num[o + F + 1 + i] = m + (c ? ends[c - 1] : f0); });
    }
    if (far.length) { const all = new out.constructor(m + far.length); all.set(out); all.set(far, m); out = all; g.userData.real = m; }
    if (gone.has(g)) return null;
    if (g.index !== idx0) { reindexed(mesh); return null; }          // (it got another list while this one was put in order: once more)
    g.setIndex(new THREE.BufferAttribute(out, 1)); forgetTree(g); if (idx0) aside(g, idx0);
    const D = (mesh.userData.detail = { all: m, sun, n: N, num, box, index: g.index }), ours = () => g.index === D.index || (reindexed(mesh), false);
    mesh.onBeforeRender = (r, sc, cam) => { if (TUNE.on && ours()) { ready(r); draw(g, viewRanges(mesh, D, cam)); } };
    mesh.onBeforeShadow = (r, ob, cam, sunCam) => { if (TUNE.on && ours()) { ready(r); draw(g, sunRanges(mesh, D, sunCam, cam)); } };
    mesh.onAfterRender = mesh.onAfterShadow = () => { PEND = 0; if (g.index === D.index) { g.drawRange.start = 0; g.drawRange.count = m; } };
    g.drawRange.count = m;
    return D;
}
/** One piece's triangles (list[a…z]) with its corners on a net of about DOT m — a net that ends where the piece does, so a post stays a post and a
 *  box a box — pushed onto `to`. Only corners it has: the one nearest each knot, and of those facing another way or in another colour the nearest too. */
const knot = new Map(), kin = new Map();
function fewer(p, list, a, z, b, A, to) {
    if (z - a <= 36) { for (let i = a; i < z; i++) to.push(list[i]); return; }
    const nor = A.normal && A.normal.array, col = A.color && A.color.array, E = [], M = []; for (let q = 0; q < 3; q++) { const e = b[3 + q] - b[q]; M[q] = Math.max(1, Math.floor(e / TUNE.DOT)); E[q] = e > 1e-4 ? M[q] / e : 0; }
    knot.clear(); kin.clear(); const X = M[0] + 1, Y = M[1] + 1;
    const spot = v => { const x = Math.round((p[v * 3] - b[0]) * E[0]), y = Math.round((p[v * 3 + 1] - b[1]) * E[1]), z = Math.round((p[v * 3 + 2] - b[2]) * E[2]); return x + X * (y + Y * z); };
    const kind = (v, s) => { let d = 0; if (nor) { const x = nor[v * 3], y = nor[v * 3 + 1], z = nor[v * 3 + 2], ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z); d = ax > ay && ax > az ? (x < 0 ? 0 : 1) : ay > az ? (y < 0 ? 2 : 3) : z < 0 ? 4 : 5; }
        if (col) d += 6 * (Math.min(63, Math.round(col[v * 3] * 9)) + 64 * (Math.min(31, Math.round(col[v * 3 + 1] * 9)) + 32 * Math.min(31, Math.round(col[v * 3 + 2] * 9)))); return s * 393216 + d; };
    const off = (v, s) => { const x = s % X, y = Math.floor(s / X) % Y, z = Math.floor(s / X / Y); return Math.hypot(p[v * 3] - b[0] - (E[0] ? x / E[0] : 0), p[v * 3 + 1] - b[1] - (E[1] ? y / E[1] : 0), p[v * 3 + 2] - b[2] - (E[2] ? z / E[2] : 0)); };
    for (let i = a; i < z; i++) { const v = list[i], s = spot(v), h = knot.get(s), d = off(v, s); if (h === undefined || d < h[1] - 1e-4) knot.set(s, [v, d]); }
    for (let i = a; i < z; i++) { const v = list[i], s = spot(v), h = knot.get(s)[0], k = kind(v, s), e = kin.get(k), d = Math.hypot(p[v * 3] - p[h * 3], p[v * 3 + 1] - p[h * 3 + 1], p[v * 3 + 2] - p[h * 3 + 2]); if (e === undefined || d < e[1] - 1e-4) kin.set(k, [v, d]); }
    for (let i = a; i < z; i += 3) { const u = list[i], v = list[i + 1], w = list[i + 2], s = spot(u), t = spot(v), r = spot(w); if (s === t || t === r || s === r) continue; to.push(kin.get(kind(u, s))[0], kin.get(kind(v, t))[0], kin.get(kind(w, r))[0]); }
}
const gone = new WeakSet(), LIVE = new Set(), TODO = [], ASIDE = new WeakMap();
let job = null;
/** (three.js lets go of the list a shape has when it's disposed, not of those it had: they are handed to it then) */
function aside(g, list) { let L = ASIDE.get(g); if (!L) ASIDE.set(g, L = new Set()); L.add(list); }
export function reindexed(mesh, was = null) {
    const g = mesh.geometry; if (!LIVE.has(mesh)) return;
    if (was) aside(g, was); PEND = 0; mesh.userData.detail = undefined; delete g.userData.real; g.drawRange.start = 0; g.drawRange.count = Infinity; forgetTree(g);
    mesh.onBeforeRender = mesh.onBeforeShadow = mesh.onAfterRender = mesh.onAfterShadow = () => { };
    if (!TODO.includes(mesh)) TODO.push(mesh);
}
export function watch(...meshes) {
    if (TUNE.on) for (const m of meshes) {
        if (!m || !m.isMesh || m.isInstancedMesh || LIVE.has(m)) continue;
        LIVE.add(m); TODO.push(m);
        m.geometry.addEventListener("dispose", () => { const g = m.geometry; gone.add(g); LIVE.delete(m); let i = 0; for (const a of ASIDE.get(g) || []) if (a !== g.index) g.attributes["aside" + i++] = a; ASIDE.delete(g); });
    }
}

// ── which stretches ──
const _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), _c = new THREE.Vector3(), PL = new Float64Array(24);
/** The six sides of what a camera sees, in the mesh's own metres, EDGE m wider all round (a shadow's soft rim reaches past what throws it). */
function sides(mesh, cam) {
    const e = _m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(mesh.matrixWorld).elements;
    for (let s = 0; s < 6; s++) { const a = s >> 1, q = s & 1 ? -1 : 1; for (let k = 0; k < 4; k++) PL[s * 4 + k] = e[k * 4 + 3] + q * e[k * 4 + a]; PL[s * 4 + 3] += TUNE.EDGE * Math.hypot(PL[s * 4], PL[s * 4 + 1], PL[s * 4 + 2]); }
}
function inside(b, o, L = PL) {
    for (let s = 0; s < 24; s += 4) { const x = L[s], y = L[s + 1], z = L[s + 2]; if (x * b[x > 0 ? o + 3 : o] + y * b[y > 0 ? o + 4 : o + 1] + z * b[z > 0 ? o + 5 : o + 2] + L[s + 3] < 0) return false; }
    return true;
}
let R = new Int32Array(256), rn = 0;
function add(a, z) {
    if (z <= a) return;
    const gap = rn ? a - R[rn * 2 - 1] : -1; if (gap >= 0 && gap <= TUNE.GAP * 3) {      // (after a far list comes a real one: that one starts further up)
        R[rn * 2 - 1] = z; return; }
    if (rn * 2 + 2 > R.length) { const r = new Int32Array(R.length * 2); r.set(R); R = r; }
    R[rn * 2] = a; R[rn * 2 + 1] = z; rn++;
}
let farFrom = 100;
const stepAt = (d, thrift = 1, from = TUNE.FROM) => { let i = -1; const least = d < from ? 0 : d * thrift * (TUNE.K[ctx.gfx ? ctx.gfx.tier : "medium"] || TUNE.K.medium); while (i + 1 < STEPS.length && STEPS[i + 1] <= least) i++; return i; };
function addCell(D, o, i, d) { if (d >= farFrom && D.num[o + F] >= 0 && multi) add(D.num[o + F], D.num[o + F + 1 + Math.max(0, i)]); else if (i < 0) add(D.num[o], D.num[o + 3]); else add(D.num[o + 4 + i * 2], D.num[o + 5 + i * 2]); }
function viewRanges(mesh, D, cam) {
    rn = 0; farFrom = TUNE.FAR[ctx.gfx ? ctx.gfx.tier : "medium"] || 100; sides(mesh, cam); const eye = cam.isPerspectiveCamera ? _c.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_i.copy(mesh.matrixWorld).invert()) : null, b = D.box;
    const { reach = 1e9, thrift = 1 } = mesh.userData;
    for (let k = 0, o = 0, q = 0; k < D.n; k++, o += W, q += 6) {
        if (!inside(b, q)) continue;
        const d = eye ? Math.hypot(Math.max(b[q] - eye.x, 0, eye.x - b[q + 3]), Math.max(b[q + 1] - eye.y, 0, eye.y - b[q + 4]), Math.max(b[q + 2] - eye.z, 0, eye.z - b[q + 5])) : 0;
        if (d > reach) continue;
        addCell(D, o, thrift === 1 ? stepAt(d) : stepAt(d, thrift, 14), d);
    }
    return rn;
}
const PE = new Float64Array(24), SB = new Float64Array(6), _d = new THREE.Vector3();
function sunRanges(mesh, D, cam, eye) {
    rn = 0; let fall = 0;
    if (cam) {
        // (where a cell's shadow can lie: its box, pulled down along the light to a metre under the ground)
        if (eye) { sides(mesh, eye); PE.set(PL); const e = _i.copy(mesh.matrixWorld).invert().multiply(cam.matrixWorld).elements; _d.set(-e[8], -e[9], -e[10]); fall = _d.y < -0.05 ? -1 / _d.y : 0; }
        sides(mesh, cam);
    }
    for (let k = 0, o = 0, q = 0; k < D.n; k++, o += W, q += 6) {
        const b = D.box; if (cam && !inside(b, q)) continue;
        if (fall) { const t = (b[q + 4] + 1) * fall, x = _d.x * t, z = _d.z * t;
            SB[0] = b[q] + Math.min(0, x); SB[3] = b[q + 3] + Math.max(0, x); SB[1] = Math.min(b[q + 1], -1); SB[4] = b[q + 4]; SB[2] = b[q + 2] + Math.min(0, z); SB[5] = b[q + 5] + Math.max(0, z);
            if (!inside(SB, 0, PE)) continue; }
        if (TUNE.SUNALL) add(D.num[o], D.num[o + 3]); else add(D.num[o + 1], D.num[o + 2]);      // (SUNALL: a test compares pixel by pixel, small casters and all)
    }
    return rn;
}
/** What would be drawn of a mesh, as [from, to, from, to…] in its list: from `d` metres away (all of its cells), or by "sun". (For tests.) */
export function rangesAt(mesh, d) {
    const D = mesh.userData.detail; if (!D) return [0, Infinity];
    if (d === "sun") sunRanges(mesh, D, null); else { rn = 0; const i = stepAt(d); for (let k = 0; k < D.n; k++) addCell(D, k * W, i, d); }
    return [...R.subarray(0, rn * 2)];
}

// ── and drawing them: three.js asks for one stretch (drawRange, as long as all of them together: its counts stay true); the call to
//    the card is swapped for the stretches themselves ──
let PEND = 0, multi = true, cnt = new Int32Array(64), off = new Int32Array(64);
const GL = new WeakMap();
/** This card's way of drawing several stretches in one call (asked once a renderer). */
function ready(renderer) {
    const gl = renderer.getContext(); let x = GL.get(gl);
    if (!x) {
        GL.set(gl, x = { ext: gl.getExtension("WEBGL_multi_draw") }); const one = gl.drawElements, me = x;
        if (x.ext) gl.drawElements = function (mode, count, type, at) { if (PEND) me.ext.multiDrawElementsWEBGL(mode, cnt, 0, type, off, 0, PEND); else one.call(gl, mode, count, type, at); };
        if (gl.canvas && gl.canvas.addEventListener) gl.canvas.addEventListener("webglcontextrestored", () => { me.ext = gl.getExtension("WEBGL_multi_draw"); });
    }
    multi = !!x.ext && TUNE.MULTI;
}
function draw(g, n) {
    const Q = g.drawRange; PEND = 0;
    if (n < 2 || !multi) { Q.start = n ? R[0] : 0; Q.count = n ? R[n * 2 - 1] - R[0] : 0; return; }
    if (n > cnt.length) { cnt = new Int32Array(n * 2); off = new Int32Array(n * 2); }
    const by = g.index.array.BYTES_PER_ELEMENT; let sum = 0; for (let i = 0; i < n; i++) { sum += cnt[i] = R[i * 2 + 1] - R[i * 2]; off[i] = R[i * 2] * by; }
    Q.start = 0; Q.count = sum; PEND = n;
}
/** The next one to put in order: the nearest to the lens. */
function nearest() {
    let best = -1, d0 = Infinity; const eye = ctx.camera && ctx.camera.position;
    for (let i = 0; i < TODO.length; i++) { const m = TODO[i], g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const d = eye ? _c.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld).distanceTo(eye) - g.boundingSphere.radius : i; if (d < d0) { d0 = d; best = i; } }
    if (best < 0) return TODO.shift(); const m = TODO[best]; TODO[best] = TODO[TODO.length - 1]; TODO.pop(); return m;
}
hook("tick", () => {
    if (!job && !TODO.length) return;
    const t0 = performance.now(); do { if (!job) { const m = nearest(); if (!m) break; if (!LIVE.has(m)) continue; job = sortSteps(m); } if (job.next().done) job = null; } while (performance.now() - t0 < TUNE.SLICE);
});
export const debug = { LIVE, TODO, STEPS, get busy() { return !!job || TODO.length > 0; } };
