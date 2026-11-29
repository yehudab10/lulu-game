// core/daytime.js — ⏰ HOW LONG A GAME DAY LASTS, in ONE place (ci/longday, the owner 2026-11-29: "increase the time of a
// game day to approximately 30 real minutes").
//
// The sky's day is one clock, 0..1 (features/atmos/sky.js keyframes: 0 morning · .18 noon · .41 golden · .48 sunset ·
// .535 dusk · .7 night · .9 dawn) and the hour of day is `7.3 + clock × 24` — neither changes here. What this file sets
// is how REAL time walks along that clock: not evenly — the day and the long dusk (when the windows + lamps look best)
// get most of the real minutes, the dark part (a third of the towns' shops are shut) stays short.
//
//   SPLIT   four durations in REAL minutes (they add up to the whole day) — change the day here, nothing else:
//             day   morning → afternoon        clock 0     → 0.41
//             dusk  golden hour, sunset, dusk  clock 0.41  → 0.515  (where it gets dark)
//             night dark                       clock 0.515 → 0.884
//             dawn  first light → morning      clock 0.884 → 1
//   DAY_S                       the whole day in real seconds
//   clockAt(u) / realFrac(c)    the curve: a fraction of the REAL day → the sky's clock, and back (piecewise linear,
//                               monotonic: anything that SETS the clock — the Erev Shabbos Rush, Dina's bus, a test's
//                               named time — lands on the same sky; the pace from there follows the curve)
//   advance(c, dtSec)           the clock after dt real seconds from clock c (offline: atmos' own day)
//   worldClockAt(ms)            the shared sky's clock at a world-clock / party-clock instant (multiplayer, party)
//   hourOf(c) / clockFor(h)     the hour of day on the game's clock (7.3 + c × 24) and back — the 📱, the shop doors,
//                               households, the title, City Hall… all read the hour through these
//   ctx.daytime                 the same, + hourNow() → the game's hour now (null when no game day is running: callers
//                               use the real hour then), + info()
import { ctx } from "./ctx.js";

export const SPLIT = { day: 10, dusk: 8, night: 8.5, dawn: 3.5 };          // real minutes (the owner's 30-min day)
const EDGE = [0, 0.41, 0.515, 0.884, 1];                                     // the sky clock's segment edges (sky.js)
export const DAY_MIN = SPLIT.day + SPLIT.dusk + SPLIT.night + SPLIT.dawn;
export const DAY_S = DAY_MIN * 60;
// the real-day fraction at each edge
const U = [0];
for (const k of ["day", "dusk", "night", "dawn"]) U.push(U[U.length - 1] + SPLIT[k] / DAY_MIN);
U[4] = 1;
const wrap = x => ((x % 1) + 1) % 1;

/** A fraction of the real day (0..1) → the sky's clock (0..1). */
export function clockAt(u) {
    u = wrap(u);
    for (let i = 0; i < 4; i++) if (u < U[i + 1] || i === 3) return EDGE[i] + (EDGE[i + 1] - EDGE[i]) * (u - U[i]) / (U[i + 1] - U[i]);
    return 0;
}
/** The sky's clock → the fraction of the real day (the inverse of clockAt). */
export function realFrac(c) {
    c = wrap(c);
    for (let i = 0; i < 4; i++) if (c < EDGE[i + 1] || i === 3) return U[i] + (U[i + 1] - U[i]) * (c - EDGE[i]) / (EDGE[i + 1] - EDGE[i]);
    return 0;
}
/** The clock dt real seconds after clock c. */
export const advance = (c, dtSec) => clockAt(realFrac(c) + dtSec / DAY_S);
// (the shared sky's phase: the old world sky started its day at clock 0.3 — keep that start, then the new pace)
const WORLD_U0 = realFrac(0.3);
/** The shared sky's clock at a world-clock (or party-clock) instant in ms. */
export const worldClockAt = ms => clockAt(WORLD_U0 + ms / 1000 / DAY_S);
/** The hour of day on the game's clock (0 ≤ h < 24). */
export const hourOf = c => ((7.3 + wrap(c) * 24) % 24 + 24) % 24;
/** The clock for an hour of day. */
export const clockFor = h => wrap((h - 7.3) / 24);
/** Real minutes the sky spends with clock in [c0, c1) (tests, the owner's table). */
export function realMinutes(c0, c1) { let d = realFrac(c1) - realFrac(c0); if (d < 0) d += 1; return d * DAY_MIN; }

/** The game's hour now, or null when no game day is running (the title, Story Trip's legs, Dina's mode, atmos off). */
export function hourNow() {
    const A = ctx.atmos;
    if (!A || A.mode !== "cruise" || typeof A.clock !== "number" || ctx.state === "title") return null;
    return hourOf(A.clock);
}

ctx.daytime = { SPLIT, DAY_S, DAY_MIN, clockAt, realFrac, advance, worldClockAt, hourOf, clockFor, hourNow, realMinutes,
    info: () => ({ DAY_MIN, SPLIT: Object.assign({}, SPLIT), dark: +realMinutes(0.515, 0.884).toFixed(2), hour: hourNow() }) };
