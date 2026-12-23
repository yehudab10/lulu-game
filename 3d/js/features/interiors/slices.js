// features/interiors/slices.js — 🚪 A ROOM BUILT A LITTLE A FRAME, BEHIND THE DOOR'S SOFT CUT (ci/polish-home, 2026-12-23).
// Walking in was ONE frame: the room built, its camera settled, every shader it needs waited for, every texture and shape sent to
// the graphics card — 230–880 ms at a first visit, 60–300 at a second (scripts/perfdoor.js), and the game stood still for it. Now the
// street's last frame lies over the picture (core/transition.js › freeze, easing toward the door), the room is made under it a few ms a frame:
//   the build's own steps (engine.js › Room.steps, a generator; a heavy room's own build too: sliced(function* (rt) {…}))
//   → its shaders, all asked for at once and linked by the browser beside the game → its textures → its shapes, a batch a frame
//   → and only then its first picture. Same room, same dice, same order; nothing of it is drawn or moves before it is finished.
// ?roomslices=0 = all in the door's frame, as before. The tests' fast clock builds in one go too (a test's frames must not depend on
// how fast the machine is) unless ?roomslices=1. Test: scripts/tests3d/roomslices.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { TC } from "../../core/testclock.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("roomslices");
export const SLICE = {
    on: Q !== "0",
    ms: 9,            // of a frame, at most (one step may run over)
    tris: 9000,       // sent to the graphics card in one go, about
    wait: 2.2,        // s: a graphics driver that takes longer than this for its shaders isn't waited for behind the picture
};
export const slicing = () => SLICE.on && !ctx.skipping && (!TC.on || Q === "1");
const now = () => (window.__luluRealNow ? window.__luluRealNow() : performance.now());

/** A room's build in steps: `build: sliced(function* (rt) { …; yield; … })`. Called the plain way it runs to its end. */
export function sliced(gen) {
    const f = function (rt) { const g = gen.call(this, rt); while (!g.next().done); };
    f.steps = gen;
    return f;
}
/** The same dice from slice to slice: run(fn) = fn() with Math.random seeded, carrying on where the last run stopped. */
export function dice(key) {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return fn => { const orig = Math.random; Math.random = next; try { return fn(); } finally { Math.random = orig; } };
}

/** Run a job's steps. A step's name (what it yields) is timed into `log`; "frame" = no more this frame. ms = Infinity: all of it.
 *  gone(): she isn't here any more. → true when it's done */
export function runSteps(job, log, ms = SLICE.ms, gone = null) {
    const t0 = now(); let t = t0;
    for (;;) {
        const r = job.next(), t1 = now();
        if (log && typeof r.value === "string" && r.value !== "frame") log[r.value] = (log[r.value] || 0) + t1 - t;
        t = t1;
        if (r.done || (gone && gone())) return true;
        if (ms !== Infinity && (r.value === "frame" || t1 - t0 >= ms)) return false;
    }
}

/** What the picture shows while a room is being made: nothing new (app.js › present). */
export const holdView = set => ({ scene: set ? set.scene : EMPTY, camera: set ? set.camera : CAM, hold: true });
const EMPTY = new THREE.Scene(), CAM = new THREE.PerspectiveCamera();

const drawable = o => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material && o.visible;
const things = scene => { const L = [], walk = o => { if (!o.visible) return; if (drawable(o)) L.push(o); for (const c of o.children) walk(c); }; walk(scene); return L; };
const matsOf = list => { const M = new Set(); for (const o of list) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m) M.add(m); return M; };
/** All its shaders at once, as soon as its lamps are up: the browser links them side by side, off the game's thread, while the rest is made. */
export function* askShaders(set) {
    const r = ctx.renderer, list = things(set.scene), was = r.getRenderTarget(), tg = ctx.drawTarget ? ctx.drawTarget() : null;
    for (let i = 0; i < list.length; i += 6) {
        const part = list.slice(i, i + 6), root = { traverse(cb) { part.forEach(cb); }, traverseVisible() { } };
        r.setRenderTarget(tg); try { r.compile(root, set.camera, set.scene); } finally { r.setRenderTarget(was); }
        yield "shaders";
    }
}
/** The graphics card's share: shaders → textures → shapes. Nothing is seen: one pixel of the hidden picture is drawn. */
export function* toCard(set, ready) {
    const r = ctx.renderer, scene = set.scene, cam = set.camera, P = r.properties;
    ready();                                                       // (the people's drawn figures, the bubbles: as before any draw)
    set.view.frame(0); scene.updateMatrixWorld(true);
    yield "ready";
    yield* askShaders(set);                                        // (…and what came since: a wall the camera made see-through)
    const list = things(scene), mats = matsOf(list), tg = ctx.drawTarget ? ctx.drawTarget() : null, was = r.getRenderTarget();
    const progs = new Set(); for (const m of mats) { const q = P.get(m).programs; if (q) for (const p of q.values()) progs.add(p); }
    const t0 = now();
    for (;;) { let open = 0; for (const p of progs) if (!p.isReady()) open++; if (!open || now() - t0 > SLICE.wait * 1000) break; yield "frame"; }
    for (const p of progs) { p.getUniforms(); p.getAttributes(); yield "link"; }      // (a linked shader's first use: the driver's moment, one at a time)
    for (const m of mats) for (const k in m) { const x = m[k]; if (x && x.isTexture && !x.isRenderTargetTexture && x.image && P.get(x).__version !== x.version) { r.initTexture(x); yield "textures"; } }
    // the shapes: everything of the room, also what is behind her (it would hitch when she turns round), a batch at a time
    const n = o => { const g = o.geometry; return g ? (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3 : 2; };
    const sm = r.shadowMap, HID = 1 << 31;
    for (let i = 0; i < list.length;) {
        const from = i; let sum = 0; while (i < list.length && (i === from || sum + n(list[i]) <= SLICE.tris) && i - from < 40) sum += n(list[i++]);
        const keep = list.map(o => o.layers.mask), cull = [];
        for (let k = 0; k < list.length; k++) { const o = list[k]; if (k < from || k >= i) o.layers.mask = HID; else { cull.push(o.frustumCulled); o.frustumCulled = false; } }
        const a = sm.autoUpdate, u = sm.needsUpdate, st = r.getScissorTest();
        if (tg) { tg.scissorTest = true; tg.scissor.set(0, 0, 1, 1); } else { r.getScissor(SC); r.setScissorTest(true); r.setScissor(0, 0, 1, 1); }
        try { sm.autoUpdate = sm.needsUpdate = false; r.setRenderTarget(tg); r.render(scene, cam); }
        catch (e) { console.warn("[rooms] warm draw", e); }
        finally {
            sm.autoUpdate = a; sm.needsUpdate = u;
            if (tg) { tg.scissorTest = false; tg.scissor.set(0, 0, tg.width, tg.height); }
            r.setRenderTarget(was);
            if (!tg) { r.setScissor(SC); r.setScissorTest(st); }
            for (let k = 0; k < list.length; k++) list[k].layers.mask = keep[k];
            for (let k = from; k < i; k++) list[k].frustumCulled = cull[k - from];
        }
        yield "shapes";
    }
}
const SC = new THREE.Vector4();
