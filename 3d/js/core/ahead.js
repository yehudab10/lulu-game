// core/ahead.js — A PLACE GOES TO THE GRAPHICS CARD BEFORE SHE IS THERE, A LITTLE A FRAME (ci/ipad-smooth).
//
// A town is built in slices on the way to it, but three.js hands a shape or a picture to the graphics card the first time it DRAWS it: the frame she drove
// in took 60 MB over at once (Midwood: 24 MB of pictures, 36 MB of shapes, 80 ms of the 320 here). sendAhead(root) sends what is under it before that,
// ≤ BYTES a frame, and nothing of it is seen: the parts are "drawn" with one plain material, one triangle each, into a picture of 1 × 1 pixel.
// The place comes up whole, as before; what isn't sent by then goes at its first draw, as before. ?ahead=0 = off. Test: scripts/tests3d/sendahead.js.
import * as THREE from "three";
import { ctx, hook } from "./ctx.js";

/** What a moment needs that no list can describe: a feature's own material. `make()` → a mesh with it (features/interiors/worldkit.js asks for its
 *  shader while the title stands there). Into the scene with it, or not: as the feature likes; the material is the one it will use. */
export const NEEDS = { play: [] };
export function needs(moment, make) { NEEDS[moment].push(make); }

const Q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("ahead") : null;
const BYTES = 1.5 * 1048576;
export const AHEAD = { on: Q !== "0", roots: 0, shapes: 0, pictures: 0, mb: 0, frames: 0, worst: 0 };
const queue = [];               // { root, wait, shapes, pictures }
let stage = null, cam = null, rt = null, sent = new WeakSet();
if (typeof document !== "undefined") document.addEventListener("webglcontextrestored", () => { sent = new WeakSet(); }, true);
const nothing = () => { }, size = a => a ? (a.data ? a.data.array : a.array).byteLength : 0;

/** Send everything under `root` (in the scene or not yet) from now on. `wait()` true = not now (its pictures are still being made). */
export function sendAhead(root, wait = null) { if (AHEAD.on && root && !queue.some(q => q.root === root)) { queue.push({ root, wait, shapes: null, pictures: null }); AHEAD.roots++; } }
/** It's going (before its shapes are freed: one sent after that would stay on the card for good). */
export function stopAhead(root) { const i = queue.findIndex(q => q.root === root); if (i >= 0) { queue.splice(i, 1); empty(); } }

function look(q) {
    q.shapes = []; const pics = new Set();
    q.root.traverse(o => {
        if (!(o.isMesh || o.isPoints || o.isLine) || !o.geometry || !o.material) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) for (const k in m) { const x = m[k]; if (x && x.isTexture && !x.isRenderTargetTexture) pics.add(x); }
        // (people and batches bring a shader of their own kind; a morph a picture)
        if (!o.isSkinnedMesh && !o.isBatchedMesh && !o.morphTargetInfluences && !o.geometry.isInstancedBufferGeometry && o.geometry.attributes.position) q.shapes.push(o);
    });
    q.pictures = [...pics];
}
const ready = x => x.version > 0 && x.image && x.image.complete !== false && ctx.renderer.properties.get(x).__version !== x.version;
function picture(x) {
    const i = x.image, b = x.isCompressedTexture ? x.mipmaps.reduce((n, m) => n + m.data.byteLength, 0) : (i.width || 1) * (i.height || 1) * 4 * (x.generateMipmaps ? 1.33 : 1);
    ctx.renderer.initTexture(x); AHEAD.pictures++; return b;
}
function draw(some) {
    const r = ctx.renderer, info = r.info.render, sm = r.shadowMap;
    if (!stage) { stage = new THREE.Scene(); stage.matrixWorldAutoUpdate = false; stage.overrideMaterial = new THREE.MeshBasicMaterial({ name: "Ahead", depthTest: false, depthWrite: false }); cam = new THREE.PerspectiveCamera(); rt = new THREE.WebGLRenderTarget(1, 1); }
    const was = r.getRenderTarget(), auto = sm.autoUpdate, need = sm.needsUpdate, n = [info.calls, info.triangles, info.points, info.lines];
    const keep = some.map(o => { const g = o.geometry.drawRange, k = [o.visible, o.frustumCulled, o.layers.mask, g.start, g.count, Object.prototype.hasOwnProperty.call(o, "onBeforeRender") ? o.onBeforeRender : null, Object.prototype.hasOwnProperty.call(o, "onAfterRender") ? o.onAfterRender : null, o.children];
        o.visible = true; o.frustumCulled = false; o.layers.mask = 1; o.children = NONE; o.geometry.setDrawRange(0, 3); if (k[5]) o.onBeforeRender = nothing; if (k[6]) o.onAfterRender = nothing; return k; });
    stage.children = some;          // (not add(): each stays where it is, a town that isn't up yet too)
    try { sm.autoUpdate = sm.needsUpdate = false; r.setRenderTarget(rt); ctx.rawRender(stage, cam); }
    catch (e) { console.warn("[ahead]", e); }
    finally {
        stage.children = []; r.setRenderTarget(was); sm.autoUpdate = auto; sm.needsUpdate = need; [info.calls, info.triangles, info.points, info.lines] = n;
        for (let i = some.length - 1; i >= 0; i--) { const o = some[i], k = keep[i]; o.visible = k[0]; o.frustumCulled = k[1]; o.layers.mask = k[2]; o.geometry.setDrawRange(k[3], k[4]); if (k[5]) o.onBeforeRender = k[5]; if (k[6]) o.onAfterRender = k[6]; o.children = k[7]; }
    }
}
const NONE = [];
/** three's list of what it drew last keeps the last things drawn: a town for good. */
function empty() { if (stage) draw([]); }

function tick() {
    if (!queue.length || !ctx.renderer || !ctx.rawRender || ctx.skipping) return;
    const q = queue[0]; if (q.wait && q.wait()) return;
    const t = performance.now(); let b = 0;
    if (!q.shapes) look(q);
    while (q.pictures.length && b < BYTES) { const x = q.pictures.pop(); if (ready(x)) b += picture(x); }
    const some = [];
    while (!q.pictures.length && q.shapes.length && b < BYTES && some.length < 60) {
        const o = q.shapes.pop(), g = o.geometry; let n = 0;
        if (!sent.has(g)) { sent.add(g); for (const k in g.attributes) n += size(g.attributes[k]); n += size(g.index); }
        if (o.isInstancedMesh && !sent.has(o)) { sent.add(o); n += size(o.instanceMatrix) + size(o.instanceColor); }
        if (n) { b += n; some.push(o); }
    }
    if (some.length) { draw(some); AHEAD.shapes += some.length; }
    AHEAD.mb += b / 1048576; AHEAD.frames++; AHEAD.worst = Math.max(AHEAD.worst, performance.now() - t);
    if (!q.pictures.length && !q.shapes.length) { queue.shift(); empty(); }
}
hook("prerender", tick);
hook("prerenderView", tick);
export const aheadLeft = () => queue.length;
