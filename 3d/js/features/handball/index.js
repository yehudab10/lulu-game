// features/handball — 🧱 THE HANDBALL WALL in the harbor park (ci/playable-out, owner 2026-12-27; every New York park has one). ✋ hits the ball at the wall;
// it comes back; hit it again before it bounces twice. Alone: how long she keeps it up. A friend walks onto the court and joins; Faigy is there by day.
//   index.js this (all that loads with the game) · rules.js the ball, the points, the local's level (pure) · game.js the play, what is drawn, friends (d.x.hw)
// Nothing pays but a first; walking off ends it; no ball on Shabbos / Yom Tov.
import { ctx, on, hook } from "../../core/ctx.js";
import { store } from "../../core/save.js";
import { WALL } from "../chopper/data.js";
import { ORIGIN } from "../manhattan/data.js";
import { holyNow } from "../storefronts/hours.js";

export const SWITCH = { on: !(typeof location !== "undefined" && /[?&]handball=0\b/.test(location.search)) };
export const S = store("handball", { best: 0, won: 0, lost: 0 });
export const B = { game: null, coming: null, tries: 0, t: 0, holy: null };
export const holy = () => (B.holy != null ? B.holy : (() => { try { return holyNow(); } catch (e) { return false; } })());
const on_ = () => SWITCH.on && ctx.enabled("handball");
/** She's on foot near the wall? */
function near() {
    if (ctx.state !== "footRun" || !ctx.foot || !ctx.foot.active || !ctx.foot.pos || !ctx.town || !ctx.town.active || ctx.town.id !== "manhattan" || (ctx.G && ctx.G.mode === "dina")) return false;
    const p = ctx.foot.pos; return Math.hypot(p.x - ORIGIN.x - WALL.x, p.z - ORIGIN.z - WALL.z - 5) < 45;
}
hook("prerender", dt => {
    if (!on_() || ctx.paused) return;
    if ((B.t -= dt || 0.016) <= 0) {
        B.t = 0.5; const n = near() && !holy();
        if (n && !B.game && !B.coming && B.tries < 3) B.coming = import("./game.js").then(m => { B.game = m; B.coming = null; }).catch(e => { B.coming = null; B.tries++; console.error("[handball]", e); });
        if (B.game) B.game.look(n);
    }
    if (B.game) B.game.tick(dt || 0.016);
});
on("town:leave", () => { if (B.game) B.game.look(false); });
on("run:start", () => { if (B.game) B.game.look(false); });
ctx.handball = { get on() { return on_(); }, get debug() { return { B, S, G: B.game && B.game.G, game: B.game }; } };
