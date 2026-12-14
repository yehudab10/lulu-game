# ci/polish1 — hand-off

Coordinator's POLISH 1 (2026-12-14): things a player sees wrong. Two agents: the first landed items 1–4, the second
took over on a usage limit.

## Landed (first agent)
1. Speech bubbles kept on screen / clear of the HUD (`hud.js › bubbleSpot`, `interiors/fx.js › Bubbles.late`).
2. A seated skirt lies over the lap — the drape in both skinned shaders (`homes/skinrig.js` part 6, `lulu/npc.js` k == 6),
   the drawn legs sit down with the body, a Lap bone for the skinned Lulu (`lulu/person.js › addLap`). Test `polish1skirt`.
3. The townhouse-door camera (`lakewood:216:107`). Test `polish1door`.
4. The Imported stand's camera (`stageShot: lookYUp`).

## 2b — skirts, the rest (second agent; pictures `3d/docs/qa/polish2-skirt-*`, test `polish2skirt`)
- (a) The STANDING townswoman skirt was an upside-down cone (lib_people's `bm_cyl` radii swapped: 0.30 waist, 0.18 hem).
  Fixed at LOAD, not in the generator (no bpy in the container, and ~20 .glb files carry lib_people people):
  `models.js › aLineSkirts` re-shapes every two-ring "Bottom" skirt under a Body node, once per loaded model, before
  anything clones / bakes it — so the one-by-one townspeople, the instanced crowd and LOW's rigid figures all get it.
  Same vertices + triangles, same length; waist 0.19 × 0.16, hem 0.26 × 0.24. An "Apron" over it is pushed out to lie on
  the new skirt (it used to hang inside the old one). The seated drape's waist pinch was eased to match (both shaders).
  Generator NOT fixed: `3d/blender/lib_people.py` line ~100 still has the radii swapped — whoever next regenerates people
  should swap them there (then `aLineSkirts` simply finds nothing to do: it only touches the swapped cone).
  Not touched: lib_people's `bottom="dress"` (long coats / robes: same swapped cone but merged into the Top mesh).
- (b) The seated townswoman has no knee break because her LEGS have none: each leg is a two-ring cylinder (hip + ankle),
  so a bent knee draws a straight stick hip → foot, and the skirt (also two rings) can only follow it. A knee needs a
  middle ring in the legs + skirt (a generator change, more triangles) — left for the coordinator's call.
- (c) Lulu on a LOW seat (the Kollege's tiny chairs, the rug — scenes keep her below the floor through def.luluPost):
  the interiors engine passes `seatDrop` to her update; `LookPerson.lowSeat` brings the knees up (shins upright, feet ON
  the floor; lower than 0.2 m the thighs stop at 2.1 and the feet go forward) and the Lap bone follows the thighs. The
  bag was the thighs' 55 % share of the skirt that the lap flattening never reached: `addLap` now gives each thigh a
  LapL / LapR (≡ the thigh at rest, so walking is bit for bit the same) and seated all three flatten + narrow.

## Left
- Purpose picture nits: sc / sd / confetti / te / hb / tb / wardrobe.
- The camera over a house's driveway at lakewood:201:88, swing −0.6.
- LOW graphics' rigid people still sit the old way (no drape; they DO get the A-line).
- Townswomen on a low chair: their stick legs don't fold (see (b)).
- Job B (main's standing reds) — see below once done.
