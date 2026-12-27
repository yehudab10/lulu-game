# What an old phone can carry

**The engine's limits** (its message of 27 December; its own estimate, nobody has measured it on a phone), and what the place plans to use, so that people and surprises have room:

| On LOW, one piece loaded | The engine's limit | Quarter | Hill | Road / border |
|---|--:|--:|--:|--:|
| Triangles in one picture, all | 150,000 | 110,000 | 90,000 | 80,000 |
| … place alone | 90,000 | 45,000 | 35,000 | 20,000 |
| Draw calls, all | 120 | 90 | 70 | 60 |
| … place alone | 60 | 25 | 20 | 15 |
| Textures on the card, places | 45 MB (of 90) | 32 | 24 | 20 |
| Shapes in memory | 30 MB, whole chapter | | | |
| Download | first piece 4 MB, all 15 MB | 3 | 2 | 1.5 |

For comparison, the open world today on LOW (`gfx-perf.md`): on foot 185,000 triangles and 263 draws, a room 53,000 and 167.

**Where it comes from**

- **Fewer things, closer.** The gray box is 14,000 triangles with everything in it. A finished house front at 400 to 700, forty of them, half behind a corner: 45,000 holds.
- **One material for the whole place.** One 2048 atlas (plaster, stone, brick, wood, tile, earth) and one light map: 2048² RGBA with its smaller steps is 22 MB, the same compressed for the card (ASTC 6x6) under 3. If compressed textures can't be had, use one 1024 atlas (5.6 MB) and colors in the corners of the triangles.
- **Light is baked.** Each scene has one fixed hour. One real shadow (the sun's) for people only; the lamp and the fires are one moving point light each.
- **People:** those who speak 6,000 to 8,000 triangles, no more than five at once; the crowd 400 to 700 each, drawn in one go, 40 at most in San Juan's street, 25 on May 1. Beyond 25 m flat pictures.
- **The town seen from the field is a picture** (one big quad and the lit window), not a town. Same for the line of people at the horizon.
- One piece is let go completely before the next is loaded. The house belongs to the quarter; Sol's kitchen is its own small thing, loaded on the stairs.

**Wrong if:** the new people of `ci/story-look` need far more than 8,000 each. Then the crowd pays, not the frame rate. **Nothing here is measured on a phone yet**; the numbers in the right column are from the repo's own measurements in software WebGL (counts are exact, speeds aren't).
