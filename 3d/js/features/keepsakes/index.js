// features/keepsakes — 🧺 WHAT SHE BROUGHT HOME. Things of hers that stand about in the regular game, for a player who has something to remember them by. Everybody else sees nothing and loads nothing:
// this file is all that comes with the game, and it only asks (twice a second) whether there's anything to put out; the rest is fetched when there is.
//   home.js   in front of wherever her day starts, and on her car
//   hall.js   the city hall in her town, outside and in
//   bench.js  a bench on Ocean Parkway, and who gets up from it (hello.js: the horn; folk.js + poses.js: the people)
//   light.js  the lighthouse, its board, and a word here and there
// Nothing is announced, nothing pays, nobody else sees it. Never in Dina's mode. `?keepsakes=0` off. Save: store("keepsakes"). Tests: keepsakes, keepshall, keepsbench, keepslight.
import { ctx, on, hook } from "../../core/ctx.js";
import { store } from "../../core/save.js";

export const S = store("keepsakes", { coat: 0 });
export const SWITCH = { on: !(typeof location !== "undefined" && /[?&]keepsakes=0\b/.test(location.search)) };
const B = { how: "", t: 0, tries: 0, coming: null, parts: [] };
/** "lulu" | "them": which way it went · "": it hasn't, for her (the one place that is asked: ctx.storyDoor, fivemin/door.js) */
export function how() { try { const D = ctx.storyDoor, e = D && D.ended ? D.ended() : null; return e ? (e.how === "them" ? "them" : "lulu") : ""; } catch (e) { return ""; } }
const PARTS = [() => import("./home.js"), () => import("./hall.js"), () => import("./bench.js"), () => import("./light.js")];
function look() {
    B.how = SWITCH.on && ctx.enabled("keepsakes") && !(ctx.G && ctx.G.mode === "dina") ? how() : "";
    if (B.how && !B.coming && B.tries < 3) B.coming = Promise.all(PARTS.map(f => f())).then(m => { B.parts = m; }).catch(e => { B.coming = null; B.tries++; console.error("[keepsakes]", e); });
}
hook("prerender", dt => {
    if ((B.t -= dt || 0.016) <= 0) { B.t = 0.5; look(); for (const p of B.parts) if (p.look) p.look(B.how, S); }
    for (const p of B.parts) if (p.tick) p.tick(dt || 0.016);
});
on("story:ended", () => { B.t = 0; });
// (hall(town): what's different in that city hall, put here by hall.js · gone(id): this card isn't dealt at her clerk's window any more, careers/engine.js · front: somebody of hers sits in front · full({ x, z }): there's no room on that bench: bench.js)
ctx.keepsakes = { how: () => B.how, hall: () => null, front: false, full: () => false, gone: id => !!B.how && id === "ticket38", debug: { B, S, SWITCH, part: n => B.parts[n] } };
