// features/town — 🚗 THROUGH TRAFFIC BY STREET + HOUR (ci/fixes7 — the owner, 2026-12-06: "ocean parkway is a bit too empty
// during some parts of the day to be realistic"). DATA: how many cars move along a street at each hour of the game's day.
//
// A street with a FLOW keeps a steady stream in its OUTER lanes (the town's own drivers keep to the inner ones): cars that
// run its length and U-turn in the box of its first / last crossing — features/openworld/towntraffic.js › the corridors.
// Their poses are a pure function of the clock (the same cars in the same places on every screen of a 🎉 party / the 🌍
// online world), and which of them are out is decided once a lap from the hour (so a car never vanishes mid-street).
//
//   on a street (towns/<id>.js):  flow: "boulevard" | "arterial" | "none"   (a `priority: true` street without one: arterial)
//   FLOW[name]                     cars per 100 m of the street (both directions together), hour 0 … 23 of the game's day
//   TIER                           the share each graphics level keeps (LOW: fewer, never none in daytime — see share())
//   MIN_LANES                      a flow needs a second lane each way (the outer lane is its own)
//   V                              its cruising speed (m/s) on the straight + round the U-turn
export const FLOW = {
    //            0    1    2    3    4    5    6    7    8    9   10   11   12   13   14   15   16   17   18   19   20   21   22   23
    boulevard: [1.0, 0.8, 0.6, 0.5, 0.5, 0.8, 1.4, 2.4, 3.0, 2.6, 2.1, 2.1, 2.2, 2.2, 2.2, 2.4, 2.9, 3.2, 3.0, 2.2, 1.8, 1.6, 1.4, 1.2],
    arterial:  [0.5, 0.4, 0.3, 0.3, 0.3, 0.4, 0.7, 1.2, 1.5, 1.3, 1.1, 1.1, 1.1, 1.1, 1.1, 1.2, 1.4, 1.6, 1.5, 1.1, 0.9, 0.8, 0.7, 0.6],
};
export const TIER = { low: 0.5, medium: 0.8, high: 1 };
export const MIN_LANES = 2;
export const V = { line: 10.5, turn: 4.5 };
/** Daytime (the hours LOW must still show a car on a flow street). */
export const DAY = [7, 21];

/** A plan street's flow profile (the 24 numbers) or null. */
export function flowOf(st) {
    const f = st && st.data ? st.data.flow : null;
    if (f === "none" || !st || (st.lanes || 1) < MIN_LANES) return null;
    if (typeof f === "string" && FLOW[f]) return FLOW[f];
    if (Array.isArray(f) && f.length === 24) return f;
    return st.priority ? FLOW.arterial : null;
}
/** The profile's value at hour h (0–24, blended between whole hours). */
export function perHundred(prof, h) {
    h = ((h % 24) + 24) % 24;
    const a = Math.floor(h), k = h - a;
    return prof[a] * (1 - k) + prof[(a + 1) % 24] * k;
}
/** How many of a corridor's `n` cars are out at hour h on graphics tier `tier` (≥ 1 by day, on every tier). */
export function share(prof, h, n, tier = "high", len = 100) {
    const want = perHundred(prof, h) * len / 100 * (TIER[tier] != null ? TIER[tier] : 1);
    const day = h >= DAY[0] && h < DAY[1];
    return Math.max(day && n ? 1 : 0, Math.min(n, Math.round(want)));
}
