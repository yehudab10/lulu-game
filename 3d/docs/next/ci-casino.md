# ci-casino — Left (newest first, ≤ 10 lines)

1. Landed: 1–7 (slots, blackjack + Lenny, craps, the rule-12 pass, the floor, the building, roulette, polish, Casino Hold'em,
   7 = no stage directions, felts print nothing under cards, a real shoe, table chips + a far jackpot bell). The agent STOPPED here.
2. Lenny → `ctx.hotel.comp` is live and checked against the REAL hotel (test `casinobd`: the desk books the comp free); with the
   hotel switched off he promises and keeps it on a later visit.
3. Parody games: ci/casino-parody (2026-12-16) — 🥯 Bagel Drop + 🎡 the Wheel of Kugel LANDED (tests casinobd, casinowh). Still open
   for later (not asked for): a pit boss who walks; the buffet behind its door.
4. The money shot from the door: `3d/docs/qa/casino-floor-door-{phone,up}-2026-12-05.png` — Lulu's back fills the upright view
   (the game's normal third-person camera; left as is).
5. Known limits (decided): an old save code on ANOTHER device can still undo losses (no server state — coordinator: leave it);
   roulette's takeover is tested with a stand-in older bettor (casinorl), not two real browsers.
6. No outside geometry may be added (JFK kerb triangle budget); touch the outside → run `airport` locally.
