# ci/worldlook2 — the world, judged harshly, round 2 (Shabbos 2026-12-05)

## Step 1 — the parked car (landed)
- `features/town/carshape.js`: four shapes (sedan, minivan, SUV, boxy station wagon with wood panels) from ONE parametric
  recipe with a fixed topology → the near build is one geometry + three morph offsets, ONE instanced draw for all of a
  town's near cars (was 2). Near = 698 triangles (≤ ~700), far = 116 (was ~125; LOW is cheaper).
- No Blender needed any more for the town's parked cars (the old `town_*_near` glbs are only the rest areas' lots now —
  exits/build.js; the airport keeps `town_*_lod`, untouched).
- Far build hidden while the near one shows (hideTagged with update ranges: a few dozen vertices, not the cluster), so the
  arches can be really cut. Shapes are a position hash: the towns' seeded streams are untouched.
- Pictures: `3d/docs/qa/worldlook2-parked-midwood-2026-12-05.png` (BEFORE | AFTER, noon / golden / night, MEDIUM),
  `worldlook2-parked-lakewood-low-2026-12-05.png` (Lakewood on foot MEDIUM, LOW Midwood, LOW Lakewood night).
- Measured (same spots, before → after): Midwood Ave M driving MEDIUM 109–115k → 114–119k tris (traffic varies), 117–130 →
  118–127 calls; Lakewood on foot MEDIUM 120–128k → 99k; LOW 89–103k → 78–106k.

## Step 2 — moving cars
- Looked at town + highway traffic at phone size, MEDIUM + LOW (noon + night). MEDIUM's moving minivans (the improved lite
  build) sit fine beside the new kerb cars — left as they are.
- LOW (weak phones, PS5 / TV): town minivans were today's grey box model, ~a dozen draws each. Now a town minivan in
  sight nearer than 100 m is the kerb's near build (minivan shape) in ONE instanced draw (`town/cars.js` › lowIM); a car
  she's hit is the real model again. Far drivers (> 100 m) + the ambient minivans from the ramp use the kerb's far
  minivan build (`ambient.js`).
- Far hills (`features/horizon`): tinted toward the sky's blue — they were the ground colour and read as a flat beige
  band at the end of a town street.

## Step 3 — clear street views on foot
- A sweep (a test file kept out of the repo): both towns' sidewalks every 16 m, both sides, the camera behind her looking
  along the street — 1018 spots. Measured from the REAL picture (its depth buffer, after every see-through cut): the share
  of the frame's middle third that is something solid above 0.4 m and nearer to the lens than she is (by 1 m).
- What filled the frame: kerb cars beside the lens, street-sign blades / one-way signs / poles right at the lens, a street
  tree's crown beside the camera. Walls / houses are the camera's clip (core/camera.js) and weren't touched.
- Fixes, all in the see-through cut (`core/seethrough.js`, building on ci/sweep-camera's tube): (1) kerb cars thin out in a
  WIDER tube (2.2 m at the lens → 0.75 m by her; `carshape.js` › CAR_TUBE); (2) a new NEAR-LENS fade: anything patched
  within 2.6 m of the camera thins, gone by 1.3 m (`SEE_NEAR`) — leaves, trunks, poles, kerb cars, and now sign faces
  (`SIGN_FLAG`: a material named Sign* / StopSign* / StreetSign*, and the town's sign atlas — near only, never cut along
  the tube, so a sign on a wall isn't holed); a town tree's leaves / trunk / a pole (the flagged ones) get a 1.6× wider
  ring at the lens (a crown beside the camera).
- Measured, 1018 spots: spots with > 15 % of the middle third covered 93 → 37, > 30 % 18 → 4 (before the leaf ring).
  `?cartube=0` / `?seenear=0` turn the two off (before / after pictures). Picture: `3d/docs/qa/worldlook2-camera-2026-12-05.png`.
- Still there (other fleets' models, not faded — no distinct material to flag): dark wooden porch / pergola frames beside
  the sidewalk in Midwood (E 8th St ≈ along 204, Avenue L ≈ along −180) at 4–5 m from the lens.

## Left
- (filled in as the steps land)
