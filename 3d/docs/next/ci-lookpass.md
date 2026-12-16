# ci/lookpass — hand-off (the look pass, 2026-12-15 → 16)

A harsh look at (A) **Midwood on foot** and (B) **the 📱 phone + its apps**, upright 390×844 and sideways 844×390
(+ 667×375), LOW / MEDIUM / HIGH, day + night. STEP 1 was a ranked fix list with pictures; then each fix the coordinator
picked went on its own `ci/lookpass-<item>` branch cut from main, with before/after sheets (on main: `3d/docs/qa/lookpass-07-window-frame-*`, `-09b-*`, `-11e-*`, `-14-*`; every other sheet + the raw shots stay on the `ci/lookpass` branch),
and the coordinator landed it. `ci/lookpass` itself holds only the pictures, the tour test and this note.

## The tour

`scripts/tests3d/lookpasstour.js` (on the `ci/lookpass` branch) — not a check: pictures of Midwood on foot + every phone app.
`LOOKPASS_TAG=before|after LOOKPASS_VIEW=up|side LOOKPASS_Q=low|medium|high LOOKPASS_PART=foot,phone`
→ `3d/docs/qa/lookpass-raw/`. Skipped without a tag.

## What landed (one branch each — all on main by aff64e68)

| # | What | Where | Sheet |
|---|---|---|---|
| 1 | The camera never parks inside a wall / shop front on foot | core/camera.js (`ci/lookpass-camera`) | lookpass-01-* |
| 2 | The ✋ prompt pill: never on her, a button, the stick or a bubble; undocks when its room < 150 px (`DOCK_MIN`) | hud.js (prompt2) | lookpass-02*, test `lookpassprompt` |
| 3 | The day's "go here" beam fades to a whisper up close (the ring says "here"), full from down the street | features/day `BEAM`, openworld/marks.js | lookpass-03-*, test `lookpassbeam` |
| 4 | Shop fronts paved to the sidewalk (no lawn band before a store) | town/build.js `PAVE_SHOPS` | lookpass-04-*, test `lookpasspave` |
| 5 | Hotwire: only kerb cars, scored by the car's centre (hotwire3) | foot/index.js, town/parked.js | lookpass-05-*, test `lookpasshotwire` |
| 6 | People / props right at the lens are hidden for the frame (never `visible`: layers.mask) | core/lensfolk.js (+ camera.js, town coins, earn/shifts, openworld/spots) | lookpass-06-*, test `lookpasslens` |
| 7 | A Midwood house's window FRAME stays on its wall at the lens — only the porch Trim thins (`PORCH_OUT`) | town/kit.js `wallFront` (`ci/lookpass-window`) | lookpass-07-window-frame-* |
| 8 | Night on HIGH: lit shop glass ≤ white under the bloom (`GLOW_BLOOM` 0.8), the day's beam × `BEAM.hdr` up close | town/index.js, features/day (`ci/lookpass-glare`) | lookpass-08-* |
| 9 | Town edge: the skyline blocks get windows (flat pier strips) + a base course; a clipped hedge + trees close the lawn | town/landmarks.js `buildSkyline` (`ci/lookpass-edge`) | lookpass-09-*, 09b |
| 10 | The phone held sideways: a wider handset, 6 icons a row, lists to pick from two across (container ≥ 500 px), the map fills the panel | phone/style.js, ui.js (`data-app`), apps.js (`ci/lookpass-phone`) | lookpass-10-*, 10b |
| 11 | The town map: fitted to the town, blocks drawn, street names, pins spread apart, HER marker first (pulse, never pushed); sideways the map sits BESIDE its list (chips, the pinged place, the places — `.lp-mapl` / `.lp-mapr`) | pins/map.js `drawTown`, phone/apps.js + style.js (`ci/lookpass-map`) | lookpass-11-*, 11b, 11c, 11d; test `pins` (sideways) |
| 12 | TKA rows say "No ticket yet" in plain words | features/abroad data.js / index.js | lookpass-12-tka-* |
| 13 | Ring of colliders round the strip landmarks (she walked into them) | town/landmarks.js | test `lookpassstrip` |
| 14 | A speech bubble keeps off the WELCOME banner (`#banner` in hud.js `BUB_SEL`); pushed below its speaker, its tail points UP (`.fbub.under`) | hud.js, foot/bubbles.js (`ci/lookpass-bubble`) | lookpass-14-*, 14b |
| — | ONE whatsnew note for the pass: "A sharper Midwood and phone" (`lookpass-sideways`) | whatsnew/notes.js (with 11) | — |

## Known nits left (the coordinator said leave them)

- **The thin lawn strip by a corner house** (Kings Hwy, block 3,1): the cross street's corner house stands ~0.5 m inside the
  Kings Hwy face's lot line. A real fix is a corner margin in `layoutFace`, which re-rolls every layout and every door id
  (`town:lx:lz`: homes saves, real estate) — not worth it; no Midwood-only data patch either.
- **lookpassbeam on HIGH**: its 0.3-at-100 m floor still holds (the HDR factor only applies inside `BEAM.far`).
- The Kumquat "Apps" folder was skipped (coordinator).
- **`collegelook`'s `avenue2` view is flaky** (~170 ↔ ~300 draw calls by run, same code): its AGENTS.md §7 backlog line is on the `ci/lookpass` branch (not on main yet). It showed
  up red in both full suites here (item 10, item 8) and was proved on the base commit without the change.

## Scratch tests (never committed)

`zzphone` (phone shapes × apps; `ZZ_SIZES`, `ZZ_APPS`, `ZZ_ALLPINS`, `ZZ_PING`, `ZZ_TOWN`), `zzglare` (night shop rows ×
quality), `zzwin` (Kings Hwy window: raycast + `seenear=0`), `zzedge` (the town edge + the phone backdrop; logs the town's
triangle total), `zzbanner` (banner + bubble). Rebuild them from the descriptions if needed.
