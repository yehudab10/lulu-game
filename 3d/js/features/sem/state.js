// features/sem/state.js — 🍋 HER SEM, the state (ci/sem): enrolled or not, Israel's clock (curfew, the classes, meals), what
// she did today (a class sat, the schnitzel, her chessed visit), and the boosts it gives — all existing perks (features/perks),
// never coins. Save: store("sem"). The HOURS (classes, meals, curfew) are the sky's (ctx.il.ilHour); every day key is ISRAEL'S
// REAL date, so "once a day" means once a real Jerusalem day, however many mornings the sky makes of it.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import * as ST from "../ilhotel/stays.js";
import { CLOCK, GIVES, TODAY, HOME, CHESSED, BED, NAME, SWITCH, PIN } from "./data.js";

export const S = store("sem", { enrolled: 0, by: "", at: 0, chessed: 0, chessedDay: "", classes: {}, meal: "", imaDay: "", late: 0, sneaked: 0, caught: 0, onTime: 0, lastCurfew: "", onDay: "", ruchie: 0 });
export const LOG = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 80) LOG.shift(); };
export const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || !!G.dina || /^dina/.test(ctx.state || ""); };
/** The feature is on: THE SWITCH, never in Dina's mode. */
export const on = () => SWITCH.on && !dina();

// ── Israel's clock ──
const il = () => ctx.il || null;
export function ilHour() { const I = il(); if (I && I.ilHour) return I.ilHour(); const d = new Date(Date.now() + 7 * 3600000); return d.getUTCHours() + d.getUTCMinutes() / 60; }
const realHour = () => { const I = il(); return I && I.realIlHour ? I.realIlHour() : ilHour(); };
export function ilDay() { const I = il(); return I && I.ilDay ? I.ilDay() : new Date(Date.now() + 7 * 3600000).getDay(); }
export const shabbos = () => { const I = il(); return !!(I && I.shabbosIL && I.shabbosIL()); };
/** Israel's real date as a key ("2026-12-07"); before 5 am (real) it's still yesterday (a late night is the same night). */
export function ilDayKey() {
    const I = il(), d = I && I.ilDate ? I.ilDate() : new Date(Date.now() + 7 * 3600000);
    d.setTime(d.getTime() + ((ilDay() - d.getDay() + 7) % 7) * 864e5);          // (a pinned clock — tests' IL.force — moves the date too)
    if (realHour() < 5) d.setTime(d.getTime() - 864e5);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
const fmt = h => { const hh = Math.floor(h) % 24, mm = Math.round((h % 1) * 60); const ap = hh >= 12 ? "pm" : "am", h12 = hh % 12 || 12; return mm ? `${h12}:${String(mm).padStart(2, "0")} ${ap}` : `${h12} ${ap}`; };
const thursday = () => { const I = il(); return !!(I && I.thursdayNight && I.thursdayNight()); };
/** Tonight's curfew (Thursday night: half past midnight). */
export const curfewHour = () => (thursday() ? CLOCK.curfewThu : CLOCK.curfew);
/** Is it after curfew now (until the morning)? */
export function isCurfew() {
    const h = ilHour();
    if (h >= CLOCK.wakeup) return !thursday() && h >= CLOCK.curfew;                // (Thursday night runs on past midnight)
    return thursday() ? h >= CLOCK.curfewThu - 24 : true;
}
/** Walking into the dorm "on time" (the evening, before curfew). */
export const onTime = () => { const h = ilHour(); return h >= CLOCK.onTime && !isCurfew(); };
const classDay = () => { const d = ilDay(); return d >= 0 && d <= 4; };
/** The class on now ({ id, name, from, to }) or null — never Friday / Shabbos. */
export function classNow() { if (!classDay() || shabbos()) return null; const h = ilHour(); return CLOCK.classes.find(c => h >= c.from && h < c.to) || null; }
/** The next class today, as a time ("3 pm"), or "". */
export function classNext() { if (!classDay() || shabbos()) return ""; const h = ilHour(), c = CLOCK.classes.find(x => x.from > h); return c ? fmt(c.from) : ""; }
const classKey = c => `${ilDayKey()}:${c.id}`;
export const classDone = () => { const c = classNow(); return !!(c && S.classes[classKey(c)]); };
/** She sat through class c: ☕ Coffee from the urn (once a class). */
export function classSat(c) {
    if (!c) return false;
    const k = classKey(c);
    if (S.classes[k]) return false;
    S.classes = Object.fromEntries(Object.entries(S.classes).filter(([key]) => key.startsWith(ilDayKey())));
    S.classes[k] = 1; saveSoon();
    try { if (ctx.perks && ctx.perks.give) ctx.perks.give(GIVES.classPerk, { from: NAME.name }); } catch (e) { /* */ }
    emit("sem:class", { phase: "done", id: c.id });
    emit("stat", { id: "semClasses", n: 1 });
    note("class", { id: c.id });
    return true;
}
export function mealNow() { const h = ilHour(); return CLOCK.meals.find(m => h >= m.from && h < m.to) || null; }
/** 🍽️ The schnitzel: Fed, once an Israel day. */
export function fed() {
    if (S.meal === ilDayKey()) return false;
    S.meal = ilDayKey(); saveSoon();
    try { if (ctx.perks && ctx.perks.give) ctx.perks.give(GIVES.mealPerk, { from: NAME.name }); } catch (e) { /* */ }
    emit("sem:meal", {});
    note("meal", {});
    return true;
}

// ── enrolled: Ima signed her up; the first walk in, she's on the list ──
export function enrol(by) {
    if (S.enrolled) return false;
    S.enrolled = 1; S.by = by; S.at = Date.now(); saveSoon();
    emit("sem:enrol", { by });
    emit("stat", { id: "semEnrolled", n: 1 });
    note("enrol", { by });
    text(HOME.ima.first, 9);
    return true;
}
/** A text from Ima (📱 Messages — the phone's own system; nothing new on screen). */
export function text(msg, delay = 0) {
    const go = () => { try { if (on() && ctx.phone && ctx.phone.text) ctx.phone.text({ from: "Ima", emoji: "👩", color: "#EC407A", msg, dur: 4.6 }); } catch (e) { /* no phone */ } };
    if (delay > 0) setTimeout(go, ctx.TEST ? 200 : delay * 1000); else go();
    note("text", { msg: String(msg).slice(0, 40) });
}
/** Ima about sem: once an Israel day (her morning in the dorm). */
export function imaDaily() {
    const k = ilDayKey();
    if (!S.enrolled || S.imaDay === k) return false;
    S.imaDay = k; saveSoon();
    const L = HOME.ima.daily;
    text(L[(Object.keys(S.classes).length + (S.chessed | 0)) % L.length], 6);
    return true;
}

// ── her bed: Jerusalem's `beds` row with owner "sem" (ilhotel's ONE stays engine) ──
export const bedPlace = () => ST.PL_.byId[BED.id] || ST.placesOf(ctx.town && ctx.town.towns ? ctx.town.towns.jerusalem : null).find(p => p.id === BED.id) || null;
export const dormStay = () => { const P = bedPlace(); return P ? ST.stayAt(P) : null; };

// ── curfew ──
/** How the night ended: "onTime" | "ownedUp" | "caught" | "sneaked" (stats + Ima's line after a caught). */
export function curfewResult(how) {
    const k = ilDayKey();
    if (how === "caught" || how === "ownedUp") { S.caught = (S.caught | 0) + 1; if (S.lastCurfew !== k + ":c") text(HOME.ima.late, 5); S.lastCurfew = k + ":c"; }
    else if (how === "sneaked") S.sneaked = (S.sneaked | 0) + 1;
    else if (how === "onTime") { if (S.onDay === k) return; S.onDay = k; S.onTime = (S.onTime | 0) + 1; }      // (home on time counts once a real day: purpose's sem year adds it up)
    saveSoon();
    emit("stat", { id: "semCurfew_" + how, n: 1 });
    note("curfew", { how });
}

// ── chessed ──
export const chessedToday = () => S.chessedDay === ilDayKey();
export function chessedDone() {
    if (chessedToday()) return false;
    S.chessedDay = ilDayKey(); S.chessed = (S.chessed | 0) + 1; saveSoon();
    // the FIRST visit: earn's small first (once for good, under earn's own daily cap); after that it pays in standing
    try { if (S.chessed === 1 && ctx.earn && ctx.earn.first) ctx.earn.first(CHESSED.first[0], CHESSED.first[1]); } catch (e) { /* */ }
    try { if (ctx.perks && ctx.perks.give) ctx.perks.give(GIVES.chessedPerk, { from: "Mrs. Ganz" }); } catch (e) { /* */ }
    emit("sem:chessed", { n: S.chessed });
    emit("stat", { id: "semChessed", n: 1 });
    note("chessed", { n: S.chessed });
    return true;
}
/** Light up Mrs. Ganz's door on the 📱 Map. */
export function pingGanz() { try { if (ctx.pins && ctx.pins.ping && ctx.pins.get && ctx.pins.get(PIN.id)) ctx.pins.ping(PIN.id, { from: "sem" }); } catch (e) { /* */ } }

/** "What do I have today?" — the menaheles reads her day off the clock. */
export function todayLine() {
    const parts = [], c = classNow(), n = classNext();
    if (!classDay() || shabbos()) parts.push(TODAY.noClass);
    else if (c && !classDone()) parts.push(TODAY.classNow(c.name[0].toUpperCase() + c.name.slice(1)));
    else if (n) parts.push(TODAY.classNext(CLOCK.classes.find(x => fmt(x.from) === n).name.replace(/^the /, "The "), n));
    parts.push(TODAY.chessed(chessedToday()));
    const m = mealNow();
    parts.push(TODAY.meal(m ? (m.id === "lunch" ? "Lunch" : "Supper") : "", fmt(CLOCK.meals[1].from)));
    parts.push(TODAY.curfew(fmt(curfewHour())));
    return parts.join(" ");
}
