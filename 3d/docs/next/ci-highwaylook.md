# ci/highwaylook — the highway as a designed world (2026-12-05)

## What's on main
- `features/highwaylook/` — ground (mown verge + fields + shade under tree lines, one 512 px mask round the camera),
  road (asphalt wear, tyre tracks, patches, tar snakes, tired paint; a lighter shoulder with a rumble strip), roadside
  (tree clumps, hedgerows, fences, far tree lines = the middle distance, barns + silo / water tower, billboards with drawn
  parody ads, reflector posts, quarter-mile markers, guardrails on tight bends) — ONE merged mesh per highway chunk.
- Measured (844×390, software GL, `scripts/tests3d/highwaylook.js`): MEDIUM +5 draws (one per visible chunk), +0.8k–28k
  triangles at the 4 spots; LOW +0 draws, +0 triangles (shaders only). Whole-scene draws vary ±100 run to run with traffic /
  road events, so the roadside's own count is measured directly (`hw` in the test's output).
- Pictures: `3d/docs/qa/highwaylook-{before,after}-<spot>-<hour>[-low|-upright]-2026-12-05.png`.

## Landings
- 1: 42f310c / merge 87f9586 — everything above + the snow look + the s≈4428 check.
- 2: the BEFORE snow + upright pictures (same spots / hours as the AFTER ones).
- 3: snow reads WHITE + snow caps by up-facing normal (`caps.js`: the roadside + the chunks' shared merged trees / houses, no new draws); bolder fields (gold / brown / dark crop green), wider rows, darker field borders, farms 38–70 m out; the asphalt's speckle softened in the nearest ~15 m (a blurrier mip + a fine grain); clumps + hedges sway (core/gfx.js' wind, `sway` = height); test shot `billboard-speed-noon`.

## The lap's regions (worth knowing)
The one world's lap reuses the Story Trip's palettes: fall 0–5000, pool 5000–11300, coast 11300–16000 (beach + ocean on
the right). Fields + farms only in fall / pool; the coast gets the road furniture + billboards only.

## Left / ideas
- Fields read best from above; from the driving camera they are thin bands — a stronger palette or bigger cells could help.
- Culverts (guardrail over water) not done — the highway has no water crossings to hang them on.
- The snow look only shows while atmos has snow cover (weather snow — around Chanukah); `?highwaylook=0` compares.
- The harness's camera sometimes sits ahead of the car at the `farm` spot (a placement quirk of the test, not the game).

- (ci/worldlook3, 2026-12-05, for the coordinator) The JFK kerb budget: from the landside a dozen chunks' merged roadside
  stood in view (+14 draws / +24.8k tris on MEDIUM → 150k > 137.5k). `index.js › cutRoadside`: while `ctx.airport.inside`,
  a chunk's `hwRoadside` mesh is drawn only within 160 m (CUT_D, its bounding sphere) of the camera — kerb MEDIUM 134.9k.
  Nothing in features/airport changed (it only reads `ctx.airport.inside`).
