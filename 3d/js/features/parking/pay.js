// features/parking/pay.js — 🅿️ what the Parking Challenge and Uncle Refael's trade-ins pay. PURE numbers (index.js, refael.js and
// lot.js use them; scripts/money-benchmark.mjs reads them).
/** A level parked: its number × `level` + `star` a star (1–3). secs: the clock of a level. */
export const LEVEL = { level: 20, star: 12, levels: 10, secs: n => Math.max(60 - n * 2.5, 25) };
export const levelPay = (n, stars) => n * LEVEL.level + stars * LEVEL.star;
/** Uncle Refael: pay[k-1] for k stars, `cap` a real day in full, then earn's thin. */
export const REFAEL = { cap: 4, pay: [24, 32, 42] };
