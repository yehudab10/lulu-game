// features/outwork/rules.js — the arithmetic, PURE (scripts/tests3d/outworkrules.js, scripts/earnown-rows.mjs). They pay what it costs to run and fair work on top, by how well it went; the
// next one of the same kind soon after pays less, because the same people have been. Never refused, never nothing, never without her.
import { TUNE as T } from "./data.js";
export const KINDS = Object.keys(T.fair);
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** How much of fair work the next one of a kind pays, `n` of them not forgotten yet. */
export const thin = n => 1 / (1 + T.thin * Math.max(0, n || 0));
/** Fair work for a perfect go now: extra = cars after the third (the parade). */
export const fair = (kind, n = 0, extra = 0) => Math.round(T.fair[kind] * thin(n) + (kind === "parade" ? T.perCar * Math.min(T.cars, Math.max(0, extra)) * thin(n) : 0));
/** What they hand her: cost = what it cost to run (they always pay that) · q 0…1 · times: a bigger ship, a better address. */
export const pay = (kind, q, o = {}) => Math.round((o.cost || 0) + fair(kind, o.n, o.extra) * (o.times || 1) * Math.max(T.least, cl(q)));
/** Time goes by: secs of play, days begun. They forget a share of it, not a number, so it can't pile up. */
export function forget(S, secs, days = 0) { const k = Math.pow(0.5, secs / T.half) * Math.pow(T.day, days); for (const id of KINDS) { S[id] = (S[id] || 0) * k; if (S[id] < 0.02) S[id] = 0; } return S; }
/** A film: what the three takes came to. */
export const mean = L => 0.15 + 0.85 * L.reduce((a, b) => a + b, 0) / Math.max(1, L.length);
export const word = q => (q >= 0.75 ? "good" : q >= 0.42 ? "fair" : "bad");
/** The long run: she owns `kinds`, does each `per` times a played day, this well. → { perGo, perDay, mins } */
export function simulate(o = {}) {
    const kinds = o.kinds || KINDS, days = o.days || 40, per = o.per || 1, q = o.q == null ? 0.85 : o.q, hours = o.hours || 1, S = {}; let sum = 0, n = 0, mins = 0;
    for (let d = 0; d < days; d++) { for (let i = 0; i < per; i++) for (const k of kinds) { sum += pay(k, q, { n: S[k] || 0, extra: o.extra || 0 }); S[k] = (S[k] || 0) + 1; n++; mins += T.mins[k]; forget(S, hours * 3600 / per / kinds.length); } forget(S, 0, 1); }
    return { perGo: sum / n, perDay: sum / days, mins: mins / n };
}
