// features/fivemin/state.js — WHERE SHE IS IN THE STORY: the chapter, the beat, a few facts, the minutes played. In the page's own save (core/save.js › __luluSave); the
// regular game's isn't opened for writing. Every beat can set itself up from this, so a reload, a crash and tomorrow all begin the same beat again.
import { store, saveSoon, save3d } from "../../core/save.js";
import { all, forget, know, restore } from "./know.js";
export const S = store("fivemin", { ch: 0, beat: "", facts: {}, t: 0, done: [], after: null, kept: null, at: {} });
export const facts = () => S.facts || (S.facts = {});
export function mark(ch, beat) { S.ch = ch; S.beat = beat; saveSoon(); }
/** SEASONS. The first is chapters 1 … 6. Each has its own beginning and its own place in it: S.at[season] is where she was in the one that isn't on. */
export const FIRST = { 1: 1, 2: 7 }, seasonOf = ch => (ch >= FIRST[2] ? 2 : 1);
/** The one she's in (at the end of it, too) */
export const season = () => seasonOf(S.ch || (S.after ? S.after[0] : 0));
export function begin(ch = 1) { S.ch = ch; S.beat = ""; S.facts = {}; S.t = 0; S.after = null; if (ch === FIRST[2]) forget(); saveSoon(); }
/** WHOEVER BEGINS AGAIN LOSES NOTHING: where she was (the end, too) is put aside, the farther of two places, and the first page has the way back to it. What later chapters remember of her (know.js) goes along with the place. */
const far = q => (q.ch ? q.ch : 99), copy = q => JSON.parse(JSON.stringify(q)), place = () => copy({ ch: S.ch, beat: S.beat, facts: S.facts, t: S.t, after: S.after, ...(season() === 2 ? { know: all() } : {}) }), put = q => { const { know, ...k } = copy(q); Object.assign(S, k); if (know) restore(know); };
export function again() { const n = FIRST[season()], q = place(); if ((S.ch > n || S.beat || S.done.some(d => seasonOf(d) === season())) && !(S.kept && far(S.kept) > far(q)) && !(S.ch === n && S.kept)) S.kept = q; begin(n); }
/** Is there something farther on that she could go back to? */
export const aside = () => !!S.kept && far(S.kept) >= S.ch;
export function back() { const k = S.kept; if (!k) return; S.kept = null; put(k); saveSoon(); }
/** BACK TO THE CURB (chapter 7, after its end): from 7.6 on again, with everything as she left it. Her place at the end is put aside with what she knows, so her own ending can't get lost on the way (ch13.js; know.js › curb). All of it lies in the two stores the save code carries. */
export const SOUP = [13, "hcsoup"], soup = () => !S.ch && !!S.after && S.after[0] === SOUP[0] && S.done.includes(SOUP[0]);
export function curb() { if (!soup()) return false; S.kept = place(); know("curb", "back"); [S.ch, S.beat] = SOUP; S.after = null; saveSoon(); return true; }
/** Into the other season: where she was there (at its end, too: then she isn't in any chapter), or its beginning. */
export function turnTo(n) {
    if (season() === n && (S.ch || S.after)) return; if (!S.at) S.at = {}; const q = S.at[n]; if (S.ch || S.after || S.kept) S.at[3 - n] = { ...place(), kept: S.kept }; delete S.at[n]; if (q) { S.kept = q.kept || null; delete q.kept; put(q); return void saveSoon(); } S.kept = null; begin(FIRST[n]);
}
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
