// features/fivemin/switch.js — THE SWITCH, and nothing else: no imports, because storymode.html asks it before it loads anything (and before it knows whether it plays from the pack).
/** true: every player has it, and `?storymode=0` shuts it for one page. false: only `?storymode=1` opens it, for one page (the public word: what the story is called is a secret until the end of chapter 3, so no address, title, loading text or card may say it). */
export const SWITCH = false;
export function open() { const q = new URLSearchParams(location.search).get("storymode"); return SWITCH ? q !== "0" : q === "1"; }
