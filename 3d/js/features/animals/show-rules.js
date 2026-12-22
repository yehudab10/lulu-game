// features/animals/show-rules.js — 🏆 the pet show's arithmetic, PURE (test animalsrules › show): which rounds, how good the others are, what the judges hold up, who wins,
// and what cheating really does. No coins anywhere in here but what she pays.
import { SHOW, JUDGES, RIVALS } from "./show-data.js";
export const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** One show: three of the four rounds (never the same first one twice running), three rivals. */
export function plan(seed, last = "") {
    const r = rng(seed), mix = l => { const o = l.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
    const rounds = mix(["walk", "alike", "still", "excuse"]); if (rounds[0] === last) rounds.push(rounds.shift());
    return { seed, rounds: rounds.slice(0, SHOW.rounds), rivals: mix(RIVALS).slice(0, 3), excuse: Math.floor(r() * 1e6) };
}
/** How well a rival does (0…1): they practise after every win of hers, a little less each time. */
export function rivalPerf(rv, round, wins, roll) { const R = SHOW.rival; return clamp(R.base + R.rise * (1 - Math.pow(R.learn, wins)) + (rv.good === round ? 0.14 : 0) + (roll - 0.5) * R.spread, 0.05, 1); }
/** The three cards for one performance (0…1): [1…10] ×3. `bribed` = Heshy had his kugel. */
export function cards(perf, round, sp, roll, { bribed = false, out = false } = {}) {
    return JUDGES.map((J, i) => { if (J.id === "heshy" && out) return 0; if (J.id === "heshy" && bribed) return 10; const taste = (J.loves === round ? 0.4 : 0) + (J.likes.includes(sp) ? 0.4 : 0), v = 1.5 + perf * 8.2 + taste + (roll(i) - 0.5) * (1.6 - J.sharp); return Math.round(clamp(v, 1, 10)); });
}
export const sum = c => c.reduce((a, b) => a + b, 0);
/** How likely the kugel is seen: `recent` = slices in the last few days. */
export const crumbOdds = recent => Math.min(0.9, SHOW.kugel.seen + SHOW.kugel.again * recent);
export const squeakOdds = shamed => Math.min(0.9, SHOW.squeak.out * (shamed ? 2 : 1));
/** Totals → her place (1…4); a tie goes to her: the crowd likes her. */
export const place = (hers, others) => 1 + others.filter(o => o > hers).length;
/** A whole show in numbers (the sim): skill 0…1 per round. */
export function simShow(seed, { skill = 0.8, wins = 0, kugel = false, recent = 0, squeak = false, shamed = false, sp = "dog" } = {}) {
    const P = plan(seed), r = rng(seed ^ 0x5bd1e995), out = kugel && r() < crumbOdds(recent); if (squeak && r() < squeakOdds(shamed)) return { place: 4, dq: true };
    let me = 0; const o = P.rivals.map(() => 0);
    for (const q of P.rounds) { me += sum(cards(clamp(skill + (r() - 0.5) * 0.25, 0, 1), q, sp, () => r(), { bribed: kugel && !out, out })); P.rivals.forEach((v, i) => { o[i] += sum(cards(Math.max(0.05, rivalPerf(v, q, wins, r()) - (squeak && q === "walk" ? SHOW.squeak.off : 0)), q, v.sp, () => r(), { out })); }); }
    return { place: place(me, o), dq: false, out };
}
