# Atara's room, for the look session

Made by `look_room.py` from the table, in the coordinates of `3d/blender/story/house.py`: **x' = -(x + 2.37), z' = -(z + 2.23)**, heights the same, every turn + 180°. In the names of things, back, west and north are still ours. Its back wall stays the back wall: it is our south wall, with the front door and the moon behind it.

## The shell (inner faces)

| Part | Where |
|---|---|
| Room | x' -2.28 to 2.28, z' -1.88 to 5.22: 4.56 wide, 7.1 deep, 2.3 under the beams |
| **THE WALL** | the left one, x' -2.28, 18 cm thick, plastered. The patch: round, 58 cm, middle at z' 1.37, 0.37 up |
| Front door | back wall, middle x' **1.03** (right of the window), 1.0 wide, 1.9 high; frame 12 cm; the leaf turns beside the frame on the right side and stands at a right angle when open |
| Window | back wall, middle x' -0.67, 0.7 wide, 1.0 to 1.7 up, shutter of five slats |
| Back door | the wall behind the camera, z' 5.22, middle x' 0.93, 1.0 wide, 1.9 high. By it the gray of scene 1 comes in |

## What stands and lies in it

| Thing | x' | z' | wide x deep x high |
|---|--:|--:|---|
| stairs: mud stair to the roof along the west wall, eleven steps, foot to the south | 1.9 | 2.67 | 0.75 x 3.0 x 2.55 |
| mat_hadas: Hadas's mat, her head to the north | 0.93 | 3.32 | 0.65 x 1.25 x 0.04 |
| lambstraw: the lamb's straw at the foot of her mat; the rope is tied to the mat, 1.5 m. From scene 5: a round hollow in it | 0.83 | 2.17 | 0.85 x 0.85 x 0.05 |
| bowl: THE BOWL: wide, wood, for dough; the baby sleeps in it (morning, and again in scene 6). At noon by the patch | -0.17 | 0.47 | 0.8 x 0.55 x 0.22 |
| hearth: a low clay ring in the floor, stepped over; flat stones in it. Near the patch: the stone falls on its edge (scene 7) | -1.02 | 2.92 | 0.6 x 0.6 x 0.08 |
| mat_grandpa: Grandpa's bench of mud brick with his mat on it, along the back wall: he lies and sits on it | -1.27 | 4.85 | 1.8 x 0.72 x 0.35 |
| bundle: THE BUNDLE: thirty years old, Hadas's chair, everyone walks around it | -1.92 | 3.67 | 0.5 x 0.5 x 0.45 |
| mats: the mats of the others; rolled up when they eat | -1.17 | -0.93 | 1.5 x 1.2 x 0.04 |
| jar: the water jar, behind the stair | 1.88 | 4.72 | 0.5 x 0.5 x 0.75 |
| quern: grinding stone on a mud block, under the window's edge | -1.95 | -1.51 | 0.5 x 0.6 x 0.38 |
| the nail for the brick mold | 2.25 | -0.93 | 1.6 up |
| meal: mat | -0.37 | 0.77 | 1.5 x 1.25 x 0.03, from 0 up |
| meal: board | -0.37 | 0.77 | 0.85 x 0.6 x 0.22, from 0.03 up |
| meal: bread | -0.22 | 0.82 | 0.34 x 0.3 x 0.03, from 0.25 up |
| meal: leaves | -0.57 | 0.89 | 0.22 x 0.16 x 0.04, from 0.25 up |
| meal: lamp | -0.51 | 0.62 | 0.1 x 0.1 x 0.05, from 0.25 up |

## The lights, one bake each

| Scene | Light |
|---|---|
| 1, before sunrise | gray-blue sky in the back door (z' 5.22); one lamp. **No moon in the front door:** it stands low in the west, behind the stair wall |
| 3, noon | sun 65° high, straight in at window and front door: strips on the floor 0.1 to 0.5 m from the back wall. All else is light from the floor |
| 5, the door | red sky in door and window, no sun on them; the hearth, 0.6 up |
| 6, the meal | the lamp on the board; the moon only as a line under the door |
| 6 and 7, the patch | the lamp on the floor at x' -1.37, z' 1.22; the moon (44° to 51°, south-southeast) under the front door |

`glow` in `house.py` (the moon in the door's cracks) is right for 6 and 7, not for 1.

## The cameras in this room

| Camera | Scene | from | at | fov | upright: from | at | fov |
|---|---|---|---|--:|---|---|--:|
| lamb | 1 | 0.78, 0.75, 3.37 | -0.12, 0.5, 0.77 | 40 | 0.73, 1.0, 4.07 | -0.12, 0.5, 0.77 | 40 |
| bundle | 1 | 0.73, 1.35, 1.37 | -1.42, 0.5, 3.87 | 42 | 0.63, 1.55, 0.97 | -1.52, 0.5, 3.87 | 40 |
| chanan | 1 | 0.93, 1.35, 1.07 | 0.48, 1.1, 4.77 | 36 | 0.83, 1.4, -0.33 | 0.48, 1.05, 4.77 | 36 |
| ear | 3 | 0.53, 0.95, 0.07 | -1.97, 0.6, 1.57 | 36 | 0.73, 1.05, 0.17 | -1.92, 0.6, 1.62 | 38 |
| cloth | 5 | 0.38, 1.5, -1.68 | -0.07, 0.5, 2.17 | 44 | 0.23, 1.6, -1.73 | 0.03, 0.5, 2.37 | 50 |
| drill | 4 | -0.62, 0.95, -0.48 | -1.42, 0.5, 2.12 | 38 | -0.62, 1.05, -0.83 | -1.39, 0.5, 2.12 | 38 |
| knock | 7 | 0.03, 1.5, 1.97 | 0.93, 1.05, -1.73 | 42 | 0.13, 1.5, 2.17 | 1.03, 1.0, -1.53 | 42 |
| rope | 5 | -0.42, 1.15, -0.63 | 0.38, 0.75, 2.97 | 42 | -0.27, 1.25, -1.23 | 0.28, 0.75, 2.77 | 44 |
| door_in | 5 | 0.63, 0.95, 1.07 | 1.01, 1.25, -1.93 | 44 | 0.83, 0.95, 1.27 | 1.03, 1.2, -1.93 | 40 |
| feet | 6 | -0.17, 0.3, 3.67 | -0.37, 0.12, 0.77 | 30 | -0.07, 0.35, 4.37 | -1.07, 0.12, 0.97 | 34 |
| meal | 6 | -0.87, 1.6, 4.37 | -0.17, 0.75, 0.67 | 48 | -0.52, 1.6, 5.02 | -0.37, 0.85, 0.37 | 46 |
| night | 6 | 0.63, 1.0, -0.03 | -1.67, 0.5, 1.72 | 38 | 1.43, 1.15, 0.57 | -1.87, 0.55, 1.39 | 48 |
| gap | 6 | 1.03, 0.05, -1.37 | 0.83, 0.17, -5.53 | 20 | 1.03, 0.05, -1.37 | 0.83, 0.2, -5.53 | 34 |
| sandals | 8 | 0.63, 0.85, 2.27 | -1.17, 0.45, 4.17 | 40 | 0.63, 0.95, 1.97 | -1.17, 0.45, 4.17 | 42 |

## The people in this room

| Spot | Scene | x' | z' | turn' | who |
|---|---|--:|--:|--:|---|
| lamb | 1 | 0.18 | 1.07 | 270 | Tomorrow, the lamb, with the stone in his mouth |
| hadas_lamb | 1 | -0.62 | 1.12 | 90 | Hadas in front of him, both hands out |
| atara_lamb | 1 | -0.02 | 0.12 | 0 | Atara's hand comes in from the side |
| grandpa_mat | 1 | -1.27 | 4.82 | 270 | Grandpa on his back, sandals on his chest |
| bowl_morning | 1 8 | -0.17 | -0.13 | 0 | at the bowl: the baby in it (1), the dough (8) |
| chanan_door | 1 | 0.93 | 5.02 | 0 | Chanan in the back door, the mold under his arm |
| atara_chanan | 1 | -0.07 | 4.12 | 45 | Atara behind him |
| bundle_atara | 1 | -1.27 | 3.62 | 270 | Atara at the bundle |
| hadas_bundle | 1 6 | -1.92 | 3.67 | 90 | Hadas on it: her chair, and her bed in scene 6 |
| lamb_mat | 1 2 | 0.83 | 2.17 | 270 | the lamb tied to the foot of Hadas's mat, looking after them |
| bowl_noon | 3 | -1.02 | 0.52 | 180 | THE BOWL at noon, within reach of her foot |
| ear | 3 7 | -1.87 | 1.37 | 270 | Atara against THE WALL at the patch |
| grandpa_ear | 3 | -1.87 | 2.12 | 270 | Grandpa, when he has got there |
| grandpa_slide | 3 | -1.57 | 2.77 | 225 | Grandpa halfway, looking elsewhere |
| lamb_noon | 3 | -0.42 | -1.38 | 270 | the lamb in a strip of sun |
| drill_grandpa | 4 | -1.82 | 2.12 | 90 | Grandpa holds the stone, back to THE WALL |
| drill_atara | 4 | -1.02 | 2.07 | 270 | Atara with the bow |
| drill_hadas | 4 | -1.32 | 1.22 | 315 | Hadas on her stomach, her nose almost in the dust |
| rope_hadas | 5 | 0.23 | 2.07 | 40 | Hadas with the rope in her fist |
| rope_atara | 5 | -0.37 | 2.47 | 130 | Atara's hand around it |
| rope_chanan | 5 | 0.83 | 2.97 | 215 | Chanan squats down; then out at the back with the lamb |
| door_hadas | 5 | -0.02 | -0.23 | 145 | Hadas behind him, looking |
| bread | 5 | -0.42 | 2.52 | 280 | kneading a small lump, onto the hot stones |
| cloth | 5 | 0.03 | 0.37 | 180 | the cloth on the floor |
| pack_atara | 5 | 0.78 | 1.12 | 200 | Atara packing |
| grandpa_sits | 5 8 | -1.12 | 4.47 | 180 | Grandpa sitting on the edge of the bench, the sandals in his lap (the pose brings its own seat height) |
| sandals_atara | 5 8 | -1.02 | 3.52 | 0 | Atara kneeling in front of him; in 8 Hadas and her strap |
| meal1 | 6 | 0.63 | 0.77 | 270 | round the board: Chanan |
| meal2 | 6 | 0.13 | 1.57 | 215 | Atara |
| meal3 | 6 | -0.87 | 1.57 | 145 | Hadas |
| meal4 | 6 | -1.37 | 0.77 | 90 | Grandpa, leaning; barefoot |
| meal5 | 6 | -0.87 | -0.03 | 35 | the woman from the stubble |
| meal6 | 6 | 0.13 | -0.03 | 325 | her husband |
| night_grandpa | 6 7 | -1.87 | 2.12 | 90 | Grandpa by the patch, the stone in his hand, an arm's length from the hearth's edge |
| night_atara | 6 7 | -1.87 | 0.62 | 90 | Atara against THE WALL on the other side of the patch, a foot on the bowl |
| night_bowl | 6 7 | -1.12 | 0.52 | 270 | THE BOWL, the baby in it, eyes open |
| guest_woman_night | 6 7 | -0.82 | -0.93 | 0 | the two guests asleep on the mats by the window, in a corner of their own |
| guest_man_night | 6 7 | -1.42 | -0.78 | 0 | her husband |
| chanan_night | 6 7 | 0.63 | 4.37 | 270 | Chanan asleep sitting up, his back to the back door |
| knock_in | 7 | 1.03 | -1.18 | 180 | Atara behind the front door |
| senbi_inside | 7 | -1.87 | 1.37 | 90 | Senbi beside Grandpa, at the patch, if she lifts the bar |
