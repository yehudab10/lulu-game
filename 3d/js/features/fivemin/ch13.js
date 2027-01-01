// features/fivemin/ch13.js — SEASON 2, CHAPTER 7 · IT'S GETTING COLD, as data (run.js reads it; docs/next/home/cold.md). Fetched only when she gets there (index.js).
// One row as far as 7.7. There she does something, or doesn't, and that's written down (know.js › ending: "told" A, "kept" B, "nothing" C) together with where it goes on: whoever comes back tomorrow is in the one she has begun. The last picture (7.9) is one scene again, told which.
import * as C from "../athome/chapter.js";
import { hear } from "../athome/voices.js";
import { S, mark } from "./state.js";
import { knows, know } from "./know.js";
import { world as W } from "./stage.js";
/** THE CHAPTER, as it goes. A beat whose scene isn't there yet is left out by itself: whoever brings one writes its line into athome/chapter.js › SCENES, under the name it has here in OF (or into OUT, if it's out in the town), and nothing else here. */
const ROW = ["hceye", "hchelps", "hcedge", "hcroofs", "hcsupper", "hcavenue", "hcleft", "hcsoup", "hctable"], LAST = "hclast";
/** What she did in 7.7 → the beat it goes on with */
export const WAYS = { told: "hctold", kept: "hckept", nothing: "hcnothing" };
/** beat → [what chapter.js calls the scene, what it's opened with] */
const OF = {
    /* 7.1 */ hceye: ["eye"], /* 7.2 */ hchelps: ["helps"], /* 7.3 */ hcedge: ["edge"], /* 7.4: over the roofs, through somebody's supper, the avenue and the look back */ hcroofs: ["roofs"], hcsupper: ["supper"], hcavenue: ["avenue"], /* 7.5 */ hcleft: ["left"],
    /* 7.7. It ends (o.end) with "told", "kept" or "nothing". o.used: "" or what she did the time before; that thing looks a little used */ hctable: ["cleartable"], /* 7.8 */ hctold: ["told"], hckept: ["kept"], hcnothing: ["nothing"], /* 7.9. o.ending: which of them */ hclast: ["lastpicture"],
};
/** Out in the town: beat → [its file, what the file calls it, whose lines are needed there] (ch10.js › OUT) */
const OUT = { /* 7.6 */ hcsoup: [() => import("../athome/coldsoup.js"), "coldsoup", "7.6", () => import("../athome/coldsoupearly.js")] };
/** How far she is inside a scene (o.at(name)) → the beat that begins there */
const INSIDE = {};
/** Which way she's on: her own, or, once she has gone back to the soup (state.js › curb), the one she's looking at. That one only becomes hers when she has seen it through to the last picture */
const ends = Object.keys(WAYS), back = () => knows("curb") !== "", which = () => { const e = knows(back() ? "curb" : "ending"); return ends.includes(e) ? e : "nothing"; }, went = e => know(back() ? "curb" : "ending", ends.includes(e) ? e : "nothing");
const there = id => !!(OUT[id] || C.SCENES[OF[id][0]]), own = () => WAYS[which()];
/** The way she goes. As long as "told" or "kept" isn't built, the third one stands in for it: what she did stays written down as it was, and the log says which one it would have been */
const way = () => (there(own()) || !there(WAYS.nothing) ? own() : WAYS.nothing), standsIn = id => id === WAYS.nothing && way() === id && own() !== id;
/** What comes after it: the next one there is; after 7.7 the way she went; then the last picture; then the dark */
export function after(id) { const i = ROW.indexOf(id), n = i < 0 ? null : ROW.slice(i + 1).find(there); if (n) return n; if (i >= 0 && there(way())) return way(); return id !== LAST && there(LAST) ? LAST : "hcdark"; }
const first = ROW.find(there);
/** What comes next is fetched while this one plays; nobody waits for it. (Before 7.7 nobody knows the way: then it's the one that needs doing nothing) */
function soon(id) { const n = after(id); if (n === "hcdark") return; if (OUT[n]) void OUT[n][0]().then(M => M.PLACES[OUT[n][1]].need()).catch(e => console.warn("[story] next", e)); else C.soon(OF[n][0]); }
/** …and made, if it stands out in the town: the scene before says when (o.soon: nobody has anything to do there any more) */
function early(id) { const q = OUT[after(id)]; if (q && q[3]) q[3]().then(A => { if (S.beat === id) A.early(); }).catch(e => console.warn("[story] next", e)); }
/** It plays; what it ends with is the way she went, if it's 7.7. (She begins in the middle of a way: then that's hers) */
async function play(id) {
    const [scene, o] = OF[id], mine = ends.find(k => WAYS[k] === id); if (standsIn(id)) console.info(`[story] 7.8: this would have been "${which()}" (${own()} isn't there yet)`); else if (mine) went(mine); soon(id);
    const r = await C.play(scene, { ...o, soon: () => early(id), card: id === first, know, knows, ending: which(), used: id === "hctable" && back() ? knows("ending") : "", at: k => { if (INSIDE[k]) mark(13, INSIDE[k]); } }); if (id === "hctable") went(r); if (after(id) === "hcdark" && back()) { know("ending", which()); know("curb", ""); }
}
let over = null; const place = (id, [file, name, nr, ahead]) => { let M = null, A = null; return { lamps: ahead ? -1 : 0, need: async () => { hear(nr); M = await file(); A = ahead ? await ahead() : null; await M.PLACES[name].need(); }, make(w) { over = new Promise(then => M.opens({ then, from: "" })); soon(id); if (A) A.done(); return M.PLACES[name].make(w); } }; };
/** hcon_<beat>: is that the one after this? (run.js asks when a beat is over, not when the chapter is fetched) */
const ALL = [...ROW, ...Object.values(WAYS), LAST, "hcdark"], goes = ALL.map(id => ["if", "hcto_" + id, [["beat", id]]]);
export const COND = Object.fromEntries(ALL.map(id => ["hcto_" + id, () => after(S.beat) === id])), PLACES = Object.fromEntries(Object.entries(OUT).map(([id, q]) => [id, place(id, q)])), ACT = { hccold: play, hcstreet: () => over };
/** Out of nothing: it's dark, and the first scene opens itself. (hcdark: it's over, and there's nothing to fetch) */
export const SETS = { hcroom: { need: () => (OF[S.beat] ? C.SCENES[OF[S.beat][0]].need() : Promise.resolve()), enter() { W.itself = true; (W.off || (W.off = [])).push(C.stop); C.wait(); } } };
const none = { mirel: "none", sounds: "none" }, before = id => { const L = ROW.filter(there), i = L.indexOf(id); return i > 0 ? L[i - 1] : i < 0 ? L[L.length - 1] : ""; };
const beat = id => (OUT[id] ? { id, cut: true, from: { ...none, place: id }, steps: [["do", "hcstreet"], ...goes] } : { id, cut: !!OUT[before(id)], from: { ...none, set: "hcroom" }, steps: [["do", "hccold", id], ...goes] });
export const CH13 = { n: 13, name: "IT'S GETTING COLD", upto: null, beats: [...[...ROW, ...Object.values(WAYS), LAST].filter(there).map(beat), { id: "hcdark", from: { ...none, set: "hcroom" }, steps: [] }] };
