// features/earn/common.js — the small helpers every ci/earn job shares: the save, the real day's ledgers, where she is,
// and ONE objective chip per job (the HUD's objective line — never a new panel).
import { ctx } from "../../core/ctx.js";
import { store } from "../../core/save.js";
import * as H from "../../hud.js";
import { addCoins } from "../../core/driving.js";
import { beaconAt } from "../openworld/marks.js";
import { FIRST_JOB, thin } from "./data.js";

export const E = store("earn", { seen: {}, d: "", paid: 0, since: 0 });
export const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** Today's ledger for job kind `k`: { d, n, coins } (a new real day → a fresh one). */
export function dayLedger(k) { const key = dayKey(); if (!E[k] || E[k].d !== key) E[k] = { d: key, n: 0, coins: 0 }; return E[k]; }
export const live = () => ctx.enabled("earn") && !!ctx.G && ctx.G.mode !== "dina";
export const inTown = () => !!(ctx.town && ctx.town.active);
export const townId = () => (inTown() && ctx.town.id) || null;
export const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
export const herPos = () => (onFoot() ? ctx.foot.pos : ctx.car && ctx.car.pos);
export const busy = () => !!(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || !!(ctx.hustle && ctx.hustle.job);
/** pay[0] … pay[1]: the top within `quick` seconds, the bottom from `slow` on. */
export const payBy = (pay, secs, quick, slow) => Math.round(pay[1] - (pay[1] - pay[0]) * Math.max(0, Math.min(1, (secs - quick) / Math.max(1, slow - quick))));
export const dist = m => (m > 300 ? `${(m / 1609).toFixed(1)} mi` : m > 25 ? `${Math.round(m)} m` : "here!");

/** 🐢 THE SLOW HOURS (golden rule 14 › No hard limits either; ci/limits): a job past the day's `free` full-pay ones still
 *  happens and still pays — each one past keeps THIN of the last (a gentle slope) down to a floor, never nothing (golden rule
 *  14 › More never makes less; golden rule 5 by economics: the floor pays no better than an honest hour). */
export { THIN, thin, slope, SLOPE } from "./data.js";

/** The light over each job's goal: its chip's arrow points at it. */
const LIGHT = { delivery: "earn:dv", ride: "earn:rd", valet: "earn:va", lost: "earn:lf", refael: "parking:rf" };
/** One objective chip: c = { el, text } kept by the caller. html null → removed. */
export function chip(c, id, emoji, html) {
    const def = ctx.states[ctx.state];
    if (html == null || !def || !def.hud) { if (c.el) { c.el.remove(); c.el = null; c.text = ""; } return; }
    if (!c.el) { c.el = document.createElement("div"); c.el.className = "earn-chip day-chip"; H.hudSlot("left").appendChild(c.el); c.text = "";
        H.objective(c.el, { prio: H.OBJ.errand, id, icon: emoji, badge: false, at: LIGHT[id] ? () => beaconAt(LIGHT[id]) : null }); }
    if (html !== c.text) { c.text = html; c.el.innerHTML = html; }
}
/** A family's name in the plural: the Goldbergs, the Grosses, the Katzes. */
export const fams = n => (/(s|z|x|sh|ch)$/i.test(n) ? n + "es" : n + "s");
/** Pay a finished job: `pay` coins as `why`, plus 🌅 FIRST_JOB once a real day (the first job of the day) → the text to add
 *  to the job's own toast ("" when there's no bonus) — so the bonus never makes a pop-up of its own. */
export function payJob(pay, why) {
    addCoins(pay, why);
    const L = dayLedger("fj");
    if (L.n > 0 || !(FIRST_JOB > 0)) return "";
    L.n = 1; L.coins = FIRST_JOB;
    addCoins(FIRST_JOB, "earn:firstjob");
    return ` · 🌅 first job today +${FIRST_JOB}`;
}
