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

## Left
- (filled in as the steps land)
