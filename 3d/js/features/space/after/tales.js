// features/space/after/tales.js: 🌌 what she did on the ground, up there. Read live from what the other features already know about her, nothing kept twice.
//   ctx.space.after.tales          → [{ id, fact, vayter, lulu }], the most telling first (every sentence is whole and ready to say)
//   ctx.space.after.tale("vayter") → { id, fact, line } the next one for him (or "lulu" at the window), not one of the last ones as long as there's another
import { ctx } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import * as R from "./rules.js";

const g = (f, d = 0) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } }, len = v => (Array.isArray(v) ? v.length : 0), low = t => String(t || "").trim().slice(0, 40);
/** Somebody in town who isn't talking to her these days: his name. */
const angry = () => { const E = ctx.react; if (!E || !E.on) return ""; const id = Object.keys(E.CAST).find(k => k !== "ima" && E.cold(k)); return id ? low(E.person(id).name) : ""; };
/** A sign down there with her name on it: a street she renamed, a bench, a hospital wing. (Nothing in a shul or a yeshiva.) */
const street = () => { const B = ctx.bigidea, r = B && B.on && g(() => B.debug.S.runs.find(x => x.st === "on" && !x.by && x.idea && x.idea.do === "rename"), null); if (r) return "Lulu's " + low(B.ideas.THINGS && B.ideas.THINGS[r.idea.what] ? B.ideas.THINGS[r.idea.what].bare : "street").replace(/^the /, ""); const P = g(() => ctx.power.plaques.mine(), []).find(p => ["bench", "league", "wing"].includes(p.kind)); return P ? low(P.text) : ""; };
/** Everything the tales need to know, now. */
export function facts(S) {
    const homes = g(() => ctx.realestate.owned(), []), shops = g(() => ctx.playershops.mine(), []), rides = g(() => (ctx.works.on ? ctx.works.mine() : []), []), here = l => l.filter(x => x && (x.town || "midwood") === "midwood").length;
    return {
        wanted: g(() => (ctx.law.warrants || []).length > 0, false), angry: g(angry, ""), jar: S.said.includes("ima:jar:0"), street: g(street, ""), lit: here(homes) + here(shops) + len(rides), homes: len(homes), shops: len(shops) > 0, ride: len(rides) > 0,
        ship: g(() => (ctx.yacht.on && ctx.yacht.owned ? low(ctx.yacht.name) || "the ship" : ""), ""), chopper: g(() => !!(ctx.chopper.on && ctx.chopper.debug.S.mine), false), bunker: g(() => !!ctx.bunker.own, false), evil: g(() => ctx.evil.running().length > 0, false),
        guards: g(() => ctx.bigshot.on && ctx.bigshot.people().length > 0, false), kugel: g(() => !!(ctx.kugel.on && ctx.kugel.knows), false), pet: g(() => { const p = ctx.pets.active && (typeof ctx.pets.active === "function" ? ctx.pets.active() : ctx.pets.active); return p ? low(p.name) : ""; }, ""), trips: S.n,
    };
}
export const all = S => R.tales(facts(S));
export function tale(S, who = "vayter") { const t = R.tale(all(S), who === "lulu" ? "lulu" : "vayter", S.up); saveSoon(); return t; }
