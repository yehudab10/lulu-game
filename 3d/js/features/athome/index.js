// features/athome/index.js — ROOMS SEEN FROM ONE PLACE: the trial page, chapter 1's scenes one by one (chapter.js) and one trial in gray (`3d/storymode.html?storymode=1&athome=1`). storymode.html loads this file only when its address says athome=, and then
// the page plays from the source; the game, Story Mode, the packs and the iPhone app never load it. 1: one.js (&push=swap | slide). lamp: lamp.js, 1.1, the bedroom at her mother's (&lamp=mirel | street: whose lamp), and what comes after it (&to=paper: up to that one). paper: paper.js, 1.2 by itself. lobby: lobby.js, empty: bare.js (1.3 and 1.4). home: settle.js, no trial any more: her own apartment (&all=1, &day=30). couch, cupboard, sign: doesntfit.js, cupboard.js, sign.js (1.5, 1.6, 1.12). bell, seats, glasses: evening.js, 2.1 to 2.3. way: way.js, 3.4, the avenue. pen: pennight.js, 4.5, the pen (&more=300). turn: turnover.js, what comes before it (&at=12). hook: hook.js, her wall comes off and she fishes herself a home (&from=fish, &steer=point | stick, &truck=15). dinnerway: dinnerway.js, 3.6, the way in, and dinner after it (&from=room, &to=dinnerway: only up to there). dinner: dinner.js, 3.6 (&cross=2 seconds to the far wall). lunch, board, cards: lunch.js, switchboard.js (&seed=7), cards.js (&from=peg | table): 3.1 to 3.3. fullroom: full.js, chapter 5's room in gray (&pic=supper | window).
// helps: chapter 7, 7.2 (stophelping.js, rollroom.js), gray
// left: chapter 7, 7.5 (left.js); &from=pull|leg: it begins there
// edge: chapter 7, 7.3 (edge.js); &from=push|finger|mine|off|runs: it begins there
// clear: chapter 7, 7.7 (clearatable.js), gray; &at=7: the elevator is there already
// roofs, supper, bath, avenue: chapter 7, 7.4 (slide.js, supper.js, bath.js, slide.js again), one after the other; &calm=1: with a level lens and a cut instead of the look back
import { ctx, setState } from "../../core/ctx.js";
import { input } from "../../input.js";
import * as HUD from "../../hud.js";
import { ensureModels } from "../../models.js";
import * as F from "../fivemin/neighbors.js";
import { STILL, FEEL, shot } from "./still.js";
import { NEED } from "./place.js";
import * as C from "./chapter.js";
/** Chapter 2, 2.1 to 2.3: one evening, one picture. seats: it begins with everybody there, sitting wrong */
const EVENING = { bell: {}, seats: { from: "seats" }, glasses: { from: "glasses" } }, evening = async o => (await import("./evening.js")).open(o);
const Q = new URLSearchParams(location.search), n0 = Q.get("athome"), which = ["home", "way", "pen", "fullroom", "backseat", "bow", "sea", "seven", "usingthis", "kept", "moreleaf", "goodnight"].includes(n0) || C.SCENES[n0] || EVENING[n0] ? n0 : +n0 || 1;
/** What this page's address says about a scene */
/** (chapter 3 comes after chapter 1: she has fished herself something) */ const HAS = () => ({ got: (Q.get("got") || "velvet,goodlamp,brass,carpet,clock,myroom").split(","), day: undefined });
const SAID = { told: () => ({ from: Q.get("from") || "" }), stuck: () => ({ from: Q.get("from") || "" }), forwhat: () => ({ from: Q.get("from") || "" }), left: () => ({ from: Q.get("from") || "" }), edge: () => ({ from: Q.get("from") || "" }), doagain: () => ({ quick: Q.get("quick") === "1" }), line: () => ({ from: Q.get("from") || "", toy: Q.get("toy") === "1" }), rolls: () => ({ from: Q.get("from") || "" }), dinnerway: () => ({ from: Q.get("from") || "" }), dinner: () => ({ seed: +Q.get("seed") || 0, cross: +Q.get("cross") || 0 }), eight: HAS, mail: HAS, napkin: HAS, small: HAS, yoursfirst: () => ({ ...HAS(), from: Q.get("from") || "", tilt: Q.has("tilt") ? +Q.get("tilt") : undefined }), cards: () => ({ from: Q.get("from") || "" }), board: () => ({ seed: +Q.get("seed") || 0 }), lamp: () => ({ mirel: Q.get("lamp") ? Q.get("lamp") === "mirel" : undefined }), hook: () => ({ steer: Q.get("steer") === "stick" ? "stick" : "point", truck: Q.has("truck") ? +Q.get("truck") || 0 : 15, from: Q.get("from") || "", ...(Q.get("next") === "0" ? { next: null } : {}) }) };
/** The scene, and after it the ones that follow. (Her rooms by themselves: only on &night=1 does anything come after them) */
export async function open(n = which, o = {}) {
    C.stop(); if (!C.now()) while (ctx.state !== "title") await new Promise(r => setTimeout(r, 60));      // (the page is still on its way)
    if (n === "way") { const M = await import("./way.js"); await M.need(); return M.enter(o); }          /* (3.4: a place in the town, not a room: fivemin/stage.js) */
    if (n === "backseat") return C.show(await (await import("./backtry.js")).open({ wakes: Q.get("wakes"), ...o }), true);          /* (4.5, its first six seconds) */
    if (n === "sea") return C.show(await (await import("./seascene.js")).open({ quick: Q.get("quick") === "1", ...o }), true);          /* (6.2, by itself) */
    if (n === "seven") return C.show(await (await import("./seven.js")).open({ roofs: Q.get("roofs") === "1", ...o }), true);          /* (6.6, the lamp on its cord alone, in gray) */
    if (n === "usingthis") return C.show(await (await import("./usingthis.js")).open({ from: Q.get("from") || "", go: Q.has("go"), ...o }), true);          /* 7.8 C (from=cloth | full: a still; with &go=1 it plays on from there) */
    if (n === "kept") return C.show(await (await import("./kept.js")).open({ pic: Q.get("pic") || "", from: Q.get("from") || "", n: Q.get("n") ?? undefined, ...o }), true);          /* (7.8 B, the chair, in gray) */
    if (n === "goodnight") return C.show(await (await import("./goodnight.js")).open({ ...o }), true);          /* (6.10, by itself) */
    if (n === "moreleaf") return C.show(await (await import("./moreleaf.js")).open({ at: Q.get("at") || "", ...o }), true);          /* (6.8, by itself) */
    if (n === "bow") return C.show(await (await import("./bow.js")).open({ quick: Q.get("quick") === "1", ...o }), true);          /* (6.3, the hand alone, in gray) */
    if (n === "fullroom") return C.show(await (await import("./full.js")).open({ pic: Q.get("pic") || "", lamp: Q.get("lamp") || "", on: Q.get("on") || "", ...o }), true);          /* (chapter 5, in gray) */
    if (n === "pen") { const { open } = await import("./pennight.js"); return C.show(await open({ at: Q.get("at") ? +Q.get("at") : undefined, from: Q.get("from") || "turn", trial: true, end: () => again(n), ...o })); }          /* (4.5, the other side of the street) */
    if (n === "home") { await Promise.all([ensureModels([...NEED, "fiveLulu"]), F.luluReady()]); const all = Q.get("all") ? (await import("./settle.js")).ALL : ["myroom"], s = await C.hers({ got: all, day: +Q.get("day") || 0, ...(Q.get("night") === "1" ? { then: () => row("sign") } : {}), ...o }); return C.show(s); }
    if (EVENING[n]) { if (C.now()) setState("title"); return C.show(await evening({ end: () => again(n), ...EVENING[n], ...o })); } if (C.SCENES[n]) return void row(n, o); await Promise.all([ensureModels([...NEED, "fiveLulu"]), F.luluReady()]);
    const push = o.push || Q.get("push") || "swap", s = new (await import("./one.js")).One({ push: ["swap", "slide"].includes(push) ? push : "swap" }); C.show(s);
}
/** The last scene there is so far: once more? (a moment later: the scene is still in the middle of its own step) */
function again(n) { queueMicrotask(() => { if (!C.now()) return; setState("title"); HUD.showScreen("", [{ label: "Play it again", action: () => { HUD.hideScreen(); open(n); } }], { cls: "sm-title" }); }); }
/** One after the other, up to the last (o.to: up to that one), and then there's nothing any more */
async function row(n, { to = Q.get("to") || "", ...o } = {}) { const Z = C.rowOf(n); if (!Z.includes(to)) to = Z[Z.length - 1]; const R = Z.slice(Z.indexOf(n), Z.indexOf(to) + 1); for (const id of R) { const next = C.play(id, { ...(id === n && SAID[id] ? SAID[id]() : {}), ...(id === n ? o : {}) }); const m = R[R.indexOf(id) + 1]; if (m) C.soon(m); await next; } C.stop(); setState("title"); }
Object.assign(ctx.athome, { open, STILL, FEEL, shot, input });
open().catch(e => console.error("[athome]", e));
