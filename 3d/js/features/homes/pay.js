// features/homes/pay.js — 🏡 what the neighbors' favors pay. PURE numbers (visits.js pays them; scripts/money-benchmark.mjs reads them).
export const JOBS = {          // (ci/earn: pays doubled + DAY_CAP 40 → 120 — more to do, every cap still a real day)
    mail: { emoji: "📬", name: "misdelivered mail", pay: 24, cap: 3, deliver: true },
    dish: { emoji: "🥘", name: "a kugel dish to return", pay: 28, cap: 2, deliver: true },
    groceries: { emoji: "🛍️", name: "carry the groceries in", pay: 32, cap: 2 },
    glasses: { emoji: "👓", name: "find the glasses", pay: 24, cap: 2 },
    babysit: { emoji: "🍼", name: "babysit for sixty seconds", pay: 45, cap: 1 },
    manos: { emoji: "🎁", name: "deliver mishloach manos", pay: 24, cap: 3, deliver: true },
    chametz: { emoji: "🪥", name: "scrub a corner for Pesach", pay: 24, cap: 1 },
};
/** All homes jobs together pay in full up to this many coins of favours a real day; past it the neighbours have only
 *  small change — earn's gentle slope (each DAY_UNIT of favours keeps 0.8 of the last, down to a floor: at least a coin a
 *  favour, never nothing) — and a job type past its `cap` thins the same way ("you again? you're a regular!"); a favour
 *  pays the thinner of the two, never both multiplied (golden rule 14 › More never makes less; ci/limits). */
export const DAY_CAP = 300;
export const DAY_UNIT = 75;
