// features/cinema/clock.js — 🕰️ WHAT'S SHOWING: every SLOT seconds of the world's clock another picture starts, the same second for everybody in the seats
// (the theater's clock: features/broadway/clock.js). Pure but for that clock. The film may jam once a showing: it stands still for FIX seconds, for all.
import { nowS, dice } from "../broadway/clock.js";
import { SLOT, DOORS, FIX, ORDER } from "./data.js";
import { reel } from "./films/index.js";
export const force = { s: null };       // tests + pictures: { film, s (seconds into the showing) }
const P0 = () => reel("pre").len, mod = (a, n) => ((a % n) + n) % n;
export const filmOf = n => ORDER[mod(n, ORDER.length)];
/** When (into the picture) showing n jams, or null: a little over half of them do. */
export const jamAt = n => (dice(n, "dent-jam") < 0.56 ? Math.round(reel(filmOf(n)).len * (0.35 + 0.35 * dice(n, "dent-jam-t"))) : null);
/** The showing on at s: { n, film, u (s into it), phase: "doors" | "pre" | "film" | "jam" | "out", t (the reel's own second), jam (0…FIX), left (s to the picture), len } */
export function showing(s = nowS()) {
    const F = force.s, n = F ? F.n || 0 : Math.floor(s / SLOT), u = F ? F.s : s - n * SLOT, film = (F && F.film) || filmOf(n), R = reel(film), a = DOORS, b = a + P0(), o = { n, film, u, len: R.len, start: b, left: b - u, jam: 0, t: 0, phase: "doors" };
    if (u < a) return o; if (u < b) { o.phase = "pre"; o.t = u - a; return o; }
    const j = F ? (F.jam || null) : jamAt(n); let t = u - b; if (j != null && t >= j) { if (t < j + FIX) { o.phase = "jam"; o.jam = t - j; o.t = j; o.film = film; return o; } t -= FIX; }
    if (t < R.len) { o.phase = "film"; o.t = t; } else { o.phase = "out"; o.t = R.len; o.after = t - R.len; } return o;
}
export const nextStart = (s = nowS()) => { const o = showing(s); return o.phase === "doors" ? { film: o.film, inS: DOORS - o.u, n: o.n } : { film: filmOf(o.n + 1), inS: SLOT - o.u + DOORS, n: o.n + 1 }; };
export { nowS, dice };
