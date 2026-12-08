// features/purpose/week.js — 📅 STAGE 2a: THE WEEK (ci/purpose; plan 3d/docs/next/ci-purpose.md › 2a; the owner's decision 4:
// "the Thursday shop + the Friday bakery run are gameplay; the Shabbos meal stays off-screen").
// Ima's list learns the weekday through day's LIST_HOOKS (it names the day's ERRAND; the job + the silly one are the hash's,
// as before): Thursday = the big shop at Glatt Mahal (market's own errand — her own groceries ride along: the trunk
// matters), Friday = a challah from Challah-Day Inn + flowers from Flowers by Friday before the shops close, Sunday =
// Abba's dry cleaning in town. Other days: the hash, as before. Abroad / Dina's mode / switch off: nothing named.
// Nothing holy is touched or rewarded: an errand for the house, paid like every list item (day's own PAY).
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { LIST_HOOKS } from "../day/index.js";
import { WEEK, L } from "./data.js";

/** yyyymmdd → 0 (Sun) … 6 (Sat). */
export const weekday = d => new Date(Math.floor(d / 10000), (Math.floor(d / 100) % 100) - 1, d % 100).getDay();
const yyyymmdd = (t = new Date()) => t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate();
/** The list's date WITHOUT asking ctx.day.today (that re-checks every errand's can() — which asks this: a loop). */
const dayNum = () => { const o = ctx.day && ctx.day.debug && ctx.day.debug.S ? ctx.day.debug.S.dateOverride : null; return o != null ? o : yyyymmdd(); };

// ── Friday's two stops (one errand, two parts: its text + its beam follow what's left) ──
const F = store("purposeWeek", { day: -1, bakery: false, flowers: false });          // (saved: a reload mid-Friday keeps the bakery stop)
function fresh() { const d = dayNum(); if (F.day !== d) { F.day = d; F.bakery = false; F.flowers = false; saveSoon(); } }
export const FRIDAY = {
    id: WEEK.friday.id, kind: "event", ev: "purpose:friday", icon: "💐", short: "Challah + flowers",
    get place() { fresh(); return F.bakery ? null : "bakery"; },                 // (the beam over Challah-Day Inn; flowers have no town spot)
    get text() { fresh(); return F.bakery ? L.fridayFlowers : F.flowers ? L.fridayBakery : L.fridayBoth; },
    ima: L.fridayIma,
};

/** Wire stage 2a. `live` = stage 2 is on for her right now. */
export function initWeek(live) {
    on("boot", () => {
        if (!ctx.day || !ctx.day.addItem) return;
        ctx.day.addItem("errand", Object.assign(FRIDAY, { can: () => live() && FRIDAY_OK() }));
    });
    LIST_HOOKS.errand.push((d, ids) => {
        if (!live() || (ctx.region && ctx.region.abroad)) return null;
        const id = WEEK.byDay[weekday(d)];
        return id && ids.includes(id) ? id : null;
    });
    const part = k => {
        if (!live()) return;
        fresh();
        if (F[k]) return;
        F[k] = true; saveSoon();
        if (F.bakery && F.flowers) emit("purpose:friday", { day: F.day });
    };
    on("shops:good", e => { if (e && e.place === "bakery") part("bakery"); });
    on("storefronts:act", e => { if (e && e.id === WEEK.friday.flowers) part("flowers"); });
}
/** Friday's errand only where both stops are (Midwood has the bakery + the florist) — the list's pool on other days never
 *  sees it (its can() is false), so nobody's hash moves when the switch is off. */
const FRIDAY_OK = () => { try { return weekday(dayNum()) === 5; } catch (e) { return false; } };

export const WEEK_DBG = { F, weekday };
