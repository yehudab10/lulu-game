// features/wallst/who.js — WHO SHE IS, to Gelt Street (features/react's facts, ctx.corp's rung, the mayor's office): a person
// here greets a known crook, a CEO, the mayor — or nobody in particular — with their own line. Read only, all guarded.
import { ctx } from "../../core/ctx.js";
import { isMayor } from "../careers/mayoroffice.js";

/** → "mayor" | "ceo" | "crook" | "" (the first that's true). */
export function whoIs() {
    try { if (isMayor("midwood") || isMayor("lakewood")) return "mayor"; } catch (e) { /* no office */ }
    try { const j = ctx.corp && ctx.corp.on && ctx.corp.job ? ctx.corp.job() : null; if (j && j.rung >= 4) return "ceo"; } catch (e) { /* no job */ }
    try { const R = ctx.react; if (R && R.on !== false && R.level && Math.max(R.level("crooked", "precinct") | 0, R.level("crooked", "street") | 0) >= 2) return "crook"; } catch (e) { /* no facts */ }
    return "";
}
const pick = a => a[Math.floor(Math.random() * a.length)];
/** A line for `who` from `lines` = { mayor: [...], ceo: [...], crook: [...], any: [...] }. */
export function lineFor(lines, who = whoIs()) { return pick((who && lines[who]) || lines.any); }

/** What the street's people say when they spot her (street.js + the rooms' greeters). */
export const GREET = {
    mayor: ["Is that the MAYOR? On Gelt Street? Somebody's getting a contract.", "Madam Mayor! Lovely day for a bond issue.", "The mayor's here. Everybody look honest."],
    ceo: ["A CEO! Walking! With her own legs!", "That's the one from the Shmooze. The boss. Smile, Mendy.", "Ooh, corner office shoes."],
    crook: ["Hold your wallet. No — hold MY wallet.", "I know that face. The Shmooze had that face.", "Watch her. She looks like she knows where the money's buried."],
    any: ["Excuse me, coming through, I have a FEELING about Kugel Air.", "Out of the way, kid, this is a business street.", "Knish? No time. Time is money. Knish is also money.", "Don't stand on the sidewalk, the sidewalk is for walking FAST."],
};
