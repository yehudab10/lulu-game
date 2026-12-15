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

## Job B — main's standing reds (second agent)
- `camfix` DOOR KNOCK (flaky): sampled while the two-shot was still easing in (weight 0 or 1 at the sample) — the test
  now waits until `ctx.talkcam.w` has held still for 12 samples. LEFT: house #131 (Midwood) is a real talk-camera
  problem, not timing — some runs the side two-shot has the person at the door 92 % behind the town's own blocks
  (`Town:midwood` 2.6–3.6 m from them), and upright Lulu can be wholly out of the picture (0 of 12 points in frame).
  Varies run to run with the shot talkcam picks; needs `features/talkcam`'s candidate scoring looked at for that door.
- `alive` ilRoom: nothing moved in the Israel hotel room (no people; alive's auto clock found the window + the bed on the
  back wall and the ceiling is too low for its fan). The room hangs its own clock on the left wall (`ilhotel/rooms.js`).
- `sharedhwy` C2 train gates (the two time-dependent checks): B was parked 30 m ahead in the forward lane A wasn't in,
  so every shared car was held behind one of them and none reached the gates. B steps into the oncoming lane for the
  train + toll steps. Green.
- `collegelook`, `reactrules`: green on main (nothing to do).
- `yeshiva` weekday "room is light": 110,662 tris > 110k — NOT trimmed, budget NOT moved. 83003b36 (the last green
  main) measured 105,936 tris in 119 calls; now 110,662 in 36. Cause: 495fc25b "Rooms cost the same every visit" —
  before it, earlier rooms filled the skinned-people budget and the yeshiva's bochurim fell back to rigid figures; now
  they're all skinned (one draw each). Breakdown now: the townspeople drawn one by one 43.1k, the room's instanced
  batches ~79k (incl. the shadow pass in the max), Lulu ~13k. The skirt changes don't touch it (110,662 vs 110,664
  without). FIXED (coordinator: keep the budget, keep the skinned bochurim): the packed hall's instanced crowd drew a hat
  shrunk to nothing on every bare head (~a quarter of them) — hats only for those who wear one (`yeshiva/crowd.js`):
  weekday 110,662 → 107,306, purim 111,094 → 107,920; it looks the same.
- `party/traffic.js › ai()` shared cars snapping: a car held behind a stopped player > ~2 s is > 40 m behind its clock
  place and snaps onto it — through her. Tried "a held car never snaps": then cars stack up on one spot behind a parked
  player for ever (sharedhwy went ~12 red). A real fix needs a held car to change lane round her (and cars to keep
  distance from each other while queued). NOT changed — needs the shared highway's owner / the coordinator.

## Round 2 (coordinator's calls on job B)
- yeshiva: LANDED 4acdc40 (hats only on the bochurim who wear one; 110,662 → 107,306; the budget untouched).
- shared cars (`party/traffic.js › ai`): a car held behind a stopped player ~1.5 s changes lane round her when the
  other lane of its direction is clear (no player / stop / car there), passes, returns; otherwise it queues 8 m behind
  the held car ahead; it never snaps through what holds it. sharedhwy: B parks in the oncoming lane from the train step
  on (A + B closed both lanes — cars only "got out" by snapping through A). Pictures `polish2-cars-{before,after}.png`;
  sharedhwy 3/3 green. Landing on the coordinator's word.
- door #131 talk camera (`core/talkcam.js`, `foot/jump.js › lineBlock`) — ON THE BRANCH, NOT LANDED. Done: a re-score
  that changes side cuts (no slide past the pair — Lulu out of frame); outdoors 18 candidates get the rays; at a door a
  street-side 3/4 two-shot first, then over her shoulder (her head + shoulders), then the general search; the person's
  own doorway frame isn't a wall; a round street tree's crown is a ball. camfix knock green every run since. NOT reached:
  the coordinator's clean over-the-shoulder look — side-on shots along the house front still win, with (a) the Midwood
  rowhouse's IRON stoop railing in the foreground: `assets_midwood.py › build_rowhouse` models it as ONE SOLID
  0.05 × 1.8 × 0.9 m slab ("railing", material Iron) — a black sheet, not a rail; (b) a glass porch pane. Proposed: an
  open rail at load (+~80 tris a stoop, needs the coordinator's OK), then one more pass on the door shot.

## Round 3
- Shared cars LANDED 4531ea9 (+ a lane change's nose ≤ 12°: `traffic.js › place`).
- The open stoop railing LANDED 64294b9 (`models.js › openRailings`, at load; + note "Real railings").
- Door camera — ON THE BRANCH ONLY (`core/talkcam.js`): main's shot choice is the fallback, untouched; at a door a DOOR
  shot (`doorShot`) is used only when it passes the coordinator's rules (person ≥ 1/3 of the height, face + chest clear;
  no tree / post / car / glass / wall between — `strictRay` counts see-through things; her side to the lens); a clean shot
  is kept between re-scores; a side change cuts. Contact sheets (12 random doors, seed 8912, before | after):
  `polish2-doors12-{844x390,390x844}.png` — upright identical (no door shot fits), sideways 9 new: #97 better, #62 + #188
  slightly worse (a neighbour's big window in the near corner: beside the lens, not between). NOT landed (rule: 12/12 at
  least as good). Next: a foreground rule (no wall / window within ~1.5 m inside the picture), re-run the same seed.
