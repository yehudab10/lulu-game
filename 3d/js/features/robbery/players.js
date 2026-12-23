// features/robbery/players.js — 👤👤👤 THE THREE PLAYERS every crooked job is measured against (ci/paywell; the owner 2026-12-23:
// "some money jobs that currently don't make much or lose on average are too strict"). PURE: numbers only. robbery's, heist's
// and fedprison's long-run sims read them; scripts/money-benchmark.mjs prints the three beside each other and says the bands.
//   careful   looks the place over first, changes her clothes once a face is known, works two towns, lies low between jobs,
//             has the way out planned, washes the money the same day, takes a lawyer → CLEARLY AHEAD of the honest minutes it
//             costs her, once and over a long run
//   careless  the same jobs, a few a day, whenever she passes; pink as ever; no lawyer → about even or behind
//   reckless  back to back, the same place, the same dress → she LOSES
// chase: × RISK.caught (how often a chase ends in an arrest) · ride: × HOT.ride (stopped with it on her) · back: the share of
// the court's clawback her verdict brings back (law/data.js › COURT_BACK
// × how often a lawyer / nobody gets that verdict) · camp: how often a
// federal sheet ends at the camp (court.js: only a "jail" verdict does)
export const PLAYERS = {
    careful: { cased: true, change: true, towns: true, chase: 0.6, ride: 0.4, back: 0.6, camp: 0.4, caught: "talk", lawyer: 20 },
    careless: { cased: false, change: false, towns: true, chase: 1, ride: 1, back: 0.2, camp: 0.7, caught: "quiet", lawyer: 0 },
    reckless: { cased: false, change: false, towns: false, chase: 1.2, ride: 1.6, back: 0.1, camp: 1, caught: "quiet", lawyer: 0 },
};
export const WHO3 = ["careful", "careless", "reckless"];
