# ci/polish1 — hand-off (FINAL, 2026-12-15)

Coordinator's POLISH 1 (2026-12-14): things a player sees wrong. Two agents: the first landed items 1–4, the second took
over on a usage limit and did "2b" (skirts) + job B (main's reds) + the coordinator's follow-ups. The branch is DONE;
one piece is PARKED on it (the door talk camera, below).

## Landed on main
| what | commit | where |
|---|---|---|
| speech bubbles on screen / clear of the HUD | (first agent) | `hud.js › bubbleSpot`, `interiors/fx.js › Bubbles.late` |
| a seated skirt lies over the lap (both skinned shaders, a Lap bone for Lulu) | e1fcbc8 (first agent) | `homes/skinrig.js`, `lulu/npc.js`, `lulu/person.js` |
| the townhouse-door camera; the Imported stand's camera | (first agent) | |
| **skirts 2b**: the townswoman's skirt an A-line (it was an upside-down bucket: lib_people's cone radii swapped) — re-shaped at LOAD, so the crowd, the townspeople and LOW's rigid figures all get it; one ring at the knee in her legs + skirt (seated: flat on the lap, then falls from the knee); the apron on the skirt; Lulu on a LOW seat (tiny chairs / the rug): knees up, feet on the floor | 0b9dfb9 | `models.js › aLineSkirts / addRing`, `homes/skinrig.js` drape, `interiors/engine.js` (seatDrop), `lulu/person.js › lowSeat` |
| Lulu seated from the FRONT: the cloth over two thighs (a dip between the knees, flatter, lifted over them, the hem falling in front of the shins) | 7303ae8 | `lulu/person.js › addLap` (Lap / LapL / LapR / LapF / LapD / Hem) |
| job B: alive (the Israel hotel room hangs its own clock), sharedhwy's train-gate checks (B no longer boxes in both lanes), camfix's door-knock sample waits for the two-shot to settle | 313bd0e | `ilhotel/rooms.js`, tests |
| yeshiva back inside its 110k-tris budget (a hat only on the bochurim who wear one) | 4acdc40 | `yeshiva/crowd.js` |
| shared highway cars: held behind a stopped player they pull round her (or queue 8 m apart), never snap through; a lane change's nose ≤ 12° | 4531ea9 | `party/traffic.js › ai`, `traffic.js › place` |
| Midwood stoops: the solid black iron slab → an open iron railing (at load, same mesh) | 64294b9 | `models.js › openRailings` |
Pictures: `3d/docs/qa/polish2-skirt-*`, `polish2-cars-*`, `polish2-rail-*`, `careers-bcba-*`, `careers-bt-*`.

## PARKED on the branch (not on main) — the door talk camera
`ci/polish1:3d/js/core/talkcam.js` (+ camfix's `CAMFIX_DOORS=<seed>[:i,j]` contact-sheet mode and `CAMFIX_RAIL`):
main's shot choice untouched as the fallback; at a door a `doorShot` only when it passes the coordinator's rules — the
person at the door ≥ 1/3 of the height, face + chest clear; nothing between (trees / posts / cars via `cam.lineBlock`,
glass via `strictRay`); her side to the lens (≤ 125° from "to them"); nothing within 1.5 m of the lens anywhere in the
picture (`foreground`); a clean shot is kept between re-scores; a side change cuts. Two contact sheets (before | after):
`polish2-doors12-*` (seed 8912) and `polish2-doors13b-*` (seed 695 + #62 + #188). Upright: no door shot fits (both
waist-up + the person ≥ 1/3 don't fit the tall frame) → the old shot. Sideways: most equal, a few better (#97), but never
"at least as good on all": #113 (the old fallback found no shot that run → the play camera), #62 (a neighbour's big
window in the near corner — the foreground rule doesn't catch it: probably a see-through-flagged facade), #7 (a faded
crown at the top), #105 (the person smaller). The old camera itself varies run to run with the passers-by.
Worth taking from it if anyone resumes: the side-change CUT (a re-score used to slide the lens in a straight line past the
pair for seconds — Lulu out of frame); keeping a still-clean shot. Ideas not tried: a fixed "street" shot per house
(stored with the door), or dropping the waist-up requirement for the person on the stoop upright.

## Left (for whoever's next)
- Purpose picture nits: sc / sd / confetti / te / hb / tb / wardrobe (from the first agent).
- The camera over a house's driveway at lakewood:201:88, swing −0.6 (first agent).
- LOW graphics' rigid people still sit the old way (no drape; they DO get the A-line skirt + the railing).
- Townswomen on a LOW seat: the seat-drop fold is Lulu's only.
- lib_people `bottom="dress"` (robes / long coats) keeps the swapped cone (merged into the Top mesh);
  `3d/blender/lib_people.py` still has the skirt radii swapped (`aLineSkirts` fixes it at load and does nothing once the
  generator is fixed and the people regenerated). `assets_midwood.py`'s railing is still a slab in the generator.
- camfix: house #131's door is fine now; the knock checks' "them" cover ignores what's within 2.3 m of them (a lenient
  measure — the door pictures are the real judge).
