// features/abroad/region.js — 🌍 ctx.region: WHERE SHE IS, the one source of truth (roadmap 49, ISRAEL.md › ctx.region).
//
//   ctx.region.id        "us" (default) | "il"          — saved: a reload abroad starts abroad
//   ctx.region.abroad    id !== "us"
//   ctx.region.allows(kind)  false abroad for anything in data.js › US_ONLY (Tuvia, City Hall, side jobs, the Fixer, a
//                        JFK taxi run…) — THE GATE: every feature asks this one function, never its own flag
//   ctx.region.set(id, why)  only features/abroad calls it (landing, a deport, the debug entry); emits "region" { id, from, why }
//   ctx.region.ilTime()  Israel's REAL clock, for the calendar (New York + 7 h): { h (0–24, fractional), dow (0 = Sunday), shabbos,
//                        date } + label "14:05": the time a person there would tell her = the hour of the sky (ctx.il.ilHour)
//   ctx.region.label(id) "Israel" | "America"
// Abroad, she is IN AN ACTIVITY (core/ctx.js › one activity at a time): every scheduler that asks ctx.engaged() — robberies,
// snatchers, the Fixer's / jobs' phone offers, payphones, cameos, street scenes, the Shabbos call — goes quiet by itself.
import { ctx, emit, addActivity } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { US_ONLY, IL, SWITCH } from "./data.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
/** ?abroad=1 / ?abroad=il turns the trip on for this page (tests, a look); ?abroad=il also starts her in Israel. */
const QA = Q.get("abroad");
if (QA === "1" || QA === "il" || QA === "on") SWITCH.on = true;
if (QA === "0" || QA === "off") SWITCH.on = false;            // (the kill switch for a page: no counter, no 📱 row, no passport line)
// (the test page: like every feature, off in OTHER features' tests unless asked for — ?abroad=1 or &enable=abroad —, so the
//  hall's counter, the Permits window's passport line and the 📱 row don't change what those tests measure)
if (ctx.TEST && QA == null && !ctx.enabled("abroad")) SWITCH.on = false;

export const S = store("abroad", { region: "us", at: "", passport: null, ticket: null, trips: 0, fav: null, favDay: "", seen: {}, log: [] });
if (S.region !== "us" && S.region !== "il") S.region = "us";
// (the debug entry stage 2 uses: ?abroad=il[&town=jerusalem] — she's in Israel from the first frame)
if (QA === "il") S.region = "il";

const NAMES = { us: "America", il: "Israel" };
const ONLY = new Set(US_ONLY);

export const region = {
    get id() { return SWITCH.on || S.region !== "us" ? S.region : "us"; },
    get abroad() { return this.id !== "us"; },
    /** Can `kind` (a contact id / an offer kind) happen where she is? (US_ONLY things only in America) */
    allows(kind) { return !(this.abroad && ONLY.has(String(kind || ""))); },
    label: id => NAMES[id || region.id] || "somewhere",
    set(id, why = "") {
        if (id !== "us" && id !== "il") return false;
        const from = S.region;
        if (from === id) return true;
        S.region = id; saveSoon();
        S.log.push({ ev: "region", id, from, why, t: Date.now() }); if (S.log.length > 40) S.log.shift();
        emit("region", { id, from, why });
        return true;
    },
    ilTime,
    US_ONLY,
};
/** Israel's clock: Jerusalem's real time (features/jerusalem/clock.js); a given moment t, or without that feature: New York + 7 h. */
export function ilTime(t) {
    const d = t == null && ctx.il && ctx.il.ilDate ? ctx.il.ilDate() : new Date((t == null ? Date.now() : t) + IL.dh * 3600000);
    const h = d.getHours() + d.getMinutes() / 60, F = ctx.il && ctx.il.IL && ctx.il.IL.force, dow = F && F.day != null ? F.day : d.getDay();
    const sh = IL.shabbos, shabbos = !F && ctx.il && ctx.il.shabbosIL ? ctx.il.shabbosIL() : (dow === 5 && h >= sh.friFrom) || (dow === 6 && h < sh.satTo);
    const m = Math.floor((ctx.il && ctx.il.ilHour ? ctx.il.ilHour() : h) * 60 + 1e-6);
    return { h, dow, shabbos, label: `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`, date: d };
}
ctx.region = region;
// abroad = an activity: nothing American is offered or started while she's overseas (except features/abroad's own)
addActivity("abroad", () => region.abroad);
