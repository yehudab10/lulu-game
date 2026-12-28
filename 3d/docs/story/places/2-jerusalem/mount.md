# Har HaBayis to walk on

![the gray walk](mount-gray.jpg)

**Gray: only shapes, ground, route and scale.** Stone, gold, light and people are the graphics session's. It replaces the flat card on the hill and the painted pictures ([round two](../../2-jerusalem-round-two.md)).
Walk through it: `&story=1&map=mountwalk` (scene `up` = the whole way; `see_…` = one camera each). Test: `SMOKE3D_ONLY=storymountwalk`, `--shots`; `MOUNT_ONLY=out,nikanor` for single cameras.

## The way, and what it does

By [facts/going-up.md](../../facts/going-up.md). Angles are worked out for a girl of eight, eye at 1.25 m.

| | Where | What one sees |
|---|---|---|
| 1 | basins, the broad stairs from the lower town | the great wall, two gates, the royal hall. **Of the House nothing** |
| 2 | in by the right, through the dark | pillars, bare feet, a light at the end |
| 3 | the last stairs | the sky, and in it only the rim of the roof; it comes up while one climbs |
| 4 | **out in the south** | the long white side, over a wall: 19 degrees up, and it grows with every step toward it |
| 5 | to the right and round, like everybody (Middos 2:2) | the front turns toward them slowly |
| 6 | twelve steps; on them lie the gold plates of the front | gate behind gate, and in the last one the curtain |
| 7 | the women's court, all the way back | over the wall the upper part (29 degrees; the wall 15), through the gate the opening |
| 8 | at the fifteen steps | **it's gone:** the wall reaches up 64 degrees, the House only 49 |
| 9 | **in Nikanor's gate** | all of it at once, 36 m away, the top 53 degrees up |
| 10 | by night, on the eastern gallery | lampstands, dancers, the fifteen steps, the gate, the House over it |
| 11 | out on the broad stairs, by night | the western hill across the valley, a light in every courtyard. (To the south the town falls away and hides itself) |

**From the gate one sees the opening only from half its height up:** the altar stands before it. The curtain and the inner doorway are hidden from there; from the back of the women's court one sees the curtain through the gate.
She stops in the gateway: it isn't the Azarah (Pesachim 85b).

## Measures

**Every main measure of the building is 2.5 to 3 % off, on purpose:** length 0.975, width 0.97, height 1.025, on 48 cm to the amah. It stands in one line, `OFF` in `mount.py`; the .glb and the table have only the changed ones. The ground around, the gates in the south and the halls are as found or told.
0,0,0 = the floor of the great court under the middle of the Kodesh HaKodashim; x east along the building (84.3 degrees on the map), z south, y up. The baker's roof is at -213.9, +4.3, 229.9.

## What is from where

| | |
|---|---|
| Courts, steps, gates, walls of the House, opening and beams, altar | Middos 2 to 5 |
| Walls 25 above the Azarah, halls, royal hall, soreg with its stones, towers at Nikanor | Josephus, War V.5, Antiquities XV.11 |
| **Four half pillars, a flat roof** | the coins of Bar Kochba; chosen by the owner. Middos and Josephus have none |
| White front, gold plates on the steps | Tosefta Menachos 13:4, Pesachim 57a. They lay on the steps of Har HaBayis; that it was these twelve: ours |
| Lampstands 50 high, four bowls, four ladders; galleries on three sides | Sukkah 51a to 52b. How many stands (four), how high the galleries (10), the stairs up to them, that all of it stands there by day too: ours |
| Broad stairs, 30 steps, 64 m | found; Ritmeyer |
| **Ours, because nobody says** | how long the dark passage is (45 m here; today it is 82, lengthened for the mosque) and where it comes out · that one goes in by the right and out by the left opening of the *same* gate · how high the women's court's walls are (20) · where the three gates in the south stand · spacing of the pillars · porches in the women's court |
| The altar's place | 9 amos south of the middle: Rambam, Beis HaBechirah 5:15-16. Others: in the middle, or in the north (Yoma 16a, Zevachim 58a) |
| Likely, no source found | the western gate about 100 m from the southwest corner |
| **Not there** | anything inside the Heichal (a dark surface, a curtain before it) · the slaughtering place · the menorah, the table, the inner altar |

## For the graphics session

`3d/assets/story/mountwalk/shapes.glb`, made by `python3 mount.py` (needs numpy, no Blender). Meshes are named `<place>__<material>`, repeating things `<place>__<material>__<shape>` as instances. Places: town, passage, court, women, azarah, house, front, lamps (lampstands, galleries), plates (the gold), city (roofs with a light in the courtyard: `yard_light`; only for the night on the stairs). uv in metres. Empty objects: `at__smoke`, `at__vine`, `at__helene`, `at__flame1` to `4`. The House's courses are real edges, one row out, one in.
The ground, walls, spots and cameras are in `mount.json`; `mountwalk/ground.js` reads the ground (slopes, the twelve steps all round, the fifteen round ones, and the passage under the court).

## For the engine

- **Files:** `shapes.glb` = everything, for the day and for the stairs by night; `court.glb` = the women's court, the Azarah and the House alone, for the night of the lamps (0.34 MB); `far.glb`.
- **The crowd**, in `mount.json`: `throng: [{ id, x0, z0, x1, z1, y, n, face, night }]`: how many when it's full, which way they look; `y` null = by the ground (stairs). `aisles: [[x, z, x, z, half the width]]` = nobody stands there; that's her way. `dance` = the free round in the middle by night. Nobody in a `solid`. In all about 6,300 by day, 1,250 by night.
- `ladders: [{ lamp, foot, top }]`, sixteen of them, for whoever climbs. Elazar's: the second. They lean 14 degrees, a rung every 30 cm, 44 cm wide, and end between two bowls, 30 cm under the rims (`ladder`: also where each bowl is). The four stands (the far pair 17.2 m apart, the near pair 15.6, 8 m behind each other) are placed so that from the gallery all four fires are in the upright picture, and turned so that no foot is in the dancers' ring, on her way or in a wall, and none covers the front of the House. Where the stands stood: ours.
- The stage's camera has to see 500 m, and in the gate she looks up 55 degrees.

## Far off

`far.glb`: the same House and the walls round the courts, 270 triangles, 7 draws, for the baker's roof, the steps of the lane and the burning. `farplace.json` says where it goes in the pieces `roof` and `way` of the chapter's table, at a third of the size and a third as far. In `&map=jerusalemwalk` it already stands there instead of the card. Empty objects: `at__smoke`, `at__fire`, `at__lamps`. **The outline and the card (`outline.json`, `hill_card`) are no longer needed.**

## What it weighs

55,000 triangles in all: 15,000 are the town by night, 24,000 pillars and the fence round the court. By day without the town 40,000, at most 60 draws, 0.6 MB (0.14 zipped). `court.glb`: 11,000, 30 draws. The dearest picture with some 650 gray people: 67 draws, 122,000 triangles; the limits are 120 and 150,000.
