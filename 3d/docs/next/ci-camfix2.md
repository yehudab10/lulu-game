# ci/camfix2 — the camera's first two minutes, part 2 (2026-12-05)

## Left (≤ 10 lines)
- camfix › DOOR KNOCK up #30 (Midwood, a pine boxing the doorstep) went red once in a long gate run (67 % covered) and
  green in 3 re-runs incl. the full file: a flaky marginal spot (see ci-camfix.md), not from these changes.
- (C) upright at Ima's door the top ~20 % shows the pale space above the dollhouse's ceiling edge (behind the HUD) and
  the bottom the low front wall (solid) — readable; a dark backdrop round the house would finish it.
- (D) dropped: done by another agent (main fee3f091, core/seethrough.js).
- (B) sideways at the home start the test's spot isn't held in (lens 7.5 m) — the upright frame is the one that was.
- (B) the big rise is town-only (houses + hedges): at a rest area / JFK a building's overhanging roof caught a climbing
  lens (sweepcamera's rest-area check), so there the old small lift stays.

## Done
- (B) `core/camera.js › carClip`: a wall holding the chase lens in lifts it by what the wall took (× 0.7 upright,
  × 1.0 sideways, ≤ 5.5 m), the look drops onto the car (`CAR.rise`) and the fov widens a little. At the home start
  upright: lens 3.0 m at her head → 4.4 m, 2.8 m over the roof, the whole car in frame, the menorah under her.
  Test: camfix › "IN THE CAR · the home start's driveway" (the car box is now measured per mesh, turned with the car).
  Pictures: `3d/docs/qa/camfix2-{before,after}-incar-{up,side}-2026-12-05.png`.
- (C) Ima's front door, first frame: `luluHome` `cam.open.z1 = 1.0` (data, decor/house.js) lets the lens step 1 m out
  through the dollhouse's cut-away front instead of climbing to the ceiling over her head: 54° → 32° down upright
  (28° sideways, Ima in the kitchen in frame). `interiors/engine.js › fadeOccluders`: a faded piece in the nearer 60 %
  of the way from the lens to her (`NEAR_GONE`) goes fully clear + hidden — the open front door had been a 0.18 wash.
  She stays solid. Test camfix › "just inside the door": ≤ 40° down, nothing half-faded at the lens.
  Pictures: `3d/docs/qa/camfix2-before-home-door-up-…`, `camfix2-after-home-door-{up,side}-2026-12-05.png`.
