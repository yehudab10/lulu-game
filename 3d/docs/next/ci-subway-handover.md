# 🚇 The subway is a place (`ci/subway`, roadmap 87) — hand-over

**LANDED 2026-12-22** (d24d3ea7b): step 1 and step 2's Midwood stations, ON for everyone. A fresh session takes the rest (Left, below).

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
`airport` (a cruiser leaning on her car at the kerb) failed twice on this branch, by a hair and on different checks; main fails the same way (2 of 2).

## Left
- Step 2: Broadway's and Times Square-ish's underground stations and Coney's terminal as halls + platforms of their own (today their doors lead straight to the train).
  `station.js` takes any stop: a `LOOKS` + `AGENTS` row, a visit with one way, and a platform room without the living town.
- Step 3: the characters (scenes with choices, seeded by the train's key `RIDING.now.key` / `Q.key`; `rt.person`, `rt.choose`, `d.riders`).
- Step 4: things to do + the ties (paper with real stocks, busker, lost and found, pickpocket, fame, partners, the tunnel door).

## Good to know before building on it
- A new room of ours: its id goes in `heist/bank.js › TOWN_INTERIORS` (or the town leaves) and in `together/rooms.js › SHARED`.
- Broadway: `qtrain/entrance.js` has the stairs (`up` / `down`); `engine.js › act()` boards after `down()`: that's where a hall goes in between.
  Coney: `coney/ride.js › stops[0].near` is the doors. Boarding from a platform sets `STEP.paid` (ride.js), or she pays twice.
- `qtrain/data.js › STOPS`: Times Square-ish is a stop too now; keep a row's shape (test `qtrainstops`). Its station has no hall yet either.
- Tests: `scripts/lib/subway.js` (`gap` = no train near, `train` = one standing, `at(u)` = along the way, `answer(rx)`); `station.debug.DBG`
  sets who is there (`cop`: null | "post" | "pillar" | "plain") and who looks.
- Rough edges: the platform's canopy is black from below (the town's own model); at the platform the open door nearest the lens is big.
- Companies' ads in the car (step 4), ready from `ci/adspend`: `ctx.adspend.cards(n, seed)` → `[{ lines, bg, fg, draw(g, w, h) }]`, `[]` while it's
  off. `lines / bg / fg` fit `shell(rt, { ads })` as they are; `draw` paints a nicer strip (4.7 : 1). Seed = the departure's number; keep our own
  cards as the fallback.
