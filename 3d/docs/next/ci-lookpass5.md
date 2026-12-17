# ci/lookpass5 — LOOK PASS 5: MOTION — hand-off (2026-12-16, updated 2026-12-17)

The coordinator's motion pass: how Lulu, the town's people, her pet and her car MOVE, judged as frame strips (exact game
frames, the fast clock's gate holding the game for each picture) at 390×844 upright, 844×390 sideways and 667×375 where
it mattered. The survey (ranked top 10 + BEFORE sheets) is on this branch; every fix is its own `ci/lookpass5-<topic>`
branch, measured before / after, with a test that fails on main and passes on the branch. The coordinator lands them.

**The tour** (pictures only, skipped unless `LP5_TAG` is set): `scripts/tests3d/lookpass5tour.js` —
`LP5_VIEW=up|side|small`, `LP5_TAG=before|after`, `LP5_PART=foot|feetside|push|car|door|people|bike|pet|drive|all`,
`LP5_DOORIN=1` (the door strip from the first room frame), `LP5_DIR=<folder>` (write pictures from another worktree —
e.g. a worktree of `origin/main` for BEFORE, so a running test isn't disturbed). Raw frames go to
`3d/docs/qa/lookpass5-raw/` (not committed). The `feetside` part films her side-on (a test-only lens hook).

## What landed on branches (waiting for the coordinator's GO)

| # | what a harsh player saw → now | where | branch @ sha | test | measured (main → branch) | sheet |
|---|---|---|---|---|---|---|
| 1+3 | Her feet skated (walk + run), and she glided to a stop with her legs shuffling → the cycle runs at her ground speed with a longer stride as she speeds up, a planted foot is pinned by leg IK until it lifts, the swing foot arcs clear of the ground, a stop settles with one small step; on steps + slopes each foot stands on ITS floor (a room's `def.ground` handed to her by `lulu/index.js` on `interior:enter`, else the slope learnt from how she moves) | `lulu/person.js` › `gait()`, `plantFeet()`, `twoBoneIK()`, `floorY()`, `trackSlope()`, `GAIT_*`; `lulu/index.js` | `ci/lookpass5-feet` @ 863f6386 | `lookpass5feet`, `lookpass5feetsteps` | slide per step: 1.2 m/s 57→0 cm · 3.4 (her walk): 63→0 · 7.6 (her run): 28→~5 · a stop 36→1–2 cm · the TKA Hotel stair + the lounge pit: a foot into the floor 11–14 cm → 0, the planted foot ≤ 6.3 cm over its floor (a heel lifting), knees ≥ 73°, never backwards · a running turn −0.6 / 3.7 cm; +0.015 ms per walking Lulu, no draws | `lookpass5-01-feet-BEFORE-AFTER` (+ `-up-`), `lookpass5-01b-feet-steps-{side,up}-{a,b}-…` |
| 2 | Turns snapped 40–60° in a frame → facing turns at most ~720°/s (a half-turn ~0.25 s), the stick still moves her at once; her feet step through a turn (from #1) | `foot/index.js` › `faceTurn`, `TURN` | `ci/lookpass5-turn` @ 5d4ef2cc (**contains -feet**) | `lookpass5turn` | stand 40°→24°/frame, round 0.17→0.23 s · walk 60°→24°, 0.27→0.30 s · moving the new way at frame 1–2 (unchanged) | `lookpass5-02-turn-BEFORE-AFTER` |
| 5 | Treadmill against walls → her legs go at the speed she really covers the ground (after collisions) | `foot/index.js` › `walk()` (`F.legSp`) | `ci/lookpass5-treadmill` @ beb7786 (landed) | `lookpass5treadmill` | pushing into her car: walk weight 0.78→0 (moved 0 m either way) | `lookpass5-05-treadmill-BEFORE-AFTER` |
| 6 | The jump's arms snapped (107° in a frame on landing), legs straightened in a frame → the air pose ramps in ~0.22 s / out ~0.18 s, arms go up→out through the top | `lulu/person.js` › `poses()` (`airK`, `airU`) | `ci/lookpass5-jump` @ ff42b33 (landed) | `lookpass5jump` | worst bone turn a frame: arms 107°→21.5°, legs 58°→11° | `lookpass5-06-jump-BEFORE-AFTER` |
| 4 | Walking into a shop: a one-frame cut to a steep close-up of the back of her head (lookpass3's open item) → the soft cut on the walk-in too, and the first room picture is the SETTLED one: ENTRY steps her in (0.5 m steps, ≤ 4 m, stopping at furniture / walls, never toward the door) to the first spot where the settled lens looks down ≤ 33° with nothing solid at the lens, and runs the camera's easing before the first frame; she faces in when the room left her on its door spot (a room that places her itself — the shul's women's section — keeps its way); the held stick keeps meaning "in" ≤ 1.5 s; the over-the-shoulder framing waits till then. (Round 1's front-¾ → swing was sent back: a wall slab first, the lens through a clock + a corner, 1.5 s every entry.) | `interiors/engine.js` (entry + first frame only: `ENTRY`, `lensCover`, `enterInterior`, the room's first-frame camera, the stick in the room, `nw` in `orbitCamera`); `?entryshot=0` = before | `ci/lookpass5-door` @ 47aa7af6 | `lookpass5door` (`LP5_VIEW=up|side|small`) | realtor / bank / shul × 3 shapes: her figure 22–34 % of the screen's height (main 42–69 %), lens 20–33° down (main ≤ 57°), nothing at the lens > 11 % (main 22–33 %), no swing, soft cut (main none), she keeps walking in | `lookpass5-04-door-{up,side,small}-BEFORE-AFTER` |
| 7 | Townspeople all popped full figure ↔ stand-in on one line at 30 m, some flickered, far walkers glided frozen → each person their own distance (±3.5 m), 2.5 m hysteresis, far walkers bob + sway | `homes/crowd.js` › `tickCrowd` (`TUNE.STAG`, `TUNE.HYST`) | `ci/lookpass5-crowd` @ 95f79c0 (accepted) | `lookpass5crowd` | swaps 29–30.3 m → 27.3–36 m · flickers 1→0 · far bob 0→4.5 cm · draws unchanged | `lookpass5-07-crowd-BEFORE-AFTER` |
| 9 | E-bikes jumped lanes at corners and street ends (12.2 m in one frame) and swung 54° a frame → `bikePlace` steers toward its lane at ≤ 1.3× its speed, ≤ 3.2 rad/s (snaps only on a respawn) | `homes/crowd.js` › `bikePlace(p, dt)`, `BIKE` | `ci/lookpass5-townmove` @ 4354d08 (accepted) | `lookpass5townmove` | worst step 27× a bike's speed → 0.72× · worst turn 54°→6° a frame | `lookpass5-09-bikes-BEFORE-AFTER` |
| note | One What's New entry ("Lulu moves like a star": planted feet on the floor + stairs, smooth turns + landings, a shop opens on the whole room; 126 chars) | `whatsnew/notes.js` | `ci/lookpass5-whatsnew` @ 7cb51d0b | `whatsnew` ✓ | — | — |
| guard | Her dog stops with her (comes back, sits a step ahead in ≤ 2 s, never > 3 m) — #8 measured fine on main; this keeps it so | — | `ci/lookpass5-petguard` @ cb993b3a | `lookpass5pet` | 1.2–1.3 s to sit, ≤ 1.5 m | — |

CI (latest dispatches: -feet 49926303209, -turn 49934722050, -door 49937524183 — queued when written): each branch has one "3D full suite" dispatch with `node scripts/affected.js`'s groups + its own test (runs
49890272639, 49893252150, 49895529367, 49898486829, 49911974200, 49917493131, 49919808646) — all still QUEUED when this
was written (the shared machines were full); the local runs listed in each report passed.

## Dropped (measured, not reproduced — no branch)
- **#8 the dog doesn't stop with her**: stopping from a walk or a run, the dog comes back, ends a step ahead of her (where
  the camera sees it) and sits in 1.2–1.3 s, never > 1.5 m away; its gait is already stride-matched (`pets/rig.js` ›
  `move`). The survey strip showed it walking to that spot ahead of her, which read as "walking off" from behind.
- **#10 the get-in camera whip**: a plain get-in and the day's first (the driveway) both turn the lens ≤ 1.8° a frame and
  settle in ~1.2 s; the survey's swing was ~5° a frame over 0.6 s (`ARC_MPS` already caps the glide).
- **The car's roll**: a firm turn at 32 m/s rolls the body 3.2° on main; the survey's ~0 was a slow turn in town.

## Left / found on the way
- The shul: "faces in" would turn her toward the men's rows (chairs right in front); the shul places her in its women's section itself and keeps that (main's way). Owner's / coordinator's call whether it should change.
- The Kollege, the pet store and the phone store weren't walk-in doors in the Midwood test (`ctx.foot.spots()` gave the
  bank, the realtor, the shul, city hall…). Their ✋ entries go through the same soft-cut path → the same entry shot, but
  they weren't measured; `lookpass5door` picks them first wherever a town has them as walk-ins.
- `camfix` failed two car / driveway checks once while a second test ran beside it, then passed alone on
  `ci/lookpass5-door` (and on main) — timing under load.
- The townspeople's own stiff-leg walk (`homes/crowd.js` / `core/people.js`: phase 2.2 + 2.4 × speed) is within ~6 % of
  matching by estimate; not measured or changed.
- A woman walker can hold a raised waving arm for ~2 s while walking (`waveT`); left as the greeting it is.
- Several agents touch `lulu/person.js` (#1 in `update()`, #6 in `poses()` — a line apart) and `foot/index.js` (#2 and #5 in
  `walk()`, different lines): merge in the order feet → turn → treadmill → jump and run `scripts/guard.js` after each.

## Original ranked survey (for the record)
1 feet skate · 2 turns snap · 3 glide to a stop · 4 the shop-door cut · 5 treadmill · 6 jump arms · 7 crowd pop at 30 m ·
8 dog doesn't stop · 9 robotic town movers · 10 get-in camera whip — BEFORE sheets `3d/docs/qa/lookpass5-NN-*-BEFORE-2026-12-16.jpg`.
