# How far it goes (2026-12-27)

> **Changed since the table below was measured:** Oro, Luna and Vellida have new heads on MakeHuman's CC0 base (`three-talk.jpg`, `three-moods.jpg`): 17,000 / 8,600 / 4,000 triangles with veil, apron and tied sleeves. The other six still have the old heads. `corner.jpg` and `corner.mp4` show the old Oro and Mosé.

Look at it: `corner.html` (walk with a thumb or WASD, go in, stand by the empty stool), `corner.mp4` (the same as a film), `cast.html`, `stand.html`. Pictures here are 2×.

## What it costs
The corner in the talk (street, shop, two people, their things), 844 × 390, counted by `measure.js`. **No real phone has been measured. Milliseconds from here (software graphics) say nothing about one, so they aren't in the table.**

| | LOW | MEDIUM (a phone's start) | HIGH |
|---|---|---|---|
| draws, shadow passes and post included | 9 | 26 | 26 |
| triangles, all passes | 32,000 | 77,000 | 113,000 |
| pictures on the card | 5.3 MB | 17.3 MB | 69 MB (not packed) |
| shadow + screen targets (worked out, not read) | 16 MB | 46 MB | 118 MB |
| shaders · linked after the first picture | 8 · 0 | 15 · 0 | 15 · 0 |
| script a frame here | 1.6 ms | 2.3 ms | 2.1 ms |
| to download | 3.2 MB | 3.2 MB | 3.4 MB |

- The budget written by engine and places (90 draws, 110,000 triangles in view) leaves room for a crowd on LOW and MEDIUM. HIGH is over in triangles once shadows are counted.
- **Pictures are packed on the device** in a worker (ETC2 on phones, DXT5 on computers): 1 byte a pixel instead of 4, **no decoder to download**. The price is time at the loading screen: here about 6 s of worker time for LOW and 13 s for MEDIUM, spread over the cores. An old phone will need longer; that's the first thing to measure. If it's too long: `TIERS.pack = false` on that level, or pack once and keep it.
- Meshes aren't compressed: the whole cast with three meshes each is 8 MB, one person on a phone about 550 KB. A mesh decoder would save perhaps a third of the mesh part; not worth it yet.
- In and out four times (`leave.html`): shapes, pictures and shaders come back to the same count each time, on LOW and MEDIUM.
- The open world isn't touched: no file outside `story/` was changed.

## The same soul on LOW
No shadow picture is drawn every frame. The place's own shadow is drawn once a moment; people darken the ground and the wall by a formula (each is one soft upright shape). No soft background in talks, half-size pictures, the same faces, moods, light layers and grade. Outdoors I like it better than HIGH.

## What works
Faces at arm's length · mixed feelings · eyes · hands that close · cloth (it was really let fall) · lamplight on skin and lime plaster · dusk to night in one glide · a skirt that lies down when she kneels · feet stay where they're put (measured: under 0.2 cm/s sliding).

## What still looks cheap
1. **Kinship.** The nine are visibly by one hand. Fix: more range in skulls and eyes, not in noses.
2. **Girls' loose hair** is a sheet with strands painted on. Good from behind, stiff at the front edge. Braids are missing.
3. **Shoulders** crease when an arm goes up. Sleeves don't swing, only skirts, veils and cloaks do.
4. **Mouths** follow letters, not sounds. Right for text on a screen, wrong for recorded voices.
5. **Moves** are formulas: walking, sitting, kneeling, holding are good; getting up is a glide; nobody runs, falls or embraces yet. Holding a child's hand is there (`arm("L", "reach", …)`) but no scene has tried it.
6. **Under the chin** the brush leaves a ragged edge in hard sun.
7. **Smoke** isn't made. Dust and haze are.
8. **The street's far ends** are walls in haze. A real street needs the places session's plan.
9. The shop is mine after `places/3-spain/2-inside.md`; the patch, Oro's woven belt and the tied-on sleeves aren't made yet.

## What a phone won't do
Two close talkers + a crowd of these + soft focus at full size on an old iPhone: no. For a street: `_s` people, and beyond 20 m something flatter that isn't built yet.
