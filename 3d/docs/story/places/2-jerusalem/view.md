# What one sees from the baker's roof

> **Since round two (28 December) the House is a real place in 3D** ([mount.md](mount.md)). What stands below about a flat card, an outline and measures 6 to 12 % off no longer holds. Where the house has to stand, the angles and the light still do.

Four times the same spot, line for line (script, scenes 1, 4, 6 and 9), and a fifth for ourselves. Made by [`view.py`](view.py) from the measures in [`bayis.py`](bayis.py), on the real ground. **The House, the walls and the light are worked out; the houses of the town in between are only a guess.** These pictures show what is where, not the finished look.

| | |
|---|---|
| **1 · Sunrise, Chol HaMoed Sukkos** ![](view-1-sunrise.jpg) | **2 · Night, Simchas Beis HaShoeva** ![](view-2-night.jpg) |
| **3 · The siege, by day** ![](view-3-siege.jpg) | **4 · The night after the ninth of Av** ![](view-4-burning.jpg) |
| **5 · After.** Not in the script: only so that one knows what is gone ![](view-5-after.jpg) | |

## Where the house has to stand

I tried places all over the south and west of the town, each with a roof 5 m above its ground and somebody standing on it:

| From | Of the 45 m above its floor one sees | What is in the way |
|---|--:|---|
| the stepped street, anywhere | **0** | the royal hall |
| the City of David, the plaza before the broad steps | **0** | the royal hall |
| the foot of the western slope | 0 to 17 | the western hall |
| **the slope to the Upper City, opposite Robinson's Arch** | **30 to 36** | the western hall, a little |
| by the Burnt House, up among the rich | 36 | |
| Har HaZeisim | 45, and the front | |

So the baker lives **about 110 m west of the big street and 19 m above it, some 100 m below the houses of the rich.** That's a place for a baker: everybody has to pass by there.

⚠️ **How high the ground was, I can only estimate** (the satellite measures today's roofs and rubble). If the house stood 6 m lower, 30 m would show instead of 35: the picture stays.

## In numbers, from the eye of a grown person at the edge of the roof

North is 0, east is 90.

| What | Direction | How high above eye level | How far |
|---|--:|--:|--:|
| the House: its western back and its southern side | 34 to 45 | to 9.6° | 290 to 360 m |
| the line of smoke | 44, just behind the right end of the House | straight up | 350 m |
| the lamps of the Ezras Nashim | 46 to 51 | 3°: just hidden | 390 m |
| Har HaZeisim and the hills north of it | 25 to 80 | 2° to 3°: **behind the great wall,** whose top is at 3° and more here. Only at the far left edge (4 to 9) a strip of hill may show. If the house stood 6 m higher, one would see the ridge ([`ridge.py`](ridge.py), SRTM) | 1 to 2 km |
| the royal hall | 83 to 95 | to 12° | 130 m and more |
| the sun when it rises on Sukkos | 92 to 99 | | |
| the Antonia, the north end of the western wall | about 5 | | 475 m |

- **The front faces east. From here nobody ever sees it:** no doorway, no Nikanor, no vine, no golden lamp. The whole west side of the town never saw it.
- **Sunrise:** the sun comes up far to the right, beside the royal hall. It strikes the front, which is turned away; the southern side it only brushes, 8 to 25 degrees; for the first twenty minutes the eastern hall still shades its foot. The back stays blue. What makes one blink is the edge.
- **Night:** the lamps burn behind and to the right. The House is lit from there, its back is dark, and the light stands in the air above the wall. Every wall in the town that looks northeast gets some of it: also the one in the baker's courtyard.
- **Siege:** no smoke. The Antonia and the halls next to it are gone (War VI.2), at the far left, outside this picture: she would have to turn her head.
- **Burning:** the same light on the same wall as on Sukkos. It comes from a little farther left. Whoever knows it notices.

## In the game: a painted picture

Decided on 28 December, after [facts/showing-the-mikdash.md](../../facts/showing-the-mikdash.md): **the Beis Hamikdash is a flat painted picture behind the roofs. No shape of it stands anywhere in the game's files.** The Ritva allows a drawing, since it isn't a building.

- **Five pictures from two fixed places:** from the roof sunrise, night, siege and burning; from the steps in the lane, scene 6, the siege in dusty daylight.
- **All its measures are changed on purpose,** each by a different amount, so that it can't be measured off the picture:

| | Changed to |
|---|---|
| length | 0.90 |
| width behind | 1.10 |
| width of the Ulam | 0.92 |
| height | 0.94 |
| height at which it narrows | 0.88 |

  Its doorway isn't seen from here, so there's none to change. The pictures above still have the measures of the sources; **they are drawings for learning and don't go into the game.**
- **Only the back and the southern side.** No front, no door, no inside, no floor of the Azarah, no keilim.
- **The roof's camera hardly moves:** at most about 20 cm to a side, or one sees that it's flat. The card is about 105 m away, the nearest roofs 10.
- **Smoke, glow and flicker lie over it as light:** one strip for the smoke of the morning; for the burning one soft glow and one sheet of smoke. No separate little flames on the edge, as my fourth picture still has them.
- On a phone held upright the frame is narrower, so the card fills about two thirds of its width and the House about half.

### The outline to paint on

![outline](outline.png)

[`outline.json`](outline.json), made by `outline.py`: only flat points on the card, every measure already changed by the table above. Each card is 26 x 19.5 m on the stage, 1024 x 768 pixels, with nothing (transparent) where the sky is. Surfaces are listed in the order of painting; paint down to 1 m below the line of the great wall. The place where the thread of smoke rises and the centers of the two lights are in it too. All phones show the whole card, upright and sideways, so one picture serves both.
- **Cheap:** 1 draw and about 0.4 MB a picture, and only one is loaded at a time. The great wall, the halls and the town are boxes; near, only the bakery's own roof is real. The branches are cards.
