# ci/lookpass5 — LOOK PASS 5: MOTION (2026-12-16)

Survey of how things MOVE, judged as frame strips (exact game frames ~0.1 s apart; the fast clock's gate holds the game
while each picture is taken) at 390×844 upright and 844×390 sideways, MEDIUM, touch layout. Numbers are measured every
game frame by the same tour. The tour: `scripts/tests3d/lookpass5tour.js` (pictures only; `LP5_TAG` / `LP5_VIEW` /
`LP5_PART=foot|car|door|people|pet|drive|all`; raw frames go to `3d/docs/qa/lookpass5-raw/`, not committed).

## Ranked: the 10 worst (survey, waiting for the coordinator's GO)

| # | what a harsh player sees | measured | where | BEFORE sheet |
|---|---|---|---|---|
| 1 | **Lulu's feet skate.** Walking and running, the planted foot slides along the ground. The walk clip steps ~0.6 m (thigh ±0.42 rad); at 3.4 m/s she covers ~1.0 m a step. The run steps ~1.1 m; at 7.6 m/s she covers ~1.75 m. | stride vs speed: walk ~40 % short, run ~38 % short (tour drift number: planted foot moves at 75–84 % of body speed) | `features/lulu/person.js` (cycle rate `rateW` / `rateR`; no stride scaling) | `lookpass5-01-footskate-BEFORE-2026-12-16.jpg` |
| 2 | **Turns snap.** Reversing the stick whips her round 60° in one frame. Turning on the spot spins her like a statue on a turntable, and her feet never step. | 40°/frame (on the spot), 60°/frame (reverse while walking) | `core/people.js` › `face()` (exponential, rate 10), `foot/index.js` › `walk()` | `lookpass5-02-turnsnap-BEFORE-…` |
| 3 | **She glides to a stop.** Her legs keep shuffling in place while her body slides the last bit (the cycle keeps ticking at its minimum rate while the weights fade). | planted foot 0.7–0.9 m/s while her body is at 0.35 m/s (slide 200–250 %) | `lulu/person.js` (cycle rate floor 0.55), the idle blend | `lookpass5-03-stopglide-BEFORE-…` |
| 4 | **Walking into a shop is a hard cut.** One frame shows the street. The next shows a steep top-down room camera looking down on her head. There's no ease and no match of direction. | 1-frame swap, the camera's height and angle change completely | `interiors` walk-in swap (`foot.walkedIn`, ci/doors); the room camera's first frame | `lookpass5-04-doorcut-BEFORE-…` |
| 5 | **Treadmill against walls.** Pressed into a wall or a counter, her legs keep walking at full rate on the spot. | the stick is held, her speed is ~0, and the walk weight stays 1 (inside the realty office) | `foot/index.js` › `walk()` passes the STICK speed (`F.vel`), not how far she really moved | `lookpass5-05-treadmill-BEFORE-…` |
| 6 | **The jump's arms snap.** At the top her arms jump from straight up to straight out in one frame. On landing her tucked legs straighten in one frame. | 2-state `air` pose (`vy > 0 ? 1 : -1`) with no blend | `lulu/person.js` › `poses()` (`o.air`), `foot/index.js` | `lookpass5-06-jumparms-BEFORE-…` |
| 7 | **Townspeople pop at 30 m.** A person switches between the full figure and the far stand-in exactly 30 m from the camera. That's 24 switches in 8 s of running down one street. | swap distances 29.2–31.0 m, no fade or hysteresis | `homes/crowd.js` › `tickCrowd` (`nearR`, LOD) | `lookpass5-07-crowdpop-BEFORE-…` |
| 8 | **Her dog doesn't stop with her.** When she stops, the dog trots on past her and away. It never comes back to sit beside her in the 1.2 s strip. | dog still moving at the end of the strip, no `sit` | `pets/companion.js` (heel: the stop / sit) | `lookpass5-08-petstop-BEFORE-…` |
| 9 | **Robotic town movers.** An e-bike rider swings ~90° in 0.3 s at a crossing. A walker holds one arm straight up while walking (the wave pose locked on). The stiff-legged walk has no knees. | e-bike heading change ~90° / 0.3 s | `homes/crowd.js` (bike heading, `waveT`), `homes/rig.js` | `lookpass5-09-townturns-BEFORE-…` |
| 10 | **Getting in the car whips the camera.** As she steps in, the camera swings ~90° round the car in ~0.5 s, from beside her to behind the car. | no single-frame jump (< 0.6 m/frame), but a fast orbit | `foot` get-in camera / `core/camera.js` hand-over | `lookpass5-10-getincam-BEFORE-…` |

Seen but not ranked:
- **The car hardly rolls in a turn.** The body roll stayed ~0.001 rad through a full-lock turn at speed. The pitch on the brake is fine (−0.05 rad).
  `car.js` › `updateVisual` (`latAcc` may be ~0 from the steering model). Sheet `lookpass5-11-carroll-BEFORE-…`.
- Getting out of the car: clean. No teleports, and the camera moves < 0.6 m a frame.
- The roll / slide / jump: no position jumps.

## Fix plan (after GO)
One branch per item: `ci/lookpass5-<topic>`, cut from main. Each gets a test that fails on main (the foot drift as
ground-contact drift, deg/frame, the walk weight while blocked, the pop distance spread…) and BEFORE / AFTER sheets.
