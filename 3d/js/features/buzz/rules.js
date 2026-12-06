// features/buzz/rules.js — the PURE rules of 🍺 buzz (no DOM, no ctx): tolerance, drinks in a row, the habit meter by
// day, prices, how much a dose gives. Tested on its own by scripts/tests3d/buzzrules.js.
import { TOL, DRINK, HABIT, CEIL, LICENCE } from "./data.js";

const MIN = 60000;
/** A local day number (days since 1970 in the device's time zone) — the habit counts days, not hours. */
export function dayNum(t) { const d = new Date(t); return Math.floor((t - d.getTimezoneOffset() * MIN) / 86400000); }

/** Doses of one thing in the last `win` minutes (times = ms timestamps). */
export const within = (times, now, win) => (times || []).filter(t => t <= now && now - t < win * MIN).length;
/** Tolerance: the share of a dose's time she gets — TOL.mul when TOL.n were already taken in TOL.window min, else 1. */
export const tolerance = (times, now) => (within(times, now, TOL.window) >= TOL.n ? TOL.mul : 1);
/** Which drink this is in a row (1 = the first) — drinks counted in DRINK.window min. */
export const drinkNo = (times, now) => within(times, now, DRINK.window) + 1;
/** Too many? (the 3rd+ in a row) · over the ceiling? (landing 4: the night ends) */
export const tooMany = n => n >= DRINK.too;
export const overDrink = n => n >= CEIL.drink;

// ── the habit (a hidden meter per substance) ─────────────────────────────
/** A fresh record: { H (the meter), last (the last dose day, or null), dec (the first day not yet wound down), days {day: n}, peak } */
export const fresh = today => ({ H: 0, last: null, dec: today, days: {}, peak: 0, helped: {} });
/** Days off wind the meter down: every whole day from rec.dec to yesterday with no dose takes HABIT.down. */
export function settle(rec, today) {
    if (rec.dec == null) rec.dec = today;
    if (today > rec.dec) {
        let off = 0;
        for (let d = rec.dec; d < today; d++) if (!rec.days[d]) off++;
        rec.H = Math.max(0, rec.H - HABIT.down * off);
        rec.dec = today;
    }
    return rec;
}
/** A dose on day `today`: the first of a day moves the meter (more after a dose yesterday). → rec */
export function dose(rec, today) {
    settle(rec, today);
    if (!rec.days[today]) rec.H = Math.min(HABIT.max, rec.H + (rec.last === today - 1 ? HABIT.up : HABIT.upGap));
    rec.days[today] = (rec.days[today] | 0) + 1;
    rec.last = today;
    rec.peak = Math.max(rec.peak || 0, stage(rec.H));
    // (keep 30 days of the record)
    for (const k of Object.keys(rec.days)) if (+k < today - 30) delete rec.days[k];
    return rec;
}
/** 0 nothing · 1 "likes it" · 2 "a habit" · 3 "hooked" */
export function stage(H) { let s = 0; for (const x of HABIT.stages) if (H >= x) s++; return s; }
/** Help winds it down (once a real day per kind — the meeting once a week): → the amount taken off. */
export function help(rec, kind, today) {
    const amt = HABIT.help[kind] || 0;
    if (!amt) return 0;
    const key = kind === "meeting" ? "w" + Math.floor(today / 7) : "d" + today;
    rec.helped = rec.helped || {};
    if (rec.helped[kind] === key) return 0;
    rec.helped[kind] = key;
    settle(rec, today);
    const before = rec.H;
    rec.H = Math.max(0, rec.H - amt);
    return before - rec.H;
}
/** How much of a dose she gets at this stage (× the tolerance). */
export const giveMul = (st, tol = 1) => (st >= 1 ? HABIT.give[Math.min(st, 3) - 1] : 1) * tol;
/** The price at this stage (the regulars' price, rounded). */
export const priceAt = (base, st) => Math.round(base * (st >= 1 ? HABIT.price[Math.min(st, 3) - 1] : 1));
/** Played days clean since the last dose (played = a set of day numbers she played on). */
export function cleanDays(rec, played) {
    if (!rec || rec.last == null) return 0;
    let n = 0;
    for (const k of Object.keys(played || {})) if (+k > rec.last) n++;
    return n;
}

// ── DUI escalation ──
/** The DUI convictions in the window (days) → what the next one means: "fine" | "suspend" | "meetings". */
export function duiNext(days, today) {
    const n = (days || []).filter(d => today - d < LICENCE.window).length;
    return n >= 2 ? "meetings" : n >= 1 ? "suspend" : "fine";
}
