# ci/homedress — Ima's house, set-dressed (2026-12-05)

The family house (`luluHome`) is the first room every player walks into. Dressing: `3d/js/features/decor/house-set.js`
(on `interiors/dress.js`), wired in `decor/house.js`. Test: `scripts/tests3d/homedress.js` (`HOMEDRESS_QA=before|after` →
`3d/docs/qa/homedress-<tag>-<room>-<view>-2026-12-05.png`).

## Landed
- **Landing 1 (bd6e431)** — kitchen + living room. The kit's counter / stove / fridge / table / chairs / rug / pictures /
  windows are no longer drawn: `ghost()` keeps their colliders + the usables' records, the dressing draws them in merged
  clusters (each ≤ ~2 m, `fadeOk`). The fridge collage hangs on the usable fridge door's pivot (`fridgeArt`), moveout's
  flyer + calendar are re-parented onto it. Ima: `imaLife` (side-on at the stove, `stir` / `sniff`, a wave when Lulu walks
  into the kitchen). Dina: on a pouf, the TV on, `laugh` / `clap`. New gesture `stir` in `core/people.js` GESTURES.
- **Landing 2** — her room: a window over a desk (laptop, lamp, books, a swivel chair with her hoodie), a corkboard +
  pennant + a HANG IN THERE poster on her side of the partition, string lights, a laundry basket, sneakers, old trophies on
  the shelf unit; moveout's boxes get hand-holes, marker labels, FRAGILE stripes, an open top + a tape roll. Moveout's
  sewing machine moved beside the desk (RCX + 1.5).

## Numbers (MEDIUM, whole frame, door view, fresh visit)
kitchen 139 → 96 draws · living room 113 → 98 · her room (same poses, before re-shot on the old code) door 62 → 67, side 161 → 130.
Triangles +~15–20k a view (≈ 30k → 50k). LOW ≤ MEDIUM in every room.

## Left / ideas
- Dina's TV-watching: the screen is a flat blue (the usable's "on" material); a flicker would read better.
- The coat rack's black hats fill the bottom-right corner of the living-room door view (it's by the front door).
- Her room's door pose in the test is close behind Lulu; the side view is the one that sells the room.
- Ima doesn't walk (stays at the stove); a table-setting walk at dinner time would be the next step for life.

## Follow-ups landed (the coordinator's asks)
- **Readable skirts (9b380915)** — `core/people.js` › `readableSkirt` (called from the interiors engine's `person()`): a
  skirt / dress wearer whose Bottom is near-black (the model's default or a room's own colour) gets a seeded colour from
  `SKIRTS` (plum, slate-blue, forest, burgundy, chocolate) by her name / id. Recolour only. Pictures
  `3d/docs/qa/roomdress-bank-skirt-{before,after}-side-2026-12-05.png`.
- **The courthouse lobby's metal detector (da4e36c5 + the width fix)** — `places/lobby-set.js` › `detectorArch`: the set's
  detector triangles (CLMetal in its box) are cut out of the merged mesh at load + its two lamps hidden; a slim arch faces
  the door, centred on the ✋ spot (4.8, 2.0), opening 0.86 m (as before), colliders detL / detR moved to its posts.
  `roomdress` has an optional 3rd view per room (courthouse: the detector, `-door` pictures).
  Pictures `3d/docs/qa/roomdress-courthouse-detector-{before,after}-door-2026-12-05.png`.
- Known red, not this branch: places "back out of the court (footRun)" (Shloime's bench dialog holds the room; redsweep2).
