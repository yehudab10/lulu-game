// features/fivemin/ch7.js — SEASON 2, CHAPTER 1 · THE KEY, as data (run.js reads it; docs/next/home/key.md). Fetched only when she gets there (index.js). Every scene brings its own place, people and lens (features/athome); one after the other they're
// played by athome/chapter.js. A beat here is a place where one can come back to: most of them a scene, two of them the middle of a long one (she's in the elevator; the hook hangs over the sidewalk). The card with the chapter's name is the first scene's.
// Facts: fished: [names] what lies up there already (1.8), so that nobody has to fish for it twice
import * as C from "../athome/chapter.js";
import { S, facts, mark } from "./state.js";
import { world as W } from "./stage.js";
import { saveSoon } from "../../core/save.js";
/** beat → [the scene, what it's opened with when she comes back right there] */
const OF = { hmlamp: ["lamp"], hmpaper: ["paper"], hmlobby: ["lobby", { from: "street" }], hmlift: ["lobby", { from: "lift" }], hmempty: ["empty", { from: "door" }], hmcouch: ["couch"], hmcupboard: ["cupboard"], hmwall: ["hook", { from: "" }], hmhook: ["hook", { from: "fish" }], hmrooms: ["rooms"], hmsign: ["sign"] };
/** How far she is inside a scene → the beat that begins there */
const INSIDE = { lift: "hmlift", hook: "hmhook" };
const fished = () => (Array.isArray(facts().fished) ? facts().fished : []);
async function play(id) {
    const [scene, o] = OF[id], i = C.ORDER.indexOf(scene), more = { at: k => { if (INSIDE[k]) mark(7, INSIDE[k]); } }; if (id === "hmwall") facts().fished = []; if (scene === "hook") Object.assign(more, { had: id === "hmhook" ? fished() : [], brings: l => { facts().fished = l; saveSoon(); } });
    C.soon(C.ORDER[i + 1]); await C.play(scene, { ...o, ...more });
}
export const COND = {}, PLACES = {}, ACT = { hmplay: play };
/** Out of nothing: it's dark, and the first scene opens itself (chapter.js: from dark, one after the other after that) */
export const SETS = { hmhome: { need: () => C.SCENES[(OF[S.beat] || OF.hmlamp)[0]].need(), enter() { W.itself = true; (W.off || (W.off = [])).push(C.stop); C.wait(); } } };
const beat = (id, then) => ({ id, from: { set: "hmhome", mirel: "none", sounds: "none" }, steps: [["do", "hmplay", id], ...(then ? [["beat", then]] : [])] });
export const CH7 = { n: 7, name: "THE KEY", upto: null, beats: [beat("hmlamp"), beat("hmpaper"), beat("hmlobby", "hmempty"), beat("hmlift"), beat("hmempty"), beat("hmcouch"), beat("hmcupboard"), beat("hmwall", "hmrooms"), beat("hmhook"), beat("hmrooms"), beat("hmsign")] };
