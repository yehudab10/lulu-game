// core/curtain.js — BEHIND A CLOSED CURTAIN THE BROWSER KEEPS BREATHING (ci/story-first).
//
// A scene that comes up out of the black was built, had its shaders made, its pictures and shapes sent and was drawn for the first time in ONE frame:
// 2–4 s on a tablet in which nothing at all went on, not even the sound's own timers. The black covers the whole picture anyway, so:
//   still()    the game stands still from now on (ctx.hold: no game time, no step, no draw: exactly what a frame that takes seconds does, and no clock notices).
//              → { breath(), go() }: `await breath()` between two heavy things, go() at the end
//   shut()     it's all black: nothing is drawn until behind() or open()
//   drop()     whoever it was being done for has gone: enough, the game goes on at once (a new scene brings its own)
//   behind()   the scene is complete: its next frame is got ready as ever and not drawn; then the game stands still while everything in view goes to the
//              graphics card a few ms at a time (core/rehearse.js); then it goes on, and the first picture is an ordinary one
// Nobody waits longer than before: the same work, and the shaders are built side by side. Never longer than MAX; what isn't there by then is made at its first draw.
// Who uses it: Story Mode, whose every scene comes up through features/fivemin/stage.js › fade. ?curtain=0 = off; the tests' fast clock has it only with ?curtain=1.
// Test: scripts/tests3d/storyfirst.js.
import { ctx, hook } from "./ctx.js";
import { TC } from "./testclock.js";
import { veil, warmRest } from "./warm.js";
import { Rehearsal, SCREEN, things } from "./rehearse.js";
import { shadowsOf, shadowDraws } from "./ahead.js";
import * as THREE from "three";

const Q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("curtain") : null, MAX = 6000, now = () => performance.now();
export const CURTAIN = { on: Q !== "0" && (!TC.on || Q === "1"), times: 0, frames: 0, worst: 0, ms: 0, late: 0, log: [] };
const frame = () => new Promise(r => { let did = 0; const go = () => { if (!did++) r(); }; requestAnimationFrame(go); setTimeout(go, 120); });      // (a page in the background draws no frames)
const usable = () => CURTAIN.on && !ctx.skipping && !!ctx.rawRender && !!ctx.renderer;
let armed = false, closed = false, mine = 0, busy = 0;      // (busy: the one that's being got ready behind it right now)
const stop = () => { if (ctx.hold) return false; ctx.hold = mine = { curtain: 1 }; return true; }, free = () => { if (mine && ctx.hold === mine) ctx.hold = null; mine = 0; };
/** The game stands still until go(). Somebody else has stopped it already (an ad), or it's off: then everything goes on at once, as ever. */
export function still() {
    if (!usable() || !stop()) return { breath: null, go() { } }; const me = mine;
    return { breath: () => frame(), go() { if (mine === me) free(); } };
}
/** It's all black now, and for a while: what nobody sees isn't drawn (between two scenes the street was, for a frame or two, with a lamp gone and every shader anew for it). Until behind() or open(). */
export function shut() { if (usable()) closed = true; }
/** From the next frame on: not drawn before it's all there. (Only while nobody can see the picture!) */
export function behind() { if (usable()) armed = true; }
/** It's being seen again, or it has gone: nothing to wait for. */
export function open() { closed = false; drop(); }
export function drop() { armed = false; if (busy && mine === busy) free(); busy = 0; }
/** What it's doing (the tests ask): still · armed · work · shut · "" */
export const doing = () => (busy ? "work" : mine ? "still" : armed ? "armed" : closed ? "shut" : "");
export const waiting = () => armed || !!mine;
veil(() => armed || closed);

// ── what's in view, onto the card ──
let HAD = new Set(), SENT = new WeakSet(); if (typeof document !== "undefined") document.addEventListener("webglcontextrestored", () => { HAD = new Set(); SENT = new WeakSet(); }, true);
/** A big shape goes over by itself, not with all the others in the first picture. */
const BIG = 524288, big = o => { const g = o.geometry; if (SENT.has(g)) return false; SENT.add(g); let n = g.index ? g.index.array.byteLength : 0; for (const k in g.attributes) { const a = g.attributes[k]; n += (a.array || a.data && a.data.array || { byteLength: 0 }).byteLength; } return n > BIG; };
const S = new THREE.Sphere(), F = new THREE.Frustum(), M = new THREE.Matrix4();
/** What a driver finishes at a shader's first draw: the shader, how it's mixed in, what kind of shape. One of each is enough; a small shape goes over with the first picture, and that's still under the black. */
const kinds = o => (Array.isArray(o.material) ? o.material : [o.material]).map(m => { const p = m && ctx.renderer.properties.get(m).currentProgram; return p ? [p.id, m.side, m.transparent, m.blending, m.depthWrite, m.depthTest, m.polygonOffset, o.geometry.index ? 1 : 0, o.isPoints ? "p" : o.isLine ? "l" : ""].join() : ""; });
function inView(scene, cam) {
    cam.updateMatrixWorld(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const L = [], walk = o => { if (!o.visible) return; if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material && o.layers.test(cam.layers) && !(o.isInstancedMesh && !o.count) && seen(o)) L.push(o); for (const c of o.children) walk(c); };
    const seen = o => { if (!o.frustumCulled || o.isSprite) return true; try { if (o.boundingSphere !== undefined) { if (o.boundingSphere === null) o.computeBoundingSphere(); S.copy(o.boundingSphere); } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); S.copy(o.geometry.boundingSphere); } return F.intersectsSphere(S.applyMatrix4(o.matrixWorld)); } catch (e) { return true; } };
    walk(scene); return L;
}
function* send(q) {
    const v = ctx.view, scene = v ? v.scene : ctx.scene, cam = v ? v.camera : ctx.camera; if (!scene || !cam) return;
    cam.updateMatrixWorld(); if (scene.userData.steady) scene.userData.steady.look(cam);          // (a set that keeps its number of lamps the same: fivemin/steady.js. A lamp hung up since is found first, or every shader would be made for one too many)
    const V = SCREEN(scene, () => cam), L = inView(scene, cam); yield "frame"; yield* q.shaders(L, V);
    yield* q.textures(L, V); const fresh = L.filter(o => { let n = 0; if (o.geometry) for (const k of kinds(o)) if (k && !HAD.has(k)) { HAD.add(k); n++; } return n || o.geometry && big(o); }); yield* q.draws(fresh, V, true);
    if (q.count.shaders) { yield* shadowsOf(q, L.filter(o => o.isSkinnedMesh), scene, cam); yield* shadowDraws(q, scene, cam); }          // (another number of lamps: then the shadows' shaders are new as well)
    yield* warmRest(ctx.renderer);
}
/** What has been asked for is done by the graphics card beside the game, until somebody puts it a question: that one then waits for all of it (2.7 s in one frame here). So it gets
 *  no more than two parts ahead, and the last one is done before the first picture. */
const mark = gl => { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); return s; }, passed = (gl, s) => gl.isContextLost() || gl.getSyncParameter(s, gl.SYNC_STATUS) === gl.SIGNALED;
async function work() {
    const me = busy = mine, gone = () => mine !== me || gl.isContextLost(), t0 = now(), q = new Rehearsal(send), log = { frames: 0, worst: 0, shaders: 0, draws: 0, ms: 0 }; q.blind = true; q.most = 4; /* (a dozen first draws in one part were up to two seconds for the graphics card: the picture behind it waited that long) */ const gl = ctx.renderer.getContext(), M = [], behindBy = async n => { while (M.length && passed(gl, M[0])) gl.deleteSync(M.shift()); while (M.length > n && now() - t0 < MAX && !gone()) { await frame(); while (M.length && passed(gl, M[0])) gl.deleteSync(M.shift()); } };
    try { while (!q.done) { const t = now(); if (gone()) { log.left = true; q.end(); break; } if (t - t0 > MAX) { CURTAIN.late++; q.end(); break; } q.tick(); log.frames++; log.worst = Math.max(log.worst, now() - t); M.push(mark(gl)); await behindBy(1); if (!q.done) await frame(); } await behindBy(0); }
    catch (e) { console.error("[curtain]", e); }
    finally { for (const s of M) gl.deleteSync(s); if (mine === me) free(); if (busy === me) busy = 0; log.shaders = q.count.shaders; log.draws = q.count.draws; log.ms = Math.round(now() - t0); log.worst = Math.round(log.worst); CURTAIN.times++; CURTAIN.frames += log.frames; CURTAIN.ms += log.ms; CURTAIN.worst = Math.max(CURTAIN.worst, log.worst); CURTAIN.log.push(log); if (CURTAIN.log.length > 60) CURTAIN.log.shift(); }
}
/** (after everybody who gets the frame ready) */
const ready = () => { if (!armed || ctx.view && ctx.view.hold) return; armed = closed = false; if (stop()) work(); };
hook("prerender", ready, -1e6); hook("prerenderView", ready, -1e6);      // (the highest number comes first)
