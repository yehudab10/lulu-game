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

## Step 4 — the far end, the rest areas, the walk
- The pale band at a town street's end was the far hills (step 2, `features/horizon`).
- Rest areas' lot cars: the towns' code-built near build (`carshape.js › nearTemplate`, merged with the lot like before,
  4 shapes by where they stand; the two old glb near builds no longer download for a rest area). The previous agent's
  `town_*_near` glbs are now unused by the game (kept in `3d/assets` for the airport fleet's owner to decide).

## Left (walked both towns once more at 844×390, MEDIUM + LOW — what still reads as a placeholder)
1. LOW: a kerb car right by the lens is the FAR build (hexagon wheels, flat) — LOW never draws the near build (budget
   rule "LOW unchanged or cheaper"). Drawing the nearest ≤ 8 within 10 m on LOW would cost +1 draw, ≤ 5.6k tris.
2. LOW: highway traffic is still the old fleet (sedan / van / truck boxes). The kerb's sedan + minivan near builds could
   stand in (one instanced draw) like LOW's town minivans now do; no truck shape yet.
3. Midwood, Avenue J by Brooklyn College: a tall plain red-brick box beside the sidewalk + a big flat empty lawn behind the
   fence (no paths / trees / benches) — reads unfinished.
4. Dark wooden porch / pergola frames beside Midwood sidewalks (E 8th St ≈ along 204, Avenue L ≈ along −180) fill a
   corner at 4–5 m from the lens — other fleets' models, no distinct material to fade.
5. Rest area on foot by the building: a dark-grey low wall at the lens fills the lower-left quarter (camera clip vs. the
   lot's building row).
6. Coins on town streets: flat gold pucks, big at foot level (the previous agent's #11).
7. JFK's landside lot cars are the old far build `town_*_lod` up close (airport — the owner's other account; the change
   would be: draw `carshape.js` near builds within 20 m like `town/nearcars.js`).
8. (coordinator, not done) The HIGHWAY chase camera sits inside a tree's canopy for ~100 frames at lap metre s≈4428 —
   one flat dark-green screen (red-test agent's smoke-shots/flat-drive_the_lap-f7428.png; `qa7` checks the same for
   Midwood on foot). The town's leaf near-lens fade (SEE_NEAR × leaf) is only for flagged town trees; the highway's leaf
   look is `merge.js` (`seeThrough(m, { all: true })` → vSee 1, the plain near ring 1.3–2.6 m). Fix: give the highway leaf
   look the wider ring too (vSee 3, or a `wide` option), and/or move trees whose canopy the chase path crosses back from
   the road edge; then scan the lap + both towns for "one flat colour" frames with a script.
9. (coordinator, not done) HERO kerb cars: next to Lulu the near build's 8-sided wheels + flat hubs and its body facets
   still read low-poly beside facades' new buildings (3d/docs/qa/facades-after-homestreet-noon-2026-12-05.png,
   facades-after-avem-foot-golden-2026-12-05.png). Wanted: for the ~6 nearest (≤ 12 m) 14–16-sided wheels + a hubcap
   ring + dark tyre, smoother body, a slightly stronger window sky gradient. In `carshape.js` the wheel side count is
   `N8 = 8` in `nearSoup` and the topology must stay the same for all four shapes — a second geometry (hero, wheels at 16)
   as a second InstancedMesh capped at 6 (+1 draw, ≈ +6 × 250 tris) is the simplest; measure the town lines first.
10. Still red on main, not from this work: `sweepcamera` "lakewood house … facing bubbe" (camera in a room wall),
   `whatsnew` (door-plaques note 159 chars + "newest first").
