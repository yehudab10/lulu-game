// 🔥 Shaders compiled BEFORE first sight (ci/perf-nolag, 2026-12-18).
//
// The #1 hitch on every device was the first frame of a new place: three.js builds a shader program the first time it
// DRAWS a material it hasn't seen with these lights / this fog, and the frame then waits for the GPU to finish compiling
// it — ▶ PLAY → home waited ~0.7 s on 18 programs, a room ~0.5 s, a town ~0.3 s (scripts/perfroute.js, unthrottled).
// Same picture, same programs — only WHEN they compile changes:
//
//   • every object added to a game scene (the world, or a set from core/sets.js — both carry userData.warm) is compiled
//     at the next frame's start, before anything is drawn: things added while hidden, or ahead of being seen, are ready
//     by their first draw; things added and drawn in the same frame are at least all sent to the GPU together (it builds
//     them side by side) instead of one by one, each waited for in turn.
//   • a root built OFF the scene for a known scene (`root.userData.warmIn = scene`: a town built in slices) is compiled
//     against that scene while it is still being built — frames before it is put up.
//   • a root added to something not (yet) in a game scene waits (re-checked a few times a second) until it is.
//
// Never draws anything, never changes a material or a program's key: it calls three's own renderer.compile() — the
// same getProgram() the first draw would have called — on just the new meshes. The browser compiles in the background
// (KHR_parallel_shader_compile); without it the work is the same as before, done a frame earlier. `?warm=0` turns it off
// (an A / B for the perf route). Numbers: 3d/ARCHITECTURE.md › Graphics & performance › Shaders before first sight.
import * as THREE from "three";
import { ctx } from "./ctx.js";
import { NEWP, holdShaders } from "./kept.js";

const OFF = typeof location !== "undefined" && /[?&]warm=0\b/.test(location.search);
const fresh = [];               // objects added since the last pass
let wait = [];                  // [object, frame it was added] — not in a game scene yet
const waiting = new WeakSet();  // (…once each)
let seen = new WeakMap();       // material → Set of "<scene id>:<kind>" it has been compiled for
const stats = { passes: 0, compiled: 0, meshes: 0, ms: 0, waiting: 0, finished: 0, finishMs: 0, heldFrames: 0, heldMs: 0, heldLeft: 0 };
const WAIT_FRAMES = 1800;
const LOG = typeof window !== "undefined" && window.__warmLog ? window.__warmLog : null;     // (the perf route's diagnostics)       // (a root still off-scene after a minute is forgotten: it gets compiled when it's drawn, as before)

/** Called once at boot (app.js). */
export function installWarm() {
    if (OFF || THREE.Object3D.prototype.__warm) return;
    const add = THREE.Object3D.prototype.add;
    THREE.Object3D.prototype.add = function (object) {
        const r = add.apply(this, arguments);
        if (arguments.length === 1 && object && object !== this && object.isObject3D) fresh.push(object);
        return r;
    };
    THREE.Object3D.prototype.__warm = true;
}

const kind = o => (o.isInstancedMesh ? "i" : "") + (o.isSkinnedMesh ? "s" : "") + (o.isBatchedMesh ? "b" : "") + (o.morphTargetInfluences ? "m" : "") + (o.isPoints ? "p" : o.isLine ? "l" : o.isSprite ? "r" : "");
function targetOf(o) {
    let a = o, last = o;
    // (a room already closed — its scene marked disposed by core/sets.js — is never drawn again: nothing to compile for it)
    for (; a; a = a.parent) { if (a.isScene) return a.userData.warm && !a.userData.disposed ? a : null; if (a.userData && a.userData.warmIn) return a.userData.warmIn;
        // (inside a group that is waiting already: that group's compile covers it — one entry per off-scene tree, not
        //  one per part: a town's ~4,700 parts were re-checked a few times a second; false = nothing to do here)
        if (a !== o && waiting.has(a)) return false;
        last = a; }
    return last && last.userData && last.userData.warmIn ? last.userData.warmIn : undefined;     // (undefined = off-scene: wait)
}

// one compile per scene per pass, over a duck-typed root that lists just the meshes that need it (renderer.compile
// collects the scene's lights from `targetScene` and the root's own via root.traverseVisible — none here, so a light
// inside a new group is never counted twice)
const byScene = new Map();
let firstSight = null;
/** fn(mesh, scene): called once for whatever is new in a scene, before its shaders are compiled and before it is first drawn — for what a
 *  material must have from its first picture on (core/gfx.js: a car's reflections). */
export function atFirstSight(fn) { firstSight = fn; }
function collect(o, sc) {
    o.traverse(x => {
        if (!(x.isMesh || x.isPoints || x.isLine || x.isSprite) || !x.material || (x.material.userData && x.material.userData.shadowOnly)) return;      // (shadowOnly: drawn with the shadow map's own material, never with this one)
        if (firstSight) firstSight(x, sc);
        const k = sc.id + ":" + kind(x);
        let need = false;
        for (const m of Array.isArray(x.material) ? x.material : [x.material]) {
            if (!m) continue;
            let s = seen.get(m);
            if (s && s.has(k)) continue;
            if (!s) seen.set(m, s = new Set());
            s.add(k);
            need = true;
        }
        if (!need) return;
        let L = byScene.get(sc);
        if (!L) byScene.set(sc, L = []);
        L.push(x);
    });
}

/** The start of a frame's draw (app.js present): compile what's new. */
export function warmPass(renderer) {
    if (OFF || (!fresh.length && !wait.length && !byScene.size)) return;
    const t0 = performance.now(), F = ctx.frames || 0;
    if (fresh.length) {
        for (const o of fresh) {
            const sc = targetOf(o);
            if (sc) collect(o, sc);
            else if (sc === undefined && !waiting.has(o)) { waiting.add(o); wait.push([o, F]); }
        }
        fresh.length = 0;
    }
    if (wait.length && F % 8 === 0) {
        const keep = [];
        for (const e of wait) {
            const sc = targetOf(e[0]);
            if (sc) collect(e[0], sc);
            if (sc === undefined && F - e[1] < WAIT_FRAMES) keep.push(e); else waiting.delete(e[0]);
        }
        wait = keep;
    }
    stats.waiting = wait.length;
    if (!byScene.size || closed && closed()) return;          // (nobody sees the picture: warmRest asks for them one at a time)
    const n0 = renderer.info.programs ? renderer.info.programs.length : 0;
    for (const [sc, list] of byScene) {
        const cam = ctx.view && ctx.view.scene === sc && ctx.view.camera ? ctx.view.camera : ctx.camera;
        const root = { traverse(cb) { for (const x of list) cb(x); }, traverseVisible() { } };
        stats.meshes += list.length;
        const k0 = renderer.info.programs ? renderer.info.programs.length : 0;
        try { renderer.compile(root, cam, sc); } catch (e) { /* best effort: the first draw compiles it, as before */ }
        if (LOG && renderer.info.programs && renderer.info.programs.length > k0) LOG.push({ f: ctx.frames, scene: sc === ctx.scene ? "world" : "set", n: renderer.info.programs.length - k0,
            what: list.map(x => { const p = []; for (let a = x; a && p.length < 3; a = a.parent) if (a.name) p.push(a.name); return p.reverse().join("/") || x.type; }).slice(0, 40) });
    }
    byScene.clear();
    stats.passes++;
    stats.compiled += (renderer.info.programs ? renderer.info.programs.length : 0) - n0;
    stats.ms += performance.now() - t0;
}

// ── 2. FIRST USE, AHEAD OF TIME (ci/polish-engine). three asks the driver four things about a program the first time it draws with it
// (did it build? what are its uniforms, its attributes?) and each answer waits for everything the chip still has to do: a frame that shows
// ten new things stood still ten times, even when the shaders had long been built. So the questions are put as soon as the driver says
// "built" (that question never waits), between two frames, a few ms at a time; the first draw then has nothing left to ask.
/** What the last pass found and hasn't asked for, a little at a time (core/curtain.js). */
export function* warmRest(renderer) {
    for (const [sc, list] of byScene) { const cam = ctx.view && ctx.view.scene === sc && ctx.view.camera ? ctx.view.camera : ctx.camera; stats.meshes += list.length;
        while (list.length) { const o = list.pop(); try { renderer.compile({ traverse(cb) { cb(o); }, traverseVisible() { } }, cam, sc); } catch (e) { /* (its first draw compiles it) */ } yield; } byScene.delete(sc); }
}
const FINISH = !(typeof location !== "undefined" && /[?&]finish=0\b/.test(location.search)), BUDGET = 4;
let open = [];
// (the graphics were taken away and came back: what was built went with them, and a question about a program that is gone is never answered)
if (typeof document !== "undefined") document.addEventListener("webglcontextrestored", () => { open = []; NEWP.length = 0; seen = new WeakMap(); hold = null; }, true);
/** Players' pages don't read the driver's log (app.js), but a shader that didn't build must not pass in silence. (free: the answer came with the uniforms) */
function linked(renderer, p) {
    const gl = renderer.getContext();
    if (gl.getProgramParameter(p.program, gl.LINK_STATUS) === false && !gl.isContextLost()) console.error("[shader] " + (p.name || p.type) + " didn't build: " + (gl.getProgramInfoLog(p.program) || "").slice(0, 300));
}
function finish(renderer) {
    if (NEWP.length) { open.push(...NEWP); NEWP.length = 0; }
    if (!open.length) return;
    const t0 = performance.now(), left = []; let done = 0;
    for (const p of open) {
        if (!p.program) continue;                                              // (gone already)
        if (done && performance.now() - t0 > BUDGET) { left.push(p); continue; }
        try { if (!p.isReady()) { left.push(p); continue; } p.getUniforms(); p.getAttributes(); done++; stats.finished++; if (!renderer.debug.checkShaderErrors) linked(renderer, p); } catch (e) { /* a lost context: its first draw will say */ }
    }
    stats.finishMs += performance.now() - t0; open = left;
}

// ── 3. THE PICTURE STANDS, THE GAME DOESN'T. Where the whole picture changes at once under something that is up anyway (a race's countdown),
// the last picture stays until the new one's shaders are built: the clock counts, the wheel turns, her friends hear from her, instead of a page frozen
// inside its first draw. Never longer than asked for.
let hold = null;
/** Keep the last picture until every shader asked for is built, at most `ms`. */
export function holdPicture(ms) { if (FINISH && !OFF && ms > 0) hold = { until: performance.now() + ms, from: performance.now(), clear: 0 }; }
export const pictureHeld = () => !!hold;
/** The canvas has to change its shape: the next frame is drawn, whatever isn't built yet. */
export function dropPicture() { hold = null; }
/** fn() true = nobody can see the picture, and what's in it isn't on the card yet (core/curtain.js): the frame is got ready and not drawn. */
let closed = null;
export function veil(fn) { closed = fn; }
/** The start of a frame's draw, after warmPass: may it be drawn? */
export function mayDraw(renderer) {
    if (FINISH) finish(renderer);
    if (closed && closed()) return false;
    if (!hold) return true;
    // (two clear looks in a row: the frame's own new things have just been asked for)
    hold.clear = open.length || NEWP.length ? 0 : hold.clear + 1;
    if (hold.clear < 2 && performance.now() < hold.until) { stats.heldFrames++; return false; }
    stats.heldMs = Math.round(performance.now() - hold.from); stats.heldLeft = open.length; hold = null; return true;
}
// ── 4. THE NEXT GRAPHICS LEVEL, WHILE THIS ONE IS STILL SHOWN (owner 2026-12-27: "once he got in the car the game froze for a few seconds about 2-3
// times, then it ran smoothly"). AUTO starts a computer on HIGH and steps down when the frame rate asks for it; every shader is made for the target it draws
// into and for shadows or none, so each step made ~57 of them again INSIDE one frame (HIGH → MEDIUM 9 s, MEDIUM → LOW 7 s here). Now they are asked for
// a few ms a frame under the coming level's conditions, the picture goes on in the old one, and the step is taken when they are built.
let next = null;
/** Once a frame while a step waits: true = take it now. `under(fn)` runs fn under the coming level's conditions; `max` ms at the longest. */
export function nextLevelReady(renderer, scenes, under, max = 40000) {
    if (OFF || !FINISH) return true;
    const now = performance.now();
    if (!next) next = { from: now, done: new WeakMap(), list: [], look: 0, clear: 0, n: 0 };
    const N = next; N.n++;
    if (now - N.from > max) { endNext(); return true; }
    if (!N.list.length && now >= N.look) {
        N.look = now + 250;          // (what came into the world meanwhile, too)
        for (const sc of new Set(scenes)) sc && sc.traverse(x => {
            if (!(x.isMesh || x.isPoints || x.isLine || x.isSprite) || !x.material || (x.material.userData && x.material.userData.shadowOnly)) return;
            const k = sc.id + ":" + kind(x) + (x.receiveShadow ? "r" : ""); let need = false;
            for (const m of Array.isArray(x.material) ? x.material : [x.material]) { if (!m) continue; let s = N.done.get(m); if (!s) N.done.set(m, s = new Set()); if (!s.has(k)) { s.add(k); need = true; } }
            if (need) N.list.push([x, sc]);
        });
        if (N.list.length) N.clear = 0;
    }
    const t0 = performance.now();
    while (N.list.length && performance.now() - t0 < BUDGET) {
        const sc = N.list[N.list.length - 1][1], some = []; while (some.length < 4 && N.list.length && N.list[N.list.length - 1][1] === sc) some.push(N.list.pop()[0]);
        const cam = ctx.view && ctx.view.scene === sc && ctx.view.camera ? ctx.view.camera : ctx.camera;
        const root = { traverse(cb) { some.forEach(cb); }, traverseVisible() { } };
        // (the picture still shown keeps its own shaders: three asks again at the next draw, since the colors (HIGH) or the number of lights (the headlight, MEDIUM) were others — test gfxstep)
        try { under(() => renderer.compile(root, cam, sc)); } catch (e) { /* best effort: made at the step, as before */ }
    }
    holdShaders(renderer);
    // (three clear frames: asked for, built, and their first questions put — finish(), at the start of every draw)
    N.clear = N.list.length || open.length || NEWP.length ? 0 : N.clear + 1;
    if (N.clear < 3 || !rehearse(renderer, N, under)) return false;
    endNext(); return true;
}
/** …and each of them drawn ONCE, three a frame, into a picture of 4 × 4 pixels nobody sees: the graphics card does a part of its work only at a shader's
 *  first real draw (5 s of the first step here, with every shader long built). What is in view of nobody (hidden) isn't drawn. */
const STAGE = 30;          // (a layer of its own: only the three things and the lights)
function rehearse(renderer, N, under) {
    const sc = (ctx.view && ctx.view.scene) || ctx.scene, cam = (ctx.view && ctx.view.camera) || ctx.camera;
    if (N.stage !== sc) {
        N.stage = sc; N.parts = []; N.shown = new Set(); N.lights = [];
        sc.traverseVisible(x => { if (x.isLight) N.lights.push(x); else if ((x.isMesh || x.isPoints || x.isLine || x.isSprite) && x.material && x.geometry && !(x.isInstancedMesh && !x.count)) N.parts.push(x); });
    }
    if (!N.parts.length) return true;
    const some = [];
    under(() => {
        while (some.length < 3 && N.parts.length) {
            const x = N.parts.pop(); let on = !!x.parent, fresh = false; if (!on) continue;
            for (const m of Array.isArray(x.material) ? x.material : [x.material]) { if (!m || (m.userData && m.userData.shadowOnly)) continue;
                const k = [m.type, m.name, kind(x), x.receiveShadow, m.side, m.transparent, m.blending, m.depthWrite, m.depthTest, !!m.map, !!m.normalMap, !!m.envMap, m.vertexColors, m.alphaTest > 0, m.toneMapped, m.fog, m.customProgramCacheKey(), Object.keys(x.geometry.attributes).join()].join("|");
                if (!N.shown.has(k)) { N.shown.add(k); fresh = true; } }
            if (fresh) some.push(x);
        }
        if (!some.length) return;
        const was = some.map(x => [x.layers.mask, x.frustumCulled]), lit = N.lights.map(l => l.layers.mask), mask = cam.layers.mask, auto = sc.matrixWorldAutoUpdate;
        for (const x of some) { x.layers.enable(STAGE); x.frustumCulled = false; } for (const l of N.lights) l.layers.enable(STAGE);
        cam.layers.set(STAGE); sc.matrixWorldAutoUpdate = false;
        try { ctx.rawRender(sc, cam); } catch (e) { /* best effort */ }
        finally { sc.matrixWorldAutoUpdate = auto; cam.layers.mask = mask; some.forEach((x, i) => { x.layers.mask = was[i][0]; x.frustumCulled = was[i][1]; }); N.lights.forEach((l, i) => { l.layers.mask = lit[i]; }); }
    });
    stats.rehearsed = (stats.rehearsed || 0) + some.length;
    return !N.parts.length;
}
function endNext() { stats.stepMs = Math.round(performance.now() - next.from); stats.stepFrames = next.n; next = null; seen = new WeakMap(); }       // (seen: what is hidden or in a kept room is asked for again under the new level)

/** The shadow map's own shaders (three makes them inside its first shadow pass, one after the other, each waited for): asked for with the rest.
 *  What casts one here: single things, crowds (instanced), the cars' and people's baked shadows (batched), Lulu (skinned). */
export function warmShadows(renderer) {
    if (OFF || !renderer.shadowMap.enabled || !ctx.scene) return;
    const g = new THREE.BufferGeometry(), all = [], mats = [], old = renderer.getRenderTarget(), fog = ctx.scene.fog, rt = new THREE.WebGLRenderTarget(1, 1);
    for (const side of [THREE.BackSide, THREE.DoubleSide]) {          // (a front face casts with its back: WebGLShadowMap › shadowSide)
        const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side }); mats.push(m);
        for (const as of [{}, { isInstancedMesh: true, instanceColor: null, morphTexture: null }, { isBatchedMesh: true, _colorsTexture: null }, side === THREE.BackSide && { isSkinnedMesh: true }]) if (as) all.push(Object.assign(new THREE.Mesh(g, m), as));
    }
    try { ctx.scene.fog = null; renderer.setRenderTarget(rt); renderer.compile({ traverse(cb) { all.forEach(cb); }, traverseVisible() { } }, ctx.camera, ctx.scene); } catch (e) { /* best effort: made at the first shadow, as before */ }
    ctx.scene.fog = fog; renderer.setRenderTarget(old); holdShaders(renderer);              // (no fog in a shadow · held now: they outlive these two materials)
    for (const m of mats) m.dispose(); rt.dispose();
}
/** Under the loading screen (no frame loop yet): every shader asked for so far is built; at most `ms`. (Not finished
 *  here: 60 of them on a slow phone took 2 s more than the title's first picture saved.) */
export async function shadersIn(renderer, ms) {
    if (!FINISH || OFF) return;
    const t0 = performance.now();
    holdShaders(renderer); if (NEWP.length) { open.push(...NEWP); NEWP.length = 0; }
    let mine = open.slice();                       // (what comes in meanwhile, with the next models, waits its own turn)
    for (;;) { mine = mine.filter(p => !p.isReady()); if (!mine.length || performance.now() - t0 > ms) break; await new Promise(r => setTimeout(r, 12)); }
    stats.bootMs = Math.round(performance.now() - t0);
}
if (typeof window !== "undefined") window.addEventListener("resize", () => { hold = null; });      // (a resized canvas is empty: draw it)

/** Tests / the perf route: how much it did. */
export function warmStats() { return Object.assign({ off: OFF }, stats, { open: open.length, finishMs: +stats.finishMs.toFixed(1), ms: +stats.ms.toFixed(1) }); }
