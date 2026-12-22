// features/broadway/clock.js — 🕰️ THE TIMETABLE (pure but for the clock it reads): which show is on, and how far into it we are. The world's
// clock online (a 🎉 party's in a party, her own sky's offline), so everybody in the house sees the same second of the same show and
// nothing is ever sent.
import { ctx } from "../../core/ctx.js";
import { DAY_S, realFrac, clockFor, worldClockAt } from "../../core/daytime.js";
import { PERFS, DOORS_S, AFTER_S } from "./data.js";

export const SHOW_IDS = ["kvetch", "kugel"];
/** The curtain times as real seconds into the game's day (day 0 of a clock starts at sky clock 0). */
const START = PERFS.map(p => realFrac(clockFor(p.h)) * DAY_S);
const U0 = realFrac(worldClockAt(0)) * DAY_S;

export const force = { t: null, off: 0 };       // tests + pictures: { day, k, t } holds the moment · off = seconds added to the shared clock
/** Seconds on the house's clock: whole days of DAY_S; its remainder is the time of day. */
export function nowS() {
    const WS = ctx.mp && ctx.mp.worldSky;
    if (WS && WS.on() && ctx.worldClock) return ctx.worldClock.now() / 1000 + U0 + force.off;
    if (ctx.party && ctx.party.active && ctx.party.synced) return ctx.party.clock() / 1000 + U0 + force.off;
    // (her own day: the sky's hour + which day it is, by the device. In a room her sky may stand still: rooms count on from here.)
    if (own.at != null) return own.at + (performance.now() - own.t0 - own.held) / 1000;
    const A = ctx.atmos, u = realFrac(A && typeof A.clock === "number" ? A.clock : 0.3) * DAY_S;
    return Math.round((Date.now() / 1000 - u) / DAY_S) * DAY_S + u;
}
const own = { at: null, t0: 0, held: 0, p0: 0 };
/** Offline: from here on the time runs by itself (she's in the house, the sky outside stands still); null = back to the sky's. */
export function hold(on) { if (on) { const s = nowS(); own.at = null; own.t0 = performance.now(); own.held = 0; own.at = s; } else own.at = null; }
/** The game is paused (a menu, an ad): her own clock waits. The world's never does. */
export function pause(on) { if (on) own.p0 = performance.now(); else if (own.p0) { own.held += performance.now() - own.p0; own.p0 = 0; } }
/** Offline only: move her own clock on (she dozes in her seat till the curtain). → did it? */
export function skip(secs) { if (own.at == null || shared()) return false; own.at += secs; return true; }
export const shared = () => !!((ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on()) || (ctx.party && ctx.party.active && ctx.party.synced));

/** The performance number n (it only ever goes up): { n, k (PERFS), day, show, at (s on the clock) }. */
export function perf(n) {
    const m = PERFS.length, day = Math.floor(n / m), k = ((n % m) + m) % m;
    return { n, k, day, show: SHOW_IDS[(((day + k) % SHOW_IDS.length) + SHOW_IDS.length) % SHOW_IDS.length], at: day * DAY_S + START[k] };
}
/** What is on at s: { P (the performance: the one running, or the next), t (seconds since its curtain; < 0 before), on } ; len(show) = how long it runs. */
export function onAt(s, len) {
    if (force.t) { const P = perf(force.t.n != null ? force.t.n : 0); if (force.t.show) P.show = force.t.show; return { P, t: force.t.t, on: force.t.t >= 0 && force.t.t < len(P.show) }; }
    const d = Math.floor(s / DAY_S), m = PERFS.length;
    for (let n = (d - 1) * m; n < (d + 2) * m; n++) { const P = perf(n), t = s - P.at; if (t < len(P.show) + AFTER_S) return { P, t, on: t >= 0 && t < len(P.show) }; }
    return null;
}
/** 0 … 1: how full the house is at t. */
export const fill = (t, len) => (t < -DOORS_S ? 0.06 : t < -8 ? 0.06 + 0.94 * (1 - (-8 - t) / (DOORS_S - 8)) : t <= len + 6 ? 1 : Math.max(0.06, 1 - (t - len - 6) / (AFTER_S - 10)));
/** The next performance after s that hasn't begun: { P, inS }. */
export function next(s, len) { const o = onAt(s, len); const P = o.t < 0 ? o.P : perf(o.P.n + 1); return { P, inS: P.at - s }; }
/** A seeded 0 … 1 for performance n: tonight's small disasters are the same for the whole house. */
export function dice(n, key) { let h = 2166136261 ^ (n * 7919); for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
