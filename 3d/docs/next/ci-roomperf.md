# ci/roomperf — rooms cost the same every time (2026-12-05)

## The cause, in one sentence
The skinned townspeople spawned in a room (`features/lulu/npc.js`, one draw call a person) were never forgotten when the room
closed — a disposed set's scene kept them "alive" — so after a few rooms the 40-person budget was full and every later room
drew its people the old way, part by part (~16 draws a person); LOW's budget was 0, so LOW always drew them part by part.

## The fix
- `core/sets.js` › `dispose()` marks the scene (`scene.userData.disposed`) and frees the skinned meshes' bone textures + the
  lights' shadow maps (≈ 12 GPU textures a visit piled up before).
- `features/lulu/npc.js`: people in a disposed scene leave the live budget at once (their materials disposed); a bake (the
  person's geometry, one per colour mix) nobody uses is kept for the 16 most recent, older ones freed. `NPC.cap.low` 0 → 40.
- `features/lulu/index.js`: her own skinned Lulus in a disposed scene leave the per-frame list too.
- Test `scripts/tests3d/roomperf.js` (bank, precinct, hospital, city hall × 5 rounds on MEDIUM, then LOW).
  `ROOMPERF_QA=1` (+ `ROOMPERF_Q=low`) → `3d/docs/qa/roomperf-<room>-<level>-<visit>-2026-12-05.png`.

## Numbers (draw calls of the room's frame, the test's fixed pose, MEDIUM unless said)
| room | main: 1st → 5th visit | now: 1st → 5th | main LOW | now LOW |
|---|---|---|---|---|
| bank | 72 → 154 | 72 → 72 | 152 | 70 |
| precinct | 101 → 136 | 101 → 101 | 133 | 98 |
| hospital | 113 → 161 | 113 → 113 | 159 | 111 |
| city hall | 79 → 186 | 80 → 81 | 184 | 79 |

GPU memory after rounds 3 → 5 (4 rooms a round): main geometries 386 → 464, textures 166 → 266, programs 65 → 71;
now ~321 → 325 → flat after the bake cache, textures 25 → 25, programs 58 → 58.

## Left / noticed (not fixed here)
- LOW is only ~2–3 draws under MEDIUM in a room: the shadow pass isn't counted in `renderer.info` and the rooms' main pass is
  nearly the same on both levels. Her own skinned Lulu is 11 draws (one per material of `lulu_rig`) on every level — merging
  her materials into one (vertex colours / an atlas) would save ~10 draws in every room and outdoors.
- Flaky, seen on this branch AND main: `alive` "school: a roll → the people near her turn to look" (the kid stands behind
  her; it depends on the random runner), `places` "back out of the court (footRun)" (the detector line's dialog sometimes
  holds the room; 3 of 4 runs here, passed on main once), `roomuse` "walk-off glide" + one random room's framing
  ("urgent care: cooler blocked by Dress_reception" here, "the bakery: gumball in the lens" on main), `lanes` ≤ 45 (still 50).
