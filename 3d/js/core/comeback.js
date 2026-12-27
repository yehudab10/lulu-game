// core/comeback.js — 📵 THE GRAPHICS WERE TAKEN AWAY AND ARE BACK (a phone does that to a game in the background). three.js sends its textures and shapes again by itself; a picture
// DRAWN ONCE into a texture of its own is empty by then, and whoever counts on what the card still holds is wrong. They say so here (ci/glowup6):
//   whenBack(renderer => { …draw it again… })      runs right after three.js stands again. Shown by contextback.js.
import { ctx } from "./ctx.js";

const LIST = new Set();
/** → a function that takes it off again. */
export function whenBack(fn) { LIST.add(fn); return () => LIST.delete(fn); }
function run() { for (const fn of [...LIST]) try { fn(ctx.renderer); } catch (e) { console.error("[comeback]", e); } }
// (put on the canvas only now, so it comes after three's own listener)
if (typeof document !== "undefined") document.addEventListener("webglcontextrestored", e => { if (ctx.renderer && e.target === ctx.renderer.domElement) e.target.addEventListener("webglcontextrestored", run, { once: true }); }, true);
