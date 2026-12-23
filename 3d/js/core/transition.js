// A SOFT CUT between two places — ctx.dissolve(swap, { ms }).
//
// Some changes of place can't be animated: a town is a street grid far from the highway, so taking its exit is
// a teleport; so is a warp to a friend. Instead of a fade to black (or a hard cut), the frame on screen is frozen
// onto an overlay, swap() runs behind it (the teleport, a district swap — even a long building frame), and the
// overlay melts away over the new picture. It reads as one continuous shot that changes scenery.
//
// Use it only when the next place is READY (its models loaded): the overlay is a frozen frame, and a frozen frame
// that lasts seconds looks like a hang — waiting on a download still wants a real fade with a label.
// Where a snapshot can't be taken (skipping a cutscene, a hidden tab, no renderer) swap() simply runs.
import { ctx } from "./ctx.js";

let el = null, g2 = null, gen = 0, cutting = false, held = 0;
function ensure() {
    if (el) return;
    el = document.createElement("canvas");
    el.id = "softCut";
    el.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;display:none";
    (document.getElementById("scene") || document.body.firstChild).after(el);
    g2 = el.getContext("2d");
}
/** The picture as it is now onto the overlay. → could it? */
function snapshot() {
    const r = ctx.renderer;
    if (!r || ctx.skipping || document.hidden) return false;
    try {
        ensure();
        const src = r.domElement;
        const w = Math.max(2, Math.min(src.width, 1280)), h = Math.max(2, Math.round(src.height * w / Math.max(1, src.width)));
        if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
        const v = ctx.view;
        if (ctx.repaint) ctx.repaint(); else r.render(v ? v.scene : ctx.scene, v ? v.camera : ctx.camera);      // (the drawing buffer is only readable right after a draw)
        g2.drawImage(src, 0, 0, w, h);
        el.style.transition = "none";
        el.style.transform = "none";
        el.style.display = "block";
        el.style.opacity = "1";
        return true;
    } catch (e) { if (el) el.style.display = "none"; return false; }
}
/** Two frames on the new picture is underneath: melt. */
function meltSoon(ms) {
    const id = ++gen;
    requestAnimationFrame(() => requestAnimationFrame(() => {
        if (id !== gen) return;
        el.style.transition = `opacity ${ms}ms ease-out${el.style.transform !== "none" ? ", transform 1.2s cubic-bezier(.2,.6,.4,1)" : ""}`;
        el.style.opacity = "0";
        setTimeout(() => { if (id === gen) el.style.display = "none"; }, ms + 80);
    }));
}

/** Freeze the picture, run swap() behind it, melt into whatever is drawn next. → swap()'s return value. */
export function dissolve(swap, { ms = 420 } = {}) {
    if (cutting) return swap();          // (a cut inside a cut is the same cut: out of one room straight into the next — features/subway)
    const shown = held ? true : snapshot();      // (a picture held for a room that isn't finished: that one carries on)
    held = 0;
    cutting = true;
    try { return swap(); }
    finally {
        cutting = false;
        if (shown && !held) meltSoon(ms);
    }
}
/** …and for a place that is made over several frames (features/interiors/slices.js): the picture stays until melt(id). It isn't
 *  still: it eases a little toward `push` (0…1 across, down: the door), so it reads as her step inside. → id, or 0: no picture could be taken */
export function freeze({ push = null } = {}) {
    if (cutting ? !dissolving() : !snapshot()) return 0;
    held = ++gen;
    if (push) {
        el.style.transformOrigin = `${push.x * 100}% ${push.y * 100}%`; el.style.transform = "scale(1)";
        void el.offsetWidth;
        el.style.transition = "transform 4s cubic-bezier(.1,.6,.35,1)"; el.style.transform = "scale(1.12)";      // (most of it in the first second, and never quite still: a first visit on a slow phone takes longer)
    }
    return held;
}
export function melt(id, { ms = 420 } = {}) { if (!id || id !== held) return; held = 0; meltSoon(ms); }
/** Is a soft cut on screen right now? (tests) */
export const dissolving = () => !!el && el.style.display !== "none";
ctx.dissolve = dissolve;
