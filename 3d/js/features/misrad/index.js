// ─────────────────────────────────────────────────────────────────────────
//  features/misrad — 🪟 WINDOW 4 (roadmap 107, ci/il-office; the plan: 3d/docs/next/ISRAEL2.md): City Hall on Yaffo has a door.
//    rules.js  pure: the line nobody can see, a homemade stamp's odds, what an errand pays (Node test `misradrules`)
//    state.js  her papers, what she came for
//    data.js   the papers + what is said about them
//  ctx.misrad = { on, has(paper), want(paper, who), check(paper) → { ok, kind, line }, papers: { kind, give, tear, name, all }, debug }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, setState, css } from "../../core/ctx.js";
import { say } from "../../core/dialog.js";
import { SWITCH, PAPERS, PIN } from "./data.js";
import * as M from "./state.js";
import * as R from "./rules.js";
import { ROOM } from "./room.js";
import { OX } from "./office.js";
import { DOOR } from "./lines.js";
import { CH } from "./chair.js";

const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
css("misrad", `.mis-form { filter: drop-shadow(0 4px 0 rgba(43,27,46,.35)); transform: rotate(3deg); } .mis-new { animation: misStamp .32s cubic-bezier(.2,.8,.2,1); transform-box: fill-box; transform-origin: center; } @keyframes misStamp { from { scale: 2.4; opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .mis-new { animation: none; } }`);
// ── the door on Yaffo ──
const D = { out: 0, at: null };
/** Sun-Thu 8 to 8, Friday till 1; never on Shabbos or Yom Tov. → "open" | "shut" | "holy" */
export function hours() {
    const I = ctx.il; try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); if ((I && I.shabbosIL && I.shabbosIL()) || (d && d.yomtov)) return "holy"; } catch (e) { /* no calendar */ }
    if (!I || !I.ilHour) return "open"; const h = I.ilHour(), w = I.ilDay(); return w === 6 ? "shut" : h >= 8 && h < (w === 5 ? 13 : 20) ? "open" : "shut";
}
const chased = () => !!((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing));
const door = () => (M.live() && inJlm() && ctx.town.spot ? ctx.town.spot("iriya") : null);
function doorPos() {
    const sp = door(), p = ctx.foot && ctx.foot.active && ctx.foot.pos; if (!sp || !p || chased()) return null; if (D.at && ctx.time < D.out && Math.hypot(p.x - D.at.x, p.z - D.at.z) < 2.5) return null; D.at = null;
    if (hours() === "open" && Math.hypot(sp.x - p.x, sp.z - p.z) < 24 && ctx.interiors[ROOM]) ctx.interiors[ROOM].warm(); return sp;
}
export async function enter() {
    const h = hours(), sp = door(); if (!sp) return false; if (h !== "open") { await say("City Hall", h === "holy" ? DOOR.holy : M.pick(DOOR.closed), { emoji: "🏛️", color: "#1F2D63" }); return false; }
    let ref = null; try { const n = ctx.world.road.nearest(sp.x, sp.z, ctx.car.s, {}); ref = { id: ROOM, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } catch (e) { /* no road */ }
    return ctx.interiors[ROOM].enter({ from: "foot", door: ROOM, exit: () => setState("footRun", { resume: "interior", door: ref }) });
}
on("interior:exit", e => { if (e && e.id === ROOM) { const p = ctx.foot && ctx.foot.pos; D.at = p ? { x: p.x, z: p.z } : null; D.out = ctx.time + 5; } });
on("boot", () => {
    if (ctx.town && ctx.town.allowState) ctx.town.allowState("interior");
    if (SWITCH.on && ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ pos: doorPos, r: 2.6, door: true, short: "CITY HALL", get walkIn() { return hours() === "open" ? { id: ROOM } : null; }, label: () => (hours() === "open" ? DOOR.enter : DOOR.shut), act: () => enter() });
    if (!SWITCH.on || !ctx.pins || !ctx.pins.add || ctx.pins.get(PIN.id)) return;
    ctx.pins.add({ id: PIN.id, name: PIN.name, icon: PIN.icon, cat: "town", town: "jerusalem", local: PIN.local, essential: true, hidden: () => !M.live() || !inJlm() });
    if (ctx.pins.good) ctx.pins.good(PIN.id, PIN.good);
});

ctx.misrad = {
    get on() { return M.live(); },
    has: p => M.live() && M.has(p), want: M.want, check: M.check,
    papers: { kind: M.kind, give: M.give, tear: M.tear, name: M.nameOf, all: () => Object.keys(PAPERS) },
    hours, enter, back: () => setState("footRun", { resume: "interior" }),
    debug: { S: M.S, F: M.F, R, PAPERS, OX, CH, reset() { Object.assign(M.S, { papers: {}, wants: {}, torn: 0, visits: 0, done: 0, geula: 0, file: null, chair: 0, forged: 0, errand: null, client: null, wait: 0, day: "", today: 0, earned: 0, sat: "", met: 0, spudDay: "", spuds: 0 }); M.saveSoon(); } },
};
