# 🚇 The subway is a place (`ci/subway`, roadmap 87) — hand-over

Plan `ci-subway.md` · what it is: FEATURES.md › subway · how: ARCHITECTURE › The subway is a place. Switch `features/subway/data.js` (`?subway=0` off).
Look: Midwood, any station's street doors. Pictures `3d/docs/qa/subway-*.jpg`: `SW_SHOTS=1 [SW_UPRIGHT=1] [SW_ONLY=<regex>] SMOKE3D_ONLY=subwaylook`
(`SW_DIR` = another folder). Speed: `SUBWAY_PERF=1 SW_TIER=low|medium SMOKE3D_ONLY=subwayperf`, alone on the machine.

## Decided
- The car is a room with the living town drawn behind its windows, not an inside built into the town: one car, one look and one set of tools
  (people, ✋, bubbles, friends) for every ride and for the scenes of step 3.
- A train standing in the station: ✋ RIDE stays the quick way (as before; the card taps, 2 coins). No train there: ✋ GO IN.
- Two stairways in the hall, one a direction; the platform is the town's own, the train the timetable's own.
- 2 coins on every ride, home from Coney / Broadway too; with none in her pocket she always rides and owes it.
- Who sees her is where people look, never a dice roll. Caught = 45. The first sorry works, once.
- On an in-town ride there's no dozing: it's the train's own time, 20 s or so.

## Speed (this machine, software WebGL, medians of 4 alternated pairs, ms a frame)
LOW: street 67 · sitting 64 · standing 67 · from outside 79. MEDIUM: street 126 · sitting 79 · standing 98 · from outside 137.
Inside meets the bar; the outside view is slower than the street. Not measured on a real phone.

## Tests, so the next one knows
`useit` failed now and then: the lake (the geese's ✋ wins) also on main; the garage hoop + Dina's bike once on this branch, not since (2 runs),
not seen on main.

## Left
- Step 2: Broadway's underground station and Coney's terminal as halls + platforms of their own (today their doors lead straight to the train).
  `station.js` takes any stop: a `LOOKS` + `AGENTS` row, a visit with one way, and a platform room without the living town.
- Step 3: the characters (scenes with choices, seeded by the train's key `RIDING.now.key` / `Q.key`; `rt.person`, `rt.choose`, `d.riders`).
- Step 4: things to do + the ties (paper with real stocks, busker, lost and found, pickpocket, fame, partners, the tunnel door).
