// features/story/drawer.js — 📖 THE STORY'S OWN SAVE: one key in this browser, beside the game's, never inside it. Nothing of the game's is written here and
// nothing of this page can write there (it never loads core/save.js). Version 1 from the first day: a newer shape = one more step in UP, and old saves walk up.
//   { v, at: { map, scene, i, …the stage as it stood } | null, facts: { map: { … } }, done: { map: when }, set: { text, sound, voices, gentle, spins, tap, knows } }
export const V = 1, KEY = "lulu3dStory";
const UP = { /* 1: s => ({ ...s, v: 2, … }) */ };
const blank = () => ({ v: V, at: null, facts: {}, done: {}, set: { text: 1, sound: true, voices: true, gentle: false, spins: false, tap: false, knows: {} } });
const isO = x => !!x && typeof x === "object" && !Array.isArray(x);

/** What was stored → a whole save of today's shape. Anything unreadable = null (kept aside by the caller). A save from a NEWER page is not ours to change. */
export function read(raw) {
    if (!raw) return blank(); let o; try { o = JSON.parse(raw); } catch (e) { return null; }
    if (!isO(o) || !Number.isInteger(o.v) || o.v < 1 || o.v > V) return null;
    while (o.v < V) { if (!UP[o.v]) return null; o = UP[o.v](o); }
    const b = blank(); return { v: V, at: isO(o.at) && o.at.map ? o.at : null, facts: isO(o.facts) ? o.facts : {}, done: isO(o.done) ? o.done : {}, set: { ...b.set, ...(isO(o.set) ? o.set : {}) } };
}
let cur = null;
/** (called saveStore so that the map of everything that is saved finds it: features/estate/map.js) */
export function saveStore(name) {
    if (cur) return cur; if (name !== "story") throw new Error("the story has one drawer");
    let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { /* no storage: she plays, it isn't kept */ }
    cur = read(raw); if (!cur) { try { localStorage.setItem(KEY + "_old", raw); } catch (e) { /* full */ } cur = blank(); }
    return cur;
}
export function write() { try { localStorage.setItem(KEY, JSON.stringify(cur)); return true; } catch (e) { return false; } }
/** How she likes the game to look, sound and turn: looked at, never changed. */
export function gameSettings() { try { const s = JSON.parse(localStorage.getItem("lulu3dSave") || "{}"); return { ...(s.settings || {}), sound: s.sound !== false }; } catch (e) { return { sound: true }; } }
/** What she looks like in the game, as door.js copied it on the way here: { hair, style } | {} (the plain Lulu). */
export function herLook() { try { const o = JSON.parse(sessionStorage.getItem("lulu3dStoryLook") || "{}"); return isO(o) ? o : {}; } catch (e) { return {}; } }
