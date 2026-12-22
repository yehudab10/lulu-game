// features/timessq/drop.js — 🕛 WHEN THE BALL DROPS (pure: no three.js, no page; Node-tested). One moment for the whole world: midnight in
// New York as December 31 ends = 05:00 UTC on January 1 (New York is always on winter time then). Everybody's screen reads it
// off the world's clock, so a player in Tel Aviv, one in London and one in Midwood count the same second.
// Shabbos: when December 31 is a Friday that midnight is on Shabbos, so the ball rests and drops the next midnight, Motzei Shabbos.
// (No Yom Tov is ever near it: there is none between Simchas Torah and Pesach.)
const H = 3600e3, NY = 5 * H;
export const WIN = { eve: 6 * H, fall: 60e3, party: 10 * 60e3, down: 45 * 60e3, lit: 19 * H };
/** The year it is in New York at ms (good for the days round New Year's). */
export const nyYear = ms => new Date(ms - NY).getUTCFullYear();
/** The midnight that ends December 31 of `year` + whether it was moved off Shabbos: { at (ms), civil (the calendar's midnight), moved, year: the new one }. */
export function dropOf(year) {
    const civil = Date.UTC(year + 1, 0, 1) + NY, wd = new Date(Date.UTC(year, 11, 31)).getUTCDay(), moved = wd === 5;
    return { civil, at: civil + (moved ? 24 * H : 0), moved, year: year + 1 };
}
/** The next drop from ms on (the one going on now counts until its party is over). */
export function next(ms) { const y = nyYear(ms); for (const k of [y - 1, y, y + 1]) { const d = dropOf(k); if (ms < d.at + WIN.lit) return d; } return dropOf(y + 1); }
/**
 * What the ball does at ms: { phase, left (s to midnight, ≥ 0), since (s after it), k (0 up … 1 down), year, at, moved }.
 *   "up"       all year: on top of its pole          "eve"   from 6 pm: the crowd, the clock on the tower
 *   "fall"     the last sixty seconds                "party" the first ten minutes: confetti, everything lit
 *   "down"     until 00:45: it's over, people drift  "lit"   the next day: down, the year still lit, confetti on the ground
 *   "rest"     a New Year's Eve that is Shabbos: the ball rests until the night after
 */
export function stateAt(ms) {
    const d = next(ms), left = (d.at - ms) / 1000, o = { phase: "up", left: Math.max(0, left), since: Math.max(0, -left), k: 0, year: d.year, at: d.at, moved: d.moved };
    if (left > 0) {
        if (d.moved && ms >= d.civil - 30 * H && ms < d.at - WIN.eve) o.phase = "rest";
        else if (left <= WIN.fall / 1000) { o.phase = "fall"; o.k = 1 - left / (WIN.fall / 1000); }
        else if (left <= WIN.eve / 1000) o.phase = "eve";
        return o;
    }
    o.k = 1; const s = -left * 1000;
    o.phase = s < WIN.party ? "party" : s < WIN.down ? "down" : "lit";
    return o;
}
/** The clock on the tower: "5:59:59" · "9:59" · "59" … "1". */
export function face(left) {
    const s = Math.ceil(left), p = n => String(n).padStart(2, "0");
    return s > 3600 ? `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` : s > 60 ? `${Math.floor(s / 60)}:${p(s % 60)}` : String(Math.max(1, s));
}
