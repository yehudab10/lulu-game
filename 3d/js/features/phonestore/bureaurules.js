// features/phonestore/bureaurules.js — 🕴️ THE BUREAU OF BEEPS, the pure part (roadmap 59 stage 3; 3d/docs/next/ci-phonestore.md
// › 15 + 15.7). No ctx, no DOM: the case file is DERIVED from the game's own record (memory's notoriety + the Remote's traces)
// and stores only where the Bureau's story is. Every number lives in BTUNE.
//
//   step 0 quiet → 1 the line clicks (a 📱 row) → 2 the van down her block → the KNOCK (at home, in the morning) → closed (0)
//   the line: notoriety ≥ BTUNE.line ("Most wanted") AND ≥ BTUNE.fresh new points since the last case closed
//   lying low: BTUNE.clean real days with no new points → back one step (days abroad count as clean — ci/purpose (b))
//   Shabbos / Yom Tov / a quiet day: nothing moves, no day is counted
//   a change of look + car out of sight (ci/purpose (c)): the van waits one real day, once a step

export const DAY = 24 * 3600 * 1000;
export const BTUNE = {
    line: 20,               // notoriety's "Most wanted" (memory/data.js levels: 1, 8, 20, 40)
    fresh: 6,               // new points since the last case closed
    toVan: DAY,             // step 1 → 2 after a real day (still over the line)
    clean: 3,               // real days with no new points → back a step
    fine: { pct: 0.2, min: 150, max: 1500, off: 0.25 },     // of pocket + bank; −25 % for coming quietly / a lawyer
    hold: DAY,              // her credit cards on hold (ctx.bank.hold)
    stay: 40,               // law's sentence-days (≈ a minute of play); a lawyer: stayLawyer
    stayLawyer: 25,
    morning: [5, 9],        // the game's own hour (ctx.daytime.hourNow); no day clock → any time
    vanR: 60,               // the Max's radar glows within this of the van
    spotR: 30,              // the van "spots" her within this (stores her look + car for ci/purpose's disguise)
    wait: DAY,              // a disguise that fooled the van: it waits this long (once a step)
};

/** A fresh case file. `score` = her record now (an old save is never knocked for its past). */
export const blank = (score = 0) => ({ step: 0, base: score | 0, last: score | 0, day: "", dirty: false, clean: 0, at: 0, knocks: 0, wait: 0, spot: null, fooled: -1, disg: false, mail: 0 });

/** A save's case file, repaired (missing / broken → step 0 with base = her score now). */
export function sane(b, score = 0) {
    if (!b || typeof b !== "object") return blank(score);
    const n = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
    const out = blank(score);
    out.step = [0, 1, 2].includes(b.step) ? b.step : 0;
    out.base = n(b.base, score); out.last = n(b.last, out.base);
    out.day = typeof b.day === "string" ? b.day.slice(0, 16) : "";
    out.dirty = !!b.dirty;
    out.clean = Math.max(0, Math.min(99, n(b.clean) | 0));
    out.at = Math.max(0, n(b.at)); out.knocks = Math.max(0, n(b.knocks) | 0); out.wait = Math.max(0, n(b.wait));
    out.spot = b.spot && typeof b.spot === "object" ? { look: String(b.spot.look || "").slice(0, 200), car: String(b.spot.car || "").slice(0, 200) } : null;
    out.fooled = [0, 1, 2].includes(b.fooled) ? b.fooled : -1;
    out.disg = !!b.disg && !!out.spot; out.mail = b.mail ? 1 : 0;
    return out;
}

/** Over the line? (a record big enough + enough new since the last case) */
export const over = (b, score) => score >= BTUNE.line && score - b.base >= BTUNE.fresh;

/** Time passes (call often: on a tick, at boot). o = { score, day ("y-m-d"), now (ms), holy, abroad }.
 *  → "" | "open" (0 → 1) | "van" (1 → 2) | "back" (a step down: she lay low) */
export function roll(b, o) {
    if (o.holy) return "";                                  // (Shabbos / Yom Tov / a quiet day: the case doesn't move)
    const score = o.score | 0;
    let ev = "";
    if (b.day !== o.day) {                                  // a new real day: was the last one clean?
        if (b.day) {
            if ((b.dirty || score > b.last) && !o.abroad) b.clean = 0;
            else b.clean++;
        }
        b.day = o.day; b.dirty = false;
        if (score > b.last) { b.last = score; b.dirty = true; }
        if (b.step > 0 && b.clean >= BTUNE.clean) {
            b.step--; b.clean = 0; b.at = o.now; b.spot = null;
            if (b.step === 0) b.base = score;
            ev = "back";
        }
    } else if (score > b.last) { b.last = score; b.clean = 0; b.dirty = true; }
    if (ev) return ev;
    if (b.step === 0 && over(b, score)) { b.step = 1; b.at = o.now; b.clean = 0; return "open"; }
    if (b.step === 1 && !o.abroad && o.now - b.at >= BTUNE.toVan && o.now >= b.wait) { b.step = 2; b.at = o.now; b.spot = null; return "van"; }
    return "";
}

/** Is it the knock's moment? o = { now, hour (null = no day clock), home, solo, hunted, holy, abroad } */
export function knockNow(b, o) {
    if (b.step !== 2 || o.holy || o.abroad || !o.home || !o.solo || o.hunted || o.now < b.wait) return false;
    return o.hour == null || (o.hour >= BTUNE.morning[0] && o.hour < BTUNE.morning[1]);
}

/** The van spotted her: keep her look + car (ci/purpose's lookKey / carKey) once a step. */
export function spotted(b, look, car) { if (b.step === 2 && !b.spot) { b.spot = { look: String(look || ""), car: String(car || "") }; b.disg = false; } return b; }
/** She changed her look out of sight (ci/purpose's purpose:disguise) after the van saw her. */
export function disguise(b) { if (b.step === 2 && b.spot) b.disg = true; return b; }

/** At the knock's moment: did a change of BOTH look and car out of sight fool the van (once a step)? → true = it waits */
export function fooled(b, look, car, disguised, now) {
    if (!b.spot || !disguised || b.fooled === b.step) return false;
    if (!look || !car || look === b.spot.look || car === b.spot.car) return false;
    b.fooled = b.step; b.wait = now + BTUNE.wait; b.spot = { look, car }; b.disg = false;
    return true;
}

/** The fine on `total` (pocket + bank): 20 %, 150 … 1,500, −25 % (she cooperated; `off` a number = a lawyer's own cut) —
 *  never more than she has. */
export function fineFor(total, off = true) {
    const T = BTUNE.fine, t = Math.max(0, Math.floor(total || 0));
    let f = Math.min(T.max, Math.max(T.min, Math.round(t * T.pct)));
    const cut = off === true ? T.off : typeof off === "number" ? Math.max(0, Math.min(0.9, off)) : 0;
    if (cut) f = Math.round(f * (1 - cut));
    return Math.min(f, t);
}

/** A lawyer's cut of the fine: the quiet −25 %, plus a quarter of how good the lawyer is (law/data.js › LAWYER_TIERS mitig). */
export const lawyerCut = mitig => +(BTUNE.fine.off + 0.25 * Math.max(0, Math.min(1, +mitig || 0))).toFixed(3);

/** The knock is done: the case closes (its base = her record now: 6 new points before the next one). */
export function close(b, score, now) {
    const k = b.knocks + 1;
    Object.assign(b, blank(score), { knocks: k, at: now, day: b.day });
    return b;
}
