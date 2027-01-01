// features/fivemin/know.js — WHAT THE NEXT CHAPTERS REMEMBER of what she did, in the story's own save. Every name there is stands here from the first day, with what it is as long as nobody has written it:
// a name that isn't here is an error, not a surprise in a later chapter.
import { store, saveSoon } from "../../core/save.js";
export const NAMES = {
    goodlamp: false, tilt: 0, rejects: [], riders: false, couch: 0,          // what she took home and how she hung the picture (degrees) · ids of what she took off its place again · how often she has pushed a couch about
    herpeg: null, seats: [], happy: 0, busat: null, shopat: null, rowat: null, copied: "",          // (copied: what two hundred people did after her last, at the dinner)
    pen: false, capped: false, looped: false, slowed: false, boards: 0, platzroom: [], housesat: null, followed: false, roll: false, broom: false, longstreet: false, ending: "", curb: "",          // (ending: what she did in 7.7, "told" | "kept" | "nothing", hers once she has seen it through · curb: she has gone back to the soup: "back", then which of them she's looking at. Only ending counts for anything outside chapter 7)
};
const S = store("fiveknow", { facts: {} }), copy = v => (v && typeof v === "object" ? JSON.parse(JSON.stringify(v)) : v), there = k => { if (Object.hasOwn(NAMES, k)) return true; console.error("[story] no such fact:", k); return false; };
const kind = v => (v === null ? "any" : Array.isArray(v) ? "list" : typeof v);
/** One of them, as she left it. */
export const knows = k => (there(k) ? copy(S.facts[k] !== undefined && (NAMES[k] === null || kind(S.facts[k]) === kind(NAMES[k])) ? S.facts[k] : NAMES[k]) : undefined);
export function know(k, v) { if (!there(k)) return false; if (v === undefined || NAMES[k] !== null && kind(v) !== kind(NAMES[k])) { console.error("[story] a fact of another kind:", k, v); return false; } S.facts[k] = copy(v); saveSoon(); return true; }
/** From the beginning again: all of them as on the first day. */
export function forget() { S.facts = {}; for (const k of Object.keys(NAMES)) S.facts[k] = copy(NAMES[k]); saveSoon(); }
/** All of them as they are, and put back (state.js: she begins again, and later goes back to where she was) */
export const all = () => copy(S.facts);
export function restore(f) { forget(); for (const k of Object.keys(NAMES)) if (f && f[k] !== undefined) S.facts[k] = copy(f[k]); saveSoon(); }
for (const k of Object.keys(NAMES)) if (S.facts[k] === undefined) S.facts[k] = copy(NAMES[k]);
