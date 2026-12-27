# What an old phone can carry

**A proposal, not yet agreed with the engine session** (its branch had no document when this was written). For the weakest phone the game still runs on, LOW graphics, one of our three pieces loaded.

| | Quarter | Hill | Road / border | What the game does now (LOW, `gfx-perf.md`) |
|---|--:|--:|--:|---|
| Triangles in view, all | 110,000 | 90,000 | 80,000 | on foot 185,000, a room 53,000 |
| … of that, place | 45,000 | 35,000 | 20,000 | |
| … people | 65,000 | 55,000 | 60,000 | |
| Draw calls | 90 | 70 | 60 | on foot 263, a room 167 |
| Texture memory on the card | 32 MB | 24 MB | 20 MB | |
| Download for the piece | 3 MB | 2 MB | 1.5 MB | |

**Where it comes from**

- **Fewer things, closer.** The gray box is 14,000 triangles with everything in it. A finished house front at 400 to 700, forty of them, half behind a corner: 45,000 holds.
- **One material for the whole place.** One 2048 atlas (plaster, stone, brick, wood, tile, earth) and one light map: 2048² RGBA with its smaller steps is 22 MB, the same compressed for the card (ASTC 6x6) under 3. If compressed textures can't be had, use one 1024 atlas (5.6 MB) and colors in the corners of the triangles.
- **Light is baked.** Each scene has one fixed hour. One real shadow (the sun's) for people only; the lamp and the fires are one moving point light each.
- **People:** those who speak 6,000 to 8,000 triangles, no more than five at once; the crowd 400 to 700 each, drawn in one go, 40 at most in San Juan's street, 25 on May 1. Beyond 25 m flat pictures.
- **The town seen from the field is a picture** (one big quad and the lit window), not a town. Same for the line of people at the horizon.
- One piece is let go completely before the next is loaded. The house belongs to the quarter; Sol's kitchen is its own small thing, loaded on the stairs.

**Wrong if:** the new people of `ci/story-look` need far more than 8,000 each. Then the crowd pays, not the frame rate. **Nothing here is measured on a phone yet**; the numbers in the right column are from the repo's own measurements in software WebGL (counts are exact, speeds aren't).
