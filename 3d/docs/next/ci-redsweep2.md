# ci/redsweep2 — a list of small fixes (coordinator brief 2026-12-05)

## Left (≤ 10 lines) — STOPPED 15:25 UTC (coordinator narrowed the list; allowance low)
- earnrate / roadevents "car sits still": NOT reproduced (earnrate 5/5 green + roadevents green on main of 14:20; once stuck locally at d 1.07, speed 0.2, a van 2 m ahead). Diagnostic fixed (activeChunks() → Array.from); the next CI red prints colliders ≤ 5 m + heading. Likely GAME (intermittent, load dependent).
- places "back out of the court": forced Shloime's bench talk open (busy + dialog) and room.leave() still walks her out (2/2) — no GAME hold found; test prints the room state if held again.
- yeshiva "room is light" 110,664 / yeshiva2 purim 111,094 tris (> 110k): REPRODUCES locally; the bisect (stopped) read 110,662–110,664 already at 36fa3632 (10:29 UTC) and at 871192f2 — i.e. it is older than the skirts / artpass landings; 83003b36 (the last known-green main) was never measured. Not trimmed; whoever owns yeshiva art should measure 83003b36 first.
- partners court clock, uisound sound-back, arrestparty, moves banked, earnshared: all GREEN locally (arrestparty, earnshared, moves, partners, uisound) — not reproduced, CI-only.
- earncalm, partyworld, playershopsworld (NAV logging), accountsfriends (CI-only, server untouched): not reproduced.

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
