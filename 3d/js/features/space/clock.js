// features/space/clock.js: 🕰️ when it goes. One launch slot every quarter of an hour on the clock everybody shares, worked out from the slot's number alone (0 messages): the same launch, the
// same second, the same end on every screen. Somebody flying herself = one small event with the second it leaves; while that is on, the slot's own launch stands back. Pure but for now() and rest().
import { ctx } from "../../core/ctx.js";

export const SLOT = 900, OPEN = 300, AFTER = 150;              // seconds between launches · how long before one the pad wakes up · how long after it people still talk
export const ENDS = { go: 0.62, tip: 0.13 };                   // (the rest: scrubbed)
const h01 = (k, i) => { let h = 2166136261; const s = "space:" + k + ":" + i; for (let n = 0; n < s.length; n++) { h ^= s.charCodeAt(n); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
export const force = { t: null, rest: null, end: null };       // (tests and pictures)

/** The shared clock, seconds. */
export function now() {
    if (force.t != null) return typeof force.t === "function" ? force.t() : force.t;
    try { if (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock) return ctx.worldClock.now() / 1000; if (ctx.party && ctx.party.active && ctx.party.synced && ctx.party.clock) return ctx.party.clock() / 1000; } catch (e) { /* the device's */ }
    return Date.now() / 1000;
}
/** Slot n: { n, t0 (the second it leaves), end: "go" | "tip" | "scrub", why (0..1: which reason), at (scrubbed: seconds before zero) } */
export function slot(n) { const r = h01(n, 0), end = force.end || (r < ENDS.go ? "go" : r < ENDS.go + ENDS.tip ? "tip" : "scrub"); return { n, t0: n * SLOT, end, why: h01(n, 1), at: end === "scrub" ? 4 + Math.floor(h01(n, 2) * 3) * 5 : 0 }; }

let own = null;                                                // somebody's own flight: { t0, id, who, end: "go", crewed: true }
/** A flight with people in it leaves at t0 (hers, or a friend's that came by event). Within a slot's window it takes the slot's place. */
export function book(f) { own = f ? Object.assign({ end: "go", crewed: true, n: -1, why: 0, at: 0 }, f) : null; return own; }
/** What the pad is about now: { flight, t (seconds since liftoff, minus = before), phase: "idle" | "wake" | "count" | "fly" | "after" | "scrubbed" } */
export function at(T = now()) {
    if (own && T > own.t0 + AFTER) own = null; const n = Math.round(T / SLOT), f = own || slot(n), t = T - f.t0;
    if (!own && rest()) return { flight: f, t, phase: "idle", rest: true };
    if (t < -OPEN || t > AFTER) return { flight: f, t, phase: "idle" };
    if (f.end === "scrub" && t >= -f.at) return { flight: f, t, phase: "scrubbed" };
    return { flight: f, t, phase: t < -60 ? "wake" : t < 0 ? "count" : t < 108 ? "fly" : "after" };
}
/** The next one that leaves (or tries to). */
export function next(T = now()) { if (own && own.t0 > T) return own; const n = Math.floor(T / SLOT) + 1; return slot(n); }
/** Nothing goes up on Shabbos, Yom Tov or a fast, nor from noon the day before (her own calendar: a day belongs to where she is). The gate is shut, the lights are low. */
export function rest() {
    if (force.rest != null) return force.rest; try {
        const S = ctx.seasons, d = S && S.day ? S.day() : null; if (!d) return false; if (d.shabbos || d.yomtov || d.quiet || d.erev) return true;
        return eve(d);
    } catch (e) { return false; }
}
const EVES = { Elul: [29], Tishri: [9, 14, 21], Nisan: [14, 20], Sivan: [5] };
/** The afternoon before Yom Tov (d.heb = the Hebrew day it is). */
export const eve = (d, h = new Date().getHours()) => !!(d && d.heb && EVES[d.heb.m] && EVES[d.heb.m].includes(d.heb.d) && !d.evening && h >= 12);
