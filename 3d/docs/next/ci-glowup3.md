# ci/glowup3 — hand-over (motion, round 3, 2026-12-22)

## Landing 1 — how people move (READY on `ci/glowup3`, NOT on main: the landing was refused by a permission check)

| what a player saw | cause → fix |
|---|---|
| Everyone switched poses in one frame (sit, wave, point, talk) | `core/people.js` › FROM ONE POSE INTO THE NEXT, `lulu/person.js` › `blendPose`: 0.24 s; sit / stand 0.42 s with weight, the feet on the floor all the way |
| Cuffs floating at her waist, arms hanging | `cuffed: true`: hands together (measured: 2 cm off the rings on Lulu, 4 cm on the others) |
| Lulu's knee through her skirt halfway into every sit | the lap and the thighs now move on the same clock |
| Lulu slid into a bench | she walks to it, turns, her feet stay and her hips go back (`useit › sit`); `useAt` starts its clock when she's there |
| Petting = hearts over a stiff girl | she crouches and strokes (`act("stroke", 0, low)`); farm hens and lambs too; other players see it (foot code 15; 16 = hands together) |
| Street bubbles on top of each other | the older one moves up (`foot/bubbles.js`) |

**What the review of the written batch found and fixed:** `update(0, pose)` (34 callers) froze halfway → dt 0 is now "be in it at once"; emotes were a
second `update` a frame and never showed → `person.over`; court's gallery stopped half-seated; townspeople's drawn legs dropped at once while the
body eased; Lulu's head tipped further back every frame of a sit (the mixer writes a bone only when its value changes → `driven`).

**Speed** (software drawing, only the comparison counts). The pose step alone, old / new switched 160 × in one page (`poseperf`): townspeople
1.7 → 1.5 µs, Lulu 24 → 22 µs a person a frame; garbage 298 → 80 bytes (no objects; what's left is boxed numbers). perf3d, 3 alternated runs each, before the last
merge of main, medians, update ms: LOW foot 4.15 → 4.07, town 3.50 → 4.12, room 4.93 → 5.09, party 4.45 → 6.01; MEDIUM foot 3.95 → 4.24, town
3.96 → 3.61, room 5.40 → 5.06, party 4.85 → 4.67. LOW's party looked slower (5 more pairs: 4.61 → 5.06), so it was taken apart: the pose step
runs twice a frame there, 0.03–0.14 ms on both sides, and with both versions running AT THE SAME MOMENT they cost the same (9.2 / 7.5 / 8.0 against
7.0 / 7.8 / 9.2) with none of this batch's functions in the difference. On the merged head, both at once: party 6.7 / 6.2 / 6.4 / 7.1 → 8.1 / 8.9 / 5.8 / 6.5,
and main against ITSELF 6.1 / 6.8 / 8.3 against 5.9 / 6.6 / 7.1: inside the noise, but higher more often than lower. One merged pair each, update ms:
LOW foot 3.63 → 4.53, town 4.04 → 3.50, room 4.73 → 4.80; MEDIUM foot 3.64 → 3.78, town 3.93 → 3.90, room 5.80 → 5.12, party 6.41 → 6.19. perfroute (US leg,
2 pairs): frames over 33 ms 96 → 95 and 79 → 70, over 100 ms 20 → 18 and 19 → 16, programs level.
NOT measured: HIGH, a real phone, Jerusalem / Tel Aviv on the lag route, a crowd of friends on foot.

**Tests:** 53 of the 54 close + named files green, `farm` repaired and green; `roomperf` is red on main too (same totals both sides; passed 1 of 2 here).

## Written, NOT landed

- **`ci/glowup3-knees`** (one commit, `homes/skinrig.js` › `cutTube`): trousers have no ring at the knee, so every seated or walking man's leg is a
  straight stick; two rings give him a knee. Looked at (sit + walk), guard green, **no test run, not measured** (~100 more triangles a figure, crowds too).
  Run `crowdskin`, `homes`, `idlelife`, `roomperf`, perf3d town LOW + MEDIUM.

## Not started

Handing something over · opening a door by hand · walking a pet · getting in / out of the car (`foot/index.js › updateGetIn / updateGetOut`) ·
the friend's own walk to a seat (their figure still snaps onto it) · bubbles when there is no room above (upright phone, three speakers: they may still
overlap) · from `ci/glowup2`: dark cars flat at noon, Manhattan's window grid + empty pavements, draws of a stranger's house (~170) and the pet shop (~100).

## How to look
`POSE_TAG=after POSE_DIR=<folder> POSE_ONLY=bench,pet,people,arrest,friend SMOKE3D_ONLY=posepics node scripts/smoke3d.js` (~70 s; copy the file into a
worktree of main for the "before"). `POSEPERF_OLD=<worktree of main> SMOKE3D_ONLY=poseperf …` = the speed comparison.
