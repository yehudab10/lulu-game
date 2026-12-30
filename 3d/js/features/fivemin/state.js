// features/fivemin/state.js — WHERE SHE IS IN THE STORY: the chapter, the beat, a few facts, the minutes played. In the page's own save (core/save.js › __luluSave); the
// regular game's isn't opened for writing. Every beat can set itself up from this, so a reload, a crash and tomorrow all begin the same beat again.
import { store, saveSoon, save3d } from "../../core/save.js";
export const S = store("fivemin", { ch: 0, beat: "", facts: {}, t: 0, done: [], after: null, kept: null });
export const facts = () => S.facts || (S.facts = {});
export function mark(ch, beat) { S.ch = ch; S.beat = beat; saveSoon(); }
export function begin(ch = 1) { S.ch = ch; S.beat = ""; S.facts = {}; S.t = 0; S.after = null; saveSoon(); }
/** WHOEVER BEGINS AGAIN LOSES NOTHING: where she was (the end, too) is put aside, the farther of two places, and the first page has the way back to it. */
const far = q => (q.ch ? q.ch : 99);
export function again() { const q = { ch: S.ch, beat: S.beat, facts: S.facts, t: S.t, after: S.after }; if ((S.ch > 1 || S.beat || S.done.length) && !(S.kept && far(S.kept) > far(q)) && !(S.ch === 1 && S.kept)) S.kept = JSON.parse(JSON.stringify(q)); begin(1); }
/** Is there something farther on that she could go back to? */
export const aside = () => !!S.kept && far(S.kept) >= S.ch;
export function back() { const k = S.kept; if (!k) return; S.kept = null; Object.assign(S, k); saveSoon(); }
/** What she looks like and how loud it is come in from the regular game, read only, each time the page opens. */
export function borrow() {
    try {
        const g = JSON.parse(localStorage.getItem("luluSaveV2") || "null"), d = JSON.parse(localStorage.getItem("lulu3dSave") || "null"), mine = JSON.parse(localStorage.getItem("luluSaveV2:storymode") || "null") || {};
        if (g) { for (const k of ["luluHair", "luluHairStyle", "selectedSkin"]) if (g[k] != null) mine[k] = g[k]; localStorage.setItem("luluSaveV2:storymode", JSON.stringify(mine)); }
        if (d && d.settings) for (const k of Object.keys(d.settings)) save3d.settings[k] = d.settings[k];
        if (d && d.sound === false) save3d.sound = false;      // (whoever keeps the game quiet doesn't want the story loud)
        if (d && d.f && d.f.clothes && save3d.f) save3d.f.clothes = JSON.parse(JSON.stringify(d.f.clothes));
    } catch (e) { console.warn("[story] borrow", e); }
}
