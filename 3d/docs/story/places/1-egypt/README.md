# Egypt: the row

![the plan](plan.png)

One row of seven mud-brick houses, two of them with an inside, a field of broken straw behind, the beginning of a road. **The row is ours:** such a mixed row isn't known; its parts are (see [sources](sources.md)). It follows `script/1-egypt.md` as of 27 December.

| Read | What is in it |
|---|---|
| [look-room.md](look-room.md) | **for the look session:** the room, things, lights and cameras in its own coordinates |
| [2-inside.md](2-inside.md) | both rooms, every thing with its size; the door with its marks; the meal; **one open question for the rabbi** |
| [3-people.md](3-people.md) | clothes, faces, the crowd |
| [4-light.md](4-light.md) | seven pictures, where sun and moon stand in every scene |
| [5-sound-and-budget.md](5-sound-and-budget.md) | what one hears; what a phone carries |
| [sources.md](sources.md) | every reference, and who read it |
| [../ch1-graybox.json](../ch1-graybox.json) | **for the engine:** `blocks`, `spots` (id, x, z, facing, scene), `cams` (side and `up`right; `hide` = leave these out, `sets` = add these), `sets` (parts only some scenes have), `pieces` |

**Walk through it:** `3d/story.html?story=1&map=egyptwalk` (gray, no story; the test is `storyegyptwalk`).

## Where it plays

| Scene | Place |
|---|---|
| 1 | Atara's room: the lamb by Hadas's mat, the bowl, the bundle, Chanan in the back door |
| 2 | the stubble; Meryt's black strip beyond the low bank; home the long way, around the row's east end |
| 3 | THE WALL at the patch, both sides (`dollhouse`: the wall cut open, she left, Meryt right) |
| 4 | the drill by THE WALL; eight long steps from door to door; Meryt's chest |
| 5 | the rope; the front door; the cloth |
| 6 | the board in the middle of the room, six standing; then the patch, the bowl, the gap under the door |
| 7 | the front door from inside; the patch |
| 8 | the bowl again; the street with all the doors; past two more houses to the edge of the fields |

**Why the doors are where they are:** Atara's and Meryt's front doors are at the far ends of their fronts, so the way from one to the other is as long as it can be for two people who could knock on the wall. The road leaves to the southeast, so that whoever turns around sees all the fronts, very small.

**Checked by program:** every spot can be reached by somebody 70 cm wide, nobody gets out of the world, and from every camera nothing hides what it must show, on a phone lying and standing.

`python3 plan.py && python3 draw.py && node shot.js plan 1440 1845` makes the plan again, `clothes.py` the clothes, `light.py <folder>` the pictures (needs `bpy`).
