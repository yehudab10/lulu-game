// features/richcrime/rules.js — 🐐 the maths, PURE (no DOM, no ctx): Node runs it in scripts/tests3d/richcrimerules.js.
import { VEST, LOLA, ISLE, TAX, DUDI, RUN } from "./data.js";

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** A small stable hash → [0, 1). */
export function h01(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; }

/** The hours a fine of `fine` coins is worth, with `priors` convictions on file. */
export const hoursFor = (fine, priors = 0) => clamp(Math.round(VEST.hours[0] + Math.max(0, fine) * VEST.perCoin + Math.min(4, Math.max(0, priors - 1)) * VEST.prior), VEST.hours[0], VEST.hours[1]);
/** What buying herself out costs now: the part of the fine she hasn't worked off. */
export const buyOut = (fine, hours, done) => Math.max(1, Math.ceil(fine * (1 - clamp(done / Math.max(1, hours), 0, 1))));
/** What a played day does to a service nobody turned up for: "" | "late" | "skipped" (`idle` = played days since she last did an hour). */
export const lateness = idle => (idle >= VEST.skipped ? "skipped" : idle >= VEST.late ? "late" : "");

/** Lola's price for `hours`, the `n`th time (0 = the first). */
export const lolaPrice = (hours, n = 0) => Math.round((LOLA.price + hours * LOLA.perHour) * Math.pow(LOLA.again, Math.max(0, n)) / 5) * 5;
/** What comes of her: u in [0, 1) → ok | star | signs | photo | truth. The paper is likelier every time. */
export function lolaFate(how, u, n = 0) {
    const F = Object.assign({}, LOLA.fates[how] || LOLA.fates.me); F.photo = Math.min(0.75, (F.photo || 0) + LOLA.photoGrow * Math.max(0, n));
    const all = Object.values(F).reduce((a, b) => a + b, 0); let v = u * all;
    for (const k of Object.keys(F)) { v -= F[k]; if (v < 0) return k; }
    return "ok";
}
/** Does what she says work, when there are two of them? */
export const bluffP = (what, n = 0) => Math.max(LOLA.bluff.min, (LOLA.bluff[what] || 0) - LOLA.bluff.less * Math.max(0, n));
export const tabOf = u => Math.round((LOLA.tab[0] + u * (LOLA.tab[1] - LOLA.tab[0])) / 5) * 5;
/** What a fine of n coins costs by each road, on average (for the sim): the fine · the vest (nothing but her time) · Lola. */
export function costs(fine, how = "quiet", n = 0, courtFine = 60) {
    const h = hoursFor(fine), N = 4000; let sum = 0;
    for (let i = 0; i < N; i++) { const f = lolaFate(how, (i + 0.5) / N, n); sum += f === "signs" ? tabOf((i * 7 % N) / N) : f === "photo" || f === "truth" ? courtFine : 0; }
    return { fine, vest: 0, lola: lolaPrice(h, n) + sum / N };
}

// ══ 🐐 the island ══
/** What arrives there of n coins · what comes home of h. (It never grows: nothing here adds to it.) */
export const sent = n => Math.max(0, Math.floor(n * (1 - ISLE.fee)));
export const home = h => Math.max(0, Math.floor(h * (1 - ISLE.back)));
/** The chance something brings it out on one played day. o: { n (coins there), days (out there), leak (her secretary's, 0–1), story (is there one about her), goat (the paper is in him), liked } */
export function dayP(o) {
    if (!(o.n > 0)) return 0;
    const p = ISLE.p0 + ISLE.perSum * Math.log10(1 + o.n / 250) + Math.min(ISLE.dayMax, ISLE.perDay * (o.days || 0)) + ISLE.secretary * (o.leak || 0) + (o.story ? ISLE.story : 0) + (o.goat ? ISLE.goatPaper : 0) + (o.liked ? ISLE.liked : 0);
    return clamp(p, 0.01, ISLE.cap);
}
/** …and what does it: tax | paper | talks | ate | secretary. (A goat who has the paper can't eat it again: he talks.) */
export function outHow(u, { leak = 0, goat = false } = {}) {
    const H = Object.assign({}, ISLE.how); if (goat) { H.talks += H.ate; H.ate = 0; } if (leak > 0.3) H.secretary = ISLE.howSecretary * leak;
    const all = Object.values(H).reduce((a, b) => a + b, 0); let v = u * all; for (const k of Object.keys(H)) { v -= H[k]; if (v < 0) return k; } return "tax";
}
/** Paying up: what she owes on h coins (out of what's there; the rest comes home). */
export const taxOn = h => Math.ceil(h * TAX.owe) + TAX.stamp;
export const envelopeFor = h => TAX.envelope.price + Math.round(h * TAX.envelope.share / 10) * 10;
/** Does a way out of it work, the `n`th time she tries that one? */
export const wayP = (w, n = 0) => Math.max(0.08, w === "deny" ? TAX.deny - TAX.denyLess * n : w === "envelope" ? TAX.envelope.p - TAX.envelope.less * n : TAX.goat - 0.1 * n);
/** What a judge leaves her of it. */
export const afterCourt = (h, guilty) => (guilty ? Math.floor(h * (1 - TAX.forfeit)) : h);
/** n coins hidden for `days` played days, then brought home, `u()` = dice. how: what she does when Ziffer comes ("pay" | "deny"). → coins at the end (never more than n) */
export function simIsle(n, days, u, { how = "pay", leak = 0, court = 0.5 } = {}) {
    let h = sent(n), goat = false;
    for (let d = 1; d <= days; d++) {
        if (u() >= dayP({ n: h, days: d, leak, goat })) continue; const w = outHow(u(), { leak, goat });
        if (w === "ate") { h = Math.floor(h * (1 - ISLE.newPaper)); continue; }
        if (how === "pay" || u() >= wayP("deny")) return how === "pay" ? Math.max(0, h - taxOn(h)) : home(afterCourt(h, u() < court));
    }
    return home(h);
}

// ══ 🎓 cousin Dudi ══
/** Does the dean take him? f: { know 0–5 (what he learned), sat (somebody else did the test), act "birds" | "boat" | "", clues, gift (index | -1), said (how the interview went, −2 … 2), tries } */
export function deanP(f) {
    const P = DUDI.p; let p = P.base + (f.sat ? P.sat : P.know * (f.know || 0)) + (f.act === "birds" ? P.birds : f.act === "boat" ? P.fake - P.clue * (f.clues || 0) : 0) + (f.gift >= 0 ? DUDI.gifts[f.gift][2] : 0) + P.say * (f.said || 0) + P.again * Math.min(4, f.tries || 0);
    return clamp(p, P.min, P.max);
}
/** A played day at the Kollege for somebody who came in by the back door: the chance it's noticed. */
export const noticedP = f => (f.sat || f.act === "boat" ? clamp(DUDI.out + (f.act === "boat" ? DUDI.outClue * (f.clues || 0) : 0) + (f.gift >= 1 ? DUDI.outGift * f.gift : 0), 0.04, 0.5) : 0);
/** At the end of his term: does he turn out wonderful? */
export const wonderP = f => clamp(f.sat ? DUDI.good.crooked + (f.act === "birds" ? 0.15 : 0) : DUDI.good.honest + DUDI.good.know * (f.know || 0), 0, 0.97);
export const floodOf = u => Math.round((DUDI.flood[0] + u * (DUDI.flood[1] - DUDI.flood[0])) / 10) * 10;

// ══ ✉️ carrying other people's envelopes ══
export const coolRun = (w, secs) => { const q = (w || 0) * Math.pow(0.5, Math.max(0, secs) / RUN.cool); return q < 0.02 ? 0 : q; };
/** Is somebody waiting when she's back? size 0–2 · warm: how warm it was when she took it · hat: another hat, another name. */
export const runP = (size, warm = 0, hat = false) => clamp((RUN.p0 + RUN.warm * Math.max(0, warm) + RUN.sizes[size][3]) * (hat ? RUN.hatCut : 1), 0.02, RUN.cap);
/** What the job pays with so many bites out of it (three: nothing). */
export const runPay = (size, bites = 0) => (bites >= ISLE.bites ? 0 : Math.round(RUN.sizes[size][1] * (1 - RUN.bite * Math.max(0, bites)) / 5) * 5);
export const runFine = size => Math.round(RUN.sizes[size][1] * RUN.fine / 5) * 5;
/** `jobs` jobs by one kind of player. { size, hat, gap (s of play between two), bites: [chance of 0, 1, 2, 3] } → coins a job, on average. u() = dice. */
export function simRun(jobs, u, { size = 1, hat = false, gap = 1200, bites = [0.6, 0.3, 0.1, 0] } = {}) {
    let warm = 0, c = 0; for (let i = 0; i < jobs; i++) { const p = runP(size, warm, hat); let q = u(), b = 0; while (b < 3 && (q -= bites[b]) >= 0) b++; c -= hat ? RUN.hat : 0; warm += RUN.sizes[size][2]; if (u() < p) c -= runFine(size); else c += runPay(size, b); warm = coolRun(warm, gap); } return c / jobs;
}
