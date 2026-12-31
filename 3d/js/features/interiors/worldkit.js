// features/interiors/worldkit.js — 💡 THE WORLD'S SHADERS, ASKED FOR WHILE THE TITLE STANDS THERE (ci/ipad-smooth).
//
// ▶ PLAY puts her street, its shops and its crowd up at once, and their ~30 shaders were asked for in that very frame, which then stood and waited
// for them. The same at Coney Island when the train came in. core/warm.js can only ask for what is already there; this asks ahead, from a list
// (worldlist.js: found by scripts/worldkit.js), one every other frame: `play` on the title, `coney` from the train on. The browser builds them beside the
// game, core/warm.js puts their first questions, core/kept.js keeps them. ▶ PLAY waits for nothing: what isn't there by then is made as before.
// Nothing here is ever drawn. ?worldkit=0 = off. Test: scripts/tests3d/worldkit.js.
import { ctx, hook } from "../../core/ctx.js";
import { TC } from "../../core/testclock.js";
import { holdShaders } from "../../core/kept.js";
import { twin } from "./roomkit.js";
import { WORLDLIST } from "./worldlist.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("worldkit");
export const WORLD = { on: Q !== "0" && (!TC.on || Q === "1"), every: 2, made: 0, of: 0, ms: 0, asked: [] };
let list = [], play = false;
/** Ask for a place's shaders, from now on (once a session). */
export function worldAhead(name) { if (!WORLD.on || WORLD.asked.includes(name)) return; WORLD.asked.push(name); const L = WORLDLIST[name] || []; WORLD.of += L.length; list = list.concat(L); }
function one(spec) {
    const r = ctx.renderer, o = twin(spec), was = r.getRenderTarget(), t = performance.now();
    r.setRenderTarget(ctx.drawTarget ? ctx.drawTarget() : null);
    try { r.compile({ traverse(cb) { cb(o); }, traverseVisible() { } }, ctx.camera, ctx.scene); holdShaders(r); }          // (held before its material goes)
    finally { r.setRenderTarget(was); o.geometry.dispose(); o.material.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.skeleton) o.skeleton.dispose(); }
    WORLD.made++; WORLD.ms = Math.max(WORLD.ms, performance.now() - t);
}
hook("prerender", () => {
    if (!WORLD.on || !ctx.renderer || ctx.skipping) return;
    if (!play && ctx.state === "title") { play = true; worldAhead("play"); }
    if (list.length && ctx.frames % WORLD.every === 0) try { one(list.shift()); } catch (e) { list = []; console.warn("[worldkit]", e); }
});
hook("prerenderView", () => { if (list.length && WORLD.on && ctx.frames % WORLD.every === 0) try { one(list.shift()); } catch (e) { list = []; console.warn("[worldkit]", e); } });
