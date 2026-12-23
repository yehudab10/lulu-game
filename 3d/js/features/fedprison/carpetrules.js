// features/fedprison/carpetrules.js — 🧶 the carpet job's maths, pure (no DOM, no ctx), and THE LONG RUN (golden rule 5).
import { CARPET as C, FACTS } from "./carpetdata.js";
import { SENTENCE } from "./data.js";
import { BAR, CAGE, HOT, STATUS } from "../robbery/data.js";
import * as RR from "../robbery/rules.js";
import { PLAYERS } from "../robbery/players.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** A fresh plan: what they'll tell her is drawn now, so it is the same inside and at the cage. r = () → 0–1. */
export function newPlan(term, napkin, r = Math.random) {
    const one = k => Math.min(FACTS[k].length - 1, Math.floor(r() * FACTS[k].length));
    return { term, napkin: !!napkin, badge: one("badge"), pile: one("pile"), copy: one("copy"), pass: 0, page: false, phone: false, rumor: false, rehearsed: false };
}
export const fact = (P, k) => FACTS[k][P[k] | 0];
/** How likely a CO overhears the next whisper (`n` = whispers already done this prison day). */
export const whisperP = n => Math.min(C.whisper.max, C.whisper.p + C.whisper.more * Math.max(0, n | 0));
/** The evening cell search: only while there's a napkin to find. */
export const searchP = (P, n) => (P && P.napkin ? Math.min(0.75, C.search.p + C.search.more * Math.max(0, n | 0)) : 0);
/** The casino remembers earlier carpets (fades). */
export const fameNow = (fame, now = Date.now()) => (fame ? Math.max(0, (fame.v || 0) - C.forget * Math.max(0, now - (fame.at || now)) / 86400000) : 0);
export const fameAfter = (fame, now = Date.now()) => ({ v: fameNow(fame, now) + C.famous, at: now });
/** The pieces that still stand: a man she named to the agent takes his piece with him. */
export function standing(P, informed = []) {
    const has = id => !informed.includes(id);
    return { pass: has("yossel") ? P.pass | 0 : 0, page: !!P.page && has("hershy"), phone: !!P.phone && has("marty"), rehearsed: !!P.rehearsed,
        named: (has("sal") ? 0 : 1) + (!has("yossel") && P.pass ? 1 : 0) + (!has("hershy") && P.page ? 1 : 0) + (!has("marty") && P.phone ? 1 : 0) };
}
/** The job's own risk before the world's part (robbery's riskNow adds her name, the casino's memory, a heavy purse…). */
export function baseRisk(P, { informed = [], slips = 0, all = true, fame = 0 } = {}) {
    const s = standing(P, informed);
    return clamp(C.base - C.pass[s.pass] - (s.page ? C.page : 0) - (s.phone ? C.phone : 0) - (s.rehearsed ? C.rehearsed : 0)
        + (P.rumor ? C.rumor : 0) + C.named * s.named + C.slip * slips + (all ? C.greedy : 0) + fame, 0, 0.95);
}
/** The crew's end of the take (everybody who did his piece). */
export function cutOf(P, informed = []) {
    const s = standing(P, informed);
    return (informed.includes("sal") ? 0 : C.cut.sal) + C.cut.yossel[s.pass] + (s.page ? C.cut.hershy : 0) + (s.phone ? C.cut.marty : 0);
}
export const eyeOf = (P, informed = []) => C.eyePass[standing(P, informed).pass];

/**
 * THE LONG RUN: `careers` players, each doing `jobs` carpet jobs — every one needs its own sentence (the first she was serving
 * anyway; every later one is a term she went in FOR: its hours are priced at the honest bar), then waits for count night (one
 * a week). `pieces` 0–4 (nothing … everything), `slips` wrong answers, `all` the whole count or half.
 * who (robbery/players.js): careful changes her clothes, takes a lawyer (the court's money back, a camp only when the verdict is
 * jail), and lets the casino forget `restDays` between carpets; careless / reckless go again at the next count night.
 * → { mean, firstJob, perJob, per, maxClean, win }
 */
export function simCarpet({ careers = 4000, jobs = 1, seed = 5, pieces = 4, slips = 0, all = true, who = "careful", restDays = null } = {}) {
    const W = PLAYERS[who] || PLAYERS.careful, rest = restDays != null ? restDays : who === "careful" ? 45 : 1;
    const r = RR.rng(seed), per = Array(jobs).fill(0); let maxClean = 0, wins = 0;
    const court = RR.bigFine([CAGE.charge]), fine = RR.fineOf(CAGE.charge) - court, forged = RR.fineOf(C.charge), camp = i => BAR.hour * BAR.camp * Math.min(SENTENCE.cap, SENTENCE.base + SENTENCE.per * i) / SENTENCE.base;
    for (let c = 0; c < careers; c++) {
        let now = 0, warrants = 0, fame = null, cage = null; const seen = [];
        for (let j = 0; j < jobs; j++) {
            let d = j ? -camp(j) * 0.5 : 0;                 // (a term she went in for: half of its day pays for itself inside — contacts, the next plan)
            now += (j ? rest : 1) * 86400000; let dn = 20000 + Math.floor(now / 86400000);
            while (!RR.countNight(dn)) { dn++; now += 86400000; }
            while (seen.length && now - seen[0] > STATUS.recordDays * 86400000) seen.shift();
            const P = newPlan(j, false, r); P.pass = pieces > 0 ? 2 : 0; P.page = pieces > 1; P.phone = pieces > 2; P.rehearsed = pieces > 3;
            const p = RR.riskOf(baseRisk(P, { slips, all, fame: fameNow(fame, now) }), { status: RR.statusOf({ warrants: W.change ? 0 : warrants, seen: RR.recordOf(seen, { now, look: W.change ? "new" : null }) }), alert: RR.alertNow(cage, now, CAGE.forget, W.change ? "new" : null) });
            const wrong = r() < p; let hot = wrong ? 0 : Math.round(RR.cageNow(dn, 2) * (all ? 1 : C.half) * (1 - cutOf(P)));
            const eye = wrong || r() < eyeOf(P);
            const arrest = () => { d -= (hot * HOT.restitution + court) * (1 - W.back) + fine + W.lawyer + (wrong && P.pass && r() > C.eat ? forged * (1 - W.back) : 0) + camp(j + 1) * W.camp; warrants = 0; hot = 0; };
            if (eye) seen.push({ at: now, look: "old" });
            if (wrong) { if (r() < CAGE.caught * W.chase) arrest(); else warrants = 1; }
            else if (eye && r() < HOT.ride * W.ride) arrest();       // (stopped on the way to the wash)
            else { const back = RR.washed(hot); d += back; maxClean = Math.max(maxClean, back); if (eye) warrants = 1; wins++; }
            fame = fameAfter(fame, now); cage = RR.alertAfter(cage, eye, now, CAGE.forget, "old");
            if (j === jobs - 1 || jobs === 1) d -= warrants * (fine + court * (1 - W.back)) * 0.5;      // (paper she still carries)
            per[j] += d / careers;
        }
    }
    return { mean: per.reduce((a, b) => a + b, 0), firstJob: per[0], perJob: per, per: per.reduce((a, b) => a + b, 0) / jobs, maxClean, win: wins / careers / jobs };
}
