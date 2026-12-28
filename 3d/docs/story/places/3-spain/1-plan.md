# The plan

![plan](plan.png)

**Three things decide this plan.** The real town (the order of street, lane, wall, slope, stream and hill is Segovia's own). The script (every scene has its spot). And a phone: from Oro's door to Gil's gate it's 25 steps, from one end of the quarter to the other two minutes.

## What is true about it

| Part | Mark | What we know, and what we did with it |
|---|---|---|
| The main street, east to west along the inside of the south wall | K | Called the main street then, *Judería Vieja* today. About 290 m from the first gate to San Andrés; **ours is 160**. Bends kept |
| The arch at its east end, two leaves, shut at night | K | Beside the old great synagogue, by 1492 a church for some 75 years. We stop short of that church |
| The other gates | L | Seven or eight of its own, sources disagree. We show **four**: east, north (always shut in our story), Gil's in the west, and a small one across the lane, shut for good, so that nobody gets around Gil |
| **Gil's gate**, standing before the town gate of San Andrés | L | That both existed: K. That one stood exactly here: ours |
| The gate of San Andrés, a square and a round tower | K | It stands. **What one sees today is mostly rebuilding of about 1500**, so keep ours plainer: rough stone, a round arch, no ornament |
| The town wall | K that it stood | Its measures are L: 9 m high and 2.5 m thick come from popular pages only. High outside. **Low inside, about 2.7 m above the lane plus the teeth, is O**: I found nothing on it, and the view from Oro's window hangs on it. Houses really were built against it (K) |
| The Jews' Postern | K | At the end of its lane. Pulled down in 1864, **rebuilt 1993**: don't copy today's |
| The new great synagogue | K | Documented 1476, south of the main street; a round window of it is the one thing kept from its old decoration (the same guide), and today's building can be seen from the cemetery. Plain outside. We never go in, and nothing on it can be climbed. A yard with a wall in front, as the older one had |
| The Synagogue of the Field | L | Documented 1460 by San Andrés, its looks unknown. Ours is a house among houses. Its neighbor in our plan is Oro |
| The great house | K | Abraham Seneor's: half a block between street, postern lane and wall (the *Red de Juderías* guide says both, on the pages about his house). **So Oro passes it every day; it isn't "at the top of the town".** Its courtyard today is mostly later |
| The smith's house | K | Drawn after a deed of 1487: house and yard, a door on the street, neighbors on both sides, the nuns' garden wall behind |
| The painted-ceiling house | K | Late 15th century, on the main street; who built it isn't known. We show a brick horseshoe door |
| The square with a spout, the mulberry | L, O | A *Plazuela del Caño* (spout square) is named near the old synagogue. We moved it |
| Common oven, butcher, bath, slaughterhouse | K that they existed | Only the oven is placed, next door to Oro, for the smell and the warm wall |
| The slope, the Clamores, the bridge, the tanneries, the meadow with wool laid out | K | A deed of 1505 names all of it: a tannery outside the gate of San Andrés by the stream, a meadow "where they lay out wool", the royal road. The bridge there today is **rebuilt** |
| The burial field and the caves | K | On the slope across the stream, graves cut in the rock lying east to west, and chambers. **The pines were planted by the town in 1859 and the road through it is from the end of that century: in 1492 a bare, dry slope** (K). Head to the west, feet to the east. **The caves are low, just over 1.5 m in the middle, less at the sides, round or oval, a square opening with a small ramp before it: a grown man stoops** (K). The bridge on the way there is called *La Estrella* |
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
- Two ways run side by side, the street and the lane under the wall, joined three times: the postern lane, the covered passage, the steps (and through Oro's own house). Whoever turns wrong comes out somewhere she knows.
- One blind alley (three doors, washing) for losing Luna in.
- Three marks that can be heard or smelled from around a corner: the forge, the oven, the tanneries when the wind is south.
- **Views on purpose** (red on the plan): out of the postern the whole valley opens at once; from the square straight to the synagogue's round window; at the end of the climb San Martín's arcade; from Oro's window the field.
- Everything that isn't street is closed by houses and yard walls 2.4 m high (`closing` in the JSON).

## The bank

Water flows from right to left (east to west). The tanneries stand on the town side near the bridge. **Clean water is above them, 70 m along the bank**, past everybody: that's the walk with the skins. The stones where Sol stops are 12 m upstream of the bridge.

The path goes **around** the graves, never between them, and the field is closed to the player's feet except at its edge, where Vellida sits.

## The road (scene 10) and the border (scene 11)

**Road, O.** A strip 120 x 60 m that can come round again: a pale cart track 4 m wide with a green line down its middle, stubble on both sides, stooks, one holm oak every hundred steps, a low stone wall, the village only as a tower and four roofs on the horizon. Nothing higher than a man near the road: the sky does the work. The line of people goes to the horizon; the last two hundred are a painted strip.

**Border, O on the exact spot.** The treaty of 1297 fixed this border and named the stream Tourões as its edge (K, the facts file's source 29). *I had this wrong at first:* measured on the map, **at Vilar Formoso the border is dry land and the stream runs a kilometer further on, inside Portugal. The border and the stream are one only from about 6 km north of there** (by today's line). So our crossing lies north of Vilar Formoso, a couple of hours' walk off the main way from Ciudad Rodrigo; nobody in the scene needs to say a name. The other true way: step over a dry border at the table, and reach the stream a quarter of an hour later. **That one can step over the stream in August is likely, not proven**: I found no record of its summer level. Granite boulders, broom, ash trees along the bed. 40 x 50 m: table, queue, grass (tall, dry, where the stone is thrown), bed of stones 6 m wide with a hand's breadth of water, the other bank a little higher, second table, a fence of poles.

## For the engine

**[`../ch3-graybox.json`](../ch3-graybox.json)** is the gray box in the form the engine asked for: 400 boxes (id, kind, x, z, w, d, h, turn, piece, foot height), named spots with facing and scene, the ways, and the pieces with what comes next. It has the three small sets too (Sol's kitchen, road, border), each with its own zero.

`blocks.py` makes it **and walks it**: somebody 0.7 m wide reaches every spot in the town and on the hill; nobody gets out of the world; with the gates locked at night the quarter is shut; on July 31 one gets out through both gates.

**The ground isn't flat.** The street falls 8 m from the east gate to Gil's, and the stream lies 17 m below the lane. Flat ground would lose the view from the window (scenes 2, 5, 8). Every box has its foot height, and every piece in the JSON has its own `ground`: a grid of heights every 2.5 m, or `flat`. Sol's kitchen, the road and the border are flat. The bridge and the stepping stones are `deck` boxes: she walks on their top. Checked: along every way no step is higher than 28 cm, and the grid is at most 37 cm off where a way is steep (`graybox.glb` is drawn on the coarser 5 m grid; the JSON is the one to trust).

**Where the real measures don't fit the camera:** the covered passage is 2.2 m wide and the blind alley 2.0 m: fine. The postern is 1.5 m, but shut. Oro's room is 4.8 x 7.1 m under 2.5 m: the camera has to stand in a corner, or the roof (`oro_roof`) is hidden.

`graybox.glb` in `3d/assets/story/spain/` is the same as a model with roofs and stairs, about 14,000 triangles, no textures; Oro's house is a parent node `oro` with its walls, floors and roof under it.

⚠️ `3d/assets/story/` must be kept out of the iPhone app (`scripts/copy-web.js`); the engine session has taken that on.
