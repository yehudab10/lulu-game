// features/fivemin/quiet.js — the second lock on a quiet world, imported first of all. cast.js decides who is loaded; of those, only the ids here may start
// anything by themselves (every random spawner in the game asks ctx.enabled(id) before it does: core/ctx.js › test gating).
import { ctx } from "../../core/ctx.js";
export const MAY = new Set(["world", "town", "atmos", "foot", "interiors", "exits", "landmarks", "feel", "life", "moves", "lulu", "cardoors", "bloom"]);
ctx.enabled = id => MAY.has(id);
