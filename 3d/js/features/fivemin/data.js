// features/fivemin/data.js — every switch and number of Story Mode (3d/docs/next/five/engine.md). Imports nothing: the page and the regular game's door both read it.
/** THE SWITCH: off until the owner has played it. `?fivemin=1` opens it for one page. */
export const SWITCH = false;
export function open() { const q = new URLSearchParams(location.search).get("fivemin"); return SWITCH ? q !== "0" : q === "1"; }
