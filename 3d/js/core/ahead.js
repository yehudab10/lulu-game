// core/ahead.js — A PLACE GOES TO THE GRAPHICS CARD BEFORE SHE IS THERE, A LITTLE A FRAME (ci/ipad-smooth).
//
// A town is built in slices on the way to it, but three.js hands a shape or a picture to the graphics card the first time it DRAWS it: the frame she drove
// in took 60 MB over at once (Midwood: 24 MB of pictures, 36 MB of shapes, 80 ms of the 320 here). sendAhead(root) sends what is under it before that
// and draws each thing once where nobody sees it (core/rehearse.js does the work, this is its queue for the open world).
// The place comes up whole, as before; what isn't sent by then goes at its first draw, as before. ?ahead=0 = off. Test: scripts/tests3d/sendahead.js.
import { ctx, hook } from "./ctx.js";
import { Rehearsal, SCREEN, things } from "./rehearse.js";

/** What a moment needs that no list can describe: a feature's own material. `make()` → a mesh with it (features/interiors/worldkit.js asks for its
 *  shader while the title stands there). Into the scene with it, or not: as the feature likes; the material is the one it will use. */
export const NEEDS = { play: [] };
export function needs(moment, make) { NEEDS[moment].push(make); }

const Q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("ahead") : null;
export const AHEAD = { on: Q !== "0", roots: 0, done: 0, worst: 0, draws: 0, textures: 0 };
const queue = [];               // { root, job, q }

/** The world as it is drawn, for things that may not stand in it yet. */
export const worldView = () => SCREEN(ctx.scene, () => ctx.camera, true);
/** A job of one's own in the queue (a generator for core/rehearse.js); `first`: before the places. → its key, for stopAhead. */
export function rehearse(key, job, first = false) { if (AHEAD.on && !queue.some(e => e.root === key)) { const e = { root: key, job, q: null }; first && queue.length && !queue[0].q ? queue.unshift(e) : queue.push(e); AHEAD.roots++; } return key; }
/** Send everything under `root` (in the scene or not yet) from now on. `wait()` true = not now (its pictures are still being made). */
export function sendAhead(root, wait = null) {
    if (root) rehearse(root, function* (q) { while (wait && wait()) yield "frame"; const V = worldView(), L = things([root]); yield* q.shaders(L, V); yield* q.textures(L); yield* q.draws(L, V, true); });
}
/** It's going (call it before its shapes are freed: one sent after that would stay on the card for good). */
export function stopAhead(root) { const i = queue.findIndex(e => e.root === root); if (i >= 0) { const [e] = queue.splice(i, 1); if (e.q) e.q.end(); } }
export const aheadLeft = () => queue.length;

function tick() {
    if (!queue.length || !ctx.renderer || !ctx.rawRender || !ctx.scene || ctx.skipping) return;
    const e = queue[0]; if (!e.q) e.q = new Rehearsal(e.job);
    e.q.tick(); const c = e.q.count; AHEAD.worst = Math.max(AHEAD.worst, c.worst);
    if (e.q.done) { queue.shift(); AHEAD.done++; AHEAD.draws += c.draws; AHEAD.textures += c.textures; }
}
hook("prerender", tick);
hook("prerenderView", tick);
