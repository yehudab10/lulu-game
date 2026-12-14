# 🔴 Red sweep 6 (2026-12-14) — the reds nobody owned on main

Branch `ci/redsweep6`. One line per file; (a) = the GAME was wrong, (b) = the TEST was wrong / racy, (c) = written up.

| file | what | how |
|---|---|---|
| sharedhwy "A's on-foot thing drawn on B's screen" (+ the cascade after it: honk, holds back, WL0, car alarm, billboards) | **(a) game** | `multiplayer/net.js`: the table of SHOWN kinds (`ctx.mp.showMine` — the things around one player that others draw) had a cap of 40 and was FULL (16 `tow_car_<skin>` + 4 earn riders + the careers callers…). The last kinds in were silently refused: the careers' **bubbe caller was never shown to other players**, and the test's own kind. Now 64, a refusal is a `console.error` (so "no page errors" goes red), and sharedhwy checks there are ≥ 8 free. |
| worldclock "A's offset ≈ 0", sharedhwy + sharedtown "the two screens' world clocks agree (≤ 150 ms)" | **(b) test** + a small **(a)** | The clock's first sample is taken while the page loads (a slow round trip → up to ~150–200 ms off on a CI machine); the good pings follow in seconds but the offset SLEWS in real time — and the tests waited 60 game FRAMES, which is no time at all on the fast test clock. `party3d.js › clockSettled(page)` waits (wall time) for ≥ 3 samples and the slew to finish; the three checks use it. Game: the slew was 2 ms per timer tick — a background tab ticks once a second, so its clock stayed ~150 ms off for over a minute; now 20 ms per REAL second whatever the timer does (`multiplayer/worldclock.js`). |
| sharedhwy "C2: the shared cars queue at a train crossing's gates" | **(b) test**, partly | The train went on the timetable (9 s out) BEFORE its models had loaded; now the crossing is built first. Still open, see below. |
| partners "both caught together", "sees the partner in the cell", "one court clock" (CI only; the file took 50 min there) | **(b) test** | Two pages, two paces: the guest is booked at once and her cell waits 40 GAME seconds for the partner; the host's real arrest takes as long as the test's key presses take. On a slow machine the guest went to court alone and the crew was over. The wait is held open (`CREW_TUNE.waitCell`), and the pair's 22 real-second court clock gets the same +240 s on both pages while the cell is checked (their difference — what "one court clock" measures — is untouched; the test calls court itself afterwards). |
| partners / arrestparty "the job HANGS" | **(b) test** | The key-press loop (`talk`, ≤ 400 presses) calls `frames(3)` each time, and on a page that has stopped drawing each of those waits its full minute: hours. It now gives up after 3 minutes WITHOUT A NEW FRAME (or 25 min in all) and says where (state, paused, hidden, frames drawn). Both files are `fast: false`: on the old clock a CI machine steps the two pages at ~1 game frame a second (PROF: 770–940 ms per game frame, 85 ms of it work), so partners honestly takes 15–50 min there — slow, not hung. A truly stalled page was not reproduced. Their into-Lakewood setup asks `town.enter` up to 3 times and says what it answered (CI once: arrestparty's guest sat 800 frames in `playing` with no town). |
| friends "A: 👯 shows Leave the group" (CI only) | **(b) test** | ONE `openPhone("owparty")` right after a mission starts; the phone refuses while a line / pause / cutscene / screen is up. The test taps again (as a player would) for the same 20 s and, if it still fails, says why (state, paused, dialog, view, cutscene). |
| playershopsworld "threw: Execution context was destroyed" (CI only, twice at the same line: B's `visitShop`) | **(c)**, with a probe | Green locally (70 s). B's page reported no navigation and no error, so the next suspect is the page's renderer dying; `guestPage` now records a crash as a page error, and the throw prints the guest's navigations / errors / url. Read the next CI failure of it before anything else. |
| coachfriends, earnplay | closed | Not red any more: both green in the full suite on main (6daac8ee) and on `ci/careers`; coachfriends green locally. |

## Left (written up)

- **realestate "the QA watchdog: no flat glitch" — a real picture bug, reproducible every run.** At `lakewood:216:107`
  (141 Forest Ave, a `town_townhouses` home; door x 64.24, approach x 65.7, the street to the east) the test stands her
  on the sidewalk facing the door while the FREE camera's yaw is still the last step's (looking east). The lens then sits
  at x = 63.85 — west of the door, 15 cm behind a west-facing surface of the town's merged mesh at x = 64.0 (the stoop's
  wall), her out of the picture: one flat brick colour, for as long as she stands there (3 stands: the door, the
  mailbox ×2). A player gets it by walking to a townhouse door and turning the camera to look back from the house.
  What it is NOT: the block-outline pad — `foot/jump.js › CAM_FRONT` 2.4 → 3.0 changed nothing (the lens stayed at
  63.85), reverted. Next: log which rule in `camClip` (jump.js) / `clipCam` (foot/index.js) / `core/camera.js › orbit`
  returns the 2.2 m / 1.6 m boom there (the house's own collider circles are skipped in a town: `c.kind === "house" &&
  !c.camWall`; `ctx.houseCamHit`; the "pivot inside its pad" branch p = 0.05) and make the lens stop on HER side of the
  stoop. Files: `3d/js/features/foot/jump.js`, `3d/js/features/town/build.js › DIMS.town_townhouses` (prot 1.0, the
  stoop really stands ~1.8 m out). Too deep in the camera for a sweep (every camera test is calibrated on it).
- **sharedhwy — two kinds of checks still depend on the moment the test runs** (the world plan re-rolls every 10 min, the
  shared traffic is a function of the world clock):
  1. "C3/C4: the speed traps, parades, bus stops, crossing guards, trains + tolls come from the world's plan" needs ≥ 1
     of those six kinds somewhere on the lap RIGHT NOW; in some 10-minute blocks there are none (`{"a":[],"b":[],"n":0}`
     on both screens — the two plans agree, there is just nothing of that kind). Needs a way to ask the plan at a FIXED
     world time (`party/plan.js › wnow()` is read directly), then compare the two screens there.
  2. "C2 gates", "A1 round the steamroller", "holds back behind her": each waits ≤ 60 s for a shared car to come by in
     a lane no parked player blocks. A is parked in lane 5.25 and B 30 m ahead in lane 1.75, so the cars behind them
     hold; when the block's traffic is thin (5 live cars) none reaches the gates in time. Needs B parked out of the way
     for these steps (or the wait to pick a car already past both players).
  Seen locally 2 runs in 4; the CI run of 2026-12-13 had neither.
- Noticed, not touched: `party/traffic.js › ai()` — a shared car held behind a stopped player (or a train's gates) for
  more than ~2 s is > 40 m behind its clock position and takes the "spawned / a long pause" branch: it snaps onto the
  clock, i.e. through whatever held it. Worth a look by whoever owns the shared highway.
