# The plan

![plan](plan.png)

**Three things decide this plan.** The real town (the order of street, lane, wall, slope, stream and hill is Segovia's own). The script (every scene has its spot). And a phone: from Oro's door to Gil's gate it's 25 steps, from one end of the quarter to the other two minutes.

## What is true about it

| Part | Mark | What we know, and what we did with it |
|---|---|---|
| The main street, east to west along the inside of the south wall | K | Called the main street then, *Judería Vieja* today. About 290 m from the first gate to San Andrés; **ours is 160**. Bends kept |
| The arch at its east end, two leaves, shut at night | K | Beside the old great synagogue, by 1492 a church for some 75 years. We stop short of that church |
| The other gates | L | Seven or eight of its own, sources disagree. We show **three**: east, north (always shut in our story) and Gil's in the west |
| **Gil's gate**, standing before the town gate of San Andrés | L | That both existed: K. That one stood exactly here: ours |
| The gate of San Andrés, a square and a round tower | K | It stands. **What one sees today is mostly rebuilding of about 1500**, so keep ours plainer: rough stone, a round arch, no ornament |
| The town wall | K | Usual figure 9 m high, 2.5 m thick (from popular sources only). High outside, **low inside**: about 2.7 m above the lane, plus the teeth. Houses really were built against it |
| The Jews' Postern | K | At the end of its lane. Pulled down in 1864, **rebuilt 1993**: don't copy today's |
| The new great synagogue | K | Documented 1476, south of the main street; a round window of it still exists, and today's building can be seen from the cemetery. Plain outside. We never go in, and nothing on it can be climbed. A yard with a wall in front, as the older one had |
| The Synagogue of the Field | L | Documented 1460 by San Andrés, its looks unknown. Ours is a house among houses. Its neighbor in our plan is Oro |
| The great house | K | Abraham Seneor's: half a block between street, postern lane and wall. **So Oro passes it every day; it isn't "at the top of the town".** Its courtyard today is mostly later |
| The smith's house | K | Drawn after a deed of 1487: house and yard, a door on the street, neighbors on both sides, the nuns' garden wall behind |
| The painted-ceiling house | K | Late 15th century, on the main street; who built it isn't known. We show a brick horseshoe door |
| The square with a spout, the mulberry | L, O | A *Plazuela del Caño* (spout square) is named near the old synagogue. We moved it |
| Common oven, butcher, bath, slaughterhouse | K that they existed | Only the oven is placed, next door to Oro, for the smell and the warm wall |
| The slope, the Clamores, the bridge, the tanneries, the meadow with wool laid out | K | A deed of 1505 names all of it: a tannery outside the gate of San Andrés by the stream, a meadow "where they lay out wool", the royal road. The bridge there today is **rebuilt** |
| The burial field and the caves | K | On the slope across the stream, graves cut in the rock lying east to west, and chambers. **The pines there now are why it's called *Pinarillo*; in 1492 show a bare, dry slope** (L) |
| San Martín and its arcade | K | It stands, up the hill beyond the east gate, as in the script. Ours is only its side, seen at the end of the street |
| Sol's, Marina's, Reina's, Gil's, Oro's houses | O | |
| **Not there:** today's cathedral | K | Begun 1525. The old one stood by the Alcázar, out of sight. No big church above the roofs |

Behind everything, south: the mountains, blue, with the ridge people call the Dead Woman (*la Mujer Muerta*). It stands exactly behind the burial field. In May there is still snow on it (L).

## From her window to the field

![cut](section.png)

Checked by the script that draws it: **from 96 % of the field one sees Oro's window over the wall, and she sees the field.** That is what scenes 2, 5 and 8 need. It only works while the wall stays low inside and the room stays upstairs: if somebody changes a height, run `plan.py`, it says at once.

## Where each scene plays

| Scene | Where | Size of the piece that must be loaded |
|---|---|---|
| 1 Tuesday | Oro's door, the street down to Gil's gate | 45 m of street |
| 2, 5, 6 | the house, the lane under the window | the house + 20 m of lane |
| 3 Empty hands | main street, east gate, up to San Martín, Sol's kitchen | 200 m of street, the longest walk |
| 4 Casa | the street before the door, the shop | as 1 |
| 7 Behind the door | house, street, Gil's gate, San Andrés | as 1 |
| 8, 9 | slope, bridge, stepping stones, field, caves, bank | 110 x 70 m, open; **the town only as a far picture** |
| 10 The road | a set of its own | below |
| 11 The border | a set of its own | below |

So three pieces, never all at once: **the quarter · the hill · the road and the border.**

## Lost and found

- The main street bends every 20 to 30 m, so one never sees more than the next corner. The ground falls to the west: downhill is always toward home.
- Two ways run side by side, the street and the lane under the wall, joined four times: the postern lane, the covered passage, the steps, Gil's gate. Whoever turns wrong comes out somewhere she knows.
- One blind alley (three doors, washing) for losing Luna in.
- Three marks that can be heard or smelled from around a corner: the forge, the oven, the tanneries when the wind is south.
- **Views on purpose** (red on the plan): out of the postern the whole valley opens at once; from the square straight to the synagogue's round window; at the end of the climb San Martín's arcade; from Oro's window the field.
- Everything that isn't street is closed by houses and yard walls 2.4 m high (`closing` in the JSON).

## The bank

Water flows from right to left (east to west). The tanneries stand on the town side near the bridge. **Clean water is above them, 70 m along the bank**, past everybody: that's the walk with the skins. The stones where Sol stops are 12 m upstream of the bridge.

The path goes **around** the graves, never between them, and the field is closed to the player's feet except at its edge, where Vellida sits.

## The road (scene 10) and the border (scene 11)

**Road, O.** A strip 120 x 60 m that can come round again: a pale cart track 4 m wide with a green line down its middle, stubble on both sides, stooks, one holm oak every hundred steps, a low stone wall, the village only as a tower and four roofs on the horizon. Nothing higher than a man near the road: the sky does the work. The line of people goes to the horizon; the last two hundred are a painted strip.

**Border, L.** On the way west by Ciudad Rodrigo, the line between Spain and Portugal is a small river, the Turones (Portuguese *Tourões*), and the border has run there since long before 1492 *(from memory: the treaty of 1297; ask a historian)*. Granite boulders, broom, ash trees along the bed. **That one can step over it in August is likely, not proven**: I found no record of its summer level. 40 x 50 m: table, queue, grass (tall, dry, where the stone is thrown), bed of stones 6 m wide with a hand's breadth of water, the other bank a little higher, second table, a fence of poles.

## For the engine

`graybox.glb` in `3d/assets/story/spain/`: 98 nodes with the ids from the table, 14,000 triangles, no textures. x east, z south, y up. Oro's house is a parent node `oro` with `oro_walls0`, `oro_walls1`, `oro_floor1`, `oro_roof`, `oro_landing`, … under it, so the roof or the upper floor can be hidden. Ground heights every 5 m are in `plan.json › ground`.

⚠️ `scripts/copy-web.js` copies all of `3d/assets` into the iPhone app. **`3d/assets/story/` needs an exclude there before anything of ours lands on main**, or the brief's "website only" is broken.
