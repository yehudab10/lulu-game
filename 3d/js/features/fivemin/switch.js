// features/fivemin/switch.js — THE SWITCH, and nothing else: no imports, because storymode.html asks it before it loads anything (and before it knows whether it plays from the pack).
/** On since 2026-12-31 (the owner). `?storymode=0` shuts it for one page (the public word: what the story is called is a secret until the end of chapter 3, so no address, title, loading text or card may say it). */
export const SWITCH = true;
export function open() { const q = new URLSearchParams(location.search).get("storymode"); return SWITCH ? q !== "0" : q === "1"; }
