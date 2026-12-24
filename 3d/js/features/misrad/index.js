// ─────────────────────────────────────────────────────────────────────────
//  features/misrad — 🪟 WINDOW 4 (roadmap 107, ci/il-office; the plan: 3d/docs/next/ISRAEL2.md): City Hall on Yaffo has a door.
//    rules.js  pure: the line nobody can see, a homemade stamp's odds, what an errand pays (Node test `misradrules`)
//    state.js  her papers, what she came for
//    data.js   the papers + what is said about them
//  ctx.misrad = { on, has(paper), want(paper, who), check(paper) → { ok, kind, line }, papers: { kind, give, tear, name, all }, debug }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on } from "../../core/ctx.js";
import { SWITCH, PAPERS, PIN } from "./data.js";
import * as M from "./state.js";
import * as R from "./rules.js";

const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
on("boot", () => {
    if (!SWITCH.on || !ctx.pins || !ctx.pins.add || ctx.pins.get(PIN.id)) return;
    ctx.pins.add({ id: PIN.id, name: PIN.name, icon: PIN.icon, cat: "town", town: "jerusalem", local: PIN.local, essential: true, hidden: () => !M.live() || !inJlm() });
    if (ctx.pins.good) ctx.pins.good(PIN.id, PIN.good);
});

ctx.misrad = {
    get on() { return M.live(); },
    has: p => M.live() && M.has(p), want: M.want, check: M.check,
    papers: { kind: M.kind, give: M.give, tear: M.tear, name: M.nameOf, all: () => Object.keys(PAPERS) },
    debug: { S: M.S, F: M.F, R, PAPERS, reset() { Object.assign(M.S, { papers: {}, wants: {}, torn: 0, visits: 0, done: 0, geula: 0, file: null, chair: 0, forged: 0 }); M.saveSoon(); } },
};
