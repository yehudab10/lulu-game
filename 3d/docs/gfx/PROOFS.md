# The proofs: built, looked at, measured (2026-12-27)

Why these and where the ideas come from: [RESEARCH.md](RESEARCH.md). Everything lives in `3d/docs/gfx/lab/` and `3d/blender/gfx/`; **no file of the game or of the look was changed**.
Pictures: 844 × 390 at 2×, same camera, before | after.

**About the numbers.** This machine has no graphics chip. "Time" = the same picture drawn both ways in turns, the middle of the ratios (lowest to highest). Repeat runs of the *same* thing differ by up to ±4 % (Story) and ±7 % (open world). It says nothing about frames a second on a phone. For that: `lab/phone.html` (below).

## What I'd take

| | Proof | Seen at phone size? | Time here | Else it costs | Verdict |
|---|---|---|---|---|---|
| **A** | **Faces with bones** (Story) · [picture](proofs/a-faces.jpg) | **Yes, at once** | LOW × 1.03 to 1.06 · MEDIUM × 1.1 (1.02–1.11) · small upright screen + 7 to 11 % | 8 bytes a corner: 32 to 41 KB a person on a phone (61 to 77 KB close). 0 draws, 0 pictures, 0 shaders | **Take it.** Measure on a phone first, it's at the limit |
| **C** | **Folds** in sleeves and bodices (Story) · [picture](proofs/c-folds.jpg) | **Yes** | none measurable, and none expected: the same pictures with other colors | the two people tried: 30 KB *less* to download | **Take it** |
| **E** | **The street's shadow drawn once** (open world) · [picture](proofs/e-shadow-once.jpg) | **LOW: yes, at once.** MEDIUM: nearly the same picture | **MEDIUM × 0.75 (0.70–0.77)** · LOW × 1.05 (1.01–1.09), small upright screen + 10 % | LOW: 1 MB + a 4 MB helper picture (the helper could go after each use) | **Take it, MEDIUM first** |
| B | Eyes (Story) · [picture](proofs/b-eyes.jpg) | Only in a real close-up | none measurable | nothing | Take it along with A |
| F | A milder color curve (open world) · [picture](proofs/f-tone-crowns.jpg) | A little: brick, asphalt and shade are less black | × 1.00 to 1.02 | nothing | A matter of taste: the owner should see it. Yellow turns orange at golden hour |

## What I'd leave

| | Proof | Because |
|---|---|---|
| D | Light shafts in one box (Story) · [picture](proofs/d-shaft-not-ready.jpg) | Not finished. Faint in the wide view, and from one lens there's a hard wedge on the wall. The idea is cheap (1 draw, one layer; × 1.06 when it filled the whole screen, so it's switched off from inside) and may come back |
| F | Shade in the crowns' colors (open world) | Free, but next to nobody would notice: the crowns' flat facets shade themselves already |
| G | Air that's warm toward the sun, thick near the ground (open world) · [picture](proofs/g-air.jpg) | × 1.01 to 1.02, but only seen when you look for it. Three times as strong it began to be worth it; that's a decision about how the highway should look |
| – | A painter's filter over the picture (Story) · [picture](proofs/dropped-painters-filter.jpg) | **× 1.56**, and the eyes are the first thing it wipes away |
| – | Shadows on LOW with four reads by hand | × 1.15. The version in E does it with one |

All together: [Story](proofs/story-together.jpg) · [open world](proofs/world-together.jpg) (LOW × 1.08 to 1.12).

## Recipes

### A · Faces with bones — `lab/people-shade.js`, `3d/blender/gfx/horizon.py`
The surprise: a baked self-shadow **alone changed almost nothing** in the shop. The lamp hangs behind the lens there, and light from behind the lens throws no shadow you can see. Three things together do it:
1. **Self.** `python 3d/blender/gfx/horizon.py <people> <out> oro oro_m …` (needs `numpy trimesh embreex`; a third of a second a person). For each corner: how high the body stands round it in 8 directions. The vertex shader looks up the lamp's direction. Arms shade only themselves, since they don't stay where they hang in the pattern.
2. **Film.** What a cameraman does: the main light on a person is swung round them to at least 66° off the lens and 26° up. One 3 × 3 matrix a person a frame, only for people; the room keeps its true lamp. It glides, and jumps only at a cut.
3. **Deep.** Less of the lamp spread evenly over everybody (.30 → .06). Without this the shadow is filled up again.

To take it over: append the 8 bytes to `.person` in `person.py › save`, put `VS` + `SEE` into `person.js`'s vertex shader, make the three replacements in `patchShade` by hand, call `film(p, cam)` before drawing. `?film=66,26,.06,.13,.35` tries other numbers. A new body or new clothes = bake again.
**Not checked:** the far bodies (`_s`), `orohand` in the way in, a cloak held shut, big crowds, a scene without any lamp (the far light isn't swung).

### B · Eyes — `patchEyes` in the same file
The white a quarter darker, a dark rim round the iris, the iris lit on the side *away* from the lamp, one catch-light. Needs A.

### C · Folds — `3d/blender/gfx/folds.py`
`python folds.py <people> <out> oro mose`. Lays rings (elbow, wrist, shoulder), pulls (armpit) and gathers (waist) over the smooth tubes and works them into all three pictures: direction, how closed, **and color**. The color is what counts when the light is flat. To take it over: the last step of `cast.sh`. It isn't safe to run twice on the same picture. The folds don't move with the arm.

### E · The street's shadow drawn once — `stamp` and `TAPS` in `lab/world.js`
Whatever stands still is pushed flat onto the ground along the sun's light and drawn from above into one small picture, 1024 × 1024 over 96 × 96 m. Roads, grass and pavements read it **once** a pixel. three's own soft shadow reads its picture about 16 times, and the game draws that picture anew every frame.
- It takes the place of the sun's own shadow picture, so no material has to know.
- Drawn again when she has gone 14 m or the sun has moved.
- **TRAP:** `core/instcull.js` works out the sun's shadow matrix again *every frame*. A picture drawn once has to keep its own, or the shadows vanish without any error.
- **TRAP:** the game keeps a mark in the red of a corner's color (over 4 = leaf, over 16 = porch frame). Touch the colors only below that.

**What it doesn't do yet, and has to before it goes in:**
- Things that move (her, cars, people) throw no real shadow; they keep the soft blob. On MEDIUM they'd lose the shape they have today. The likely answer: a second, small shadow only for them.
- Walls and trunks get no shadow from each other. Ground that isn't level (bridges, ramps) isn't handled.
- Drawing it takes 50 to 75 ms here, about half a frame. On foot that's rare; driving fast it's twice a second, so it would have to be spread or cover more ground ahead. That jolt is not measured on a phone.

### F, G · Curve and air — `TONE`, `FOG` in `lab/world.js`
Text pieces put in the place of three's own (`tonemapping_pars_fragment`, `fog_fragment`). The air needs nothing new sent to the shader: the sun's direction and the way to the lens are there already.

## Measuring on a real phone
`lab/phone.html`: buttons, a table, "Smaller is faster". Story Mode's two buttons are harmless anywhere. Midwood's start the real game and would touch the save, so they refuse on lulu.boats and run only from a copy served at home (`npm run serve`), and put the save back afterward.
**What has to be answered there:** is A under 5 % on an old iPhone (LOW)? Is E really a quarter faster on MEDIUM, or did software drawing make 16 reads look dearer than they are? Does E's redraw jolt while driving?

Here: `node 3d/docs/gfx/lab/measure.js` (Story; `TIERS SHOTS ROUNDS`) · `PARTS="shade;air,tone" ROUNDS=8 AT="Ocean Parkway:200" node 3d/docs/gfx/lab/world-shots.js <out> low noon midwood`.
Look: `lab/corner.html?tier=low&gfx=shade,eyes,folds` (walk about), `lab/stand.html?who=oro&at=face&lamp=-0.7,1.7,0.5&lk=6&gfx=shade,eyes`.

## Seen on the way (other people's files, not touched)
- Story Mode on LOW and MEDIUM: Oro's forehead shows through the front of her headcloth (`oro_m`, both before and after). To see in any talk.
- `measure.js` and the pictures were taken at the shop; no other room of the story was tried.
