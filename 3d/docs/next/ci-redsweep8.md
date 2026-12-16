# ci/redsweep8 — hand-off (fixes on `ci/redsweep8-tests`, test-only)

Triage ran on clean main d228aa0 (local, software WebGL, fast clock).

## Fixed (branch `ci/redsweep8-tests`, 375c35e0 + cfaf030c — test files + AGENTS.md only, no game code)
- **carsvisible** (red 2/2): the TEST's probe (`scripts/lib/carsprobe.js`) predates ci/fixes7c (93e8d5e3), which draws the
  through-traffic corridor cars (`data.flowCar`) far off / on LOW in the shared instanced builds (`flowLod` / `flowLow`,
  own model hidden). The probe only knew `data.town.lod/low`, so it called those cars invisible. Now judged the same way
  (the car must be an instance in a drawn build at its spot). The built-in control (all town cars hidden) looks up to
  3 × 12 s — one sparse run gave it 3 looks and nothing to catch. After: 3/3 green.
- **earnrate** (red 2 of 4): the bot wedged her car nose-in against a wreck and pushed the gas till the leg timed out (a
  crawl never moves a wreck — traffic.js shoves one only on an impact > 3.5; it stays till she's 40 m past). The bot now
  backs up till nothing stopped is in its path for 14 m (≤ 5 s). The game's wreck behaviour is left alone (coordinator).
  After: 3/3 green, the back-out used twice.
- **collegelook** (the avenue2 "by run" flake): city hall's "Wrong Address" crowd (`cityhall/wrongaddress.js`) is on half
  the REAL days at lunchtime (keyed on the date) and adds ~36 draw calls to the avenue2 view — the test freezes the clock
  at noon, so it passed one day and failed the next. Pinned off for the measurement (`PD.force.wa = false`); the label
  says 280 (what the code checks). After: 5/5 green (avenue2 208–259). AGENTS §7: the flaky line → solved + a backlog
  line to merge that crowd's signs for phones.
- Also run green on the branch: core, platform, cityhall, coinlook, earn.

## Green on clean main here (no change made)
earnvalet, arrestfix, partners, qafriends, friendsride, purpose3pics, idlelife (2/2 each); airport (all 85 checks, the
cruiser lean / kerb hold included), sweeproad3, sharedhwy, sweepplaces2 (1/1 each). Probably fixed by landings since
redsweep7, or only red on slower CI machines — if one is red in a CI run after d228aa0, chase that run's check.

## Left
- **qa14**: red 1 in 6 runs — once a knockout on the lap stretch at s ≈ 13.6 km (traffic cleared, hearts 3). 4 runs with
  crash / wreck logging stayed green. Re-check after lookpass2's highway-traffic fix lands (random highway traffic never
  spawned since the game starts at home; more cars will change this test).
