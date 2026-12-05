# ci-casino — Left (newest first, ≤ 10 lines)

1. ci/casino4 (craps + golden-rule-12 pass + living floor + the building): CI run 47456375931 → land on green.
2. ci/casino5 (roulette, on top of casino4): its own CI (affected.js — it touches multiplayer/index.js + net.js: `cr`) → land.
3. Poker with friends — only if 1–2 land and are solid by Sat 16:00 UTC; otherwise skipped (say so).
4. Known limits (decided): an old save code on ANOTHER device can still undo losses (no server state — coordinator: leave it);
   roulette's takeover is tested with a stand-in older bettor (casinorl), not two real browsers.
