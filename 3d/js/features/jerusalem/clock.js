// features/jerusalem/clock.js — 🕰️ ISRAEL'S CLOCK + WHERE SHE IS (ci/jerusalem; for stage 1 — features/abroad — to take over).
//
//   regionNow()   "us" | "il": `ctx.region` once stage 1 has set it (the ONE source of truth, ISRAEL.md), else the debug
//                 query `?abroad=il` → "il", else "us". Nothing here keeps its own flag beyond that query.
//   ilDate(d?)    Israel's wall clock as a Date whose LOCAL getters (getDay / getHours / getMinutes) read Israel's time:
//                 Jerusalem's real time, whatever the phone's own time zone is (it was "the phone's clock + 7 h": right on a
//                 phone in New York, but offline in Jerusalem the shuk was open on Shabbos at noon). A given date d, or a
//                 test's own ctx.worldDate, is New York's: + 7 h.
//
// TWO CLOCKS, on purpose:
//   • THE HOUR OF THE DAY is the SKY's (core/daytime.js — the 30-minute game day everything at home runs on, shared online):
//     what opens at eight opens when it is eight in the street. By the real clock + 7 h the shuk was open only from 1 am to
//     2 pm in New York — shut every evening anybody plays, at noon under a blue sky.
//   • THE CALENDAR is REAL: the weekday, the date, Shabbos, the hour Friday ends. So nothing keyed "once a day" (ilDate /
//     realIlHour) comes round again with a fast sky, and it is never Shabbos every three hours.
//   ilHour(d?)      the hour on the street, fractional (14.5 = 2:30 pm) — the sky's; with no game day running (or for a given
//                   date d) the real one.          realIlHour(d?)  Israel's real hour: for the calendar only.
//   shabbosIL(d?)   Shabbos in Jerusalem (candles → havdala, by month; real); with no d, Yom Tov too (yomTovIL).
//   thursdayNight() is tonight (or the night she is in) Israel's Thursday night? Real: Thursday 6 am → Friday 6 am.
//   shukState(d?)   "open" | "crush" (Friday) | "closed" | "shabbos".   shukSign() the word on a closed stall, true now.
//   IL.force        tests: { day, hour, month } pins Israel's clock — both of them (day 0 = Sunday).
// Also on `ctx.il` (clock + region) for other features.
import { ctx } from "../../core/ctx.js";
import { hourNow } from "../../core/daytime.js";
import { hebrewOf, classify, now as seasonNow } from "../seasons/calendar.js";

const QUERY = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : new URLSearchParams("");
export const IL = { OFFSET_H: 7, force: QUERY.get("ilDay") ? { day: +QUERY.get("ilDay") } : null };          // (`?ilDay=1`: every test page, scripts/smoke3d.js: else the whole suite keeps Shabbos every Friday)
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
const JLM = (() => { try { return new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }); } catch (e) { return null; } })();
const JN = { sec: -1, t: 0 };
/** Jerusalem now: the relay's clock online, else the device's (the moment, not its time zone). */
function jlmNow() {
    const on = !!(ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock), ms = on ? ctx.worldClock.now() : Date.now(), sec = Math.floor(ms / 1000);
    if (sec !== JN.sec) { const p = {}; for (const x of JLM.formatToParts(new Date(ms))) p[x.type] = +x.value; JN.t = new Date(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second).getTime(); JN.sec = sec; }
    return new Date(JN.t);
}
export function ilDate(d) {
    if (!d && JLM && (!ctx.worldDate || ctx.worldDate.own)) return jlmNow();
    return new Date((d || base()).getTime() + IL.OFFSET_H * 3600e3);
}
export function ilDay(d) { return IL.force && IL.force.day != null ? IL.force.day : ilDate(d).getDay(); }
export function realIlHour(d) { if (IL.force && IL.force.hour != null) return IL.force.hour; const t = ilDate(d); return t.getHours() + t.getMinutes() / 60; }
export function ilHour(d) { if (d || (IL.force && IL.force.hour != null)) return realIlHour(d); const h = hourNow(); return h != null ? h : realIlHour(); }
// Jerusalem's candle-lighting by month (hours, local; 40 min before sunset, summer time included) — close enough for a game
const CANDLES = [16.4, 16.85, 17.2, 18.75, 19.05, 19.3, 19.35, 19.0, 18.35, 17.55, 16.1, 16.05];
export function candleHour(d) { const m = IL.force && IL.force.month != null ? IL.force.month : ilDate(d).getMonth(); return CANDLES[m]; }
/** Yom Tov in Israel NOW: Israel's own days (one, where America keeps two: the second day of Pesach everybody there is back at work) and Israel's
 *  hours (candles there are lit at ten in the morning in New York). A day somebody pinned by name (seasons' preview, a group's host) is that day;
 *  a test that pins Israel's weekday pins this away. → { m, d, wd } or null */
const YT = { Tishri: [1, 2, 10, 15, 22], Nisan: [15, 21], Sivan: [6] };
let ytAt = "", ytWas = null;
function chagDay() {
    if (IL.force && IL.force.day != null) return null;
    const y = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; if (!y) return null;
    if (y.forced) return y.yomtov && y.heb ? { m: y.heb.m, d: y.heb.d, wd: y.wd } : null;
    const t = y.source === "pinned" ? ilDate(seasonNow()) : ilDate(), k = Math.floor(t.getTime() / 60000) + ":" + (IL.force ? IL.force.hour + "," + IL.force.month : ""); if (k === ytAt) return ytWas;
    const h = IL.force && IL.force.hour != null ? IL.force.hour : t.getHours() + t.getMinutes() / 60, c = CANDLES[IL.force && IL.force.month != null ? IL.force.month : t.getMonth()];
    const on = add => { const q = new Date(t.getFullYear(), t.getMonth(), t.getDate() + add, 12), b = hebrewOf(q); return b && YT[b.m] && YT[b.m].includes(b.d) ? { m: b.m, d: b.d, wd: q.getDay() } : null; };
    ytAt = k; return (ytWas = (h >= c && on(1)) || (h < c + 1.42 && on(0)) || null);
}
export const yomTovIL = () => { try { return !!chagDay(); } catch (e) { return false; } };
/** Shabbos in Jerusalem now: Friday from candle-lighting to Saturday's havdala (≈ candles + 1 h 25). With no date asked for: Yom Tov too, everybody rests the same. */
export function shabbosIL(d) {
    if (!d && yomTovIL()) return true;
    const day = ilDay(d), h = realIlHour(d), c = candleHour(d);
    return (day === 5 && h >= c) || (day === 6 && h < c + 1.42);
}
/** Thursday night, the big one (Tel Aviv's bar, the sem's late curfew): a night belongs to the day before it till 6 am. */
export function thursdayNight() { const day = ilDay(), h = realIlHour(); return (day === 4 && h >= 6) || (day === 5 && h < 6); }
/** Friday's early closing: 2 h before candles by the REAL clock it shuts for good (Shabbos is real); until then the Friday's
 *  sky days are Friday mornings — the crush runs from 9 — but never on past candle time in the sky: no shouting vendors in a
 *  Friday sunset. */
const fridayOver = d => ilDay(d) === 5 && realIlHour(d) >= candleHour(d) - 2;
/** The shuk now: Sun–Thu 8 am–9 pm; Friday from 7, the crush from 9, shut early (above); Shabbos shutters, till Sunday. */
export function shukState(d) {
    if (shabbosIL(d)) return "shabbos";
    const day = ilDay(d), h = ilHour(d);
    if (day === 6 || fridayOver(d)) return "closed";
    if (day === 5) return h < 7 || h >= candleHour(d) ? "closed" : h >= 9 ? "crush" : "open";
    return h >= 8 && h < 21 ? "open" : "closed";
}
/** Why a stall is shut: "shabbos" | "friday" (Shabbos is close) | "sunday" (Shabbos is out: tomorrow) | "night" | "" (open). */
export function shukShut() {
    const s = shukState();
    return s === "shabbos" ? s : s !== "closed" ? "" : fridayOver() ? "friday" : ilDay() === 6 ? "sunday" : "night";
}
/** What a shut stall wishes on Yom Tov (nobody says "Chag Sameach" on Yom Kippur). */
const chagIL = () => { const q = chagDay(), d = q && classify(q.m, q.d, q.wd)[0]; return d === "yomKippur" ? "G'MAR CHATIMA TOVA" : d === "roshHashana" ? "SHANA TOVA" : "CHAG SAMEACH"; };
/** What somebody over there says on Shabbos, on whatever rest day it IS ("It's Shabbos, motek" on Pesach; "eat something" on Yom Kippur). */
export function restSay(t) {
    const q = ilDay() === 6 ? null : (() => { try { return chagDay(); } catch (e) { return null; } })(); if (!q) return t;
    const yk = q.m === "Tishri" && q.d === 10, greet = yk ? "G'mar chatima tova" : q.m === "Tishri" && q.d < 3 ? "Shana tova" : "Chag sameach";
    const s = String(t).replace(/Shabbat shalom|Gut Shabbos/g, greet).replace(/Shabbos(?! elevator)/g, yk ? "Yom Kippur" : "Yom Tov");
    return yk ? s.replace(/ (Eat something|Sit, have a cookie|There's chulent|There's always chulent)[.,]/g, "") : s;
}
/** …as the word on its ✋. */
export function shukSign() {
    const w = shukShut();
    return w === "shabbos" ? `${yomTovIL() && ilDay() !== 6 ? chagIL() : "SHABBAT SHALOM"} — SHUTTERS DOWN` : w === "friday" ? "CLOSED · almost Shabbos" : w === "sunday" ? "CLOSED · opens Sunday" : `CLOSED · opens ${ilDay() === 5 ? 7 : 8} am`;
}
/** Yom Kippur over there: the one day even Tel Aviv is quiet. */
export const kippurIL = () => { try { const q = chagDay(); return !!(q && q.m === "Tishri" && q.d === 10); } catch (e) { return false; } };
ctx.il = { regionNow, kippurIL, ilDate, ilDay, ilHour, realIlHour, shabbosIL, yomTovIL, thursdayNight, shukState, shukShut, restSay, IL };
