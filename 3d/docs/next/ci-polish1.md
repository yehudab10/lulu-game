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
- (b) The seated townswoman's legs had no knee (two-ring sticks hip → ankle) and the skirt two rings, so seated it was
  one slide to the floor. `aLineSkirts` now adds ONE ring at the knee to each leg and to the skirt (`addRing`; +36
  triangles a woman: skirt 60 → 92, legs 20 → 30 each) — the shader's knee already existed — and `bakeSkin`'s drape bends
  everything under the knee ring: flat on the lap to the knee, then down. An apron drapes onto the lap with the skirt.
- (c) Lulu on a LOW seat (the Kollege's tiny chairs, the rug — scenes keep her below the floor through def.luluPost):
  the interiors engine passes `seatDrop` to her update; `LookPerson.lowSeat` brings the knees up (shins upright, feet ON
  the floor; lower than 0.2 m the thighs stop at 2.1 and the feet go forward). Her skirt, seated (any seat): `addLap`
  now has Lap (turns with the thighs) + LapF / LapL / LapR (the hips' and each thigh's share, flattened + narrowed —
  the thighs' 55 % had kept its round shape: the "bag" / the blue disc) + Hem (the cloth past the knee, turned back to
  hang from the knees). At rest every one of them ≡ its parent: standing is unchanged; walking, the last ring of her hem
  now follows the hips instead of 55 % the thighs (no visible change in the walking pictures).

- Follow-up (coordinator: "she's the main character"): Lulu seated, from the FRONT read as a round cushion. Now: the
  cloth on her lap a touch flatter and lifted over the knees (they poked through), the middle of it sinks between the
  knees (LapD: the front-middle vertices, ± 11 cm), and the hem hangs a hand in front of the shins. Pictures
  `polish2-skirt-{before,after}-lulu-{seated-front,lowchair-front,seated-34}-*`.

## Left
- Purpose picture nits: sc / sd / confetti / te / hb / tb / wardrobe.
- The camera over a house's driveway at lakewood:201:88, swing −0.6.
- LOW graphics' rigid people still sit the old way (no drape; they DO get the A-line).
- Townswomen on a low chair: the seat-drop fold is Lulu's only (people.js poses aren't told the seat height).
- lib_people `bottom="dress"` (robes / long coats) keeps the swapped cone (merged into the Top mesh).
- Job B (main's standing reds) — see below once done.
