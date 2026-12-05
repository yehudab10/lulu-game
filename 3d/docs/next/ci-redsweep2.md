# ci/redsweep2 — a list of small fixes (coordinator brief 2026-12-05)

## Left (≤ 10 lines)
- landed batch 1: impoundfix, qa15, midwood, foot dance, community (fleet pull-out), places, exits sign scan, shul walkers
- dropped (main has them): Shmerel's van, Kugel
- roll: NOT EDITED (ci/roll2 active) — findings below
- todo: impoundfix 0/6 careful (GAME or TEST?), earncalm, earnrate, towntraffic2, playershopsworld reload, partyworld cruisers, exits knish (diagnostic added), qaweekend coins (diagnostic added), sweeproad3 (not reproduced), friends pass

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
