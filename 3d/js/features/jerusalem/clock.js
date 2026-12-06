// features/jerusalem/clock.js — 🕰️ ISRAEL'S CLOCK + WHERE SHE IS (ci/jerusalem; for stage 1 — features/abroad — to take over).
//
//   regionNow()   "us" | "il": `ctx.region` once stage 1 has set it (the ONE source of truth, ISRAEL.md), else the debug
//                 query `?abroad=il` → "il", else "us". Nothing here keeps its own flag beyond that query.
//   ilDate(d?)    Israel's wall clock as a Date whose LOCAL getters (getDay / getHours / getMinutes) read Israel's time:
//                 the game's clock (the world clock online — ctx.worldDate — else the device's, i.e. New York) + 7 h.
//   ilHour(d?)    Israel's hour, fractional (14.5 = 2:30 pm).  shabbosIL(d?) Shabbos in Jerusalem (candles → havdala, by month).
//   shukState(d?) "open" | "crush" (Friday morning) | "closed" (night, Friday afternoon) | "shabbos".
//   IL.force      tests: { day, hour } pins Israel's clock (day 0 = Sunday).
// Also on `ctx.il` (clock + region) for other features.
import { ctx } from "../../core/ctx.js";

export const IL = { OFFSET_H: 7, force: null };
const QUERY = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : new URLSearchParams("");
/** Where she is: ctx.region (stage 1) wins; until it exists, the debug query. */
export function regionNow() {
    const R = ctx.region;
    if (R && typeof R === "object" && typeof R.id === "string") return R.id;          // (stage 1: features/abroad/region.js)
    if (typeof R === "string" && R) return R;
    return QUERY.get("abroad") === "il" ? "il" : "us";
}
/** The debug entry: `?abroad=il&town=jerusalem` → "jerusalem" (else null). */
export function debugTown() { return QUERY.get("abroad") === "il" && QUERY.get("town") === "jerusalem" ? "jerusalem" : null; }

const base = () => (ctx.worldDate ? ctx.worldDate() : new Date());
export function ilDate(d = base()) { return new Date(d.getTime() + IL.OFFSET_H * 3600e3); }
export function ilDay(d) { return IL.force && IL.force.day != null ? IL.force.day : ilDate(d).getDay(); }
export function ilHour(d) { if (IL.force && IL.force.hour != null) return IL.force.hour; const t = ilDate(d); return t.getHours() + t.getMinutes() / 60; }
// Jerusalem's candle-lighting by month (hours, local; 40 min before sunset, summer time included) — close enough for a game
const CANDLES = [16.4, 16.85, 17.2, 18.75, 19.05, 19.3, 19.35, 19.0, 18.35, 17.55, 16.1, 16.05];
export function candleHour(d) { const m = IL.force && IL.force.month != null ? IL.force.month : ilDate(d).getMonth(); return CANDLES[m]; }
/** Shabbos in Jerusalem now: Friday from candle-lighting to Saturday's havdala (≈ candles + 1 h 25). */
export function shabbosIL(d) {
    const day = ilDay(d), h = ilHour(d), c = candleHour(d);
    return (day === 5 && h >= c) || (day === 6 && h < c + 1.42);
}
/** The shuk now: Sun–Thu 8 am–9 pm; Friday the crush from 9 till it shuts ~2 h before candles; Shabbos shutters. */
export function shukState(d) {
    if (shabbosIL(d)) return "shabbos";
    const day = ilDay(d), h = ilHour(d);
    if (day === 6) return "closed";
    if (day === 5) return h < 7 ? "closed" : h >= candleHour(d) - 2 ? "closed" : h >= 9 ? "crush" : "open";
    return h >= 8 && h < 21 ? "open" : "closed";
}
ctx.il = { regionNow, ilDate, ilDay, ilHour, shabbosIL, shukState, IL };
