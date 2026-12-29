// features/fivemin/data.js — every switch and number of Story Mode (3d/docs/next/five/engine.md). Imports nothing: the page and the regular game's door both read it.
/** THE SWITCH: off until the owner has played it. `?storymode=1` opens it for one page (the public word: what the story is called is a secret until the end of chapter 3, so no address, title, loading text or card may say it). */
export const SWITCH = false;
export function open() { const q = new URLSearchParams(location.search).get("storymode"); return SWITCH ? q !== "0" : q === "1"; }
