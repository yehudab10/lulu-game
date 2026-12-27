// features/clothes/wrap.js — 🧣 THE WRAP BY THE DOOR (ci/outfits): at the Western Wall and in a shul a plain long wrap hangs on a hook, as it does there. In trousers, a short sleeve or a skirt at the knee she takes it
// by herself on the way in and hangs it back on the way out. Nobody says a word about it, nothing is written on the screen, nothing is saved; in clothes that cover all that nothing happens at all. Other players see it
// on her too (wear.js › lend).
import { ctx } from "../../core/ctx.js";
import { current, lend } from "./wear.js";
import { shortish } from "../lulu/wardrobe.js";
import { toLocal } from "../town/plan.js";
import { current as room } from "../interiors/engine.js";
let OLD = null;          // (jerusalem/oldcity.js: asked for the first time she walks there, when it is long loaded)
/** Is she in there? A shul's room; the prayer area at the Wall, from its low wall on. */
export function holyPlace() {
    if (ctx.state === "interior") { const r = room(); return r && r.def && r.def.id === "shul" ? "shul" : ""; }
    const p = ctx.foot && ctx.foot.active && ctx.foot.pos; if (!p || !ctx.town || !ctx.town.active || ctx.town.id !== "jerusalem") return "";
    if (!OLD) { OLD = {}; import("../jerusalem/oldcity.js").then(m => { OLD = m; }).catch(() => { OLD = null; }); }
    if (!OLD.atKotel || !OLD.atKotel(p.x, p.z)) return "";
    return toLocal(p.x, p.z).z > OLD.OC.part - 1.5 ? "wall" : "";
}
export function look() { const at = holyPlace(); lend(at && shortish(current()) ? "lent_wrap" : null); return at; }
setInterval(() => { try { look(); } catch (e) { console.error("[clothes] wrap", e); } }, 400);
export const wrapDebug = { look, holyPlace };
