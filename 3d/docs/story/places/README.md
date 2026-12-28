# What it looked like

The places of Story Mode: maps, houses, things, clothes, light, sound. Kept by `ci/story-place`.

**Chapter 3, Segovia 1492** is in [`3-spain/`](3-spain/). Start with the pictures:

![the plan](3-spain/plan.png)

| Read | What is in it |
|---|---|
| [1-plan.md](3-spain/1-plan.md) | the plan, what is known / likely / ours, where every scene plays, how one gets lost, the road and the border |
| [table.md](3-spain/table.md) · `plan.json` | the gray-box table: every building, gate and way in metres. The engine builds from the JSON |
| [2-inside.md](3-spain/2-inside.md) | Oro's house, Mosé's shop, Sol's kitchen, the notary's room; every thing with its size and stuff |
| [3-people.md](3-spain/3-people.md) | clothes by class, faith, sex and age; the law; the road |
| [4-light.md](3-spain/4-light.md) | five moments with palettes, the true sun and moon of those days |
| [5-sound.md](3-spain/5-sound.md) | what one hears, and what the music may be |
| [6-budget.md](3-spain/6-budget.md) | what an old phone can carry (proposal to the engine) |
| [sources.md](3-spain/sources.md) | every reference: what, who, when, where, what I took, what I did **not** see |
| [ch3-graybox.json](ch3-graybox.json) | the gray box as boxes, spots and pieces, for the engine |
| [CREDITS.md](CREDITS.md) | the lines that must stand in the credits, and what comes from the map |
| [others.md](others.md) | the other chapters: half a page and a mood drawing each |

**Chapter 1, Egypt, the row** is in [`1-egypt/`](1-egypt/README.md): plan, both rooms, clothes, seven light pictures, sound, budget, sources; the gray box is [ch1-graybox.json](ch1-graybox.json), to walk through as `&map=egyptwalk`.

![the row](1-egypt/plan.png)

**Chapter 2, Yerushalayim** is in [`2-jerusalem/`](2-jerusalem/README.md): the Beis Hamikdash from outside with all its measures (to learn from, not to build), the view from the baker's roof, the bakery, the questions about halachah. The gray box is [ch2-graybox.json](ch2-graybox.json), to walk through as `&map=jerusalemwalk`; on its hill stands only a plain block, on purpose ([graybox.md](2-jerusalem/graybox.md)).

**Marks:** **K** known (a document, or the thing stands) · **L** likely (how such places were) · **O** ours (made up for the story). If a mark is missing, take it as O.

All drawings are our own. Everything is made by the small scripts beside them (`plan.py` → `draw.py`, `clothes.py`, `graybox.py`, `light.py`): change a number in `plan.py`, run them again, and plan, table, gray box and pictures agree.
