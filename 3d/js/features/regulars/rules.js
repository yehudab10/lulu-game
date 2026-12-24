// features/regulars/rules.js — 🫶 what being remembered is worth, pure (tests: scripts/tests3d/regularsrules.js; the money table reads it too).
// r = one regular's record: { jobs (she did for them), ch (chapters told, 0 … 5), bond (0 … 3), wait (seconds of play till they need something again),
// day (the played day she last did something for them), cross (they're insulted), gone (they use the other girl now), cousin }.
export const TUNE = {
    second: 2,                       // the second job of a kind is for somebody who remembers the first
    tip: [0.1, 0.2, 0.3, 0.4],       // of the job's own pay, by bond
    wait: 35 * 60, cousin: 25 * 60,  // s of play before the same one needs something again; with a cousin sending people along
    alone: 6,                        // played days without a word: they're hurt
    asks: 2,                         // played days between one "it has to be YOU" text and the next (all of them together)
    end: 150,                        // the last chapter's thank-you, once
};
export const blank = () => ({ jobs: 0, ch: 0, bond: 0, wait: 0, day: 0, cross: 0, gone: 0, cousin: 0, met: 0 });
/** The tip on a job that paid `pay`. Never more than 40 %. */
export const tipOf = (r, pay) => (r.gone || r.cross ? 0 : Math.round(pay * TUNE.tip[Math.max(0, Math.min(3, r.bond | 0))]));
/** Could this job be theirs? */
export const wants = r => !r.gone && !(r.wait > 0);
/** She did a job for them. → the tip */
export function served(r, pay, day) { const t = tipOf(r, pay); r.jobs++; r.day = day; r.met = 1; r.wait = r.cousin ? TUNE.cousin : TUNE.wait; return t; }
/** Is there something new to tell? A chapter for each job since the last one, at most. */
export const hasNews = (r, chapters) => r.ch < chapters && r.jobs > r.ch && !r.gone;
/** They asked whether she remembers. ok: she does. → "warm" | "hurt" */
export function answered(r, ok) { if (ok) { r.bond = Math.min(3, r.bond + 1); r.cross = 0; if (r.bond === 3 && !r.cousin) r.cousin = 1; return "warm"; } r.bond = Math.max(0, r.bond - 1); r.cross = 1; return "hurt"; }
/** Another played day. → "" | "alone" (she hasn't been by for days) */
export function dayPassed(r, day) { if (!r.met || r.gone || day - r.day < TUNE.alone) return ""; r.day = day; if (r.bond > 1) { r.bond--; return "alone"; } r.gone = 1; return "gone"; }
/** She came to say sorry (or just hello): they're back, a little cooler. */
export function madeUp(r, day) { r.cross = 0; r.gone = 0; r.day = day; r.bond = Math.min(r.bond, 2); }

/** An hour a day for `days` days: `perHour` jobs of a kind two regulars share, each paying `pay`. kind: careful (goes by, remembers) · careless (goes by
 *  now and then, half remembers) · lazy (never goes by). → { tips, base, share } */
export function sim(kind, days, r, { perHour = 8, pay = 120, mins = 60 } = {}) {
    const P = { careful: [0.9, 0.97], careless: [0.25, 0.5], lazy: [0, 0] }[kind], R = [blank(), blank()]; let tips = 0, base = 0, n = 0;
    for (let d = 0; d < days; d++) for (let j = 0; j < perHour; j++) {
        const step = mins * 60 / perHour; for (const x of R) x.wait = Math.max(0, x.wait - step); base += pay; if (++n < TUNE.second) continue; const x = R.filter(wants)[0]; if (x) tips += served(x, pay, d);
        if (!j) for (const y of R) { if (y.met) dayPassed(y, d); if (r() < P[0]) { if (y.cross || y.gone) madeUp(y, d); else if (hasNews(y, 5)) { if (y.ch > 0) answered(y, r() < P[1]); y.ch++; } } }
    }
    return { tips, base, share: tips / base, bond: R[0].bond };
}
