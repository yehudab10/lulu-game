// features/robbery/careful.js — 🧠 WHAT MAKES A JOB GO WELL IS WHAT SHE DOES (ci/paywell; the owner 2026-12-23: "too strict").
// The game's half of players.js' three players — every one of these is something she does in the world, and somebody says it:
//   👀 she looked it over first   👀 Case it (a till, the ATM, the truck, the cage), or a few seconds close behind a mark / by a
//                                 car / a porch before she reaches (watch): CASE.off from that job's risk. Her own words tell
//                                 her how it looks (LINES.odds) — a look and a sentence, never a percent.
//   👗 she isn't what they saw    a face is remembered WITH the clothes it had on, and where (S.seenAt = { at, look, town }):
//                                 changed at a closet / a fitting room / the salon, or in the other town, it counts for little
//   🛋️ she lies low               the place calms down, her record fades (rules.js); Velvel and the 📱 say so
//   👛 the street gets tired      the same small street job over and over thins, and comes back by itself (TIRED)
//   ⚖️ a lawyer                    the court holds what it clawed back until the verdict (features/law/held.js)
import { ctx, on } from "../../core/ctx.js";
import { shared, saveSoon } from "../../core/save.js";
import { CASE, LINES, STATUS } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, pick, townId, log } from "./index.js";

// ── 👗 what she looks like to a witness right now ──
/** Her clothes + hair + a disguise, as one short key ("" when nothing can tell). */
export function lookNow() {
    if (RB.force.look != null) return RB.force.look;
    let o = "", h = "", c = 0;
    try { o = ctx.clothes && ctx.clothes.encode ? ctx.clothes.encode(ctx.clothes.current()).split(",").slice(0, 6).join(",") : ""; } catch (e) { /* no clothes */ }
    try { const s = shared.get(); h = `${s.luluHair || ""}/${(ctx.car && ctx.car.hairStyle) || ""}`; } catch (e) { /* no save */ }
    try { c = ctx.foot ? ctx.foot.lookCode | 0 : 0; } catch (e) { /* none */ }
    return `${o}|${h}|${c}`;
}
/** Somebody saw her: the face, the clothes, the town. */
export function sawHer(now = Date.now()) {
    S.seenAt.push({ at: now, look: lookNow(), town: townId() });
    if (S.seenAt.length > 40) S.seenAt.splice(0, S.seenAt.length - 40);
}
const fresh = () => { const cut = Date.now() - STATUS.recordDays * 86400000; S.seenAt = S.seenAt.filter(f => (typeof f === "number" ? f : f && f.at) >= cut); return S.seenAt; };
/** Her record as anybody here could recognize it now (rules.js › recordOf). */
export const recordHere = () => R.recordOf(fresh(), { look: lookNow(), town: townId() });
/** Has she changed since the last time somebody saw her at it? (null: nobody has, lately) */
export function changed() {
    const l = fresh();
    if (!l.length) return null;
    const last = l[l.length - 1];
    return typeof last === "object" && last.look != null ? last.look !== lookNow() : false;
}
/** A place's alert for the girl she is NOW. */
export const alertOf = (key, calm) => R.alertNow(S.places[key], Date.now(), calm, lookNow());

// ── 👀 she looked it over ──
const cased = () => (S.cased && typeof S.cased === "object" ? S.cased : (S.cased = {}));
export function caseDone(key) { cased()[key] = Date.now(); for (const k of Object.keys(S.cased)) if (Date.now() - S.cased[k] > CASE.hours * 3600000) delete S.cased[k]; saveSoon(); }
export const isCased = key => !!key && Date.now() - (cased()[key] || 0) < CASE.hours * 3600000;
/** One look is good for one job. */
export const caseUsed = key => { if (key) delete cased()[key]; };
// (the street: `watch(id)` every time she's near it — CASE.tail s of that and she has it figured out)
const W = { id: "", from: 0, last: -9 };
export function watch(id) {
    const t = ctx.time || 0;
    if (W.id !== id || t - W.last > 1.5) { W.id = id; W.from = t; W.said = false; }
    W.last = t;
    if (!W.said && t - W.from >= CASE.tail) {
        W.said = true;
        if (Math.random() < 0.5) try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(LINES.watched), 2); } catch (e) { /* */ }
        log("watched", { id });
    }
}
export const watched = id => (RB.force.watched != null ? !!RB.force.watched : W.id === id && (ctx.time || 0) - W.last < 1.5 && W.last - W.from >= CASE.tail);

/** How it looks, in her words (p: the chance it goes wrong — riskNow with her look at it counted). */
export function oddsLine(p) {
    const L = LINES.odds, l = p < 0.15 ? L.good : p < 0.3 ? L.fair : p < 0.5 ? L.poor : L.bad;
    const why = p >= 0.3 && changed() === false ? L.clothes : p >= 0.3 && recordHere() >= 1 ? L.name : null;
    return pick(why || l);
}

// ── 👛 the street gets tired of the same small job ──
export function streetPay(way, take) {
    if (!S.tired || typeof S.tired !== "object") S.tired = {};
    const n = R.tiredNow(S.tired[way]), k = R.tiredMult(way, n);
    S.tired[way] = { n: n + 1, at: Date.now() };
    if (k < 1) log("tired", { way, n: Math.round(n * 10) / 10, k: Math.round(k * 100) / 100 });
    return { take: take > 0 ? Math.max(1, Math.round(take * k)) : 0, thin: k < 1 };
}

// ── 🛋️ what to do about it: Velvel says it, the 📱 row shows it ──
/** The advice that fits her now ("" = nothing to worry about). */
export function advice() {
    if (!live() || recordHere() < 0.8) return "";
    return pick(changed() === false ? LINES.advice.clothes : LINES.advice.low);
}

export const carefulDebug = { lookNow, recordHere, changed, alertOf, caseDone, isCased, watch, watched, W, oddsLine, streetPay, advice };
on("boot", () => { if (ctx.rob && ctx.rob.debug) ctx.rob.debug.careful = carefulDebug; });
