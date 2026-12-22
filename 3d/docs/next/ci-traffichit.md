# ci/traffichit — drivers see her, and the reds left over from ci/reds (2026-12-21/22)

## A. Traffic drove into her

**No commit broke it.** The driving code did not change between e4fcde018 and main; the staged situations of `trafficyield`
fail the same way on both ends (no full bisect was run). The green lap of 12-20 was luck. The causes:

| where | cause | now |
|---|---|---|
| the ambulance (`roadevents/drivers.js`) | matched her speed but kept no distance: a barricade that bounced her back put her into it (GitHub's `sweeproad3` hit) | brakes like any driver (`traffic.herAhead` / `safeSpeed` / `brakeFor`) |
| oncoming cars (`traffic.js`) | never braked for a player stopped or crossing in their lane | keep coming only at one who drives AT them |
| all lane cars | saw her only once her side was in their lane | see her coming over a second ahead; a car moving into her goes back |
| towns, online / party (`openworld/towntraffic.js`) | cars on the shared clock drove through a stopped car at 7 m/s (`crimecar`, `towntraffic2`) | `lagClock()`: hold back on this screen, go round after 15 s, catch the clock up |
| towns, offline | "waiting" counted the frame's capped step while the clock ran on real time: under 20 fps the car crept into her | counts real time |

Not reproduced: the van hit at s ≈ 5,215 from ci-reds.md. An oncoming car is the best guess.
Two traps, both caught by `useitbus`: a player who just stands in the lane must not stop a street for everyone
(`HOLD.patience`), and whoever rides ON a car is not in its way.

## B. The others

| file | game or test | cause |
|---|---|---|
| artpass | game | not a seated speaker: a toast clipped the greeter's bubble and the search had no place just above it (`interiors/fx.js`) |
| careers `L.slow` | game | says "Each one pays a bit less" (×0.8, ×0.64 …) |
| nolag | game | a camera ray exactly on a seam between two mesh chunks passed through (bounds with no thickness) |
| idlelife | game | the seated + waiting loops had moments of near stillness: a small knee tap / heel rock |
| lookpass5crowd | game | a look's pool of full figures went by list order, so somebody lost hers right after getting it |
| crimefriends | game | a "moment" lived 4 s from when it happened, not from when it was first sent |
| yeshivawave | game + test | the event went out while she was still changing rooms; the mashgiach walked by the frame's step; the test looked before the hush |
| purpose3pics | test | nobody pressed ✕ on the menaheles' line when the option was clicked quickly |
| lookpass6drive | test | not traffic: gas held, nobody steering, looks timed by the machine: a slow one had her 11 s down the street into a PARKED car. Judged by game time now |
| petspics | test | she kept walking between the two pictures, further on a slow machine |
| partners2 | test | placed at the precinct while a page was out of town: it goes back in first (cause of leaving not seen here) |
| qaseam | not reproduced | GitHub's picture: a brown surface right against the lens for one look. Green here |

Red on main without this branch (09139eb2d), not touched: `alive` (wallstResShaft: no prop moves), `perf` (31 undisposed
geometries against 30; mostly the shared people cache, `lulu/npc.js`).

## C. Second round (branch `ci/traffichit2`) — `alive` done, `perf` NOT finished

- **alive** — done: the one-bedroom (`wallst/penthouse.js`, `resShaft`) has washing on a line over the radiator that sways.
- **perf** — do NOT land the last commit's test as it is (it is red), and do NOT raise the limit: it is not only caches.
  Measured with `PERF3D_SCENES=cruise,drive PERF3D_DRIVE=<s>`, two runs, one of each length:

  | drive | people bakes kept (≤ 48) | dealers' kit parts (≤ 6) | everything else | textures left |
  |---|---|---|---|---|
  | 40 s | 13 | 6 | **62** | 0 |
  | 120 s | 39 | 6 | **263** | 7 |

  `renderer.info` geometries went 321 → 746 over the long drive, textures 38 → 71.
  The old check summed only the 14 biggest rows (`K.orphans` ends in `.slice(0, 14)`), so most of it was never counted.
  Next: print every row of "rest" and split it in two: geometries of the shared model library (`models.js`: a template's
  geometry leaves the scene with its last clone and is kept on purpose, a bounded number) and the ones built per object and
  never disposed. Suspects from the rows: `chunk/BanterBillboard` and `ReBillboard` (materials + 1024 px textures),
  `ReArrowBoard`, `lodFar`, an unnamed `PlaneGeometry`. `userData.kept` (npc.js, dealers/models.js) is the marker to reuse.
