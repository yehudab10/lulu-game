# ci/redsweep2 — a list of small fixes (coordinator brief 2026-12-05)

## Left (≤ 10 lines)
- landed: batches 1–5 + roll (test), partyplus, exits waits, towntraffic2, qaweekend, courts, webfresh, places, community (game), foot dance (game)
- not reproduced, diagnostics in the tests: playershopsworld (NAV/CRASH logging; 8/8 green here), earnrate (DIAG stuck), places (wallet origin), accountsfriends (CI-only, name-refusal printed)
- todo: friends pass (ADD 12), earncalm (green here), sweeproad3 (not reproduced; texting drifters excluded)
- dropped to others: flat dark-green picture s≈4428 (worldlook2), van + Kugel (main has them)

## 2. roll — findings (not edited: `ci/roll2` committed 00:06 UTC)
Failing: "the keyboard's C rolls too" + "…right beside him he notices anyway" (scripts/tests3d/roll.js ~l.184).
Cause (reproduced 3×, with a diagnostic copy): the test's house is a **forSale** scene (a listed house). After the first
roll the test stands in his look for 40 frames; the household then decides she's company — `stage.js toGuest()` sets
`V.mode = "guest"`, and `house.js canRoll()` refuses a roll in guest mode (`V.mode !== "guest"`). So C does nothing.
Neither the game (a guest can't sneak-roll) nor the key binding (`P.camera && device === "keyboard"`) is wrong — the TEST
is: it relies on the house staying a sneak visit. Fix for the roll2 agent: before the C step `pin` also needs
`V.mode = "sneak"; V.converted = null; r.friendly = false` (or enter a non-listed house / force a non-forSale scene).
Also: `input.device` is "gamepad" at that point (the test used the pad before) — a keydown switches it, fine.

## 3. sweeproad3
