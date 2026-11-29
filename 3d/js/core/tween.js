// core/tween.js — 🎞️ ONE tiny tween for the whole game (ci/safes; the owner: "make them usable with animation"). Cheap,
// shared, on GAME time: the main loop steps it once a frame (app.js step → stepTweens), so a pause freezes it, the test
// clock drives it frame by frame, and nothing runs off requestAnimationFrame on its own. ci/animate's ctx.anim builds on
// it — one feel for every drawer, door and switch in the game.
//
//   tween(obj, to, opts) → handle { stop(jump = false), done: Promise<boolean finished> }
//       obj  any object (a THREE.Object3D, a material, a plain {})
//       to   { "rotation.y": -1.9, "position.x": 0.4, "material.opacity": 0, scale: 1.2 }  — dotted paths; `scale: n` on an
//            object with a Vector3 scale = all three axes
//       opts { dur = 0.3 (s), ease = "out" | fn, delay = 0, key (a running tween on the same obj + key is replaced —
//              e.g. "door": open then close never fight), yoyo (go there and back), loop (n times, Infinity = forever),
//              onUpdate(k), onDone() }
//   stopTweens(obj, key?)        stop obj's tweens (all, or one key) where they are
//   tweening(obj, key?)          is it moving?
//   stepTweens(dt)               the game loop's call (game seconds)
//   EASE                         linear · in · out · inOut · back (a little overshoot) · bounce
// A tween whose object left the scene (a THREE object with no parent, after it had one) quietly ends.
export const EASE = {
    linear: k => k,
    in: k => k * k * k,
    out: k => 1 - Math.pow(1 - k, 3),
    inOut: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    back: k => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
    bounce: k => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; },
};
const LIST = [];
export const TW = { list: LIST, max: 400 };

function resolve(obj, path) {
    const parts = path.split(".");
    let o = obj;
    for (let i = 0; i < parts.length - 1; i++) { o = o && o[parts[i]]; if (o == null) return null; }
    return { o, k: parts[parts.length - 1] };
}
export function tween(obj, to, opts = {}) {
    const dur = Math.max(0.0001, opts.dur != null ? opts.dur : 0.3);
    const ease = typeof opts.ease === "function" ? opts.ease : EASE[opts.ease || "out"] || EASE.out;
    if (opts.key != null) stopTweens(obj, opts.key);
    const props = [];
    for (const [path, b] of Object.entries(to || {})) {
        if (path === "scale" && obj && obj.scale && obj.scale.isVector3 && typeof b === "number") {
            for (const ax of ["x", "y", "z"]) props.push({ o: obj.scale, k: ax, a: obj.scale[ax], b });
            continue;
        }
        const r = resolve(obj, path);
        if (!r || typeof r.o[r.k] !== "number" || typeof b !== "number") continue;
        props.push({ o: r.o, k: r.k, a: r.o[r.k], b });
    }
    let res;
    const done = new Promise(r => { res = r; });
    const tw = { obj, key: opts.key != null ? opts.key : null, props, dur, ease, t: -(opts.delay || 0), yoyo: !!opts.yoyo, loop: opts.loop || 0, back: false,
        onUpdate: opts.onUpdate || null, onDone: opts.onDone || null, had: !!(obj && obj.parent), res, live: true };
    tw.stop = (jump = false) => { if (!tw.live) return; if (jump) apply(tw, 1); end(tw, false); };
    tw.done = done;
    if (LIST.length >= TW.max) end(LIST[0], false);
    LIST.push(tw);
    return tw;
}
function apply(tw, k) {
    const e = tw.ease(Math.max(0, Math.min(1, k)));
    for (const p of tw.props) p.o[p.k] = p.a + (p.b - p.a) * e;
    if (tw.onUpdate) { try { tw.onUpdate(e); } catch (err) { console.error("[tween] onUpdate", err); } }
}
function end(tw, finished) {
    if (!tw.live) return;
    tw.live = false;
    const i = LIST.indexOf(tw);
    if (i >= 0) LIST.splice(i, 1);
    if (finished && tw.onDone) { try { tw.onDone(); } catch (err) { console.error("[tween] onDone", err); } }
    tw.res(finished);
}
export function stopTweens(obj, key) { for (const tw of LIST.slice()) if (tw.obj === obj && (key == null || tw.key === key)) end(tw, false); }
export function tweening(obj, key) { return LIST.some(tw => tw.obj === obj && (key == null || tw.key === key)); }
/** Once a frame from the game loop (game seconds). */
export function stepTweens(dt) {
    if (!LIST.length) return;
    for (const tw of LIST.slice()) {
        if (!tw.live) continue;
        if (tw.had && tw.obj && tw.obj.isObject3D && !tw.obj.parent) { end(tw, false); continue; }       // (gone from the scene)
        tw.t += dt;
        if (tw.t < 0) continue;
        const k = tw.t / tw.dur;
        if (k < 1) { apply(tw, tw.back ? 1 - k : k); continue; }
        apply(tw, tw.back ? 0 : 1);
        if (tw.yoyo && !tw.back) { tw.back = true; tw.t = 0; continue; }
        if (tw.loop > 0) { tw.loop--; tw.back = false; tw.t = 0; continue; }
        end(tw, true);
    }
}
