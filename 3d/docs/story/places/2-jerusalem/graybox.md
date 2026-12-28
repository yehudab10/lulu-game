# The gray box of chapter 2

`python3 plan.py` makes [`../ch2-graybox.json`](../ch2-graybox.json) and the copy the stage loads, and checks both. To walk through it: `&story=1&map=jerusalemwalk`. Test: `SMOKE3D_ONLY=storyjerusalemwalk` (`--shots`: a picture of every camera, on its side and upright).
Metres; x east (down the lane), z south, y up. Same form as Egypt's.

| Piece | What is in it | Its zero |
|---|---|---|
| `home` | bakery, back room, courtyard, a stretch of the lane, Shimon's room | the shop's floor |
| `roof` | the roof, the roofs around, what one sees on the hill | the roof's floor; the ground is 9 m below |
| `way` | the lane going down (a grid of heights), the big street, the queen's gate, the great wall with the arch | the bakery's door; the street is 7.5 m lower |
| `under` | Shimon's cellar, the side drain, the great drain, the grating | the cellar's floor |
| `bank` | the wall the Romans built, and the hollow under it | the ground |
| `field` | the field wall, stumps | the ground |

**Sets** are parts that only some scenes have:

| Set | Scenes | |
|---|---|---|
| `always` | all | the bowl of salt, the five pebbles |
| `good` | 1 to 4 | bread, dough, the shutter as a shelf, the glow |
| `shut` | 5 to 9 | shutters down, a ceiling, the door a hand's breadth open and its line of light |
| `sukkah` / `holes` | 1 and 4 / 9 | the sukkah on the roof; later only the holes of its poles |
| `wash` | 2 | washing, huts of leaves on the roofs |
| `hill_way` | 6 | only for the camera `steps`: the far wall and the block |
| `stone` | 10 | the stone on the field wall |

A camera may also `hide` blocks (only `steps` does).

## What stands on the hill

`hill_house` (piece `roof`) and `house` (set `hill_way`) are **a plain block of round numbers. It is not to measure, on purpose:** far smaller than the real one and set far nearer, so that it looks right from the roof and only from there. The wall and the royal hall are at a third for the same reason. Nobody can walk there. The true measures stay in [measures.md](measures.md), for learning. What goes in the block's place later is a picture from afar, two sides, no front, no doors, nothing inside ([questions.md](questions.md)).

## Where the box differs from the town

- **The lane is 44 m long here; in the town it's about 110 m** from the slope down to the big street. So the walk stays short.
- **From the lower street one sees nothing of the House.** Scene 6 sees it "from the steps": 15 to 20 m down the lane, through a gap in the row of houses. Farther down it's gone.
- **The courtyard has its own opening to the lane,** beside the shop.
- **The cellar has a side drain into the great one.** That there were such side drains is known; this one is ours.
- The bakery, the lane and the queen's gate are made up. That a big house found in the lower town was the queen's is only a guess of its finders.

## How cheap

The dearest picture (`guests`) takes 31 draws and 6,300 triangles, gray and with gray people. The budget is 120 draws and 150,000 triangles on LOW.
**LOW has no shadows:** sun goes through walls and ceilings. In the shut shop the sun must be off, and the line of light is a thing of its own (`gap`, `ray`).
