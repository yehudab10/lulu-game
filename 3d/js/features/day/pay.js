// features/day/pay.js — 📝 what Ima's list pays (PURE, no imports: scripts/money-benchmark.mjs reads it in Node).
// index.js re-exports it unchanged. A list is one errand, one job and one silly thing (index.js › ITEMS), each paid once a
// real day; home for dinner pays `home`; a good day (no wreck, arrest, ticket, ER or camera flash) adds `good`.
export const PAY = { item: 25, home: 60, good: 100 };          // (ci/earn: was 15 / 40; `good` is new)
