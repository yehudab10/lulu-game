// features/athome/index.js — ROOMS SEEN FROM ONE PLACE: the trial page, chapter 1's scenes one by one (chapter.js) and four trials in gray (`3d/storymode.html?storymode=1&athome=1`, `=2`, `=3`, `=4`). storymode.html loads this file only when its address says athome=, and then
// the page plays from the source; the game, Story Mode, the packs and the iPhone app never load it. 1: one.js (&push=swap | slide). 2: two.js (&floor=2 … 16). 3: three.js (&half=0.5). 4: four.js (&boxes=8 | 12 | 20, &way=tug, &over=cars, &calm=1). 5: supper.js, through somebody's dinner (&house=bath: bath.js, and through the next one's bathroom). lamp: lamp.js, 1.1, the bedroom at her mother's (&lamp=mirel | street: whose lamp), and what comes after it (&to=paper: up to that one). paper: paper.js, 1.2 by itself. lobby: lobby.js, empty: bare.js (1.3 and 1.4). home: settle.js, no trial any more: her own apartment (&all=1, &day=30). couch, cupboard, sign: doesntfit.js, cupboard.js, sign.js (1.5, 1.6, 1.12). bell, seats, glasses: evening.js, 2.1 to 2.3. way: way.js, 3.4, the avenue. pen: pen.js, 4.5, the pen, in gray (&more=300). turn: turnover.js, what comes before it (&at=12). hook: hook.js, her wall comes off and she fishes herself a home (&from=fish, &steer=point | stick, &truck=15). dinnerway: dinnerway.js, 3.6, the way in, and dinner after it (&from=room, &to=dinnerway: only up to there). dinner: dinner.js, 3.6 (&cross=2 seconds to the far wall). lunch, board, cards: lunch.js, switchboard.js (&seed=7), cards.js (&from=peg | table): 3.1 to 3.3.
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
const Q = new URLSearchParams(location.search), n0 = Q.get("athome"), which = n0 === "home" || n0 === "way" || n0 === "pen" || n0 === "backseat" || C.SCENES[n0] || EVENING[n0] ? n0 : +n0 || 1;
/** What this page's address says about a scene */
/** (chapter 3 comes after chapter 1: she has fished herself something) */ const HAS = () => ({ got: (Q.get("got") || "velvet,goodlamp,brass,carpet,clock,myroom").split(","), day: undefined });
const SAID = { dinnerway: () => ({ from: Q.get("from") || "" }), dinner: () => ({ seed: +Q.get("seed") || 0, cross: +Q.get("cross") || 0 }), eight: HAS, mail: HAS, napkin: HAS, cards: () => ({ from: Q.get("from") || "" }), board: () => ({ seed: +Q.get("seed") || 0 }), lamp: () => ({ mirel: Q.get("lamp") ? Q.get("lamp") === "mirel" : undefined }), hook: () => ({ steer: Q.get("steer") === "stick" ? "stick" : "point", truck: Q.has("truck") ? +Q.get("truck") || 0 : 15, from: Q.get("from") || "", ...(Q.get("next") === "0" ? { next: null } : {}) }) };
/** The scene, and after it the ones that follow. (Her rooms by themselves: only on &night=1 does anything come after them) */
export async function open(n = which, o = {}) {
    C.stop(); if (!C.now()) while (ctx.state !== "title") await new Promise(r => setTimeout(r, 60));      // (the page is still on its way)
    if (n === "way") { const M = await import("./way.js"); await M.need(); return M.enter(o); }          /* (3.4: a place in the town, not a room: fivemin/stage.js) */
    if (n === "backseat") return C.show(await (await import("./backtry.js")).open({ wakes: Q.get("wakes"), ...o }), true);          /* (4.5, its first six seconds) */
    if (n === "pen") { const { open } = await import("./pennight.js"); return C.show(await open({ at: Q.get("at") ? +Q.get("at") : undefined, from: Q.get("from") || "turn", trial: true, end: () => again(n), ...o })); }          /* (4.5, the other side of the street) */
    if (n === "home") { await Promise.all([ensureModels([...NEED, "fiveLulu"]), F.luluReady()]); const all = Q.get("all") ? (await import("./settle.js")).ALL : ["myroom"], s = await C.hers({ got: all, day: +Q.get("day") || 0, ...(Q.get("night") === "1" ? { then: () => row("sign") } : {}), ...o }); return C.show(s); }
    if (EVENING[n]) { if (C.now()) setState("title"); return C.show(await evening({ end: () => again(n), ...EVENING[n], ...o })); } if (C.SCENES[n]) return void row(n, o); await Promise.all([ensureModels([...NEED, "fiveLulu"]), F.luluReady()]);
    const push = o.push || Q.get("push") || "swap", s = n === 2 ? new (await import("./two.js")).Two(o) : n === 3 ? new (await import("./three.js")).Three({ half: +Q.get("half") || 0, ...o }) : n === 4 ? await import("./four.js").then(async M => { await M.needFour(); return new M.Four({ boxes: +Q.get("boxes") || 0, over: Q.get("over") || "", way: Q.get("way") || "", ...o }); }) : n === 5 ? await import("./supper.js").then(async M => { await M.needSupper(); return Q.get("house") === "bath" ? new (await import("./bath.js")).Bath({ ...o }) : new M.Supper({ ...o }); }) : new (await import("./one.js")).One({ push: ["swap", "slide"].includes(push) ? push : "swap" }); C.show(s);
}
/** The last scene there is so far: once more? (a moment later: the scene is still in the middle of its own step) */
function again(n) { queueMicrotask(() => { if (!C.now()) return; setState("title"); HUD.showScreen("", [{ label: "Play it again", action: () => { HUD.hideScreen(); open(n); } }], { cls: "sm-title" }); }); }
/** One after the other, up to the last (o.to: up to that one), and then there's nothing any more */
async function row(n, { to = Q.get("to") || "", ...o } = {}) { const Z = C.rowOf(n); if (!Z.includes(to)) to = Z[Z.length - 1]; const R = Z.slice(Z.indexOf(n), Z.indexOf(to) + 1); for (const id of R) { const next = C.play(id, { ...(id === n && SAID[id] ? SAID[id]() : {}), ...(id === n ? o : {}) }); const m = R[R.indexOf(id) + 1]; if (m) C.soon(m); await next; } C.stop(); setState("title"); }
Object.assign(ctx.athome, { open, STILL, FEEL, shot, input });
open().catch(e => console.error("[athome]", e));
