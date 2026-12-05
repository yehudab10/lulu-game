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
now 310 → 311, textures 25 → 25, programs 58 → 58.

## Round 2 — outside rooms (landed after the first)
Towns + the highway, MEDIUM, a fixed spot by the precinct, Midwood → Lakewood → Midwood → Lakewood → Midwood in one page:
- a town costs the same on its 3rd visit as its 1st (Midwood 204 → 208 → 198 draws; Lakewood 273 → 268) — no repeat-visit bug;
- but the SAME budget leak outdoors: a town's people spawn the frame the last town's are put away, found the budget full of
  them and fell back to per-part people for good (fallback count 0 → 16 → 25 → 35 → 43). Now people out of every drawn scene
  leave the budget (at once when the budget is read, ~1 s otherwise; back the moment they're updated in a scene): 0 all the
  way, Lakewood 273 → 256–267 draws.
- LOW vs MEDIUM from a fresh page each: LOW is never above MEDIUM outdoors (Midwood 196 vs 204, Lakewood 271 vs 273, the
  highway 308 vs 308 with identical triangles) — but it saves almost nothing: worth a look at what LOW's `draw: 0.65` and
  `lod: 40` actually cull (the highway's tris are identical on both — the draw distance may not reach what's on screen).

## Round 3 — is LOW lighter outdoors? (yes; no change needed)
The coordinator's question came from round 2's numbers, which switched to LOW MID-RUN (the world built at the higher level
stays) and counted `renderer.info` only (it doesn't count MEDIUM's shadow pass). Measured properly — LOW set from boot, a
fixed spot, every draw the GPU makes in one frame incl. the shadow pass (main 2026-12-05, 844×390):
| spot | MEDIUM draws / tris | LOW draws / tris | LOW saves |
|---|---|---|---|
| the highway (the run's start) | 266 / 200k | 159 / 82k | −40 % draws, −59 % tris |
| Midwood by the precinct | 255 / 222k | 195 / 111k | −24 % draws, −50 % tris |
Both beat the target (≥ 15 % draws, ≥ 20 % tris). Pictures (main, unchanged): `3d/docs/qa/roomperf-{low,medium}-before-{hwy,midwood}-2026-12-05.png`
were taken in a scratch copy and not committed — LOW looks right (every building, tree, person, car).
Tried + reverted: the cloud ring as ONE mesh on LOW (9 → 1 draw in theory) — no measurable gain within the run-to-run noise
(± 10 draws from traffic), +8k triangles.
Where LOW's town draws go (195): her car + the driver figure ≈ 41 (13 body parts, 4 wheels × 4 materials, the banter
driver's 10 parts, her hair) — the biggest lever left, owned by features/lulu (car.js) + banter (rig.js); the town's merged
kit 22; the cloud ring ~9; each bus shelter 7 (one per material — 2 a town, `useit/busstop.js`); then ~100 small things
(signs, stickers, meters, flags…) of 1–3 draws each.
A switch to LOW mid-session (⚙️, or AUTO stepping down on a slow phone) drops the shadow pass at once (the big part); what's
already built at the higher level (the highway roadside per chunk, a town's crowd skin) stays until the chunk streams again /
the town is entered again — measured as small (town 196–215 vs 196 from boot). Nothing listens to the `gfx` event today.

## Left / noticed (not fixed here)
- LOW is only ~2–3 draws under MEDIUM in a room: the shadow pass isn't counted in `renderer.info` and the rooms' main pass is
  nearly the same on both levels. Her own skinned Lulu is 11 draws (one per material of `lulu_rig`) on every level — merging
  her materials into one (vertex colours / an atlas) would save ~10 draws in every room and outdoors.
- Flaky, seen on this branch AND main: `alive` "school: a roll → the people near her turn to look" (the kid stands behind
  her; it depends on the random runner), `places` "back out of the court (footRun)" (the detector line's dialog sometimes
  holds the room; 3 of 4 runs here, passed on main once), `roomuse` "walk-off glide" + one random room's framing
  ("urgent care: cooler blocked by Dress_reception" here, "the bakery: gumball in the lens" on main), `lanes` ≤ 45 (still 50).
