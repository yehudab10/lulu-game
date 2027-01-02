// core/ahead.js — A PLACE GOES TO THE GRAPHICS CARD BEFORE SHE IS THERE, A LITTLE A FRAME (ci/ipad-smooth).
//
// A town is built in slices on the way to it, but three.js hands a shape or a picture to the graphics card the first time it DRAWS it: the frame she drove
// in took 60 MB over at once (Midwood: 24 MB of pictures, 36 MB of shapes, 80 ms of the 320 here). sendAhead(root) sends what is under it before that
// and draws each thing once where nobody sees it (core/rehearse.js does the work, this is its queue for the open world).
// The place comes up whole, as before; what isn't sent by then goes at its first draw, as before. ?ahead=0 = off. Test: scripts/tests3d/sendahead.js.
import * as THREE from "three";
import { ctx, hook, emit } from "./ctx.js";
import { Rehearsal, SCREEN, things } from "./rehearse.js";

/** What a moment needs that no list can describe: a feature's own material. `make()` → a mesh with it (features/interiors/worldkit.js asks for its
 *  shader while the title stands there). Into the scene with it, or not: as the feature likes; the material is the one it will use, or one made only for this:
 *  then `mesh.userData.once = [its pictures]`, and all of it goes again (the shader stays: core/kept.js). */
export const NEEDS = { play: [], coney: [] };
export function needs(moment, make) { NEEDS[moment].push(make); emit("ahead:needs", { moment, make }); }          // (a feature may load after the title came up)

const Q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("ahead") : null;
export const AHEAD = { on: Q !== "0", roots: 0, done: 0, worst: 0, draws: 0, textures: 0 };
/** While another picture than the open world's is up (a room, a scene of Story Mode) the place behind it has time, and the frame is that picture's: so many draws in one frame, no more.
 *  (Time alone is no measure for it: on a fast machine a hundred of a town's 300 went into one frame of a scene that has 60 of its own.) OPEN: the open world's own frames; a place is sent in 15 of them instead of 3. */
const ASIDE = 4, OPEN = 20;
const last = { frame: -1, calls: 0, triangles: 0 };
const queue = [];               // { root, job, q }

/** The world as it is drawn, for things that may not stand in it yet. lamps: with these in it as well (a shader is made for a number of them). */
export const worldView = lamps => Object.assign(SCREEN(ctx.scene, () => ctx.camera, true), { lamps });
/** q.draws, for a crowd nobody stands in yet too (count 0: its first member would bring the first draw with it). */
export function* drawAll(q, L, V, all = false) {
    for (const o of L) {
        const it = q.draws([o], V, all);
        for (;;) {
            const none = o.isInstancedMesh && !o.count, own = none && Object.getOwnPropertyDescriptor(o, "onBeforeRender"); let r;
            if (none) { o.count = 1; o.onBeforeRender = () => { }; }          // (town/nearcars.js empties itself there)
            try { r = it.next(); } finally { if (none) { o.count = 0; if (own) Object.defineProperty(o, "onBeforeRender", own); else delete o.onBeforeRender; } }
            if (r.done) break; yield r.value;
        }
    }
}
/** The sun's own look at it, which makes the shadows. */
const sunView = (scene = ctx.scene, cam = ctx.camera, lamps) => ({ scene, lamps, cam: () => cam, loose: true, target: () => ({ type: THREE.UnsignedByteType, samples: 0 }), under: fn => { const f = scene.fog; scene.fog = null; try { fn(); } finally { scene.fog = f; } } });
/** The shadows of these: a face with its many looks has a shader of its own there too. */
export function* shadowsOf(q, L, scene, cam, lamps) {
    if (!ctx.renderer.shadowMap.enabled) return; const M = [], V = sunView(scene, cam, lamps);
    try { const S = L.filter(o => o.isMesh && o.castShadow).map(o => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.BackSide }), c = new o.constructor(o.geometry, m); M.push(m); if (o.skeleton) { c.bindMode = o.bindMode; c.bind(o.skeleton, o.bindMatrix); } return c; }); yield* q.shaders(S, V); yield* q.draws(S, V); } finally { for (const m of M) m.dispose(); }
}
/** What the sun's pass draws with (core/warm.js › warmShadows has built them), drawn once: things, crowds, baked shadows, Lulu. */
export function* shadowDraws(q, scene, cam, lamps) {
    if (!ctx.renderer.shadowMap.enabled) return;
    const V = sunView(scene, cam, lamps);
    for (const side of [THREE.BackSide, THREE.DoubleSide]) {
        const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side }), g = new THREE.BufferGeometry(), at = (n, k, C = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new C(3 * k), k)); at("position", 3);
        const crowd = new THREE.InstancedMesh(g, m, 1), many = new THREE.BatchedMesh(1, 3, 0, m); many.addInstance(many.addGeometry(g)); const dyed = new THREE.InstancedMesh(g, m, 1); dyed.setColorAt(0, new THREE.Color()); const L = [new THREE.Mesh(g, m), crowd, dyed, many]; let bones = null;
        if (side === THREE.BackSide) { const b = g.clone(), s = new THREE.SkinnedMesh(b, m), bone = new THREE.Bone(); b.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint16Array(12), 4)); b.setAttribute("skinWeight", new THREE.BufferAttribute(new Float32Array(12), 4)); s.add(bone); s.bind(bones = new THREE.Skeleton([bone])); L.push(s); }
        try { yield* q.draws(L, V); } finally { for (const o of L) if (o.geometry !== many.geometry) o.geometry.dispose(); m.dispose(); crowd.dispose(); dyed.dispose(); many.dispose(); if (bones) bones.dispose(); }
    }
}
/** One of each shader under `root`, seen or not (of those with a shape to draw); `had`: which have had their turn already. */
export function oneOfEach(root, had = new Set()) {
    const P = ctx.renderer.properties, L = things([root]).filter(o => { const g = o.geometry; return g && g.attributes.position && g.attributes.position.count > 2 && g.drawRange.count > 2 && (!g.index || g.index.count > 2); });
    return L.filter(o => { const p = P.get(Array.isArray(o.material) ? o.material[0] : o.material).currentProgram; if (!p) return false; const k = p.id + (o.isInstancedMesh ? "i" : "") + (o.isSkinnedMesh ? "s" : ""); return !had.has(k) && !!had.add(k); });
}
/** A job of one's own in the queue (a generator for core/rehearse.js); `first`: before the places ("now": before the one that's being done, too; that one goes on afterwards). → its key, for stopAhead. */
export function rehearse(key, job, first = false) { if (AHEAD.on && !queue.some(e => e.root === key)) { const e = { root: key, job, q: null }; first === "now" || first && queue.length && !queue[0].q ? queue.unshift(e) : queue.push(e); AHEAD.roots++; } return key; }
/** Send everything under `root` (in the scene or not yet) from now on. `wait()` true = not now (its pictures are still being made). */
export function sendAhead(root, wait = null) {
    if (root) rehearse(root, function* (q) { while (wait && wait()) yield "frame"; const V = worldView(), L = things([root]); yield* q.shaders(L, V); yield* q.textures(L); yield* drawAll(q, L, V, true); });
}
/** It's going (call it before its shapes are freed: one sent after that would stay on the card for good). */
export function stopAhead(root) { const i = queue.findIndex(e => e.root === root); if (i >= 0) { const [e] = queue.splice(i, 1); if (e.q) e.q.end(); } }
export const aheadLeft = () => queue.length;

function tick() {
    if (!queue.length || !ctx.renderer || !ctx.rawRender || !ctx.scene || ctx.skipping) return;
    // (the draws counted are one frame's: where several frames go by without a picture of their own — the tests' clock draws every sixth — theirs would all be added to the last picture's)
    const I = ctx.renderer.info.render; if (I.frame === last.frame) { I.calls = last.calls; I.triangles = last.triangles; } last.calls = I.calls; last.triangles = I.triangles;
    const e = queue[0]; if (!e.q) e.q = new Rehearsal(e.job);
    e.q.most = ctx.view ? ASIDE : OPEN; e.q.tick(); const c = e.q.count; AHEAD.worst = Math.max(AHEAD.worst, c.worst); last.frame = I.frame;
    if (e.q.done) { queue.shift(); AHEAD.done++; AHEAD.draws += c.draws; AHEAD.textures += c.textures; if (!queue.length) emit("ahead:idle", { last: e.root }); }
}
hook("prerender", tick);
hook("prerenderView", tick);
