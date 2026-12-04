// features/lottery/clock.js — WHEN the Kvetch 5 is drawn: once a real day at DRAW.hour, New York time (the game's
// towns are there), so every player and friend — whatever their own time zone — shares the same night's draw.
// Pure apart from Intl (the test imports it in Node too). `now` can be pinned for the tests (ctx.lottery.debug.T).
import { DRAW } from "./data.js";

export const T = { now: null };
export const nowMs = () => (T.now != null ? T.now : Date.now());
let fmt = null;
function parts(ms) {
    if (!fmt) {
        try { fmt = new Intl.DateTimeFormat("en-US", { timeZone: DRAW.tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); }
        catch (e) { fmt = { formatToParts: d => { const x = new Date(d.getTime() - 5 * 3600e3); return [["year", x.getUTCFullYear()], ["month", x.getUTCMonth() + 1], ["day", x.getUTCDate()], ["hour", x.getUTCHours()], ["minute", x.getUTCMinutes()]].map(([type, v]) => ({ type, value: String(v) })); } }; }
    }
    const o = {};
    for (const p of fmt.formatToParts(new Date(ms))) o[p.type] = +p.value;
    if (o.hour === 24) o.hour = 0;
    return o;
}
const pad = n => String(n).padStart(2, "0");
/** The New York date of an instant: "2026-12-04". */
export function dayKey(ms = nowMs()) { const p = parts(ms); return `${p.year}-${pad(p.month)}-${pad(p.day)}`; }
/** The date after a date key. */
export function nextDay(k) { const [y, m, d] = k.split("-").map(Number); const x = new Date(Date.UTC(y, m - 1, d + 1)); return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`; }
/** The instant (ms) of a date's draw: DRAW.hour:00 New York time (EST or EDT). */
export function drawAt(k) {
    const [y, m, d] = k.split("-").map(Number);
    let t = Date.UTC(y, m - 1, d, DRAW.hour + 5);          // (EST)
    const h = parts(t).hour;
    if (h !== DRAW.hour) t -= ((h - DRAW.hour + 24) % 24) * 3600e3;      // (EDT: an hour earlier)
    return t;
}
/** The draw a ticket bought now is for: today's, or tomorrow's once today's has been drawn. */
export function ticketDay(ms = nowMs()) { const k = dayKey(ms); return ms < drawAt(k) ? k : nextDay(k); }
/** Has that date's draw happened? */
export const drawn = (k, ms = nowMs()) => ms >= drawAt(k);
/** The last draw that has happened (its date key). */
export function lastDrawn(ms = nowMs()) { const k = dayKey(ms); if (ms >= drawAt(k)) return k; const [y, m, d] = k.split("-").map(Number); const x = new Date(Date.UTC(y, m - 1, d - 1)); return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`; }
/** "tonight at 9 PM" / "tomorrow at 9 PM" / "Dec 6 at 9 PM". */
export function when(k, ms = nowMs()) {
    const h = DRAW.hour % 12 || 12, ap = DRAW.hour < 12 ? "AM" : "PM";
    const today = dayKey(ms);
    if (k === today) return `tonight at ${h} ${ap}`;
    if (k === nextDay(today)) return `tomorrow at ${h} ${ap}`;
    const [, m, d] = k.split("-").map(Number);
    return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${d} at ${h} ${ap}`;
}
/** "2 h 14 min" until an instant. */
export function until(t, ms = nowMs()) {
    const s = Math.max(0, Math.round((t - ms) / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return h ? `${h} h ${m} min` : m ? `${m} min` : `${s} s`;
}
