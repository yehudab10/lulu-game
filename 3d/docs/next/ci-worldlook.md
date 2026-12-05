# ci/worldlook — the world, judged harshly (Shabbos 2026-12-05)

## Left
- ONE landing (everything below): CI run 47480275673 on fa274c0 (main merged) → if green (or only main's own reds),
  push to main + check the Smoke workflow.
- Notes for others: JFK's lot cars use `town_*_lod` (now the far build — fine at distance, plain up close: the airport
  could draw `town_*_near` near her as `features/town/nearcars.js` does); on CLEAN main `exits` (a sign over an
  interchange lane; rest-area draws 348 vs ≤ 346), `houseswalk` (use_chair2/4 prompt) and `impoundfix` (camera over the
  fence; 0/6 break-ins) fail locally; the on-foot camera at the kerb can sit inside a parked car (core camera).
- Dropped: minted coins (2× the puck's triangles × every coin in a town broke the night budget); near cars' shadows
  (+7k triangles in the shadow pass); sedans in Lakewood's mix (moved other seeded things).

## Who gets what (measured from `core/quality.js` › guessTier)
iPhone / Android phone / tablet → **MEDIUM** (coarse pointer); old Mali/Adreno/PowerVR phones → LOW; laptop with
integrated GPU → MEDIUM; desktop GPU → HIGH; **PS5 / TV browser → LOW**. Moving traffic = the improved "lite" build on
MEDIUM/HIGH (today's on LOW); parked cars in towns = `town_minivan_lod` / `town_mw_sedan_lod` merged boxes on EVERY tier.

## The 15 worst things (often seen × how bad), first pass at 844×390, MEDIUM + LOW
1. Parked cars in both towns are plain shoeboxes (box wheels, a glass slab sticking out of the sides) — every street, every tier. (mine)
2. Midwood's black parked cars (car services: ~40 % of its kerb) are pure black silhouettes — matte near-black + black glass. (mine)
3. Lakewood's kerbs are one silver minivan repeated forever — no colour. (mine)
4. Delivery e-bike riders sit with legs sticking straight out forward, no pedalling (`homes/crowd.js` bike pose). (mine)
5. Parked car ≠ moving car: traffic is the rounded improved build, parked ones beside it are boxes — the mismatch is right next to each other on every block. (mine, = 1)
6. Rest areas' lots: 20+ lot cars in the improved lite build = 241k triangles / 98 calls at 844×390 (2× the town budget) — a phone frame drop. (mine: give lot cars the new parked build)
7. Highway horizon: flat green field meets a pale sky with a hard line, nothing on it (no hills / skyline) — the first view of every run. (mine, later batch)
8. Parked cars have no wheel wells / ground contact; the dark patch under them is a hard-edged rectangle. (mine, with 1)
9. Lakewood houses' carports / porches: bare dark-grey slab posts at walking height. (ci/housetypes)
10. The bar (walk-in room): very dark at phone brightness, the floor's disco squares read as a flat rainbow sheet. (ci/alive / interiors — note only)
11. Coins on town streets are flat gold pucks with no rim / face — big at foot level. (mine, later batch if time)
12. Midwood's shopfront rows: signs readable, but CLOSED fronts are flat grey roll-down rectangles. (ci/shops3 / storefronts — note)
13. The camera on foot at the kerb clips into the parked cars (half the screen a black slab, Avenue M foot shot). (note: camera = core; may improve with 1/2)
14. Distance: the town's far end fades into a flat white band (fog colour lighter than the sky at the horizon). (mine, later batch)
15. JFK's kerb + the highway in traffic not yet photographed reliably by my harness (placement) — to re-check after batch 1.

## Decisions (owner away — the safe way)
- Parked cars: a NEAR + FAR build of one shape instead of one heavier model — measured: Lakewood shows ~155 parked cars
  at once, so 740 tris each everywhere = 244k triangles (2× the budget). The far build (130–170 tris) replaces the old
  boxes (168) in the merged clusters (now ~125); the near one (~650) is drawn over it within 20 m as TWO instanced meshes refilled per
  frame (`features/town/nearcars.js`). First try was near "clusters" baked per 24 m cell: +11 draws and ~420k extra
  triangles baked per town (memory + build time on a phone) — dropped for the instanced version (+2 draws, nothing
  baked). LOW never draws the near build.
- Lakewood stays minivan country: all minivans, but in 8 family colours (a sedan in the mix changed other seeded things on
  its streets — a front lawn turned to dirt, Tuvia's drop spot moved 47 m — so the kinds stay exactly as they were).
- Black car-service paint lifted from #1C1C1E to #26282D-ish (still black; it reads as a car, not a hole).

## Plan (decided)
- Batch 1: a "parked" detail level in `3d/blender/lib_car.py` (the improved fleet recipe at a few hundred triangles, no
  interior, flat-ish), used for `town_minivan_lod` + `town_mw_sedan_lod` (same keys, sizes, material names → every hook
  stays); Lakewood's kerb gets a mix of sedans + minivans in real colours; dark paints lifted so black reads as black
  paint, not a hole; e-bike riders pedal. Budget: town test ≤ 240 calls / 120k triangles — measured before/after.
- Batch 2: the rest areas' lot cars → the parked build; horizon / fog colour; coins.
